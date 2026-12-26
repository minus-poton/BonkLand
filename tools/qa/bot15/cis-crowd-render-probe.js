async()=>{
 const results=[];
 for(const quality of [0,2]){
 let seed=928744; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 sfxMuted=true;setEffects(quality);resetGame();setEffects(quality);matchMode='ffa';time=302;shrink();bot=false;resetVfx();
 const cx=W*T/2,cy=H*T/2;tiles.fill(0);floorLeft=-1; particleSerial=0;
 const boar=wild.targets().find(o=>o.id==='wild-boar');
 Object.assign(boar,{x:cx+120,y:cy+50,flash:310,state:'stun',a:0,t:time-.3,until:310});
 const kinds=[heroClasses.marksman,heroClasses.assassin,heroClasses.frontliner,druidHero.forms.wolf,druidHero.forms.bear,druidHero];
 units.forEach((q,i)=>{q.profile=makeProfile(kinds[i%6]);Object.assign(q,{x:cx+(i%4-1.5)*91,y:cy+((i>>2)-1.5)*75,hp:maxHp(q),a:i*.7,inv:0,stride:.6,moving:true,walkBlend:1,act:1});});
 seed=961233;for(const [i,q] of units.entries()){
   q.animSeed=i*.35;q.act=2+i%3;vfxSlash(q,basicKit(q)[i%3]);q.act=1
 }
 for(let k=0;k<320;k++)spawnParticle({x:cx+(k%25-12)*19,y:cy+(k%19-9)*17,vx:1,life:.55,color:k%2?'#fe7':'#6df',size:4,shape:k%3?'spark':'circle'})
 for(let k=0;k<12;k++)spawnRing({x:cx+(k%4-1.5)*72,y:cy+((k>>2)-1)*75,r1:40,life:.5})
 for(const sl of vfxSlashes)sl.age=.25*sl.life
 for(const r of vfxRings)r.age=.25*r.life
 for(const pt of vfxParticles)pt.age=.25*pt.life
 let times=[],sub=[],pts=0;let t0,prev;const reads={},fn=CanvasRenderingContext2D.prototype.getImageData;
 CanvasRenderingContext2D.prototype.getImageData=function(x,y,w,h){let k=w+'x'+h;reads[k]=(reads[k]||0)+1;return fn.apply(this,arguments)};
 for(let n=0;n<104;n++){
  await new Promise(requestAnimationFrame);const before=performance.now();time=302+n/60;
  p.x=cx+n*2;units.forEach((q,i)=>{q.stride=(n/18+i*.1)%1;q.a=i*.7+.3*Math.sin(n/18)})
  resetCanvasFrame();world();drawArrows();drawAirVfx();wild.overlay();g.restore();drawVignette();drawReticle();
  const after=performance.now();if(n>=24){times.push(before-prev);sub.push(after-before);pts=Math.max(pts,vfxParticles.length)}prev=before;
 }
 CanvasRenderingContext2D.prototype.getImageData=fn;
 const ms=a=>{let s=a.slice().sort((a,b)=>a-b);return {p50:+s[39].toFixed(2),p95:+s[75].toFixed(2),max:+s[79].toFixed(2)}}
 results.push({mode:quality,units:units.length,boar:boar.id,particlePeak:pts,frameMs:ms(times),drawMs:ms(sub),fps:+(80000/times.reduce((a,b)=>a+b,0)).toFixed(2),reads,sc:[vfxParticles.length,vfxRings.length,vfxSlashes.length],slots:framePool.length})
 }
 return results
}
