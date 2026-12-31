function drawBossFX(c,type,x,y,t,angle=0,scale=1){
 if(t<0)return
 c.save()
 c.translate(x,y)
 c.rotate(angle)
 c.scale(scale,scale)
 const {sin,cos,PI}=Math,base=c.globalAlpha
 function oval(x,y,w,h,col,alpha=1){
  c.globalAlpha=base*alpha
  c.fillStyle=col
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,PI*2)
  c.fill()
 }
 function shape(path,col,alpha=1){
  c.globalAlpha=base*alpha
  c.fillStyle=col
  c.fill(new Path2D(path))
 }
 function puff(x,y,r,a){
  oval(x,y,r*1.38,r*.78,'#99502c',a*.58)
  oval(x,y-r*.26,r*1.28,r*.76,'#e1a45b',a)
  oval(x-r*.32,y-r*.68,r*.79,r*.64,'#ffdb94',a)
  oval(x-r*.51,y-r*.97,r*.43,r*.27,'#fff1bf',a)
 }
 if(type==='charge'||type==='windup'){
  const run=type==='charge'
  for(let i=0;i<20;i++){
   const u=(t*(run?3.6:2.8)+i*.317)%1
   if(u>t*(run?3.6:2.8))continue
   const dx=(run?-48:22)-u*(run?267:107),dy=sin(i*38)*(8+u*24)-u*21
   const r=(run?27:15)*sin(u*PI)
   puff(dx,dy,r,.88*(1-u))
   c.save();c.translate(dx,dy-(18+i%5*9)*sin(u*PI));c.rotate(u*10+i)
   shape('M-6 1L-2 -4 5 -2 3 4Z',i%4?'#804322':'#608930',1-u)
   shape('M-5 0L-2 -4 4 -2Z',i%4?'#e4a252':'#cced5a',1-u)
   c.restore()
  }
  if(run){
   c.translate(-42*sin(angle),42*(1-cos(angle)))
   const span=1-.38*Math.abs(sin(angle))
   c.translate(0,-42)
   c.scale(span,1)
   c.translate(0,42)
   for(let i=0;i<11;i++){
    const u=(t*4+i*.377)%1
    c.save();c.translate(33-213*u,-51+sin(i*42)*61)
    shape('M0 0 L-108 1 L-11 -4Z',i%3?'#ffbb4c':'#fffadf',sin(u*PI)*.83)
    c.restore()
   }
   for(let s of [-1,1]){
    c.save();c.translate(0,-42);c.scale(1,s)
    c.translate(4*sin(t*35),0)
    shape('M123 0 Q113 -77 -91 -92 Q48 -67 85 -26 L77 -42 Q108 -24 123 0','#ed7024',.86)
    shape('M123 0 Q108 -67 -52 -86 Q98 -56 123 0','#fff5ba')
    shape('M99 -53 Q52 -91 -180 -92 Q10 -100 99 -53','#fffadf',.87)
    c.restore()
   }
  }
 }else if(type==='defeat'){
  const u=Math.min(1,t/.48),k=1-(1-u)**3
  for(let i=0;i<14;i++){
   const a=i*2.4,r=65+i%4*19
   puff(k*r*cos(a),k*r*sin(a)*.54-32*u,23*(1-u),1-u)
   c.save();c.translate(k*r*cos(a),k*r*sin(a)-88*sin(u*PI));c.scale(1-u,1-u)
   shape('M0 -14L3 -3 10 0 3 3 0 14 -3 3 -10 0 -3 -3Z','#fff6a7')
   c.restore()
  }
 }else if(type==='wall'||type==='ram'){
  const wall=type==='wall',u=Math.min(1,t/(wall?.48:.28)),k=1-(1-u)**3
  c.translate(0,-25)
  for(let i=0;i<16;i++){
   const a=wall?1.55+i*.21:i*2.4,r=k*(76+i%5*19)
   c.save();c.translate(r*cos(a),r*sin(a)+u*u*63);c.rotate(a);c.scale(1-u,1-u)
   if(wall&&i%2){
    c.rotate(u*9)
    shape('M-10 -4L4 -11 11 1 4 10 -9 6Z','#563d40')
    shape('M-8 -4L4 -8 8 0 -4 3Z','#c8b3a4')
   }else shape('M-44 0L0 -4 14 0 0 4Z',i%3?'#fff8b5':'#ff8928')
   c.restore()
  }
  if(u<.52){
   c.scale(1-u*1.9,1-u*1.9)
   for(let i=0;i<9;i++){
    c.rotate(2*PI/9)
    c.save();c.scale(1,i%2?.66:1)
    shape('M-32 0L0 -134 30 0Z','#ef5820')
    shape('M-24 0L0 -108 24 0Z','#ffcc41')
    shape('M-17 0L0 -82 17 0Z','#fffde3')
    c.restore()
   }
  }
 }else{
  const wall=type==='wall',cap=type==='mushroom',u=Math.min(1,t/(wall?.48:.28))
  c.scale(cap?.61:1,cap?.61:1)
  if(u<.5){
   const r=15+127*u
   oval(0,0,r,r,'#fff9cf',1-2*u)
   for(let i=0;i<12;i++){
    c.rotate(PI/6)
    const d=(i%2?94:54)*(1-u)
    shape('M-14 0 L0 -'+d+' L14 0Z','#ffab28',1-2*u)
    shape('M-8 0 L0 -'+d*.8+' L8 0Z','#fffde2',1-2*u)
   }
  }
  for(let i=0;i<17;i++){
   const a=wall?1.63+i*.184:i*2.4,d=(26+u*(100+60*sin(i*13)))
   c.save()
   c.translate(d*cos(a),d*sin(a)+u*u*65);c.rotate(a+u*i*.1)
   c.scale(1-u,1-u)
   shape(wall&&i%2?'M-9 -6 L5 -9 12 1 2 9 -7 4Z':'M-24 0 L1 -4 10 0 1 4Z',wall&&i%2?'#aeb5bf':i%2?'#ffb42c':'#fff6b1')
   c.restore()
  }
 }
 c.restore()
}
