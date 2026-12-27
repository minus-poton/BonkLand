()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],J=heroClasses.frontliner,A=heroClasses.assassin,P=heroClasses.marksman,D=druidHero
 const ids=['shield','banana-peel','sword','morph-charm']
 const check=(name,ok,details={})=>rows.push({name,ok:!!ok,...details})
 function reset(hero=J,branch=null){
  matchMode='ffa';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx()
  units=[hero,J,J,J].map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2440+64*i,y:2200,inv:0,a:0,dead:Infinity,lastCombat:time}));profiles=units.map(q=>q.profile)
  p=units[0];b=units[1];p.profile.level=6;p.hp=maxHp(p)
  if(branch){chooseSkill(p,'druid_'+branch+(branch==='poison'?'_1':'_form'));p.hp=maxHp(p)}
  chooseSkill(p,'plunder')
  for(const q of units.slice(1)){q.profile.level=15;q.hp=maxHp(q)}
  const [s,t,u,v]=units;u.x+=1000;v.x+=2000
  wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
  return units
 }
 function drops(){const all=[];wild.botGoal(units[3],m=>{if(ids.includes(m.id))all.push(m)});return all}
 const newDrops=before=>drops().filter(d=>!before.includes(d))
 function step(dt){time+=dt;stepCombatFrame(dt)}
 function advance(seconds,hz){for(let i=0;i<Math.ceil(seconds*hz);i++)step(1/hz)}
 function swing(q,steps=2){q.combo=steps;q.until=time+5;attack(q,0)}
 const alive=q=>q.hp>0
 for(const [hero,branch] of [[J,null],[A,null],[P,null],[D,'bear'],[D,'wolf'],[D,'poison']])for(const hz of [30,60,144])for(const id of ids){
  const [q,o]=reset(hero,branch)
  if(basicKit(q)[0].projectileRange)o.x=q.x+140
  o.held=id
  const before=drops()
  swing(q);advance(1.1,hz)
  const born=newDrops(before)
  check('actual third normal drops held '+id,!o.held&&alive(o)&&born.length===1&&born[0].id===id&&safe(born[0])&&q.profile.plunderReady>time&&q.profile.kills===0,{hero:hero.id,branch,hz,items:born.map(d=>d.id),held:o.held})
  check('drop is not transferred',!q.held,{hero:hero.id,branch,hz})
 }
 for(const id of ids)for(const who of [0,1,2]){
  const [q,o,collector]=reset()
  o.held=id;const before=drops(),h=o.hp
  swing(q);advance(.36,144)
  const found=newDrops(before)
  if(found.length!==1){check('pickup fixture produced one drop',false);continue}
  const d=found[0]
  for(const v of units){v.x=4300+100*units.indexOf(v);v.y=2200}
  Object.assign(units[who],{x:d.x,y:d.y,inv:0})
  time=d.t-.001;for(const w of wild.targets())w.x=7900
  wild.tick(.01)
  const tooEarly=units[who].held
  time=d.t;wild.tick(.01)
  check('anyone collects after exact 0.4s, no duplicate',!tooEarly&&units[who].held===id&&!drops().includes(d)&&units.filter(v=>v.held===id).length===1&&o.hp<h,{who,id,tooEarly})
 }
 for(const [hero,branch] of [[J,null],[A,null],[P,null],[D,'bear'],[D,'wolf'],[D,'poison']])for(const first of [0,1]){
  const [q,o]=reset(hero,branch);if(basicKit(q)[0].projectileRange)o.x=q.x+140;o.held='shield'
  const before=drops()
  swing(q,first);advance(1.1,60)
  check('first/second basic cannot plunder',o.held==='shield'&&!q.profile.plunderReady&&newDrops(before).length===0,{hero:hero.id,branch,first})
 }
 for(const [hero,branch] of [[J,null],[A,null],[P,null],[D,'bear'],[D,'wolf'],[D,'poison']])for(const index of [0,1]){
  const [q,o]=reset(hero,branch);o.held='sword'
  if(q.profile.heroClass.skills[index].projectileRange)o.x=q.x+140
  const before=drops()
  requestSkill(q,index,0);advance(1.8,60)
  check('active Q/E including Wolf bite never plunders',o.held==='sword'&&!q.profile.plunderReady&&newDrops(before).length===0,{hero:hero.id,branch,index})
 }
 for(const cond of ['noCard','frontGuard','inv','zeroDamage','wall','lethal','unsafe','wrongTarget']){
  const [q,o,u]=reset();o.held='banana-peel';const before=drops()
  if(cond==='noCard')q.profile.skills=q.profile.skills.filter(id=>id!=='plunder')
  if(cond==='frontGuard'){o.shield=time+5;o.guardAngle=Math.PI}
  if(cond==='inv')o.inv=1
  if(cond==='wall'){o.x+=100;tiles[cell({x:q.x+80,y:q.y})]=6}
  if(cond==='lethal')o.hp=1
  if(cond==='unsafe'){o.x=q.x+39;o.y=q.y;tiles[cell({x:o.x+17,y:o.y})]=6}
  if(cond==='zeroDamage'){
   const m=basicKit(q)[2],save=m.damage;m.damage=0;hit(q,o,m,true,false,null,4);m.damage=save
  }else if(cond==='wrongTarget')hit(q,q,basicKit(q)[2],true,false,null,4)
  else if(cond==='unsafe')hit(q,o,basicKit(q)[2],true,true,null,4,0,false)
  else {swing(q);advance(.8,60)}
  const born=newDrops(before)
  check('excluded/impossible or lethal condition '+cond,!q.profile.plunderReady&&(cond==='lethal'?(!o.hp&&born.length===1&&o.held===null):o.held==='banana-peel'&&born.length===0),{born:born.length,hp:o.hp,held:o.held})
 }
 for(const wait of [0,9.999,10,10.001]){
  const [q,o,u]=reset();o.held='shield';u.held='sword';u.x=o.x;const before=drops()
  q.combo=2;q.until=time+2;attack(q,0)
  hit(q,o,basicKit(q)[2],true,false,null,4)
  const deadline=q.profile.plunderReady
  time=deadline-10+wait;swing(q);hit(q,u,basicKit(q)[2],true,false,null,4)
  check('10s cooldown boundary',deadline===30&&newDrops(before).length===(wait>=10?2:1)&&u.held===(wait>=10?null:'sword'),{wait,deadline})
 }
 for(const [h,branch] of [[J,null],[A,null],[D,'bear'],[P,null],[D,'poison']])for(const hz of [30,60,144]){
  const [q,o,u]=reset(h,branch)
  const ranged=!!basicKit(q)[2].projectileRange
  Object.assign(o,{x:q.x+(ranged?140:69),y:q.y-28,held:'shield'});Object.assign(u,{x:o.x,y:q.y+28,held:'sword'})
  if(h===P){q.profile.level=15;q.profile.skills.push('penetrator_storm_volley');requestSkill(q,1,0)}
  const before=drops()
  swing(q);advance(1.1,hz)
  const born=newDrops(before)
  check('one item maximum per melee/splash/volley action',born.length===1&&[o,u].filter(x=>x.held).length===1,{hero:h.id,branch,hz,born:born.map(d=>d.id),hp:[o.hp,u.hp]})
 }
 for(const mode of ['noneHeld','invalidHeld','shieldBack','giantActive','magnetActive','heldWhileDisguised']){
  const [q,o]=reset()
  o.held=['noneHeld','invalidHeld'].includes(mode)?(mode==='noneHeld'?null:'magnet'):'sword'
  if(mode==='shieldBack'){o.shield=time+5;o.guardAngle=0}
  if(mode==='giantActive'){o.large=time+3;o.launched=new Set()}
  if(mode==='magnetActive'){o.magnet=time+10}
  if(mode==='heldWhileDisguised'){o.disguise=true;o.changed=time}
  const fields=['shield','magnet','large'],values=fields.map(k=>o[k]),held=o.held,before=drops()
  hit(q,o,basicKit(q)[2],true,false,null,4)
  const expectedDrop=held==='sword'
  check('only held eligible items, existing effects untouched',fields.every((k,i)=>o[k]===values[i])&&o.held===(expectedDrop?null:held)&&newDrops(before).length===+expectedDrop&&Boolean(q.profile.plunderReady)===expectedDrop,{mode})
 }
 for(const flip of [false,true]){
  const [q,o,u]=reset();o.held='shield';u.held='sword';const before=drops()
  o.hp=40;u.x=o.x-20;u.y=o.y+64
  const rewards=[]
  const sh={angle:0,immuneCc:false}
  const v=basicKit(q)[2]
  hit(q,o,v,false,true,rewards,4,null,false,0,sh)
  u.profile.heroClass=J
  if(flip)hit(u,o,{damage:99,kick:0,exact:true},false,true,rewards,2,null,false,0,sh)
  hit(q,u,v,false,true,rewards,4,null,false,0,sh)
  finishTradeRewards(rewards)
  const born=newDrops(before)
  check('batch final survivor selection and death clear',q.profile.plunderReady===30&&born.length===(flip?2:1)&&born.filter(d=>d.id==='shield').length===1&&(flip?!u.held:!!u.held),{flip,born:born.map(d=>d.id),h:[o.hp,u.hp]})
 }
 {
  const [q,o]=reset();o.held='sword';q.profile.level=15
  const old=q.profile
  hit(q,o,basicKit(q)[2],true,false,null,4)
  q.hp=0;revive(q)
  check('cooldown survives legitimate respawn',q.profile===old&&q.profile.plunderReady===30)
  resetGame();cancelAnimationFrame(matchFrame)
  check('cooldown reset on new match',!p.profile.plunderReady&&!has(p,'plunder'))
 }
 {
  const [q]=reset();q.profile.skills=[];q.profile.level=5
  check('card unavailable before level 6',!availablePassives(q).some(s=>s.id==='plunder')&&!chooseSkill(q,'plunder'))
  q.profile.level=6
  check('card selectable and icon renders',availablePassives(q).some(s=>s.id==='plunder')&&chooseSkill(q,'plunder')&&new URL(ui.slots.querySelector('[aria-label="Đoạt Bảo"] img').src).pathname.endsWith('/assets/passives/plunder.png'))
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
