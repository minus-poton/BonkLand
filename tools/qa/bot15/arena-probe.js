()=>{
 cancelAnimationFrame(matchFrame)
 let seed=841
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 resetGame();bot=false;time=10;tiles.fill(0);arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity
 let ok=0
 const check=(v,name)=>{if(!v)throw Error(name);ok++}
 units.forEach((u,i)=>Object.assign(u,{x:500+i*160,y:500,inv:0,act:1,hp:maxHp(u)}))
 const actors=wild.targets(),enemy=units[1]
 const [k,w,t]=['mushroom-king','wild-boar','fruit-tree'].map(id=>actors.find(o=>o.id===id))
 check(k?.hp===12&&w?.hp===Infinity&&t?.hp===3,'spawns')
 actors.forEach((o,i)=>Object.assign(o,{x:500+i*190,y:1100}))
 Object.assign(p,{x:3600,y:2600,a:0,shield:0,held:null})
 const place=(o,x,y=2600)=>Object.assign(o,{x,y})
 const render=()=>{resetCanvasFrame();world();drawArrows();wild.overlay();g.restore();clock()}
 const tick=n=>{for(let i=0;i<n;i++){time+=1/60;wild.tick(1/60)}}
 const take=id=>wild.pickup(p,{id})
 const use=id=>{take(id);wild.use(p,0);render()}
 place(k,3710)
 for(let i=1;i<=12;i++){
  p.contacts=new Set()
  wild.melee(p,60,1,0);wild.melee(p,60,1,0)
  check(k.hp===12-i,'king segment '+i)
  if(i===3)check(loot.length>=3&&loot.length<=5,'drop')
 }
 check(loot.length>=21&&loot.length<=33,'death drops')
 loot.length=0
 place(t,3700)
 for(let i=0;i<3;i++)wild.damage(t,p)
 check(t.fruit.length===3,'fruit count')
 tick(50)
 const f=t.fruit[0]
 p.hp=maxHp(p)/2;place(p,f.x,f.y);tick(1)
 check(f.taken&&Math.abs(p.hp/maxHp(p)-.62)<.001,'fruit heal')
 place(p,3600);place(t,1600,1400);t.fruit=[]
 take('magnet');check(wild.reach(p,{x:3790,y:2600},38)&&!wild.reach(p,{x:3800,y:2600},38),'magnet')
 {
 const occupied={id:'sword',x:3740,y:2600}
 p.held='shield'
 for(let i=0;i<120;i++){
  time+=1/60
  if(wild.collectable(p,occupied,32,1/60))throw Error('occupied slot accepted sword')
 }
 check(occupied.x===3740&&p.held==='shield','full slot ignores sword')
 p.held=null
 for(let i=0;i<30;i++){
  time+=1/60
  if(wild.collectable(p,occupied,32,1/60)){wild.pickup(p,occupied);break}
 }
 check(p.held==='sword','free slot resumes magnet')
 p.held=null
 const mushroom={x:3790,y:2600,t:time-1,v:1}
 loot.push(mushroom)
 const initialXp=p.profile.xp
 time+=1/60;forage(1/60)
 check(mushroom.x<3790&&mushroom.x>3750&&loot.includes(mushroom)&&p.profile.xp===initialXp,'magnet moves before awarding XP')
 for(let i=0;i<30;i++){time+=1/60;forage(1/60)}
 check(!loot.includes(mushroom)&&p.profile.xp>initialXp,'magnet collects at player')
 const blocked={x:3790,y:2600}
 tiles[cell({x:3700,y:2600})]=6
 check(!wild.collectable(p,blocked,38,1/60)&&blocked.x===3790,'magnet blocked by wall')
 tiles[cell({x:3700,y:2600})]=0
 const speed={x:3770,y:2600,kind:1}
 items.push(speed)
 time+=1/60;updateItems(1/60)
 check(speed.x<3770&&items.includes(speed),'magnet moves field item')
 for(let i=0;i<30;i++){time+=1/60;updateItems(1/60)}
 check(!items.includes(speed)&&p.speedUntil>time,'magnet field item arrives')
 p.magnet=0
 const rowCount=()=>{
  const write=g.fillText
  let count=0
  g.fillText=function(text,...args){if(/^\d+\. /.test(text))count++;write.call(this,text,...args)}
  try{standings()}finally{g.fillText=write}
  return count
 }
 const key=binds.standings[0]
 check(rowCount()===5,'five standings')
 gameKeyDown({code:key})
 check(rowCount()===units.length,'held standings')
 gameKeyUp({code:key})
 check(rowCount()===5,'released standings')
 }
 Object.assign(w,{x:p.x+90,y:p.y,a:0,state:'stun',until:time+4,ready:time+4})
 tick(30)
 check(p.x===3600&&p.y===2600,'boar overlap does not shove')
 place(w,3727.5)
 for(let i=0;i<60;i++){tick(1);shift(p,0,4,true)}
 check(Math.abs(p.x-3600)<.001&&p.y===2600,'steady boar contact')
 shift(p,Math.PI/4,6,true)
 check(p.y>2604&&Math.abs(p.x-3600)<.001,'slide along boar')
 shift(p,Math.PI,4,true)
 check(p.x<3597,'leave boar freely')
 place(p,3600)
 use('shield');place(enemy,3660)
 mouse.x=p.x+200-camX;mouse.y=p.y-camY
 p.lastCombat=time
 const hp=p.hp
 hit(enemy,p,{damage:50,kick:0});check(p.hp===hp&&enemy.x>3660,'shield')
 check(!wild.block(p,Math.PI),'behind')
 place(enemy,4500);place(w,3820);w.state='idle';w.ready=0
 tick(1);check(w.state==='windup','detect');render()
 tick(60);check(w.state==='charge'&&p.hp===hp,'ram blocked')
 tiles[cell({x:3460,y:2600})]=6;tick(25)
 check(w.state==='stun','wall stun')
 tiles.fill(0);place(w,900,900);tick(220);check(!p.shield&&!p.held,'shield consumed')
 use('banana-peel');place(enemy,p.x);tick(1)
 check(enemy.act===7&&enemy.v===0&&p.act===1,'banana')
 Object.assign(enemy,{act:1,inv:0,x:3820,hp:maxHp(enemy)})
 use('sword');tick(25)
 check(enemy.hp===maxHp(enemy)-Math.round(maxHp(enemy)*.10),'sword hit')
 place(enemy,4100);enemy.inv=0;const prev=enemy.hp
 use('sword');tick(42);check(enemy.hp===prev,'sword range')
 use('morph-charm');shift(p,0,15);check(p.disguise&&!visible(p,enemy),'disguise')
 action(p,5,.27,0);check(!p.disguise,'reveal');action(p,1,0,0)
 place(enemy,p.x+70);enemy.inv=0
 const size=bodyScale(p),speed=moveSpeed(p,100)
 take('giant-mushroom');check(p.held==='giant-mushroom'&&bodyScale(p)===size,'giant stored before use');wild.use(p,0);tick(1);render()
 check(bodyScale(p)>size&&moveSpeed(p,100)===speed*.85&&enemy.act===7,'giant')
 tick(181);check(bodyScale(p)===size,'shrink')
 p.hp=10;p.lastCombat=time;tick(298);check(p.hp===10,'regen delay')
 tick(121);check(p.hp===10+Math.floor(maxHp(p)*.06),'regen speed')
 tick(1500);check(Math.abs(p.hp-maxHp(p)*.7)<.01,'regen cap')
 for(const [gap,pct] of [[-4,.10],[0,.12],[4,.18]]){
  p.hp=10;wild.reward(p,gap,false);check(p.hp===10+Math.round(maxHp(p)*pct),'reward '+gap)
 }
 p.hp=10;p.stamina=0;wild.reward(p,0,true)
 check(p.hp===10+Math.round(maxHp(p)*.17)&&p.stamina===1,'top bonus')
 time=240;wild.tick(1/60);check(!wild.targets().some(o=>o.id==='wild-boar'),'despawn')
 const helper=units[2]
 helper.hp=10;enemy.assistHits.set(helper.profile,time)
 settleAssists(p,enemy)
 check(helper.hp===10+Math.round(maxHp(helper)*.05),'assist')
 p.inv=0;p.hp=60;p.lastCombat=0;enemy.hp=50;enemy.inv=0
 place(enemy,p.x+55);hit(enemy,p,{damage:2,kick:0})
 check(p.lastCombat===time&&enemy.lastCombat===time,'combat resets both timers')
 const hpAfter=p.hp
 tick(200);check(p.hp===hpAfter,'no healing in combat')
 resetGame()
 check(!p.held&&!p.shield&&!p.disguise&&wild.targets().length===18&&wild.targets().filter(o=>o.id==='fruit-tree').length===9,'reset')
 tiles.fill(0);time=10;bot=true;loot.length=items.length=0
 const boss=wild.targets().find(o=>o.id==='mushroom-king')
 wild.targets().forEach(o=>place(o,900,900))
 place(boss,3600)
 units.forEach((u,i)=>place(u,500+i*140,500))
 for(const [hero,dx,dy] of [[druidHero.forms.wolf,5,-8],[heroClasses.assassin,0,-240],[heroClasses.frontliner,128,0],[heroClasses.marksman,310,-100]]){
  const u=units[1]=unit(0,makeProfile(hero))
  place(u,boss.x+dx,boss.y+dy)
  const before=boss.hp
  for(let i=0;i<42;i++){
   time+=1/60;step(u,p,1/60);advanceArrows(1/60)
  }
  check(boss.hp===before-1,'bot hits king once '+hero.id+' '+boss.hp+'/'+before)
  if(hero===heroClasses.marksman)check(u.x===boss.x+dx,'archer shoots at range')
  loot.length=0
 }
 const shooter=units[1]
 const shot={owner:shooter,x:3400,y:boss.y-106,dx:1,dy:0,hits:new Set(),move:{}}
 check(arrowContacts(shot,150).some(c=>c.target===boss),'arrow hits cap above feet')
 shot.y=boss.y-53
 check(arrowContacts(shot,150).filter(c=>c.target===boss).length===1,'overlapping zones count once')
 place(shooter,3600,2380);shooter.contacts=new Set()
 tiles[cell({x:3600,y:2480})]=6
 const before=boss.hp
 wild.melee(shooter,120,1,Math.PI/2)
 check(boss.hp===before,'cap blocked by wall')
 {
  const caster=unit(0,makeProfile(druidHero))
  caster.profile.level=3
  check(basicKit(caster).every(m=>m.projectileRange===160),'base druid range')
  check(chooseSkill(caster,'druid_poison_1'),'choose poison')
  for(const m of basicKit(caster)){
   fireArrow(caster,m)
   check(arrows.pop().remaining===180,'poison projectile travel')
  }
  check(basicKit(caster)[2].splashRadius===80&&druidHero.skills.every(s=>s.projectileRange===300),'poison skill geometry')
  check(druidHero.basic.every(m=>m.projectileRange===160),'other druids unchanged')
  loseLevel(caster)
  check(basicKit(caster)[0].projectileRange===180,'poison persists after death')
 }
 {
  selectedHeroClass=heroClasses.frontliner;resetGame();bot=false;tiles.fill(0);time=20;refill=Infinity;loot.length=0
  units.forEach((q,i)=>Object.assign(q,{x:800+i*160,y:600,inv:0,act:1}))
  Object.assign(p,{x:4000,y:3000})
  const pf=p.profile
  pf.skills=['forager']
  const eat=v=>{loot.push({v,x:p.x,y:p.y,t:0});forage(1/60)}
  for(let i=0;i<100;i++)eat(1)
  check(totalXp(pf)===250,'forager carries partial XP')
  pf.level=15;pf.xp=0;eat(10);eat(10)
  check(pf.reserveXp===25,'reserve XP')
  eat(10)
  check(pf.foragerQuarters===2,'half XP stored')
  loseLevel(p)
  check(!pf.foragerQuarters&&!pf.reserveXp,'death clears reserve and partial XP')
  pf.level=15
  pf.skills=['jungle_titan_fury']
  for(const n of [0,1,3]){
   p.hp=30;action(p,8,1.5,0)
   const targets=units.slice(1,1+n)
   for(let j=0;j<3;j++){
    for(const q of targets)Object.assign(q,{x:p.x+45,y:p.y,inv:0,hp:maxHp(q),shield:0,act:1})
    p.t=.5*j+.02;checkSpin(p,targets,.01);checkSpin(p,targets,.01)
   }
   check(p.hp===30+(n?3*Math.round(maxHp(p)*.04):0),'once per lap '+n)
  }
 }
 return {ok}
}
