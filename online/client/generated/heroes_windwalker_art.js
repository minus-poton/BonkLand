// GENERATED render-only adaptation from pinned Balance V2 + IQ bot 4b408fb-0cc826e; do not edit.
const windArt=(()=>{
 const images=heroSpriteRegistry.windwalker.actions,fan=loadSprite("heroes/windwalker/fan.png")
 customSpriteImages.push(fan)
 const buffers=new Map()
 function sound(q,key){
  if(!sfxReady()||q!==p&&(!inView(q,100)||!visible(q,p)))return
  if(!buffers.has(key))buffers.set(key,fetch('heroes/windwalker/'+key+'.wav').then(r=>r.arrayBuffer()).then(b=>sfxCtx.decodeAudioData(b)).catch(()=>null))
  const token=q.contacts
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||token!==q.contacts)return
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
   src.buffer=buf
   gain.gain.value=q===p?.56:.19
   src.connect(gain).connect(sfxMaster)
   src.start()
  })
 }
const {sin,cos,atan2,hypot,PI}=Math,cl=x=>Math.max(0,Math.min(1,x))
function spin(g,t,large,front){
 let K=large,phase=t*15
 g.save();g.scale(K,K)
 function stripe(start,span,width,color,offset,alpha){
 g.fillStyle=color;g.globalAlpha=alpha;g.beginPath()
 for(let sign of [1,-1])for(let j=0;j<=32;j++){
 let r=sign===1?j/32:1-j/32,h=start+r*span,p=h*17-phase+offset,R=10+56*h*h+6*sin(h*8+t*8)
 let x=R*cos(p)+12*sin(5*h-4*t)*h,y=-147*h+R*.26*sin(p)
 g.lineTo(x,y+sign*width*sin(PI*r)*(.55+h*.6))}
 g.closePath();g.fill()}
 if(!front){
 g.globalAlpha=.25;g.fillStyle='#486936';g.beginPath();g.ellipse(0,0,39,10,0,0,7);g.fill()
 let fill=g.createLinearGradient(0,-146,0,0);fill.addColorStop(0,'#d3fff2');fill.addColorStop(.6,'#5bdfcc');fill.addColorStop(1,'#efffdd')
 g.fillStyle=fill;g.beginPath();g.moveTo(-66,-143);g.quadraticCurveTo(-20,-84,-8,-2);g.lineTo(9,-2);g.quadraticCurveTo(24,-86,64,-143);g.closePath();g.fill()}
 for(let j=0;j<9;j++){
 let h=(j*.121+t*.33)%1,p=h*17-phase+2,R=23+56*h*h
 if((sin(p)>0)!==front)continue
 g.save();g.translate(R*cos(p),-150*h+16*sin(p));g.rotate(p+2*h);g.globalAlpha=sin(PI*h)**.5
 g.fillStyle=j%3?'#49751f':'#bc872f';g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(0,-10,10,-2);g.quadraticCurveTo(2,8,-10,0);g.fill();g.fillStyle=j%3?'#c5ed62':'#ffe585';g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(1,-8,9,-2);g.fill();g.restore()}
 for(let j=-4;j<5;j++){
 let a=(phase+j*PI*2+(front?0:PI))/17
 let l=Math.max(a,0),r=Math.min(1.045,a+.183)
 if(r<=l)continue
 let span=r-l,w=front?7:4
 stripe(l,span,w*1.7,'#bcffef',0,.32)
 stripe(l,span,w,'#198871',0,front?.78:.38)
 stripe(l+.003,span*.98,w*.79,'#fcfff1',0,front?1:.73)
 stripe(l+.04,span*.67,w*.28,'#ffffff',.65,.92)}
 g.restore()
}
function wind(g,i,age,from,to,duration,hitAt=null,reduced=false){
const t=age*60,D=60*duration,H=hitAt==null?Infinity:hitAt*60,end=Math.min(D,H)
if(t<0||t>end+19)return
const s=Math.sin,c=Math.cos,cl=v=>Math.max(0,Math.min(1,v)),dx=to.x-from.x,dy=to.y-from.y,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx)
const white='#fffff3',mist='#cbffed',jade='#258d77'
function band(fn,w,color,alpha=1,start=0,stop=1,N=25){
 g.save();g.globalAlpha*=alpha;g.fillStyle=color;g.beginPath()
 for(let side of [1,-1])for(let j=0;j<=N;j++){
 let u=side>0?j/N:1-j/N,k=start+u*(stop-start),[x,y]=fn(k),[r,b]=fn(k+.001),q=side*w*s(Math.PI*u)*(.5+u)/Math.max(.0001,Math.hypot(r-x,b-y))
 g.lineTo(x+(b-y)*q,y-(r-x)*q)}
 g.closePath();g.fill();g.restore()}
