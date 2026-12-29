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
 for(const fps of [30,60,90,120,144]){
  for(const d of [50,130,195,310]){
   const [q,o]=reset(W);q.profile.level=9;chooseSkill(q,'druid_wolf_form');chooseSkill(q,'ambush');
   const base=basicKit(q)[2].damage*levelDmgMult(q),h=o.hp;o.x=q.x+d;q.hp=25;
   requestSkill(q,1,0);repeat(1/fps,Math.ceil(.65*fps));
   const shouldHit=d<=195;
   rowsCheck('wolf bite no free ambush',shouldHit?Math.round(base):0,h-o.hp,{fps,d});
   rowsCheck('wolf bite no free cooldown',0,q.ambushCd,{fps,d});
   rowsCheck('wolf bleed applied',shouldHit?3:0,o.bleed?.[0].left||0,{fps,d});
   const now=o.hp;repeat(1/fps,Math.ceil(3.25*fps));rowsCheck('wolf bleed completed',shouldHit?9:0,now-o.hp,{fps,d});
  }
  for(const count of [0,1,3])for(const full of [false,true]){
   const [q,...targets]=reset(J,4);q.profile.level=15;q.profile.skills.push('jungle_titan_fury');const cap=maxHp(q);q.hp=full?cap-1:20;
   targets.forEach((o,i)=>{o.x=q.x+(i<count?64:900);o.y=q.y+i*10;o.profile.level=15;o.hp=maxHp(o)});
   const before=q.hp;requestSkill(q,1,0);
   repeat(1/fps,Math.ceil(1.6*fps));rowsCheck('spin heals once per hit lap',Math.min(cap-before,(count?3:0)*Math.round(cap*.04)),q.hp-before,{fps,count,full});
  }
 }
 for(const age of [9.999,10,10.001])for(const deadHelper of [false,true])for(const reserved of [0,150]){
  const [killer,vic,ally]=reset(J,3);vic.profile.level=reserved?15:6;vic.profile.xp=reserved?0:25;vic.profile.reserveXp=reserved;vic.profile.skills.push('ambush');vic.hp=10;killer.hp=maxHp(killer);ally.hp=deadHelper?0:15;
  vic.assistHits.set(ally.profile,time-age);const loss=deathXpLoss(vic.profile),before=totalXp(vic.profile);
  hit(killer,vic,{damage:10,kick:0,exact:true,isItem:true},false,true);
  const args={age,deadHelper,reserved};
  rowsCheck('kill once',1,killer.profile.kills,args);rowsCheck('record one death',1,vic.profile.deaths,args);
  rowsCheck('assist at ten seconds',age<=10?1:0,ally.profile.assists,args);rowsCheck('no helper ghost heal',deadHelper?0:age<=10?15+Math.round(maxHp(ally)*.05):15,ally.hp,args);
  rowsCheck('xp and reserve on death',loss,before-totalXp(vic.profile),args);rowsCheck('postdeath retained passive',1,vic.profile.skills.includes('ambush')?1:0,args);
  rowsCheck('no duplicate corpse kill',0,hit(ally,vic,{damage:10,kick:0,exact:true,isItem:true})?1:0,args);
  revive(vic);rowsCheck('legit respawn',maxHp(vic),vic.hp,args);rowsCheck('respawn protection',1.2,vic.inv,args);
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
