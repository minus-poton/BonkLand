const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f))
const noop=()=>{}
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}})
const env={location:{search:""},rangeTest:process.argv[2]==='range',window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,spec:process.argv[2]==="spec",inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,seed:+process.argv[2]||42,seconds:+process.argv[3]||360,document:el,Image:class{},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,sfxCtx:null}
let src=pieces.map(f=>{
 let s=read(f)
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'))
 return s
}).join('\n')
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m)
assert(jade,'Missing Druid projectile helpers')
src+='\n'+jade[0]
const sounds=read('src/engine/sfx.js')
const encounter=sounds.match(/^const encounterSfx=[\s\S]*?^\}\)\(\)/m)
const soundReady=sounds.match(/^function sfxReady\(\) \{[\s\S]*?^\}/m)
assert(encounter&&soundReady,'Missing encounter audio helpers')
src+='\n'+soundReady[0]+'\n'+encounter[0]
const run=Function(...Object.keys(env),src+`
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{}
simulationRandom=randomStream(seed)
const cancelAnimationFrame=()=>{}
function resetGame(){
 arrows.length=poisonSeeds.length=0
 newWorld()
profiles=[heroClasses.frontliner,...dealBotHeroes(15)].map(makeProfile)
if(spec&&profiles[1].heroClass===jackpotHero)[profiles[1],profiles[2]]=[profiles[2],profiles[1]]
units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];placeEntrants();wild.reset()
}
if(rangeTest){
 const byId=id=>HERO_LIST.find(h=>h.id===id)
 const raw=attack
 let shots=0,retreatShots=0
 attack=(q,a)=>{
  const ok=raw(q,a)
  if(ok&&q===units[1]){
   shots++
   if(botBrains.get(q)?.flee)retreatShots++
  }
  return ok
 }
 for(const hero of ['marksman','jackpot','windwalker']){
  let wins=0,loss=0,deathsWithDash=0
  shots=retreatShots=0
  for(const foe of ['frontliner','ninja','lancer','assassin'])for(let i=1;i<=12;i++){
   simulationRandom=randomStream(i)
   resetGame()
   units.splice(3);profiles.splice(3)
   p.hp=0;p.dead=Infinity
   tiles.fill(0);items=[];loot.length=0;refill=itemRefill=Infinity
   for(const o of wild.targets())o.x+=3500
   const [q,v]=[hero,foe].map((id,k)=>{
    const u=units[k+1]=unit(0,profiles[k+1]=makeProfile(byId(id)))
    Object.assign(u,{x:1800+(k-.5)*(140+i*14),y:1400,a:k*Math.PI,inv:0,next:0})
    return u
   })
   for(let j=0;j<1800&&q.hp&&v.hp;j++)stepMatch(1/30)
   if(!q.hp){loss++;if(q.stamina>=1)deathsWithDash++}
   if(!v.hp)wins++
  }
  console.log({hero,wins,loss,timeout:48-wins-loss,deathsWithDash,shots,retreatShots})
 }
 return
}
if(spec){
 const probe=(${read('tools/qa/bot15/cis-ai-probe.js')})
 for(let i=1;i<=16;i++){
  simulationRandom=randomStream(i)
  const rows=probe(i).assertions
  assert.equal(rows.length,18)
  assert.deepEqual(rows.filter(a=>!a.pass),[])
 }
 console.log('PASS 288 guard and disguise checks')
 function scenario(hero=heroClasses.frontliner){
 resetGame()
 tiles.fill(0);items=[];loot.length=0;refill=itemRefill=Infinity
 units.splice(2);profiles.splice(2)
 p=units[0];const q=units[1]=unit(800,profiles[1]=makeProfile(hero))
 Object.assign(q,{x:800,y:840,a:0,inv:0,next:0})
 Object.assign(p,{x:1000,y:840,a:Math.PI,inv:0})
 return q
}
for(const hz of [30,60,120]){
 const times=[]
 for(let i=0;i<30;i++){
  const q=scenario(heroClasses.marksman),brain={style:botStyle(q),cues:new WeakMap(),checkAt:0,tried:new WeakSet()}
  const missile={owner:p,dx:-1,dy:0,x:1090,y:q.y,hits:new Set(),remaining:395,angle:Math.PI}
  arrows.push(missile)
  let sight,evade
  for(let n=0;n<hz;n++){
   time=n/hz
   if(botTrack(q,brain,p)&&sight===undefined)sight=time
   botIncoming(q,brain,p)
   if(brain.incoming)evade=time
   if(sight&&evade)break
  }
  assert(sight>=.205&&sight<.4&&evade>=.205&&evade<.45)
  times.push(sight)
  const old=brain.track.a
  p.x=q.x;p.y=q.y+215
  for(let j=0;j<Math.floor(.19*hz);j++){
   time+=1/hz
   const t=botTrack(q,brain,p)
   assert(Math.abs(t.a-old)<.35)
  }
  let prev=brain.track.a
  for(let j=0;j<hz;j++){
   time+=1/hz
   const t=botTrack(q,brain,p)
   assert(Math.abs(t.a-prev)<=7.71/hz);prev=t.a
  }
  assert(Math.abs(prev-Math.PI/2)<.2)
 }
 console.log('sight',hz,Math.min(...times),Math.max(...times))
}
{
 const q=scenario(heroClasses.marksman)
 const brain={style:botStyle(q),cues:new WeakMap(),checkAt:0,tried:new WeakSet()}
 const missile={owner:p,dx:-1,dy:0,x:920,y:q.y,hits:new Set(),remaining:180,angle:Math.PI}
 arrows.push(missile)
 for(let i=0;i<12;i++){
  time=i/60;missile.x=920-950*time
  botIncoming(q,brain,p)
  assert(!brain.incoming)
 }
}
{
 const q=scenario(heroClasses.marksman)
 p.x=955
 smartBot(q,p,0)
 tiles[10*W+12]=5;p.x=970
 time=.04;smartBot(q,p,0)
 const brain=botBrains.get(q)
 assert(brain.brush&&!brain.foe&&!brain.track)
 const mark=brain.brush.x
 p.x=1030;p.y=867
 time=.44;smartBot(q,p,1/60)
 assert.equal(brain.brush.x,mark)
 assert(q.basicMove&&Math.abs(q.a)<.18)
}
{
 const q=scenario()
 p.x=955;q.hp=18
 smartBot(q,p,0)
 tiles[10*W+12]=5;p.x=970
 time=.05;smartBot(q,p,1/60)
 const brain=botBrains.get(q)
 assert(brain.brush&&!brain.brush.probe&&!brain.foe&&!q.basicMove&&cell(q)!==cell(p))
 for(let i=0;i<50;i++){
  time+=1/60;smartBot(q,p,1/60)
  assert(!q.basicMove&&cell(q)!==cell(p))
 }
 assert(q.x<790)
}
{
 const q=scenario()
 tiles[10*W+10]=6
 Object.assign(q,{x:766,y:900,hp:23})
 Object.assign(p,{x:640,y:887})
 const brain={trap:null}
 const cover=botCover(q,brain,p)
 assert(cover&&clearPath(q,cover.turn)&&clearPath(cover.turn,cover.hide)&&!clearPath(p,cover.hide))
 let hid=false
 for(let i=0;i<140;i++){
  stepMatch(1/60)
  assert(tiles[cell(q)]!==6)
  if(!clearPath(p,q)){hid=true;break}
 }
 assert(hid)
}
{
 const q=scenario()
 const boar=wild.targets().find(o=>o.id==='wild-boar')
 assert(boar)
 for(const o of wild.targets())if(o!==boar&&o.x<3000)o.x+=3000
 Object.assign(boar,{x:800,y:840,ready:0,until:3,state:'idle'})
 Object.assign(q,{x:1065,y:840})
 p.x=1240
 let lured=false
 for(let i=0;i<135;i++){
  stepMatch(1/60)
  if(botBrains.get(q).lure)lured=true
 }
 assert(lured&&boar.seen.has(p)&&!boar.seen.has(q))
}
{
 const q=scenario()
 p.x=2500
 const king=wild.targets().find(o=>o.id==='mushroom-king')
 Object.assign(king,{x:q.x+140,y:q.y,hp:1})
 for(let i=0;i<135;i++)stepMatch(1/60)
 assert(!king.hp&&loot.length>0&&q.profile.xp>0)
}
{
 const q=scenario()
 p.x=2500
 const king=wild.targets().find(o=>o.id==='mushroom-king')
 Object.assign(king,{x:q.x+140,y:q.y,hp:10})
 let harvested=false
 for(let i=0;i<180;i++){
  stepMatch(1/60)
  if(q.profile.xp>0&&king.hp===9){harvested=true;break}
 }
 assert(harvested)
}
{
 const q=scenario()
 q.hp=20;p.x=2500
 const king=wild.targets().find(o=>o.id==='mushroom-king')
 Object.assign(king,{x:q.x+140,y:q.y,hp:1})
 items.push({kind:0,x:660,y:q.y})
 for(let i=0;i<75;i++)stepMatch(1/60)
 assert(q.hp>20&&king.hp===1)
}
{
 const q=scenario()
 q.profile.skills=['combo','stamina_break']
 q.combo=2;q.until=1;p.x=q.x+65
 const brain={style:botStyle(q),near:1}
 assert(!botCast(q,brain,p,65,0))
 assert.equal(q.act,1)
 q.combo=0
 assert(botCast(q,brain,p,65,0))
}
{
 const q=scenario()
 const brain={style:botStyle(q),track:{a:0,ready:true,x:p.x,y:p.y},itemAt:0,near:1,edge:.1}
 q.held='sword';p.x=870
 assert(!botItem(q,brain,p))
 p.hp=5
 assert(botItem(q,brain,p)&&!q.held)
}
{
 const q=scenario()
 q.held='banana-peel'
 const brain={style:botStyle(q),track:{a:0,ready:true},itemAt:0,near:1,flee:true}
 assert(!botItem(q,brain,p))
 p.x=910
 assert(botItem(q,brain,p))
 p.x=865
 time=.1;wild.tick(.1)
 assert.equal(p.act,7)
}
{
 const builds=new Set()
 for(const hero of HERO_LIST){
  const perHero=new Set()
  for(let n=0;n<20;n++){
   const q=unit(0,makeProfile(hero))
   for(let level=3;level<=15;level+=3){
    q.profile.level=level
    const options=passiveOffer(q)
    assert(options.length>0&&options.length<=3)
    const choice=botChooseCore(q,options)
    assert(options.includes(choice)&&chooseSkill(q,choice.id))
   }
   assert.equal(new Set(q.profile.skills).size,5)
   const build=q.profile.skills.slice().sort().join()
   perHero.add(build);builds.add(build)
  }
  assert(perHero.size>5)
 }
 console.log('distinct builds',builds.size)
}

{
 const q=scenario(jackpotHero)
 p.x=q.x+90
 q.held='shield'
 for(let j=0;j<45&&!(q.shield>time);j++)stepMatch(1/60)
 assert(q.shield>time&&wild.block(q,aim(q,p)))
 const shield=q.shield
 for(let j=0;j<20;j++)stepMatch(1/60)
 assert(q.shield===shield&&jackpot.active(q))
}
{
 const q=scenario()
 units.push(unit(2500,makeProfile(heroClasses.frontliner)))
 q.profile.kills=5
 time=350
 smartBot(q,p,0)
 const brain=botBrains.get(q)
 assert(brain.stakes<0)
 p.profile.kills=6
 botLook(q,brain)
 assert(brain.stakes>0)
}
for(const [hp,enemy,d] of [[.37,1,95],[.39,1,95],[1,.2,210],[1,.2,310]]){
 const hist=[0,0,0,0]
 let hits=0,early=0
 for(let i=0;i<30;i++){
  simulationRandom=randomStream(i+1)
  const q=scenario()
  q.hp=Math.round(maxHp(q)*hp);p.hp=Math.round(maxHp(p)*enemy);p.x=q.x+d
  for(const o of wild.targets())o.x+=3000
  let count=0
  for(let j=0;j<(hp===1?240:180);j++){
   if(hp<1){p.x=q.x+d;p.y=q.y}
   else p.x+=2
   const last=q.act
   stepMatch(1/60)
   if(q.act===5&&last!==5)count++
   if(hp===1&&p.hp<Math.round(maxHp(p)*enemy)){hits++;if(j<180)early++;break}
  }
  hist[count]++
 }
 console.log({hp,enemy,d,hist,hits,early})
 if(hp===1)assert(hits>=20)
 else assert(hist[2]+hist[3]>=25&&hist[3]>0&&hist[3]<30)
}

{
 const q=scenario()
 p.x=q.x+85
 const brain={style:{tempo:.6,space:.9,nerve:.2},history:[],closeFoes:[p],near:1,margin:1,edge:.1,side:1,routeAt:0}
 const track={a:0,ready:true}
 const act=()=>botFeint(q,brain,p,track,dist(q,p),botBasic(q),1/60)
 assert(!act())
 for(const t of [1,2]){
  time=t;p.act=2;p.contacts=new Set()
  botObserve(brain,p,q)
  botObserve(brain,p,q)
 }
 assert.equal(brain.habits.get(p).n,2)
 p.act=1;time=2.5
 const saved=simulationRandom
 simulationRandom=()=>.15
 try{
  const x=q.x
  assert(act()&&q.x<x)
  p.act=3;p.contacts=new Set();time+=.05
  assert(act()&&!brain.counter)
  time+=.18
  assert(act()&&!brain.counter)
  time+=.14
  assert(!act()&&brain.counter===p)
  p.act=1;brain.feintAt=0;brain.finish=true
  assert(!act())
  brain.finish=false;time=10
  assert(!act())
 }finally{simulationRandom=saved}
}
{
 const q=scenario()
 p.x=925;p.a=0;p.act=2;p.hit=false
 const u=unit(1000,makeProfile(heroClasses.frontliner))
 Object.assign(u,{x:1000,y:q.y,inv:0,hp:25})
 const brain={style:botStyle(q),foe:null}
 botSkirmish(q,brain,[p,u])
 assert(brain.scene?.target===u&&brain.scene.at>=time+.205)
 botSkirmish(q,brain,[p])
 assert(!brain.scene)
}
for(const core of ['cyclone_armor','jungle_quake_wide']){
 const q=scenario()
 q.profile.level=12;q.profile.skills=[core]
 p.x=q.x+65
 const brain={style:botStyle(q),near:2}
 assert(botCast(q,brain,p,65,0))
 assert.equal(q.act,core==='cyclone_armor'?8:4)
}
{
 const q=scenario(jackpotHero)
 const t={point:{x:1035,y:q.y},ready:true,a:0}
 const brain={foe:p,track:t}
 q.win777='bomb'
 p.x=q.x+100
 assert(!botCast(q,brain,p,100,0)&&q.win777==='bomb')
 p.x=t.point.x
 tiles[10*W+11]=6
 assert(!botBombSafe(q,t,0))
 tiles.fill(0)
 assert(botCast(q,brain,p,235,0)&&items.some(m=>m.boost&&m.owner===q))
}
{
 const q=scenario(jackpotHero)
 q.win777='chicken'
 assert(!botCast(q,{},p,200,0))
 q.hp=20
 assert(botCast(q,{},p,200,0)&&q.hp>20)
}
for(const hero of [heroClasses.marksman,jackpotHero,windHero]){
 const q=scenario(hero)
 const move=botBasic(q),brain={margin:.45,near:0,closeFoes:[p],style:botStyle(q)}
 const t={ready:true,a:0,point:p,x:1040,y:q.y}
 p.x=q.x+90
 assert(!botShootBack(q,brain,p,t,move,260,90))
 p.x=q.x+240
 q.profile.skillReady[1]=time+4
 assert(botShootBack(q,brain,p,t,move,260,240)&&q.basicMove)
}
for(const branch of ['bear','wolf','poison']){
 const q=scenario(druidHero)
 q.profile.level=15
 const options=availablePassives(q).filter(s=>s.branch===branch)
 assert(options.length&&chooseSkill(q,botChooseCore(q,options).id))
 assert.equal(q.profile.lockedBranch,branch)
 assert(!availablePassives(q).some(s=>s.branch&&s.branch!==branch))
}
{
 const q=scenario(lancerHero)
 for(const level of [6,9,12]){
  q.profile.level=level
  const options=availablePassives(q).filter(s=>s.id.startsWith('lance_'))
  assert(options.length&&chooseSkill(q,botChooseCore(q,options).id))
 }
 assert.equal(q.profile.skills.length,3)
}
 console.log('PASS tactical scenarios')
 return
}
resetGame()
const stats={casts:0,items:0,dashes:0,attacks:0,third:0,strings:0,cover:0,brush:0,probes:0,lures:0,kingHits:0}
const hide=botCover,lost=botLostSight,bait=botLure,guardBrush=botCheckBrush
botCover=(...args)=>{const path=hide(...args);if(path)stats.cover++;return path}
botLostSight=(q,b)=>{const prev=b.brush;lost(q,b);if(b.brush!==prev)stats.brush++}
botCheckBrush=(q,b,dt)=>{const prev=q.contacts,r=guardBrush(q,b,dt);if(prev!==q.contacts&&q.basicMove)stats.probes++;return r}
botLure=(q,b,...args)=>{const was=b.lureUntil>time,r=bait(q,b,...args);if(r&&!was)stats.lures++;return r}
const feint=botFeint,scan=botSkirmish
stats.feints=stats.counters=stats.scenes=0
botFeint=(q,b,...args)=>{const old=b.feint,until=b.counterUntil,r=feint(q,b,...args);if(!old&&b.feint)stats.feints++;if(until!==b.counterUntil)stats.counters++;return r}
botSkirmish=(q,b,close)=>{const prev=b.scene;scan(q,b,close);if(b.scene&&prev?.target!==b.scene.target)stats.scenes++}
const kings=wild.targets().filter(o=>o.id==='mushroom-king')
const lives=kings.map(o=>o.hp)
const cast=castHeroSkill,atk=attack,dodge=botDodge
castHeroSkill=(q,i,a)=>{let result=cast(q,i,a);if(result){stats.casts++;q.castAt=time}return result}
attack=(q,a)=>{let result=atk(q,a);if(result){stats.attacks++;if(q.combo===0)stats.third++;if(time-q.castAt<1.6){stats.strings++;q.castAt=-10}}return result}
botDodge=(...args)=>{let result=dodge(...args);if(result)stats.dashes++;return result}
const aiOld=wild.ai
wild.ai=(q,...rest)=>{const prev=q.held,r=aiOld(q,...rest);if(prev&&prev!==q.held)stats.items++;return r}
for(let i=0;i<seconds*30;i++){
 stepMatch(1/30)
 for(let j=0;j<kings.length;j++){
  stats.kingHits+=Math.max(0,lives[j]-kings[j].hp)
  lives[j]=kings[j].hp
 }
 if(i%30===0)for(const u of units)assert(Number.isFinite(u.x+u.y+u.hp+u.stamina)&&u.stamina>=0&&u.profile.skills.length<=5)
}
console.log({seed,time,...stats,kills:profiles.reduce((n,pf)=>n+pf.kills,0),builds:new Set(profiles.slice(1).map(pf=>pf.skills.slice().sort().join())).size})
`)
run(...Object.values(env))
