const boarCoat=new Image()
boarCoat.src=new URL('boar-coat.png',document.currentScript.src).href
const boarViews=new Image()
boarViews.src=new URL('boar-views.png',document.currentScript.src).href
const boarPoses={
 2:[312,296,125,65,.365,[[231,396,0,1,'M190 400L259 400L262 528H172Z'],[396,396,0,-1,'M366 400L439 400V530H363Z']]],
 1:[934,314,117,62,.39,[[767,362,1,-1,'M704 329L801 342L819 460H706Z'],[1012,441,0,-1,'M970 414L1032 439L1079 499H963Z'],[884,400,0,1,'M844 398L928 399L949 533H822Z']]],
 '-1':[942,948,125,64,.38,[[817,1041,1,-1,'M795 1030L849 1007L857 1141H784Z'],[1044,977,0,1,'M1017 975L1084 968L1099 1084H1014Z'],[910,1050,1,1,'M859 1044L951 1044L961 1192H849Z']]],
 '-2':[313,934,126,65,.355,[[233,1058,1,1,'M174 1024L272 1037V1175H173Z'],[389,1058,1,-1,'M348 1037L449 1022V1175H350Z']]]
}
function boarLayers(pose){
 const [cx,cy,,,scale,legs]=pose
 const layer=()=>{
  const cv=document.createElement('canvas')
  cv.width=cv.height=540
  const ctx=cv.getContext('2d')
  ctx.translate(270-cx,270-cy)
  return ctx
 }
 const body=layer()
 body.drawImage(boarViews,0,0)
 for(const leg of legs){
  const ctx=layer(),mask=new Path2D(leg[4])
  ctx.clip(mask);ctx.drawImage(boarViews,0,0)
  leg[5]=ctx.canvas
  body.globalCompositeOperation='destination-out'
  body.save()
  body.beginPath()
  body.rect(leg[0]-105,leg[1]+20,210,200)
  body.clip()
  body.fill(mask)
  body.restore()
 }
 return body.canvas
}
function drawBoarView(c,dir,t,state,star){
 const pose=boarPoses[dir], [cx,cy,top,down,scale,legs]=pose
 const body=pose[6]??=boarLayers(pose)
 const run=state==='charge',walk=state==='walk',paw=state==='windup',stun=state==='stun'
 const a=t*Math.PI*2,side=Math.abs(dir)===1
 const bob=run?-6+5*Math.cos(2*a-1):walk?-2*Math.cos(2*a):paw?3+2*Math.sin(a):2*Math.sin(a)
 c.save()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.translate(stun?4*Math.sin(a):0,-down+bob+(paw?4:0))
 c.scale(scale,scale)
 c.translate(-cx,-cy)
 for(const [x,y,rear,sign,,sprite] of legs){
  const v=(t+(rear?run?.5:.32:0)+(sign<0?run?.145:.5:0))%1
  const scrape=paw&&sign>0&&(!rear||dir<0)
  const step=run?Math.cos(v*6.283)*.53:walk?Math.cos(v*6.283)*.28:scrape?.22*Math.sin(a):0
  const lift=Math.max(0,-Math.sin(v*6.283))*(run?30:walk?17:scrape?15:0)
  c.save()
  c.translate(x,y+6)
  c.rotate(side?-step:sign*step*.24)
  c.scale(1,Math.max(.59,1+(-bob/scale-lift+(side?0:step*dir*19))/114))
  c.drawImage(sprite,cx-270-x,cy-270-y-6)
  c.restore()
 }
 c.translate(cx,cy)
 c.rotate(side?(paw?.036:run?.022*Math.sin(a):stun?.04*Math.sin(a):0)*dir:.012*Math.sin(a))
 c.drawImage(body,-270,-270)
 c.restore()
 if(stun)for(let i=0;i<3;i++){const z=a+i*2*Math.PI/3;star(43*Math.cos(z),-top-13+9*Math.sin(z),.8,z)}
}
function drawArenaBoss(c,boss,state,t,left=false,dir=0){
const ink='#301620',gold='#ffb21c',sun='#fff298',red='#e52135',dark='#92142b',milk='#fff4d0',tan='#da925c',fur='#a74324',mane='#56212a',pink='#fe8370',pi=Math.PI,{sin,cos}=Math
function part(x,y,r,f,s=1,v=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,v);f();c.restore()}
function fill(p,a,w=3){if(a){c.fillStyle=a;c.fill(p)}if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}}
function p(d,a,w){fill(new Path2D(d),a,w)}
function e(x,y,r,h,a,w,r0=0){let q=new Path2D();q.ellipse(x,y,r,h,r0,0,2*pi);fill(q,a,w)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function star(x,y,s,r=0){part(x,y,r,()=>p('M0 -12 L3 -4 12 0 3 4 0 12 -3 4 -12 0 -3 -4Z',sun,1.2),s,s)}
function crown(){p('M-30 -29 L-12 -18 0 -37 12 -18 30 -29 23 0 Q0 -7 -23 0Z',grad(-33,0,sun,gold,'#da6513'))
for(let i of [-1,0,1])e(i*29,i?-29:-38,4,4,sun,2)
p('M-24 -5 Q0 -12 24 -5 L24 2 Q0 -4 -24 2Z',gold,2)
p('M0 -27 L9 -16 0 -6 -9 -16Z',red,2);e(-2,-19,2,3,'white',0)}
function spore(x,y,r,s){part(x,y,r,()=>{e(0,2,6,8,milk,2);p('M-12 0 Q-12 -13 0 -13 Q12 -13 12 0 Q0 4 -12 0Z',red,2);e(-3,-8,4,3,milk,0)},s,s)}
c.save();c.lineJoin=c.lineCap='round';c.translate(160,240);if(left)c.scale(-1,1)
let a=t*2*pi,b=sin(a),h=sin(t*pi),hit=state==='hit',drop=state==='drop',dead=state==='death'
if(boss==='mushroom-king'){
let u=dead?Math.max(0,(t-.38)/.62):drop?Math.max(0,(t-.24)/.76):0
let jump=dead?0:drop?-21*sin(pi*u):0
if(!dead||!u)part(hit?8*sin(a*2)*h:drop?5*sin(a*3)*h:0,jump,0,()=>{
let lift=dead?18*sin(t*10):hit?19*h:drop?8*sin(a*3):4*b
p('M-40 -71 Q-53 -19 -86 -8 Q-54 6 0 -5 Q54 6 86 -8 Q53 -19 40 -71Z',grad(-65,0,red,dark),4)
for(let i of [-1,1])part(0,0,0,()=>{
p('M36 -47 Q46 -14 79 -12 Q93 -10 84 -3 Q48 4 33 -13Z',milk)
e(25,-9,18,9,'#8c4230',3,-.15)
},i,1)
p('M-36 -90 C-29 -46 -56 -36 -37 -17 Q0 5 37 -17 C56 -36 29 -46 36 -90Z',grad(-73,-12,tan,milk,'#efbc7d'),4)
for(let i of [-1,1])part(0,0,0,()=>{
e(36,-42,9,9,gold);e(36,-42,5,5,red,1.5)
part(54,-31-lift*.25+(drop?-24*h:3*b),-.3,()=>{e(0,0,14,14,tan);e(1,-3,12,10,milk,1.7);p('M-6 -9 L-6 -5 M1 -11 L1 -6',null,1.5);e(-9,2,6,5,milk,2)})
},i,1)
part(0,lift*.44,0,()=>{
for(let i of [-1,1])part(0,0,0,()=>{
if(hit||dead)p('M21 -60 L9 -55 21 -52',null,4)
else{e(14,-54,6,9,ink,0);e(12,-56,2,3,'white',0);p('M4 -57 L24 -66',null,5)}
e(25,-47,5,2,'#ee8870',0)
},i,1)
if(hit||drop||dead){e(0,-36,10,10,ink,2);e(0,-31,7,4,red,0)}else p('M-9 -35 Q0 -43 9 -35',null,3)
})
part(0,-86+lift,hit?-.24*h:drop?.12*sin(a*3):.025*b,()=>{
e(0,0,83,16,'#b4593c',4)
for(let i=-4;i<=4;i++)p('M'+(i*11)+' -5 L'+(i*18)+' '+(14-Math.abs(i)*2),null,1.5)
p('M-85 1 C-97 -26 -54 -75 0 -73 C54 -75 97 -26 85 1 Q0 -19 -85 1Z',grad(-70,0,'#ff8753',red,dark),4)
for(let i of [-1,1])part(0,0,0,()=>{e(47,-42,16,10,milk,0,.49);e(71,-21,6,4,milk,0,.6)},i,1)
e(0,-28,17,10,milk,0);e(-31,-56,12,3,'#fff9cf',0,-.45)
part(0,-65-(hit?23*h:0),hit?.42*h:.04*b,crown)
})
})
if(u>0){if(dead){c.globalAlpha=1-u;part(0,-110-94*u+174*u*u,5*u,crown);for(let i=0;i<10;i++)e(75*cos(i*2.4)*u,-71+49*sin(i*2.4)*u,27*(1-u),24*(1-u),milk,0)}
for(let i=0;i<(dead?12:4);i++){let d=i%2?1:-1,k=(i*7%13)/13;spore(d*(20+(20+88*k)*u),-75-(300-215*k)*u+(369-215*k)*u*u,d*u*4,(1-u**6)*(1+k*.45))}
}
}else{
const run=state==='charge',walk=state==='walk',paw=state==='windup',diz=state==='stun'
const y=run?-6+5*cos(2*a-1):walk?-2*cos(2*a):paw?3+2*b:diz?3+2*b:2*b
if(dir&&boarViews.naturalWidth){drawBoarView(c,dir,t,state,star);c.restore();return}
if(!boarCoat.naturalWidth){c.restore();return}
function leg(front,near){
const v=(t+(front?0:run?.5:.32)+(near?0:run?.105:.5))%1
const stance=run?.22:.57
const span=run?34:14.6
const swing=Math.max(0,(v-stance)/(1-stance))
const lift=sin(pi*swing)
const scrape=paw&&front&&near
const reach=swing?-cos(pi*swing):1-2*v/stance
const dx=run||walk?span*reach+(run?(front?5:-5):0):scrape?14*b:front?6:-7
const dy=run?-(14+5*(front?1:-1)*sin(2*pi*swing))*lift:walk?-9*lift:scrape?-10*Math.max(0,cos(a)):0
const x=(front?23:-56)+(near?-6:9)
const h=44-y+dy-(near?0:4)
const m=dx*.52+(front?1:-1)*(4+lift*7)
const k=h*.55
part(x,y-45,0,()=>{
const col=near?grad(-10,h,'#aa6036','#884426','#4d2822'):'#4a2a25'
p('M-13 -9 Q-17 3 '+(m-8)+' '+k+' L'+(dx-6)+' '+(h-4)+' l12 0 L'+(m+8)+' '+k+' Q16 -2 13 -9',col,2.5)
if(near)p('M-10 -3 L'+(m-6)+' '+k+' l6 -3 -3 1 4 -7Z','#bc7542',0)
part(dx,h-4,-dx*.013,()=>{
p('M-7 -6 L5 -7 10 2 6 4 -8 4Z','#382129',2)
p('M-4 -4 L2 -5 6 1 2 -1 -2 0Z','#775044',0)
p('M1 -2 L4 4',null,1.4)
})
})
}
leg(false,false);leg(true,false)
leg(false,true);leg(true,true)
const tilt=paw?.12+.035*b:run?.015+.07*b:diz?.055+.09*b:-.102+.022*b
part(0,y-68+(paw?5:0),tilt,()=>{
c.imageSmoothingEnabled=true
c.imageSmoothingQuality='high'
c.save()
c.clip(new Path2D('M-125 -65H125V56H52L35 38L17 32L-25 42L-68 37Q-88 35 -83 19L-90 0H-125Z'))
c.drawImage(boarCoat,-117,-55,234,107)
c.restore()
if(diz){
p('M70 4 L82 15 M81 4 L70 15',null,3)
}
if(paw||run)for(let i=0;i<3;i++)e(117+i*6,34-i*4+3*b,4-i,3,milk,0)
})
if(diz)for(let i=0;i<3;i++){let z=a+i*2*pi/3;star(38+47*cos(z),-131+12*sin(z),.86+.2*sin(z),z)}
if(paw)for(let i=0;i<5;i++){let u=(t+i/5)%1;e(40-84*u,-4-14*sin(pi*u),6*(1-u),4*(1-u),tan,0)}
}
c.restore()
}
