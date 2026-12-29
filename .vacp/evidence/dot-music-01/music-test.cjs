const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=process.argv[2],source=fs.readFileSync(root+'/src/engine/music.js','utf8'),sfx=fs.readFileSync(root+'/src/engine/sfx.js','utf8');
const checks=[];
function test(n,fn){try{fn();checks.push({name:n,pass:true})}catch(e){checks.push({name:n,pass:false,error:String(e)})}}
function setup({muted=false,volume=.8,musicPref=null,ogg=true,deny=false}={}){
 const handlers={window:{},document:{}},tasks=new Map,store=new Map,tracks=[],gains=[],timerLog=[];
 let next=0,fail=deny;
 store.set('bonkland.audio',JSON.stringify({muted,volume}));if(musicPref!==null)store.set('bonkland.music',String(musicPref));
 function record(group,type,fn){(handlers[group][type]??=[]).push(fn)}
 function gain(){return {gain:{value:0,target:0,history:[],cancelScheduledValues(){},setTargetAtTime(x){this.target=x;this.history.push(x)}},connect(){}}}
 class Audio{
  constructor(){this.paused=true;this.loop=false;this.currentTime=0;this._src='';this.loads=0;this.plays=0;tracks.push(this)}
  set src(s){this._src=s;this.currentTime=0;this.loads++;this.paused=true}
  get src(){return this._src}
  canPlayType(){return ogg?'probably':''}
  play(){this.plays++;if(fail){return Promise.reject(Error('autoplay blocked'))}this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
 }
 const ctx=vm.createContext({console,Math,Promise,Audio,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},document:{hidden:false,activeElement:null,getElementById:()=>null,addEventListener:(t,f)=>record('document',t,f)},window:{addEventListener:(t,f)=>record('window',t,f)},setTimeout:(fn,delay)=>{const i=++next;tasks.set(i,fn);timerLog.push(delay);return i},clearTimeout:i=>tasks.delete(i),performance:{now:()=>1}});
 vm.runInContext(sfx,ctx);vm.runInContext(source,ctx);
 const evalx=x=>vm.runInContext(x,ctx);
 const master=gain();ctx.injectedMaster=master;ctx.injectedContext={state:'running',currentTime:1,createGain(){const g=gain();gains.push(g);return g},createMediaElementSource(track){return {connect(g){track.connected=g}}}};
 evalx('sfxCtx=injectedContext;sfxMaster=injectedMaster;sfxUnlock=()=>true;sfxUiClick=()=>{};sfxTone=()=>{}');
 const fire=(group,t,event={isTrusted:true})=>{for(const fn of handlers[group][t]??[])fn(event)};
 const drain=()=>{for(const [id,fn] of [...tasks]){tasks.delete(id);fn()}};
 return {ctx,evalx,fire,drain,tracks,gains,store,tasks,timerLog,master,allow:()=>{fail=false}};
}
async function settle(){await Promise.resolve();await Promise.resolve();await Promise.resolve()}
(async()=>{
 let e=setup(),q=e.evalx;
 test('no autoplay nor download before real input',()=>{assert.equal(e.tracks.length,0);e.fire('window','click',{isTrusted:false});assert.equal(e.tracks.length,0)});
 e.fire('window','pointerdown');await settle();
 test('first input starts actual lobby path, one looping audio element',()=>{assert.equal(e.tracks.length,1);assert.match(e.tracks[0].src,/campfire-courtyard\.ogg/);assert.equal(e.tracks[0].loop,true);assert.equal(e.tracks[0].paused,false);assert.equal(e.gains[0].gain.target,.45)});
 e.tracks[0].currentTime=12;e.fire('window','keydown');e.fire('window','click');await settle();
 test('repeated choices do not restart lobby',()=>{assert.equal(e.tracks[0].loads,1);assert.equal(e.tracks[0].currentTime,12);assert.equal(e.tracks[0].plays,1)});
 q("musicSetScene('match')");
 test('fade only old track before switch, no overlapping element',()=>{assert.equal(e.tracks.length,1);assert.equal(e.gains[0].gain.target,0);assert.equal(e.tasks.size,1);assert.match(e.tracks[0].src,/courtyard/)});
 e.drain();await settle();
 test('match gets Bouncewood, same element, lower gain',()=>{assert.equal(e.tracks.length,1);assert.match(e.tracks[0].src,/bouncewood\.ogg/);assert.equal(e.tracks[0].paused,false);assert.equal(e.gains[0].gain.target,.45*.82)});
 e.tracks[0].currentTime=23;q("musicSetScene('match')");await settle();
 test('reset same match does not restart song',()=>{assert.equal(e.tracks[0].currentTime,23);assert.equal(e.tracks[0].loads,2)});
 q('musicSetPaused(true)');
 test('pause ducks without rewinding',()=>{assert.equal(e.gains[0].gain.target,.45*.82*.3);assert.equal(e.tracks[0].currentTime,23)});
 q('musicSetPaused(false)');test('resume restores match level',()=>assert.equal(e.gains[0].gain.target,.45*.82));
 q('sfxSetMuted(true)');test('existing master mute pauses music and zeroes bus',()=>{assert.equal(e.tracks[0].paused,true);assert.equal(e.master.gain.target,0);assert.equal(e.gains[0].gain.target,0)});
 q('sfxSetMuted(false)');await settle();test('unmute resumes no seek',()=>{assert.equal(e.tracks[0].paused,false);assert.equal(e.tracks[0].currentTime,23)});
 q('musicSetVolume(.2)');test('music slider independent and persistent',()=>{assert.equal(e.gains[0].gain.target,.2*.82);assert.equal(q('sfxVolume'),.8);assert.equal(e.store.get('bonkland.music'),'0.2')});
 q('musicSetVolume(0)');test('music 0 stops playback without muting SFX',()=>{assert.equal(e.tracks[0].paused,true);assert.equal(q('sfxMuted'),false);assert.ok(e.master.gain.target>0)});
 q('musicSetVolume(.4)');await settle();q("musicSetScene('lobby');musicSetScene('match')");test('rapid return cancels obsolete scheduled switch',()=>assert.equal(e.tasks.size,0));e.drain();await settle();test('last scene wins and remains one track',()=>{assert.match(e.tracks[0].src,/bouncewood/);assert.equal(e.tracks[0].loads,2)});
 q("musicSetScene('lobby')");q('sfxSetMuted(true)');e.drain();await settle();test('mute during transition cancels pending switch',()=>{assert.equal(e.tracks[0].paused,true);assert.equal(e.tasks.size,0)});
 q('sfxSetMuted(false)');await settle();test('unmuting uses latest requested lobby',()=>assert.match(e.tracks[0].src,/courtyard/));
 e.ctx.document.hidden=true;e.fire('document','visibilitychange');test('hidden page stops music',()=>assert.equal(e.tracks[0].paused,true));
 e.ctx.document.hidden=false;e.fire('document','visibilitychange');await settle();test('visible page resumes',()=>assert.equal(e.tracks[0].paused,false));
 q('sfxMatchEnd(true)');test('real end cue hook stops music before result',()=>{assert.equal(q('musicScene'),'results');assert.equal(e.tracks[0].paused,true)});
 q("musicSetScene('match')");await settle();test('replay starts new match music',()=>{assert.match(e.tracks[0].src,/bouncewood/);assert.equal(e.tracks[0].currentTime,0);assert.equal(e.tracks[0].paused,false)});
 q("musicSetScene('lobby')");e.drain();await settle();test('exit goes back to lobby',()=>{assert.match(e.tracks[0].src,/courtyard/);assert.equal(e.tracks[0].paused,false)});
 let m=setup({muted:true,ogg:false,musicPref:.25});m.fire('window','pointerdown');await settle();test('startup muted does not create audio',()=>assert.equal(m.tracks.length,0));
 m.evalx('sfxSetMuted(false)');await settle();test('saved independent level and MP3 fallback',()=>{assert.match(m.tracks[0].src,/courtyard\.mp3/);assert.equal(m.gains[0].gain.target,.25)});
 let d=setup({deny:true});d.fire('window','pointerdown');await settle();test('autoplay rejection contained',()=>{assert.equal(d.evalx('musicPending'),false);assert.equal(d.tracks[0].paused,true)});d.allow();d.fire('window','click');await settle();test('next real interaction retries after policy refusal',()=>assert.equal(d.tracks[0].paused,false));
 test('explicit lifecycle hooks and script order in actual game entry',()=>{const html=fs.readFileSync(root+'/index.html','utf8'),match=fs.readFileSync(root+'/src/engine/match.js','utf8');assert.ok(html.indexOf('engine/sfx.js')<html.indexOf('engine/music.js')&&html.indexOf('engine/music.js')<html.indexOf('engine/match.js'));assert.match(match,/function restart\(\)[\s\S]*?musicSetScene\('match'\)/);assert.match(match,/function requestExit\([\s\S]*?musicSetScene\('lobby'\)/);assert.match(match,/function syncPauseUI\(\)[\s\S]*?musicSetPaused\(visible\)/);assert.match(html,/id="musicVolume"/)});
 console.log(JSON.stringify({test_type:'Node VM actual sfx/music source; simulated HTMLMediaElement, timings and AudioContext',checks,total:checks.length,passed:checks.filter(x=>x.pass).length},null,2));process.exitCode=checks.some(x=>!x.pass)?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
