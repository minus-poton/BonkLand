const ninjaArt=(()=>{
 const imgs={idle:heroSpriteRegistry.ninja.actions[0],run:heroSpriteRegistry.ninja.actions[1]}
 for(const key of ['Q','Q3','Dash','Air','Hit','atk1','atk2','atk3']){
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
   if(q.activeMove?.ninja==='E'&&!q.disguise&&(q===p||inView(q,260)&&visible(q,p)))fan(ctx,q,q.activeMove)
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
 const tips=[
  [[-15,-53],[-11,-42],[-5,-24],[-2,13],[-2,21]],
  [[1,-60],[17,-51],[36,-22],[38,10],[35,17]],
  [[15,-62],[35,-57],[56,-32],[55,-1],[52,6]],
  [[19,-70],[32,-65],[43,-44],[41,-12],[37,-4]],
  [[13,-71],[10,-70],[8,-55],[6,-43],[5,-38]],
  [[-2,-71],[-19,-70],[-36,-47],[-38,-13],[-36,-4]],
  [[-15,-70],[-35,-63],[-56,-35],[-55,-3],[-52,5]],
  [[-20,-65],[-29,-55],[-43,-25],[-41,9],[-37,17]]
 ]
 function sweepFrame(age){
  return age<-.1?Math.max(0,Math.round(4+age*16)):
   age<.1?Math.round(6+age*20):Math.min(15,Math.round(8+(age-.1)*26))
 }
 function fan(ctx,q,m){
  const age=q.t-m.impact
  if(age<-.1||age>.29)return
  const smooth=x=>cap(x)**2*(3-2*cap(x))
  const head=smooth((age+.1)/.2)
  const tail=smooth((age-.012)/.278)
  const radius=m.range*1.78
  const start=m.arc*(1-2*tail),end=m.arc*(1-2*head)
  if(start<=end)return
  ctx.save()
  ctx.translate(q.x,q.y)
  ctx.rotate(q.a)
  const flip=cos(q.a)>=0?-1:1
  ctx.scale(1,flip)
  const row=((10-Math.round(q.a*4/pi))%8+8)%8
  const [x,y]=tips[row][Math.min(8,sweepFrame(age))-4]
  const tx=1.2*(x*cos(q.a)+y*sin(q.a)),ty=1.2*flip*(y*cos(q.a)-x*sin(q.a))
  const ex=radius*cos(end),ey=radius*sin(end)
  const retract=smooth((age-.1)/.17)
  const ax=tx+(ex-tx)*retract,ay=ty+(ey-ty)*retract
  ctx.globalAlpha*=smooth((age+.1)/.065)*(1-smooth((age-.075)/.21))
  const fill=ctx.createRadialGradient(0,0,10,0,0,radius)
  ;['#08123a00','#17209262','#00589dad','#00c695dc','#58ffe1'].forEach((c,i)=>fill.addColorStop([0,.28,.62,.91,1][i],c))
  ctx.beginPath()
  ctx.moveTo(ax,ay)
  ctx.arc(0,0,radius,start,end,true)
  ctx.closePath()
  ctx.fillStyle=fill
  ctx.fill()
  function silk(color,outer,width,curve,from=0,to=1){
   ctx.beginPath()
   for(let k=0;k<=80;k++){
    const v=k<=40?k/40:2-k/40
    const a=start+(end-start)*(from+v*(to-from))
    const r=radius*(outer-curve*(1-v)**2)-(k>40?width*sin(pi*v)**.72:0)
    ctx.lineTo(r*cos(a),r*sin(a))
   }
   ctx.fillStyle=color
   ctx.fill()
  }
  const nx=-sin(end),ny=cos(end)
  for(const [color,w] of [['#06385a',11],['#23ffd4',7],['#efffff',3]]){
   ctx.beginPath()
   ctx.moveTo(ax,ay)
   ctx.quadraticCurveTo((ax+ex)/2+nx*w,(ay+ey)/2+ny*w,ex,ey)
   ctx.quadraticCurveTo((ax+ex)/2-nx*w*.45,(ay+ey)/2-ny*w*.45,ax,ay)
   ctx.fillStyle=color
   ctx.fill()
  }
  silk('#151044',1,32,.19)
  silk('#0968db',.993,27,.19)
  silk('#03f8c2',.988,17,.17)
  silk('#effff8',.982,5,.14,.12,1)
  if(!vfxReducedMotion){
   silk('#092572ae',.93,16,.64,.03,.96)
   silk('#59ffde',.928,3,.64,.03,.96)
   silk('#ddffff',.94,1.6,.27,.26,.87)
   silk('#28ffea',.78,2,.48,.11,.95)
   silk('#86fff9',.99,1.8,.04,.06,.48)
  }
  ctx.restore()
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
    const k=sweepFrame(q.t-m.impact)
    frame(g,'Q3',row,k,0,0,192)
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

 return {sound,draw,portrait,trails,ground}
})()
