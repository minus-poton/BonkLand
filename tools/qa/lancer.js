async function checkLancer(){
 const assert=(v,label)=>{if(!v)throw new Error(label)}
 const hero={name:lancerHero.name,classId:lancerHero.id}
 startMatch('practice',hero)
 cancelAnimationFrame(matchFrame)
 const target=units[1]
 units=[p,target]
 bot=false
 const reset=(distance=72)=>{
  time=3
  queue=0
  pause=false
  p.x=T*30.5;p.y=T*30.5
  for(let j=-5;j<=5;j++)for(let i=-6;i<=8;i++)tiles[cell(p)+j*W+i]=0
  target.x=p.x+distance;target.y=p.y
  for(const q of units){
   q.profile=makeProfile(q===p?lancerHero:heroClasses.frontliner)
   Object.assign(q,{hp:maxHp(q),combo:0,inv:0,rootUntil:0,stunUntil:0,shield:0,pendingSkill:null})
   action(q,1,0,0)
  }
 }
 function simulate(seconds,fps=60){
  for(let n=0;n<Math.round(seconds*fps);n++){
   time+=1/fps
   stepCombatFrame(1/fps)
   updateVfx(1/fps)
  }
 }
 for(const fps of [30,60,120]){
  reset()
  castHeroSkill(p,0,0)
  simulate(1.5,fps)
  assert(target.hp===88,'Q '+fps+' FPS '+target.hp)
 }
 reset(140)
 castHeroSkill(p,0,0)
 simulate(1.5)
 assert(target.hp===130,'Q miss')
 reset()
 p.profile.skills=['lance_flurry']
 castHeroSkill(p,0,0)
 simulate(1.5)
 assert(target.hp===80,'flurry')
 for(let j=0;j<3;j++){
  reset()
  p.combo=j;p.until=10
  attack(p,0);simulate(.45)
  assert(target.hp===130-[16,19,26][j],'combo '+j)
 }
 reset()
 p.profile.skills=['lance_point'];p.combo=2;p.until=10
 attack(p,0);simulate(.45)
 assert(target.hp===99,'point')
 reset(120)
 p.profile.skills=['lance_horse']
 let x=p.x
 castHeroSkill(p,1,0)
 assert(p.profile.skillReady[1]===14,'cooldown')
 simulate(1.5)
 const middle=target.x
 simulate(.6)
 assert(target.hp===106&&target.x>middle+100&&Math.abs(p.x-x-320)<.01,'push')
 assert(!p.activeMove.unstoppable,'dismount')
 simulate(.35)
 assert(p.act===1,'land')
 reset()
 p.rootUntil=5
 assert(!castHeroSkill(p,1,0),'root')
 reset(300)
 tiles[cell(p)+2]=6
 castHeroSkill(p,1,0)
 simulate(1.9)
 assert(p.x<x+120&&target.hp===130&&!p.activeMove?.unstoppable,'wall')
 for(const seconds of [.3,.8,2.2]){
  reset(420)
  castHeroSkill(p,1,0);simulate(seconds)
  target.x=p.x+30
  hit(target,p,{damage:5,kick:40},true)
  assert(p.hp===107&&p.act===(seconds===.8?2:7),'CC '+seconds)
 }
 reset()
 for(const gap of [80,210]){
  reset(gap)
  target.profile=makeProfile(lancerHero)
  assert(botCast(target,{near:1},p,gap,Math.PI)&&target.activeMove.lance===(gap===80?'q':'e'),'bot cast')
 }
 startMatch('ffa',hero);cancelAnimationFrame(matchFrame)
 assert(units.length===16&&units.filter(q=>q.profile.heroClass===lancerHero).length===4,'roster')
 for(const q of units.filter(q=>q.profile.heroClass===lancerHero)){
  q.inv=0
  castHeroSkill(q,1,0)
 }
 for(let i=0;i<180;i++){
  simulate(1/60)
  if(i%10===0){resetCanvasFrame();world();drawArrows();drawAirVfx();wild.overlay();g.restore()}
 }
 assert(units.every(q=>Number.isFinite(q.x+q.y+q.hp)),'FFA')
 return 'PASS'
}
