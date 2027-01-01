const fs=require('node:fs'),assert=require('node:assert/strict')
const root=process.argv[2]||'.'
const read=f=>fs.readFileSync(require('node:path').join(root,f),'utf8')
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={location:{search:""},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,seed:+process.argv[2]||42,seconds:+process.argv[3]||360,document:el,Image:class{},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop},full:process.argv.includes('--full'),returnWaveSlice:dt=>dt,canAutoAttack:()=>false,clearTouch:noop,clearMouseAttack:noop}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/crater.js'))s=s.replace('let prepared=false','let prepared=true').replace('return {get on(){return on},','return {qaLocked:()=>storms.find(m=>time-m.t>=tracking&&time-m.t<impactAt),get on(){return on},')
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 return s
}).join('\n')
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m)
assert(jade,'Missing Druid projectile helpers')
src+='\n'+jade[0]
const run=Function(...Object.keys(env),src+`
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{}
crater.select('ffa')
const rawAction=action
let dashes=new Map()
action=(q,...args)=>{
 if(args[0]===5&&q.act!==5)dashes.set(q,(dashes.get(q)||0)+1)
 return rawAction(q,...args)
}
function setup(heroes,seed){
 simulationRandom=randomStream(seed)
 time=0;arrows.length=poisonSeeds.length=0
 newWorld();tiles.fill(0);items=[];loot.length=0;refill=itemRefill=Infinity;fx=[]
 profiles=[makeProfile(heroClasses.frontliner),...heroes.map(makeProfile)]
 units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];p.hp=0;p.dead=Infinity
 for(const [i,q] of units.entries())Object.assign(q,{x:800+((i+2)%3)*1700,y:800+Math.floor((i+2)/3)*1100,inv:0,next:0})
 wild.reset()
 const actors=wild.targets()
 actors.length=0
 dashes=new Map()
 return actors
}
const dt=1/60
function frame(actors,collect=false,combat=false,afterTick=null){
 time+=dt
 crater.tick(dt,actors,()=>null,(q,a,s,d)=>{action(q,7,d,q.a);q.dir=a;q.v=s})
 if(afterTick)afterTick()
 if(collect)forage(dt)
 if(combat)stepCombatFrame(dt);else for(const q of units.slice(1))if(q.hp)step(q,p,dt)
}
const metrics={meteor:[],lava:[],boss:[],edge:[],ffa:[]}
for(const [name,offset,stamina,inv] of [['walk',150,3,0],['no-stamina',0,0,0],['immune',0,3,2],['wall',0,3,0],['stun',0,3,0],['root',0,3,0],['attack',0,3,0]]){
 const actors=setup([heroClasses.frontliner],57),q=b
 Object.assign(q,{x:1680,y:1680})
 time=29.9
 q.stamina=stamina;q.regen=Infinity;q.inv=inv
 if(name==='stun')q.stunUntil=33.2
 if(name==='root')q.rootUntil=33.2
 if(name==='attack'){attack(q,0);q.dur=4}
 if(name==='wall')for(let y=18;y<=24;y++)tiles[y*W+20]=6
 let ref=null
 for(let i=0;i<220;i++){
  frame(actors,false,false,()=>{
   const mark=crater.qaLocked()
   if(!ref&&mark){
    if(offset)Object.assign(q,{x:mark.x+offset,y:mark.y})
    if(name==='immune')q.inv=2
    ref={x:q.x,y:q.y}
   }
  })
 }
 assert(safe(q)&&q.stamina>=0)
 metrics.edge.push({name,spent:dashes.get(q)||0,damage:maxHp(q)-q.hp,stamina:q.stamina})
}

for(const seed of [10991,85108,159225]){
 const actors=setup(HERO_LIST.slice(0,9),seed)
 time=29
 const charges=units.slice(1).map(q=>maxStamina(q))
 for(let i=0;i<250;i++)frame(actors)
 let hit=0,spent=0,remaining=0
 for(const [i,q] of units.slice(1).entries()){
  if(q.hp<maxHp(q))hit++
  if(q.hp<maxHp(q)&&q.stamina>=1)remaining++
  spent+=dashes.get(q)||0
  assert(q.stamina>=0&&q.stamina<=charges[i]+1e-8&&safe(q))
 }
 metrics.meteor.push({seed,hit,spent,hitWithDash:remaining})
}
for(const seed of [11,42,83])for(const alternate of [false,true]){
 const actors=setup([heroClasses.frontliner],seed),q=b
 Object.assign(q,{x:1000,y:1040})
 const pool={id:'pool',volcanic:true,x:1120,y:1040,r:42,hp:0,t:0,ready:0,phase:0}
 actors.push(pool)
 loot.push({x:alternate?1300:1120,y:1040,v:20,t:-1})
 if(!alternate)loot.push({x:1000,y:1230,v:10,t:-1})
 const bad=loot[0],good=alternate?bad:loot[1]
 let nearest=10000,inLava=0,reversals=0,prev=null
 for(let j=0;j<300;j++){
  frame(actors,true)
  nearest=Math.min(nearest,dist(q,pool))
  if(dist(q,pool)<53)inLava++
  const brain=botBrains.get(q)
  if(Number.isFinite(brain?.walkHeading)&&prev!==null&&Math.cos(brain.walkHeading-prev)<-.5)reversals++
  prev=brain?.walkHeading??null
  if(!loot.includes(good))break
 }
 metrics.lava.push({seed,alternate,badCollected:!loot.includes(bad),goodCollected:!loot.includes(good),nearest:Math.round(nearest),inLava,reversals,goal:botBrains.get(q)?.goal?.v})
}
for(const [name,hero] of [['turtle',heroClasses.marksman],['rex',heroClasses.frontliner]])for(const hp of [1,.45]){
 const actors=setup([hero],183),q=b
 Object.assign(q,{x:1000,y:1000,hp:Math.round(maxHp(q)*hp)})
 const o={x:1160,y:1000,id:name,r:name==='rex'?66:100,hp:3,volcanic:true,keys:Array.from({length:8},()=>({})),a:Math.PI,state:'idle',t:0,ready:1000,tail:-10,turn:1000,phase:0,until:0}
 actors.push(o)
 for(let j=0;j<240;j++)frame(actors,false,true)
 metrics.boss.push({id:name,hp,remaining:o.hp,damage:3-o.hp,goal:botBrains.get(q)?.goal?.id,stamina:q.stamina})
}
if(full)for(const map of ['forest','crater'])for(const seed of [10991,85108,159225]){
 simulationRandom=randomStream(seed);crater.select(map==='crater'?'ffa':'practice')
 time=0;arrows.length=poisonSeeds.length=0;newWorld();fx=[]
 profiles=[heroClasses.frontliner,...dealBotHeroes(9)].map(makeProfile)
 units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1]
 placeEntrants();wild.reset()
 dashes=new Map()
 let deaths=0,meteor=0,meteordamage=0,neutralHits=0,neutralKills=0,lava=0
 const previous=itemDamage,damage=wild.damage
 itemDamage=(q,n,owner,reason)=>{
  const hp=q.hp
  previous(q,n,owner,reason)
  if(hp>q.hp&&q!==p){
   if(reason==='Nổ núi lửa'){
    meteordamage+=hp-q.hp
    if(n===26)meteor++
   }
   if(reason==='Dung nham')lava+=hp-q.hp
   if(!q.hp)deaths++
  }
 }
 wild.damage=(o,q)=>{
  const hp=o.hp
  damage(o,q)
  if(q!==p&&['turtle','rex'].includes(o.id)&&o.hp<hp){neutralHits++;if(!o.hp)neutralKills++}
 }
 for(let i=0;i<360*30;i++)stepMatch(1/30)
 itemDamage=previous;wild.damage=damage
 const summary=units.slice(1).map(q=>({hero:q.profile.heroClass.id,k:q.profile.kills,d:q.profile.deaths,l:q.profile.level,xp:totalXp(q.profile),stamina:q.stamina}))
 metrics.ffa.push({map,seed,deaths,meteor,meteordamage,lava,neutralHits,neutralKills,summary})
}
if(typeof botMeteorEscape==='function'){
 assert(metrics.meteor.every(x=>x.hit===0))
 assert(metrics.lava.every(x=>x.goodCollected&&x.inLava===0&&x.reversals===0))
 assert(metrics.lava.filter(x=>!x.alternate).every(x=>!x.badCollected))
 assert(metrics.boss.filter(x=>x.hp===1).every(x=>x.damage===3))
 assert(metrics.boss.filter(x=>x.hp<1).every(x=>x.damage===0))
 assert(metrics.edge.filter(x=>['walk','immune','no-stamina','root','stun','attack'].includes(x.name)).every(x=>x.spent===0))
 assert(metrics.edge.filter(x=>['walk','immune','wall'].includes(x.name)).every(x=>x.damage===0))
}
console.log(JSON.stringify(metrics))
`)
run(...Object.values(env))
