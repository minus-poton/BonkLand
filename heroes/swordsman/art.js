const swordArt=(()=>{
 const images=heroSpriteRegistry.swordsman.actions
 const counts={dash:16,one:21,two:13,three:34,q:25,throw:19,rush:21,hit:13,launch:31}
 const combatScale=.78,combatFoot=142,idleFoot=134
 for(const key in counts){
  images[key]=loadSprite('heroes/swordsman/'+key+'.webp?palette=3')
  customSpriteImages.push(images[key])
 }
 const buffers=new Map()
 function warm(){
  for(const key of ['slash-1','slash-2','slash-3','contact-1','contact-2','contact-3','wave','q-dash','q-cut','e-throw','e-mark','e-rush','e-catch','e-return','e-stab','q-ready']){
   if(!buffers.has(key))buffers.set(key,fetch('heroes/swordsman/'+key+'.wav').then(r=>r.arrayBuffer()).then(x=>sfxCtx.decodeAudioData(x)).catch(()=>null))
  }
 }
 function sound(q,key){
  if(!sfxReady()||q!==p&&(!inView(q,90)||!visible(q,p)))return
  warm()
  const at=time
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||Math.abs(time-at)>.15)return
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
   src.buffer=buf
   gain.gain.value=(q===p?.56:.15)*(key.startsWith('contact')?.54:1)
   src.connect(gain).connect(sfxMaster)
   src.start()
  })
 }
 function idle(c,i,x,y,size,walk,phase){
  const a=images[+walk]
  if(a.naturalWidth)c.drawImage(a,Math.floor(phase*12)%12*192,(i+6)%8*192,192,192,x-size/2,y-idleFoot/192*size,size,size)
 }
 function portrait(c,i,x,y,size){idle(c,i,x,y,size*1.55,false,performance.now()/1550)}
 function segment(t,start,end,first,next){
  return first+(next-first)*clamp((t-start)/Math.max(.001,end-start),0,1)
 }
 function frame(q,k,n,m){
  const t=q.t
  if(k==='hit'||k==='launch')return Math.round((n-1)*t/Math.max(.001,k==='hit'?Math.min(q.dur,.29):q.dur))
  if(k==='q'){
   const start=10/60,end=25/60
   return t<start?segment(t,0,start,0,5):t<end?segment(t,start,end,5,18):segment(t,end,q.dur,18,n)
  }
  if(k==='throw'){
   return t<m.impact?segment(t,0,m.impact,0,9):segment(t,m.impact,q.dur,9,n)
  }
  if(k==='rush'){
   const start=5/60,end=19/60
   const base=t<start?segment(t,0,start,0,4):t<end?segment(t,start,end,4,9):segment(t,end,q.dur,9,n)
   return q.hit?Math.max(9,base):Math.min(8,base)
  }
  return n*t/Math.max(.001,q.dur)
 }
 function draw(c,q,i,lift,pick){
  const m=q.activeMove,k=q.act===7?'launch':q.act===6?'hit':m?.blade||(q.act===5?'dash':['one','two','three'][q.act-2])
  c.save();c.translate(q.x,q.y-lift)
  if(q.hitFlash>time&&!pick)c.filter='brightness(1.7)'
  if(!k||!images[k]?.naturalWidth){
   if(q.act>=6)c.rotate(.25*Math.cos(q.a))
   idle(c,i,0,0,192*combatScale,q.moving,q.moving?q.stride:time*.62)
  }else{
   const n=counts[k],a=images[k],row=(10-i)%8
   const f=clamp(Math.floor(frame(q,k,n,m)),0,n-1)
   const cell=j=>c.drawImage(a,j*208,row*208,208,208,-104*combatScale,-combatFoot*combatScale,208*combatScale,208*combatScale)
   if(a.naturalWidth){
    if(!pick&&!vfxReducedMotion&&(k==='dash'||k==='q'||k==='rush')){
     const u=clamp((q.t-(k==='q'?10/60:k==='rush'?5/60:0))/(k==='dash'?q.dur:k==='q'?.25:14/60),0,1)
     for(let j=3;j>0&&u>0&&u<1;j--){
      c.save();c.globalAlpha*=Math.sin(Math.PI*u)*(.55-.12*j)
      const d=Math.min(q.dashDistance||0,29*j)
      c.translate(-Math.cos(q.a)*d,-Math.sin(q.a)*d)
      cell(Math.max(0,f-j));c.restore()
     }
    }
    cell(f)
   }
  }
  c.restore()
 }
 function path(c,color,d){c.fillStyle=color;c.fill(d)}
 const steel=new Path2D('M-23 -3L18 -3L29 0L18 3L-23 3Z')
 const outer=new Path2D('M-24 -42Q27 0 -24 42Q-3 0 -24 -42')
 const inner=new Path2D('M-21 -39Q23 0 -21 39Q7 0 -21 -39')
 const ray=new Path2D('M0 -47L4 -5L36 0L4 5L0 47L-4 5L-36 0L-4 -5Z')
 function projectile(c,a){
  c.save();c.translate(a.x,a.y-(a.visualY??30));c.rotate(a.angle)
  const travel=a.move.projectileRange-a.remaining
  if(a.move.blade==='wave'){
   c.scale(1,(a.move.hitboxHalfWidth||22)/44)
   c.strokeStyle='#074444';c.lineWidth=4;c.stroke(outer)
   path(c,'#19e6b6',outer);path(c,'#ffffda',inner)
   for(let j=0;j<11;j++){
    const u=(travel/81+j*.37)%1
    c.fillStyle=j%3?'#7effdb':'#ffe799'
    c.fillRect(-14-46*u,Math.sin(31*j)*32,11*(1-u),2)
   }
  }else{
   c.fillStyle='#ffcc5d';c.fillRect(-22,-8,-Math.min(56,travel),1.6);c.fillRect(-22,6,-Math.min(43,travel),1.6)
   c.fillRect(-37,-2,16,4);c.fillRect(-24,-8,4,16)
   c.strokeStyle='#492422';c.lineWidth=3;c.stroke(steel);path(c,'#fffde4',steel)
  }
  c.restore()
 }
 function effects(c,q,lift){
  c.save();c.translate(q.x,q.y-lift)
  if(swordTarget(p)===q){
   const u=(p.swordMark.until-time)/1.5
   c.save();c.translate(0,-124);c.scale(.72+.4*u,.72+.4*u)
   c.fillStyle='#472136';c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill()
   c.beginPath();c.arc(0,0,14,-Math.PI/2,Math.PI*(2*u-.5));c.strokeStyle='#ffce51';c.lineWidth=3;c.stroke()
   c.fillStyle='#fff5ba';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('E',0,5);c.restore()
  }
  const f=q.swordFlash
  if(f&&time-f.at<.2&&!vfxReducedMotion){
   const s=(1-(time-f.at)*5)**2
   c.translate(0,-32);c.rotate(f.angle-.48);c.scale(s,s)
   path(c,f.gold?'#ffb43b':'#3dfede',ray);c.scale(.72,.72);path(c,'#fffcef',ray)
  }
  c.restore()
 }
 return {draw,portrait,projectile,effects,sound,warm}
})()
