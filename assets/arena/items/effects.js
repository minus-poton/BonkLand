const ArenaItems=(()=>{
 const palette={'magnet':'#ff6862','shield':'#72ccff','banana-peel':'#ffe443','giant-mushroom':'#df93ff','sword':'#7ffff6','morph-charm':'#afff63'}
 const {cos,sin,PI}=Math,tau=2*PI
 async function load(base='assets/arena/'){
  const icons={}
  await Promise.all(Object.keys(palette).map(async id=>{
   const img=new Image()
   img.src=base+id+'.png'
   try{await img.decode()}catch{
    img.src=fallbackSkillIcon(id)
    await img.decode()
   }
   icons[id]=img
  }))
  return icons
 }
 function draw(c,icons,id,event,x,y,t,opt={}){
  if(t<0||!palette[id])return
  const color=palette[id],white='#ffffed',a=opt.angle||0,s=opt.scale||1
  c.save()
  c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round'
  function part(x,y,r,k,f){
   c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);f();c.restore()
  }
  function fill(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
  function ring(r,h,col,w,start=0,end=tau){
   c.beginPath();c.ellipse(0,0,r,h,0,start,end);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function glow(r,col){
   const g=c.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,col+'99');g.addColorStop(1,col+'00')
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
  }
  function icon(w){c.drawImage(icons[id],-w/2,-w/2,w,w)}
  function star(){fill('M0 -11L2 -2 9 0 2 2 0 11 -2 2 -9 0 -2 -2Z',white)}
  function leaf(){fill('M-9 0 Q-1 -11 10 -4 Q5 7 -9 0','#c7ff56');fill('M-9 0 L10 -4 Q4 8 -9 0','#41993d')}
  function burst(u,n,r){
   if(u>=1)return
   c.save();c.globalAlpha*=1-u*u
   ring(4+r*u,4+r*u*.75,color,3*(1-u))
   for(let i=0;i<n;i++){
    const b=i*2.4,d=r*(.3+Math.sqrt(u))*(1+.24*sin(i*17))
    part(d*cos(b),d*sin(b)+22*u*u,b,1-u,()=>{
     if(id==='morph-charm')part(0,0,u*7,1,leaf)
     else if(i%3===0)star()
     else fill('M-17 0L1 -3 12 0 1 3Z',i%2?color:white)
    })
   }
   c.restore()
  }
  if(event==='idle'){
   ring(18,6,color+'aa',2)
   part(0,-28+3*sin(4*t),0,1,()=>{glow(34,color);icon(44);part(16,-15,0,.5+.35*sin(6*t),star)})
  }else if(event==='pickup'){
   const u=Math.min(1,t/.42)
   part(0,-28,0,1,()=>burst(u,12,38))
   c.globalAlpha*=1-u*u
   part(0,-32-65*u,0,1-u*.38,()=>icon(40))
  }else if(id==='shield'&&event==='hit'){
   const u=Math.min(t/.38,1)
   c.rotate(a);c.globalAlpha*=1-u
   ring(12+49*u,12+49*u,'#ceffff',4*(1-u),-1.2,1.2)
   for(let i=-5;i<=5;i++){
    const b=i*.285,d=(46+21*cos(i*4))*Math.sqrt(u)
    part(d*cos(b),d*sin(b),b,1-u,()=>fill('M-19 0L0 -3 13 0 0 3Z',i%2?'#ffe276':white))
   }
   part(0,0,0,2.7*(1-u)**4,star)
  }else if(event==='hit'||event==='end'){
   const u=Math.min(1,t/.44)
   part(0,0,a,1,()=>{
    burst(u,event==='hit'?16:9,event==='hit'?47:29)
    if(event==='hit'&&u<.48)part(0,0,0,1-u*2,()=>{glow(58,color);fill('M-52 0L-5 -5 0 -31 5 -5 52 0 5 5 0 31 -5 5Z',white)})
   })
  }else if(id==='magnet'){
   const radius=opt.radius??160
   for(let j=0;j<3;j++){
    const u=(t*1.6+j/3)%1,r=radius*(1-u)
    part(0,0,0,1,()=>{c.globalAlpha*=sin(PI*u)*.6;ring(r,r,'#ff9279',1.6,t+j,t+j+2.7);ring(r,r,'#76ddff',1.6,t+j+PI,t+j+5.84)})
   }
   for(let j=0;j<14;j++){
    const u=(t*1.7+j*.397)%1,b=j*2.4+.33*u,r=radius*(1-u)
    part(cos(b)*r,sin(b)*r,b,sin(PI*u),()=>fill('M-8 0L6 -4 2 0 6 4Z',j%2?'#ffad83':'#a2faff'))
   }
  }else if(id==='shield'){
   const r=opt.radius??55
   const open=1-(1-Math.min(1,t/.2))**3
   const fade=Math.min(1,Math.max(0,((opt.duration??5)-t)/.16))
   const elapsed=opt.sinceBlock??Infinity
   const wave=Math.max(0,Math.min(1,elapsed/.35))
   const recoil=5*sin(PI*wave)*((1-wave)**2)
   c.translate(0,-32);c.rotate(a)
   c.globalAlpha*=fade
   c.translate(r-recoil,0)
   c.scale(.55+.45*open,open*fade)
   function edge(path,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(path)}
   const barrier=new Path2D('M-31 -53 Q17 0 -31 53 Q-8 0 -31 -53Z')
   edge(barrier,'#45dfff44',9)
   edge(barrier,'#152e56',5)
   edge(barrier,'#97ffff',3)
   c.fillStyle='#318bfa';c.fill(barrier)
   for(const sign of [-1,1]){
    part(-30,sign*53,0,.75,()=>fill('M0 -9L5 0 0 9 -5 0Z','#ffdf84'))
    const b=sign*(.1+.84*wave)
    part(r*(cos(b)-1),r*sin(b),b,1-wave,()=>{glow(28,'#70ecff');star()})
   }
   c.translate(-6,0)
   c.scale(.84,1)
   const plate=new Path2D('M0 -41 Q12 -31 29 -30 L27 -5 Q24 23 0 41 Q-24 23 -27 -5 L-29 -30 Q-12 -31 0 -41Z')
   const metal=c.createLinearGradient(0,-41,0,41)
   ;['#fffac1','#ffcc43','#b4600d','#ffec77','#ff990e'].forEach((v,i)=>metal.addColorStop(i/4,v))
   edge(plate,'#221a28',5)
   c.fillStyle=metal;c.fill(plate)
   c.save()
   c.scale(.81,.82)
   edge(plate,'#583515',3)
   const enamel=c.createLinearGradient(-8,-34,10,37)
   enamel.addColorStop(0,'#69eeff');enamel.addColorStop(.4,'#1976ed');enamel.addColorStop(1,'#071950')
   c.fillStyle=enamel;c.fill(plate)
   c.clip(plate)
   fill('M0 -42L32 -32 25 20 0 42Z','#0a1c6266')
   part(0,((t*.72)%1)*155-80,-.48,1,()=>fill('M-60 -6H60V6H-60Z','#ffffff42'))
   c.restore()
   const crest=new Path2D('M0 -27L6 -8 21 -3 6 3 0 24 -6 3 -21 -3 -6 -8Z')
   edge(crest,'#152552',3)
   c.fillStyle=metal;c.fill(crest)
   fill('M0 -24L0 -3 -18 -3 -5 -8ZM0 -3L18 -3 5 2 0 20Z',white)
   fill('M0 -11L6 -3 0 5 -6 -3Z','#00cfff')
   if(wave<1){
    c.globalAlpha*=1-wave
    edge(plate,white,5);glow(55,'#bfffff')
   }
  }else if(id==='banana-peel'){
   const u=Math.min(t/.24,1)
   part(0,-8-18*sin(PI*u),.08*sin(5*t),u+.16*sin(u*PI),()=>{glow(24,color);icon(36)})
   if(u<1)ring(u*31,9*u,color,2*(1-u))
   else part(12,-18,0,.5*Math.max(0,sin(4*t)),star)
  }else if(id==='giant-mushroom'){
   const u=Math.min(1,t/.48),r=opt.radius??92
   if(u<1){
    c.save();c.globalAlpha*=1-u*u
    ring(r*u,r*u*.66,'#963bdb',12);ring(r*u,r*u*.66,'#ffe1ff',3)
    c.restore()
   }
   ring(47,14,'#e29aff',2,4*t,4*t+4.7)
   for(let j=0;j<7;j++){
    const f=(t*1.45+j*.37)%1
    part((j%2?1:-1)*(41+j*3),-103*f,0,.82,()=>{
     c.globalAlpha*=sin(PI*f)
     fill('M0 -12L9 -1 3 -4 3 10 -3 10 -3 -4 -9 -1Z',j%2?'#ffea68':color)
    })
   }
  }else if(id==='sword'){
   c.rotate(a)
   const len=Math.min(126,opt.travel??126),grad=c.createLinearGradient(-len,0,0,0)
   grad.addColorStop(0,'#00ccff00');grad.addColorStop(1,'#c3ffff')
   c.fillStyle=grad;c.beginPath();c.moveTo(-len,0);c.lineTo(-12,-9);c.lineTo(6,0);c.lineTo(-12,9);c.fill()
   for(let j=0;j<6;j++){
    const u=(t*4+j*.31)%1
    part(-len*u,(j%2?1:-1)*(7+u*10),0,.55*(1-u),star)
   }
   glow(35,color);part(0,0,PI/4,1,()=>icon(50))
  }else if(id==='morph-charm'){
   if(opt.foliage){
    c.drawImage(opt.foliage,0,33,81,69,-46,-68,92,81)
    c.drawImage(opt.foliage,0,33,81,69,-17,-30,59,51)
   }else{
    for(let i=0;i<7;i++)part(24*cos(i*2.4),-29+16*sin(i*2.4),0,1,()=>{
     fill('M-22 6Q-33 -8 -17 -14Q-10 -33 6 -20Q26 -21 23 -3Q32 14 7 17Q-14 26 -22 6','#184e32')
     fill('M-21 1Q-25 -14 -12 -12Q-9 -28 7 -15Q26 -16 18 1Q5 -6 0 7Q-6 -2 -21 1','#5cad42')
    })
   }
   part(0,-32,0,1,()=>burst(Math.min(1,t/.52),17,61))
  }
  c.restore()
 }
 return {draw,load}
})()
