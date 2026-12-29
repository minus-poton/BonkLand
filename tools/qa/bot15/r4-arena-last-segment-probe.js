()=>{
 cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=211;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let rows=[]
 for (const hz of [30,60,120])for(const mirror of [false,true])for(const above of [false,true]){
  time=30;left=topRow=0;tiles.fill(0);bot=false;loot.length=items.length=0
  for(const q of units)Object.assign(q,unit(7000,makeProfile(heroClasses.frontliner)),{y:5000,hp:0,inv:0,dead:Infinity,disguise:false,shield:0,large:0,held:null,magnet:0})
  wild.reset();for(const o of wild.targets())Object.assign(o,{x:7000,y:4400,ready:999,until:999})
  const o=wild.targets().find(o=>o.id==='wild-boar'),mx=x=>mirror?3920-x:x
  Object.assign(o,{x:mx(1631),y:1640,state:'charge',a:mirror?Math.PI:0,t:time,until:time+.8,travel:0,seen:new Set()})
  tiles[20*W+24]=6;Object.assign(p,{x:mx(1893.6),y:above?1578:1702,hp:maxHp(p),lastCombat:time})
  const hp=p.hp,from={x:o.x,y:o.y};for(let j=0;j<hz;j++){time+=1/hz;wild.tick(1/hz);if(o.state==='stun')break}
  rows.push({hz,mirror,above,travel:dist(o,from),damage:hp-p.hp,clear:splashPath(o,p),stun:o.state==='stun',pSafe:safe(p)})
 }
 return rows
}