function air(fn,w){
 band(fn,w*2.7,'#9ef8de',.22)
 band(fn,w*1.14,jade,.76,.12,.96)
 band(fn,w,white,.98,.04,.92)
 band(fn,w*.39,white,1,.93,1)}
function leaf(x,y,theta,r,j){
 g.save();g.translate(x,y);g.rotate(theta);g.scale(r,r*(.35+.65*Math.abs(c(t*.41+j))))
 g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.18,-1,1,-.17);g.quadraticCurveTo(.26,.85,-1,0)
 g.fillStyle=j%3?'#38681f':'#997021';g.fill();g.lineWidth=.12;g.strokeStyle='#34521c';g.stroke()
 g.beginPath();g.moveTo(-.88,0);g.quadraticCurveTo(-.13,-.81,.91,-.17);g.fillStyle=j%3?'#b6e444':'#ffea79';g.fill();g.restore()}
g.save();g.translate(from.x,from.y)
if(!reduced)for(let j=1;j<13;j++){
 let f=(j+.36*s(j*41))/14,u=t-f*D
 if(u< -4||u>16||f*D>end)continue
 let v=cl((u+4)/20),k=s(Math.PI*v)
 g.save();g.translate(dx*f,dy*f+75-from.y*(1-f)+s(18*j)*18);g.globalAlpha*=k*.59
 for(let m=-1;m<=1;m++){
 let r=15+6*c(27*j+m)
 band(p=>[m*5+p*(dx/L*17*k+m*6),-r*p*(1-.29*k)+dy/L*22*p*p*k],1.55,m===1?'#e7ed83':'#608721',1,0,1,6)}
 g.restore()}
g.rotate(a)
let p=Math.min(t,end)/D,X=L*p,tail=Math.min(X,240+i*50),q=cl((t-end)/15),A=cl(t/4)*(1-q),b=i===2?1.28:1
g.save();g.globalAlpha*=1-q
g.translate(X+q*48,0);g.scale(1,i===1?-1:1)
const gust=(u,j)=>[-tail*(1-u),A*b*((j-1)*19+17*s(5*u-t*.21+j*.8)+32*(u-.5))]
if(t>0){
for(let j=0;j<(i===2?5:3);j++){
 let fn=u=>gust(u,j-(i===2?1:0))
 band(fn,9,mist,.19,0,1)
 band(fn,1.7,white,.92,.06*j,.66+.08*c(t*.24+j))
 band(fn,1.1,mist,1,.73,.97)}
g.save();g.scale(A*b,A*b)
if(i===0){
 air(u=>[-160+171*u+39*s(3.7*u),-52+95*u-19*s(5*u+t*.16)],4.6)
 band(u=>[-98+128*u-40*u*u*u, -49+95*u+9*c(5*u)],1.6,white)
}else if(i===1){
 const curl=u=>{let r=50-42*u,h=1.8-6.2*u;return [-23+1.32*r*c(h)-121*(1-u)**4,r*s(h)]}
 air(curl,4.4);band(u=>{let[x,y]=curl(u);return[x+10,y+9]},1.4,white,.94,0,.55)
}else{
 for(let side of [1,-1]){
 let flow=u=>[-152+174*u+18*s(u*4),side*(19+26*s(3*u+.2)+13*s(t*.23+u*5))]
 air(flow,4.6);band(u=>{let[x,y]=flow(u);return[x-25,y+side*9]},1.5,white)}
 air(u=>[-186+209*u,14*s(u*6-t*.27)],3.6)}
g.restore()
if(!reduced)for(let j=0;j<6+i*2;j++){
 let u=(j*.618+t*.018)%1,[x,y]=gust(u,(j%4)-.5)
 leaf(x,y+12*s(t*.38+j),s(j*5+t*.32)*1.5,(7+5*s(j*4)**2)*s(Math.PI*u)**.55*A,j)}
}
g.restore()
if(t>=H){
 let u=cl((t-H)/19),r=Math.sqrt(u);g.translate(X,0);g.globalAlpha*=1-u
 for(let j of [-1,1]){
 air(v=>[-65+v*128+r*34,j*(r*77*s(v*2.7)+5)],4*(1-u))
 if(!reduced)for(let m=0;m<3;m++)leaf(r*(m*53-36),j*r*(48+14*m)+u*u*33,j*(m+t*.25),9*(1-u),m)}
 if(u<.23)band(v=>[(v-.5)*60,(v-.5)*84],8*(1-u/.23),white)}
