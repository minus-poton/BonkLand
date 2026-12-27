()=>{
 cancelAnimationFrame(matchFrame);
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const rows=[],J=heroClasses.frontliner,D=druidHero;
 const check=(name,ok,detail={})=>rows.push({name,ok:!!ok,...detail})
 const same=(a,b)=>Math.abs(a-b)<1e-7;
 function reset(list=[D,J,D,D]){
  matchMode='practice';time=matchWall=20;left=topRow=0;tiles.fill(0);bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=quakeZones.length=poisonSeeds.length=0;bursts=[];resetVfx()
  units=list.map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2440+600*i,y:2200,inv:0,dead:Infinity,lastCombat:time,regen:Infinity}))
  profiles=units.map(q=>q.profile);p=units[0];b=units[1];wild.reset()
  return units
 }
 const wolf=(q,enhanced=false,scent=false)=>{q.profile.level=enhanced||scent?9:3;chooseSkill(q,'druid_wolf_form');if(enhanced)chooseSkill(q,'druid_bleed_1');if(scent)chooseSkill(q,'druid_wolf_scent');q.hp=maxHp(q)}
 const dose=(q,next,left=1)=>({profile:q.profile,next,left,status:{type:'bleed',flatPerSec:3}})
 const poison=(q,next,left=1,damage=5)=>({profile:q.profile,next,left,status:{type:'poison',flatPerSec:damage}})
 const advance=(dt)=>{time+=dt;stepCombatFrame(dt)}
 const steps=(seconds,hz,fn)=>{for(let i=0;i<Math.ceil(seconds*hz);i++){advance(1/hz);if(fn)fn(i);if(i%15===0)resetVfx()}}
 const press=code=>{gameKeyDown({code,repeat:false});gameKeyUp({code})}
 const point=(o)=>{mouse={x:o.x-camX,y:o.y-camY}}
 const statuses=q=>(q.bleed||[]).map(v=>({profile:v.profile,next:v.next,left:v.left}))
 const capture=(victim,fn)=>{
  const logs=[],original=hit;
  try{
   hit=function(q,o,m,...args){const hp=o.hp,result=original(q,o,m,...args);if(result&&o===victim&&hp>o.hp)logs.push({source:q.profile,time,damage:hp-o.hp,kind:m.tick?m.dotKind:m.wolfRush?'bite':'direct',hp:o.hp});return result};
   fn(logs);
  }finally{hit=original}
  return logs
 }
 for(const hz of [30,60,90,120,144])for(const enhanced of [false,true]){
  const [q,o]=reset();wolf(q,enhanced);q.profile.level=12;q.hp=maxHp(q);o.profile.level=15;o.hp=maxHp(o)
  const dt=1/hz,n=enhanced?5:3
  for(let i=0;i<2;i++){point(o);press('KeyJ');let k=0;while(q.act!==1&&k++<hz*2)advance(dt)}
  const preload=q.combo;o.x=q.x+68;o.y=q.y;point(o);const hp=o.hp,firstImpact=[];
  let initial,stacked,afterFirstExpiry=null,plan;
  const log=capture(o,events=>{
   press('KeyJ');let k=0;while(!events.length&&k++<hz)advance(dt)
   initial=statuses(o);
   steps(.58,hz)
   point(o);press('KeyE');k=0;while(!events.some(t=>t.kind==='bite')&&k++<hz)advance(dt)
   stacked=statuses(o);plan=pendingDotHealth(o)
   const firstExpiry=stacked[0]?.next+n-1
   for(let i=0;i<Math.ceil(7*hz);i++){
    advance(dt)
    if(afterFirstExpiry===null&&firstExpiry&&time>firstExpiry+.000001)afterFirstExpiry=statuses(o).length
    if(i%15===0)resetVfx()
   }
  })
  const ticks=log.filter(v=>v.kind==='bleed'),direct=log.filter(v=>v.kind!=='bleed'),damage=ticks.reduce((n,v)=>n+v.damage,0)
  check('actual same-owner legal third plus Lao Cắn independent ticks',preload===2&&direct.length===2&&direct[1].kind==='bite'&&ticks.length===2*n&&damage===6*n&&o.hp===hp-direct.reduce((n,v)=>n+v.damage,0)-damage,{hz,enhanced,n,direct:direct.map(v=>v.damage),ticks:ticks.length,damage})
  check('two independent source timers, neither refreshed',initial.length===1&&stacked.length===2&&stacked.every(v=>v.profile===q.profile&&v.left===n)&&same(initial[0].next,stacked[0].next)&&stacked[1].next>stacked[0].next&&plan.bleed===6*n,{hz,enhanced,next:stacked.map(v=>v.next),plan})
  check('first expires separately and no ghost flag after both expire',afterFirstExpiry===1&&o.bleed===null&&pendingDotHealth(o).bleed===0,{hz,enhanced,afterFirstExpiry})
 }
 for(const hz of [30,60,90,120,144])for(const order of ['normal','reverse']){
  const us=reset([D,J,D,D,D,D]),[a,o,c,d,e,f]=us,attackers=[a,c,d,e,f]
  for(let i=0;i<attackers.length;i++){wolf(attackers[i],true);attackers[i].profile.level=6;attackers[i].hp=maxHp(attackers[i])}
  o.profile.level=15;o.hp=maxHp(o);o.x=2440;o.y=2200
  attackers.forEach((q,i)=>{const angle=i*Math.PI*2/attackers.length;q.x=o.x+70*Math.cos(angle);q.y=o.y+70*Math.sin(angle);q.combo=2;q.until=time+2;attack(q,aim(q,o));q.t=currentStrike(q).impact-.001})
  if(order==='reverse')units.splice(0,units.length,...us.slice().reverse())
  let applied,plan,storedFirst;
  const hits=capture(o,()=>{
   advance(1/hz);applied=statuses(o);plan=pendingDotHealth(o);storedFirst=applied.map(v=>v.profile)
   steps(5.5,hz)
  });
  const ticks=hits.filter(t=>t.kind==='bleed'),direct=hits.filter(t=>t.kind==='direct')
  check('five physical attackers simultaneously apply five independent stacks',direct.length===5&&applied.length===5&&new Set(storedFirst).size===5&&plan.bleed===75&&ticks.length===25&&ticks.reduce((n,t)=>n+t.damage,0)===75&&o.bleed===null&&o.hp>0,{hz,order,applied:applied.length,direct:direct.length,ticks:ticks.length,plan,hp:o.hp})
  check('exact-tie insertion order stays stable across each of five waves',ticks.every((t,i)=>t.source===storedFirst[i%5]),{hz,order})
 }
 for(const hz of [30,60,90,120,144])for(const order of ['aFirst','bFirst'])for(const seats of [0,1])for(const scenario of ['tie','earlier','poisonTie','poisonLater','deadSource']){
  const [a,o,b,c]=reset([J,J,J,J]),first=order==='aFirst'?a:b,second=first===a?b:a,dt=1/hz,t=time+.001
  o.hp=scenario==='poisonTie'?7:scenario==='poisonLater'||scenario==='deadSource'?2:5;
  if(scenario==='deadSource'){first.hp=0;first.dead=Infinity}
  const times=scenario==='earlier'?[t+.001,t]:[t,t]
  o.bleed=[dose(first,times[0]),dose(second,times[1])]
  if(scenario.startsWith('poison'))o.venom=[poison(c,t+(scenario==='poisonLater'?.002:0))]
  if(seats)units.splice(0,units.length,c,b,o,a)
  const plan=pendingDotHealth(o),initialHp=o.hp;
  const hits=capture(o,()=>advance(dt))
  const expectedKiller=scenario==='poisonTie'||scenario==='poisonLater'||scenario==='earlier'||scenario==='deadSource'?scenario==='earlier'?first:scenario==='poisonTie'||scenario==='poisonLater'||scenario==='deadSource'?first:null:second
  const expectedKind=scenario==='poisonTie'?['venom','bleed']:scenario==='poisonLater'||scenario==='deadSource'?['bleed']:['bleed','bleed'];
  check('lethal attribution scheduled chronology then insertion priority',o.hp===0&&o.profile.deaths===1&&[a,b,c].reduce((n,v)=>n+v.profile.kills,0)===1&&expectedKiller.profile.kills===1&&o.bleed===null&&hits.map(v=>v.kind).join()===expectedKind.join()&&hits.reduce((n,v)=>n+v.damage,0)===initialHp&&pendingDotHealth(o).bleed===0,{hz,order,seats,scenario,kills:[a.profile.kills,b.profile.kills,c.profile.kills],hits:hits.map(v=>({kind:v.kind,damage:v.damage})),plan})
  const byKind={bleed:0,venom:0};for(const h of hits)byKind[h.kind]+=h.damage
  check('forecast matches actual clipped final damage by kind',plan.bleed===byKind.bleed&&plan.venom===byKind.venom,{hz,order,seats,scenario,plan,byKind})
  const assist=scenario==='tie'?first:scenario==='earlier'?second:scenario==='poisonTie'?c:null
  check('assist attribution only helpers with actual positive tick',assist?assist.profile.assists===1&&expectedKiller.profile.assists===0:[a,b,c].every(u=>u.profile.assists===0),{hz,order,seats,scenario})
 }
 for(const hz of [30,60,90,120,144]){
  const [a,o,b,c]=reset([J,J,J,J]);o.hp=17.5;o.bleed=[dose(a,20.5,3),dose(b,21,4),dose(a,20.75,2)];o.venom=[poison(c,21,2,5)]
  const before=JSON.stringify([o.bleed,o.venom,o.hp]),plan=pendingDotHealth(o),recheck=pendingDotHealth(o);
  check('stacked forecast immutable and repeatable',before===JSON.stringify([o.bleed,o.venom,o.hp])&&same(plan.bleed,recheck.bleed)&&same(plan.venom,recheck.venom),{hz})
  const hits=capture(o,()=>steps(4,hz)),actual={bleed:0,venom:0};for(const h of hits)actual[h.kind]+=h.damage
  check('fractional hp, clipped red/green forecast matches chronological hits',same(plan.bleed,actual.bleed)&&same(plan.venom,actual.venom)&&same(actual.bleed+actual.venom,17.5),{hz,actual,plan})
 }
 {
  const [q,o,a]=reset();wolf(q,false,true);o.x=q.x+120;o.y=q.y
  o.bleed=[dose(a,time+1,3),dose(q,time+1,3),dose(q,time+2,3)]
  check('Mùi Máu any own stack, no stacking speed',wolfScent(q,0)&&same(moveSpeed(q,q.profile.heroClass.speed,0)/q.profile.heroClass.speed,1.08))
  o.bleed[1].left=o.bleed[2].left=0
  check('only other owner or expired own stacks do not trigger scent',!wolfScent(q,0))
 }
 {
  const [a,o,b]=reset([J,J,J]);o.hp=130
  o.bleed=[dose(a,time+1,1),dose(b,time+2,1)]
  steps(1.1,60)
  check('first stack gone while future remains, no reset',o.bleed?.length===1&&o.bleed[0].profile===b.profile&&o.hp===127)
  steps(1.1,60)
  check('no live status after final due dose',o.bleed===null&&o.hp===124)
  o.bleed=[dose(a,time+1,1)];o.hp=2;steps(1.1,60)
  check('death immediately clears all target stacks',o.hp===0&&o.bleed===null)
  revive(o);check('revived entity retains no old bleed',o.hp>0&&!o.bleed&&pendingDotHealth(o).bleed===0)
 }
 {
  const [a,o,b]=reset([J,J,J]);time=359.9;matchWall=359.9;matchMode='ffa'
  o.bleed=[dose(a,360,2),dose(b,360.05,3)]
  const plan=pendingDotHealth(o),hp=o.hp
  time=360;stepCombatFrame(.1)
  check('forecast and combat respect final match deadline',plan.bleed===3&&o.hp===hp-3&&pendingDotHealth(o).bleed===0,{plan,hp,after:o.hp})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
