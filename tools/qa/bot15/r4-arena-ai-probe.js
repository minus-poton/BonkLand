()=>{
 cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=3261;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const results=[]
 for(const state of ['windup','charge'])for(const id of ['shield',null])for(const wall of [false,true]){
  time=40;tiles.fill(0);left=topRow=0;bot=true;wild.reset()
  for(const o of wild.targets())Object.assign(o,{x:7000,y:4500,ready:999,until:999})
  const o=wild.targets().find(o=>o.id==='wild-boar')
  Object.assign(o,{x:1620,y:1640,a:0,state});const q=units[1]
  Object.assign(q,unit(1820,makeProfile(heroClasses.frontliner)),{y:1640,held:id,disguise:false,shield:0,large:0,magnet:0,inv:0})
  if(wall)for(let y=16;y<=24;y++)tiles[y*W+21]=6
  const used=wild.ai(q,{side:1,goal:null},null,1/60)
  results.push({state,id,wall,used,shieldActive:q.shield>time,yMoved:q.y-1640,held:q.held})
 }
 return results
}
