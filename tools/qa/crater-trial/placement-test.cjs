const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.resolve(process.argv[2]||'../bonk-crater-base'), overlay=process.argv[3]?path.resolve(process.argv[3]):null
const read=f=>fs.readFileSync(overlay&&fs.existsSync(path.join(overlay,f))?path.join(overlay,f):path.join(root,f),'utf8')
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={location:{search:""},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,document:el,Image:class{},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop},sha:o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex')}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 if(f.endsWith('/crater.js'))s=s.replace('return {get on(){return on}', 'return {testMode(v){prepared=v;select("ffa")},get on(){return on}')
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
const report={seeds:60,crater:[],forest:[],edge:{},rock:{}}
for(let seed=1;seed<=report.seeds;seed++){
 for(const isCrater of [true,false]){
  testReset(seed,isCrater)
  const actors=wild.targets(),ids=counts(actors),initial=loot.slice()
  const eggs=actors.filter(o=>o.id==='egg')
  const hazard=actors.filter(o=>o.id==='pool'||o.id==='vent')
  const row={seed,n:initial.length,xp:tally(initial),hash:sha(initial.map(m=>[m.x,m.y,m.v])),snapshot:sha([Array.from(tiles),initial,items,actors.map(o=>[o.id,o.x,o.y,o.hp]),units.map(q=>[q.x,q.y])]),ids,spikes:items.filter(o=>o.kind===2).length,
   overlap:initial.filter(m=>actors.some(o=>overlaps(o,m))).length,
   buffered:initial.filter(m=>actors.some(o=>overlaps(o,m,18))).length,
   hazard:initial.filter(m=>hazard.some(o=>overlaps(o,m))).length,
   unsafeEggs:eggs.filter(o=>eggBad(o)).length,
   unsafeEggSamples:eggs.filter(o=>Array.from({length:8},(_,k)=>({x:o.x+Math.cos(k*Math.PI/4)*o.r,y:o.y+Math.sin(k*Math.PI/4)*o.r})).some(z=>!safe(z))).length,
   paddedEggs:eggs.filter(o=>eggBad(o,18*Math.SQRT2)).length
  }
  let added=[],invalid=0
  for(let i=0;i<25;i++){
   const before=loot.length
   spawn()
   if(loot.length>before){
    const next=loot.at(-1)
    if(!safe(next)||loot.slice(0,-1).some(m=>cell(m)===cell(next))||items.some(m=>!m.air&&cell(m)===cell(next)))invalid++
    added.push(next)
   }
  }
  row.refill=added.length
  row.refillOverlap=added.filter(m=>actors.some(o=>overlaps(o,m))).length
  row.refillBuffered=added.filter(m=>actors.some(o=>overlaps(o,m,18))).length
  row.refillHazard=added.filter(m=>hazard.some(o=>overlaps(o,m))).length
  row.refillInvalid=invalid
  row.afterRefill=sha([loot.map(m=>[m.x,m.y,m.v]),items])
  items=[]
  for(let i=0;i<60;i++)refillGround()
  row.refilledSpikes=items.filter(o=>o.kind===2).length
  row.refilledKinds=[0,1,2,3].map(k=>items.filter(o=>o.kind===k).length)
  report[isCrater?'crater':'forest'].push(row)
 }
}
testReset(501,true)
const pad=wild.targets().find(o=>(o.id==='pool'||o.id==='vent')&&!loot.some(m=>cell(m)===cell(o))&&!items.some(m=>cell(m)===cell(o)))
assert(pad)
const x=Math.floor(pad.x/T),y=Math.floor(pad.y/T)
let rolls=0
simulationRandom=()=>((rolls++%2===0?x/W:y/H)+0.000001)
let before=loot.length
spawn()
report.edge.forcedHazard={added:loot.length-before,rolls}
tiles.fill(6);rolls=0;before=loot.length
spawn()
report.edge.fullWall={added:loot.length-before,rolls}
report.edge.spawnBounded=rolls<=40
testReset(502,true)
tiles.fill(0);time=3
const rockTarget=units[0],rock={id:'rock',x:800,y:840,r:36,hp:1,volcanic:true,t:0}
Object.assign(rockTarget,{x:935,y:840,hp:100,inv:0})
for(const q of units.slice(1))Object.assign(q,{x:3000,y:1800,inv:0})
crater.hit(rock,rockTarget,()=>null)
report.rock.innerDamage=100-rockTarget.hp
rock.hp=1
Object.assign(rockTarget,{x:936,hp:100,inv:0})
crater.hit(rock,rockTarget,()=>null)
report.rock.boundaryDamage=100-rockTarget.hp
rock.hp=1
Object.assign(rockTarget,{x:935,hp:100,inv:0})
tiles[cell({x:880,y:840})]=6
crater.hit(rock,rockTarget,()=>null)
report.rock.wallDamage=100-rockTarget.hp
const runDrop=typeof placeCraterDrop==='function'?placeCraterDrop:m=>{loot.push(wild.placeGround(m));return true}
function dropFixture(isCrater){
 testReset(511,isCrater)
 tiles.fill(0);time=3;loot.length=0;items=[]
 const existing=wild.targets()
 existing.splice(0,existing.length)
 const neutral={id:'pool',x:840,y:840,r:42,hp:0,volcanic:true,t:time}
 if(isCrater)existing.push(neutral)
 return {actors:existing,neutral}
}
report.drop={}
{
 const {actors,neutral}=dropFixture(true)
 let m={x:1240,y:840,v:20,t:time}
 report.drop.direct=runDrop(m)&&m.x===1240&&m.y===840&&m.v===20
 m={x:840,y:840,v:20,t:time}
 tiles[cell({x:920,y:840})]=6
 runDrop(m)
 report.drop.hazard={safe:!overlaps(neutral,m,18)&&safe(m),reachable:clearPath(neutral,m),value:m.v,coordinate:[m.x,m.y]}
 const count=loot.length;tiles.fill(6)
 report.drop.impossible={result:runDrop({x:840,y:840,v:20,t:time}),changed:loot.length-count}
}
{
 const {actors,neutral}=dropFixture(true)
 const rex={id:'rex',x:855,y:840,r:66,hp:1,volcanic:true,t:time}
 actors.push(rex)
 simulationRandom=randomStream(19081)
 crater.hit(rex,null,()=>null)
 report.drop.rex={count:loot.length,values:tally(loot),blocked:loot.filter(m=>actors.some(o=>overlaps(o,m,18))).length,valid:loot.every(safe)}
}
for(const isCrater of [true,false]){
 const {actors,neutral}=dropFixture(isCrater)
 const dead=units[0]
 Object.assign(dead,{x:840,y:840,inv:0})
 Object.assign(dead.profile,{level:8,xp:60,reserveXp:0})
 simulationRandom=randomStream(1946)
 spill(dead)
 report.drop[isCrater?'deathCrater':'deathForest']={count:loot.length,values:tally(loot),blocked:loot.filter(m=>actors.some(o=>overlaps(o,m,18))).length,valid:loot.every(safe),hash:sha(loot)}
}
return report
`)
const data=run(...Object.values(env))
console.log(JSON.stringify(data,null,2))
