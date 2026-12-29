function lancerBombProbe(){
 cancelAnimationFrame(matchFrame)
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const errors=[],stats={}
 const check=(group,ok,...data)=>{const s=stats[group]??=[0,0];s[1]++;if(ok)s[0]++;else errors.push({group,data})}
 const fix=(hero=lancerHero)=>{
  bot=false;pause=false;time=10;matchWall=time;wallStamp=performance.now();left=topRow=0;tiles.fill(0);queue=0;keys={};timedInputs=[];loot.length=0;arrows.length=0;poisonSeeds.length=0;items=[];itemRefill=refill=Infinity
  for(const q of units)Object.assign(q,unit(0,makeProfile(q===p?hero:heroClasses.frontliner)),{x:q===p?2440:3520,y:q===p?2440:3400,inv:0,dead:Infinity})
  b=units[1];profiles=units.map(q=>q.profile);wild.reset()
  for(const o of wild.targets())Object.assign(o,{x:6200,y:4200,until:Infinity,ready:Infinity})
  camera()
 }
 const seed=(x=80,y=0,air=true)=>{const m={x:p.x+x,y:p.y+y,kind:3,air,owner:b,speed:45,age:.12,flight:.85,angle:Math.PI};items.push(m);return m}
 const sign=(m,q=p)=>m.owner===q&&m.lastAction===q.contacts&&m.speed===330&&m.flight===.65&&m.age===0
 const clock=(a,fps)=>{while(a>1e-10){const dt=Math.min(a,1/fps);time+=dt;stepCombatFrame(dt);a-=dt}}
 for(const fps of [30,60,90,120,144])for(let k=0;k<8;k++){
  const a=k*Math.PI/4,cs=Math.cos(a),sn=Math.sin(a)
  for(let n=0;n<3;n++){
   fix();p.combo=n;p.until=99;attack(p,a)
   const m=seed(70*cs,70*sn),behind=seed(-72*cs,-72*sn);clock(lancerHero.basic[n].impact+.002,fps)
   check('ordinary',sign(m)&&m.angle===a&&behind.owner===b,fps,k,n,m.speed)
  }
  for(let n=0;n<3;n++){
   fix();p.a=a;p.combo=n;p.until=99
   const own={x:p.x,y:p.y,kind:3};items.push(own);updateItems(0)
   attack(p,a)
   for(let i=0;i<Math.ceil((lancerHero.basic[n].impact+.009)*fps);i++){
    time+=1/fps;updateItems(1/fps);stepCombatFrame(1/fps)
   }
   check('fresh own bomb at feet',own.owner===p&&own.speed===330&&own.lastAction===p.contacts&&own.angle===a,fps,k,n,own.speed)
  }
  fix();const bx=p.x,by=p.y,back=seed(-14*cs,-14*sn)
  attack(p,a);clock(.22,fps)
  check('behind bomb stays behind and no movement penalty',back.owner===b&&Math.hypot(p.x-bx,p.y-by)>15,fps,k)
  fix();castHeroSkill(p,0,a)
  let last=0,prior
  for(const [j,t] of [.16,.32,.48,.64,.8,1].entries()){
   const m=seed(108*cs,108*sn)
   const behind=seed(-70*cs,-70*sn),far=seed(112*cs,112*sn),ground=seed(70*cs,70*sn,false)
   clock(t-last-.001,fps)
   check('Q windup',m.owner===b,fps,j,k)
   clock(.0011,fps)
   check('Q independent fresh bombs',sign(m)&&m.angle===a,fps,j,k)
   check('Q exclusions',behind.owner===b&&far.owner===b&&ground.owner===b&&(!prior||prior.age===.31),fps,j,k)
   m.age=.31;prior=m;last=t+.0001
  }
  fix();castHeroSkill(p,1,a)
  const m=seed(50*cs,50*sn),behind=seed(-60*cs,-60*sn),ground=seed(55*cs,55*sn,false)
  clock(.64,fps);check('E mount windup',m.owner===b,fps,k);clock(.04,fps)
  check('E actual contact',sign(m)&&m.angle===a&&behind.owner===b&&ground.owner===b,fps,k,m.speed)
  m.age=.27
  const next=seed(180*cs,180*sn);clock(1.41,fps)
  check('E sweeping path, no duplicate',sign(next)&&m.age===.27,fps,k)
 }
 for(const fps of [30,60,120]){
  fix();p.x=2470;tiles[cell(p)+1]=6
  const m=seed(103,0);castHeroSkill(p,0,0);clock(1.1,fps)
  check('Q no through wall',m.owner===b,fps,m.owner===p)
  fix();p.x=2461;tiles[cell(p)+1]=6;const n=seed(40,0);castHeroSkill(p,1,0);clock(2.2,fps)
  check('E no through wall',n.owner===b&&p.x<2480,fps,n.owner===p)
  fix();castHeroSkill(p,1,0);clock(2.12,fps);const after=seed(40,0);clock(.29,fps);check('E dismount',after.owner===b,fps)
  fix();const q=units[1];q.profile=makeProfile(lancerHero);const z={x:q.x+60,y:q.y,kind:3,air:true,owner:p,age:.02};items.push(z);castHeroSkill(q,0,0);clock(.17,fps);check('bot Q same redirect',sign(z,q),fps)
  fix(jungleFrontHero);attack(p,0);const j=seed(55,0);clock(.5,fps);check('other hero basic',j.owner===p&&j.speed===330,fps)
  for(const index of [0,1]){
   fix();p.x=2460;p.y=2460;tiles[cell(p)+1]=6
   const blocked=seed(26,40),a=aim(p,blocked),legal=safe(p)&&safe(blocked)&&!clearPath(p,blocked)
   castHeroSkill(p,index,a);clock(index===0?1.05:2.2,fps)
   check('both endpoints legal, wall clips diagonal',legal&&blocked.owner===b,fps,index)
  }
  for(const slot of [0,1]){
   fix();const m=seed(slot?50:70);m.angle=0;m.speed=0
   const victim=units[2];victim.x=p.x+(slot?50:70)+160;victim.y=p.y;victim.hp=25
   castHeroSkill(p,slot,0)
   let first=null,hitTime=null
   for(let i=0;i<Math.ceil(1.8*fps);i++){
    time+=1/fps;updateItems(1/fps);stepCombatFrame(1/fps)
    if(m.speed===330&&first===null)first=time
    if(victim.hp===0&&hitTime===null)hitTime=time
   }
   check('redirected explosion credited to lancer',first!==null&&hitTime!==null&&first<hitTime&&p.profile.kills===1&&b.profile.kills===0&&!items.includes(m),fps,slot,first,hitTime,p.profile.kills,victim.hp)
  }
  fix();const expired=seed(80);expired.angle=0;expired.speed=0;castHeroSkill(p,1,0)
  for(let i=0;i<fps*1.2;i++){time+=1/fps;updateItems(1/fps);stepCombatFrame(1/fps)}
  check('expired bomb explodes before horse arrives',expired.owner===b&&!items.includes(expired)&&expired.speed===0,fps)
  const mode=matchMode;matchMode='ffa';fix()
  const obj=wild.targets().find(o=>o.id==='mushroom-king')
  Object.assign(obj,{x:p.x+82,y:p.y,hp:15});castHeroSkill(p,0,0);clock(1.05,fps)
  check('six distinct neutral blows',obj.hp===9,fps,obj.hp);matchMode=mode
 }
 return {stats,passed:Object.values(stats).reduce((n,s)=>n+s[0],0),total:Object.values(stats).reduce((n,s)=>n+s[1],0),examples:errors.slice(0,15)}
}
