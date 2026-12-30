import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {makeMatch} from './generated-test-runtime.mjs';
const get=path=>{const s=fs.readFileSync(path,'utf8');return s.slice(s.indexOf('const onlinePlayback='),s.indexOf('const onlineEl='))};
const makeApi=path=>{const ctx=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),Math,Number,Map,Set,arrows:[]});vm.runInContext(get(path)+'\nthis.api={reset:onlinePlaybackReset,frame:onlinePlaybackFrame,step:onlinePlaybackStep,present:onlinePresentActor,tracks:onlinePlayback.tracks};',ctx);return ctx.api};
const source=new URL('../client/online-render.js',import.meta.url);
const old=makeApi(source),next=makeApi(source);
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
let wrongOld=0,wrongNew=0,checked=0,oldTError=0,newTError=0,skippedUnsampled=0,cases=[];
for(const hero of heroes)for(const type of ['basic','Q','E','dash'])for(let phase=0;phase<4;phase++){
 const g=makeMatch(19,{humans:[{id:'a',hero},{id:'b',hero:'frontliner'}]});g.arrangeDuel();
 const timeline=[],packets=[];let seq=0;
 for(let i=0;i<=100;i++){
  if(i===6+phase)g.command('a',{seq:++seq,type,aim:0});
  if(type==='basic'&&i===6+phase+25)g.command('a',{seq:++seq,type:'dash',aim:Math.PI/2});
  const v=g.view('a');timeline.push(v);
  if(i%4===0)packets.push({f:v,arrival:1000*v.time+40+[0,11,-9,7][(i/4)%4]});
  g.step(1/60);
 }
 old.reset();next.reset();let idx=0,live=null,oldBad=0,newBad=0,c=0;
 for(let ms=45;ms<=packets.at(-1).arrival+1;ms+=1000/120){
  while(idx<packets.length&&packets[idx].arrival<=ms){const item=packets[idx++];live=item.f;old.frame(live,item.arrival);next.frame(live,item.arrival)}
  if(!live)continue;
  const time=next.step(ms);assert.ok(Math.abs(old.step(ms)-time)<1e-6);if(time<.12)continue;
  const truth=timeline[Math.min(timeline.length-1,Math.floor((time+1e-7)*60))]?.self;
  const actual=next.tracks.get('f0');if(!actual?.length||time<actual[0].t-1e-7)continue;
  if(!actual.some(s=>s.v.actionId===truth.actionId)){skippedUnsampled++;continue}
  const a={act:live.self.act,t:live.self.t},z={act:live.self.act};next.present(z,live.self,time);
  // Prior renderer used latest action regardless of playback cursor; phase only interpolated when both IDs matched latest.
  const samples=old.tracks.get('f0');let x=samples[0],y=samples.at(-1);if(time<=x.t)y=x;else {for(let j=1;j<samples.length;j++)if(samples[j].t>=time){x=samples[j-1];y=samples[j];break}}
  if(x.v.actionId===live.self.actionId&&y.v.actionId===live.self.actionId)a.t=x.v.t+(y.v.t-x.v.t)*Math.max(0,Math.min(1,(time-x.t)/Math.max(.001,y.t-x.t)));
  // If the renderer knows both action times, its visible action must not lead the delayed clock.
  // Truth is 60Hz; transition 'since' may be a fractional simulation step. Exclude one-tick boundaries.
  if(Math.abs(time-truth.since)<1/60+.00001)continue;
  c++;checked++;if(a.act!==truth.act){oldBad++;wrongOld++}if(z.act!==truth.act){newBad++;wrongNew++}
  if(truth.act!==1&&a.act===truth.act)oldTError+=Math.abs(a.t-(time-truth.since));
  if(truth.act!==1&&z.act===truth.act)newTError+=Math.abs(z.t-(time-truth.since));
 }
 cases.push({hero,type,phase,c,oldBad,newBad});
}
console.log(JSON.stringify({cases:cases.length,checked,wrongOld,wrongNew,skippedUnsampled,oldTError,newTError,worst:cases.filter(c=>c.newBad).slice(0,10)},null,2));
assert.ok(wrongOld>0&&wrongNew===0);
assert.ok(newTError<oldTError*.3);
