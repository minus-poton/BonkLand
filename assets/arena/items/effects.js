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
 const crystalPaths=new Map()
 function crystal(c,d,color,edge,width=1.5){
  let shape=crystalPaths.get(d)
  if(!shape){shape=new Path2D(d);crystalPaths.set(d,shape)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(shape)}
  c.fillStyle=color;c.fill(shape)
 }
 function ward(c,img,event,t,a,opt){
  const reduced=typeof vfxReducedMotion!=='undefined'&&vfxReducedMotion
  const r=opt.radius??55,ink='#102950',ice='#b9ffff',gold='#ffcd53'
  const gem=(d,col,b,w)=>crystal(c,d,col,b,w)
  const flare='M-13 0L-3 -2 0 -13 2 -3 12 0 3 2 0 13 -2 3Z'
  const shard='M-8 0L1 -3 11 0 0 2Z'
  const up=Math.max(0,-sin(a))
  c.translate(0,-21)
  if(event==='hit')c.translate(0,-.21*r*sin(a))
  c.scale(1,.79)
  c.rotate(a)
  if(event==='hit'){
   const u=Math.min(1,t/.34),v=1-u
   c.globalAlpha*=v*v
   if(!reduced)for(let i=-3;i<=3;i++){
    const b=i*.45+.08*sin(i*7),d=(25+14*cos(i*5))*Math.sqrt(u)
    c.save();c.rotate(b);c.translate(d,0);c.scale(v*(i%2?1.6:1),v)
    gem(shard,i%2?gold:ice,ink,2);c.restore()
   }
   c.scale(1+v,1+v)
   gem(flare,'#ffffe8','#54dcff',3)
   return
  }
  if(event==='end'){
   const u=Math.min(1,t/.34)
   c.globalAlpha*=(1-u)**2
   for(const sign of [-1,1])for(let i=0;i<3;i++){
    const b=sign*(.13+.31*i)*(1-u)
    c.save();c.rotate(b);c.translate(r-16*u,0);c.rotate(sign*(.8+u));c.scale(1-u,1-u)
    gem(shard,i===1?gold:ice,ink,2);c.restore()
   }
   return
  }
  const p=Math.min(1,t/.21),open=1-(1-p)**3
  const fade=Math.min(1,Math.max(0,((opt.duration??5)-t)/.13))
  const hit=Math.min(1,Math.max(0,(opt.sinceBlock??Infinity)/.31))
  const kick=reduced?0:6*sin(PI*hit)*(1-hit)**2
  c.globalAlpha*=fade
  c.translate(-kick,0)
  const span=(.12+.88*open)*fade
  c.save()
  c.scale(r/55,r/55*span)
  const band='M27 -48Q60 -27 59 0Q60 27 27 48L33 32Q46 0 33 -32Z'
  const light=c.createLinearGradient(29,0,58,0)
  light.addColorStop(0,'#228cff36');light.addColorStop(.68,'#128aefa8');light.addColorStop(1,'#87faff')
  gem(band,light,'#104075',3)
  for(const sign of [-1,1]){
   c.save();c.scale(1,sign)
   gem('M25 49Q51 35 60 4L55 8Q46 32 29 40Z','#29ceff',ink,2)
   gem('M29 44Q49 31 56 12L48 23 43 31Z','#f1ffff')
   gem('M32 33L40 15 49 22Z','#84ffffa6')
   gem('M40 15L52 5 49 22Z','#0b61c387')
   gem('M24 51L29 37 36 36 36 43Z',gold,ink,2.6)
   gem('M24 51L32 40 36 36 29 37Z','#fff8bd')
   gem('M41 29L44 20 50 20 48 26Z',ice,'#175291',1)
   if(hit<1||p<1){
    const v=hit<1?hit:p
    c.globalAlpha*=1-v
    c.rotate(v*PI/3);c.translate(55,0);c.scale(.95,.95);gem(flare,'#fffde0')
   }
   c.restore()
  }
  c.restore()
  c.translate(r,0);c.rotate(-a)
  const size=(.32+.68*open+(reduced?0:.13*sin(p*PI))+.12*(1-hit))*fade
  c.scale(size*(1-.24*up),size*(1-.24*up)/.79)
  c.imageSmoothingEnabled=true
  c.drawImage(img,-21,-21,42,42)
  if(!reduced){
   const u=(t%1.9)/.44
   if(u<1){
    c.translate(-13+24*u,-7-5*sin(PI*u));c.scale(.55*sin(PI*u),.65*sin(PI*u))
    gem(flare,'#fffde0')
   }
  }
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
  }else if(id==='shield'){
   ward(c,icons.shield,event,t,a,opt)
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
