()=>{
 cancelAnimationFrame(matchFrame);
 const rows=[],J=heroClasses.frontliner,A=heroClasses.assassin,W=druidHero;
 const rowsCheck=(id,expect,actual,extra={})=>rows.push({id,ok:Math.abs(expect-actual)<1e-6,expect,actual,...extra});
 function reset(hero=J,n=2){
  matchMode='ffa';left=topRow=0;tiles.fill(0);time=20;matchWall=20;keys={};queue=0;previewRank=0;bot=false;pause=false;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];choosing=false;
  units=Array.from({length:n},(_,i)=>Object.assign(unit(0,makeProfile(i?J:hero)),{x:2400+180*i,y:2120,a:i?Math.PI:0,inv:0,dead:Infinity,lastCombat:20}));profiles=units.map(q=>q.profile);p=units[0];b=units[1];wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
  return units
 }
 const step=(dt)=>{time+=dt;stepCombatFrame(dt)};
 const repeat=(dt,n)=>{for(let k=0;k<n;k++)step(dt)};
 for(const fps of [30,60,90,120,144])for(const target of ['idle','spin','stomp','shield'])for(const slot of [0,1]){
  const [q,o]=reset(W,2);q.profile.level=6;chooseSkill(q,'druid_bear_form');chooseSkill(q,'druid_bear_stun');q.hp=maxHp(q);
  o.x=q.x+(slot===0?150:85);o.y=q.y;o.profile.level=15;o.hp=maxHp(o);const old=o.hp;
  if(target==='spin'){action(o,8,1.5,Math.PI);o.activeMove=o.profile.heroClass.skills[1];}
  if(target==='stomp'){action(o,4,1.5,Math.PI);o.activeMove={...druidHero.forms.bear.skills[1],impact:1.45,duration:1.5};}
  if(target==='shield'){o.shield=time+2;o.guardAngle=Math.PI}
  requestSkill(q,slot,0);
  let pull=false,stun=false;const initial=dist(q,o);let hitboxX=false;
  for(let i=0;i<Math.ceil(1.15*fps);i++){step(1/fps);pull||=!!o.bearPull;stun||=o.stunUntil>time;hitboxX||=o.hp<old;}
  if(slot===1||target!=='spin')rowsCheck('bear contact '+target+' '+slot,target==='shield'?0:1,+hitboxX,{fps});
  if(slot===0&&target==='idle'){rowsCheck('bear pull real positions',62,dist(q,o),{fps});rowsCheck('bear pull starts',1,+pull,{fps})}
  if(slot===1||target==='spin'||target==='stomp'||target==='shield')rowsCheck('bear CC '+target+' '+slot,target==='idle'&&slot===1?1:0,+(pull||stun),{fps});
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
