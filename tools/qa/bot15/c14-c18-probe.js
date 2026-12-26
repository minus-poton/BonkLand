()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],J=heroClasses.frontliner,A=heroClasses.assassin,P=heroClasses.marksman,D=druidHero
 const check=(name,ok,detail={})=>rows.push({name,ok:!!ok,...detail})
 const heroes=[[J,null],[A,null],[P,null],[D,'bear'],[D,'wolf'],[D,'poison']]
 const tname='Phá Thể Lực',sname='Phá Khiên'
 const count=name=>vfxFloats.filter(f=>f.text===name).length
 function reset(hero=J,branch=null,learn=true){
  matchMode='ffa';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx()
  units=[hero,J,J,J].map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2440+64*i,y:2200,inv:0,a:0,dead:Infinity,lastCombat:time,regen:Infinity}));profiles=units.map(q=>q.profile)
  p=units[0];b=units[1];p.profile.level=9;p.hp=maxHp(p)
  if(branch){chooseSkill(p,'druid_'+branch+(branch==='poison'?'_1':'_form'));p.hp=maxHp(p)}
  if(learn){chooseSkill(p,'stamina_break');chooseSkill(p,'shield_break')}
  for(const q of units.slice(1)){q.profile.level=15;q.hp=maxHp(q)}
  const [s,t,u,v]=units;u.x+=1000;v.x+=2000
  if(basicKit(s)[0].projectileRange)t.x=s.x+140
  wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
  return units
 }
 function step(dt){time+=dt;stepCombatFrame(dt)}
 function advance(seconds,hz){for(let i=0;i<Math.ceil(seconds*hz);i++)step(1/hz)}
 function swing(q,i=2,a=0){q.combo=i;q.until=time+5;attack(q,a)}
 function guard(o,a=Math.PI){o.held='shield';wild.use(o,a)}
 for(const [hero,branch] of heroes)for(const hz of [30,60,90,120,144]){
  const odata={hero:hero.id,branch,hz}
  for(const stamina of [2.5,.3,0]){
   const [q,o]=reset(hero,branch);o.stamina=stamina;const hp=o.hp
   swing(q);advance(1.1,hz)
   check('C14 actual third',o.hp<hp&&Math.abs(o.stamina-Math.max(0,stamina-1))<1e-8&&count(tname)===+(stamina>0)&&Boolean(q.profile.staminaBreakReady)===(stamina>0)&&!q.profile.shieldBreakReady,{...odata,stamina,after:o.stamina,actual:hp-o.hp,labels:count(tname)})
   if(stamina>0)check('C14 label over affected target once',vfxFloats.some(f=>f.text===tname&&Math.abs(f.x-o.x)<140&&f.y<o.y),odata)
  }
  for(const dir of [0,Math.PI]){
   const [q,o]=reset(hero,branch);const hp=o.hp,st=o.stamina
   guard(o,dir);const before=o.shield
   swing(q);advance(1.1,hz)
   const blocked=dir===Math.PI
   check('C18 actual third only on intercepted front active shield',blocked?o.hp===hp&&o.stamina===st&&o.shield===0&&count(sname)===1&&count(tname)===0&&q.profile.shieldBreakReady>time&&!q.profile.staminaBreakReady:o.hp<hp&&o.shield===before&&count(sname)===0&&count(tname)===1&&!q.profile.shieldBreakReady,odata)
  }
 }
 for(const [hero,branch] of heroes)for(const index of [0,1])for(const mode of ['basic','active']){
  const [q,o]=reset(hero,branch);const st=o.stamina
  const sk=q.profile.heroClass.skills[index]
  if(mode==='active'&&sk?.projectileRange)o.x=q.x+140
  if(mode==='basic')swing(q,index);else requestSkill(q,index,0)
  advance(1.8,60)
  check('C14/C18 never on first second or active skill',!q.profile.staminaBreakReady&&!q.profile.shieldBreakReady&&o.stamina===st&&!count(tname)&&!count(sname),{hero:hero.id,branch,index,mode})
  const [r,t]=reset(hero,branch);guard(t)
  const skill=r.profile.heroClass.skills[index]
  if(mode==='active'&&skill?.projectileRange)t.x=r.x+140
  if(mode==='basic')swing(r,index);else requestSkill(r,index,0)
  advance(1.8,60)
  check('first/second or active cannot break shield',!!t.shield&&!r.profile.shieldBreakReady&&!count(sname),{hero:hero.id,branch,index,mode})
 }
 for(const [hero,branch] of [[J,null],[P,null],[D,'poison']])for(const hz of [30,60,144]){
  for(const mode of ['noCard','heldOnly','inv','lethal','hidden','hiddenShield']){
   const [q,o]=reset(hero,branch,mode!=='noCard');o.stamina=2.5
   if(mode==='heldOnly')o.held='shield'
   if(mode==='inv')o.inv=1.8
   if(mode==='lethal')o.hp=1
   if(mode.startsWith('hidden'))tiles[cell(o)]=5
   if(mode==='hiddenShield')guard(o)
   const hp=o.hp;swing(q);advance(1.1,hz)
   const expected=['heldOnly','hidden'].includes(mode)
   const shield=mode==='hiddenShield'
   check('specific trigger exclusions '+mode,q.profile.staminaBreakReady>0===expected&&Boolean(q.profile.shieldBreakReady)===shield&&count(sname)===0&&count(tname)===+(mode==='heldOnly')&&Math.abs(o.stamina-(expected?1.5:2.5))<1e-8&&(shield?o.shield===0&&o.hp===hp:true),{hero:hero.id,branch,hz,mode,stamina:o.stamina,labels:[count(tname),count(sname)]})
  }
 }
 for(const what of ['stamina','shield'])for(const offset of [-.001,0,.001]){
  const [q,o,u]=reset();const dur=what==='stamina'?6:8
  u.x=o.x;u.y=o.y
  if(what==='shield'){guard(o);guard(u)}
  const move=basicKit(q)[2],before=u.hp,st=u.stamina
  swing(q);hit(q,o,move,true,false,null,4);const ready=what==='stamina'?q.profile.staminaBreakReady:q.profile.shieldBreakReady
  time=ready+offset
  if(what==='shield'){u.shield=time+5;u.guardAngle=Math.PI}
  swing(q);hit(q,u,move,true,false,null,4)
  check('cooldown gate '+what,ready===20+dur&&(what==='stamina'?u.stamina===st-(offset>=0?1:0):u.hp===before&&(!u.shield)===(offset>=0))&&count(what==='stamina'?tname:sname)===(offset>=0?2:1),{what,offset,ready})
 }
 for(const [hero,branch] of [[J,null],[P,null],[D,'poison']])for(const hz of [30,60,144])for(const mode of ['drain','shield','mixed']){
  const [q,o,u]=reset(hero,branch);q.profile.level=15;q.hp=maxHp(q)
  const ranged=!!basicKit(q)[2].projectileRange
  Object.assign(o,{x:q.x+(ranged?140:69),y:q.y-28});Object.assign(u,{x:o.x,y:q.y+28})
  if(hero===P){q.profile.skills.push('penetrator_storm_volley');requestSkill(q,1,0)}
  if(mode==='shield'){guard(o);guard(u)}
  if(mode==='mixed'){guard(o);if(!ranged)units.splice(1,2,u,o)}
  const totalSt=o.stamina+u.stamina,hp=[o.hp,u.hp]
  swing(q);advance(.9,hz)
  const drain=mode!=='shield',breakShield=mode!=='drain'
  const spentShields=[o,u].filter(x=>!x.shield).length
  check('one successful C14 and C18 each per multi-target attack',Math.abs(totalSt-o.stamina-u.stamina-(drain?1:0))<1e-8&&count(tname)===+drain&&count(sname)===+breakShield&&(!breakShield||spentShields===(mode==='shield'?1:2))&&(mode==='shield'?hp[0]===o.hp&&hp[1]===u.hp:mode==='mixed'?hp[0]===o.hp&&hp[1]>u.hp:true),{hero:hero.id,branch,hz,mode,stamina:[o.stamina,u.stamina],health:[o.hp,u.hp],labels:[count(tname),count(sname)]})
 }
 {
  const [q,o,u]=reset();Object.assign(o,{x:q.x+69,y:q.y-28});Object.assign(u,{x:o.x,y:q.y+28})
  guard(o);const hp=[o.hp,u.hp],st=u.stamina
  swing(q);advance(1,60)
  check('frontal block push removes later melee contact from legitimate range',o.shield===0&&hp[0]===o.hp&&hp[1]===u.hp&&u.stamina===st&&count(sname)===1&&count(tname)===0)
 }
 for(const [kind,cd] of [['stamina',6],['shield',8]]){
  const [q,o,u]=reset();if(kind==='shield'){guard(o);guard(u)}
  swing(q);const token=q.contacts,m=basicKit(q)[2]
  hit(q,o,m,false,true,null,4,null,null,0,null,token)
  time+=cd+.1
  if(kind==='shield'){u.shield=time+5;u.guardAngle=Math.PI}
  const st=u.stamina,hp=u.hp
  hit(q,u,m,false,true,null,4,null,null,0,null,token)
  check('hard cap one proc per original action even after cooldown',count(kind==='shield'?sname:tname)===1&&(kind==='shield'?u.shield>time&&hp===u.hp:u.stamina===st),{kind})
  time+=.2;u.inv=0;swing(q)
  hit(q,u,m,false,true,null,4)
  check('next unique action can proc after deadline',count(kind==='shield'?sname:tname)===2)
 }
 {
  const [q,o,u]=reset();guard(u)
  swing(q);hit(q,o,basicKit(q)[2],true,false,null,4);u.x=q.x+64
  swing(q);hit(q,u,basicKit(q)[2],true,false,null,4)
  const st=q.profile.staminaBreakReady,sh=q.profile.shieldBreakReady,profile=q.profile
  q.hp=0;revive(q)
  check('both cooldowns persist across respawn',q.profile===profile&&st===26&&sh===28&&q.profile.staminaBreakReady===st&&q.profile.shieldBreakReady===sh)
  resetGame();cancelAnimationFrame(matchFrame)
  check('both cooldowns reset with new match',!p.profile.staminaBreakReady&&!p.profile.shieldBreakReady)
 }
 for(const hz of [30,60,90,120,144])for(const mode of ['double','storm','turn','delay']){
  const [q,o]=reset(P);q.profile.level=15;q.hp=maxHp(q);o.x=q.x+160
  if(mode!=='double')q.profile.skills.push('penetrator_storm_volley')
  guard(o);requestSkill(q,1,0);swing(q);const hp=o.hp,st=o.stamina
  if(mode==='double'||mode==='storm'){advance(1.1,hz)}
  else{
   q.t=currentStrike(q).impact;step(1/hz)
   if(mode==='delay'&&arrows[1]){arrows[1].x-=25;arrows[1].remaining+=25}
   action(q,1,0,q.a)
   let loops=0;while(arrows.length&&loops++<Math.ceil(1.1*hz))step(1/hz)
  }
  check('same empowered action cannot damage broken ward holder',o.hp===hp&&o.stamina===st&&o.shield===0&&count(sname)===1&&count(tname)===0&&q.profile.shieldBreakReady>time,{hz,mode,hp:o.hp,shield:o.shield,rows:count(sname)})
  const h=o.hp
  o.x=q.x+140;o.inv=0;swing(q);advance(1.0,hz)
  check('independent later ordinary shot damages',o.hp<h&&count(tname)===1&&count(sname)===1,{hz,mode})
 }
 for(const hz of [30,60,144])for(const flip of [false,true])for(const side of ['front','rear','later']){
  const [q,o,u]=reset();const base={x:q.x+70,y:q.y}
  Object.assign(o,base);Object.assign(q,{x:base.x-66,y:base.y-21});Object.assign(u,{x:base.x+(side==='rear'?66:-66),y:base.y+21})
  guard(o);const hp=o.hp
  if(flip)units=[u,o,q,units[3]]
  swing(q,2,aim(q,o));swing(u,2,aim(u,o));q.t=currentStrike(q).impact-.001;u.t=currentStrike(u).impact-(side==='later'?.003:.001)
  step(1/hz)
  check('independent exact tie preserves prior ward angle; later attack ordinary',o.hp===hp-(side==='front'?0:basicKit(u)[2].damage*levelDmgMult(u)|0)&&!o.shield&&count(sname)===1,{hz,flip,side,hp,oHP:o.hp})
 }
 {
  const [q,o]=reset();q.profile.level=15;q.profile.skills.push('plunder');o.held='sword';const hp=o.hp,st=o.stamina
  swing(q);advance(1,60)
  check('C12 and C14 coexist on real damaging third',!o.held&&o.hp<hp&&o.stamina===st-1&&q.profile.plunderReady>time&&q.profile.staminaBreakReady>time&&count(tname)===1)
 }
 {
  const [q,o]=reset();q.profile.level=15;q.profile.skills.push('plunder');guard(o);o.held='sword';const hp=o.hp,st=o.stamina
  swing(q);advance(1,60)
  check('C18 shield break generates no C12/C14/XP damage',o.shield===0&&o.held==='sword'&&o.hp===hp&&o.stamina===st&&!q.profile.plunderReady&&!q.profile.staminaBreakReady&&count(sname)===1)
 }
 {
  const [q,o]=reset();q.profile.skills=[];q.profile.level=5
  check('both cards gated lv6',!availablePassives(q).some(s=>['shield_break','stamina_break'].includes(s.id)))
  q.profile.level=6
  check('both cards selectable lv6',chooseSkill(q,'shield_break')&&chooseSkill(q,'stamina_break'))
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
