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
 if(type==='charge'||type==='windup'){
  const run=type==='charge'
  for(let i=0;i<20;i++){
   const u=(t*(run?2.5:1.8)+i*.317)%1
   const dx=(run?-42:45)-u*(run?220:97),dy=sin(i*38)*u*29-u*20
   const r=(run?24:11)*sin(u*PI)
   oval(dx,dy,r*1.45,r,'#cf905a',.64*(1-u))
   oval(dx-4,dy-r*.45,r,r*.69,'#ffe5a2',.77*(1-u))
   oval(dx+7,dy-u*36,4*(1-u),3*(1-u),'#683626')
  }
  if(run){
   for(let i=0;i<15;i++){
    const u=(t*3+i*.377)%1
    c.save()
    c.translate(69-246*u,-56+sin(i*42)*69)
    shape('M0 0 L-102 2 L-3 -3Z',i%3?'#ffcf6a':'#fffadf',sin(u*PI)*.87)
    c.restore()
   }
   c.translate(0,-48)
   for(let s of [-1,1]){
    c.save();c.scale(1,s)
    shape('M114 3 Q110 -62 -68 -83 Q90 -46 114 3','#ff972b',.92)
    shape('M115 4 Q110 -48 -20 -72 Q99 -40 115 4','#fffbd6')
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
