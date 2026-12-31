globalThis.bonkGuide=(()=>{
 const art={}
 function load(){
  if(art.king)return
  for(const [key,name] of Object.entries({king:'mushroom-king-guide',arrow:'guide-arrow',danger:'danger-warning'})){
   const img=art[key]=new Image()
   img.decoding='async'
   if(key==='king')img.onerror=()=>{img.onerror=null;img.src='assets/arena/bosses/mushroom-king/idle/00.png'}
   img.src='assets/ui/guidance/'+name+'.webp'
  }
 }
 let last,seen,tip,zoneAt,control
 function reset(){
  load()
  last=new Map()
  seen=new WeakMap()
  tip=null
  zoneAt=-Infinity
  control=''
 }
 function hint(label,color='#ffe08b',id=null,priority=1){
  if(!ready||pause||!p?.hp||choosing||matchMode==='ffa'&&time>=360)return
  if(time-(last.get(label)??-Infinity)<(priority===0?5:1.2)||tip&&time<tip.end&&tip.priority>priority)return
  last.set(label,time)
  tip={label,color,priority,end:time+1}
  if(id&&!vfxReducedMotion)document.getElementById(id)?.animate?.([{outline:'2px solid transparent'},{outline:'3px solid '+color},{outline:'2px solid transparent'}],{duration:430})
 }
 function contact(m,full){
  const prior=seen.get(m)
  seen.set(m,time)
  if(time-prior<.3)return
  if(full)hint('Túi đầy','#ffd96c','pocket',0)
  else hint('Đã đầy máu','#afff9d',null,0)
 }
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
 function trail(o,x,y,r,start,end){
  const pulse=vfxReducedMotion?.55:.49+.21*Math.cos(5*Math.PI*(time-o.t))
  g.save();g.translate(x,y);g.rotate(o.a)
  g.beginPath();g.roundRect(start-r,-r,end-start+2*r,2*r,r)
  g.globalAlpha*=pulse
  g.fillStyle='#bb091c';g.fill()
  g.restore()
 }
 function windup(o,travel,wall){
  if(!p.hp||pause||choosing||o.x<camX||o.x>camX+1200||o.y<camY||o.y>camY+800)return
  const size=arenaBossSize[o.id]
  trail(o,o.x,o.y,size.radius+29*bodyScale(p),-size.halfSegment,Math.min(travel,wall(o,travel))+size.halfSegment)
 }
 function boar(o,travel,wall){
  const x=o.x-camX,y=o.y-camY
  const inside=x>=0&&y>=0&&x<=1200&&y<=800
  if(inside){
   if(o.state!=='windup')return false
   danger(clamp(x,28,1172),Math.max(30,y-180))
   return true
  }
  const dx=Math.cos(o.a),dy=Math.sin(o.a)
  if(x<0&&dx<=0||x>1200&&dx>=0||y<0&&dy<=0||y>800&&dy>=0)return false
  const size=arenaBossSize[o.id],r=size.radius+29*bodyScale(p)
  const leftToRun=travel-(o.state==='charge'?o.travel:0)
  const length=Math.min(leftToRun,wall(o,leftToRun))+size.halfSegment
  if(!crosses(x,y,dx,dy,length,r))return false
  if(Math.hypot(x-clamp(x,0,1200),y-clamp(y,0,800))<=160)trail(o,x,y,r,-size.halfSegment,length)
  danger(...edge(x,y))
  return true
 }
 function zone(){
  if(matchMode!=='ffa'||time<115||time>=300||time-zoneAt<8)return
  const u=Math.min(1,(time+5-120)/180),x=Math.floor((W-24)*.5*u),y=Math.floor((H-16)*.5*u)
  if(x>left&&Math.min(p.x,W*T-p.x)<x*T+18||y>topRow&&Math.min(p.y,H*T-p.y)<y*T+18){
   encounterSfx.play('zone',p,.47,3000)
   hint('Bo sắp thu','#ff966a',null,2)
   zoneAt=time
  }
 }
 function draw(actors,travel,wall,activeKing,herd){
  if(!p.hp||pause||choosing||matchMode==='ffa'&&time>=360)return
  let nearest=null,best=Infinity,warning=false
  if(herd){
   const tailX=herd.runners.reduce((x,o)=>o.done?x:herd.sign>0?Math.min(x,o.x):Math.max(x,o.x),herd.sign>0?Infinity:-Infinity)
   const edgeX=tailX<camX?0:tailX>camX+1200?1200:herd.sign>0?0:1200
   const [x,y]=edge(edgeX,herd.y-camY)
   danger(x,y)
   g.save()
   g.font='bold 20px sans-serif';g.textAlign=x<600?'left':'right';g.lineWidth=4;g.strokeStyle='#57191b';g.fillStyle='#ffe08b'
   const label=herd.sign>0?'Đàn lợn rừng →':'← Đàn lợn rừng',tx=x+(x<600?31:-31)
   g.strokeText(label,tx,y+6);g.fillText(label,tx,y+6)
   g.restore()
   warning=true
  }
  g.save()
  for(const o of actors){
   if(!o.hp||o.remove)continue
   if(o.id==='wild-boar'&&(o.state==='windup'||o.state==='charge'))warning=boar(o,travel,wall)||warning
   if(!activeKing(o))continue
   const dx=o.x-p.x,dy=o.y-p.y
   if((dx/1200)**2+(dy/800)**2>1||Math.abs(o.x-camX-600)<=600&&Math.abs(o.y-camY-400)<=400)continue
   if(dx*dx+dy*dy<best){nearest=o;best=dx*dx+dy*dy}
  }
  if(nearest&&!warning)king(nearest)
  zone()
  const current=time<p.paralyzeUntil?'Tê liệt':time<p.stunUntil?'Choáng':time<p.rootUntil?'Trói':''
  if(current&&current!==control)hint(current,'#e5aaff',null,2)
  control=current
  if(tip&&tip.end>time){
   const fade=tip.end-time
   const x=clamp(p.x-camX,145,1055),y=clamp(p.y-camY-155*bodyScale(p)+(vfxReducedMotion?0:fade*16),90,670)
   g.globalAlpha=Math.min(1,fade*5);g.lineJoin='round';g.lineWidth=5
   g.textAlign='center';g.font='bold 23px sans-serif';g.strokeStyle='#182215';g.fillStyle=tip.color
   g.strokeText(tip.label,x,y);g.fillText(tip.label,x,y)
  }
  g.restore()
 }
 return {reset,hint,contact,draw,windup}
})()
