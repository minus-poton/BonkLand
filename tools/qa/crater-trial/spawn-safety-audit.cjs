const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.resolve(process.argv[2]||'.'), overlay=null
const read=f=>fs.readFileSync(overlay&&fs.existsSync(path.join(overlay,f))?path.join(overlay,f):path.join(root,f),'utf8')
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={mode:process.argv[3]||'candidate',location:{search:""},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,document:el,Image:class{},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop},sha:o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex')}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 if(f.endsWith('/crater.js'))s=s.replace('return {get on(){return on}', 'return {testMode(v){prepared=v;select("ffa")},qaStorms(){return storms},get on(){return on}')
 return s
}).join('\n')
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m)
assert(jade)
src+='\n'+jade[0]
const run=Function(...Object.keys(env),src+`
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{}
const counts=a=>a.reduce((m,o)=>(m[o.id]=(m[o.id]||0)+1,m),{})
const tally=a=>a.reduce((m,o)=>(m[o.v]=(m[o.v]||0)+1,m),{})
const overlaps=(o,m,pad=0)=>dist(o,m)<((o.id==='pool'||o.id==='vent'?53:o.r)+pad)-1e-7
const eggBad=(o,pad=0)=>{
 const R=o.r+pad
 for(let y=Math.floor((o.y-R)/T);y<=Math.floor((o.y+R)/T);y++)for(let x=Math.floor((o.x-R)/T);x<=Math.floor((o.x+R)/T);x++){
  if(valid(x,y))continue
  const dx=Math.max(x*T-o.x,0,o.x-(x+1)*T),dy=Math.max(y*T-o.y,0,o.y-(y+1)*T)
  if(dx*dx+dy*dy<R*R-1e-7)return true
 }
 return false
}
function testReset(seed,isCrater){
 simulationRandom=randomStream(seed)
 crater.testMode(isCrater)
 arrows.length=poisonSeeds.length=0
 newWorld()
 profiles=[heroClasses.frontliner,...dealBotHeroes(9)].map(makeProfile)
 units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];placeEntrants();wild.reset()
}
const report={initial:{},refill:{},forced:[],checks:0}
for(let seed=1;seed<=60;seed++){
 testReset(seed,true)
 const actors=wild.targets(),overlap=m=>actors.filter(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,m))
 for(const m of items)for(const o of overlap(m))report.initial[o.id]=(report.initial[o.id]||0)+1
 const prior=items.slice()
 for(let k=0;k<25;k++)spawnItem(k%3)
 for(const m of items.slice(prior.length))for(const o of overlap(m))report.refill[o.id]=(report.refill[o.id]||0)+1
}
testReset(42,true);tiles.fill(0);items=[];loot.length=0
const actors=wild.targets();actors.splice(0,actors.length)
const pool={x:2440,y:2040,r:42,id:'pool',hp:0,volcanic:true,phase:0,ready:0,t:0}
actors.push(pool)
let rolls=0,xx=Math.floor(pool.x/T),yy=Math.floor(pool.y/T)
simulationRandom=()=>((rolls++%2===0?xx/W:yy/H)+.000001)
spawnItem(0)
report.forced.push({type:'pool',items:items.length,rolls})
simulationRandom=randomStream(42);items=[]
const rex={id:'rex',volcanic:true,x:2400,y:2000,r:66,hp:12,a:0,state:'fire',t:10,ready:99,tail:-10,beat:-1}
actors.splice(0,actors.length,rex);time=12
const flame={x:2698,y:1938};const notFlame={x:2120,y:1938}
report.forced.push({type:'fire',inside:spawnDanger(flame),outside:spawnDanger(notFlame)})
actors.splice(0,actors.length);time=30
crater.tick(.01,actors,()=>null,()=>{})
const storms=crater.qaStorms()
const m=storms[0]
time=m.t+.7
report.forced.push({type:'meteor',inside:spawnDanger(m),outside:spawnDanger({x:m.x+250,y:m.y}),visible:!!crater.danger(m)})
const expected=mode==='candidate'?1:0
function check(test){assert(test);report.checks++}
check((report.forced[0].items===0)===!!expected)
check(report.forced[1].inside===expected&&report.forced[1].outside===0)
check(report.forced[2].inside===expected&&report.forced[2].outside===0&&report.forced[2].visible)
let q=units[0]
q.hp=0;q.dead=time
for(const u of units.slice(1))Object.assign(u,{x:4800,y:3500,hp:100})
xx=Math.floor(m.x/T);yy=Math.floor(m.y/T);rolls=0
simulationRandom=()=>((rolls++%2===0?xx/W:yy/H)+.000001)
revive(q)
const firstRespawn={x:q.x,y:q.y}
report.forced.push({type:'respawn',inside:dist(q,m)<160+29,candidateDistance:dist(q,m),safe:safe(q),alive:q.hp>0})
check(q.hp>0&&safe(q))
check((dist(q,m)>=160+29)===!!expected)
time=m.t-.1
report.forced.push({type:'meteor-hidden',inside:spawnDanger(m)})
check(spawnDanger(m)===0)
time=m.t+.4
report.forced.push({type:'meteor-tracking',inside:spawnDanger(m)})
check(spawnDanger(m)===0)
time=m.t+1.7
report.forced.push({type:'meteor-expired',inside:spawnDanger(m)})
check(spawnDanger(m)===0)
time=m.t+.7
for(const u of units.slice(1))u.hp=0
left=Math.floor(W/2)-1;topRow=Math.floor(H/2)-1
for(const storm of storms){storm.x=W*T/2;storm.y=H*T/2;storm.t=time-.7}
q.hp=0;q.dead=time
simulationRandom=randomStream(19)
revive(q)
report.forced.push({type:'respawn-unavoidable',safe:safe(q),alive:q.hp>0,danger:spawnDanger(q)})
check(q.hp>0&&safe(q))
if(expected)check(spawnDanger(q)>0)
if(expected){check(Object.keys(report.initial).length===0);check(Object.keys(report.refill).length===0)}
else{check(Object.keys(report.initial).length>0);check(Object.keys(report.refill).length>0)}

console.log(JSON.stringify(report))
`);run(...Object.values(env))
