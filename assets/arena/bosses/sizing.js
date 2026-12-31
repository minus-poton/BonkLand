const arenaBossSize = Object.freeze({
  'wild-boar': Object.freeze({scale:79*1.5/130,radius:29*1.5,halfSegment:55,detect:240}),
  'mushroom-king': Object.freeze({scale:79*3/196,radius:29*3,halfSegment:0})
})

function arenaBossTouches(id,x,y,angle,targetX,targetY,targetRadius=0,travel=0){
  const {radius,halfSegment}=arenaBossSize[id]
  const dx=targetX-x,dy=targetY-y,ux=Math.cos(angle),uy=Math.sin(angle)
  const projected=Math.max(-halfSegment,Math.min(halfSegment+travel,dx*ux+dy*uy))
  return (dx-projected*ux)**2+(dy-projected*uy)**2<=(radius+targetRadius)**2+1e-8
}

function drawSizedBoss(ctx,id,state,progress,x,y,angle=0,elapsed=0){
  const {scale,radius,halfSegment}=arenaBossSize[id]
  const octant=(Math.round(angle*4/Math.PI)%8+8)%8
  const dir=id==='wild-boar'?[0,1,2,1,0,-1,-2,-1][octant]:0
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle='rgba(12,34,28,.48)'
  ctx.beginPath()
  ctx.ellipse(0,0,radius+halfSegment*(.7-.29*Math.abs(dir)),radius*(.26+.13*Math.abs(dir)),0,0,Math.PI*2)
  ctx.fill()
  if(state==='windup'||state==='charge')drawBossFX(ctx,state,0,0,elapsed,angle,scale)
  ctx.scale(scale,scale)
  ctx.translate(-160,-240)
  drawArenaBoss(ctx,id,state,progress,Math.cos(angle)<0,dir)
  ctx.restore()
}

function drawSizedBossImpact(ctx,id,type,x,y,t,angle=0){
  drawBossFX(ctx,type,x,y,t,angle,arenaBossSize[id].scale)
}