g.restore()
}
 const paths=[],reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function frame(g,id,i,j,x,y,size,sy=1){
  const img=images[id],w=id>=2&&id<=4||id===8?160:128
  if(!img.naturalWidth)return
  g.drawImage(img,w*j,128*((10-i)%8),w,128,x-size*w/256,y-size*(w===160?109.5:107)*sy/128,size*w/128,size*sy)
 }
 function portrait(g,i,x,y,size){frame(g,0,i,0,x,y,size*1.23)}
 function unit(g,q,i,lift,u,sy){
  let id=q.act,j=0
  const flying=q.act<5&&arrows.find(a=>a.owner===q&&a.move.wind==='E')
  if(flying){id=8;j=Math.min(6,Math.floor((time-flying.windStart)*20))}
  else if(id===1){if(q.moving)j=Math.floor(q.stride*12)%12;else id=0}
  else if(id>=2&&id<=4){
   const move=currentStrike(q),f=[8,7,11][id-2],count=images[id].naturalWidth/160
   j=Math.min(count-1,Math.floor(q.t<move.impact?f*q.t/move.impact:f+(count-f)*(q.t-move.impact)/(move.duration-move.impact)))
  }else if(id<=7)j=Math.floor(10*u)
  else id=0
  frame(g,id,i,j,q.x,q.y-lift,102,id===0?sy:1)
 }
 function path(a){
  const q=a.owner
  if(!q.hp||q.profile.deaths!==a.windLife)return
  if(!a.refund&&(q.act===5||q.stompDashDur>0)&&dist(q,a)<46&&has(q,'wind_ngu')){
   q.stamina=Math.min(maxStamina(q),q.stamina+1);a.refund=true
  }
  if(has(q,'wind_du')&&(!a.lastWind||dist(a,a.lastWind)>=18)){
   a.lastWind={x:a.x,y:a.y,until:time+1.5,owner:q,angle:a.angle,phase:a.windStart}
   paths.push(a.lastWind)
   if(paths.length>320)paths.shift()
  }
 }
 function tick(){
  while(paths.length&&paths[0].until<=time)paths.shift()
  for(const v of paths)for(const q of units)if(q!==v.owner&&q.hp&&dist(q,v)<35&&!controlImmuneAt(q,time))q.windSlowUntil=Math.min(v.until,time+.05)
 }
 function ground(g){
  g.save()
  g.lineCap='round'
  for(const v of paths){
   g.save()
   g.translate(v.x,v.y);g.rotate(v.angle)
   const fade=cl((v.until-time)*3),phase=12*(v.until-v.phase)
   g.globalAlpha=.17*fade
   g.fillStyle='#64debe';g.fillRect(-10,-17,20,34)
   for(let i of [-1,1]){
    const y=9*i+sin(phase)*4
    g.globalAlpha=.7*fade;g.strokeStyle=i>0?'#f1fff0':'#388b66';g.lineWidth=1.6
    g.beginPath();g.moveTo(-10,y);g.quadraticCurveTo(3,y+3*i,12,y-2*cos(phase));g.stroke()
   }
   if(sin(phase*3)>.4){
    g.rotate(phase+.5);g.fillStyle='#497928';g.beginPath();g.ellipse(0,0,6,2.4,0,0,7);g.fill()
   }
   g.restore()
  }
  g.restore()
 }
 function impact(a,q){
  sound(a.owner,'hit'+(a.move.wind==='Q'?3:a.move.wind==='E'?a.returning?5:4:a.comboStep-2))
  groveBurst(q.x,q.y-29,'leaf',a.angle,30)
 }
 function projectile(g,a){
  if(!inView(a,150))return
  const t=Math.max(0,time-a.windStart),k=a.move.wind
  g.save();g.translate(a.x,a.y)
  if(k==='Q'){
   const phase=reduced.matches?0:t%1.25
   for(const front of [false,true])spin(g,phase,.51,front)
  }else if(k==='E'){
   g.translate(0,-31);g.rotate(a.angle)
   g.scale(.65,.65)
   for(let j of [-1,1]){
    g.save();g.scale(1,j);g.fillStyle=a.returning?'#adfff0':'#fbfff5';g.beginPath();g.moveTo(12,-27);g.quadraticCurveTo(-42,-25,-108,-3);g.quadraticCurveTo(-40,-17,12,-27);g.fill();g.restore()
   }
   if(!reduced.matches)g.rotate(t*19)
   if(fan.naturalWidth)g.drawImage(fan,-36,-28,72,52)
  }else{
   g.translate(0,-a.visualY);g.rotate(a.angle);g.scale(.43,.43)
   const age=Math.max(.045,t),x=age*a.speed/.43
   wind(g,a.comboStep-2,age,{x:-x,y:0},{x:0,y:0},age,null,reduced.matches)
  }
  g.restore()
 }
 return {portrait,unit,projectile,path,ground,tick,impact,sound,netLoad(v){paths.splice(0,paths.length,...v)},reset(){paths.length=0}}
})()
