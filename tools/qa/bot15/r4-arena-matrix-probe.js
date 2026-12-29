()=>{
 cancelAnimationFrame(matchFrame); if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=0x539ccc2a; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let n=0,fail=[],groups={};const ck=(group,label,v,extra)=>{n++;groups[group]=(groups[group]||0)+1;if(!v)fail.push({group,label,extra})}
 const fix=()=>{
  time=30;left=topRow=0;tiles.fill(0);bot=false;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0
  for(const q of units)Object.assign(q,unit(7000,makeProfile(heroClasses.frontliner)),{y:5000,hp:0,inv:0,dead:Infinity,disguise:false,shield:0,large:0,held:null,magnet:0})
  wild.reset();for(const o of wild.targets())Object.assign(o,{x:7100,y:4200,ready:900,until:900})
  Object.assign(p,{x:2440,y:2440,hp:maxHp(p)})
 }
 const tick=(d)=>{time+=d;wild.tick(d)}
 for(const hz of [30,60,120])for(const mode of ['plain','giant','shield']){
  for(const [deg,cx,cy,vx,vy,rows,expect] of [[180,1660,1640,1780,1640,[[21,20]],false],[90,1640,1656,1705,1580,[[21,20]],false],[90,1640,1610,1698,1581,[[21,20]],false],[90,1620,1610,1676,1570,[],true],[0,1640,1640,1800,1640,[[21,20]],false]]){
   fix();const o=wild.targets().find(o=>o.id==='wild-boar');Object.assign(o,{x:cx,y:cy,a:deg*Math.PI/180,state:'charge',ready:50,until:time+.8,t:time,travel:0,seen:new Set()})
   Object.assign(p,{x:vx,y:vy,lastCombat:time})
   for(const [x,y] of rows)tiles[y*W+x]=6;
   if(mode==='giant'){wild.pickup(p,{id:'giant-mushroom'});wild.use(p,0)}
   if(mode==='shield'){p.held='shield';wild.use(p,o.a+Math.PI);mouse.x=p.x-100*Math.cos(o.a)-camX;mouse.y=p.y-100*Math.sin(o.a)-camY}
   const hp=p.hp,geometry=arenaBossTouches('wild-boar',o.x,o.y,o.a,p.x,p.y,29*bodyScale(p),700/hz),los=splashPath(o,p)
   tick(1/hz);const hit=hp>p.hp
   ck('corner/hull','contact '+[hz,mode,deg,cx,cy],hit===(expect&&mode!=='shield'&&geometry),{hit,los,geometry,state:o.state,damage:hp-p.hp})
   if(deg===0)ck('obstacle','wall stuns before hit',o.state==='stun'&&o.x===cx&&!hit)
  }
 }
 for(const g of [false,true])for(const v of [1,5,10,20])for(const bank of [0,137,149,150]){
  fix();p.profile.level=15;p.profile.reserveXp=bank;p.profile.skills=['forager'];p.profile.foragerQuarters=2
  if(g)wild.pickup(p,{id:'magnet'});const m={x:p.x+(g?95:0),y:p.y,t:0,v};loot.push(m)
  for(let j=0;j<40;j++){time+=1/60;forage(1/60)}
  const eligible=(v===10||v===20)&&bank<150
  ck('reserve','level15 pickup '+[v,bank,g],loot.includes(m)===!eligible&&p.profile.reserveXp===Math.min(150,bank+(eligible?v+Math.floor((v+2)/4):0))&&p.profile.foragerQuarters===(eligible?(v+2)%4:2),{v,bank,eligible,after:p.profile.reserveXp,quarters:p.profile.foragerQuarters})
 }
 for(const hz of [30,60,120]){
  fix();p.profile.skills=['forager'];const before=totalXp(p.profile)
  for(let i=0;i<44;i++){loot.push({x:p.x,y:p.y,t:0,v:[1,5,10,20][i%4]});time+=1/hz;forage(1/hz)}
  ck('forager','no rounding drift '+hz,totalXp(p.profile)-before===990,{got:totalXp(p.profile)-before})
  fix();const o=wild.targets().find(o=>o.id==='mushroom-king');Object.assign(o,{x:p.x+95,y:p.y,hp:12});let prev=0
  for(let i=1;i<=12;i++){p.contacts=new Set();wild.melee(p,70,Math.PI,0);wild.melee(p,70,Math.PI,0);const drop=loot.length-prev;ck('king','bars and milestones '+[hz,i],o.hp===12-i&&(i===12?drop>=12&&drop<=18:i%3===0?drop>=3&&drop<=5:drop===0)&&loot.every(safe),{hp:o.hp,drop});prev=loot.length;tick(1/hz)}
 }
 const stats={entries:0,revives:0,walls:0,shrunk:0}
 for(let i=0;i<96;i++){
  resetGame();stats.entries+=units.length
  const c=wild.targets().reduce((m,o)=>(m[o.id]=(m[o.id]||0)+1,m),{})
  ck('layout','initial bosses '+i,c['mushroom-king']===4&&c['wild-boar']===5&&c['fruit-tree']===9,c)
  for(const t of [121,223,299,301]){
   time=t;shrink();wild.tick(1/60)
   const legal=units.every(safe)&&loot.every(safe)&&wild.targets().every(safe)
   ck('zone','legal after shrink '+[i,t],legal)
   const v=units[1+(i%15)];v.held='banana-peel';wild.clear(v);v.hp=0;revive(v);stats.revives++
   const hazard=items.some(m=>!m.air&&m.kind>=2&&cell(m)===cell(v))
   ck('revive','not unsafe '+[i,t],safe(v)&&v.hp===maxHp(v)&&!hazard&&v.inv===1.2)
   if(t>=240)ck('zone','boars expire '+[i,t],!wild.targets().some(o=>o.id==='wild-boar'))
  }
 }
 return {n,pass:n-fail.length,fail,groups,stats}
}
