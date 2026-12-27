()=>{
 const oldRandom=Math.random,rows=[],X=4360,Y=2920
 const check=(name,ok)=>rows.push({name,ok:!!ok})
 function seed(i){let x=i>>>0;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
 function reset(){
  seed(201);matchMode='ffa';time=matchWall=40;left=topRow=0;bot=false;keys={};queue=0;refill=itemRefill=999
  tiles.fill(0);loot.length=items.length=arrows.length=quakeZones.length=poisonSeeds.length=0
  p=unit(X-1600,makeProfile(heroClasses.frontliner));p.y=Y-1600;p.dead=Infinity
  b=unit(X-200,makeProfile(heroClasses.frontliner));b.y=Y;b.dead=Infinity
  units=[p,b];profiles=units.map(q=>q.profile);wild.reset()
  const list=wild.targets(),k=list.find(a=>a.id==='mushroom-king')
  list.splice(0,list.length,k);Object.assign(k,{x:X,y:Y,hp:12,state:'idle',until:999,respawn:999,t:time})
  return k
 }
 try{
  for(let i=0;i<48;i++){
   seed(i*8191+17);matchMode='ffa';restart()
   const before=[loot.length,loot.reduce((n,m)=>n+m.v,0),...groundCounts.map((_,kind)=>items.filter(m=>m.kind===kind).length)]
   wild.reset()
   const after=[loot.length,loot.reduce((n,m)=>n+m.v,0),...groundCounts.map((_,kind)=>items.filter(m=>m.kind===kind).length)]
   check('value and counts persist '+i,before.join()===after.join())
   check('natural ground is collectable '+i,[...items,...loot].every(m=>safe(m)&&!wild.lootBlocker(m)))
   check('no duplicate cell at start '+i,new Set([...loot,...items].map(cell)).size===loot.length+items.length)
  }
  let k=reset()
  for(const [name,m] of [['xp',{v:20}],['heal',{kind:0}],['speed',{kind:1}],['stake',{kind:2}],['bomb',{kind:3}],['shield',{id:'shield'}],['fruit',{duration:.7}]]){
   Object.assign(m,{x:X,y:Y})
   check(name+' buried recognized',wild.lootBlocker(m)===k)
   wild.placeGround(m,true)
   check(name+' relocated with clear contact',safe(m)&&!wild.lootBlocker(m)&&dist(m,k)>k.r&&clearPath(m,k))
  }
  const reachable={x:X+90,y:Y,t:0,v:5};wild.placeGround(reachable);check('legitimate stage reward does not move',reachable.x===X+90&&reachable.y===Y)
  const impossible={x:X,y:Y,v:20,t:0};loot.push(impossible);const brain={}
  botScout(b,brain);check('normal bot declines buried loot',brain.goal!==impossible)
  Object.assign(b,{x:X-116.001,y:Y,magnet:time+5});const m={x:X+81.5,y:Y,v:20,t:0},ox=m.x
  loot.push(m)
  check('before a magnet pull, small stack is reachable',!wild.lootBlocker(m))
  wild.collectable(b,m,38,1/60)
  check('magnet can still pull across a King',m.x<ox&&wild.lootBlocker(m)===k)
  b.magnet=0;time+=1/60;wild.tick(1/60)
  check('interrupted pull does not strand mushroom',m.x===ox&&!wild.lootBlocker(m)&&loot.includes(m))
  b.magnet=time+3;let taken=false
  for(let j=0;j<120&&!taken;j++){time+=1/60;wild.tick(1/60);taken=wild.collectable(b,m,38,1/60)}
  check('sustained pull still collects across King',taken)
  k=reset();b.x=X-117;b.y=Y;b.profile.level=15;b.inv=0;b.hp=1
  const lost=Math.ceil(deathXpLoss(b.profile)/8);Math.random=()=>0
  hit(p,b,{damage:5,kick:0},false,true)
  check('kill spill retains exact value',!b.hp&&loot.reduce((n,v)=>n+v.v,0)===lost)
  check('kill spill within reach',loot.length===3&&loot.every(v=>v.t===time&&safe(v)&&!wild.lootBlocker(v)))
  k.hp=0;const open={x:X,y:Y,v:5};wild.placeGround(open)
  check('dead King does not move loot',open.x===X&&open.y===Y)
  k=reset();Object.assign(k,{x:3880,y:280});time=133.80;shrink()
  const edge={x:3960,y:200,t:0,v:5},outside={x:3960,y:120,t:0,v:10},quiet={x:4040,y:400,t:0,v:1},ground={x:3800,y:200,kind:0},air={x:3720,y:200,kind:3,air:true},outsideItem={x:4040,y:120,kind:0}
  loot.push(edge,outside,quiet);items.push(ground,air,outsideItem)
  check('previous cloud row has reachable loot',topRow===1&&!wild.lootBlocker(edge)&&!wild.lootBlocker(ground)&&safe(outside))
  time=134;shrink()
  check('new cloud row keeps formerly reachable survivors collectible',topRow===2&&loot.includes(edge)&&edge.v===5&&safe(edge)&&!wild.lootBlocker(edge)&&items.includes(ground)&&safe(ground)&&!wild.lootBlocker(ground))
  check('cloud removal and unaffected objects retain semantics',!loot.includes(outside)&&quiet.x===4040&&quiet.y===400&&air.x===3720&&air.y===200&&outsideItem.x===4040&&outsideItem.y===120)
  k=reset();Object.assign(k,{x:3880,y:280});time=133.82;shrink()
  const pulling={x:3960,y:200,t:0,v:5};loot.push(pulling)
  Object.assign(b,{x:4030,y:190,magnet:time+3})
  wild.collectable(b,pulling,38,.01)
  check('live magnet moves previously legal loot',pulling.x>3960&&!wild.lootBlocker(pulling)&&pulling.pulledBy===b)
  const previousPull={x:pulling.x,y:pulling.y}
  time=133.85;shrink()
  check('new cloud row does not interrupt active magnet pull',topRow===2&&pulling.x===previousPull.x&&pulling.y===previousPull.y&&safe(pulling))
  b.magnet=0;wild.tick(.033)
  check('stopped pull after row change leaves reachable loot',safe(pulling)&&!wild.lootBlocker(pulling)&&loot.includes(pulling))
  matchMode='practice';restart();check('practice unaffected',wild.targets().length===0&&units.length>=2)
 }finally{Math.random=oldRandom}
 return {n:rows.length,passed:rows.filter(r=>r.ok).length,fail:rows.filter(r=>!r.ok),rows}
}
