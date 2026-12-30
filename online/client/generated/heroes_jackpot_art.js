// GENERATED render-only adaptation from pinned Balance V2 + IQ bot 4b408fb-0cc826e; do not edit.
const jackpot=(()=>{
 const active=q=>q?.profile?.heroClass===jackpotHero
 const {sin,cos,PI,min,max,abs}=Math
 const sheet=heroSpriteRegistry.jackpot.actions
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const face=a=>(Math.round(2-a*4/PI)+8)%8
 const frames=[24,24,32,32,46,18,14,32]
 function draw(ctx,act,i,f,x,y,w){
  const image=sheet[act]
  if(image?.naturalWidth)ctx.drawImage(image,128*f,128*i,128,128,x-w/2,y-w*100/128,w,w)
 }
 function portrait(ctx,d,x,y,size){
  draw(ctx,0,(10-d)%8,reduced.matches?0:Math.floor(performance.now()*.012)%24,x,y,size*1.45)
 }
 function body(ctx,q,lift){
  const act=q.act===1?(q.moving?1:0):q.act>7?0:q.act
  const f=act<2?Math.floor(time*(act?30:12))%24:min(frames[act]-1,Math.floor(q.t*frames[act]/max(.01,q.dur)))
  draw(ctx,act,face(q.a),max(0,f),q.x,q.y+13-lift,141)
 }
 const buffers=new Map()
 function play(q,key,delay=0){
  if(!sfxReady()||q!==p&&(!inView(q,100)||!visible(q,p)))return
  const at=time
  if(!buffers.has(key))buffers.set(key,fetch('heroes/jackpot/'+key+'.wav').then(r=>r.arrayBuffer()).then(raw=>sfxCtx.decodeAudioData(raw)).catch(()=>null))
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||time-at>.15||!active(q)||!ready||pause)return
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
   src.buffer=buf
   gain.gain.value=q===p?.64:.18
   src.connect(gain).connect(sfxMaster)
   src.start(sfxCtx.currentTime+Math.max(0,delay-(time-at)))
  })
 }
 const names=['shield','banana-peel','magnet','sword','giant-mushroom','morph-charm','chicken','bomb']
 const labels=['Khiên','Vỏ chuối','Nam châm','Kiếm','Nấm khổng lồ','Bùa biến hình','Đùi gà','Bom']
 const icons=names.map(id=>loadSprite('assets/arena/'+id+'.png','jackpot'))
 const tree=loadSprite('assets/arena/fruit-tree/frames/idle/00.png','jackpot')
 customSpriteImages.push(...icons,tree)
 function readyE(q){return !q.spin777&&q.profile.skillReady[1]<=time}
 function cast(q,a){
  if(!readyE(q)||q.act===7||q.act===6)return false
  if(!q.win777){
   q.spin777={at:time,id:rollJackpot(q)}
   q.show777=q.spin777
   if(q===p){destination();play(q,'E-slot')}
   return true
  }
  if(q.act!==1)return false
  const id=q.win777
  wild.reveal(q)
  if(id==='chicken'){
   const old=q.hp
   applyRecovery(q,min(maxHp(q),old+Math.round(maxHp(q)*.45*(has(q,'forager')?1.25:1))))
   vfxHeal(q,q.hp-old,false)
   buff(q,id)
  }else if(id==='magnet'){q.magnet=time+10;wild.itemCue(q,id);buff(q,id)}
  else if(id==='bomb'){wild.itemCue(q,'chip');items.push({x:q.x,y:q.y,kind:3,owner:q,air:true,age:0,angle:a,flight:.85,speed:330,boost:true,fromSkill:true})}
  else wild.use(q,a,id)
  q.win777=null
  q.profile.skillReady[1]=time+effectiveSkillCooldown(q,jackpotHero.skills[1])
  return true
 }
 function tick(){
  for(const q of units)if(active(q)){
   if(!q.hp){q.spin777=q.win777=q.show777=q.guard777=q.buff777=null;continue}
   if(q.spin777&&time>=q.spin777.at+2.2){q.win777=q.spin777.id;q.spin777=null}
  }
 }
 function shown(q,sk){
  if(!q.win777)return sk
  const i=names.indexOf(q.win777)
  return {...sk,name:labels[i],icon:'assets/arena/'+q.win777+'.png',hint:'Dùng '+labels[i]+' cường hóa.'}
 }
 function absorb(q){
  if(!active(q)||!q.disguise)return false
  wild.reveal(q)
  spawnFloat(q.x,q.y-80,'−0 HP','#baff91',18,58,.6)
  return true
 }
 function resist(q,d,kind){
  if(!active(q))return d
  if(!q.guard777||time-q.guard777.at>.32)q.guard777={at:time,kind}
  return d*.5
 }
 function buff(q,id){if(active(q)){wild.itemCue(q,'chip');q.buff777={at:time,id,a:q.a}}}
 const colors=['#ff4036','#28d3ff','#ffbb22']
