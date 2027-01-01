drawSizedBoss=function(ctx,id,state,progress,x,y,angle=0,elapsed=0){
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
FruitTree.draw=function(c,o,t){
  const paint=FruitTree.paint
  const dt=t-o.last
  if(o.hp||dt<=2)paint(c,'tree',o.x,o.y,t,o.hp,dt)
  else if(dt<3){
   c.save();c.globalAlpha*=3-dt
   paint(c,'tree',o.x,o.y,t,0,dt)
   c.restore()
  }
  if(o.hp)paint(c,'bar',o.x,o.y-224,t,o.hp)
  if(dt>=0&&dt<(o.hp?.39:.76))paint(c,o.hp?'hit':'break',o.x,o.y,dt)
  for(const f of o.fruit){
   if(f.taken){if(t-f.picked<.65)paint(c,'heal',f.owner.x,f.owner.y,t-f.picked,f.amount);continue}
   const u=Math.min(1,(t-f.start)/f.duration)
   if(u<1)paint(c,'apple',f.sx+(f.x-f.sx)*u,f.sy+(f.y-23-f.sy)*u-328*u*(1-u),t)
   else paint(c,'fruit',f.x,f.y,t-f.start)
  }
 }
const onlineForestVisual=(()=>{
 const art={},boarWarnings=[]
 let zoneAt=-Infinity
 function load(){
  if(art.king)return
  for(const [key,name] of Object.entries({king:'mushroom-king-guide',arrow:'guide-arrow',danger:'danger-warning'})){
   const img=art[key]=new Image()
   img.decoding='async'
   if(key==='king')img.onerror=()=>{img.onerror=null;img.src='assets/arena/bosses/mushroom-king/idle/00.png'}
   img.src='assets/ui/guidance/'+name+'.webp'
  }
 }
 load()
 function reset(){zoneAt=-Infinity;boarWarnings.length=0}
 function begin(){boarWarnings.length=0}
 function warning(o,r,start,end){boarWarnings.push({o,r,start,end})}
 function prepare(){return Promise.all([boarCoat.decode(),boarViews.decode()])}
 function edge(x,y){
  const dx=x-600,dy=y-400,k=1/Math.max(Math.abs(dx)/548,Math.abs(dy)/340)
  let ex=600+dx*k,ey=400+dy*k
  if(ex<242&&ey<220||ex>916&&ey<320){
   if(ey<=61)ex=clamp(ex,242,916)
   else ey=ex<242?220:320
  }
  if(ey>640){
   if(touchActive)ey=610
   else if(ex>390&&ex<850)ey=665
  }
  return [ex,ey]
 }
 function danger(x,y){
  if(art.danger.naturalWidth){g.drawImage(art.danger,x-25,y-25,50,50);return}
  g.save();g.translate(x,y);g.lineJoin='round'
  g.beginPath();g.moveTo(0,-22);g.lineTo(23,18);g.lineTo(-23,18);g.closePath()
  g.lineWidth=5;g.strokeStyle='#57191b';g.stroke();g.fillStyle='#e52a2d';g.fill()
  g.fillStyle='#fff';g.font='900 29px sans-serif';g.textAlign='center';g.fillText('!',0,13);g.restore()
 }
 function king(o){
  const [x,y]=edge(o.x-camX,o.y-camY)
  const angle=Math.atan2(o.y-p.y,o.x-p.x)
  g.save();g.translate(x,y)
  if(art.king.naturalWidth)g.drawImage(art.king,-23,-23,46,46)
  g.rotate(angle)
  if(art.arrow.naturalWidth)g.drawImage(art.arrow,22,-13,26,26)
  else{
   g.beginPath();g.moveTo(25,-11);g.lineTo(46,0);g.lineTo(25,11);g.lineTo(29,0);g.closePath()
   g.lineWidth=3;g.strokeStyle='#55290c';g.stroke();g.fillStyle='#ffda51';g.fill()
  }
  g.restore()
 }
 function crosses(x,y,dx,dy,length,r){
  let lo=0,hi=length
  for(const [v,d,max] of [[x,dx,1200],[y,dy,800]]){
   if(Math.abs(d)<1e-8){if(v< -r||v>max+r)return false;continue}
   const a=(-r-v)/d,b=(max+r-v)/d
   lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
  }
  return hi>=lo
 }
 function boar({o,r,end}){
  const x=o.x-camX,y=o.y-camY,dx=Math.cos(o.a),dy=Math.sin(o.a)
  if(x>=0&&y>=0&&x<=1200&&y<=800){danger(clamp(x,28,1172),Math.max(30,y-180));return true}
  if(x<0&&dx<=0||x>1200&&dx>=0||y<0&&dy<=0||y>800&&dy>=0)return false
  if(!crosses(x,y,dx,dy,end,r))return false
  danger(...edge(x,y));return true
 }
 function zone(){
  if(time<115||time>=300||time-zoneAt<8)return
  const u=Math.min(1,(time+5-120)/180),x=Math.floor((W-24)*.5*u),y=Math.floor((H-16)*.5*u)
  if(x>left&&Math.min(p.x,W*T-p.x)<x*T+18||y>topRow&&Math.min(p.y,H*T-p.y)<y*T+18){
   onlineCraterAudio?.play('zone',p,.47,3000)
   zoneAt=time
  }
 }
 function draw(frame,forest){
  if(!p?.hp||pause||choosing||frame.phase!=='match')return
  g.save()
  if(forest){
   let warned=false,nearest=null,best=Infinity
   for(const v of boarWarnings)warned=boar(v)||warned
   for(const o of frame.kingRadar||[]){
    const dx=o.x-p.x,dy=o.y-p.y
    if((dx/1200)**2+(dy/800)**2>1||Math.abs(o.x-camX-600)<=600&&Math.abs(o.y-camY-400)<=400)continue
    if(dx*dx+dy*dy<best){nearest=o;best=dx*dx+dy*dy}
   }
   if(nearest&&!warned)king(nearest)
  }
  zone()
  const fade=1-(time-zoneAt)
  if(fade>0){
   const x=clamp(p.x-camX,145,1055),y=clamp(p.y-camY-155*bodyScale(p)+(vfxReducedMotion?0:fade*16),90,670)
   g.globalAlpha=Math.min(1,fade*5);g.lineJoin='round';g.lineWidth=5
   g.textAlign='center';g.font='bold 23px sans-serif';g.strokeStyle='#182215';g.fillStyle='#ff966a'
   g.strokeText('Bo sắp thu',x,y);g.fillText('Bo sắp thu',x,y)
  }
  g.restore()
 }
 return {prepare,reset,begin,warning,draw}
})()
