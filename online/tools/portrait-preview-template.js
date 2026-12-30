// Production-only portrait presentation. Read authored frontal idle frames, never gameplay state.
const onlinePortraits=(()=>{
 const defs={
  frontliner:{cell:160,count:24,fps:24,legacy:true},
  assassin:{cell:418,count:1,base:true},marksman:{cell:418,count:1,base:true},
  druid:{cell:128,count:8,fps:6},'poker-man':{cell:83,height:86,count:24,fps:12},
  jackpot:{cell:128,count:24,fps:12},pirate:{cell:128,count:24,fps:12},
  lancer:{cell:128,count:8,fps:5},swordsman:{cell:192,count:12,fps:8},
  ninja:{cell:160,count:1},windwalker:{cell:128,count:1}
 };
 const atlas=new Image(), atlasOrder=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
 atlas.decoding='async';atlas.src='online/client/portrait-atlas.png?v=druid-poker-1';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), cache=new Map(), statics=new WeakMap();
 const scratch=document.createElement('canvas'), scan=scratch.getContext('2d',{willReadFrequently:true});
 let stage=null,timer=0,resizeFrame=0,stageObserver=null;
 function sourceImage(id){if(id==='poker-man')return pokerManArt.idleSource();const d=defs[id],e=heroSpriteRegistry[id];return !d?null:d.legacy?pics[1]:d.base?e?.base:e?.actions[0]}
 function requestHero(id){const image=sourceImage(id);return !image?Promise.resolve():defs[id].legacy?image.decode():requestSprite(image)}
 const atlasReady=atlas.decode().catch(()=>Promise.allSettled(atlasOrder.map(requestHero)));
 function source(id){
  const d=defs[id],image=sourceImage(id);if(!d||!image?.naturalWidth||image.naturalWidth<d.cell*d.count||image.naturalHeight<(d.height??d.cell))return null;
  return {...d,image};
 }
 function paintAtlas(canvas,id,fitNow=false){
  if(!atlas.naturalWidth)return false;
  const index=atlasOrder.indexOf(id);if(index<0)return false;
  if(fitNow)fit(canvas);
  const ctx=canvas.getContext('2d'),n=canvas.width;
  ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,n,n);
  ctx.drawImage(atlas,(index%4)*128,Math.floor(index/4)*128,128,128,0,0,n,n);
  return true;
 }
 function layout(id){
  const s=source(id);if(!s)return null;
  const old=cache.get(id);if(old?.image===s.image)return old;
  // One readback of the frontal idle strip only, once per loaded hero. Alpha threshold matches hit-art readability.
  // Union across actual idle frames keeps the scale and feet stable; tiny transparent sheet specks do not size the portrait.
  const w=s.cell*s.count,h=s.height??s.cell;scratch.width=w;scratch.height=h;
  scan.imageSmoothingEnabled=false;scan.clearRect(0,0,w,h);scan.drawImage(s.image,0,0,w,h,0,0,w,h);
  const pixels=scan.getImageData(0,0,w,h).data;let x0=s.cell,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>=24){
   const cellX=x%s.cell;x0=Math.min(x0,cellX);x1=Math.max(x1,cellX);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  scratch.width=scratch.height=1;
  if(x1<x0||y1<y0)return null;
  // Preserve anti-aliased edge pixels while ignoring transparent gutter.
  const pad=2,l=Math.max(0,x0-pad),top=Math.max(0,y0-pad),right=Math.min(s.cell,x1+1+pad),bottom=Math.min(h,y1+1+pad);
  const v={...s,x:l,y:top,w:right-l,h:bottom-top};cache.set(id,v);return v;
 }
 function fit(canvas){
  // Draw directly at displayed physical pixel size, instead of scaling 80px previews down a second time in room UI.
  const css=canvas.getBoundingClientRect().width;
  const n=css>0?Math.max(1,Math.round(css*Math.min(2,devicePixelRatio||1))):canvas.width;
  if(n&&canvas.width!==n)canvas.width=canvas.height=n;
 }
 function paint(canvas,id,elapsed=0,animated=false,fitNow=false){
  if(fitNow)fit(canvas);
  const ctx=canvas.getContext('2d'),n=canvas.width,v=layout(id);
  ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,n,n);
  if(!v)return paintAtlas(canvas,id,false);
  const motion=animated&&!reduced.matches;
  const frame=motion&&v.count>1?Math.floor(elapsed*v.fps)%v.count:0;
  const k=Math.min(n*.82/v.w,n*.82/v.h),w=Math.max(1,Math.round(v.w*k)),h=Math.max(1,Math.round(v.h*k));
  // Same visible-art scale/anchor for the selected image, thumbnail and room avatar.
  ctx.save();ctx.translate(Math.round(n*.5),Math.round(n*.91));
  if(motion&&v.count===1){
   // Reuse the original lobby's breathing for genuine single-frame idle art, not invented sprite frames.
   const bp=elapsed*2.8;
   ctx.rotate(Math.sin(bp*.5)*.022);ctx.scale(1-Math.sin(bp)*.03,1+Math.sin(bp)*.04);
  }
  ctx.drawImage(v.image,frame*v.cell+v.x,v.y,v.w,v.h,-Math.round(w/2),-h,w,h);
  ctx.restore();return true;
 }
 function isVisible(){return stage&&stage.canvas.isConnected&&!document.hidden&&!stage.canvas.closest('[hidden]')}
 function stop(){clearTimeout(timer);timer=0}
 function tick(){
  timer=0;if(!isVisible()||reduced.matches)return;
  const elapsed=(performance.now()-stage.since)/1000,v=layout(stage.id);
  if(v){const key=v.count>1?Math.floor(elapsed*v.fps):Math.floor(elapsed*15);if(key!==stage.last){stage.last=key;paint(stage.canvas,stage.id,elapsed,true)}}
  timer=setTimeout(tick,64);
 }
 function sync(){
  stop();if(!isVisible())return;
  const elapsed=(performance.now()-stage.since)/1000;stage.last=-1;paint(stage.canvas,stage.id,elapsed,!reduced.matches,true);
  if(!reduced.matches)timer=setTimeout(tick,64);
 }
 function select(canvas,id){
  if(!stage||stage.canvas!==canvas||stage.id!==id){stage={canvas,id,since:performance.now(),last:-1};if(stageObserver)stageObserver.disconnect();if(typeof ResizeObserver==='function'){stageObserver=new ResizeObserver(sync);stageObserver.observe(canvas)}}
  sync();Promise.allSettled([atlasReady,requestHero(id)]).then(()=>{if(stage?.canvas===canvas&&stage.id===id)sync()});
 }
 function drawStatic(canvas,id){
  statics.set(canvas,id);if(!paintAtlas(canvas,id,true))paint(canvas,id,0,false,true);
  // Icons are commonly created before insertion. Render once after layout, not on every animation frame.
  requestAnimationFrame(()=>{if(canvas.isConnected&&!paintAtlas(canvas,id,true))paint(canvas,id,0,false,true)});
 }
 function resize(){
  if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;sync();for(const c of document.querySelectorAll('#olHeroes canvas,#onlineSeats canvas')){const id=statics.get(c);if(id&&!paintAtlas(c,id,true))paint(c,id,0,false,true)}});
 }
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener?.('change',sync);
 window.addEventListener('resize',resize);
 const visibility=new MutationObserver(sync);
 for(const id of ['onlineLobby','onlineProfile']){const e=document.getElementById(id);if(e)visibility.observe(e,{attributes:true,attributeFilter:['hidden']})}
 return {select,drawStatic,readyStatic:()=>atlasReady};
})()
