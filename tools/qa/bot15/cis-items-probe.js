()=>{
 cancelAnimationFrame(matchFrame)
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=7211
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let count=0,results=[]
 const check=(name,value,meta={})=>{count++;results.push({name,pass:Boolean(value),...meta})}
 const place=(q,x,y)=>Object.assign(q,{x,y})
 const tick=(n=1,dt=1/60)=>{for(let i=0;i<n;i++){time+=dt;wild.tick(dt)}}
 const fixture=()=>{
  bot=false;pause=false;time=35;matchWall=time;left=topRow=0;tiles.fill(0)
  for(const q of units)Object.assign(q,unit(6500,makeProfile(heroClasses.frontliner)),{x:6500,y:4200,hp:0,inv:0,dead:Infinity,held:null,magnet:0,large:0,shield:0,disguise:false,speedUntil:0})
  profiles=units.map(q=>q.profile);b=units[1]
  place(p,1600,1600);p.hp=maxHp(p)
  place(b,2050,1600);b.hp=maxHp(b)
  wild.reset()
  for(const o of wild.targets())Object.assign(o,{x:7400,y:4400,ready:900,until:900})
  keys={};queue=0;itemRefill=refill=Infinity;items=[];loot.length=0;arrows.length=0
 }
 const enableMagnet=q=>wild.pickup(q,{id:'magnet'})
 const preparation=(kind)=>{
  p.hp=b.hp=60
  const where={x:1800,y:1600}
  if(kind==='xp'){
   const m={...where,t:0,v:20};loot.push(m)
   return {m,step:()=>{time+=1/60;forage(1/60)},acquired:q=>q.profile.xp>0}
  }
  if(kind==='fruit'){
   const tree=wild.targets().find(o=>o.id==='fruit-tree');Object.assign(tree,{x:1700,y:1600,hp:1})
   wild.damage(tree,b)
   const m=tree.fruit[0];tree.fruit=[m];Object.assign(m,where,{landed:true,start:time-1})
   return {m,step:()=>tick(),acquired:q=>q.hp>60}
  }
  if(kind==='sword'){
   const q=units[2];Object.assign(q,where,{held:'sword'});wild.clear(q)
   time+=.41
   let m;wild.botGoal(p,(drop)=>{if(drop.id==='sword'&&drop.x===where.x&&drop.y===where.y)m=drop})
   if(!m)throw Error('sword fixture unavailable')
   return {m,step:()=>tick(),acquired:q=>q.held==='sword'}
  }
  const m={...where,kind:kind==='heal'?0:1};items.push(m)
  return {m,step:()=>{time+=1/60;updateItems(1/60)},acquired:q=>kind==='heal'?q.hp>60:q.speedUntil>time}
 }
 for(const kind of ['xp','fruit','sword','heal','speed']){
  fixture()
  let z=preparation(kind)
  place(p,z.m.x-120,z.m.y);enableMagnet(p)
  place(b,z.m.x+10,z.m.y);z.step()
  check(kind+' direct priority',z.acquired(b)&&!z.acquired(p),{winner:z.acquired(b)?'bot':z.acquired(p)?'player':'none'})
  fixture()
  z=preparation(kind)
  const x=z.m.x
  place(p,x-150,z.m.y);enableMagnet(p)
  place(b,x+70,z.m.y);enableMagnet(b);z.step()
  check(kind+' nearest remote starts pull',z.m.x>x&&!z.acquired(p)&&!z.acquired(b),{offset:z.m.x-x})
  for(let i=0;i<40&&!z.acquired(b);i++)z.step()
  check(kind+' nearest remote collects once',z.acquired(b)&&!z.acquired(p))
  fixture()
  z=preparation(kind)
  const tx=z.m.x
  place(p,tx-90,z.m.y);enableMagnet(p)
  place(b,tx+90,z.m.y);enableMagnet(b);z.step()
  check(kind+' exact remote tie preserves order',z.m.x<tx,{offset:z.m.x-tx})
  fixture()
  z=preparation(kind)
  place(p,z.m.x-10,z.m.y);place(b,z.m.x+10,z.m.y);z.step()
  check(kind+' same-slice direct tie preserves order',z.acquired(p)&&!z.acquired(b))
 }
 for(const kind of ['xp','fruit','sword','heal']){
  fixture()
  const z=preparation(kind),x=z.m.x
  place(p,x-65,z.m.y);enableMagnet(p)
  place(b,x+130,z.m.y);enableMagnet(b)
  if(kind==='xp')Object.assign(p.profile,{level:15,reserveXp:150})
  if(kind==='sword')p.held='shield'
  if(kind==='fruit'||kind==='heal')p.hp=maxHp(p)
  z.step()
  check(kind+' ineligible nearer remote loses',z.m.x>x,{offset:z.m.x-x})
 }
 fixture()
 p.held='shield';wild.use(p,0)
 place(b,p.x+70,p.y);hit(b,p,{damage:13,kick:0},false,false)
 check('shield block unchanged',p.hp===maxHp(p))
 fixture()
 p.held='morph-charm';wild.use(p,0);enableMagnet(p);check('nonoffensive magnet retains morph',p.disguise)
 place(b,p.x+90,p.y);wild.pickup(p,{id:'giant-mushroom'});check('giant stored before use',p.disguise&&p.held==='giant-mushroom'&&!p.large);wild.use(p,0);tick()
 check('giant reveals on use and launches',!p.disguise&&b.act===7)
 fixture()
 p.held='morph-charm';wild.use(p,0);p.a=0
 place(b,p.x+115,p.y);b.hp=maxHp(b)
 items=[{x:p.x,y:p.y,kind:3}]
 stepMatch(1/60);keys.KeyA=true;for(let i=0;i<60;i++)stepMatch(1/60)
 check('auto bomb reveals even if thrower avoids explosion',!p.disguise&&p.hp===maxHp(p)&&maxHp(b)-b.hp===40,{hp:p.hp,damage:maxHp(b)-b.hp})
 for(const wall of [false,true]){
  fixture();place(p,1660,1622);place(b,1704,1580)
  if(wall)tiles[20*W+21]=6
  const m={kind:3,x:b.x,y:b.y,owner:b,air:true,angle:Math.PI}
  items=[m];const move=basicKit(p)[0];action(p,2,move.duration,aim(p,m));step(p,b,move.impact+.001)
  check('bomb redirect '+(wall?'wall blocked':'open allowed'),(m.owner===p)===!wall,{safe:safe(m)})
 }
 fixture();place(p,1704,1580);tiles[20*W+21]=6
 const blastBomb={x:1660,y:1622,kind:3,owner:b,air:true,speed:0,age:.84,flight:.85,angle:0}
 items=[blastBomb];const blastHp=p.hp,blastClear=clearPath(p,blastBomb)
 updateItems(1/60)
 check('bomb explosion reaches player behind wall as approved',safe(p)&&safe(blastBomb)&&!blastClear&&blastHp-p.hp===40&&!items.includes(blastBomb),{damage:blastHp-p.hp,clear:blastClear,distance:dist(p,blastBomb)})
 for(const kind of ['xp','heal','speed','sword','banana','spike','bomb']){
  fixture()
  place(p,1660,1622);place(b,1704,1580);tiles[20*W+21]=6
  p.hp=53;p.profile.kills=13;wild.pickup(p,{id:'giant-mushroom'});wild.use(p,0);enableMagnet(p)
  const origin={x:b.x,y:b.y}
  if(kind==='xp')loot.push({...origin,t:0,v:20})
  if(kind==='heal'||kind==='speed'||kind==='spike'||kind==='bomb')items=[{...origin,kind:({heal:0,speed:1,spike:2,bomb:3})[kind]}]
  if(kind==='sword'){b.held='sword';wild.clear(b)}
  if(kind==='banana'){b.held='banana-peel';wild.use(b,0)}
  place(b,2600,1900)
  for(let i=0;i<45;i++){time+=1/60;if(kind==='xp')forage(1/60);else if(items.length)updateItems(1/60);else wild.tick(1/60)}
  check(kind+' giant contact through wall blocked',p.hp===53&&p.profile.xp===0&&!p.held&&!p.speedUntil&&p.act===1&&(!items.length||!items[0].air),{legal:safe(p)&&safe(origin),clear:clearPath(p,origin)})
 }
 for(const kind of ['xp','fruit','sword','heal','speed']){
  fixture()
  const z=preparation(kind)
  Object.assign(z.m,{x:1650,y:1640});place(p,1640,1640);tiles[20*W+21]=6
  if(kind==='fruit')place(wild.targets().find(o=>o.id==='fruit-tree'),1570,1640)
  place(b,2300,1800);z.step()
  check(kind+' legitimate same tile next to wall',z.acquired(p),{playerSafe:safe(p),itemSafe:safe(z.m),sameCell:cell(p)===cell(z.m)})
 }
 for(const [x,y,expected] of [[-20,25,0],[-23,25,0],[-28,27,0],[-28,-27,0],[26,0,13],[80,0,13],[80,35,0]]){
  for(const hz of [30,60,120]){
   fixture();place(b,p.x+x,p.y+y);p.held='sword'
   wild.use(p,0);tick(hz*.75,1/hz)
   check('sword static segment '+x+','+y+' @'+hz+'Hz',maxHp(b)-b.hp===expected,{damage:maxHp(b)-b.hp})
  }
 }
 for(const hz of [30,60,120]){
  for(const y of [40,52,53,58]){
   fixture();place(b,1600,1600);place(p,1700,1600+y)
   b.held='sword';keys.KeyW=true;wild.use(b,0)
   for(let i=0;i<hz*.5;i++)stepMatch(1/hz)
   check('sword moving '+y+' @'+hz+'Hz',maxHp(p)-p.hp===(y===40?13:0),{damage:maxHp(p)-p.hp})
  }
 }
 for(const bank of [0,145,150]){
  fixture();p.profile.level=15;p.profile.reserveXp=bank
  const checks=[]
  for(const v of [1,5,10,20]){
   const m={x:p.x,y:p.y,v,t:0};loot.push(m);time+=1/60;forage(1/60);checks.push(!loot.includes(m))
  }
  check('Lv15 bank '+bank+' preserved',checks.join(',')===(bank===0?'false,false,true,true':bank===145?'false,false,true,false':'false,false,false,false'))
 }
 return {ok:results.filter(r=>r.pass).length,n:count,fail:results.filter(r=>!r.pass),results}
}
