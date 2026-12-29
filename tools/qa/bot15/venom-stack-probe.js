()=>{
 cancelAnimationFrame(matchFrame);
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const rows=[],J=heroClasses.frontliner,D=druidHero;
 const check=(name,ok,detail={})=>rows.push({name,ok:!!ok,...detail})
 const same=(a,b)=>Math.abs(a-b)<1e-7
 function reset(list=[D,J,D,D]){
  matchMode='practice';time=matchWall=20;left=topRow=0;tiles.fill(0);bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=quakeZones.length=poisonSeeds.length=0;bursts=[];resetVfx()
  units=list.map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2440+600*i,y:2200,inv:0,dead:Infinity,lastCombat:time,regen:Infinity}))
  profiles=units.map(q=>q.profile);p=units[0];b=units[1];wild.reset()
  return units
 }
 const branch=(q,kind,seed=false)=>{q.profile.level=kind==='base'?1:kind==='deep'?9:seed?6:3;if(kind!=='base')chooseSkill(q,'druid_poison_1');if(kind==='deep')chooseSkill(q,'druid_poison_deep');if(seed)chooseSkill(q,'druid_poison_seed');q.hp=maxHp(q)}
 const poison=(q,next,left=1,seedPlaced=false)=>({profile:q.profile,next,left,status:{type:'poison',flatPerSec:5},seedPlaced})
 const bleed=(q,next,left=1)=>({profile:q.profile,next,left,status:{type:'bleed',flatPerSec:3}})
 const advance=dt=>{time+=dt;stepCombatFrame(dt)}
 const steps=(seconds,hz,fn)=>{for(let i=0;i<Math.ceil(seconds*hz);i++){advance(1/hz);if(fn)fn(i);if(i%15===0)resetVfx()}}
 const press=code=>{gameKeyDown({code,repeat:false});gameKeyUp({code})}
 const point=o=>{mouse={x:o.x-camX,y:o.y-camY}}
 const snapshot=q=>(q.venom||[]).map(v=>({source:v.profile,next:v.next,left:v.left,seed:v.seedPlaced}))
 const capture=(victim,fn)=>{
  const logs=[],original=hit;
  try{
   hit=function(q,o,m,...args){const hp=o.hp,result=original(q,o,m,...args);if(result&&o===victim&&hp>o.hp)logs.push({source:q.profile,time,damage:hp-o.hp,kind:m.tick?m.dotKind:m.projectileKind==='poison_flask'?'flask':'direct',hp:o.hp});return result}
   fn(logs)
  }finally{hit=original}
  return logs
 }
 check('approved poison value both applications',D.basic[2].status.flatPerSec===3&&D.skills[1].status.flatPerSec===3&&D.basic[2].status.maxHpPctPerSec===.02&&D.skills[1].status.maxHpPctPerSec===.02&&D.skills[1].damage===18&&D.basic[2].damage===20)
 for(const hz of [30,60,90,120,144])for(const kind of ['base','poison','deep']){
  const [q,o]=reset();branch(q,kind);o.profile.level=15;o.hp=maxHp(o);const dt=1/hz,n=kind==='base'?3:kind==='poison'?4:6,tick=Math.round(3+.02*maxHp(o))
  for(let i=0;i<2;i++){point(o);press('KeyJ');let k=0;while(q.act!==1&&k++<hz*2)advance(dt)}
  const preload=q.combo,expectedFlask=Math.round(20*levelDmgMult(q));o.x=q.x+110;o.y=q.y;point(o);const hp=o.hp;let initial,stacked,plan,afterFirstExpiry=null;
  const log=capture(o,events=>{
   press('KeyJ');let k=0;while(!events.length&&k++<hz*2)advance(dt)
   initial=snapshot(o);
   steps(.12,hz);point(o);press('KeyE')
   k=0;while(events.filter(v=>v.kind==='direct').length===0&&k++<hz*2)advance(dt)
   stacked=snapshot(o);plan=pendingDotHealth(o)
   const firstExpiry=stacked[0]?.next+stacked[0]?.left-1
   for(let i=0;i<Math.ceil(7*hz);i++){advance(dt);if(afterFirstExpiry===null&&firstExpiry&&time>firstExpiry+.000001)afterFirstExpiry=snapshot(o).length;if(i%15===0)resetVfx()}
  })
  const ticks=log.filter(v=>v.kind==='venom'),direct=log.filter(v=>v.kind!=='venom'),damage=ticks.reduce((v,s)=>v+s.damage,0)
  check('actual flask then direct E same-owner full independent DoTs',preload===2&&direct.length===2&&direct[0].kind==='flask'&&direct[0].damage===expectedFlask&&direct[1].damage===18&&ticks.length===2*n&&damage===2*n*tick&&o.hp===hp-direct.reduce((s,v)=>s+v.damage,0)-damage,{hz,kind,n,tick,ticks:ticks.length,damage,direct:direct.map(v=>v.damage)})
  check('each application keeps original owner, next and duration',initial.length===1&&stacked.length===2&&stacked.every(v=>v.source===q.profile&&v.left===n&&!v.seed)&&same(initial[0].next,stacked[0].next)&&stacked[1].next>stacked[0].next&&plan.venom===2*n*tick,{hz,kind,next:stacked.map(v=>v.next),plan})
  check('independent poison expiry no exhausted truthy flag',afterFirstExpiry===1&&o.venom===null&&pendingDotHealth(o).venom===0,{hz,kind,afterFirstExpiry})
 }
 for(const hz of [30,60,90,120,144])for(const reverse of [false,true]){
  const us=reset([D,J,D,D,D]),[a,o,c,d,e]=us,arr=[a,c,d,e];
  o.profile.level=15;o.hp=maxHp(o);o.x=2440;o.y=2200;
  arr.forEach((q,i)=>{branch(q,i<2?'deep':'poison');const angle=i*Math.PI/2;const forward=i%2===0?28:16;q.x=o.x+(140+forward)*Math.cos(angle);q.y=o.y+(140+forward)*Math.sin(angle);requestSkill(q,1,aim(q,o))})
  if(reverse)units.splice(0,units.length,...us.slice().reverse())
  let applied,plan;
  const hits=capture(o,()=>{
   steps(.8,hz);applied=snapshot(o);plan=pendingDotHealth(o);steps(6.5,hz)
  })
  const direct=hits.filter(v=>v.kind==='direct'),ticks=hits.filter(v=>v.kind==='venom')
  check('four independent sources at identical valid projectile contact time',direct.length===4&&new Set(applied.map(v=>v.source)).size===4&&applied.length===4&&applied.map(v=>v.left).sort().join()==='4,4,6,6'&&plan.venom===180&&ticks.length===20&&ticks.every(t=>t.damage===9)&&o.venom===null&&o.hp>0,{hz,reverse,direct:direct.length,applied:applied.length,left:applied.map(v=>v.left),ticks:ticks.length,plan,hp:o.hp})
 }
 for(const hz of [30,60,90,120,144]){
  const [q,o,other]=reset();branch(q,'deep',true);branch(other,'poison');o.profile.level=15;o.hp=maxHp(o)
  o.x=q.x+700;o.y=q.y;
  requestSkill(q,1,0);for(let i=0;i<Math.ceil(.8*hz);i++)stepMatch(1/hz)
  const seed=poisonSeeds[0],exists=!!seed
  if(!seed){check('actual seed planted',false,{hz});continue}
  other.x=seed.x;other.y=seed.y+150;o.x=seed.x;o.y=seed.y-80;
  const hp=o.hp;
  while(time<seed.armedAt+.02)stepMatch(1/hz)
  o.x=seed.x;o.y=seed.y;o.disguise=true;o.inv=0;
  for(let i=0;i<Math.ceil(.1*hz);i++)stepMatch(1/hz)
  const applied=snapshot(o),before=o.hp;
  let countHidden=0;const originalFx=vfxStatusTick
  try{
   vfxStatusTick=function(v,k){if(v===o&&k==='venom')countHidden++;return originalFx(v,k)}
   o.statusFxAt=0;advance(1/hz)
  }finally{vfxStatusTick=originalFx}
  requestSkill(other,1,aim(other,o));
  for(let i=0;i<Math.ceil(.7*hz);i++)stepMatch(1/hz)
  const stacked=snapshot(o)
  check('seed only contributes its own marked layer, no direct damage/credit/reveal or hidden VFX',exists&&applied.length===1&&applied[0].seed&&applied[0].source===q.profile&&applied[0].left===6&&before===hp&&countHidden===0,{hz,countHidden,before,hp})
  check('subsequent direct poison keeps seed timer and distinct marker',stacked.length===2&&stacked[0].source===q.profile&&stacked[0].seed&&same(stacked[0].next,applied[0].next)&&stacked[1].source===other.profile&&!stacked[1].seed&&stacked[1].left===4&&!o.disguise&&before-o.hp===18,{hz,count:stacked.length,markers:stacked.map(v=>v.seed),damage:before-o.hp})
 }
 for(const hz of [30,60,90,120,144])for(const scenario of ['poisonTie','poisonEarlier','bleedEarlier','poisonFirstKills','mixedOverkill','deadSource'])for(const reverse of [false,true]){
  const [a,o,b,c]=reset([J,J,J,J]),dt=1/hz,t=time+.001;
  const pa=reverse?b:a,pb=pa===a?b:a;
  o.hp=scenario==='poisonFirstKills'?2:scenario==='mixedOverkill'?12:scenario==='bleedEarlier'?2:scenario==='poisonEarlier'?4:7;
  const earlier=scenario==='poisonEarlier'
  o.venom=[poison(pa,t+(earlier?.002:0)),poison(pb,t)]
  o.bleed=[bleed(c,t-(scenario==='bleedEarlier'?.0005:0)),bleed(c,t)]
  if(reverse)units.splice(0,units.length,c,b,o,a)
  if(scenario==='deadSource'){pa.hp=pb.hp=0;pa.dead=pb.dead=Infinity}
  const plan=pendingDotHealth(o),hp=o.hp;
  const hits=capture(o,()=>advance(dt)),actual={bleed:0,venom:0};
  for(const h of hits)actual[h.kind]+=h.damage
  const killer=scenario==='poisonFirstKills'?pa:scenario==='poisonEarlier'?pb:scenario==='bleedEarlier'||scenario==='mixedOverkill'?c:pb
  const expectedOrder=scenario==='poisonFirstKills'||scenario==='poisonEarlier'?['venom']:scenario==='bleedEarlier'?['bleed']:scenario==='mixedOverkill'?['venom','venom','bleed']:['venom','venom']
  check('exact scheduled chronology, poison then bleed and insertion, single actual killer',o.hp===0&&o.profile.deaths===1&&[a,b,c].reduce((s,v)=>s+v.profile.kills,0)===1&&killer.profile.kills===1&&hits.map(v=>v.kind).join()===expectedOrder.join()&&hits.reduce((s,v)=>s+v.damage,0)===hp&&o.venom===null&&o.bleed===null,{hz,scenario,reverse,actual,hits:hits.map(v=>({kind:v.kind,damage:v.damage})),kills:[a.profile.kills,b.profile.kills,c.profile.kills]})
  check('mixed stacked forecast clipped by exact chronological lethal order',same(plan.venom,actual.venom)&&same(plan.bleed,actual.bleed),{hz,scenario,reverse,plan,actual})
 }
 {
  const [a,o,b]=reset([J,J,J]);o.venom=[poison(a,time+1,1,true),poison(b,time+2,1)];const hp=o.hp
  steps(1.1,60)
  check('each poisonous layer expires independently',o.venom?.length===1&&o.venom[0].profile===b.profile&&o.hp===hp-5)
  steps(1.1,60)
  check('no poison icon after last stack',o.venom===null&&o.hp===hp-10)
  o.venom=[poison(a,time+1,1)];o.bleed=[bleed(b,time+1)]
  o.hp=2;steps(1.1,60)
  check('lethal clears both stacks immediately',o.hp===0&&o.venom===null&&o.bleed===null)
  revive(o);check('no poison or bleed survives target revive',o.hp>0&&!o.venom&&!o.bleed)
 }
 {
  const [a,o,b]=reset([J,J,J]);time=359.9;matchWall=359.9;matchMode='ffa'
  o.venom=[poison(a,360,3),poison(b,360.01,3)];o.bleed=[bleed(b,360,3)]
  const plan=pendingDotHealth(o),hp=o.hp;time=360;stepCombatFrame(.1)
  check('no future stacked damage counted after FFA deadline',plan.venom===5&&plan.bleed===3&&o.hp===hp-8&&pendingDotHealth(o).venom===0&&pendingDotHealth(o).bleed===0,{plan,hp,actual:o.hp})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
