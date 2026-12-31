const pokerManArt=(()=>{
 const motion={
  'Dash-club':['Dash.webp',16,104,86,53,81],
  'Dash-diamond':['Dash.webp',16,104,86,53,81],
  'Dash-heart':['Dash.webp',16,104,86,53,81],
  'Dash-spade':['Dash.webp',16,104,86,53,81],
  'E-club':['E-club.webp',16,83,88,43,83],
  'E-diamond':['E-club.webp',16,83,88,43,83],
  'E-heart':['E-heart.webp',16,83,88,43,83],
  'E-spade':['E-club.webp',16,83,88,43,83],
  'Hit-club':['Hit.webp',16,94,86,44,81],
  'Hit-diamond':['Hit.webp',16,94,86,44,81],
  'Hit-heart':['Hit.webp',16,94,86,44,81],
  'Hit-spade':['Hit.webp',16,94,86,44,81],
  'Idle':['Idle.webp',24,83,86,43,81],
  'Knockup-club':['Knockup.webp',16,110,89,54,84],
  'Knockup-diamond':['Knockup.webp',16,110,89,54,84],
  'Knockup-heart':['Knockup.webp',16,110,89,54,84],
  'Knockup-spade':['Knockup.webp',16,110,89,54,84],
  'Q-Catch':['Catch-heart.webp',16,84,85,42,80],
  'Q-Cycle':['Cycle.webp',16,81,84,42,79],
  'Q-Open':['Open-heart.webp',16,86,85,43,80],
  'Walk':['Walk.webp',24,87,89,45,81],
  'club-1':['club-1.webp',16,118,103,62,82],
  'club-2':['club-2.webp',16,121,108,61,85],
  'club-3':['club-3.webp',16,111,87,57,82],
  'diamond-1':['diamond-1.webp',16,87,87,43,82],
  'diamond-2':['diamond-2.webp',16,86,90,46,85],
  'diamond-3':['diamond-3.webp',16,90,87,43,82],
  'heart-1':['diamond-1.webp',16,87,87,43,82],
  'heart-2':['diamond-2.webp',16,86,90,46,85],
  'heart-3':['diamond-3.webp',16,90,87,43,82],
  'spade-1':['club-1.webp',16,118,103,62,82],
  'spade-2':['club-2.webp',16,121,108,61,85],
  'spade-3':['spade-3.webp',16,107,122,56,112],
 }
 const images=new Map()
 for(const [file] of Object.values(motion)){
  if(images.has(file))continue
  const image=loadSprite('heroes/poker-man/motion/'+file)
  images.set(file,image)
  customSpriteImages.push(image)
 }
 const history=new WeakMap()
 const edge='#260c29',pink='#ff4fd8',gold='#f5cb42',white='#fffef0'
 const wingLayers=[
  ['M34 0L-4 -11L2 -6Q-32 -10 -58 -22L-41 -9L-82 -12L-56 -4L-98 0L-52 5L-76 11L-36 9L-48 17Q-18 9 1 7L-3 11Z',edge],
  ['M31 0L-1 -8L4 -3Q-21 -5 -48 -16L-34 -6L-66 -9L-46 -3L-86 0L-42 3L-62 8L-31 6L-41 13L5 3L1 8Z',pink],
  ['M28 0L-14 -5L-4 -2L-46 -5L-32 -2L-76 0L-36 2L-46 5L-3 2L-10 5Z',gold],
  ['M32 0L-9 -1.8L-1 -.8L-68 0L-21 .8L-3 2.4Z',white]
 ].map(([s,c])=>[new Path2D(s),c])
 const cardPath=new Path2D('M-13 -8.5H13V8.5H-13Z')
 const glint=new Path2D('M-1 -18L2 -2.4L14 0L2 2L0 18L-2 2.4L-13 0L-2 -2Z')
 function cell(ctx,key,row,frame){
  let [file,cols,w,h,x,y]=motion[key]
  let img=images.get(file)
  if(!img.naturalWidth){
   if(key!=='Idle')cell(ctx,'Idle',row,0)
   return
  }
  let lift=0
  if(key==='heart-3'&&frame>0&&frame<7&&!vfxReducedMotion){
   const u=frame/7
   const spin=Math.round(8*(u-.055*Math.sin(2*Math.PI*u)))
   row=(row+spin)%8
   if(spin>0&&spin<8)lift=6*Math.sin(u*Math.PI)
  }
  const f=clamp(Math.round(frame),0,cols-1)
  ctx.drawImage(img,w*f,h*row,w,h,-x,-y-lift,w,h)
 }
 function portrait(ctx,i,x,y,size,frame=Math.floor(performance.now()/85)%24){
  ctx.save();ctx.translate(x,y);ctx.scale(size/112,size/112)
  cell(ctx,'Idle',(10-i)%8,frame)
  ctx.restore()
 }
 function chip(ctx,a,b,r,l,w,c){
  ctx.save();ctx.translate(a,b);ctx.rotate(r);ctx.fillStyle=c
  ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(0,-w);ctx.lineTo(w*2,0);ctx.lineTo(-w,w);ctx.fill()
  ctx.restore()
 }
 function gleam(ctx,x,y,n,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(.26);ctx.scale(n,n)
  ctx.fillStyle=edge;ctx.scale(1.16,1.16);ctx.fill(glint)
  ctx.scale(1/1.16,1/1.16);ctx.fillStyle=col||gold;ctx.fill(glint)
  ctx.scale(.58,.75);ctx.fillStyle=white;ctx.fill(glint)
  ctx.restore()
 }
 function taperArc(ctx,r,a0,a1,w,notch,col){
  const steps=18,span=a1-a0
  if(Math.abs(span)<.02||w<.4)return
  ctx.beginPath()
  for(let k=0;k<=steps;k++){
   const u=k/steps,ang=a0+span*u
   const rr=r+Math.sin(u*Math.PI)*w*.18
   const px=Math.cos(ang)*rr,py=Math.sin(ang)*rr
   if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
  }
  for(let k=steps;k>=0;k--){
   const u=k/steps,ang=a0+span*u
   const env=Math.sin(u*Math.PI)**.75
   const bite=notch?(k%4===2?w*.34:0):0
   const rr=Math.max(4,r-w*env+bite)
   ctx.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr)
  }
  ctx.closePath();ctx.fillStyle=col;ctx.fill()
 }
 function drawDashFx(ctx,q){
  const t=clamp(q.t/Math.max(.01,q.dur),0,1),r=Math.sin(t*Math.PI)
  const meta=pokerSuitMeta[pokerSuit(q)]||pokerSuitMeta.heart
  ctx.save()
  ctx.translate(0,-30);ctx.rotate(q.a)
  ctx.globalAlpha*=Math.min(1,r*2)
  for(const j of [-1,1]){
   ctx.save();ctx.scale(1,j);ctx.translate(10,7);ctx.scale(r*.82,.85)
   for(const [p,c] of wingLayers){
    ctx.save();ctx.translate(-26,12);ctx.transform(1,-.15,0,.62,0,0)
    ctx.fillStyle=c===pink?meta.color:c;ctx.fill(p);ctx.restore()
   }
   ctx.restore()
  }
  for(let j=0;j<12;j++){
   const f=(j*.381+t*1.5)%1
   chip(ctx,-10-92*f,(j%2?1:-1)*(12+(j*19%26)*f),Math.PI,22*r,2.1*r,[edge,meta.color,white,gold][j%4])
  }
  ctx.restore()
 }
 function drawCardThrowFx(ctx,q,age,m){
  const suit=m?.pokerCard==='heart'?'heart':m?.pokerCard==='diamond'?'diamond':pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const big=q.act===4||m?.pokerCard==='diamond'||m?.pokerHeart
  const life=big?.26:.18
  if(age<-.07||age>=life)return
  ctx.save()
  ctx.translate(0,-30);ctx.rotate(q.a)
  if(age<0){
   const u=(age+.07)/.07
   gleam(ctx,16+14*u,0,Math.sin(u*Math.PI)*.7,meta.color)
  }else{
   const t=age/life,fade=1-t*t,adv=1-(1-Math.min(1,t*3.6))**3
   ctx.globalAlpha*=fade
   const r=big?42:30,span=big?.92:.72
   const a0=-span*.55,a1=-span*.55+span*adv
   taperArc(ctx,r,a0,a1,(big?14:10)*fade,false,meta.edge)
   taperArc(ctx,r-1,a0+.04,a1-.02,(big?9:6.5)*fade,false,meta.color)
   taperArc(ctx,r-2,a0+.18,a1-.08,(big?3.2:2.4)*fade,false,white)
   if(!vfxReducedMotion){
    for(let j=0;j<(big?8:5);j++){
     const s=j%2?1:-1,f=(j*29)%13
     const px=18+t*(44+f*1.8),py=s*(5+Math.sqrt(t)*(11+f))
     chip(ctx,px,py,s*.1,(10+f*.45)*fade,2*fade,j%3===0?meta.edge:j%2?meta.color:white)
    }
   }
   gleam(ctx,22+16*adv,0,fade*(big?1.35:1),meta.color)
  }
  ctx.restore()
 }
 function drawStaffSweep(ctx,q,age,m){
  const imp=Math.max(.01,m.impact||.22),dur=Math.max(.18,(m.duration||.56)-imp)
  const suit=pokerSuit(q)
  const main=suit==='spade'?'#b66bff':'#38e88c'
  const hi=suit==='spade'?'#e7baff':'#9effca'
  const rim=suit==='spade'?'#250c3d':'#0b2619'
  const reach=has(q,'poker_long_staff')?110:95
  const hit=m.pokerSpade?3:(q.act===4?3:q.act===3?2:1)
  if(age<-.02){
   if(hit===3&&!vfxReducedMotion){
    const w=clamp(q.t/imp,0,1)
    ctx.save()
    ctx.translate(0,-30);ctx.rotate(q.a)
    ctx.globalAlpha*=w*.9
    gleam(ctx,20-5*w,0,.45+w*.8,main)
    taperArc(ctx,16*(1-w)+6,-1.1+w*2.4,.5+w*2.4,4.2*w,false,gold)
    ctx.restore()
   }
   return
  }
  const t=clamp((age+.02)/(dur+.02),0,1)
  if(t>=1)return
  const fade=1-t*t,adv=1-(1-t)**3
  ctx.save()
  ctx.translate(0,-30);ctx.rotate(q.a)
  ctx.globalAlpha*=fade
  if(hit===1){
   const span=m.arc||1.2,head=-span+2*span*adv,tail=Math.max(-span,head-1.25*(1-t*.35))
   ctx.scale(1,.68)
   taperArc(ctx,reach,tail,head,26*fade,true,rim)
   taperArc(ctx,reach-2,tail+.06,head-.03,18*fade,true,main)
   taperArc(ctx,reach-4,tail+.22,head-.05,8.5*fade,false,hi)
   const mid=tail+(head-tail)*.55
   taperArc(ctx,reach-3,tail+.18,mid-.08,3.6*fade,false,white)
   taperArc(ctx,reach-3,mid+.06,head-.04,4.2*fade,false,white)
   if(!vfxReducedMotion){
    for(let j=0;j<6;j++){
     const ang=head-j*.16,rad=reach*(.76+.22*((j*19)%7)/7)
     chip(ctx,Math.cos(ang)*rad,Math.sin(ang)*rad,ang+1.55,11*fade,2.2*fade,j%2?white:main)
    }
   }
   gleam(ctx,Math.cos(head)*reach,Math.sin(head)*reach,fade*1.05,main)
  }else if(hit===2){
   const span=m.arc||1.35,head=span-2*span*adv,tail=Math.min(span,head+1.3*(1-t*.3))
   ctx.scale(1,.68)
   taperArc(ctx,reach,head,tail,25*fade,true,rim)
   taperArc(ctx,reach-2,head+.03,tail-.06,17*fade,true,main)
   taperArc(ctx,reach-3,head+.08,head+(tail-head)*.48,4*fade,false,white)
   const spin0=head+t*2.1,spin1=spin0+1.55
   taperArc(ctx,reach*.62,spin0,spin1,13*fade,false,rim)
   taperArc(ctx,reach*.62-1.5,spin0+.06,spin1-.06,7.5*fade,false,gold)
   taperArc(ctx,reach*.62-2,spin0+.25,spin1-.2,3*fade,false,white)
   if(!vfxReducedMotion){
    for(let j=0;j<7;j++){
     const ang=head+j*.15,rad=reach*(.72+.26*((j*23)%7)/7)
     chip(ctx,Math.cos(ang)*rad,Math.sin(ang)*rad,ang-1.55,11*fade,2.2*fade,j%3===0?gold:j%2?white:main)
    }
   }
   gleam(ctx,Math.cos(head)*reach,Math.sin(head)*reach,fade*1.2,gold)
  }else{
   const len=reach*(1.04+.1*adv),w=(m.pokerSpade?26:21)*fade
   const poly=(scaleW,notch,col)=>{
    ctx.beginPath()
    ctx.moveTo(8,-w*scaleW*.38)
    ctx.lineTo(len*.42,-w*scaleW*(notch?.95:.82))
    ctx.lineTo(len*.56,-w*scaleW*(notch?.52:.68))
    ctx.lineTo(len*.78,-w*scaleW*.56)
    ctx.lineTo(len,0)
    ctx.lineTo(len*.78,w*scaleW*.56)
    ctx.lineTo(len*.56,w*scaleW*(notch?.52:.68))
    ctx.lineTo(len*.42,w*scaleW*(notch?.95:.82))
    ctx.lineTo(8,w*scaleW*.38)
    ctx.closePath();ctx.fillStyle=col;ctx.fill()
   }
   poly(1.06,true,rim)
   poly(.72,true,main)
   poly(.4,false,hi)
   ctx.fillStyle=white
   ctx.beginPath();ctx.moveTo(14,-w*.12);ctx.lineTo(len*.44,0);ctx.lineTo(14,w*.12);ctx.closePath();ctx.fill()
   ctx.beginPath();ctx.moveTo(len*.54,-w*.1);ctx.lineTo(len*.96,0);ctx.lineTo(len*.54,w*.1);ctx.closePath();ctx.fill()
   if(!vfxReducedMotion){
    for(let j=0;j<8;j++){
     const s=j%2?1:-1,f=(j*17)%9
     const px=22+len*(.35+.58*((f+t*4)%9)/9),py=s*(7+t*(16+f*1.5))
     chip(ctx,px,py,s*.14,(12+f*.5)*fade,2.3*fade,j%3===0?gold:j%2?white:main)
    }
   }
   gleam(ctx,len*.96,0,fade*(m.pokerSpade?1.65:1.35),m.pokerSpade?gold:main)
  }
  ctx.restore()
 }
 function card(h,key,x,y,r,k,flip){
 const meta=pokerSuitMeta[key]
 h.save();h.translate(x,y);h.rotate(r);h.scale(k*Math.max(.055,Math.abs(flip)),k)
 function box(width,height,c,edge,l){h.beginPath();h.roundRect(-width/2,-height/2,width,height,3);h.fillStyle=c;h.fill();h.strokeStyle=edge;h.lineWidth=l;h.stroke()}
 box(25,35,flip<0?'#842053':'#fff6e2','#2c122d',2)
 box(21,31,flip<0?'#831f4f':'#fff6e2',flip<0?'#ff9dc3':meta.color,1.3)
 h.fillStyle=flip<0?'#ffd06d':({heart:'#e42952',spade:'#6723a3',club:'#078644',diamond:'#087fd3'})[key]
 h.font='bold 21px DejaVu Sans';h.textAlign='center';h.textBaseline='middle';h.fillText(flip<0?'♦':meta.symbol,0,1)
 h.restore()
}

 const hands=[[-26,-58],[0,-58],[18,-58],[30,-56],[34,-60],[28,-58],[22,-54],[-36,-64]]
 function drawPickMotion(ctx,q,row,catchAge){
  if(vfxReducedMotion)return
  const picking=q.pokerPick&&time<q.pokerPick.until
  const f=picking?time-q.pokerPick.start:catchAge
  if(f<0||(!picking&&f>.29))return
  const u=clamp(picking?(f-.08)/.28:1-f/.29,0,1)
  if(u<=0)return
  const a=.5-.5*Math.cos(Math.PI*u)
  const [x,y]=hands[row],side=row===0||row===7?-1:1
  const px=x*(1-a)+side*56*Math.sin(Math.PI*a)
  const py=y*(1-a)-162*a
  const suit=picking?pokerPickCurrent(q):pokerSuit(q)
  ctx.save()
  ctx.globalAlpha*=Math.min(1,u*6)
  if(picking&&a>.65){
   const spread=(a-.65)/.35
   for(const sign of [-1,1])card(ctx,suit,sign*19*spread,-158,sign*.48,.72*spread,-1)
  }
  if(a<1)card(ctx,suit,px,py,.38*side*(1-a),.4+.41*a,Math.cos(Math.PI*2*a))
  ctx.restore()
 }
 function drawOverheadSuit(ctx,q){
  const picking=q.pokerPick&&time<q.pokerPick.until
  const suit=picking?pokerPickCurrent(q):pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const inkMap={heart:'#e6193c',diamond:'#0099ff',spade:'#5b21b6',club:'#0d9f52'}
  const inkCol=inkMap[suit]||meta.color
  const bob=vfxReducedMotion?0:Math.sin(time*(picking?11:4))*2.2
  const rad=picking?20.7:15.3
  ctx.save()
  ctx.translate(0,(picking?-166:-147)+bob)
  ctx.beginPath();ctx.arc(0,0,rad+2.2,0,Math.PI*2)
  ctx.fillStyle='#140a1e';ctx.fill()
  ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2)
  ctx.fillStyle='#fffaf0';ctx.fill()
  ctx.strokeStyle=inkCol;ctx.lineWidth=picking?3.2:2.5;ctx.stroke()
  if(picking){
   const leftFrac=clamp((q.pokerPick.until-time)/9,0,1)
   ctx.beginPath();ctx.arc(0,0,rad+4.3,-Math.PI/2,-Math.PI/2+Math.PI*2*leftFrac)
   ctx.strokeStyle='#f5cb42';ctx.lineWidth=3.2;ctx.lineCap='round';ctx.stroke()
  }
  ctx.font=(picking?'bold 26px':'bold 20px')+' system-ui,sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle='#1c0e24';ctx.lineWidth=2
  ctx.strokeText(meta.symbol,0,1.2)
  ctx.fillStyle=inkCol
  ctx.fillText(meta.symbol,0,1.2)
  if(leads(q)){
   const cy=-rad-(picking?5.5:2.2)
   ctx.save()
   ctx.translate(0,cy)
   ctx.fillStyle='#ffcf48';ctx.strokeStyle='#5c320c';ctx.lineWidth=1.8;ctx.lineJoin='round'
   ctx.beginPath()
   ctx.moveTo(-9.5,2.5);ctx.lineTo(-10.5,-6.5);ctx.lineTo(-4,-1.5);ctx.lineTo(0,-9);ctx.lineTo(4,-1.5);ctx.lineTo(10.5,-6.5);ctx.lineTo(9.5,2.5)
   ctx.closePath();ctx.fill();ctx.stroke()
   ctx.fillStyle='#fff4b8'
   ctx.fillRect(-6.5,-1,13,2)
   ctx.restore()
  }
  if(picking){
   const label=meta.name.toUpperCase()
   ctx.font='900 10.5px system-ui,sans-serif'
   const bw=Math.max(36,ctx.measureText(label).width+13)
   ctx.fillStyle='rgba(18,10,26,0.92)'
   ctx.strokeStyle=inkCol;ctx.lineWidth=1.8
   ctx.beginPath();ctx.roundRect(-bw/2,rad+6.5,bw,16,6.5);ctx.fill();ctx.stroke()
   ctx.fillStyle='#fffaf0'
   ctx.fillText(label,0,rad+15)
  }
  ctx.restore()
 }
 function drawClubGround(ctx,q){
  if(!(time<(q.pokerClubUntil||0)))return
  const spin=vfxReducedMotion?0:time*3.8
  ctx.save()
  ctx.translate(0,-2);ctx.scale(1,.38)
  taperArc(ctx,44,spin,spin+2.3,10,false,'#0b1a13')
  taperArc(ctx,43,spin+.06,spin+2.2,5.5,false,'#38e88c')
  taperArc(ctx,44,spin+Math.PI,spin+Math.PI+2.3,10,false,'#0b1a13')
  taperArc(ctx,43,spin+Math.PI+.06,spin+Math.PI+2.2,5.5,false,'#38e88c')
  taperArc(ctx,42,spin+.4,spin+1.2,2.4,false,'#e0ffef')
  ctx.restore()
  if(!vfxReducedMotion){
   for(let k=0;k<3;k++){
    const ang=time*4.2+k*Math.PI*2/3
    const px=Math.cos(ang)*36,py=-10+Math.sin(ang)*11
    ctx.save()
    ctx.font='bold 14px system-ui,sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.strokeStyle='#38e88c';ctx.lineWidth=2.6
    ctx.strokeText('♣',px,py)
    ctx.fillStyle='#0b110e'
    ctx.fillText('♣',px,py)
    ctx.restore()
   }
  }
 }
 function drawSpadeGround(ctx,q){
  if(!(time<(q.pokerSpadeAttackUntil||0)))return
  const spin=vfxReducedMotion?0:time*4.5
  ctx.save()
  ctx.translate(0,-2);ctx.scale(1,.38)
  taperArc(ctx,38,spin,spin+2.1,9,false,'#250c3d')
  taperArc(ctx,37,spin+.08,spin+2.0,4.8,false,'#b66bff')
  taperArc(ctx,38,spin+Math.PI,spin+Math.PI+2.1,9,false,'#250c3d')
  taperArc(ctx,37,spin+Math.PI+.08,spin+Math.PI+2.0,4.8,false,'#b66bff')
  ctx.restore()
 }
 function drawBlinkTrail(ctx,q){
  const bf=q.pokerBlinkFrom
  if(!bf||time-bf.at>.3)return
  const fade=1-((time-bf.at)/.3)**2
  const sx=bf.x-q.x,sy=bf.y-q.y-28
  ctx.save()
  ctx.globalAlpha*=fade
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx*.5,sy*.5-34,0,-28)
  ctx.strokeStyle='#250c3d';ctx.lineWidth=16*fade;ctx.lineCap='round';ctx.stroke()
  ctx.strokeStyle='#b66bff';ctx.lineWidth=9*fade;ctx.stroke()
  ctx.strokeStyle='#fffef0';ctx.lineWidth=3*fade;ctx.stroke()
  ctx.restore()
 }
 const clubVeil=(()=>{
 const {sin,cos,PI}=Math
 const pip=new Path2D('M-2 1C-12 8-14-7-5-6C-11-18 11-18 5-6C14-7 12 8 2 1Q2 6 5 8H-5Q-2 6-2 1Z')
 const card=new Path2D()
 card.roundRect(-11,-16,22,32,3)
 function burst(c,x,y,age,enter=false){
  const u=age/.66
  if(u<0||u>=1)return
  c.save();c.translate(x,y)
  const fade=1-u**2,progress=1-(1-u)**3
  c.globalAlpha*=fade
  c.save();c.scale(1,.32)
  for(let j=0;j<3;j++){
   let a=j*2.094+u*2.6
   for(const [w,col] of [[8,'#092322'],[5,'#10ed94'],[1.8,'#ffffda']]){
    c.strokeStyle=col;c.lineWidth=w*fade;c.beginPath();c.arc(0,0,12+progress*48,a,a+1.58*fade);c.stroke()
   }
  }
  c.restore()
  for(let j=0;j<11;j++){
   const t=Math.max(0,Math.min(1,(u-.023*(j%4))*1.09)),r=enter?(1-t)**3:1-(1-t)**2
   const a=j*2.4+.83*r,dx=cos(a)*(53+j%4*9)*r,dy=sin(a)*r*44-39-r*24-24*sin(PI*t)
   const size=Math.min(1,t*9,(1-t)*3.5)*(.63+.12*(j%4))
   c.save();c.translate(dx,dy);c.rotate(.42*sin(a)+t*(j%2?1:-1)*2.6)
   const flip=cos(j*1.7+t*6)
   c.scale(size*Math.max(.09,Math.abs(flip)),size)
   c.fillStyle=flip>0?'#faffdc':'#083936';c.strokeStyle='#07241e';c.lineWidth=2.3;c.fill(card);c.stroke(card)
   c.strokeStyle=flip>0?'#119762':'#59ffb2';c.lineWidth=1.1;c.strokeRect(-8.5,-13.5,17,27)
   c.translate(0,2);c.scale(.72,.72);c.fillStyle=flip>0?'#006b4b':'#71ffae';c.fill(pip);c.restore()
  }
  if(u<.46){
   c.save();c.translate(0,-39);const k=sin(PI*u/.46)
   c.scale(k*2.15,k*2.15);c.strokeStyle='#092d29';c.lineWidth=3;c.stroke(pip);c.fillStyle='#18ff88';c.fill(pip)
   c.scale(.73,.73);c.fillStyle='#ffffd8';c.fill(pip);c.restore()
  }
  c.restore()
 }
 return burst
})()

 function veil(ctx,q){
  let track=history.get(q)
  const seen=q===p||visible(q,p)
  const hidden=time<q.pokerStealthUntil
  if(!track||!q.hp||track.last>time||time-track.last>.3){
   track={last:time,seen,hidden,picking:false,catchAt:-Infinity}
   history.set(q,track)
  }
  if(!q.hp)return
  if(hidden!==track.hidden){
   track.flash=(hidden?track.seen:seen)?{x:q.x,y:q.y,start:time,enter:!hidden}:null
   track.hidden=hidden
  }
  track.last=time;track.seen=seen
  if(track.picking&&!q.pokerPick&&track.suit!==pokerSuit(q))track.catchAt=time
  track.picking=!!q.pokerPick
  track.suit=pokerSuit(q)
  const fx=track.flash
  if(fx&&!vfxReducedMotion&&time-fx.start<.66)clubVeil(ctx,fx.x,fx.y,time-fx.start,fx.enter)
 }
 function drawUnit(ctx,q,i,lift,pick){
  const row=(10-i)%8,suit=pokerSuit(q)
  const hv=q.pokerHeartVolley
  const hvAge=hv&&hv.lastShotAt>=0?time-hv.lastShotAt:99
  const catchAge=time-(history.get(q)?.catchAt??-Infinity)
  const clubAge=time-(q.pokerClubUntil-3),spadeAge=time-(q.pokerSpadeUntil-1)
  ctx.save()
  ctx.translate(q.x,q.y-lift)
  if(!pick){
   drawClubGround(ctx,q)
   drawSpadeGround(ctx,q)
   if(!vfxReducedMotion)drawBlinkTrail(ctx,q)
  }
  if(q.act>=2&&q.act<=4){
   const m=currentStrike(q),imp=Math.max(.01,m.impact),age=q.t-imp
   const frame=age<0?7*q.t/imp:7+8*age/Math.max(.01,m.duration-imp)
   const form=m.pokerStaff?(m.pokerSpade||suit==='spade'?'spade':'club'):(m.castSuit||suit)==='heart'?'heart':'diamond'
   const key=m.pokerCard==='diamond'?'E-diamond':form+'-'+(q.act-1)
   cell(ctx,key,row,frame)
   if(!pick){
    if(m.pokerStaff)drawStaffSweep(ctx,q,age,m)
    else drawCardThrowFx(ctx,q,age,m)
   }
  }else if(q.act>=5&&q.act<=7){
   if(q.act===5&&!pick&&!vfxReducedMotion)drawDashFx(ctx,q)
   cell(ctx,['Dash-','Hit-','Knockup-'][q.act-5]+suit,row,15*q.t/Math.max(.01,q.dur))
  }else if(q.moving)cell(ctx,'Walk',row,Math.floor(q.stride*24)%24)
  else if(hv)cell(ctx,'E-heart',row,20*(time-hv.start))
  else if(clubAge>=0&&clubAge<.32)cell(ctx,'E-club',row,clubAge*48)
  else if(spadeAge>=0&&spadeAge<.32)cell(ctx,'E-spade',row,spadeAge*48)
  else if(q.pokerPick){
   const f=(time-q.pokerPick.start)*60
   if(f<22)cell(ctx,'Q-Open',row,f/1.4)
   else cell(ctx,'Q-Cycle',row,(f%60)/3.75)
  }else if(catchAge>=0&&catchAge<.5)cell(ctx,'Q-Catch',row,catchAge*30)
  else cell(ctx,'Idle',row,Math.floor(time*12)%24)
  if(!pick&&hvAge<.26)drawCardThrowFx(ctx,{a:hv.shotAngle??q.a,act:q.act},hvAge,{pokerCard:'heart',pokerHeart:true})
  if(!pick&&q.hp>0){
   drawPickMotion(ctx,q,row,catchAge)
   drawOverheadSuit(ctx,q)
  }
  ctx.restore()
 }
 function drawCardProjectile(a){
  const kind=a.move.pokerCard
  const suit=kind==='heart'?'heart':kind==='diamond'?'diamond':a.move.castSuit||pokerSuit(a.owner)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const isDiamondE=kind==='diamond'
  const isHeartE=kind==='heart'
  const len=Math.min(isDiamondE?112:isHeartE?92:74,Math.hypot(a.x-a.sx,a.y-a.sy))
  const scale=isDiamondE?1.35:isHeartE?1.12:1.05
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  if(len>4){
   const w=isDiamondE?13.5:isHeartE?9.5:7.5
   g.beginPath();g.moveTo(-len,0);g.lineTo(-10,-w);g.lineTo(4,0);g.lineTo(-10,w);g.closePath()
   g.fillStyle=meta.edge;g.fill()
   g.beginPath();g.moveTo(-len*.88,0);g.lineTo(-10,-w*.65);g.lineTo(2,0);g.lineTo(-10,w*.65);g.closePath()
   g.fillStyle=meta.color;g.fill()
   g.beginPath();g.moveTo(-len*.55,0);g.lineTo(-12,-w*.22);g.lineTo(-2,0);g.lineTo(-12,w*.22);g.closePath()
   g.fillStyle=white;g.fill()
  }
  g.scale(scale,scale)
  g.rotate(vfxReducedMotion?0:time*16)
  g.fillStyle='#fffaf0'
  g.strokeStyle=meta.edge
  g.lineWidth=3.2
  g.fill(cardPath);g.stroke(cardPath)
  g.strokeStyle=meta.color
  g.lineWidth=1.6
  g.strokeRect(-10.2,-5.8,20.4,11.6)
  g.fillStyle=meta.color
  g.font='bold 12px system-ui,sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  g.fillText(meta.symbol,0,.5)
  g.font='bold 6px system-ui,sans-serif'
  g.fillText(meta.symbol,-7.5,-3.6)
  g.fillText(meta.symbol,7.5,4.2)
  g.restore()
 }
 function cardImpact(x,y,angle,move,owner){
  encounterSfx.play('cardHit',{x,y},.5,65)
  const kind=move.pokerCard
  const suit=kind==='heart'?'heart':kind==='diamond'?'diamond':move.castSuit||pokerSuit(owner)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const big=kind==='diamond'||kind==='heart'
  spawnRing({x,y,r0:6,r1:big?42:28,width:big?4.2:3,color:meta.color,fill:meta.color+'22',sy:1,life:.22,ground:false})
  const count=vfxReducedMotion?4:(big?10:7)
  for(let i=0;i<count;i++){
   const sa=angle+Math.PI+(visualRandom()-.5)*2.3
   const spd=(big?145:105)+visualRandom()*110
   spawnParticle({x,y,vx:Math.cos(sa)*spd,vy:Math.sin(sa)*spd-12,size:big?3.6:2.8,len:big?15:10,color:i%3===0?meta.edge:i%3===1?meta.color:white,life:.22,shape:'diamond',glow:false})
  }
 }
 return {veil,drawUnit,portrait,drawCardProjectile,cardImpact,idleSource:()=>images.get('Idle.webp')}
})()