function chip(g,n,spin=0,stack=n===2?4:1){
g.save();g.rotate(.16*Math.sin(spin));g.scale(1,.83+.13*Math.cos(spin))
for(let j=stack-1;j>=0;j--){
g.save();g.translate(0,j*5-(stack-1)*2.5);g.rotate(spin+j*.26)
g.fillStyle=['#98112a','#124eaf','#b65106'][n];g.strokeStyle='#3c1417';g.lineWidth=1.4
g.beginPath();g.arc(0,0,11,0,7);g.fill();g.stroke()
g.strokeStyle=colors[n];g.lineWidth=4;g.beginPath();g.arc(0,0,8,0,7);g.stroke()
g.strokeStyle='#fff5bc';g.lineWidth=3.6
for(let k=0;k<6;k++){g.rotate(Math.PI/3);g.beginPath();g.arc(0,0,8.5,0,.47);g.stroke()}
g.fillStyle='#ffef9e';g.fillRect(-2.6,-2.6,5.2,5.2);g.restore()
}g.restore()}
const clamp=v=>Math.max(0,Math.min(1,v)),ease=(t,a,b)=>.5-.5*Math.cos(Math.PI*clamp((t-a)/(b-a)))
const sideOf=i=>i>=1&&i<=4?1:-1
function lever(i,t){
let a=ease(t,.39,.58)-ease(t,.71,.96)
return [sideOf(i)*(65-10*Math.sin(a*Math.PI)), -76+a*51]
}
function machine(g,i,t,key){
let sign=sideOf(i),k=ease(t,.02,.24)-ease(t,1.92,2.15)+.08*Math.sin(Math.PI*clamp((t-.17)/.16)),gold=['#fff9b5','#ffbd36','#b55105','#ffdb66'],ruby=['#ff5049','#ba1429','#610b22','#b41d26'],hit=ease(t,1.37,1.46)-ease(t,1.46,1.72)
if(k<=0)return
g.save();g.translate(600,167);g.scale(k,k)
const grad=(y,h,p)=>{let f=g.createLinearGradient(0,y,0,y+h);p.forEach((v,j)=>f.addColorStop(j/(p.length-1),v));return f}
function box(x,y,w,h,r,col,stroke='#32101a',lw=2){g.fillStyle=Array.isArray(col)?grad(y,h,col):col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke()}}
function circle(x,y,r,col){box(x-r,y-r,r*2,r*2,r,col,'#5b260e',1)}
let [X,Y]=lever(i,t);X-=145*sign
g.lineCap='round'
for(let [w,col] of [[10,'#35111a'],[6,'#ee9c20'],[2,'#ffe890']]){
g.beginPath();g.moveTo(-57*sign,-50);g.lineTo(-72*sign,-50);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
circle(X,Y,10,ruby);circle(X-3,Y-4,2.5,'#fff2b9')
if(hit){g.shadowBlur=32;g.shadowColor='#ffd34d'}
box(-56,-135,112,128,15,gold)
box(-51,-130,102,120,12,ruby)
box(-40,-151,80,32,16,gold)
box(-36,-147,72,24,12,'#6b0d23')
g.textAlign='center';g.fillStyle='#ffdf76';g.font='bold 14px sans-serif';g.fillText('✦  777  ✦',0,-130)
box(-60,-118,120,73,10,gold)
box(-55,-112,110,61,6,'#391426')
for(let j=0;j<3;j++){
let x=(j-1)*36,stop=1.02+j*.19,d=clamp((t-.23)/(stop-.23)),v=(1-d)**1.45*(6+j*3),off=t>stop?Math.sin((t-stop)*47)*Math.exp(-(t-stop)*19)*6:0
g.save();box(x-17,-110,34,57,4,['#9a673c','#ffedb1','#ffffea','#ffedbe','#ad7540'],'#6a311a',1);g.clip()
for(let m=Math.floor(v)-1;m<=Math.ceil(v)+1;m++){
let y=-81+(v-m)*55+off
const publicKey=key<0?Math.floor(t*17+j*3)%icons.length:key;g.drawImage(icons[(publicKey+m*(j===1?-1:1)+icons.length*3)%icons.length],x-16,y-16,32,32)
}g.restore()
}
g.shadowBlur=0
for(let j=0;j<9;j++)circle(-48+j*12,-49,2.1,hit||Math.floor(t*13+j)%3===0?'#fffdd6':'#f69b1a')
box(-47,-41,94,30,6,gold);box(-42,-37,84,18,5,'#330f17');box(-49,-22,98,9,4,gold)
box(-61,-12,122,14,4,gold)
g.restore()
}
 let tx=660,ty=758
 window.addEventListener('resize',()=>{if(document.readyState==='complete'&&active(p)&&p.show777)destination()})
 function destination(){
  const slot=ui.active.children[1]?.querySelector('.active-skill-icon')
  if(!slot)return
  const box=c.getBoundingClientRect(),icon=slot.getBoundingClientRect()
  if(!box.width||!icon.width)return
  tx=max(40,min(1160,((icon.x+icon.width/2)-box.x)/box.width*1200))
  ty=min(753,max(48,800*(icon.y+icon.height/2-box.y)/box.height))
 }
 function hud(){
  const rolling=Boolean(active(p)&&p.show777&&time-p.show777.at<2.16)
  if(ui.notice.classList.contains('rolling777')!==rolling)ui.notice.classList.toggle('rolling777',rolling)
  if(!active(p)||!p.show777)return
  const t=time-p.show777.at,key=names.indexOf(p.show777.id)
  if(t>4.1||t<0)return
  if(!reduced.matches)goldRain(g,t)
  if(t<2.16)machine(g,0,reduced.matches?1.6:t,key)
  if(key<0||t<1.4||t>=2.2||reduced.matches)return
  const a=clamp((t-1.4)/.53)
g.save();g.translate(600,95)
for(let j=0;j<22;j++){
g.save();let r=47+a*(80+j%4*20)
g.translate(cos(j*2.4)*r,sin(j*2.4)*r*.6);g.globalAlpha=1-a;g.fillStyle='#ffdc63';g.rotate(j+a*4);g.fill(new Path2D('M0 -9 L2 -2 L6 0 L2 2 L0 9 L-2 2 L-6 0 L-2 -2Z'));g.restore()}
g.restore()
let v=ease(t,1.77,2.2),size=ease(t,1.43,1.65)*(36+9*sin(v*PI)),px=600+(tx-600)*(1-(1-v)**3),py=144+(ty-144)*v*v+43*sin(a*PI)
g.save();g.translate(px,py);g.shadowColor='#ffdb48';g.shadowBlur=t<2.22?20:0;g.drawImage(icons[key],-size,-size,size*2,size*2);g.restore()
}
const payout=[1.4, 1.41, 1.49, 1.53, 1.59, 1.66, 1.7, 1.77, 1.85, 1.89, 1.98, 2.07, 2.19, 2.32, 1.4936, 1.515, 1.5482, 1.5977, 1.6362, 1.6706, 1.7116, 1.7276, 1.7872, 1.8057, 1.8524, 1.879, 1.9233, 1.972, 1.992, 2.0472, 2.0703, 2.1193, 2.144, 2.1778, 2.2268, 2.2488, 2.3004, 2.3226, 2.362, 2.4096, 2.436, 2.4832, 2.5038, 2.5413, 2.61, 2.66, 2.74, 2.82, 2.88, 2.97, 3.06, 3.13, 3.24, 3.38, 3.54, 3.76]
const shine=new Path2D('M0 -12L2 -2L9 0L2 2L0 12L-2 2L-9 0L-2 -2Z')
function goldRain(g,t){
 if(t<1.4||t>4.1)return
 payout.forEach((start,j)=>{
 const a=t-start
 if(a<0||a>.96)return
 for(let k=0;k<(start<1.5?5:start<2.4?2:1);k++){
 const id=j*13+k*7,side=(j+k)%2?1:-1
 const tail=start>=2.2,life=tail?.49+.15*sin(id):.69+.16*sin(id)
 const u=a/life
 if(u>=1)continue
 let x=tail?tx+side*(36+u*(75+48*cos(id))):600+side*(32+u*(262+133*cos(id)))
 let y=tail?ty-8+u*64-4*u*(1-u)*(82+46*sin(id*4)):137+u*146-4*u*(1-u)*(107+51*sin(id*4))
 g.save();g.globalAlpha=(1-ease(u,.67,1))*(1-ease(t,3.78,4.1))
 g.translate(x,y);g.rotate(side*(.3+u*2))
 let r=9+3*cos(id*7),w=.15+.85*abs(cos(id+u*12))
 g.scale(r/10,r/10)
 function disk(dx,rad,color){g.fillStyle=color;g.beginPath();g.ellipse(dx,0,rad*w,rad,0,0,7);g.fill()}
 disk(2,11,'#8b3c0d');disk(1,10,'#e98509');disk(-1,10,'#ffda44');disk(-1,8,'#b7640a');disk(-1,6.7,'#ffaf0c')
 g.fillStyle='#fff8a3';g.save();g.scale(.5*w,.5);g.fill(shine);g.restore()
 if(w>.85){g.translate(-6,-7);g.scale(.72,.72);g.fillStyle='#ffffdf';g.fill(shine)}
 g.restore()
 }
 })
}
 function shot(o){
  g.save()
  g.translate(o.x,o.y-o.visualY)
  g.rotate(o.angle)
  const n=o.move.chip-1
  g.fillStyle=colors[n];g.strokeStyle='#361527';g.lineWidth=2
  const tail=new Path2D('M3 -6L-46 -2L-20 0L-54 5L2 5Z')
  g.stroke(tail);g.fill(tail)
  g.scale(.82,.82);chip(g,n,time*32,n===2?3:1)
  g.restore()
 }
 function disguise(q){if(tree.naturalWidth)g.drawImage(tree,60,67,264,237,q.x-53,q.y-87,106,95)}
 const gold='#ffda74',white='#fff7df'
 function text(s,x,y,r,c){g.textAlign='center';g.fillStyle=c;g.font='bold '+r+'px system-ui';g.fillText(s,x,y)}
 function dot(x,y,r,c,h=r){g.beginPath();g.ellipse(x,y,r,h,0,0,7);g.fillStyle=c;g.fill()}
