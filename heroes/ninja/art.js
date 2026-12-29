const ninjaArt=(()=>{
 const imgs={idle:heroSpriteRegistry.ninja.actions[0],run:heroSpriteRegistry.ninja.actions[1]}
 for(const key of ['Q','Q3','E','Dash','Air','Hit','atk1','atk2','atk3']){
  imgs[key]=loadSprite('heroes/ninja/'+key+'.webp')
  customSpriteImages.push(imgs[key])
 }
 const buffers=new Map()
 function sound(q,key){
  if(!sfxReady()||q!==p&&(!inView(q,100)||!visible(q,p)))return
  if(!buffers.has(key))buffers.set(key,fetch('heroes/ninja/'+key+'.wav?v='+(key.startsWith('Q')?'soft2':'jade1')).then(r=>r.arrayBuffer()).then(b=>sfxCtx.decodeAudioData(b)).catch(()=>null))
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

 const {sin,cos,PI}=Math,pi=PI,cap=v=>Math.max(0,Math.min(1,v)),ease=v=>1-(1-cap(v))**3
 let g,reduced
 const edges=[[[-15.8, -41.2], [-15.8, -74.2], [-12.0, -34.5], [-12.0, -60.0], [-6.8, -18.0], [-6.0, -20.2], [-3.0, -3.0], [-3.0, 18.0], [-3.0, 1.5], [-2.2, 26.2]], [[1.5, -39.0], [1.5, -72.8], [10.5, -33.8], [21.0, -60.8], [21.0, -19.5], [43.5, -24.8], [21.8, -5.2], [45.0, 12.8], [20.2, -0.8], [42.8, 21.0]], [[18.0, -42.0], [18.0, -75.0], [27.8, -39.0], [42.0, -69.0], [36.0, -26.2], [68.2, -38.2], [34.5, -12.0], [66.8, -0.8], [32.2, -6.8], [62.2, 8.2]], [[24.0, -47.2], [24.0, -80.2], [28.5, -45.8], [38.2, -78.8], [30.0, -34.5], [52.5, -53.2], [27.0, -19.5], [49.5, -15.0], [24.8, -14.2], [45.8, -5.2]], [[15.8, -51.8], [15.8, -84.8], [12.8, -51.0], [12.0, -84.8], [6.8, -39.0], [6.0, -60.8], [3.8, -23.2], [3.0, -21.8], [3.0, -17.2], [2.2, -11.2]], [[-1.5, -54.0], [-1.5, -86.2], [-10.5, -51.0], [-21.0, -84.0], [-21.0, -37.5], [-43.5, -56.2], [-21.8, -21.0], [-45.0, -16.5], [-20.2, -15.0], [-42.8, -6.0]], [[-18.0, -51.0], [-18.0, -84.0], [-27.8, -45.8], [-42.0, -75.8], [-36.0, -30.8], [-68.2, -42.0], [-34.5, -14.2], [-66.8, -3.0], [-32.2, -9.0], [-62.2, 6.8]], [[-24.0, -45.8], [-24.0, -78.8], [-28.5, -39.0], [-38.2, -66.0], [-30.0, -22.5], [-52.5, -27.8], [-27.0, -6.8], [-49.5, 11.2], [-24.8, -1.5], [-45.8, 20.2]]]
 function jump(q){
  const m=q.activeMove,u=cap((q.t-m.impact)/m.recoilTime)
  return 160*u*(1-u)
 }
function path(c,p){g.fillStyle=c;g.fill(new Path2D(p))}
function oval(x,y,r,b,c){g.beginPath();g.ellipse(x,y,r,b,0,0,PI*2);g.fillStyle=c;g.fill()}
const dark='#061f20',jade='#00db84',light='#e2ffe6'

 const palettes=[
 ['#092136','#171346','#063d62','#2f2573','#00a994'],
 ['#006957','#164d94','#00bd91','#008de3','#68ffde'],
 ['#00ed99','#00b4ce','#96ffcd','#01ffcc','#fbffdf'],
 ['#ecfff1','#96ffe6','#fffde2','#caffff','#ffffff']].map(row=>row.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))))
 function ground(ctx){
  g=ctx
  for(const q of units){
   const mark=q.ninjaMark
   if(!mark||q.disguise||(!mark.landed&&mark.token!==q.contacts)||time-mark.start>1.56)continue
   if(q!==p&&(!visible(q,p)||!inView(mark,320)))continue
   const age=time-mark.start
   const t=(age-2*ninjaBeat-.435)*60,j=age*60+20
   const X=mark.x+80*cos(mark.angle),Y=mark.y+80*sin(mark.angle)
   g.save()
   g.translate(X,Y+7);g.scale(1,.66);g.rotate(Math.atan2(sin(mark.angle)/.66,cos(mark.angle)))
 const smooth=x=>cap(x)**2*(3-2*cap(x))
 const rise=smooth((t+1)/13),pop=smooth((t-5)/16),fade=smooth((t-17)/19)
 const size=1+.075*rise+.405*pop+.15*smooth((t-14)/22)
 if(!vfxReducedMotion)g.scale(size,size)
 const gradients=[]
 function bright(id){
  if(gradients[id])return gradients[id]
  const cols=palettes[id]
  const ramp=g.createRadialGradient(0,0,0,0,0,106)
  for(let k=0;k<=32;k++){
   const r=k/32,edge=smooth((r-.22)/.77),age=t-r*11
   const charge=smooth((age+2)/9),pulse=Math.exp(-(((age-7)/4)**2))
   const rgb=cols[0].map((_,i)=>{
    let [a,b,c,d,e]=cols.map(v=>v[i])
    const cold=a+(b-a)*edge,lit=c+(d-c)*edge
    return Math.round((cold+(lit-cold)*charge)*(1-pulse*.72)+e*pulse*.72)
   })
   ramp.addColorStop(r,'rgb('+rgb.join(',')+')')
  }
  gradients[id]=ramp
  return ramp
 }


 for(let layer=0;layer<4;layer++)for(let i=0;i<3;i++){
  const slam=i===2,f=slam?t:j-28-15*i
  if(slam&&t<0)continue
  if(f< -5||t>=36)continue
  g.save();g.rotate(slam?PI:i?.84:-.84);g.globalAlpha=(1-fade)*(1-fade*(3-layer)/3)
  if(slam){
   const left=138*(.64+.36*ease((t+1)/4))
   const right=76
   g.transform((left+right)/212,0,0,1.05,(right-left)/2,0)
  }
  const head=slam?1:smooth((f+5)/10)
  g.beginPath();g.rect(-110,-35,220*head,70);g.clip()
  g.scale(1,(1+.56*smooth(1-Math.abs(f)/10)+.35*smooth((j-78)/10))*((1+.19*rise+.64*pop)*(1-.56*fade)))
  if(slam){
   const center=106*(138*(.64+.36*ease((t+1)/4))-76)/(138*(.64+.36*ease((t+1)/4))+76)
   const w=[10,7,4,1.7][layer]*(layer===3?1+rise*.48:layer===2?1+rise*.26:1)
   const L=106-layer*3
   const paint=bright(layer)
   if(layer===2){g.shadowBlur=vfxReducedMotion?0:8*rise;g.shadowColor='#7affdc'}
   g.fillStyle=paint;g.beginPath();g.moveTo(-L,0)
   g.lineTo(center,-w);g.lineTo(L,0);g.lineTo(center,w);g.fill()
   g.restore();continue
  }
  if(layer===0)path(bright(layer),'M-106 0L-60 -8 -67 -4 -31 -10 -37 -6 12 -9 65 -5 55 -8 106 0 46 8 54 5 14 10 -24 8 -59 10 -50 6Z')
  if(layer===1)path(bright(layer),'M-103 0L-50 -5 -54 -2 -19 -7 11 -5 62 -4 100 0 29 6 -18 4 -52 7 -42 3Z')
  if(layer===2){g.shadowBlur=vfxReducedMotion?0:8*rise;g.shadowColor='#7affdc';g.scale(1,1+rise*.26);path(bright(layer),'M-99 0L-24 -4 17 -3 96 0 40 2 -14 4Z')
  }
  if(layer===3){g.scale(1,1+rise*.48);path(bright(layer),'M-86 0L-8 -1.8 87 0 15 1.7Z')
  }
  if(layer===0&&t<4)for(let k=1;k<17;k++)oval(90*sin(k*6.9),sin(k*2.3)*12,1.8,.95,dark)
  g.restore()
 }
 g.restore()

  }
 }
 function slam(angle,t){
  g.save()
  const dx=cos(angle),dy=sin(angle)
  g.translate(80*dx,80*dy+7)
  g.transform(-dx,-dy,.65*dy,Math.max(.55,Math.abs(dx)),0,0)
if(t>=-20&&t<9){
 g.save()
 const v=cap((t+10)/10)**1.25,l=.5-.5*cos(PI*cap((t-1)/8))
 const theta=b=>-1.78-1.85*b
 function edge(r,w,c){
  g.beginPath()
  for(let n=0;n<=56;n++){
   const f=n<=28?n/28:(56-n)/28,b=l+(v-l)*f,A=theta(b)
   const R=r-(n>28?w*sin(f*PI*.88)*cap((v-l)*1.8):0)
   g.lineTo(75+cos(A)*R,-36+sin(A)*R)
  }
  g.fillStyle=c;g.fill()
 }
 g.globalAlpha*=cap((9-t)/7)
 edge(89,36,dark);edge(86,29,'#008761');edge(85,16,jade);edge(84,6,light)
 edge(94,2,light)
 const A=theta(v)
 g.translate(75,-36);g.rotate(A);g.translate(8,0);g.scale(.88,.74)
 if(t>=-1)g.globalAlpha*=.25
 path(dark,'M9 -4L80 -5 92 0 79 4 9 4Z')
 path(light,'M10 -2L79 -3 91 0 78 2 10 2Z')
 path(jade,'M10 0L89 0 72 2 10 2Z')
 g.restore()
}
if(t>=0&&t<7){
 g.save();g.globalAlpha=cap((7-t)/4)
 path(jade,'M-29 0Q-6 -3 -5 -17Q-3 -3 25 0L7 3 0 6 -9 3Z')
 path(light,'M-24 0Q-5 -1 -4 -12Q-2 -1 19 0L0 3Z')
 g.restore()
}

  g.restore()
 }
