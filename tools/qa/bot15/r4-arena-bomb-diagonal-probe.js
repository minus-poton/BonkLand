()=>{
 cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const res=[];let seed=88;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const hz of [30,60,120])for(const wall of [0,1,2,3,4])for(const deg of [0,15,32,45,67,-31,135,180])for(const redirected of [true,false]){
  time=35;tiles.fill(0);left=topRow=0;bot=false;refill=itemRefill=Infinity;loot.length=0;bursts=[]
  for(const q of units)Object.assign(q,unit(6500,makeProfile(heroClasses.frontliner)),{y:4000,hp:0,inv:0,dead:Infinity,shield:0})
  Object.assign(p,{x:1640,y:1640,a:0,hp:maxHp(p)});let m={x:p.x,y:p.y,kind:3};items=[m];wild.reset()
  p.a=deg*Math.PI/180
  if(wall===1)for(let y=16;y<=24;y++)tiles[y*W+21]=6
  if(wall===2){tiles[20*W+21]=6;tiles[21*W+21]=6;tiles[21*W+20]=6}
  if(wall===3){left=20;topRow=20}
  if(wall===4){tiles[19*W+21]=6;tiles[18*W+20]=6}
  updateItems(1/hz);if(redirected)strikeBomb(p,90,Math.PI,p.a)
  camX=1200;camY=1300
  let marker=null,ellipse=g.ellipse
  try{g.ellipse=function(x,y,rx,ry,...rest){if(g.strokeStyle==='#ff6b3d'&&rx===36&&ry===22)marker={x,y};return ellipse.call(this,x,y,rx,ry,...rest)};drawItems()}finally{g.ellipse=ellipse}
  for(let j=0;j<hz*1.1&&items.includes(m);j++){time+=1/hz;updateItems(1/hz)}
  const actual=bursts.at(-1);res.push({hz,wall,deg,redirected,marker,actual:actual&&{x:actual.x,y:actual.y},error:actual&&marker&&dist(actual,marker)})
 }
 return res
}
