()=>{
 cancelAnimationFrame(matchFrame); if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=1238; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const results=[]
 for(const hz of [30,60,120])for(const wall of [false,true])for(const flip of [false,true]){
  time=35;left=topRow=0;tiles.fill(0);bot=false;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0
  for(const q of units)Object.assign(q,unit(7000,makeProfile(heroClasses.frontliner)),{y:5000,hp:0,inv:0,dead:Infinity,disguise:false,shield:0,large:0,held:null,magnet:0})
  wild.reset();const o=wild.targets().find(o=>o.id==='wild-boar')
  for(const b of wild.targets())Object.assign(b,{x:7100,y:4200,ready:900,until:900})
  Object.assign(o,{x:flip?1780:1660,y:1640,a:flip?0:Math.PI,ready:0,until:999,state:'idle'})
  if(wall)for(let y=16;y<=24;y++)tiles[y*W+21]=6
  const bait=units[1]; Object.assign(bait,{x:o.x+(flip?105:-105),y:o.y,hp:maxHp(bait)})
  Object.assign(p,{x:flip?1660:1780,y:o.y,hp:maxHp(p),lastCombat:time})
  let startHp=p.hp;const los=splashPath(o,p),row=wall?[tiles[cell(o)],tiles[cell(p)]]:[],a={x:o.x,y:o.y}
  for(let i=0;i<Math.ceil(hz*.91);i++){time+=1/hz;wild.tick(1/hz)}
  results.push({hz,wall,flip,playerDamage:startHp-p.hp,act:p.act,baitDamage:maxHp(bait)-bait.hp,los,boarTravel:dist(o,a),state:o.state,bothFeetSafe:safe(o)&&safe(p)})
 }
 return results
}
