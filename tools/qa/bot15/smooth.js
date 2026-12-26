async(mode="crowd")=>{
 let seed=10991
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 resetGame();if(mode==="crowd"){time=302;shrink();bot=true;matchWall=302;keys={}
 const cx=W*T/2,cy=H*T/2
 for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++)tiles[cell({x:cx+i*T,y:cy+j*T})]=0
 units.forEach((q,i)=>{
 Object.assign(q,{x:cx+(i%4-1.5)*72,y:cy+((i>>2)-1.5)*72,inv:0,dead:Infinity})
 gainXP(q,2100);q.hp=maxHp(q)
 })
 }else{time=10;matchWall=10;bot=true;keys={KeyD:true};Object.assign(p,{x:W*T/2,y:H*T/2});tiles.fill(0)}
 const parts=[[],[],[],[]];const frames=[],steps=[],draws=[],alive=[]
 let last=0
 for(let i=0;i<135;i++){
 await new Promise(requestAnimationFrame)
 let a=performance.now()
 if(i>=15)frames.push(a-last)
 last=a;stepMatch(1/60)
 let b=performance.now()
 updateVfx(1/60);refreshActiveHud();resetCanvasFrame();world();let w=performance.now();drawArrows();drawAirVfx();let v=performance.now();wild.overlay();g.restore();let z=performance.now();drawVignette();clock();drawReticle()
 if(i>=15){;[w-b,v-w,z-v,performance.now()-z].forEach((t,j)=>parts[j].push(t));steps.push(b-a);draws.push(performance.now()-b);alive.push(units.filter(q=>q.hp>0).length)}
 }
 function stats(x){x.sort((a,b)=>a-b);return [x[60],x[113],x[119]].map(v=>+v.toFixed(2))}
 return {mode,parts:parts.map(stats),fps:120000/frames.reduce((a,b)=>a+b),frames:stats(frames),logic:stats(steps),draw:stats(draws),alive:[Math.min(...alive),Math.max(...alive)]}
}
