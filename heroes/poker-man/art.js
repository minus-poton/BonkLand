const pokerManArt=(()=>{
 const images={}
 for(const key of ['idle','run','atk1','atk2','atk3','dash','reaction']){
  const image=loadSprite('heroes/poker-man/'+key+'.webp')
  images[key]=image
  customSpriteImages.push(image)
 }
 const edge='#260c29',pink='#ff4fd8',gold='#f5cb42',white='#fffef0'
 const wingLayers=[
  ['M34 0L-4 -11L2 -6Q-32 -10 -58 -22L-41 -9L-82 -12L-56 -4L-98 0L-52 5L-76 11L-36 9L-48 17Q-18 9 1 7L-3 11Z',edge],
  ['M31 0L-1 -8L4 -3Q-21 -5 -48 -16L-34 -6L-66 -9L-46 -3L-86 0L-42 3L-62 8L-31 6L-41 13L5 3L1 8Z',pink],
  ['M28 0L-14 -5L-4 -2L-46 -5L-32 -2L-76 0L-36 2L-46 5L-3 2L-10 5Z',gold],
  ['M32 0L-9 -1.8L-1 -.8L-68 0L-21 .8L-3 2.4Z',white]
 ].map(([s,c])=>[new Path2D(s),c])
 const cardPath=new Path2D('M-13 -8.5H13V8.5H-13Z')
 const glint=new Path2D('M-1 -18L2 -2.4L14 0L2 2L0 18L-2 2.4L-13 0L-2 -2Z')
 function cell(ctx,key,row,f,scale){
  const img=images[key]
  if(img?.naturalWidth)ctx.drawImage(img,f*128,row*128,128,128,-64*scale,-113*scale,128*scale,128*scale)
 }
 function portrait(ctx,i,x,y,size){
  const img=images.idle
  if(!img?.naturalWidth)return
  const row=(10-i)%8
  ctx.save();ctx.translate(x,y)
  ctx.drawImage(img,Math.floor(performance.now()/166)%8*128,row*128,128,128,-size/2,-size*.883,size,size)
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
  const longMult=has(q,'poker_long_staff')?1.25:1
  const reach=95*longMult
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
 function drawOverheadSuit(ctx,q){
  const picking=q.pokerPick&&time<q.pokerPick.until
  const suit=picking?pokerPickCurrent(q):pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const inkMap={heart:'#e6193c',diamond:'#0099ff',spade:'#5b21b6',club:'#0d9f52'}
  const inkCol=inkMap[suit]||meta.color
  const bob=vfxReducedMotion?0:Math.sin(time*(picking?11:4))*2.2
  const rad=picking?20.7:15.3
  ctx.save()
  ctx.translate(0,-140+bob)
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
 function drawUnit(ctx,q,i,lift,pick){
  const row=(10-i)%8
  const effects=!pick
  const scale=.90
  const leapLift=q.pokerLeap?Math.sin(clamp((time-q.pokerLeap.start)/q.pokerLeap.dur,0,1)*Math.PI)*34:0
  ctx.save()
  ctx.translate(q.x,q.y-lift)
  if(effects){
   drawClubGround(ctx,q)
   drawSpadeGround(ctx,q)
  }
  ctx.translate(0,-leapLift)
  if(effects&&!vfxReducedMotion)drawBlinkTrail(ctx,q)
  const hv=q.pokerHeartVolley
  const hvAge=hv&&hv.lastShotAt>=0?time-hv.lastShotAt:99
  if(q.act===2||q.act===3||q.act===4){
   const m=currentStrike(q),imp=Math.max(.01,m.impact||.2),rec=Math.max(.01,(m.duration||.55)-imp),age=q.t-imp
   const melee=!pokerIsRanged(q)&&!m.pokerCard
   let f,lunge=0,tilt=0
   if(melee){
    const hit=m.pokerSpade?3:(q.act===4?3:q.act===3?2:1)
    if(hit===1){
     if(age<0){f=Math.min(3,Math.floor(4*q.t/imp));lunge=-3*(q.t/imp)}
     else{const r=clamp(age/rec,0,1);f=r<.38?4:r<.68?5:r<.85?6:7;lunge=7*(1-r)}
    }else if(hit===2){
     if(age<0){const u=q.t/imp;f=u<.45?6:u<.8?3:5;tilt=-.1*u}
     else{const r=clamp(age/rec,0,1);f=r<.32?5:r<.62?4:r<.82?6:7;lunge=9*Math.sin(r*Math.PI);tilt=.12*(1-r)}
    }else{
     if(age<0){const u=q.t/imp;f=Math.min(3,Math.floor(4*u));lunge=-6*u;tilt=-.07*u}
     else{const r=clamp(age/rec,0,1);f=r<.52?5:r<.78?6:7;lunge=(m.pokerSpade?18:14)*(1-r*r)}
    }
    if(effects&&!vfxReducedMotion&&hit===3&&age>=0&&age<.22){
     const baseA=ctx.globalAlpha
     for(let j=2;j>=1;j--){
      ctx.save()
      ctx.translate(Math.cos(q.a)*(lunge-j*9),Math.sin(q.a)*(lunge-j*9)*.65)
      ctx.globalAlpha=baseA*(.32-j*.1)
      cell(ctx,'atk2',row,5,scale)
      ctx.restore()
     }
    }
    ctx.save()
    ctx.translate(Math.cos(q.a)*lunge,Math.sin(q.a)*lunge*.65)
    if(tilt)ctx.rotate(tilt)
    cell(ctx,'atk2',row,f,scale)
    ctx.restore()
    if(effects)drawStaffSweep(ctx,q,age,m)
   }else{
    f=Math.min(7,age<0?Math.floor(4*q.t/imp):4+Math.floor(4*age/rec))
    cell(ctx,q.act===4?'atk3':'atk1',row,f,scale)
    if(effects)drawCardThrowFx(ctx,q,age,m)
   }
  }else if(q.act===5){
   if(effects&&!vfxReducedMotion)drawDashFx(ctx,q)
   const f=Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'dash',row,f,scale)
  }else if(q.act===6||q.act===7){
   const f=(q.act===7?8:0)+Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'reaction',row,f,scale)
  }else if(hvAge<.24&&!q.moving){
   const f=Math.min(7,3+Math.floor(hvAge/.048))
   cell(ctx,'atk3',row,f,scale)
  }else{
   const f=q.moving?Math.floor(q.stride*10)%24:Math.floor(time*6)%8
   cell(ctx,q.moving?'run':'idle',row,f,scale)
  }
  if(effects&&hvAge<.26){
   const savedA=q.a
   if(Number.isFinite(hv.shotAngle))q.a=hv.shotAngle
   drawCardThrowFx(ctx,q,hvAge,{pokerCard:'heart',pokerHeart:true})
   q.a=savedA
  }
  if(!pick&&q.hp>0)drawOverheadSuit(ctx,q)
  ctx.restore()
 }
 function drawCardProjectile(a){
  const kind=a.move.pokerCard
  const suit=kind==='heart'?'heart':kind==='diamond'?'diamond':pokerSuit(a.owner)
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
  const kind=move.pokerCard
  const suit=kind==='heart'?'heart':kind==='diamond'?'diamond':pokerSuit(owner)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const big=kind==='diamond'||kind==='heart'
  spawnRing({x,y,r0:6,r1:big?42:28,width:big?4.2:3,color:meta.color,fill:meta.color+'22',sy:1,life:.22,ground:false})
  const count=vfxReducedMotion?4:(big?10:7)
  for(let i=0;i<count;i++){
   const sa=angle+Math.PI+(Math.random()-.5)*2.3
   const spd=(big?145:105)+Math.random()*110
   spawnParticle({x,y,vx:Math.cos(sa)*spd,vy:Math.sin(sa)*spd-12,size:big?3.6:2.8,len:big?15:10,color:i%3===0?meta.edge:i%3===1?meta.color:white,life:.22,shape:'diamond',glow:false})
  }
 }
 return {drawUnit,portrait,drawCardProjectile,cardImpact}
})()