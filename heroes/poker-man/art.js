const pokerManArt=(()=>{
 const images={}
 for(const key of ['idle','run','atk1','atk2','atk3','dash','reaction']){
  const image=loadSprite('heroes/poker-man/'+key+'.webp')
  images[key]=image
  customSpriteImages.push(image)
 }
 const edge='#260c29',pink='#ff4fd8',gold='#f5cb42',white='#fffee8'
 const wingLayers=[
  ['M34 0L-4 -11L2 -6Q-32 -10 -58 -22L-41 -9L-82 -12L-56 -4L-98 0L-52 5L-76 11L-36 9L-48 17Q-18 9 1 7L-3 11Z',edge],
  ['M31 0L-1 -8L4 -3Q-21 -5 -48 -16L-34 -6L-66 -9L-46 -3L-86 0L-42 3L-62 8L-31 6L-41 13L5 3L1 8Z',pink],
  ['M28 0L-14 -5L-4 -2L-46 -5L-32 -2L-76 0L-36 2L-46 5L-3 2L-10 5Z',gold],
  ['M32 0L-9 -1.8L-1 -.8L-68 0L-21 .8L-3 2.4Z',white]
 ].map(([s,c])=>[new Path2D(s),c])
 const cardPath=new Path2D('M-13 -8.5H13V8.5H-13Z')
 const glint=new Path2D('M-1 -19L2 -2.5L15 0L2 2L0 19L-2 2.5L-14 0L-2 -2Z')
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
  ctx.fillStyle=col||gold;ctx.fill(glint)
  ctx.scale(.6,.8);ctx.fillStyle=white;ctx.fill(glint)
  ctx.restore()
 }
 function drawDashFx(ctx,q){
  const t=clamp(q.t/Math.max(.01,q.dur),0,1),r=Math.sin(t*Math.PI)
  const meta=pokerSuitMeta[pokerSuit(q)]||pokerSuitMeta.heart
  ctx.save()
  ctx.translate(0,-34);ctx.rotate(q.a)
  ctx.globalAlpha*=Math.min(1,r*2)
  for(const j of [-1,1]){
   ctx.save();ctx.scale(1,j);ctx.translate(10,7);ctx.scale(r*.82,.85)
   for(const [p,c] of wingLayers){
    ctx.save();ctx.translate(-26,12);ctx.transform(1,-.15,0,.62,0,0)
    ctx.fillStyle=c===pink?meta.color:c;ctx.fill(p);ctx.restore()
   }
   ctx.restore()
  }
  for(let j=0;j<16;j++){
   const f=(j*.381+t*1.5)%1
   chip(ctx,-10-96*f,(j%2?1:-1)*(12+(j*19%28)*f),Math.PI,24*r,2.2*r,[edge,meta.color,white,gold][j%4])
  }
  ctx.restore()
 }
 function drawCardThrowFx(ctx,q,age,m){
  const suit=m?.pokerCard==='heart'?'heart':m?.pokerCard==='diamond'?'diamond':pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const big=q.act===4||m?.pokerCard==='diamond'||m?.pokerHeart
  const life=big?.28:.19
  if(age<-.07||age>=life)return
  ctx.save()
  ctx.translate(0,-34);ctx.rotate(q.a)
  if(age<0){
   const u=(age+.07)/.07
   gleam(ctx,16+16*u,0,Math.sin(u*Math.PI)*.72,meta.color)
  }else{
   const t=age/life,fade=1-t,reach=1-(1-Math.min(1,t*4))**3
   ctx.globalAlpha*=Math.min(1,fade*1.75)
   const glow=ctx.createRadialGradient(26,0,0,26,0,big?56:38)
   glow.addColorStop(0,'#fff6e8cc');glow.addColorStop(.45,meta.color+'66');glow.addColorStop(1,meta.color+'00')
   ctx.fillStyle=glow;ctx.fillRect(-30,-56,112,112)
   for(let j=0;j<(big?14:9);j++){
    const s=j%2?1:-1,f=(j*37)%17,b=s*(4+Math.sqrt(t)*(12+f*1.1))
    const px=22+t*(48+f*1.6)
    chip(ctx,px,b,s*(.08+f*.01),(10+f*.6)*fade,2.3*fade,edge)
    chip(ctx,px,b,s*(.08+f*.01),(8+f*.5)*fade,1.3*fade,j%3?meta.color:white)
   }
   gleam(ctx,26+14*reach,0,fade*fade*(big?1.55:1.15),meta.color)
  }
  ctx.restore()
 }
 function drawStaffSweep(ctx,q,age,m){
  const dur=Math.max(.18,(m.duration||.56)-(m.impact||.22))
  const t=clamp((age+.02)/(dur+.02),0,1)
  if(t>=1)return
  const fade=1-t*t
  const longMult=has(q,'poker_long_staff')?1.25:1
  const reach=95*longMult
  const suit=pokerSuit(q)
  const main=suit==='spade'?'#b66bff':'#38e88c'
  const core=suit==='spade'?'#f6e6ff':'#e0ffef'
  const rim=suit==='spade'?'#250c3d':'#0b2619'
  const heavy=q.act===4||m.pokerSpade
  const span=m.arc||1.2
  const sweep=-span+2*span*(1-(1-t)**3)
  ctx.save()
  ctx.translate(0,-28);ctx.rotate(q.a);ctx.scale(1,.68)
  ctx.globalAlpha*=fade*.95
  ctx.beginPath()
  ctx.arc(0,0,reach,Math.max(-span,sweep-1.15),sweep)
  ctx.strokeStyle=rim;ctx.lineWidth=(heavy?22:18)*fade;ctx.lineCap='round';ctx.stroke()
  ctx.strokeStyle=main;ctx.lineWidth=(heavy?13.5:11)*fade;ctx.stroke()
  ctx.strokeStyle=core;ctx.lineWidth=(heavy?5:4)*fade;ctx.stroke()
  if(heavy&&t>.22){
   const lt=clamp((t-.22)/.55,0,1),lf=1-lt
   ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(reach*(1.05+.12*lt),0)
   ctx.strokeStyle=rim;ctx.lineWidth=16*lf;ctx.stroke()
   ctx.strokeStyle=main;ctx.lineWidth=9*lf;ctx.stroke()
   ctx.strokeStyle=core;ctx.lineWidth=3.5*lf;ctx.stroke()
  }
  const sx=Math.cos(sweep)*reach,sy=Math.sin(sweep)*reach
  for(let j=0;j<(heavy?12:9);j++){
   const ang=sweep-(j*.1),rad=reach*(.72+.3*((j*29)%10)/10)
   chip(ctx,Math.cos(ang)*rad,Math.sin(ang)*rad,ang+1.5,11*fade,2.2*fade,j%2?core:main)
  }
  gleam(ctx,sx,sy,fade*(heavy?1.35:1.05),main)
  ctx.restore()
 }
 function drawOverheadSuit(ctx,q){
  const picking=q.pokerPick&&time<q.pokerPick.until
  const suit=picking?pokerPickCurrent(q):pokerSuit(q)
  const meta=pokerSuitMeta[suit]||pokerSuitMeta.heart
  const inkMap={heart:'#e6193c',diamond:'#0099ff',spade:'#5b21b6',club:'#0d9f52'}
  const inkCol=inkMap[suit]||meta.color
  const bob=Math.sin(time*(picking?11:4))*2.5
  const rad=picking?23:17
  ctx.save()
  ctx.translate(0,-130+bob)
  ctx.beginPath();ctx.arc(0,0,rad+2.5,0,Math.PI*2)
  ctx.fillStyle='#140a1e';ctx.fill()
  ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2)
  ctx.fillStyle='#fffaf0';ctx.fill()
  ctx.strokeStyle=inkCol;ctx.lineWidth=picking?3.6:2.8;ctx.stroke()
  if(picking){
   const leftFrac=clamp((q.pokerPick.until-time)/9,0,1)
   ctx.beginPath();ctx.arc(0,0,rad+4.8,-Math.PI/2,-Math.PI/2+Math.PI*2*leftFrac)
   ctx.strokeStyle='#f5cb42';ctx.lineWidth=3.5;ctx.lineCap='round';ctx.stroke()
  }
  ctx.font=(picking?'bold 29px':'bold 22px')+' system-ui,sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle='#1c0e24';ctx.lineWidth=2.2
  ctx.strokeText(meta.symbol,0,1.5)
  ctx.fillStyle=inkCol
  ctx.fillText(meta.symbol,0,1.5)
  if(picking){
   const label=meta.name.toUpperCase()
   ctx.font='900 11px system-ui,sans-serif'
   const bw=Math.max(38,ctx.measureText(label).width+14)
   ctx.fillStyle='rgba(18,10,26,0.92)'
   ctx.strokeStyle=inkCol;ctx.lineWidth=2
   ctx.beginPath();ctx.roundRect(-bw/2,rad+7,bw,17,7);ctx.fill();ctx.stroke()
   ctx.fillStyle='#fffaf0'
   ctx.fillText(label,0,rad+16)
  }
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
  if(!bf||time-bf.at>.32)return
  const fade=1-(time-bf.at)/.32
  const sx=bf.x-q.x,sy=bf.y-q.y-28
  ctx.save()
  ctx.globalAlpha*=fade*.88
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx*.5,sy*.5-36,0,-28)
  ctx.strokeStyle='#290f45';ctx.lineWidth=18*fade;ctx.lineCap='round';ctx.stroke()
  ctx.strokeStyle='#b66bff';ctx.lineWidth=10*fade;ctx.stroke()
  ctx.strokeStyle='#f3dcff';ctx.lineWidth=3.5*fade;ctx.stroke()
  ctx.restore()
 }
 function drawUnit(ctx,q,i,lift,pick){
  const row=(10-i)%8
  const effects=!pick&&!vfxReducedMotion
  const scale=.90
  const leapLift=q.pokerLeap?Math.sin(clamp((time-q.pokerLeap.start)/q.pokerLeap.dur,0,1)*Math.PI)*34:0
  ctx.save()
  ctx.translate(q.x,q.y-lift-leapLift)
  if(effects){
   drawBlinkTrail(ctx,q)
   drawClubAura(ctx,q)
   drawSpadeAura(ctx,q)
  }
  if(q.activeMove?.pokerHeart){
   const f=Math.floor(q.t*12)%8
   cell(ctx,'atk3',row,f,scale)
   if(effects)drawCardThrowFx(ctx,q,(q.t%.3),q.activeMove)
  }else if(q.act===2||q.act===3||q.act===4){
   const m=currentStrike(q),imp=Math.max(.01,m.impact||.2),rec=Math.max(.01,(m.duration||.55)-imp),age=q.t-imp
   const melee=!pokerIsRanged(q)&&!m.pokerCard
   let f
   if(melee){
    if(age<0)f=Math.min(3,Math.floor(4*q.t/imp))
    else{
     const r=clamp(age/rec,0,1)
     f=r<.34?4:r<.66?5:r<.84?6:7
    }
   }else{
    f=Math.min(7,age<0?Math.floor(4*q.t/imp):4+Math.floor(4*age/rec))
   }
   const sheet=melee?'atk2':(q.act===4?'atk3':'atk1')
   cell(ctx,sheet,row,f,scale)
   if(effects){
    if(melee&&age>=-.02)drawStaffSweep(ctx,q,age,m)
    else if(!melee)drawCardThrowFx(ctx,q,age,m)
   }
  }else if(q.act===5){
   if(effects)drawDashFx(ctx,q)
   const f=Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'dash',row,f,scale)
  }else if(q.act===6||q.act===7){
   const f=(q.act===7?8:0)+Math.min(7,Math.floor(8*q.t/Math.max(.01,q.dur)))
   cell(ctx,'reaction',row,f,scale)
  }else{
   const f=q.moving?Math.floor(q.stride*12)%12:Math.floor(time*6)%8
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
  const len=Math.min(isDiamondE?118:isHeartE?96:78,Math.hypot(a.x-a.sx,a.y-a.sy))
  const scale=isDiamondE?1.35:isHeartE?1.12:1.05
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  if(len>2){
   const trail=g.createLinearGradient(-len,0,0,0)
   trail.addColorStop(0,meta.color+'00')
   trail.addColorStop(.55,meta.color+'99')
   trail.addColorStop(1,'#fffef0')
   g.fillStyle=trail
   const w=isDiamondE?15:isHeartE?10.5:8
   g.beginPath();g.moveTo(-len,0);g.lineTo(-10,-w);g.lineTo(4,0);g.lineTo(-10,w);g.closePath();g.fill()
   g.strokeStyle=meta.edge;g.lineWidth=1.8;g.beginPath();g.moveTo(-len*.85,0);g.lineTo(-6,0);g.stroke()
   g.strokeStyle='#ffffff';g.lineWidth=2.2;g.beginPath();g.moveTo(-len*.65,0);g.lineTo(0,0);g.stroke()
  }
  g.scale(scale,scale)
  g.rotate(time*16)
  g.fillStyle='#fff9eb'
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
  spawnRing({x,y,r0:6,r1:big?44:30,width:big?4.2:3,color:meta.color,fill:meta.color+'24',sy:1,life:.22,ground:false})
  for(let i=0;i<(big?12:8);i++){
   const sa=angle+Math.PI+(Math.random()-.5)*2.4
   const spd=(big?145:105)+Math.random()*115
   spawnParticle({x,y,vx:Math.cos(sa)*spd,vy:Math.sin(sa)*spd-12,size:big?3.6:2.8,len:big?16:11,color:i%3===0?'#fff9eb':i%3===1?meta.color:'#f5cb42',life:.24,shape:'diamond',glow:true})
  }
 }
 return {drawUnit,portrait,drawCardProjectile,cardImpact}
})()
