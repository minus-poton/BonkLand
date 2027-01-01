// QA only: real pinned dev simulation + online codec + recipient renderer.
// No fake production match or authority; the Online runtime is still Classic.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.resolve(process.argv[2]||'../bonk-crater-renderer-check'),out=process.argv[3]||'/tmp/crater-live-projection.json'
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const hashes={'src/engine/crater.js':'8aacf372fd75','src/engine/arena.js':'c2fdb7f42104','src/engine/vfx.js':'b3469e55bd99'}
for(const [f,h] of Object.entries(hashes))assert(crypto.createHash('sha256').update(read(f).replaceAll('\r\n','\n')).digest('hex').startsWith(h),'wrong pinned source '+f)
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={location:{search:''},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,document:el,Image:class{decode(){return Promise.resolve()}},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop}}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/crater.js')){const old="const crater=createCraterRuntime({headless:typeof window==='undefined'||typeof document==='undefined'})";assert(s.includes(old));s=s.replace(old,'const crater=createCraterRuntime({headless:true,isHuman:q=>q===p||q===b})')}
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 return s
}).join('\n')
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m);assert(jade);src+='\n'+jade[0]
const run=Function(...Object.keys(env),src+String.raw`
return (async()=>{
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{};
const cancelAnimationFrame=()=>{};
await crater.prepare('ffa','crater');crater.select('ffa');assert(crater.on)
simulationRandom=randomStream(10991)
const roster=dealBotHeroes(9)
simulationRandom=randomStream(10991)
arrows.length=poisonSeeds.length=0;newWorld()
profiles=[heroClasses.frontliner,...roster].map(makeProfile)
units=profiles.map((pf,i)=>{const q=unit(0,pf);q.a=i===0?0:Math.PI;q.dead=Infinity;q.inv=1.2;return q})
p=units[0];b=units[1];placeEntrants();wild.reset();jackpot.reset()
const epoch='1'.repeat(32),map={mapContract:1,mapId:'crater',mapEpoch:epoch,version:2,build:'4b408fb-0cc826e-online-v2',mode:'ffa',duration:360,w:W,h:H,tile:T,terrain:Array.from(tiles)}
const frames=[]
function collect(label){
 for(const [i,q] of [p,b].entries()){
  const x=Math.round(clamp(q.x-600,-80,W*T-1120)),y=Math.round(clamp(q.y-400,-80,H*T-720));
  const within=(v,pad)=>Math.abs(v.x-x-600)<=600+pad&&Math.abs(v.y-y-400)<=400+pad;
  const projection=crater.projectFor({viewer:q,includeActor:v=>within(v,300),includeMeteor:v=>within(v,160)});
  frames.push({label,camera:{x,y},view:{self:{id:'f'+i},time,zone:{left,topRow},mapEpoch:epoch,craterActors:projection.actors,craterMeteors:projection.meteors}})
 }
}
collect('spawn')
for(let i=1;i<=35*30;i++){matchWall=i/30;stepMatch(Math.min(1/30,360-time));if(i%2===0)collect('tick')}
return {map,frames,population:wild.targets().length,time}
})()
`)
;(async()=>{
 const {makeDelta,applyDelta}=await import('../shared/view-delta.mjs')
 const {craterRenderFrame}=await import('../shared/crater-projection.mjs')
 const r=await run(...Object.values(env));let checks=0,bytes=0,full=0,met=0;const state=[null,null],seq=[0,0],chosen=[]
 const ck=(v,m)=>{assert(v,m);checks++}
 for(const f of r.frames){
  const i=Number(f.view.self.id.slice(1)),v=JSON.parse(JSON.stringify(f.view))
  const packet=makeDelta(state[i]?.state??null,v,++seq[i],30);
  bytes+=Buffer.byteLength(JSON.stringify(packet));full+=Buffer.byteLength(JSON.stringify({kind:'keyframe',seq:seq[i],state:v}))
  state[i]=applyDelta(state[i],JSON.parse(JSON.stringify(packet)));assert.deepEqual(state[i].state,v,'codec exact');checks++;
  const fr=craterRenderFrame(state[i].state,r.map,f.camera);ck(fr!==null,'valid frame')
  for(const a of fr.projection.actors)ck(!['target','victim','land','clicks','pulse'].some(k=>Object.hasOwn(a,k)),'no raw actor private field')
  for(const m of fr.projection.meteors){met++;ck(!['target','hitTargets','victim','land'].some(k=>Object.hasOwn(m,k)),'no raw meteor reference')}
  if(seq[i]===1||seq[i]%75===0||fr.projection.meteors.length&&seq[i]%3===0)chosen.push({label:f.label,self:v.self.id,frame:fr})
 }
 ck(craterRenderFrame({...state[0].state,mapEpoch:'2'.repeat(32)},r.map,r.frames[0].camera)===null,'wrong epoch denied')
 ck(met>0,'actual meteor DTO reached renderer')
 fs.writeFileSync(out,JSON.stringify({map:r.map,frames:chosen}))
 console.log(JSON.stringify({checks,time:r.time,frames:r.frames.length,population:r.population,meteorSamples:met,encodedBytes:bytes,fullBytes:full,selected:chosen.length,exactDevSimulation:true,notOnlineRoom:true}))
})().catch(e=>{console.error(e.stack);process.exit(1)})
