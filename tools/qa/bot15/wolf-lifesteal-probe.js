()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],eq=(a,b)=>Math.abs(a-b)<1e-8,check=(name,ok,v={})=>rows.push({name,ok,...v})
 function reset(h=druidHero,skills=['druid_wolf_form']){
  matchMode='practice';time=matchWall=20;left=topRow=0;tiles.fill(0);bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=quakeZones.length=poisonSeeds.length=0;bursts=[];resetVfx()
  const u=unit(0,makeProfile(h)),v=unit(0,makeProfile(heroClasses.frontliner)),a=unit(0,makeProfile(heroClasses.frontliner));units=[u,v,a];profiles=units.map(q=>q.profile);p=u;b=v;wild.reset()
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:2440+65*i,y:2200,inv:0,dead:Infinity,lastCombat:time})
  u.profile.level=15;v.profile.level=15;u.hp=maxHp(u);v.hp=maxHp(v);for(const id of skills)if(!chooseSkill(u,id))throw Error(id);u.hp=15;return [u,v,a]
 }
 {
  const [u]=reset();const skill=u.profile.heroClass.skills[0]
  check('approved exact 70% bleed and 20% other damage rates',skill.bleedLifestealPct===.70&&skill.lifestealPct===.20)
 }
 for(const h of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
  const [u,v,a]=reset(h===9?heroClasses.assassin:druidHero,h===9?[]:h===6?['druid_wolf_form','bloodlust']:['druid_wolf_form'])
  const rate=h===9?0:.20
  const m=basicKit(u)[2];let base=u.hp,dh=v.hp,expected
  if(h===0){
   u.hp=maxHp(u);base=u.hp;hit(u,v,m);check('full health no feedback',eq(u.hp,base)&&!u.wolfDrainFeedback);continue
  }
  if(h===1){
   u.hp=maxHp(u)-.5;hit(u,v,m);check('only .5 HP restored at cap',eq(u.hp,maxHp(u))&&eq(u.wolfDrainFeedback?.amount,.5));continue
  }
  if(h===2){
   v.inv=2;const ok=hit(u,v,m);check('no heal or label on invulnerable target',!ok&&eq(u.hp,base)&&!u.wolfDrainFeedback);continue
  }
  if(h===3){
   v.shield=time+2;v.guardAngle=Math.PI;const ok=hit(u,v,m);check('no heal or label on block',!ok&&eq(u.hp,base)&&!u.wolfDrainFeedback);continue
  }
  if(h===4){hit(u,v,{tick:true,dotKind:'bleed',damage:3,kick:0},false,true);check('each actual bleed tick heals',eq(u.hp-base,2.1)&&v.hp===dh-3&&eq(u.wolfDrainFeedback?.amount,2.1));continue}
  if(h===5){hit(u,v,{isItem:true,damage:20,kick:0},false,true);check('owned item heals',eq(u.hp-base,20*rate)&&v.hp===dh-20&&eq(u.wolfDrainFeedback?.amount,20*rate));continue}
  if(h===6){
   v.hp=2;const top=leads(u),gap=v.profile.level-u.profile.level;const normal=Math.round(maxHp(u)*((gap>3?.18:gap< -3?.10:.12)+(top?.05:0))),blood=Math.round(maxHp(u)*.08);
   hit(u,v,m);check('only actual 2 HP counted; separate on-kill and Khát Máu healing',eq(u.hp,base+2*rate+blood+normal)&&eq(u.wolfDrainFeedback?.amount,2*rate)&&u.profile.kills===1,{delta:u.hp-base,life:2*rate,blood,normal});continue
  }
  if(h===7){
   u.hp=0;u.dead=Infinity;hit(u,v,{tick:true,dotKind:'bleed',damage:3,kick:0},false,true);check('dead owner has no heal or label',u.hp===0&&!u.wolfDrainFeedback);continue
  }
  if(h===8){matchMode='ffa';wild.reset();const obj=wild.targets().find(s=>s.id==='mushroom-king');obj.x=2440;obj.y=2200;u.x=obj.x-120;u.y=obj.y;const k=obj.hp;wild.melee(u,90,Math.PI,0);check('boss fixed counter loss heals for one actual HP',obj.hp===k-1&&eq(u.hp-base,rate)&&eq(u.wolfDrainFeedback?.amount,rate),{k,after:obj.hp,hp:u.hp,base,clear:clearPath(u,obj),x:u.x,y:u.y});continue}
  if(h===9){hit(u,v,m);check('Dark direct does not inherit Wolf healing',v.hp<dh&&eq(u.hp,base)&&!u.wolfDrainFeedback);continue}
  if(h===10){v.profile.level=15;chooseSkill(v,'guard');v.hp=maxHp(v);dh=v.hp;hit(u,v,m);check('reduced real damage feeds heal',eq(u.hp-base,(dh-v.hp)*rate)&&eq(u.wolfDrainFeedback?.amount,(dh-v.hp)*rate),{damage:dh-v.hp,heal:u.hp-base});continue}
  if(h===11){hit(u,v,m);const first=u.wolfDrainFeedback;time+=.4;v.inv=0;hit(u,v,m);const second=u.wolfDrainFeedback;time+=1;v.inv=0;const before=u.hp;hit(u,v,m);check('rapid hits group in fixed window then restart',eq(second.amount,u.hp-(u.hp-before)-base)&&eq(first.until,second.until)&&eq(u.wolfDrainFeedback.amount,u.hp-before));continue}
  if(h===12){u.x=v.x-150;u.y=v.y;const wall=cell({x:v.x-65,y:v.y});tiles[wall]=6;const ok=hit(u,v,m);check('blocked by wall no heal or label',!ok&&eq(u.hp,base)&&!u.wolfDrainFeedback);continue}
 }
 {
  const [u,v,a]=reset(druidHero,[]);u.profile.level=15;druidStatus(u,v,druidHero.skills[1]);chooseSkill(u,'druid_wolf_form');u.hp=15;const old=v.hp,rate=.20;v.venom.push({...v.venom[0],profile:a.profile})
  time+=1;advanceArrows(1)
  const dot=Math.round(druidHero.skills[1].status.flatPerSec+maxHp(v)*druidHero.skills[1].status.maxHpPctPerSec)
  check('pre-morph poison only own tick heals after choosing Wolf',v.hp===old-2*dot&&eq(u.hp,15+dot*rate)&&eq(u.wolfDrainFeedback?.amount,dot*rate),{dot,hp:u.hp})
 }
 {
  const [u,v,a]=reset();const rate=.20;u.x=2100;v.x=2400;a.x=2422;const old=v.hp+a.hp;blast({x:2411,y:v.y,owner:u});const delta=old-v.hp-a.hp
  check('one owner-attributed bomb heals from two actual fighter losses',delta===80&&eq(u.hp,15+delta*rate)&&eq(u.wolfDrainFeedback?.amount,80*rate))
 }
 {
  const [u,v]=reset();u.hp=99;const prev=u.hp;v.x=u.x+180;blast({x:u.x,y:u.y,owner:u})
  check('self-only bomb splash cannot drain own HP',u.hp===prev-40&&!u.wolfDrainFeedback)
 }
 {
  const [u,v]=reset();const rate=.20;matchMode='ffa';wild.reset();for(const c of wild.targets())Object.assign(c,{x:4500,y:3300});u.x=2000;v.x=u.x+110;const old=v.hp;u.held='sword';wild.use(u,0)
  for(let i=0;i<12;i++){time+=1/60;wild.tick(1/60)}
  const dealt=old-v.hp
  check('real thrown sword heals its owner on contact',dealt===Math.round(maxHp(v)*.1)&&eq(u.hp,15+dealt*rate)&&eq(u.wolfDrainFeedback?.amount,dealt*rate),{dealt,hp:u.hp})
 }
 for(const upgraded of [false,true]){
  const [u,v]=reset(druidHero,upgraded?['druid_wolf_form','druid_bleed_1']:['druid_wolf_form']);const old=v.hp,m=basicKit(u)[2];u.act=4
  hit(u,v,m);v.inv=0;hit(u,v,m);const direct=old-v.hp,directHeal=u.hp-15,expectedTicks=upgraded?10:6
  for(let i=0;i<5;i++){time+=1;advanceArrows(1)}
  const bleed=old-v.hp-direct,bleedHeal=u.hp-15-directHeal
  check('third hit and independent bleed stacks use separate rates',direct===102&&eq(directHeal,20.4)&&bleed===3*expectedTicks&&eq(bleedHeal,2.1*expectedTicks)&&eq(u.hp-15,upgraded?41.4:33),{upgraded,direct,directHeal,bleed,bleedHeal})
 }
 {
  const [u,v,a]=reset();u.hp=maxHp(u)-1.25;v.bleed=[{profile:u.profile,next:time+1,left:1,status:{type:'bleed',flatPerSec:3}},{profile:a.profile,next:time+1,left:1,status:{type:'bleed',flatPerSec:3}}]
  const old=v.hp;time+=1;advanceArrows(1)
  check('own bleed capped by missing HP; another owner tick does not heal',old-v.hp===6&&eq(u.hp,maxHp(u))&&eq(u.wolfDrainFeedback?.amount,1.25))
 }
 {
  const [u,v]=reset();v.hp=1;
  hit(u,v,{tick:true,dotKind:'bleed',damage:3,kick:0},false,true)
  check('bleed overkill drains only actual remaining HP',v.hp===0&&eq(u.wolfDrainFeedback?.amount,.70))
 }
 for(const hz of [30,60,90,120,144])for(const order of [false,true])for(const delta of [0,.001]){
  const [u,v]=reset();v.profile=makeProfile(druidHero);v.profile.level=15;chooseSkill(v,'druid_wolf_form')
  const rate=.70
  u.hp=v.hp=3;units=order?[v,u]:[u,v];profiles=units.map(q=>q.profile)
  v.bleed=[{profile:u.profile,next:time+.001,left:1,status:{type:'bleed',flatPerSec:3}}]
  u.bleed=[{profile:v.profile,next:time+.001+delta,left:1,status:{type:'bleed',flatPerSec:3}}]
  time+=1/hz;stepCombatFrame(1/hz)
  check('simultaneous lethal ticks cannot rescue or resurrect; genuinely earlier drain may save',v.hp===0&&u.profile.kills===1&&(delta?u.hp>0&&v.profile.kills===0:u.hp===0&&v.profile.kills===1),{hz,order,delta,hp:[u.hp,v.hp],kills:[u.profile.kills,v.profile.kills],rate})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
