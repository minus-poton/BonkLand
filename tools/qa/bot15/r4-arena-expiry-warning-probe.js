()=>{
 cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let seed=5113;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let results=[];const check=(name,pass,extra={})=>results.push({name,pass,...extra})
 const reset=()=>{time=50;left=topRow=0;tiles.fill(0);bot=false;for(const q of units)Object.assign(q,unit(7000,makeProfile(heroClasses.frontliner)),{y:5000,hp:0,inv:0,disguise:false,shield:0,large:0,held:null,magnet:0});wild.reset();for(const o of wild.targets())Object.assign(o,{x:7000,y:4200,until:900,ready:900});Object.assign(p,{x:1640,y:1640,hp:maxHp(p)});camX=1040;camY=1240}
 for(const hz of [30,60,120])for(const phase of [.25,.5,.75,1]){
  reset();const dt=1/hz;p.held='shield';wild.use(p,0);const end=p.shield
  time=end-dt*phase-dt*.01;mouse.x=p.x+100-camX;mouse.y=p.y-camY;wild.tick(dt*.01)
  check('before '+[hz,phase],wild.block(p,0)&&p.shield===end)
  const t0=time;time+=dt*1.02;wild.tick(dt*1.02)
  check('crossing '+[hz,phase],t0<end&&time>=end&&p.shield===end&&!wild.block(p,0),{t0,time,end,stored:p.shield})
  time+=dt;wild.tick(dt)
  check('next '+[hz,phase],!p.shield&&!wild.block(p,0))
  p.held='shield';p.act=1;wild.use(p,0);wild.lowerShield(p);check('lower exact '+[hz,phase],!wild.block(p,0)&&!p.shield)
 }
 for(const hz of [30,60,120])for(const rho of [0,Math.PI/2,Math.PI,3*Math.PI/2])for(const wall of [false,true])for(const giant of [false,true]){
  reset();if(giant){wild.pickup(p,{id:'giant-mushroom'});wild.use(p,0)};Object.assign(p,{x:1200,y:1100})
  const o=wild.targets().find(o=>o.id==='wild-boar')
  Object.assign(o,{x:1640,y:1640,a:rho,state:'windup',until:time+.1,t:time,ready:900,seen:new Set()})
  if(wall){const x=20+Math.round(Math.cos(rho))*4,y=20+Math.round(Math.sin(rho))*4;tiles[y*W+x]=6}
  let rect=null;const fn=g.roundRect;
  try{g.roundRect=function(x,y,w,h,...args){const r=43.5+29*bodyScale(p);if(Math.abs(h-2*r)<.001)rect={w,h,r};return fn.call(this,x,y,w,h,...args)};wild.ground()}finally{g.roundRect=fn}
  if(!rect)throw Error('missing warning')
  const range=rect.w-rect.h-110,start={x:o.x,y:o.y}
  for(let j=0;j<hz*1.1;j++){time+=1/hz;wild.tick(1/hz);if(o.state==='stun'||(o.state==='idle'&&o.travel>0))break}
  const travelled=dist(o,start)
  check('warning and collision '+[hz,+rho.toFixed(2),wall,giant],Math.abs(range-(wall?167:560))<1e-5&&range>=travelled-1e-6&&range-travelled<=700/hz+1e-5&&(wall?o.state==='stun':o.state==='idle'),{range,travelled,state:o.state})
 }
 return {n:results.length,pass:results.filter(r=>r.pass).length,fail:results.filter(r=>!r.pass),results}
}
