()=>{
 const rows=[],J=jungleFrontHero,check=(id,ok,actual={})=>rows.push({id,ok:!!ok,actual});
 function reset(hero, n=3,level=15,picks=[]){
  matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx();
  units=Array.from({length:n},(_,i)=>Object.assign(unit(0,makeProfile(i?J:hero)),{x:2400+(i?600*i:0),y:2440,inv:0,hp:285,lastCombat:time,dead:Infinity}));
  p=units[0];b=units[1];profiles=units.map(q=>q.profile);p.profile.level=level;
  for(const id of picks)if(!chooseSkill(p,id))throw Error('illegal '+id)
  if(p.profile.activeForm)p.morphUntil=0;
  p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina;p.act=1;
  for(const o of units.slice(1)){o.profile.level=15;o.hp=maxHp(o);o.a=Math.PI}
  wild.reset();
  return units
 }
 const tick=(fps)=>{stepMatch(1/fps)};
 const run=(fps,seconds,observe)=>{for(let i=0;i<Math.round(fps*seconds);i++){tick(fps);if(observe)observe(i);if(i%8===0)resetVfx()}};
 for(const fps of [30,60,120])for(const mode of ['first','late','immune','shield','resolve','dead','multiple','preview'])for(const hasPull of [false,true]){
  const [q,o,z]=reset(J,3,15,hasPull?['jungle_spin_pull']:[]);
  o.x=q.x+85;z.x=q.x-85;
  if(mode!=='multiple')z.x=q.x+900;
  if(mode==='late')o.x=q.x+400;
  if(mode==='resolve'){o.profile.skills.push('resolve')}
  if(mode==='dead')o.hp=5;
  if(mode==='shield'){o.guardAngle=Math.PI;o.shield=time+3}
  if(mode==='immune'){action(o,8,1.5,Math.PI);o.activeMove=o.profile.heroClass.skills[1];o.t=0}
  if(mode==='preview'){previewRank=1;q.combo=2;q.until=time+5;attack(q,0)}
  else requestSkill(q,1,0)
  const orig=hit;const contacts=[];
  hit=(...a)=>{const ok=orig(...a);if(ok&&a[0]===q&&a[2].spinToken)contacts.push({t:time,target:units.indexOf(a[1]),lap:a[2].spinLap,mark:a[2].spinPull,kick:a[2].kick,dir:a[1].dir,v:a[1].v,hp:a[1].hp,act:a[1].act});return ok}
  try{
   run(fps,.70,i=>{if(mode==='late'&&i===Math.ceil(.54*fps)){o.x=q.x+80;o.y=q.y}});
   const first=contacts.filter(x=>x.target===1)[0],other=contacts.filter(x=>x.target===2)[0],expected=hasPull&&['first','multiple','resolve','immune','dead'].includes(mode);
   let ok=true;
   if(mode==='shield')ok=contacts.length===0;
   else if(mode==='immune')ok=!!first&&first.mark===expected&&first.act===8;
   else if(!first)ok=false;
   else{
    ok=Boolean(first.mark)===expected&&first.kick===105;
    if(mode==='dead')ok&&=first.hp===0&&Math.cos(first.dir)>.99&&Math.abs(first.v-315)<1e-6;
    else if(mode==='late'||mode==='preview'||!hasPull)ok&&=Math.cos(first.dir)>.99;
    else ok&&=Math.cos(first.dir)<-.99&&Math.abs(first.v-(mode==='resolve'?73.5:105))<1e-6;
    if(mode==='multiple')ok&&=!!other&&other.mark===expected&&Math.cos(other.dir)*(hasPull?1:-1)>.99;
    ok&&=contacts.filter(c=>c.target===1&&c.mark).length<2;
   }
   check('spin '+mode+' '+hasPull+' '+fps,ok,{contacts});
  }finally{hit=orig}
 }
 const modePicks=['druid_wolf_form','druid_wolf_hunt'];
 for(const fps of [30,60,120])for(const mode of ['direct','dot','normal','assist','secondKill','escape','expire','shield','miss','dead','haste','root','multi']){
  const picks=mode==='haste'?modePicks.concat('haste'):modePicks,[q,o,z]=reset(druidHero,3,15,picks);
  o.x=q.x+125;o.hp=mode==='dot'?53:mode==='miss'?285:12;z.x=q.x+600;
  if(mode==='miss')o.x=q.x+700;
  if(mode==='normal')o.x=q.x+62;
  if(mode==='multi'){z.x=q.x+125;z.y=q.y+60;z.hp=12}
  if(mode==='shield'){o.shield=time+5;o.guardAngle=Math.PI}
  const start=time;let startCd=0,earned=0,ref=0,extraAct=false,firstKills=0,health=null,stamina=null;
  if(mode==='normal'){q.combo=2;q.until=time+10;attack(q,0)}
  else if(mode==='assist'){o.hp=2;hit(q,o,{damage:1,kick:0});o.inv=0;hit(z,o,{damage:2,kick:0});}
  else requestSkill(q,1,0)
  startCd=q.profile.skillReady[1];
  run(fps,mode==='dot'?2.0:.67);
  earned=q.wolfHuntUntil;firstKills=q.profile.kills;
  const allows=['direct','secondKill','escape','expire','dead','haste','root','multi'].includes(mode);
  let ok=allows?earned>time&&firstKills>0:!wolfHuntCharge(q);
  if(mode==='direct'||mode==='haste'||mode==='multi')ok&&=Math.abs(startCd-(start+(mode==='haste'?10.66:13)))<1e-5&&Math.abs(earned-(time-(.67-.25)+3))<.1;
  if(mode==='secondKill'||mode==='escape'){
   const x=q.x,y=q.y;z.x=x+(mode==='secondKill'?125:660);z.y=y;z.hp=12;stamina=q.stamina;health=q.hp;
   requestSkill(q,1,0);extraAct=q.wolfRushExtra&&q.act===5;ref=q.profile.skillReady[1];
   run(fps,.65);ok&&=extraAct&&!wolfHuntCharge(q)&&q.profile.skillReady[1]===startCd&&q.wolfHuntUntil===0;
   if(mode==='secondKill')ok&&=q.profile.kills===firstKills+1;
   else ok&&=Math.abs(q.x-x-160)<1e-5&&q.hp===health&&q.stamina===stamina;
   requestSkill(q,1,0);ok&&=q.act!==5;
  }
  if(mode==='expire'){run(fps,3.05);requestSkill(q,1,0);ok&&=!wolfHuntCharge(q)&&q.act!==5&&q.profile.skillReady[1]===startCd;}
  if(mode==='dead'){q.hp=0;action(q,7,.76,0);ok&&=!wolfHuntCharge(q)&&q.wolfHuntUntil===0;}
  if(mode==='root'){q.rootUntil=time+.4;requestSkill(q,1,0);ok&&=wolfHuntCharge(q)&&q.act!==5&&q.profile.skillReady[1]===startCd;run(fps,.5);requestSkill(q,1,Math.PI);ok&&=q.act===5&&q.wolfRushExtra;}
  check('hunt '+mode+' '+fps,ok,{firstKills,earned,extraAct,startCd,ref,kills:q.profile.kills,state:q.act,hp:q.hp,stamina:q.stamina,charge:q.wolfHuntUntil,now:time});
 }
 for(const fps of [30,60,120])for(const mode of ['enemy','wall','miss']){
  const [q,o]=reset(druidHero,2,9,['druid_bear_form',...(mode==='wall'?['druid_bear_wall']:[])]);q.x=2440;o.x=q.x+292;o.y=q.y;
  if(mode==='wall'){o.x=q.x+800;tiles[Math.floor(q.y/T)*W+Math.floor(2720/T)]=6}
  if(mode==='miss')o.x=q.x+325;
  const initial=o.hp,x=q.x;requestSkill(q,0,0);let fired=null;
  run(fps,1.12,()=>{if(!fired&&arrows[0])fired=arrows[0].move.projectileRange});
  check('bear range '+mode+' '+fps,fired===260&&(mode==='enemy'?initial-o.hp===14&&Math.abs(dist(q,o)-62)<.2:mode==='wall'?Math.abs(q.x-x-80)<.02:initial===o.hp),{fired,damage:initial-o.hp,dist:dist(q,o),move:q.x-x})
 }
 for(const fps of [30,60,120]){
  const [q,o,z]=reset(druidHero,3,9,modePicks);o.x=q.x+125;o.hp=1;q.hp=1;z.x=q.x+1000;
  requestSkill(q,1,0);
  for(let i=0;i<fps;i++){tick(fps);if(q.activeMove?.wolfHuntToken)break}
  const marker=!!q.activeMove?.wolfHuntToken;
  if(marker){
   q.t=q.activeMove.impact-.025;const now=.025,m=basicKit(o)[0];
   action(o,2,m.duration,Math.PI);o.t=m.impact-now;
   run(fps,.20)
  }
  check('hunt simultaneous death '+fps,marker&&q.hp===0&&o.hp===0&&!wolfHuntCharge(q)&&q.wolfHuntUntil===0,{hp:[q.hp,o.hp],earned:q.wolfHuntUntil,marker});
  const [u,v]=reset(druidHero,2,9,modePicks);v.x=u.x+125;u.profile.skillReady[1]=time+10;u.wolfHuntUntil=time+3;const orig=u.profile.skillReady[1],fired=botCast(u,{near:1},v,125,0);
  check('bot chase charge '+fps,fired&&u.wolfRushExtra&&u.profile.skillReady[1]===orig&&!wolfHuntCharge(u),{fired,extra:u.wolfRushExtra,cd:u.profile.skillReady[1]});
  const [f,threat]=reset(druidHero,2,9,modePicks);threat.x=f.x+75;f.profile.skillReady[1]=time+10;f.wolfHuntUntil=time+3;const x=f.x,cd=f.profile.skillReady[1];
  const escaped=botHuntEscape(f,{escape:{x:x-100,y:f.y},trap:null},threat);run(fps,.6);
  check('bot retreat charge '+fps,escaped&&Math.abs(f.x-(x-160))<1e-5&&f.profile.skillReady[1]===cd&&!wolfHuntCharge(f),{escaped,delta:f.x-x,cd:f.profile.skillReady[1]});
 }
 return {rows,fail:rows.filter(v=>!v.ok)}
}
