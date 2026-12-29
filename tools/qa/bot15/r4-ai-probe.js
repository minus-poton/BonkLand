({mode,seed})=>{
 const initial=Math.random
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 cancelAnimationFrame(matchFrame); resetGame(); keys={};bot=true
 const q=units[1],margin=v=>Math.min(v.x-left*T,(W-left)*T-v.x,v.y-topRow*T,(H-topRow)*T-v.y)
 const tick=n=>{for(let i=0;i<n;i++)stepMatch(1/60)}
 try{
  if(mode==='edge'||mode==='detour'){
   time=127;shrink(); const mid={x:W*T/2,y:H*T/2},startOrder=[...Array(tiles.length).keys()]
   const cut=seed%startOrder.length;startOrder.push(...startOrder.splice(0,cut)); const edgeSide=seed%4
   const side=v=>[v.x-left*T,(W-left)*T-v.x,v.y-topRow*T,(H-topRow)*T-v.y][edgeSide]
   let point=startOrder.map(center).find(v=>safe(v)&&side(v)===40&&margin(v)===40&&wild.targets().every(o=>dist(o,v)>440)&&!clearPath(v,mid)&&!botTrail(v,mid,null).length&&botEdges.some(([x,y])=>{const n={x:v.x+x*T,y:v.y+y*T};return safe(n)&&margin(n)>100}))
   if(mode==='detour'){
    tiles.fill(0)
    const k=10+seed%25,cx=[left,W-left-1,k,k][edgeSide],cy=[k,k,topRow,H-topRow-1][edgeSide]
    const [ix,iy]=[[1,0],[-1,0],[0,1],[0,-1]][edgeSide]
    point=center(cy*W+cx)
    tiles[(cy+iy)*W+cx+ix]=6
    if(!safe(point)||clearPath(point,mid)||botTrail(point,mid,null).length)throw Error('bad detour fixture')
   }
   if(!point)throw Error('no edge fixture')
   for(const a of units)if(a!==q)Object.assign(a,{hp:0,dead:Infinity})
   Object.assign(q,point,{act:1,held:'morph-charm'});wild.use(q,0);const before={x:q.x,y:q.y,margin:margin(q),legal:safe(q),hidden:q.disguise,left,topRow}
   tick(120)
   return {mode,edgeSide,from:before,to:{x:q.x,y:q.y,margin:margin(q),legal:safe(q),hidden:q.disguise,left,topRow},centerRouteBlocked:true,pass:margin(q)>=100&&safe(q)&&q.disguise&&before.left===left&&before.topRow===topRow}
  }
  if(mode==='occluded'||mode==='seen'){
   const x=30*T,y=20*T;time=25;tiles.fill(0);tiles[20*W+30]=6;loot.length=items.length=0
   for(const a of units.slice(2))Object.assign(a,{hp:0,dead:Infinity})
   const start={x:x-40,y:y+12}
   const points=[]
   for(let dx=24;dx<100;dx+=2)for(let dy=-90;dy<=-18;dy+=1){
    const a={x:x+dx,y:y+dy},b={x:x+dx,y:y+dy+5}
    if(safe(a)&&safe(b)&&dist(start,b)<140&&clearPath(start,a)&&!clearPath(start,b)){points.push([a,b]);break}
   }
   if(!points.length)throw Error('no occlusion witness')
   const [a,b]=points[seed%points.length]
   Object.assign(q,unit(0,makeProfile(heroClasses.frontliner)),start,{inv:0,next:Infinity})
   Object.assign(p,a,{hp:maxHp(p),act:1,inv:0})
   smartBot(q,p,0)
   const brain=botBrains.get(q),locked=brain.threat===p
   Object.assign(p,mode==='occluded'?b:a);action(p,2,.50,aim(p,q))
   brain.lookAt=time+.2;brain.nextReact=time;brain.dodgeAt=0;brain.flee=false;brain.side=-1;q.stamina=3;q.next=Infinity
   Math.random=()=>0
   smartBot(q,p,0)
   const checked=brain.tried.has(p.contacts),actualClearPath=clearPath(q,p),facesLast=Math.cos(q.a-aim(q,a))>1-1e-9
   return {mode,start,before:a,after:{x:p.x,y:p.y},actualClearPath,locked,checked,facesLast,dodged:q.act===5,pass:locked&&actualClearPath===(mode==='seen')&&checked===(mode==='seen')&&(mode==='seen'||facesLast)}
  }
  throw Error('unknown mode')
 }finally{Math.random=initial}
}
