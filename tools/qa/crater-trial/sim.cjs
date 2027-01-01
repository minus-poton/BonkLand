const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.resolve(process.argv[2]||'bonk-crater-base'),map=process.argv[3]||'crater',seed=+(process.argv[4]||10991),seconds=+(process.argv[5]||360)
assert(['forest','crater'].includes(map)&&seconds>0&&seconds<=360)
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={location:{search:""},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,seed,seconds,map,document:el,Image:class{decode(){return Promise.resolve()}},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop}}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/crater.js')&&process.argv[6]==='headless-crater'){
  const original="const crater=createCraterRuntime({headless:typeof window==='undefined'||typeof document==='undefined'})"
  assert(s.includes(original),'Missing Crater adapter')
  s=s.replace(original,'const crater=createCraterRuntime({headless:true,isHuman:q=>q===p})')
 }
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 return s
}).join('\n')
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m)
assert(jade,'Missing Druid projectile helpers')
src+='\n'+jade[0]
const sourceHash=crypto.createHash('sha256').update(src).digest('hex')
const run=Function(...Object.keys(env),src+String.raw`
return (async()=>{
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{}
const cancelAnimationFrame=()=>{}
const lootType=new WeakMap(), rows=new Map(), generated={}
const positive=v=>Number.isFinite(v)&&v>=0
const rawPush=loot.push
loot.push=function(...ms){
 const stack=new Error().stack
 let kind= /at spill \(/.test(stack)?'death':/at (?:Object\.)?(?:hit|damage) \(/.test(stack)?'boss':/at (?:spawn|newWorld|forage) \(/.test(stack)?'natural':null
 if(!kind)throw Error('Unknown XP loot source '+stack)
 for(const m of ms){lootType.set(m,kind);generated[kind]=(generated[kind]||0)+1}
 return rawPush.apply(this,ms)
}
const originalHooks=runHeroHooks
runHeroHooks=(name,q,payload)=>{
 if(name==='onPickup'&&payload.kind==='mushroom'){
  const k=lootType.get(payload.mushroom)
  assert(k,'Unknown collected XP loot')
  assert(positive(payload.xpGain))
  rows.get(q.profile).xp[k]+=payload.xpGain
  rows.get(q.profile).collect[k]++
 }
 return originalHooks(name,q,payload)
}
const originalGain=gainXP
gainXP=(q,n)=>{
 if(q.profile.level<15){
  const stack=new Error().stack
  const row=rows.get(q.profile)
  if(/at gainDamageXP \(/.test(stack))row.xp.combat+=n
  else if(!/at forage \(/.test(stack)){
   assert.equal(n,40,'Unexpected non-farm non-damage gainXP amount')
   row.xp.combat+=n
  }
 }
 const r=originalGain(q,n)
 const row=rows.get(q.profile);row.peak=Math.max(row.peak,q.profile.level);return r
}
const originalElim=recordElimination,lastDamage=new WeakMap()
const originalDamage=recordDamage
recordDamage=(o,q,n,source)=>{
 if(n>0){
  lastDamage.set(o,{source:source||(!q?'unlabelled':'combat'),n,by:q?'hero':'terrain'})
  if(!q&&rows.has(o.profile)){
   const r=rows.get(o.profile)
   r.environmentDamage+=n
   r.environmentHits[source||'unlabelled']=(r.environmentHits[source||'unlabelled']||0)+1
  }
 }
 return originalDamage(o,q,n,source)
}
recordElimination=(o,k)=>{
 if(!k){const r=rows.get(o.profile),cause=lastDamage.get(o)?.source||'unknown';r.environmentDeaths++;r.causes[cause]=(r.causes[cause]||0)+1}
 return originalElim(o,k)
}
await crater.prepare('ffa',map)
crater.select('ffa')
assert.equal(crater.on,map==='crater','Map selection')
simulationRandom=randomStream(seed)
const roster=dealBotHeroes(9)
simulationRandom=randomStream(seed)
arrows.length=poisonSeeds.length=0
newWorld()
profiles=[heroClasses.frontliner,...roster].map(makeProfile)
units=profiles.map((pf,i)=>{const q=unit(0,pf);q.a=i===0?0:Math.PI;q.dead=Infinity;q.inv=1.2;return q})
p=units[0];b=units[1]
for(const q of units){
 const h=q.profile.heroClass
 rows.set(q.profile,{id:h.id,role:h.label,peak:1,xp:{natural:0,death:0,boss:0,combat:0},collect:{natural:0,death:0,boss:0},environmentDeaths:0,environmentDamage:0,environmentHits:{},causes:{}})
}
placeEntrants();wild.reset();jackpot.reset()
const initial={loot:loot.length,actors:wild.targets().reduce((out,o)=>(out[o.id]=(out[o.id]||0)+1,out),{}),items:items.length}
const originalCraterHit=crater.hit, bossHits={},bossKills={},bossHP=new Map()
crater.hit=(o,...args)=>{
 const hp=o.hp,r=originalCraterHit(o,...args)
 if(o.hp<hp)bossHits[o.id]=(bossHits[o.id]||0)+(hp-o.hp)
 if(hp>0&&!o.hp)bossKills[o.id]=(bossKills[o.id]||0)+1
 return r
}
for(const o of wild.targets())bossHP.set(o,o.hp)
const check=(tick)=>{
 for(const u of units){
  assert(Number.isFinite(u.x+u.y+u.hp+u.stamina)&&u.stamina>=-1e-7&&u.profile.skills.length<=5,'Invalid simulation '+tick)
  const r=rows.get(u.profile);r.peak=Math.max(r.peak,u.profile.level)
 }
}
for(let i=1;i<=seconds*30;i++){
 matchWall=i/30
 stepMatch(Math.min(1/30,360-time))
 if(i%30===0)check(i)
}
assert(Math.abs(time-seconds)<1e-6,'Unexpected end '+time)
const out=units.map((q,i)=>{
 const pf=q.profile
 const r=rows.get(pf)
 return {i,afk:i===0,...r,level:pf.level,kills:pf.kills,deaths:pf.deaths,assists:pf.assists,finalXp:totalXp(pf),reserveXp:pf.reserveXp}
})
return {map,seed,seconds,time,initial,generated,bossHits,bossKills,players:out}
})()
`)
run(...Object.values(env)).then(result=>console.log(JSON.stringify({sourceHash,...result}))).catch(e=>{console.error(e);process.exitCode=1})