function guard(t,card,side){
 if(t<0||t>.85)return
 let u=sat((t-.18)/.54)
 g.save();g.translate(side*80,-82);g.globalAlpha=1-u*u
 for(let i of [-1,1]){
 g.save();g.translate(i*u*34,u*u*65-u*33);g.rotate(i*u*.86)
 g.beginPath();g.rect(i<0?-40:0,-50,40,100);g.clip()
 if(card){g.fillStyle=gold;g.beginPath();g.roundRect(-25,-36,50,72,5);g.fill();g.fillStyle='#681534';g.fillRect(-21,-32,42,64);text('♦',0,10,32,gold);text('J',-13,-15,15,white);text('J',13,27,15,white)}
 else {dot(0,0,32,'#a35313');dot(0,-2,30,gold);for(let j=0;j<12;j++)dot(26*cos(j*PI/6),26*sin(j*PI/6)-2,3,'#ad3119');dot(0,-2,21,'#9e4814');text('♠',0,7,27,white)}
 g.restore()}
 for(let j=0;j<15;j++){let r=23+u*(45+j%4*13);text('✦',r*cos(j*2.4),r*sin(j*2.4),10+j%4*3,gold)}
 g.restore()
}
 function overlay(q){
  if(!active(q)||!q.hp||!inView(q,160)||q!==p&&!visible(q,p))return
  g.save();g.translate(q.x,q.y);g.scale(.55,.55)
  if(q.guard777&&!reduced.matches){
   const {at,kind}=q.guard777,t=time-at
   if(t<.85){
    guard(t,['item','bleed','poison'].includes(kind),cos(q.a)<0?-1:1)
    if(['root','slow','paralyze'].includes(kind)){
     g.globalAlpha=1-t/.85
     const symbol={root:'✤',slow:'⌄',paralyze:'ϟ'}[kind]
     for(let j=-1;j<2;j++)text(symbol,j*44,-14-32*t-abs(j)*10,36,kind==='root'?'#a6ff55':'#a2faff')
    }
   }
  }
  if(q.buff777&&!reduced.matches){
   const {at,id,a}=q.buff777,t=time-at
   if(t<.55){
    const f=min(1,t/.26),eat=id==='chicken'||id==='giant-mushroom'
    const pull=eat||id==='morph-charm'||id==='magnet'?ease(t,.28,.54):0
    const x=cos(a)*(32+64*f),y=sin(a)*68*f-46-55*sin(PI*f)
    const ix=cos(a)*(96-pull*61),iy=sin(a)*(68-56*pull)-46-39*pull
    if(f<1){g.save();g.translate(x,y);chip(g,2,t*22,1);g.restore()}
    const im=icons[names.indexOf(id)],r=19+13*sin(PI*t/.55)
    g.globalAlpha=1-clamp((t-.32)/.23)
    if(im?.naturalWidth)g.drawImage(im,ix-r,iy-r,2*r,2*r)
    if(f===1)for(let j=0;j<7;j++)text('✦',x+cos(j*6.28/7)*r*1.5,y+sin(j*6.28/7)*r*1.5,19,gold)
   }
  }
  g.restore()
 }
 const disc=dot,label=text,sat=clamp
 const blasts=[]
 function reset(){blasts.length=0;ui.notice.classList.remove('rolling777')}
 function explode(m){blasts.push({x:m.x,y:m.y,at:time})}
 function paint(){
  for(let i=blasts.length-1;i>=0;i--){
   const m=blasts[i],age=time-m.at
   if(age<0||age>.7){blasts.splice(i,1);continue}
   if(!inView(m,200)||reduced.matches)continue
   g.save();g.translate(m.x,m.y-20);g.scale(.67,.67);bomb777(1.96+age*1.22);g.restore()
  }
 }
 function bomb(m){
  const f=clamp(m.age/m.flight),h=sin(PI*f)*68
  g.save();g.translate(m.x,m.y)
  disc(0,0,17,'#00171e66',6)
  const land={x:m.x,y:m.y}
  shift(land,m.angle,m.speed*max(0,m.flight-m.age))
  g.strokeStyle='#ff8036';g.lineWidth=2;g.setLineDash([7,5]);g.beginPath();g.arc(land.x-m.x,land.y-m.y,120,0,PI*2);g.stroke();g.setLineDash([])
  g.translate(0,-h-24);g.scale(.48,.48)
  bomb777(.48+f*1.47)
  g.restore()
 }
 function bomb777(t){
 const E=(l,r)=>ease(t,l,r),fly=E(1.12,1.77),swell=E(.58,.77),p=sin(PI*E(.57,.88)),dt=t-1.96
 const x=0,y=0,r=31+24*swell+12*p+5*E(1.77,1.94)
 function path(d,c,w=0){let a=new Path2D(d);g.fillStyle=c;g.fill(a);if(w){g.strokeStyle='#321322';g.lineWidth=w;g.stroke(a)}}
 function glow(X,Y,R,c){let f=g.createRadialGradient(X,Y,0,X,Y,R);f.addColorStop(0,c);f.addColorStop(1,'#ff560000');disc(X,Y,R,f)}
 function star(X,Y,R){g.save();g.translate(X,Y);g.scale(R,R);path('M0 -1 L.16 -.18 1 0 .16 .18 0 1 -.16 .18 -1 0 -.16 -.18Z','#fffbd1');g.restore()}
 if(dt<0){
 if(swell)glow(x,y,110+12*sin(22*t),'#ff9c0099')
 g.save();g.translate(x,y);g.rotate(-.1*p+.09*sin(fly*PI*2)+.05*sin(t*68)*E(1.77,1.96));g.scale(r/55,r/55)
 g.lineCap='round'
 for(let [c,w] of [['#421825',10],['#ffa435',5]]){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D('M13 -47 Q30 -93 53 -66'))}
 glow(54,-66,26,'#ff6500');star(54,-66,13+6*cos(t*46))
 for(let j=0;j<7;j++){let u=(t*4+j+2)%1;star(54+cos(j*2.3)*u*29,-66+sin(j*2.3)*u*29,3*(1-u))}
 let f=g.createRadialGradient(-21,-30,1,0,0,58);['#827798','#403551','#21162e','#100d1d','#8c4142'].forEach((c,i)=>f.addColorStop(i/4,c))
 disc(0,0,58,'#210f1c');disc(0,0,55,f)
 disc(-30,-31,12,'#fff8dbbb',5)
 path('M-25 -48L-21 -62H21L25 -48Z','#f7aa2e',3);disc(0,-62,21,'#ffed87',5);disc(0,-62,16,'#431820',2.7)
 if(t<.58)label('!',0,21,51,'#ffd552')
 else{
 path('M-53 -18Q0 -25 53 -18L53 20Q0 26 -53 20Z','#ffba27',3)
 for(let j=-1;j<=1;j++){let a=j*32;g.fillStyle='#920e2a';g.fillRect(a-15,-16,30,34);label(t<.81+j*.085?String(Math.floor(t*37+j)%10):'7',a,12,31,'#fff6ab')}
 for(let j=-3;j<=3;j++)disc(j*13,30-abs(j)*1.7,2.4,'#ffdb4d')
 if(t>1.78){g.globalAlpha=E(1.78,1.96)**3;disc(0,0,56,'#fff6bf')}
 }
 g.restore()
 if(t>.88&&t<1.22)star(x+38,y-27,17*sin((t-.88)*9))
 return}
 let a=sat(dt/.85),out=1-(1-a)**4
 g.save();g.translate(x,y);g.globalAlpha=1-a
 glow(0,0,250,'#ff7200')
 g.lineWidth=7*(1-a);g.strokeStyle='#ffd662';g.beginPath();g.ellipse(0,42,198*out,44*out,0,0,7);g.stroke()
 for(let j=0;j<19;j++){
 let h=j*2.4,d=(76+42*sin(j*17))*out,R=(25+18*sin(j*7))*sin(PI*a)**.6
 let X=cos(h)*d,Y=sin(h)*d*.67-98*a
 disc(X,Y,R+3,'#311d32');disc(X,Y,R,'#644051');disc(X-3,Y-6,R*.81,'#93605a')
 }
 for(let [size,col] of [[1,'#70232a'],[.95,'#ff5916'],[.76,'#ffb819'],[.53,'#fff9b3']]){
 let r=190*size*min(1,dt*11)*(1-sat(dt/.55))**.8
 g.beginPath()
 for(let j=0;j<32;j++){let h=j*PI/16+.13,l=r*(j%2?.37:.86+.22*sin(j*4));g.lineTo(l*cos(h),l*sin(h)-25*a)}
 g.closePath();g.fillStyle=col;g.fill()}
 for(let j=0;j<42;j++){
 let h=j*2.4,d=(120+86*cos(j*13))*out
 g.save();g.translate(cos(h)*d,sin(h)*d*.73-82*out+172*a*a);g.rotate(h+a*10)
 if(j%4===0){g.scale(.2+.8*abs(cos(h+14*a)),.9);chip(g,2,a,1)}
 else if(j%3===0)label('♦♠♥♣'[j%4],0,0,17,'#ffda5c')
 else star(0,0,4+6*abs(sin(j)))
 g.restore()}
 g.restore()
}
 return {reset,bomb,paint,explode,active,portrait,body,cast,tick,shown,readyE,absorb,resist,buff,play,shot,hud,overlay,disguise}
})()
