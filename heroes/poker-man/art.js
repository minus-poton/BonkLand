const pokerManArt=(()=>{
 const images={}
 for(const key of ['idle','run','atk1','atk2','atk3','dash','reaction']){
  const image=loadSprite('heroes/poker-man/'+key+'.webp')
  images[key]=image
  customSpriteImages.push(image)
 }
 const cardPath=new Path2D('M-11 -6H11V6H-11Z')
 const sparkPath=new Path2D('M0 -13L2.5 -2.5L13 0L2.5 2.5L0 13L-2.5 2.5L-13 0L-2.5 -2.5Z')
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
 function drawStaffSweep(ctx,q,age,m){
  const dur=Math.max(.12,(m.duration||.56)-(m.impact||.22))
  const t=clamp((age+.04)/(dur+.04),0,1)
  if(t>=1)return
  const fade=1-t*t
  const longMult=has(q,'poker_long_staff')?1.25:1
  const reach=95*longMult*(m.pokerSpade?1.18:1)
  const suit=pokerSuit(q)
  const main=suit==='spade'?'#b66bff':'#38e88c'
  const core=suit==='spade'?'#f3dcff':'#dcffec'
  const edge=suit==='spade'?'#250c3d':'#0b2619'
  const dir=q.act===3?-1:1
  const span=m.arc||1.2
  const sweep=dir*(-span+2*span*(1-(1-t)**3))
  ctx.save()
  ctx.translate(0,-30)
  ctx.rotate(q.a)
  ctx.scale(1,.66)
  ctx.globalAlpha*=fade*.92
  ctx.beginPath()
  ctx.arc(0,0,reach,Math.min(sweep,sweep-dir*.95),Math.max(sweep,sweep-dir*.95))
  ctx.strokeStyle=edge;ctx.lineWidth=18*fade;ctx.lineCap='round';ctx.stroke()
  ctx.strokeStyle=main;ctx.lineWidth=11*fade;ctx.stroke()
  ctx.strokeStyle=core;ctx.lineWidth=4*fade;ctx.stroke()
  const sx=Math.cos(sweep)*reach,sy=Math.sin(sweep)*reach
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(sx,sy)
  ctx.strokeStyle='#242b38';ctx.lineWidth=8;ctx.stroke()
  ctx.strokeStyle='#dce6f2';ctx.lineWidth=4.2;ctx.stroke()
  ctx.strokeStyle=core;ctx.lineWidth=2;ctx.stroke()
  ctx.translate(sx,sy);ctx.scale(fade*1.1,fade*1.1)
  ctx.fillStyle=core;ctx.fill(sparkPath)
  ctx.restore()
 }
 function drawOverheadSuit(ctx,q){
  const picking=q.pokerPick&&time<q.pokerPick.until
  const suit=picking?pokerPickCurrent(q):pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const bob=Math.sin(time*(picking?12:4))*2.5
  ctx.save()
  ctx.translate(0,-122+bob)
  if(picking){
   const leftFrac=clamp((q.pokerPick.until-time)/9,0,1)
   ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2)
   ctx.fillStyle='rgba(16,10,24,0.82)';ctx.fill()
   ctx.beginPath();ctx.arc(0,0,18,-Math.PI/2,-Math.PI/2+Math.PI*2*leftFrac)
   ctx.strokeStyle=meta.color;ctx.lineWidth=3.5;ctx.stroke()
  }else{
   ctx.beginPath();ctx.arc(0,0,13.5,0,Math.PI*2)
   ctx.fillStyle='rgba(16,10,24,0.72)';ctx.fill()
   ctx.strokeStyle=meta.color;ctx.lineWidth=2.2;ctx.stroke()
  }
  ctx.font=(picking?'bold 21px':'bold 16px')+' system-ui,sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle='#120a18';ctx.lineWidth=3.5
  ctx.strokeText(meta.symbol,0,1)
  ctx.fillStyle=meta.color
  ctx.fillText(meta.symbol,0,1)
  ctx.restore()
 }
 function drawClubAura(ctx,q){
  if(!(time<(q.pokerClubUntil||0)))return
  const pulse=.72+.28*Math.sin(time*11)
  ctx.save()
  const grad=ctx.createRadialGradient(0,-26,6,0,-26,56)
  grad.addColorStop(0,'rgba(8,14,12,0.52)')
  grad.addColorStop(.55,'rgba(12,24,18,0.34)')
  grad.addColorStop(1,'rgba(56,232,140,0)')
  ctx.fillStyle=grad
  ctx.beginPath();ctx.ellipse(0,-26,56,42,0,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='rgba(10,14,12,0.88)';ctx.lineWidth=6
  ctx.beginPath();ctx.ellipse(0,-4,40,15,0,0,Math.PI*2);ctx.stroke()
  ctx.strokeStyle='rgba(56,232,140,'+(0.75*pulse)+')';ctx.lineWidth=2.4
  ctx.beginPath();ctx.ellipse(0,-4,40,15,0,time*5,time*5+Math.PI*1.4);ctx.stroke()
  for(let k=0;k<4;k++){
   const ang=time*4.5+k*Math.PI/2
   const px=Math.cos(ang)*36,py=-26+Math.sin(ang)*16
   ctx.font='bold 15px system-ui,sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.strokeStyle='#38e88c';ctx.lineWidth=2.5
   ctx.strokeText('♣',px,py)
   ctx.fillStyle='#0b0d10'
   ctx.fillText('♣',px,py)
  }
  ctx.restore()
 }
 function drawSpadeAura(ctx,q){
  if(!(time<(q.pokerSpadeAttackUntil||0)))return
  const pulse=.6+.35*Math.sin(time*10)
  ctx.save()
  ctx.strokeStyle='rgba(182,107,255,'+pulse+')';ctx.lineWidth=3
  ctx.beginPath();ctx.ellipse(0,-4,36,13,0,0,Math.PI*2);ctx.stroke()
  ctx.restore()
 }
 function drawBlinkTrail(ctx,q){
  const bf=q.pokerBlinkFrom
  if(!bf||time-bf.at>.26)return
  const fade=1-(time-bf.at)/.26
  ctx.save()
  ctx.globalAlpha*=fade*.75
  ctx.beginPath();ctx.moveTo(bf.x-q.x,bf.y-q.y-28);ctx.lineTo(0,-28)
  ctx.strokeStyle='#290f45';ctx.lineWidth=14*fade;ctx.lineCap='round';ctx.stroke()
  ctx.strokeStyle='#b66bff';ctx.lineWidth=7*fade;ctx.stroke()
  ctx.strokeStyle='#f3dcff';ctx.lineWidth=2.5*fade;ctx.stroke()
  ctx.restore()
 }
 function drawUnit(ctx,q,i,lift,pick){
  const row=(10-i)%8
  const effects=!pick&&!vfxReducedMotion
  const scale=.82
  ctx.save()
  ctx.translate(q.x,q.y-lift)
  if(effects){
   drawBlinkTrail(ctx,q)
   drawClubAura(ctx,q)
   drawSpadeAura(ctx,q)
  }
  if(q.activeMove?.pokerHeart){
   const f=Math.floor((q.t*12))%8
   cell(ctx,'atk3',row,f,scale)
  }else if(q.act===2||q.act===3||q.act===4){
   const m=currentStrike(q),age=q.t-(m.impact||.2)
   const f=Math.min(7,age<0?Math.floor(4*q.t/Math.max(.01,m.impact||.2)):4+Math.floor(4*age/Math.max(.01,(m.duration||.55)-(m.impact||.2))))
   const melee=!pokerIsRanged(q)&&!m.pokerCard
   const sheet=melee?(q.act===4?'atk2':'atk2'):(q.act===4?'atk3':'atk1')
   cell(ctx,sheet,row,f,scale)
   if(effects&&melee&&age>=-.04)drawStaffSweep(ctx,q,age,m)
  }else if(q.act===5){
   const f=Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'dash',row,f,scale)
  }else if(q.act===6||q.act===7){
   const f=(q.act===7?8:0)+Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'reaction',row,f,scale)
  }else{
   const f=q.moving?Math.floor(q.stride*8)%8:Math.floor(time*6)%8
   cell(ctx,q.moving?'run':'idle',row,f,scale)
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
  const len=Math.min(isDiamondE?95:70,Math.hypot(a.x-a.sx,a.y-a.sy))
  const scale=isDiamondE?1.35:isHeartE?1.12:1
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  if(len>2){
   const trail=g.createLinearGradient(-len,0,0,0)
   trail.addColorStop(0,meta.color+'00')
   trail.addColorStop(.7,meta.color+'bb')
   trail.addColorStop(1,'#ffffff')
   g.fillStyle=trail
   const w=isDiamondE?14:isHeartE?9:6.5
   g.beginPath();g.moveTo(-len,0);g.lineTo(-10,-w);g.lineTo(0,0);g.lineTo(-10,w);g.closePath();g.fill()
  }
  g.scale(scale,scale)
  g.rotate(time*14)
  g.fillStyle='#fff9eb'
  g.strokeStyle=meta.edge
  g.lineWidth=2.6
  g.fill(cardPath);g.stroke(cardPath)
  g.strokeStyle=meta.color
  g.lineWidth=1.4
  g.strokeRect(-8.5,-4,17,8)
  g.fillStyle=meta.color
  g.font='bold 10px system-ui,sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  g.fillText(meta.symbol,0,.5)
  g.restore()
 }
 return {drawUnit,portrait,drawCardProjectile}
})()
