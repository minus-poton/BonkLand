// GENERATED render-only adaptation from pinned Balance V2 + IQ bot 4b408fb-0cc826e; do not edit.
const pirateArt=(()=>{
 const frames=heroSpriteRegistry.pirate.actions
 const art={idle:frames[0],walk:frames[1],heads:loadSprite('heroes/pirate/heads.png'),hook:loadSprite('heroes/pirate/hook.png')}
 customSpriteImages.push(art.heads,art.hook)
 const shots=[],tau=2*Math.PI
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function portrait(ctx,direction,x,y,size){
  if(!art.idle.naturalWidth)return
  const f=reduced.matches?0:Math.floor(performance.now()*.012)%24
  const w=size*1.45
  ctx.drawImage(art.idle,f*128,(10-direction)%8*128,128,128,x-w/2,y-w*100/128,w,w)
 }
 const {cos,sin,PI,abs,max,min}=Math
 const heads=art.heads,front=art.hook
function pistolPose(n){
 const ramp=(l,r)=>{const x=max(0,min(1,(n-l)/(r-l)));return x*x*(3-2*x)}
 const reach=ramp(1,8)-ramp(15,27),kick=ramp(9,11.5)-ramp(11.5,18),tuck=ramp(0,3)-ramp(3,7)
 const settle=ramp(13,18)-ramp(18,24)
 return {reach,kick,tuck,lean:5*reach-12*kick-3*tuck,b:-5*tuck-2*reach+4*kick-3*settle,tw:-.61*reach+.24*kick+.15*tuck,hop:0}
}
function pistol(g,i,n,aim){
let tip
const M=pistolPose(n),walk=false,t=0,{reach,kick,tuck,lean}=M
const a=i*PI/4,c=cos(a),s=sin(a),p=t*PI*2,q=sin(p),b=M.b,tw=a+M.tw,C=cos(tw),S=sin(tw)
const P=(x,y,z)=>[x*c+z*s,-y+.31*(z*c-x*s),z*c-x*s]
const body=(x,y,z)=>[x*C+z*S+lean*s,-y-b+.31*(z*C-x*S+lean*c),z*C-x*S+lean*c]
const ink='#200e11',gold='#fab64c',navy='#28233c',red='#bf3631'
if(g)g.lineJoin=g.lineCap='round'
function path(d,f,w=2.8){const l=new Path2D(d);g.fillStyle=f;g.fill(l);if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(l)}}
function dot(x,y,r,h,f,w=2){g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fillStyle=f;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}}
function rod(A,B,r,f){g.strokeStyle=f;g.lineWidth=r;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}
function line(A,B,r,f){rod(A,B,r+5,ink);rod(A,B,r,f)}
function grad(y,h,...cols){let l=g.createLinearGradient(0,y,0,y+h);cols.forEach((x,k)=>l.addColorStop(k/(cols.length-1),x));return l}
let queue=[]
function add(z,fn){queue.push([z,fn])}
for(let side of [-1,1]){
 const d=walk?q*side:0,u=(t+(side===1?0:.5)+.75)%1
 const f=walk?(u<.5?18-72*u:-18*cos((u-.5)*2*PI)):0
 const up=walk&&u>.5?12*sin((u-.5)*2*PI)**2:0
 const F=P(side*(12+reach*4),up,f+side*reach*8),H=body(side*10,31,0),K=P(side*12,17+up*.56,f*.55+up*.7)
 add(-120+F[2],()=>{
 line(H,K,15,'#412526');line(K,[F[0],F[1]-6],13,'#643629')
 g.translate(F[0],F[1]);g.scale(s<0?-1:1,1);g.rotate(-abs(s)*up*.022)
 path('M-9 -17 L7 -17 L8 -10 Q'+(12+abs(s)*4)+' -9 '+(10+abs(s)*6)+' -3 Q10 1 -8 0 Q-12 -1 -9 -17Z',grad(-13,13,'#40201d','#78412a','#321816'))
 path('M-11 -21 Q0 -17 10 -21 L12 -13 Q1 -9 -11 -12Z',grad(-21,10,'#b36d43','#603224'),2)
 rod([-5,-5],[3,-6],2,'#a36139')
 })
 const A=body(side*17,63,0),z=(side>0?17:10)-d*13
 const Fist=body(side*(38+(walk?1.4:.35)*cos(p*2)),43+(walk?3*d*d:1.6*sin(p-.6)),z)
 const E=body(side*30,51, -3-d*6)
 if(side>0){
  const goal=P(13+5*kick,55+6*kick,56-14*kick)
  if(i===3||i===5){goal[0]=(i===3?1:-1)*(57-7*kick);goal[1]+=10}
  for(let j=0;j<3;j++)Fist[j]+=(goal[j]-Fist[j])*reach
  const bent=P(26+8*kick,54-12*kick,33-10*kick)
  if(i===3||i===5){bent[0]=(i===3?1:-1)*35;bent[1]+=12}
  for(let j=0;j<3;j++)E[j]+=(bent[j]-E[j])*reach
 }else{
  Fist.splice(0,3,...body(-38-4*reach,42-6*reach+4*kick,10-12*reach))
 }
 const depth=Fist[2]
 add(A[2]+2,()=>{line(A,E,18,navy);rod([A[0],A[1]-4],[E[0],E[1]-3],8,'#40354e')})
 add(depth,()=>{
 line(E,Fist,16,navy)
 const m=[E[0]*.42+Fist[0]*.58,E[1]*.42+Fist[1]*.58]
 line(m,Fist,15,'#a56128');rod(m,Fist,10,gold)
 })
 const angle=side>0?a+(1-reach)*(1.076+M.tw):a-1.076+M.tw*.58,vx=sin(angle),vz=cos(angle)
 const elev=.21*(1-reach)-.38*tuck+.64*kick
 const unit=(l,h=0)=>[Fist[0]+vx*(l*cos(elev)-h*sin(elev)),Fist[1]+.31*vz*(l*cos(elev)-h*sin(elev))-l*sin(elev)-h*cos(elev)]
 const delta=aim-Math.atan2(.31*c,s)
 const turn=reach*Math.atan2(sin(delta),cos(delta))
 if(side>0){
  const [x,y]=unit(34,11),X=x-Fist[0],Y=y-Fist[1]
  tip=[Fist[0]+X*cos(turn)-Y*sin(turn),Fist[1]+X*sin(turn)+Y*cos(turn)]
 }
 const wepDepth=depth+vz*18
 add(wepDepth,()=>{
 if(side<0){
 g.translate(...Fist)
 const sign=vx>0?1:-1
 g.scale(sign,1)
 g.rotate(.25*vz+.08+(walk?.12*d:.045*q))
 g.scale(.69+.31*abs(vx),1)
 path('M2 -4 Q10 0 15 -2 C28 -5 25 -25 9 -16 C16 -30 37 -23 34 -6 C32 7 19 13 3 6Z',grad(-23,33,'#fffdf9','#bebac4','#5c5768','#adaab3'),2.5)
 path('M5 0 C24 9 34 -14 19 -20 C31 -18 31 -6 25 0 Q18 7 5 2Z','#fff8ef',0)
 path('M12 -19 Q20 -25 27 -19 Q19 -21 12 -18Z','#fff',0)
 }else{
 g.translate(Fist[0],Fist[1]);g.rotate(turn);g.translate(-Fist[0],-Fist[1])
 line(unit(-2,-4),unit(5,9),9,'#874927')
 line(unit(3,8),unit(26,9),10,'#733925')
 line(unit(4,13),unit(27,14),5,'#9d8b86')
 line(unit(7,14),unit(3,19),3,'#c3afa0')
 line(unit(24,11),unit(34,11),10,gold)
 g.save();g.translate(...unit(34,11));g.rotate(-elev*vx);dot(0,0,3+abs(vz)*4,8,gold,2)
 if(vz>0)dot(0,0,1+vz*3.5,5,ink,0);g.restore()
 dot(...unit(12,8),2,2,gold,1)
 }
 })
 if(side<0){
 add(depth+1,()=>{
  g.translate(...Fist);g.scale(vx>0?1:-1,1);g.rotate(.25*vz+.08)
  path('M-7 -10 Q1 -12 6 -8 L6 8 Q1 12 -7 10Z',grad(-10,20,'#f5ba60','#9e5728','#51291b'),2)
  dot(-6,0,3,11,gold,1.7)
  dot(5,0,3+abs(vz)*2,8,gold,1.7)
  dot(0,-4,1.5,1.5,'#fff1ac',1)
 })
 continue
 }
 add(depth+.6,()=>{
 g.translate(...Fist);g.scale(side,1)
 dot(0,0,8.8,9,grad(-8,17,'#ffd19c','#ef9255','#b34c2d'),2.7)
 for(let j=0;j<3;j++)rod([2-j,1+j*2.8],[6-j,2+j*2.8],1,'#914222')
 dot(-3,-3,4.3,3.6,'#ffbc80',1)
 })
}
add(0,()=>{
 g.translate(lean*s,-b+.31*lean*c);g.rotate(.012*lean*s);g.scale(.83+.17*abs(C),1)
 path('M-18 -67 Q0 -77 18 -67 L17 -48 L26 -29 L12 -24 L0 -34 L-12 -24 L-26 -29 L-17 -48Z',grad(-67,42,'#453958','#1e192a','#39344d'))
 for(let j of [-1,1])rod([j*22,-30],[j*14,-27],2.8,gold)
 if(C>0){
 g.save();g.translate(9*S,0);g.scale(max(.38,C),1)
 path('M-15 -67 L14 -67 L8 -41 L-8 -41Z','#fff0ce',2)
 path('M-11 -69 L9 -69 L0 -57Z','#ef9867',1.6)
 for(let j of [-1,1]){
 g.save();g.scale(j,1);path('M10 -69 L19 -60 L13 -58 L11 -41 L6 -41Z',red,1.4)
 rod([11,-66],[16,-61],2,gold);dot(14,-51,2.5,2.5,gold,1);g.restore()
 }
 g.restore()
 }else path('M-16 -62 Q0 -55 16 -62 L15 -58 Q0 -51 -15 -58Z',red,1)
 path('M-18 -46 Q0 -42 18 -46 L20 -37 Q0 -33 -20 -37Z','#5c301f',2)
 if(C>0){const x=13*S;g.translate(x,-41);path('M-7 -6 H7 V6 H-7Z',gold,2);path('M-3 -3 H4 V3 H-3Z','#573021',1)}
})
add(29,()=>{
 const r=min(i,8-i)
 g.translate(s*(1+lean*1.3)-c*reach*3,-66-b+.35*lean*c-(walk?.8*cos(p*2-.6):.55*sin(p-.7)))
 g.rotate((walk?.028*q:.012*q)*c+s*(.011+.07*reach-.22*kick)-.06*c*reach)
 if(i>4)g.scale(-1,1)
 if(!r){
 g.beginPath();g.moveTo(-75,-105);g.lineTo(75,-105);g.lineTo(75,-12);g.lineTo(22,-1);g.lineTo(8,1);g.lineTo(-12,1);g.lineTo(-32,-4);g.lineTo(-75,-14);g.closePath();g.clip()
 g.drawImage(front,-112,-121,224,224)
 }else{
 const [x,y]=[[0,0],[311,514],[952,518],[320,1126],[933,1134]][r]
 const k=.199
 g.drawImage(heads,(r%2?0:627),r<=2?0:627,627,627,((r%2?0:627)-x)*k,((r<=2?0:627)-y)*k,627*k,627*k)
 if(i===1||i===2||i===7){
 const [x0,y0]=i===1?[7,-19]:i===2?[21,-20]:[24,-19]
 g.translate(x0,y0)
 if(i===1)rod([3,-4],[15,-13],2.4,'#221619')
 if(i===2)rod([-5,-3],[-14,-7],2.4,'#221619')
 if(i===7)rod([-4,-5],[-12,-13],2.4,'#221619')
 g.scale(i===1?1:i===2?.85:.67,1)
 path('M-8 -6 Q0 -9 8 -6 Q9 7 0 8 Q-8 8 -8 -6Z',grad(-7,15,'#483d3e','#1a1216'),1.8)
 rod([-5,-4],[3,-5],1,'#756568')
 }
 }
})
if(!g)return tip;queue.sort((a,b)=>a[0]-b[0]);for(const [,fn] of queue){g.save();fn();g.restore()}
}
const sat=x=>Math.min(1,Math.max(0,x))
function smooth(x){x=sat(x);return x*x*(3-2*x)}
function motion(T){
 const up=(t,d)=>smooth((T-t)/d),arc=(t,d)=>4*sat((T-t)/d)*(1-sat((T-t)/d))
 let kick=up(.55,.056)-up(.606,.235),brace=up(.05,.29)-up(.96,.24),hold=up(.13,.17)-up(.945,.16)
 return {kick,brace,hold,drawGun:up(.142,.169)-up(.941,.15),stow:up(.01,.12)-up(1.075,.13),
 rise:arc(.55,.345)*21,back:160*(1-(1-sat((T-.55)/.35))**2),
 hat:arc(.59,.355)*23,lean:brace*4-kick*17,drop:arc(.02,.27)*9+brace*4+arc(.85,.18)*11-kick*6,
 pitch:.62*(1-up(.16,.26))+.08*arc(.4,.15)+.27*kick+.49*up(.94,.14)}
}
function cannon(g,i,T,m,aim){
 const {kick,drawGun:r,pitch}=m
 const a=i*PI/4, s=sin(a),c=cos(a)
 const dx=s*cos(pitch),dy=.46*c*cos(pitch)-sin(pitch),len=Math.hypot(dx,dy),end=188*r*len
 const delta=aim-Math.atan2(.46*c,s)
 const ang=Math.atan2(dy,dx)+r*Math.atan2(sin(delta),cos(delta)),depth=c*cos(pitch)+.31*sin(pitch)
 const x=(14-12*kick)*s,y=-53+m.drop+.31*(14-12*kick)*c
 const muzzle=[x+cos(ang)*end,y+sin(ang)*end]
 if(!g)return muzzle
 if(r<.002)return
 g.save();g.translate(x,y);g.rotate(ang);g.scale(r,r)
 const L=188*len,ink='#1d111b',rim=Math.max(.07,abs(depth)*.93)
 function ellipse(x,y,w,h,f,stroke=0){g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=f;g.fill();if(stroke){g.strokeStyle=ink;g.lineWidth=stroke;g.stroke()}}
 function grad(rad,cols){
 let v=g.createLinearGradient(0,-rad,0,rad)
 if(cos(ang)<0)cols=cols.slice().reverse()
 cols.forEach((k,i)=>v.addColorStop(i/(cols.length-1),k));return v}
 const steel=['#242137','#615a76','#a399a6','#4b455e','#353449','#211f35','#151627','#403547']
 const brass=['#a34e22','#ffce61','#fff194','#e79632','#9d421b','#62291b','#d88132']
 function barrel(a,b,h,j,colors,face){
 let f=grad(Math.max(h,j),colors)
 g.beginPath();g.moveTo(a,-h);g.lineTo(b,-j);g.ellipse(b,0,j*rim,j,0,-PI/2,PI/2);g.lineTo(a,h);g.ellipse(a,0,h*rim,h,0,PI/2,PI*1.5);g.closePath()
 g.fillStyle=f;g.fill();g.lineWidth=3;g.strokeStyle=ink;g.stroke()
 if(face)ellipse(depth>0?b:a,0,(depth>0?j:h)*rim,depth>0?j:h,face,2)
 }
 const parts=[
 ()=>{barrel(-7*len,18*len,19,30,steel,'#473753');ellipse(0,0,7,7,'#f9b849',2)},
 ()=>barrel(13*len,28*len,31,31,brass,'#ad5b29'),
 ()=>barrel(27*len,74*len,28,25,steel,'#363043'),
 ()=>barrel(72*len,82*len,28,28,brass,'#bc6923'),
 ()=>barrel(82*len,159*len,24,21,steel,'#242034'),
 ()=>barrel(139*len,145*len,24,24,brass,'#bd671e'),
 ()=>barrel(157*len,174*len,22,29,steel,'#3f3546'),
 ()=>{barrel(174*len,L,34,34,brass,'#ffc55a')
 if(depth>0){ellipse(L,0,28*rim,28,'#894323',2);ellipse(L+1,0,24*rim,24,'#110f21',2)
 if(T>.37&&T<.65)ellipse(L+1,0,20*rim,20,'rgba(255,103,22,'+sat((T-.37)*4)+')')}}
 ]
 if(depth<0)parts.reverse()
 for(const f of parts)f()
 if(len>.67){
 g.save();g.translate(52*len,0);g.rotate(-ang)
 ellipse(0,-2,11,10,'#ffda89',2);g.fillStyle='#ffda89';g.fillRect(-6,3,12,7)
 for(let j of [-1,1])ellipse(j*4,-2,2.9,3.5,ink)
 ellipse(0,3,1.7,2,ink);g.restore()
 for(let l of [22,77,181])for(let h of [-15,15])ellipse(l*len,h,3,3,'#ffe08a',1.4)
 }
 g.restore()
}
function heavy(g,i,t,walk,T,aim){
const m=motion(T),{kick,brace,hold,stow}=m
const a=i*PI/4,c=cos(a),s=sin(a),p=t*PI*2,q=sin(p),b=walk?-2.3*cos(p*2):2.1*q-m.drop,tw=a+(walk?.17*q:.025*q),C=cos(tw),S=sin(tw)
const P=(x,y,z)=>[x*c+z*s,-y+.31*(z*c-x*s),z*c-x*s]
const body=(x,y,z)=>[x*C+z*S,-y-b+.31*(z*C-x*S),z*C-x*S]
const ink='#200e11',gold='#fab64c',navy='#28233c',red='#bf3631'
g.lineJoin=g.lineCap='round'
function path(d,f,w=2.8){const l=new Path2D(d);g.fillStyle=f;g.fill(l);if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(l)}}
function dot(x,y,r,h,f,w=2){g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fillStyle=f;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}}
function rod(A,B,r,f){g.strokeStyle=f;g.lineWidth=r;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}
function line(A,B,r,f){rod(A,B,r+5,ink);rod(A,B,r,f)}
function grad(y,h,...cols){let l=g.createLinearGradient(0,y,0,y+h);cols.forEach((x,k)=>l.addColorStop(k/(cols.length-1),x));return l}
let queue=[]
function add(z,fn){queue.push([z,fn])}
for(let side of [-1,1]){
 const d=walk?q*side:0,u=(t+(side===1?0:.5)+.75)%1
 const f=walk?(u<.5?18-72*u:-18*cos((u-.5)*2*PI)):0
 const up=walk&&u>.5?12*sin((u-.5)*2*PI)**2:0
 const F=P(side*(12+9*brace),up+kick*(side>0?7:1),f+side*brace*9+kick*13),H=body(side*10,31,0),K=P(side*12,17+up*.56,f*.55+up*.7)
 add(-120+F[2],()=>{
 line(H,K,15,'#412526');line(K,[F[0],F[1]-6],13,'#643629')
 g.translate(F[0],F[1]);g.scale(s<0?-1:1,1);g.rotate(-abs(s)*up*.022)
 path('M-9 -17 L7 -17 L8 -10 Q'+(12+abs(s)*4)+' -9 '+(10+abs(s)*6)+' -3 Q10 1 -8 0 Q-12 -1 -9 -17Z',grad(-13,13,'#40201d','#78412a','#321816'))
 path('M-11 -21 Q0 -17 10 -21 L12 -13 Q1 -9 -11 -12Z',grad(-21,10,'#b36d43','#603224'),2)
 rod([-5,-5],[3,-6],2,'#a36139')
 })
 const A=body(side*17,63,0),z=(side>0?17:10)-d*13
 const Fist=body(side*(38+(walk?1.4:.35)*cos(p*2)),43+(walk?3*d*d:1.6*sin(p-.6)),z)
 const E=body(side*30,51, -3-d*6)
 const target=side<0?P(-20,29-m.drop+32*sin(m.pitch),42-10*kick):P(22,28-m.drop,25-10*kick)
 const tuck=side>0?stow*(1-hold):0
 const hip=body(20,34,-4)
 for(let j=0;j<3;j++){
  Fist[j]+=(hip[j]-Fist[j])*tuck
  Fist[j]+=(target[j]-Fist[j])*hold
  E[j]+=(Fist[j]+A[j]-E[j]*2)*.26*hold
 }
 const depth=Fist[2]
 add(A[2]+2,()=>{line(A,E,18,navy);rod([A[0],A[1]-4],[E[0],E[1]-3],8,'#40354e')})
 add(depth,()=>{
 line(E,Fist,16,navy)
 const m=[E[0]*.42+Fist[0]*.58,E[1]*.42+Fist[1]*.58]
 line(m,Fist,15,'#a56128');rod(m,Fist,10,gold)
 })
 const vx=side*.88*C+.475*S,vz=.475*C-side*.88*S
 const elev=(side<0?.47:.21)+(walk?-.105*d:.04*sin(p-.8))
 const unit=(l,h=0)=>[Fist[0]+vx*(l*cos(elev)-h*sin(elev)),Fist[1]+.31*vz*(l*cos(elev)-h*sin(elev))-l*sin(elev)-h*cos(elev)]
 const wepDepth=depth+vz*18
 add(hold>.5&&side<0?(c>.45||s>.1?78:-20):wepDepth,()=>{
 if(side<0){
 g.translate(...Fist)
 const sign=hold>.54?(s>.2?1:-1):(vx>0?1:-1)
 g.scale(sign,1)
 g.rotate(.25*vz+.08-.51*hold)
 g.scale(.69+.31*abs(vx),1)
 path('M2 -4 Q10 0 15 -2 C28 -5 25 -25 9 -16 C16 -30 37 -23 34 -6 C32 7 19 13 3 6Z',grad(-23,33,'#fffdf9','#bebac4','#5c5768','#adaab3'),2.5)
 path('M5 0 C24 9 34 -14 19 -20 C31 -18 31 -6 25 0 Q18 7 5 2Z','#fff8ef',0)
 path('M12 -19 Q20 -25 27 -19 Q19 -21 12 -18Z','#fff',0)
 }else{ if(stow>.98)return
 g.translate(Fist[0],Fist[1]);g.scale(1-stow,1-stow);g.translate(-Fist[0],-Fist[1])
 line(unit(-2,-4),unit(5,9),9,'#874927')
 line(unit(3,8),unit(26,9),10,'#733925')
 line(unit(4,13),unit(27,14),5,'#9d8b86')
 line(unit(7,14),unit(3,19),3,'#c3afa0')
 line(unit(24,11),unit(34,11),10,gold)
 dot(...unit(34,11),3+abs(vz)*4,8,gold,2)
 if(vz>0)dot(...unit(34,11),1+vz*3.5,5,ink,0)
 dot(...unit(12,8),2,2,gold,1)
 }
 })
 if(side<0){
 add(depth+1,()=>{
  g.translate(...Fist);g.scale(vx>0?1:-1,1);g.rotate(.25*vz+.08)
  path('M-7 -10 Q1 -12 6 -8 L6 8 Q1 12 -7 10Z',grad(-10,20,'#f5ba60','#9e5728','#51291b'),2)
  dot(-6,0,3,11,gold,1.7)
  dot(5,0,3+abs(vz)*2,8,gold,1.7)
  dot(0,-4,1.5,1.5,'#fff1ac',1)
 })
 continue
 }
 add(depth+.6+hold*(c>.2||s<-.2?65:0),()=>{
 g.translate(...Fist);g.scale(side,1)
 dot(0,0,8.8,9,grad(-8,17,'#ffd19c','#ef9255','#b34c2d'),2.7)
 for(let j=0;j<3;j++)rod([2-j,1+j*2.8],[6-j,2+j*2.8],1,'#914222')
 dot(-3,-3,4.3,3.6,'#ffbc80',1)
 })
}
add(c>.2?60:c<-.2?-46:7,()=>cannon(g,i,T,m,aim))
add(0,()=>{
 g.translate(0,-b);g.scale(.83+.17*abs(C),1)
 path('M-18 -67 Q0 -77 18 -67 L17 -48 L26 -29 L12 -24 L0 -34 L-12 -24 L-26 -29 L-17 -48Z',grad(-67,42,'#453958','#1e192a','#39344d'))
 for(let j of [-1,1])rod([j*22,-30],[j*14,-27],2.8,gold)
 if(C>0){
 g.save();g.translate(9*S,0);g.scale(max(.38,C),1)
 path('M-15 -67 L14 -67 L8 -41 L-8 -41Z','#fff0ce',2)
 path('M-11 -69 L9 -69 L0 -57Z','#ef9867',1.6)
 for(let j of [-1,1]){
 g.save();g.scale(j,1);path('M10 -69 L19 -60 L13 -58 L11 -41 L6 -41Z',red,1.4)
 rod([11,-66],[16,-61],2,gold);dot(14,-51,2.5,2.5,gold,1);g.restore()
 }
 g.restore()
 }else path('M-16 -62 Q0 -55 16 -62 L15 -58 Q0 -51 -15 -58Z',red,1)
 path('M-18 -46 Q0 -42 18 -46 L20 -37 Q0 -33 -20 -37Z','#5c301f',2)
 if(C>0){const x=13*S;g.translate(x,-41);path('M-7 -6 H7 V6 H-7Z',gold,2);path('M-3 -3 H4 V3 H-3Z','#573021',1)}
})
add(95,()=>{
 const r=min(i,8-i)
 g.translate(s*(m.lean+1),-66-b-(walk?.8*cos(p*2-.6):.55*sin(p-.7)))
 g.rotate(.012*q*c+s*(.011+.055*brace-.25*kick)+.1*kick*c)
 if(i>4)g.scale(-1,1)
 function head(){
 if(!r){
 g.beginPath();g.moveTo(-75,-105);g.lineTo(75,-105);g.lineTo(75,-12);g.lineTo(22,-1);g.lineTo(8,1);g.lineTo(-12,1);g.lineTo(-32,-4);g.lineTo(-75,-14);g.closePath();g.clip()
 g.drawImage(front,-112,-121,224,224)
 }else{
 const [x,y]=[[0,0],[311,514],[952,518],[320,1126],[933,1134]][r]
 const k=.199
 g.drawImage(heads,(r%2?0:627),r<=2?0:627,627,627,((r%2?0:627)-x)*k,((r<=2?0:627)-y)*k,627*k,627*k)
 if(i===1||i===2||i===7){
 const [x0,y0]=i===1?[7,-19]:i===2?[21,-20]:[24,-19]
 g.translate(x0,y0)
 if(i===1)rod([3,-4],[15,-13],2.4,'#221619')
 if(i===2)rod([-5,-3],[-14,-7],2.4,'#221619')
 if(i===7)rod([-4,-5],[-12,-13],2.4,'#221619')
 g.scale(i===1?1:i===2?.85:.67,1)
 path('M-8 -6 Q0 -9 8 -6 Q9 7 0 8 Q-8 8 -8 -6Z',grad(-7,15,'#483d3e','#1a1216'),1.8)
 rod([-5,-4],[3,-5],1,'#756568')
 }
 }
 }
 const seam=[-46,-47,-49,-43,-43][r]
 if(m.hat>.01){
 const hw=[50,46,37,42,48][r]
 dot(0,seam+7,hw*.81,22,'#35202a',3)
 g.save();g.beginPath();g.moveTo(-hw,seam+7);g.quadraticCurveTo(0,seam-10,hw,seam+7);g.lineTo(90,50);g.lineTo(-90,50);g.clip();head();g.restore()
 g.save();g.translate(-m.hat*.23,-m.hat);g.rotate(-m.hat*.006);g.beginPath();g.moveTo(-94,-146);g.lineTo(94,-146);g.lineTo(hw,seam+7);g.quadraticCurveTo(0,seam-10,-hw,seam+7);g.closePath();g.clip();head();g.restore()
 g.save();g.translate(-m.hat*.23,-m.hat);g.rotate(-m.hat*.006)
 g.beginPath();g.moveTo(-hw+3,seam+6);g.quadraticCurveTo(0,seam-9,hw-3,seam+6);g.quadraticCurveTo(0,seam-2,-hw+3,seam+6);g.fillStyle='#2d1520';g.fill();g.restore()
 }else{g.save();head();g.restore()}
 if(T>.494&&T<.77&&[0,1,6,7].includes(i)){
 let [x,y]=i===0?[13,-16]:i===1?[22,-19]:i===6?[21,-20]:[7,-19]
 dot(x,y,5.4,5.7,'#ffbc86',0)
 rod([x-3,y-2],[x+3,y+1],2.1,ink)
 rod([x-3,y+2],[x+3,y+1],2.1,ink)
 }
})
queue.sort((a,b)=>a[0]-b[0]);for(const [,fn] of queue){g.save();fn();g.restore()}
}
 function muzzle(i,k,a){
  return k?cannon(null,i,.55,motion(.55),a):pistol(null,i,9,a)
 }
 const active=q=>q?.profile?.heroClass===pirateHero

 function reset(){
  shots.length=0
 }
 const buffers=new Map()
 function play(q,key,delay=0){
  if(!sfxReady()||q!==p&&(!inView(q,100)||!visible(q,p)))return
  const at=time
  if(!buffers.has(key))buffers.set(key,fetch('heroes/pirate/'+key+'.wav').then(r=>r.arrayBuffer()).then(raw=>sfxCtx.decodeAudioData(raw)).catch(()=>null))
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||time-at>.15||!active(q)||!ready||pause)return
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
   src.buffer=buf
   gain.gain.value=q===p?.64:.18
   src.connect(gain).connect(sfxMaster)
   src.start(sfxCtx.currentTime+Math.max(0,delay-(time-at)))
  })
 }
 function swing(q,i){play(q,'hook'+(i+1),[.03,.008,.036][i])}
 const facing=a=>((Math.round(2-a*4/Math.PI)%8)+8)%8
 function fire(arrow){
  const {owner:q,angle:a,dx,dy,move,speed}=arrow
  const k=move.firearm==='E'
  const [mx,my]=muzzle(facing(a),k,a),scale=bodyScale(q)
  const x=q.x+mx*.55*scale,y=q.y+(13+my*.55)*scale
  const offset=Math.max(0,(x-q.x)*dx+(y-q.y+26)*dy)
  const shot={x,y,k,a,dx,dy,fire:time,offset,limit:move.projectileRange,speed,arrow}
  shot.d=0
  shots.push(shot)
  play(q,move.firearm)
 }
 function stop(arrow,d,hit){
  const s=shots.find(v=>v.arrow===arrow)
  if(!s)return
  s.d=Math.hypot(arrow.x-arrow.sx,arrow.y-arrow.sy)+d
  s.hit=hit
  s.stop=Math.max(.001,time-s.fire)
 }
 function tick(){
  for(let j=shots.length-1;j>=0;j--){
   const s=shots[j]
   if(s.stop==null)s.d=Math.hypot(s.arrow.x-s.arrow.sx,s.arrow.y-s.arrow.sy)
   if(time-s.fire>(s.stop??2)+.58)shots.splice(j,1)
  }
 }
 const combo=(()=>{
const keys=[
[0,-1.316,39,42,0,0,0,-1.08,-.17,0,0],
[7,-1.94,53,52,-.66,-6,-6,-1.98,.12,6,0],
[10,-1.35,60,57,-.43,-7,0,-1.76,.08,8,0],
[14,-.11,64,52,.44,-5,9,-.38,.04,11,0],
[18,.65,53,45,.94,-7,11,.74,-.17,12,0],
[22,.84,45,39,.98,-9,9,1.14,-.28,10,0],
[26,.7,42,38,.8,-6,4,1,-.27,9,0],
[31,.92,49,37,1,-8,3,1.28,-.32,11,0],
[34,.54,57,42,.65,-7,8,1,-.16,12,0],
[37,-.06,64,52,.22,-4,12,.18,.17,14,0],
[41,-1.39,62,65,-.74,0,4,-1.05,.32,13,0],
[45,-1.84,54,64,-.81,-1,-4,-1.94,.29,9,0],
[50,-1.65,46,46,-.65,-5,-5,-1.92,0,6,0],
[57,-1.31,41,21,-.65,-15,-4,-1.36,-.35,10,0],
[62,-.83,43,17,-.43,-18,2,-.96,-.46,12,0],
[65,-.37,59,27,.05,-12,9,-.55,-.32,13,0],
[68,-.17,65,55,.41,-1,11,-.19,.21,14,3],
[71,-.14,55,90,.57,4,6,-.08,.94,11,12],
[74,-.23,47,101,.61,3,1,-.15,1.29,9,15],
[78,-.35,46,89,.51,1,1,-.27,1.06,7,8],
[83,-.66,43,52,.18,-9,6,-.48,.21,5,0],
[88,-1.05,41,40,-.09,-4,2,-.84,-.23,2,0],
[94,-1.316,39,42,0,0,0,-1.08,-.17,0,0]]
function pose(n){
 let k=1;while(k<keys.length-1&&keys[k][0]<n)k++
 let l=keys[k-1],r=keys[k],u=Math.max(0,Math.min(1,(n-l[0])/(r[0]-l[0])))
 let [,yaw,radius,y,turn,b,lean,az,el,stance,hop]=l.map((v,j)=>{
 const d=r[j]-v
 function tangent(z){if(!z||z===keys.length-1)return 0
 let x=keys[z][j]-keys[z-1][j],y=keys[z+1][j]-keys[z][j]
 return x*y>0?2*x*y/(x+y):0}
 return v+d*u*u*(3-2*u)+u*(1-u)*((1-u)*tangent(k-1)-u*tangent(k))
 })
 const hand=[radius*sin(yaw),y,radius*cos(yaw)]
 function hook(x,h){
  const roll=-.6*max(0,cos(az))*(.72+.28*sin(el))
  const side=h*sin(roll)
  h*=cos(roll)
  let a=x*cos(el)-h*sin(el)
 return [hand[0]+sin(az)*a+cos(az)*side,hand[1]+x*sin(el)+cos(el)*h,hand[2]+cos(az)*a-sin(az)*side]}
 return {hand,hook,turn,b,lean,stance,hop,az,el}
}
function steel(g,P,M){
 let pts=[]
 for(let j=0;j<=23;j++){
  let u=j/23,a=u*4.36
  pts.push(P(...M.hook(18+13*sin(a),11-13*cos(a))))
 }
 pts.unshift(P(...M.hand))
 for(let [width,color,shift] of [[11,'#200e11',0],[7,'#797389',0],[4,'#cdc8da',-1],[1.8,'#fffbed',-2]]){
 g.strokeStyle=color
 for(let j=1;j<pts.length;j++){
 let d=1-Math.max(0,(j-14)/10)*.93
 g.lineWidth=width*d;g.beginPath();g.moveTo(pts[j-1][0],pts[j-1][1]+shift*d);g.lineTo(pts[j][0],pts[j][1]+shift*d);g.stroke()
 }}
}
function trail(g,add,P,n,M){
 const [start,end]=n<28?[9,18]:n<51?[33,42]:[63,73]
 if(n<=start||n>end+7)return
 const strength=Math.min(1,(n-start)/3,1-(n-end)/7),high=start===63
 const from=Math.max(start,n-8),to=Math.min(n,end)
 function sample(t,z){
  let R=pose(t)
  return P(...R.hook(z,10)).map((x,j)=>j===1?x+M.hop-R.hop:x)
 }
 for(let j=0;j<24;j++){
 const u=j/24,t=from+(to-from)*u,next=from+(to-from)*(u+.045)
 const width=(high?22:15)*strength*(.12+.88*sin(PI*u*.8))
 const z=sample(t,31)[2]
 add(z-.5,()=>{
 function band(a,b,color){
 g.fillStyle=color;g.beginPath()
 for(let p of [sample(t,31+a),sample(next,31+a),sample(next,31+b),sample(t,31+b)])g.lineTo(p[0],p[1])
 g.closePath();g.fill()}
 g.globalAlpha=strength*(.48+.52*u)
 band(-width,2,high?'#f96120':'#2a9ab9')
 band(-width*.52,2,high?'#ffbe36':'#63edff')
 band(-width*.14,2,'#fff9d3')
 if(j%4===1)band(6,8,high?'#ffd963':'#d6ffff')
 })
 }
}
function pirate(g,i,n,fx=false){
const M=pose(n),walk=false,t=0
const a=i*PI/4,c=cos(a),s=sin(a),p=t*PI*2,q=sin(p),b=M.b,tw=a+M.turn,C=cos(tw),S=sin(tw)
const P=(x,y,z)=>[x*c+z*s,-y+.31*(z*c-x*s),z*c-x*s]
const body=(x,y,z)=>[x*C+z*S+M.lean*s,-y-b+.31*(z*C-x*S+M.lean*c),z*C-x*S+M.lean*c]
const ink='#200e11',gold='#fab64c',navy='#28233c',red='#bf3631'
g.lineJoin=g.lineCap='round'
function path(d,f,w=2.8){const l=new Path2D(d);g.fillStyle=f;g.fill(l);if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(l)}}
function dot(x,y,r,h,f,w=2){g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fillStyle=f;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}}
function rod(A,B,r,f){g.strokeStyle=f;g.lineWidth=r;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}
function line(A,B,r,f){rod(A,B,r+5,ink);rod(A,B,r,f)}
function grad(y,h,...cols){let l=g.createLinearGradient(0,y,0,y+h);cols.forEach((x,k)=>l.addColorStop(k/(cols.length-1),x));return l}
let queue=[]
function add(z,fn){queue.push([z,fn])}
for(let side of [-1,1]){
 const d=walk?q*side:0,u=(t+(side===1?0:.5)+.75)%1
 const f=walk?(u<.5?18-72*u:-18*cos((u-.5)*2*PI)):0
 const up=walk&&u>.5?12*sin((u-.5)*2*PI)**2:0
 const F=P(side*(12+M.stance*.43),up+M.hop*(side<0?.16:.6),f-side*M.stance),H=body(side*10,31,0),K=P(side*12,17+up*.56,f*.55+up*.7)
 add(-120+F[2],()=>{
 line(H,K,15,'#412526');line(K,[F[0],F[1]-6],13,'#643629')
 g.translate(F[0],F[1]);g.scale(s<0?-1:1,1);g.rotate(-abs(s)*up*.022)
 path('M-9 -17 L7 -17 L8 -10 Q'+(12+abs(s)*4)+' -9 '+(10+abs(s)*6)+' -3 Q10 1 -8 0 Q-12 -1 -9 -17Z',grad(-13,13,'#40201d','#78412a','#321816'))
 path('M-11 -21 Q0 -17 10 -21 L12 -13 Q1 -9 -11 -12Z',grad(-21,10,'#b36d43','#603224'),2)
 rod([-5,-5],[3,-6],2,'#a36139')
 })
 const A=body(side*17,63,0),z=(side>0?17:10)-d*13
 const Fist=side<0?P(...M.hand):body(side*(38+(walk?1.4:.35)*cos(p*2)),43+(walk?3*d*d:1.6*sin(p-.6)),z)
 const E=body(side*30,51, -3-d*6)
 if(side<0){
 const shoulder=[-17*cos(M.turn),63+b,17*sin(M.turn)+M.lean]
 const delta=M.hand.map((v,j)=>v-shoulder[j]),L=Math.hypot(...delta)
 const axis=delta.map(x=>x/L),pole=[-.7,-1,-.6],dot=axis.reduce((a,x,j)=>a+x*pole[j],0)
 const projected=pole.map((x,j)=>x-dot*axis[j]),h=Math.sqrt(max(0,28.5**2-L*L*.25))
 const elbow=shoulder.map((x,j)=>x+delta[j]*.5+projected[j]*h/Math.hypot(...projected))
 E.splice(0,3,...P(...elbow))
 }
 if(side>0){
  const push=M.stance/14,down=min(1,M.hop/10)
  const aim=body(37+push*4,42+M.turn*3-11*down,17-20*push)
  Fist.splice(0,3,...aim)
  E.splice(0,3,...body(33,48-6*down,-4-12*push))
 }
 const depth=Fist[2]
 add(A[2]+2,()=>{line(A,E,18,navy);rod([A[0],A[1]-4],[E[0],E[1]-3],8,'#40354e')})
 add(depth,()=>{
 line(E,Fist,16,navy)
 const m=[E[0]*.42+Fist[0]*.58,E[1]*.42+Fist[1]*.58]
 line(m,Fist,15,'#a56128');rod(m,Fist,10,gold)
 })
 const vx=side*.88*C+.475*S,vz=.475*C-side*.88*S
 const elev=.18-.37*M.stance/14-.27*M.hop/15
 const unit=(l,h=0)=>[Fist[0]+vx*(l*cos(elev)-h*sin(elev)),Fist[1]+.31*vz*(l*cos(elev)-h*sin(elev))-l*sin(elev)-h*cos(elev)]
 const wepDepth=side<0?P(...M.hook(20,9))[2]:depth+vz*18
 add(wepDepth,()=>{
 if(side<0){
 steel(g,P,M)
 }else{ line(unit(-2,-4),unit(5,9),9,'#874927')
 line(unit(3,8),unit(26,9),10,'#733925')
 line(unit(4,13),unit(27,14),5,'#9d8b86')
 line(unit(7,14),unit(3,19),3,'#c3afa0')
 line(unit(24,11),unit(34,11),10,gold)
 dot(...unit(34,11),3+abs(vz)*4,8,gold,2)
 if(vz>0)dot(...unit(34,11),1+vz*3.5,5,ink,0)
 dot(...unit(12,8),2,2,gold,1)
 }
 })
 if(side<0){
 add(depth+1,()=>{
  g.translate(...Fist);g.rotate(Math.atan2(Fist[1]-E[1],Fist[0]-E[0]))
  path('M-7 -10 Q1 -12 6 -8 L6 8 Q1 12 -7 10Z',grad(-10,20,'#f5ba60','#9e5728','#51291b'),2)
  dot(-6,0,3,11,gold,1.7)
  dot(5,0,3+abs(vz)*2,8,gold,1.7)
  dot(0,-4,1.5,1.5,'#fff1ac',1)
 })
 continue
 }
 add(depth+.6,()=>{
 g.translate(...Fist);g.scale(side,1)
 dot(0,0,8.8,9,grad(-8,17,'#ffd19c','#ef9255','#b34c2d'),2.7)
 for(let j=0;j<3;j++)rod([2-j,1+j*2.8],[6-j,2+j*2.8],1,'#914222')
 dot(-3,-3,4.3,3.6,'#ffbc80',1)
 })
}
add(0,()=>{
 g.translate(M.lean*s,-b+.31*M.lean*c);g.rotate(.012*M.lean*s);g.scale(.83+.17*abs(C),1)
 path('M-18 -67 Q0 -77 18 -67 L17 -48 L26 -29 L12 -24 L0 -34 L-12 -24 L-26 -29 L-17 -48Z',grad(-67,42,'#453958','#1e192a','#39344d'))
 for(let j of [-1,1])rod([j*22,-30],[j*14,-27],2.8,gold)
 if(C>0){
 g.save();g.translate(9*S,0);g.scale(max(.38,C),1)
 path('M-15 -67 L14 -67 L8 -41 L-8 -41Z','#fff0ce',2)
 path('M-11 -69 L9 -69 L0 -57Z','#ef9867',1.6)
 for(let j of [-1,1]){
 g.save();g.scale(j,1);path('M10 -69 L19 -60 L13 -58 L11 -41 L6 -41Z',red,1.4)
 rod([11,-66],[16,-61],2,gold);dot(14,-51,2.5,2.5,gold,1);g.restore()
 }
 g.restore()
 }else path('M-16 -62 Q0 -55 16 -62 L15 -58 Q0 -51 -15 -58Z',red,1)
 path('M-18 -46 Q0 -42 18 -46 L20 -37 Q0 -33 -20 -37Z','#5c301f',2)
 if(C>0){const x=13*S;g.translate(x,-41);path('M-7 -6 H7 V6 H-7Z',gold,2);path('M-3 -3 H4 V3 H-3Z','#573021',1)}
})
add(27,()=>{
 const r=min(i,8-i)
 g.translate(s*(1+M.lean*1.38)+c*M.turn*4,-66-b+.35*M.lean*c-(walk?.8*cos(p*2-.6):.55*sin(p-.7)))
 g.rotate((walk?.028*q:.012*q)*c+s*(.011+M.lean*.012)+.12*c*M.turn)
 if(i>4)g.scale(-1,1)
 if(!r){
 g.beginPath();g.moveTo(-75,-105);g.lineTo(75,-105);g.lineTo(75,-12);g.lineTo(22,-1);g.lineTo(8,1);g.lineTo(-12,1);g.lineTo(-32,-4);g.lineTo(-75,-14);g.closePath();g.clip()
 g.drawImage(front,-112,-121,224,224)
 }else{
 const [x,y]=[[0,0],[311,514],[952,518],[320,1126],[933,1134]][r]
 const k=.199
 g.drawImage(heads,(r%2?0:627),r<=2?0:627,627,627,((r%2?0:627)-x)*k,((r<=2?0:627)-y)*k,627*k,627*k)
 if(i===1||i===2||i===7){
 const [x0,y0]=i===1?[7,-19]:i===2?[21,-20]:[24,-19]
 g.translate(x0,y0)
 if(i===1)rod([3,-4],[15,-13],2.4,'#221619')
 if(i===2)rod([-5,-3],[-14,-7],2.4,'#221619')
 if(i===7)rod([-4,-5],[-12,-13],2.4,'#221619')
 g.scale(i===1?1:i===2?.85:.67,1)
 path('M-8 -6 Q0 -9 8 -6 Q9 7 0 8 Q-8 8 -8 -6Z',grad(-7,15,'#483d3e','#1a1216'),1.8)
 rod([-5,-4],[3,-5],1,'#756568')
 }
 }
})
if(fx)trail(g,add,P,n,M);queue.sort((a,b)=>a[0]-b[0]);for(const [,fn] of queue){g.save();fn();g.restore()}
}
pirate.hop=n=>pose(n).hop
return pirate
})()
 const reaction=(()=>{
const cap=x=>min(1,max(0,x)),smooth=x=>cap(x)**2*(3-2*cap(x))
function motion(id,u){
 const bump=(a,b,c,d)=>smooth((u-a)/(b-a))-smooth((u-c)/(d-c))
 const dash=id===0?bump(.06,.31,.58,.94):0
 const recoil=id===1?bump(0,.19,.27,.77):id===2?bump(0,.1,.18,.58):0
 const air=id===2?sin(PI*cap(u/.84)):0
 const land=id===2?bump(.75,.875,.89,1):id===0?bump(.61,.79,.82,1):0
 const dip=id===0?bump(0,.14,.16,.39):id===1?bump(.37,.64,.67,1):0
 const lift=80*air
 const lean=23*dash-15*recoil-13*air+9*land+4*dip
 const b=-10*dash-9*dip-14*land+3*recoil-3*air
 const twist=-.43*dash+.32*recoil+.24*air+.14*land
 const blink=id===1?u>.06&&u<.57:id===2&&(u>.04&&u<.37||u>.83&&u<.94)
 return {dash,recoil,air,land,dip,lift,lean,b,twist,blink}
}
function pirate(g,i,id,u0){
const {dash,recoil,air,land,dip,lean,b,twist,blink}=motion(id,u0),t=0,walk=false
const a=i*PI/4,c=cos(a),s=sin(a),p=t*PI*2,q=sin(p),tw=a+twist,C=cos(tw),S=sin(tw)
const P=(x,y,z)=>[x*c+z*s,-y+.31*(z*c-x*s),z*c-x*s]
const body=(x,y,z)=>[x*C+z*S+lean*s,-y-b+.31*(z*C-x*S+lean*c),z*C-x*S+lean*c]
const ink='#200e11',gold='#fab64c',navy='#28233c',red='#bf3631'
g.lineJoin=g.lineCap='round'
function path(d,f,w=2.8){const l=new Path2D(d);g.fillStyle=f;g.fill(l);if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(l)}}
function dot(x,y,r,h,f,w=2){g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fillStyle=f;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}}
function rod(A,B,r,f){g.strokeStyle=f;g.lineWidth=r;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}
function line(A,B,r,f){rod(A,B,r+5,ink);rod(A,B,r,f)}
function grad(y,h,...cols){let l=g.createLinearGradient(0,y,0,y+h);cols.forEach((x,k)=>l.addColorStop(k/(cols.length-1),x));return l}
let queue=[]
function add(z,fn){queue.push([z,fn])}
for(let side of [-1,1]){
 const f=(side<0?-29:12)*dash+side*(land*10+dip*6)+(side>0?23:5)*air+side*recoil*4
 const up=(side<0?12:3)*dash+air*(side<0?15:6)
 const F=P(side*(12+land*6+air*3),up,f),H=P(side*10,31+b,lean*.36),K=P(side*12,17+up*.62+b*.26,f*.56+up*.57+land*8+lean*.4)
 add(-120+F[2],()=>{
 line(H,K,15,'#412526');line(K,[F[0],F[1]-6],13,'#643629')
 g.translate(F[0],F[1]);g.scale(s<0?-1:1,1);g.rotate(-abs(s)*up*.022+abs(s)*dash*.52*(side<0?1:0))
 path('M-9 -17 L7 -17 L8 -10 Q'+(12+abs(s)*4)+' -9 '+(10+abs(s)*6)+' -3 Q10 1 -8 0 Q-12 -1 -9 -17Z',grad(-13,13,'#40201d','#78412a','#321816'))
 path('M-11 -21 Q0 -17 10 -21 L12 -13 Q1 -9 -11 -12Z',grad(-21,10,'#b36d43','#603224'),2)
 rod([-5,-5],[3,-6],2,'#a36139')
 })
 const A=body(side*17,63,0)
 const forward=(side<0?10:17)-(side<0?42:27)*dash+recoil*5+air*4
 const high=42+dash*(side<0?9:0)+recoil*(side<0?12:16)+air*(side<0?24:14)-land*5
 const Fist=body(side*(38.35-9*dash+6*air+6*recoil),high,forward)
 const E=body(side*(30-4*dash+5*air),49+7*dash+8*air+7*recoil,forward*.47-8)
 const depth=Fist[2]
 add(A[2]+2,()=>{line(A,E,18,navy);rod([A[0],A[1]-4],[E[0],E[1]-3],8,'#40354e')})
 add(depth,()=>{
 line(E,Fist,16,navy)
 const m=[E[0]*.42+Fist[0]*.58,E[1]*.42+Fist[1]*.58]
 line(m,Fist,15,'#a56128');rod(m,Fist,10,gold)
 })
 const heading=a+side*(1.076+dash*1.17+.4*air+.22*recoil),vx=sin(heading),vz=cos(heading)
 const elev=.21-.62*dash+.35*recoil+.4*air-.39*land
 const unit=(l,h=0)=>[Fist[0]+vx*(l*cos(elev)-h*sin(elev)),Fist[1]+.31*vz*(l*cos(elev)-h*sin(elev))-l*sin(elev)-h*cos(elev)]
 const wepDepth=depth+vz*18
 add(wepDepth,()=>{
 if(side<0){
 g.translate(...Fist)
 const sign=(sin(a-1.076)>0?1:-1)
 g.scale(sign,1)
 g.rotate(.25*vz+.08+.45*dash-.24*air)
 g.scale(.69+.31*abs(vx),1)
 path('M2 -4 Q10 0 15 -2 C28 -5 25 -25 9 -16 C16 -30 37 -23 34 -6 C32 7 19 13 3 6Z',grad(-23,33,'#fffdf9','#bebac4','#5c5768','#adaab3'),2.5)
 path('M5 0 C24 9 34 -14 19 -20 C31 -18 31 -6 25 0 Q18 7 5 2Z','#fff8ef',0)
 path('M12 -19 Q20 -25 27 -19 Q19 -21 12 -18Z','#fff',0)
 }else{ line(unit(-2,-4),unit(5,9),9,'#874927')
 line(unit(3,8),unit(26,9),10,'#733925')
 line(unit(4,13),unit(27,14),5,'#9d8b86')
 line(unit(7,14),unit(3,19),3,'#c3afa0')
 line(unit(24,11),unit(34,11),10,gold)
 dot(...unit(34,11),3+abs(vz)*4,8,gold,2)
 if(vz>0)dot(...unit(34,11),1+vz*3.5,5,ink,0)
 dot(...unit(12,8),2,2,gold,1)
 }
 })
 if(side<0){
 add(depth+1,()=>{
  g.translate(...Fist);g.scale(sin(a-1.076)>0?1:-1,1);g.rotate(.25*vz+.08)
  path('M-7 -10 Q1 -12 6 -8 L6 8 Q1 12 -7 10Z',grad(-10,20,'#f5ba60','#9e5728','#51291b'),2)
  dot(-6,0,3,11,gold,1.7)
  dot(5,0,3+abs(vz)*2,8,gold,1.7)
  dot(0,-4,1.5,1.5,'#fff1ac',1)
 })
 continue
 }
 add(depth+.6,()=>{
 g.translate(...Fist);g.scale(side,1)
 dot(0,0,8.8,9,grad(-8,17,'#ffd19c','#ef9255','#b34c2d'),2.7)
 for(let j=0;j<3;j++)rod([2-j,1+j*2.8],[6-j,2+j*2.8],1,'#914222')
 dot(-3,-3,4.3,3.6,'#ffbc80',1)
 })
}
add(0,()=>{
 g.translate(.66*lean*s,-b+.31*lean*c);g.rotate(.017*lean*s);g.scale(.83+.17*abs(C),1)
 path('M-18 -67 Q0 -77 18 -67 L17 -48 L26 -29 L12 -24 L0 -34 L-12 -24 L-26 -29 L-17 -48Z',grad(-67,42,'#453958','#1e192a','#39344d'))
 for(let j of [-1,1])rod([j*22,-30],[j*14,-27],2.8,gold)
 if(C>0){
 g.save();g.translate(9*S,0);g.scale(max(.38,C),1)
 path('M-15 -67 L14 -67 L8 -41 L-8 -41Z','#fff0ce',2)
 path('M-11 -69 L9 -69 L0 -57Z','#ef9867',1.6)
 for(let j of [-1,1]){
 g.save();g.scale(j,1);path('M10 -69 L19 -60 L13 -58 L11 -41 L6 -41Z',red,1.4)
 rod([11,-66],[16,-61],2,gold);dot(14,-51,2.5,2.5,gold,1);g.restore()
 }
 g.restore()
 }else path('M-16 -62 Q0 -55 16 -62 L15 -58 Q0 -51 -15 -58Z',red,1)
 path('M-18 -46 Q0 -42 18 -46 L20 -37 Q0 -33 -20 -37Z','#5c301f',2)
 if(C>0){const x=13*S;g.translate(x,-41);path('M-7 -6 H7 V6 H-7Z',gold,2);path('M-3 -3 H4 V3 H-3Z','#573021',1)}
})
add(95,()=>{
 const r=min(i,8-i)
 g.translate(s*(1+lean*1.34)+c*twist*6,-66-b+.31*lean*c+3*dash)
 g.rotate(s*(.011+lean*.014)+c*(.15*recoil+.16*air-.08*dash))
 if(i>4)g.scale(-1,1)
 g.save()
 if(!r){
 g.beginPath();g.moveTo(-75,-105);g.lineTo(75,-105);g.lineTo(75,-12);g.lineTo(22,-1);g.lineTo(8,1);g.lineTo(-12,1);g.lineTo(-32,-4);g.lineTo(-75,-14);g.closePath();g.clip()
 g.drawImage(front,-112,-121,224,224)
 }else{
 const [x,y]=[[0,0],[311,514],[952,518],[320,1126],[933,1134]][r]
 const k=.199
 g.drawImage(heads,(r%2?0:627),r<=2?0:627,627,627,((r%2?0:627)-x)*k,((r<=2?0:627)-y)*k,627*k,627*k)
 if(i===1||i===2||i===7){
 const [x0,y0]=i===1?[7,-19]:i===2?[21,-20]:[24,-19]
 g.translate(x0,y0)
 if(i===1)rod([3,-4],[15,-13],2.4,'#221619')
 if(i===2)rod([-5,-3],[-14,-7],2.4,'#221619')
 if(i===7)rod([-4,-5],[-12,-13],2.4,'#221619')
 g.scale(i===1?1:i===2?.85:.67,1)
 path('M-8 -6 Q0 -9 8 -6 Q9 7 0 8 Q-8 8 -8 -6Z',grad(-7,15,'#483d3e','#1a1216'),1.8)
 rod([-5,-4],[3,-5],1,'#756568')
 }
 }
 g.restore()
 if(blink&&[0,1,6,7].includes(i)){
 const [x,y]=i===0?[13,-16]:i===1?[22,-19]:i===6?[21,-20]:[7,-19]
 dot(x,y,4.9,5.6,'#ffbc86',0)
 rod([x-3,y-2],[x+3,y+1],2.1,ink)
 rod([x-3,y+2],[x+3,y+1],2.1,ink)
 }
})
queue.sort((a,b)=>a[0]-b[0]);for(const [,fn] of queue){g.save();fn();g.restore()}
}
return pirate
})()
 function body(g,q,lift){
  const i=facing(q.a),t=q.t,m=q.activeMove
  const u=clamp(t/Math.max(.001,q.dur),0,1)
  g.save()
  g.translate(q.x,q.y+13-lift)
  g.scale(.55,.55)
  if(m?.firearm==='E'){
   if(!reduced.matches){
    const rise=motion(t).rise
    g.translate(-2*cos(q.a)*rise,-(1+2*sin(q.a))*rise)
   }
   heavy(g,i,0,false,t,q.a)
  }else if(m?.firearm==='Q')pistol(g,i,Math.min(27,t*60),q.a)
  else if(q.act>=5&&q.act<=7)reaction(g,i,q.act-5,u)
  else if(q.act>=2&&q.act<=4){
   const j=q.act-2
   const n=[0,26,50][j]+u*[26,24,45][j]
   if(j===2)g.translate(0,-combo.hop(n))
   combo(g,i,n,true)
  }else{
   const f=Math.floor((q.moving?q.stride:time)*(q.moving?24:12))%24
   g.drawImage(q.moving?art.walk:art.idle,f*128,i*128,128,128,-128,-200,256,256)
  }
  g.restore()
 }
 function orb(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function spike(x,y,a,l,w,color){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color
  g.beginPath();g.moveTo(-w,0);g.lineTo(l*.19,-w);g.lineTo(l,0);g.lineTo(l*.3,w*.75);g.closePath();g.fill();g.restore()
 }
 function burst(x,y,t,big,angle,impact){
  const size=(big?1.55:.83)*(impact?1.14:1)
  const u=t/(big?.52:.32)
  if(u<0||u>=1)return
  g.save();g.translate(x,y);g.scale(size,size)
  const n=reduced.matches?3:big?11:6
  for(let j=0;j<n;j++){
   const a=angle+(impact?j*tau/n:(j%2?1:-1)*(.3+j*.14))
   const d=(9+j%4*5)*(1+u),r=(big?11:7)*(1-u)*(1+j%3*.24)
   const xx=Math.cos(a)*d,yy=Math.sin(a)*d-u*22
   g.globalAlpha=.82*(1-u)
   orb(xx,yy,r,'#522a32');orb(xx,yy-1,r*.83,u<.23?'#ea5320':'#997471')
   orb(xx-1,yy-r*.38,r*.51,u<.23?'#ffba38':'#ffdbac')
  }
  g.globalAlpha=1-u*u
  const v=1-(1-u)**4
  for(let j=0;j<n;j++){
   const a=angle+(impact?j*tau/n:(j%2?-1:1)*j*.115)
   const d=v*(32+j%4*10),xx=d*Math.cos(a),yy=d*Math.sin(a)+u*u*16
   spike(xx,yy,a,17*(1-u),2.6,'#a23113');spike(xx,yy,a,14*(1-u),1.5,'#fff784')
  }
  if(u<.47){
   const h=(1-u/.47)**.65
   for(let j=0;j<(impact?9:5);j++){
    const a=angle+(impact?j*tau/9:(j-2)*.49),l=h*(impact?34+j%3*10:j===2?70:32)
    spike(0,0,a,l,12*h,'#822126');spike(0,0,a,l*.93,10*h,'#ff6011');spike(0,0,a,l*.79,7*h,'#ffcb23');spike(0,0,a,l*.58,4*h,'#fffce1')
   }
   orb(0,0,10*h,'#fffce1')
  }
  g.restore()
 }
 function paint(){
  for(const s of shots){
   const age=time-s.fire,b=s.k
   const distance=s.offset
   const u=Math.max(0,Math.min(1,(s.d-distance)/(s.limit-distance)))
   const travel=Math.max(0,s.d-distance)
   const join=s.stop?1:sat(travel/32),blend=join*join*(3-2*join)
   const rayX=s.arrow.sx+s.dx*s.d,rayY=s.arrow.sy+s.dy*s.d-26
   const muzzleX=s.x+s.dx*travel,muzzleY=s.y+s.dy*travel
   const x=muzzleX+(rayX-muzzleX)*blend,y=muzzleY+(rayY-muzzleY)*blend
   const a=s.a
   if(b&&!reduced.matches){
    g.save()
    for(let j=1;j<=8;j++){
     const v=(age-j*.023)*s.speed/(s.limit-distance)
     if(v<=0||v>u)continue
     g.globalAlpha=(9-j)*.075
     const px=s.x+(x-s.x)*v/u,py=s.y+(y-s.y)*v/u-j*1.6
     orb(px,py,7+j*.8,'#54212d')
     orb(px,py-2,5+j*.65,'#ffc67c')
    }
    g.restore()
   }
   const fade=s.stop?Math.max(0,1-(age-s.stop)/.1):1
   if(fade){
    g.save();g.globalAlpha=fade
    const l=Math.min(travel,b?115:165)*fade
    spike(x,y,a+Math.PI,l,b?15:5,'#802128')
    spike(x,y,a+Math.PI,l*.97,b?12:4,'#ff6310')
    spike(x,y,a+Math.PI,l*.8,b?8:2.5,'#fff58a')
    if(b){
     orb(x,y,15,'#481522');orb(x,y,13,'#ffb229');orb(x,y,11,'#211c32');orb(x-2,y-3,7,'#514560');orb(x-4,y-6,3,'#fff2ca')
    }else orb(x,y,4,'#ffffdb')
    g.restore()
   }
   if(s.publicMuzzle!==false)burst(s.x,s.y,age,b,s.a,false)
   if(s.hit)burst(s.arrow.sx+s.dx*s.d,s.arrow.sy+s.dy*s.d-26,age-s.stop,b,s.a,true)
  }
 }
 function netPlay(point,key){
  if(!sfxReady()||!["Q","E"].includes(key)||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
  const at=time,volume=.64*clamp(1-dist(point,p)/780,0,1);
  if(volume<=.01)return;
  if(!buffers.has(key))buffers.set(key,fetch('heroes/pirate/'+key+'.wav').then(r=>r.arrayBuffer()).then(raw=>sfxCtx.decodeAudioData(raw)).catch(()=>null));
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||time-at>.15||!ready||pause)return;
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain();
   src.buffer=buf;gain.gain.value=volume;src.connect(gain).connect(sfxMaster);src.start();
  });
 }
 function netFire(e){
  if(!["Q","E"].includes(e.type)||typeof e.oid!=="string"||![e.x,e.y,e.angle,e.scale,e.range,e.speed].every(Number.isFinite))return;
  const a=e.angle,k=e.type==="E",dx=Math.cos(a),dy=Math.sin(a);
  const [mx,my]=muzzle(facing(a),k,a),x=e.x+mx*.55*e.scale,y=e.y+(13+my*.55)*e.scale;
  const offset=Math.max(0,(x-e.x)*dx+(y-e.y+26)*dy);
  const shot={id:e.oid,x,y,k,a,dx,dy,fire:e.at,offset,limit:e.range,speed:e.speed,arrow:{sx:e.x,sy:e.y},d:0,publicMuzzle:true};
  const i=shots.findIndex(s=>s.id===e.oid);if(i>=0)shots[i]=shot;else shots.push(shot);
  netPlay(e,e.type);
 }
 function netStop(e){
  if(typeof e.oid!=="string"||![e.x,e.y].every(Number.isFinite))return;
  const s=shots.find(s=>s.id===e.oid);
  if(!s)return;
  s.d=Math.hypot(e.x-s.arrow.sx,e.y-s.arrow.sy);s.hit=e.hit;s.stop=Math.max(.001,e.at-s.fire);
 }
 function netUpdate(arrows){
  const visibleShots=new Set();
  for(const arrow of arrows){
   const type=arrow.move?.firearm;if(!["Q","E"].includes(type))continue;
   visibleShots.add(arrow.id);let s=shots.find(s=>s.id===arrow.id);
   if(!s){s={id:arrow.id,x:arrow.x,y:arrow.y-26,k:type==="E",a:arrow.angle,dx:arrow.dx,dy:arrow.dy,fire:time,offset:0,limit:Math.max(1,arrow.remaining),speed:arrow.speed,arrow:{sx:arrow.x,sy:arrow.y},d:0,publicMuzzle:false};shots.push(s)}
   if(s.stop==null)s.d=Math.hypot(arrow.x-s.arrow.sx,arrow.y-s.arrow.sy);
  }
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(s.stop==null?!visibleShots.has(s.id):time-s.fire>s.stop+.58)shots.splice(i,1)}
 }
 return {active,portrait,reset,fire,stop,tick,body,paint,swing,netFire,netStop,netUpdate}
})()