const ink='#11133e',mint='#19ffd0'
function spark(x,y,len,angle,c){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(len,len)
 path(c,'M-1 0L0 -.12 1 0 0 .12Z');g.restore()
}

 function gleam(row,k,d){
  if(k<4||k>8||reduced)return
  const [a,tip]=edges[row].slice(2*(k-4))
  g.save();g.globalAlpha*=cap((d+10)/5)*cap((2-d)/2)
 g.beginPath();g.moveTo(...a);g.lineTo(...tip);g.strokeStyle=mint;g.lineWidth=4;g.stroke();g.strokeStyle='white';g.lineWidth=1.6;g.stroke()
 spark(...tip,8,d*.17,'white');spark(...tip,6,d*.17+PI/2,'white')

  g.restore()
 }
 function waveFacing(angle){
  const dx=cos(angle),dy=sin(angle)
  g.transform(dx,dy,-dy*.42*(dx<0?-1:1),.68+.32*Math.abs(dx),0,0)
 }
 function wave(ctx,arrow){
  g=ctx
  const distance=Math.hypot(arrow.x-arrow.sx,arrow.y-arrow.sy)
  const d=Math.max(0,distance)/arrow.speed*60
  g.save();g.translate(arrow.x,arrow.y);waveFacing(arrow.angle)
  drawWave(d,cap(arrow.remaining/50))
  g.restore()
 }
 function drawWave(d,fade){

if(d>=-4&&d<30){
 const progress=cap((d+5)/5),bloom=ease(d/6)
 const high=-76-31*bloom,low=5,reach=d<0?62+2*d:0
 const bend=42+2*sin(.48*d)
 g.save();g.translate(reach,0);g.globalAlpha*=fade
 const paint=g.createLinearGradient(0,high,0,low)
 ;['#161448','#1731b8','#007bc9','#00cf8e','#086597','#212051'].forEach((c,i)=>paint.addColorStop(i/5,c))
 const sheen=g.createLinearGradient(0,high,0,low)
 ;['#5755ff','#16ece1','#b8ffbf','#00fcc1','#2582ff'].forEach((c,i)=>sheen.addColorStop(i/4,c))
 function crescent(c,offset,w,from=0,to=1){
  if(progress<from)return
  g.fillStyle=c;g.beginPath()
  for(let i=0;i<=80;i++){
   const u=i<=40?i/40:2-i/40,v=from+(Math.min(progress,to)-from)*u
   const r=sin(PI*u)**.84
   const x=-bend*(1-v)**2-42*v*v+20*sin(PI*v)+offset*r
   g.lineTo(x-(i>40?w*r*progress*fade:0),high+(low-high)*v)
  }
  g.fill()
 }
 if(d>=0&&!vfxReducedMotion){
  oval(-37,5,17,2,'#0a284a66')
  g.save();g.globalAlpha*=bloom*.68
  for(let i=0;i<3;i++){
   const y=-27-21*i+sin(d*.45+i)*4
   spark(-42,y,17+7*sin(d*.4+i),.06*(1-i),i===1?'#103d88':'#00f2c3')
  }
  g.restore()
 }
 crescent(ink,0,24)
 crescent(paint,-1.7,20)
 crescent(sheen,-2,12)
 g.save();g.shadowColor='#37ffde';g.shadowBlur=vfxReducedMotion?0:6
 crescent('#f1fffa',-3,4.4,.05,.98)
 g.restore()
 crescent('#2bffec',-17,2.4,.25,.84)
 crescent('#eaffff',4,1.4,.16,.57)
 g.restore()
 if(!vfxReducedMotion)for(let n=0;n<28;n++){
  const u=(d-n*.84)/8
  if(u<=0||u>=1)continue
  const x=reach-21-66*u,y=-45+36*sin(n*4.3)+u*11*cos(n)
  spark(x,y,(4+n%8)*sin(PI*u),.23*sin(n),n%3?'#0fffc8':'#f1fffb')
 }
}

 }
 function frame(ctx,key,row,k,X,Y,size=176){
  const img=imgs[key]
  if(!img.naturalWidth)return
  const anchor=key==='run'?126.5:key==='idle'?136:97.5
  ctx.drawImage(img,k*160,row*160,160,160,X-size/2,Y-anchor*size/160,size,size)
 }
 function portrait(ctx,i,X,Y,size){
  frame(ctx,'idle',(10-i)%8,0,X,Y,size*1.02)
 }
 const ticks=[[0,2,4,6,8,9,10,11,12,15,17,19,21,23,25,27],[0,2,5,7,9,10,11,12,13,16,18,20,22,25,28,30],[0,2,4,6,8,10,12,14,16,18,19,20,21,22,23,24,27,30,33,36,38,40,42,44]]
 function katanaTrail(q,j,ratio){
  const m=q.basicMove
  if(!m)return
  const f=(ratio-m.impact/m.duration)*[29,33,46][j]
  const spin=j===2,stab=j===1,lead=spin?7:4,end=spin?12:9
  if(f<=-lead||f>=end)return
  const r=m.range*1.78,phase=(f+lead)/(lead+3),fade=Math.max(0,(f-2)/(end-2))
  const reach=Math.min(1,phase*1.55),start=fade**1.3,stop=Math.min(1,stab?phase*1.75:phase)
  g.save()
  g.translate(0,-24)
  g.rotate(q.a)
  g.globalAlpha*=Math.min(1,phase*3)*(1-fade*fade)
  const a=spin?3.75:1.18,b=spin?1.09:1.16
  function strokeBand(color,offset,width,lo=0,hi=1){
   g.fillStyle=color
   g.beginPath()
   for(let side=0;side<2;side++)for(let k=0;k<=28;k++){
    const v=side?1-k/28:k/28,u=start+(stop-start)*(lo+(hi-lo)*v)
    const w=sin(pi*v)**.78*width
    if(stab){
     const l=21+(r-21)*u
     g.lineTo(l,3*(1-u)+offset*sin(pi*u)+(side?-w:w))
    }else{
     const theta=a-(a+b)*u,d=r*(spin?.54+.46*Math.max(0,cos(theta*.69)):1)+offset-(side?w:0)
     g.lineTo(d*cos(theta),d*sin(theta))
    }
   }
   g.closePath()
   g.fill()
  }
  const fire=stab?g.createLinearGradient(20,0,r,0):g.createLinearGradient(0,r,0,-r*.84)
  fire.addColorStop(0,spin?'#6300de':'#3300cd')
  fire.addColorStop(.47,spin?'#eb004f':stab?'#4f00ff':'#003fff')
  fire.addColorStop(1,spin?'#ff3800':'#009cff')
  if(!reduced){
   g.save()
   g.globalAlpha*=.72
   strokeBand(spin?'#690051':'#290396',stab?14:-12,stab?5:23)
   strokeBand(spin?'#ff1343':'#3320ff',stab?-15:6,2.5,.07,.87)
   g.restore()
  }
  strokeBand(spin?'#39001e':'#11073c',1.5,stab?12:spin?32:23)
  strokeBand(fire,0,stab?10:spin?29:20)
  strokeBand(spin?'#ff2b00':'#0085ff',0,stab?6:spin?16:12,.04,1)
  strokeBand(spin?'#ff9700':'#00faff',0,stab?3.6:spin?8:6,.09,1)
  strokeBand(spin?'#fff68a':'#ebffff',0,stab?1.4:2.3,.31,.97)
  strokeBand(spin?'#ffed52':'#56ffff',0,1.2,.04,.23)
  if(!reduced){
   g.translate(stab?21+(r-21)*stop:r*cos(a-(a+b)*stop),stab?0:r*sin(a-(a+b)*stop))
   g.rotate(stab?0:a-(a+b)*stop)
   g.scale(reach,reach)
   g.fillStyle='#fffbe0'
   g.beginPath()
   for(let k=0;k<8;k++){
    const d=k%2?1.6:k%4?9:5
    g.lineTo(d*cos(k*pi/4),d*sin(k*pi/4))
   }
   g.fill()
  }
  g.restore()
 }
 function draw(ctx,q,i,lift,pick){
  g=ctx;reduced=vfxReducedMotion
  const row=(10-i)%8,m=q.activeMove,ratio=Math.min(.999,q.t/(q.dur||1))
  g.save()
  g.translate(q.x,q.y-lift)
  if(m?.ninja){

   const n=m.beat||0,wind=q.t-n*ninjaBeat
   if(m.ninja==='E'){
    const d=(q.t-m.impact)*60
    const k=d< -4?Math.floor(q.t*30):d<1?Math.floor(5+(d+4)*.6):Math.min(15,8+Math.floor(d*.27))
    frame(g,'Q3',row,k,0,0,192)
    if(!pick){
     gleam(row,k,d)
     if(d<0&&d>=-4){
      g.save();waveFacing(q.a)
      drawWave(d,1);g.restore()
     }
    }
   }else{
    const u=wind*1.4
    const k=n===0?Math.min(10,Math.floor(u/.025)):n===1?Math.round(10-6*Math.min(1,u/.31)):wind<.3?Math.min(4,Math.floor(wind/.035)):[5,5,6,6,7,7,7,8,8,8,8,9,9,10,11,12,13,14,15][Math.min(18,Math.floor((wind-.3)*60))]
    frame(g,n===2?'Q3':'Q',row,k,0,0,192)
    if(!pick&&n===2)slam(q.a,(wind-.435)*60)
   }
  }else if(q.act===1){
   if(q.moving)frame(g,'run',row,Math.floor(q.stride*10)%24,0,0,128)
   else frame(g,'Q',row,0,0,0,176+(reduced?0:sin(time*4)*2))
  }else if(q.act>=2&&q.act<=4){
   const j=q.act-2
   frame(g,'atk'+(j+1),row,ticks[j].filter(v=>v<=ratio*[29,33,46][j]).length-1,0,0)
  }else{
   const key=q.act===5?'Dash':q.act===7?'Air':'Hit'
   if(!pick&&!reduced&&key==='Dash'){
    g.save()
    const alpha=g.globalAlpha
    for(let j=3;j>0;j--){
     const d=j*16*sin(pi*ratio)
     g.globalAlpha=alpha*(.45-j*.1)
     frame(g,key,row,Math.max(0,Math.floor(ratio*16)-j),-cos(q.a)*d,-sin(q.a)*d)
    }
    g.restore()
   }
   frame(g,key,row,Math.floor(ratio*16),0,0)
  }
  g.restore()
 }
 function trails(ctx){
  g=ctx
  reduced=vfxReducedMotion
  for(const q of units){
   if(q.profile.heroClass!==ninjaHero||!q.hp||q.act<2||q.act>4||q.activeMove||q.disguise)continue
   if(q!==p&&(!inView(q,180)||!visible(q,p)))continue
   const scale=bodyScale(q)
   g.save()
   g.translate(q.x,q.y)
   g.scale(scale,scale)
   katanaTrail(q,q.act-2,q.t/q.dur)
   g.restore()
  }
 }

 return {sound,draw,portrait,trails,ground,wave,jump}
})()
