globalThis.chiefCombo=(()=>{
 const base=new URL('.',document.currentScript.src)
 const imgs={},sounds=[],played=new WeakSet(),active=new WeakMap()
 let clips
 const ready=Promise.all(['Idle','Walk','attack1','attack2','attack3','Dash','Hit','Air','Q','E'].map(async name=>{
  const img=name==='Idle'?pics[1]:new Image()
  if(name!=='Idle')img.src=new URL(name+'.webp',base)
  await img.decode()
  imgs[name]=img
 })).then(async()=>{
  clips=[{"name":"Quét ngang","file":"attack1.webp","ms":[60,60,60,20,20,40,80,60,60,60],"impactMs":220,"act":2,"durationMs":520,"impactFrame":5},{"name":"Bổ chùy","file":"attack2.webp","ms":[40,40,40,40,20,20,20,20,20,100,80,60,80],"impactMs":260,"act":3,"durationMs":580,"impactFrame":9},{"name":"Hất tung","file":"attack3.webp","ms":[60,80,140,60,40,40,120,60,40,40,40],"impactMs":340,"act":4,"durationMs":720,"impactFrame":4}]
  return true
 }).catch(()=>false)
 const audio=Promise.resolve().then(async()=>{
  const decoder=new OfflineAudioContext(2,1,48000)
  await Promise.all(['01-Quet','02-Bo','03-Hat','Q-DiaChan','E-Xoay'].map(async (name,i)=>{
   const r=await fetch(new URL(name+'.wav',base))
   sounds[i]=await decoder.decodeAudioData(await r.arrayBuffer())
  }))
  return true
 }).catch(()=>false)
 function stop(q){
  const prior=active.get(q)
  if(prior&&q.t<prior.hit)prior.src.stop()
  active.delete(q)
 }
 function play(q,k,offset=0){
  if(q.profile?.heroClass?.id!=='frontliner'||!sounds[k]||!sfxReady()||played.has(q.contacts))return
  if(!q.contacts||offset>=sounds[k].duration)return
  const volume=sfxSpatial(q.x,q.y,540,q===p)
  if(volume<=.01)return
  const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
  gain.gain.value=volume*.65
  src.buffer=sounds[k]
  src.connect(gain);gain.connect(sfxMaster);src.start(0,offset)
  played.add(q.contacts);active.set(q,{src,hit:[.22,.26,.34,.36,1.5][k]})
 }
 function frame(ms,t){
  let k=0
  while(k<ms.length-1&&t>=ms[k])t-=ms[k++]
  return k
 }
 const airSize=[
  [120,124,124,111,111,124,131,120],
  [136,139,139,139,139,136,139,136],
  [120,120,120,103,103,120,130,120],
  [120,120,120,120,120,120,131,120],
  [120,120,120,120,120,120,134,125],
  [120,120,120,120,120,120,123,120],
  [125,120,120,108,108,120,129,120],
  [126,120,120,106,106,120,131,120]
 ]
 function draw(ctx,q,i,lift=0,pick=false){
  if(q.profile.heroClass.id!=='frontliner')return false
  if(!clips)return false
  let r=(10-i)%8,k=0,n=192,size=120,h=158,name
  const ms=Math.round(q.t*1e6)/1000
  const a=q.act
  if(a===1){
   name=q.moving?'Walk':'Idle'
   k=Math.floor((q.moving?q.stride:time)*24)%24;n=160;size=91;h=145
  }else if(a===8){
   name='E'
   const f=((Math.round(spinAngle(q,q.t)*8/Math.PI)+12)%16+16)%16
   k=f%4;r=f>>2;size=114.4;h=164.73
  }else if(a===4&&q.activeMove?.quakeSkill){
   name='Q';k=frame([40,40,40,60,100,20,20,20,20,160,100,60,80],ms)
  }else if(a>=2&&a<=4&&!q.activeMove){
   name='attack'+(a-1);k=frame(clips[a-2].ms,ms)
  }else if(a>=5&&a<=7){
   name=['Dash','Hit','Air'][a-5];k=Math.min(7,Math.floor(8*q.t/Math.max(.001,q.dur)))
  }else {name='Idle';n=160;size=91;h=145}
  if(!pick&&q.netId!=null&&!played.has(q.contacts)){
   const key=a===8?4:q.activeMove?.quakeSkill?3:a>=2&&a<=4&&!q.activeMove?a-2:-1
   if(key>=0&&q.t<.2)play(q,key,Math.max(0,q.t))
  }
  if(a===7)size=airSize[r][k]
  const fx=!pick&&a>=2&&a<=4&&!q.activeMove&&q.hp
  if(fx)chiefRibbon(ctx,a-2,q.t-clips[a-2].impactMs/1000,q.x,q.y,false,q.a)
  ctx.drawImage(imgs[name],k*n,r*n,n,n,q.x-size/2,q.y-lift-h*size/n,size,size)
  if(fx)chiefRibbon(ctx,a-2,q.t-clips[a-2].impactMs/1000,q.x,q.y,true,q.a)
  return true
 }
 return {ready,audio,play,stop,draw,played,loaded:()=>!!clips}
})()
function chiefRibbon(g,j,t,x,y,front,angle){
if(j>2||t<-.14||t>.38)return
const {sin,cos,PI,pow}=Math,C=v=>Math.min(1,Math.max(0,v))
g.save();g.translate(x,y)
function shape(p,color,line=0){g.beginPath();p.forEach(a=>g.lineTo(...a));g.closePath();g.lineJoin='round';if(line){g.strokeStyle='#652513';g.lineWidth=line;g.stroke()}g.fillStyle=color;g.fill()}
const X0=cos(angle),Y0=sin(angle),P=(d,s,z)=>[X0*d-Y0*s,(Y0*d+X0*s)*.58-z]
const path=[[P(10,54,37),P(72,45,36),P(72,-45,35),P(10,-54,36)],[P(-20,19,71),P(39,15,104),P(65,10,58),P(58,8,0)],[P(36,13,0),P(78,12,9),P(77,8,65),P(27,5,91)]][j]
function at(q,off){
let a=1-q
let out=[0,1].map(k=>a*a*a*path[0][k]+3*a*a*q*path[1][k]+3*a*q*q*path[2][k]+q*q*q*path[3][k])
let [dx,dy]=[0,1].map(k=>a*a*(path[1][k]-path[0][k])+2*a*q*(path[2][k]-path[1][k])+q*q*(path[3][k]-path[2][k]))
let n=Math.hypot(dx,dy);return [out[0]-off*dy/n,out[1]+off*dx/n]}
if(front===(Y0>=-.1)){
let head=C((t+[.085,.079,.078][j])/[.123,.081,.171][j]),tail=C((t-.005)/[.169,.185,.265][j])
if(head>tail){
let W=[15,19,22][j],sign=j===1?-1:1
function band(l,r,col,trim=0,end=0){
let A=[],B=[]
for(let i=0;i<=45;i++){
let u=i/45,v=trim+(1-end-trim)*u,q=tail+(head-tail)*v,w=W*Math.pow(sin(PI*u),.68)*(.52+.78*u)*Math.min(1,(head-tail)*2)
A.push(at(q,sign*(l*w)));B.push(at(q,sign*r*w))}
shape(A.concat(B.reverse()),col)}
g.globalAlpha=C((head-tail)*4)
band(-.72,.55,'#682311')
band(-.63,.42,'#de3811',.025,.015)
band(-.47,.37,'#ff8120',.07,.025)
band(-.27,.34,'#ffd444',.16,.04)
band(.015,.30,'#fffce3',.22,.05)
band(.68,.79,'#fff4ae',.25,.16)
band(-.94,-.86,'#ffde72',.06,.36)
g.globalAlpha=1
}}
if(front&&t>=0){
let u=C(t/.32),v=C(t/.135),[X,Y]=P(58,8,[34,0,27][j])
if(j===1){for(let d of [-1,1])for(let k=0;k<4;k++){
let a=X+d*(9+u*(34+k*7)),b=Y+6*sin(k*3.8)-8*u,r=(4+k)*sin(u*PI)**.65
g.globalAlpha=1-u;g.fillStyle='#b87235';g.beginPath();g.ellipse(a,b,r*1.3,r,0,0,7);g.fill();g.fillStyle='#ffe1a0';g.beginPath();g.ellipse(a,b-2,r*1.2,r*.8,0,0,7);g.fill()}}
g.globalAlpha=1
if(v<1){
g.save();g.translate(X,Y);g.rotate([-.22,.1,-1.16][j]);g.scale(1.2,.8)
for(let [size,col] of [[1,'#853316'],[.87,'#ffad19'],[.61,'#fffcd6']]){
let p=[];for(let i=0;i<16;i++){let a=i*PI/8,r=size*(i%2?7:i%4?14:26)*(1-v*v);p.push([r*cos(a),r*sin(a)])}shape(p,col)}
g.restore()}
for(let i=0;i<12;i++){
let a=j===1?-PI*(.08+.84*((i*7)%12)/11):j===2?-1.57+sin(i*4)*.94:i*2.4
let d=(10+(i%5)*4+34*u),px=X+d*cos(a),py=Y+d*sin(a)+(j===2?-35*u:18*u*u)
g.save();g.translate(px,py);g.rotate(a);g.globalAlpha=1-u
let w=(1-u)*(1+i%3*.55)
shape([[-w*3,0],[0,-w],[w*2,0],[0,w]],i%2?'#fff3a2':'#ffaa20',.9)
g.restore()}
}
g.restore()}
