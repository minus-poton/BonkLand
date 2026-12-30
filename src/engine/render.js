function makeAtlas(){
 atlas=document.createElement('canvas');atlas.width=768;atlas.height=64
 const ctx=atlas.getContext('2d',{willReadFrequently:true});ctx.drawImage(pics[0],0,0)
 const im=ctx.getImageData(512,0,256,64),d=im.data
 for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])<80||((i/4)%256>=192&&d[i+1]<115&&d[i]<185))d[i+3]=0
 ctx.putImageData(im,512,0)
}
function drawItems(){
 g.save();
 for(const m of items){
  if(Math.abs(m.x-camX-600)>650||Math.abs(m.y-camY-400)>450)continue;
  if(m.air){
   if(m.boost){jackpot.bomb(m);continue}
   const u=Math.min(1,m.age/m.flight);
   const h=Math.sin(Math.PI*u)*68;
   const landing={x:m.x,y:m.y};
   shift(landing,m.angle,m.speed*Math.max(0,m.flight-m.age));
   const {x:lx,y:ly}=landing;
   g.save();
   g.globalAlpha=.35+.35*Math.sin(time*20);
   g.strokeStyle='#ff6b3d';g.lineWidth=2;g.setLineDash([6,5]);
   g.beginPath();g.ellipse(lx,ly,m.primed?48:36,m.primed?48:22,0,0,7);g.stroke();
   g.setLineDash([]);
   g.fillStyle='rgba(255,95,45,0.12)';g.beginPath();g.ellipse(lx,ly,m.primed?48:36,m.primed?48:22,0,0,7);g.fill();
   g.restore();
   g.fillStyle='#162d2444';g.beginPath();g.ellipse(m.x,m.y,15,5,0,0,7);g.fill();
   g.imageSmoothingEnabled=true;
   let im=itemArt[m.kind];if(im.complete&&im.naturalWidth)g.drawImage(im,m.x-22,m.y-40-h,44,44);
   g.fillStyle=Math.sin(time*30)>0?'#fff59e':'#ff762b';
   g.beginPath();g.arc(m.x+10,m.y-40-h,4.5,0,Math.PI*2);g.fill();
  }else{
   const bob=m.kind<2?Math.sin(time*3.2+m.x*.05)*3:0;
   const tint=m.kind===0?'rgba(110,245,160,0.22)':m.kind===1?'rgba(120,235,255,0.22)':m.kind===2?'rgba(255,90,70,0.18)':'rgba(255,190,75,0.22)';
   g.fillStyle=tint;g.beginPath();g.ellipse(m.x,m.y,20,8,0,0,7);g.fill();
   g.fillStyle='#162d2444';g.beginPath();g.ellipse(m.x,m.y,15,5,0,0,7);g.fill();
   g.imageSmoothingEnabled=true;
   let im=itemArt[m.kind];if(im.complete&&im.naturalWidth)g.drawImage(im,m.x-22,m.y-40-bob,44,44);
  }
 }
 for(const v of bursts){
  if(v.trail)continue;
  let u=(time-v.t)/.4;
  g.fillStyle=(v.druid?'rgba(91,177,43,':'rgba(255,145,25,')+(1-u)*(v.druid?.85:.65)+')';
  g.beginPath();g.arc(v.x,v.y,15+65*u,0,Math.PI*2);g.fill();
  g.fillStyle=(v.druid?'rgba(201,255,126,':'rgba(255,240,130,')+(1-u)*(v.druid?.9:.75)+')';
  g.beginPath();g.arc(v.x,v.y,10+35*u,0,Math.PI*2);g.fill();
 }
 g.restore();
}
function drawRangedAttackRange(){
 if(!p||!p.hp)return;
 const skill0=p.profile.heroClass.skills[0],skill1=p.profile.heroClass.skills[1];
 const dashRange=skill1?.dashRange&&p.profile.activeForm==='wolf'&&time>=(p.profile.skillReady[1]||0)?wolfDashRange(p,skill1):0,ambush=dashRange>skill1?.dashRange;
 const bearHookRange=skill0?.pullToDistance&&p.profile.activeForm==='bear'&&(time>=(p.profile.skillReady[0]||0)||p.activeMove?.pullToDistance)?skill0.projectileRange:0;
 const spadeRange=p.profile.heroClass===pokerManHero&&time<(p.pokerSpadeAttackUntil||0)?pokerMeleeBaseRange*(has(p,'poker_long_staff')?110/95:1)*2*1.78*bodyScale(p):0;
 const baseRange=basicKit(p)[0]?.projectileRange;
 if(!baseRange&&!dashRange&&!bearHookRange&&!spadeRange)return;
 const range=spadeRange||dashRange||bearHookRange||baseRange+([heroClasses.marksman,jackpotHero,windHero,pokerManHero].includes(p.profile.heroClass)?28*bodyScale(p):0);
 g.save();
 const grad=g.createRadialGradient(p.x,p.y,range*.78,p.x,p.y,range);
 grad.addColorStop(0,spadeRange?'rgba(182,107,255,0)':'rgba(220,255,205,0)');
 grad.addColorStop(1,spadeRange?'rgba(182,107,255,0.14)':'rgba(220,255,205,0.055)');
 g.fillStyle=grad;
 g.beginPath();
 g.arc(p.x,p.y,range,0,Math.PI*2);
 g.fill();
 g.setLineDash([10,8]);
 g.strokeStyle='rgba(15,34,27,0.18)';
 g.lineWidth=3.2;
 g.stroke();
 g.strokeStyle=spadeRange?'rgba(205,140,255,0.75)':ambush?'rgba(232,255,218,0.60)':'rgba(232,255,218,0.32)';
 g.lineWidth=spadeRange?2.2:1.5;
 g.stroke();
 g.restore();
}
function inView(v,pad){
 return Math.abs(v.x-camX-600)<=600+pad&&Math.abs(v.y-camY-400)<=400+pad
}
const floorLayer=document.createElement('canvas')
floorLayer.width=21*T
floorLayer.height=16*T
const floorCtx=floorLayer.getContext('2d',{willReadFrequently:true})
let floorX=0,floorY=0,floorLeft=-1,floorTop=-1
floorLayer.addEventListener('contextrestored',()=>{floorLeft=-1})
function drawFloor(){
 if(floorLeft!==left||floorTop!==topRow||camX<floorX+T||camY<floorY+T||
    camX+1200>floorX+floorLayer.width-T||camY+800>floorY+floorLayer.height-T){
  floorLeft=left;floorTop=topRow
  const col=Math.floor(camX/T)-3,row=Math.floor(camY/T)-3
  floorX=col*T;floorY=row*T
  const ctx=floorCtx
  ctx.imageSmoothingEnabled=false
  ctx.clearRect(0,0,floorLayer.width,floorLayer.height)
  for(let j=0;j<16;j++)for(let i=0;i<21;i++){
   const x=col+i,y=row+j,px=i*T,py=j*T
   if(x<left||x>=W-left||y<topRow||y>=H-topRow){
    ctx.fillStyle='#c9acef';ctx.fillRect(px,py,T,T)
    ctx.save();ctx.translate(px,py)
    if(x%2){ctx.translate(T,0);ctx.scale(-1,1)}
    if(y%2){ctx.translate(0,T);ctx.scale(1,-1)}
    ctx.drawImage(pics[0],448,0,64,64,0,0,T,T);ctx.restore()
   }else{
    const id=tiles[y*W+x]
    ctx.drawImage(atlas,id>=5?0:id*64,0,64,64,px,py,T,T)
   }
  }
 }
 g.drawImage(floorLayer,floorX,floorY)
}
function quakeZoneOutline(z){
 if(z.outline&&z.zoneLeft===left&&z.zoneTop===topRow)return z.outline
 z.zoneLeft=left;z.zoneTop=topRow
 const angles=Array.from({length:73},(_,i)=>-z.arc+2*z.arc*i/72)
 function corner(x,y){
  if(Math.hypot(x-z.x,y-z.y)>z.radius+32)return
  const a=Math.atan2(y-z.y,x-z.x)-z.angle,d=Math.atan2(Math.sin(a),Math.cos(a))
  if(Math.abs(d)>z.arc+1e-5)return
  for(const edge of [d-1e-5,d,d+1e-5])angles.push(clamp(edge,-z.arc,z.arc))
 }
 for(const x of [left*T+18,(W-left)*T-18])for(const y of [topRow*T+18,(H-topRow)*T-18])corner(x,y)
 for(let row=Math.max(topRow,Math.floor((z.y-z.radius-18)/T));row<=Math.min(H-topRow-1,Math.floor((z.y+z.radius+18)/T));row++)for(let col=Math.max(left,Math.floor((z.x-z.radius-18)/T));col<=Math.min(W-left-1,Math.floor((z.x+z.radius+18)/T));col++){
  if(tiles[row*W+col]!==6)continue
  for(const x of [col*T-18,(col+1)*T+18])for(const y of [row*T-18,(row+1)*T+18])corner(x,y)
 }
 const path=new Path2D();path.moveTo(z.x,z.y)
 angles.sort((a,b)=>a-b)
 for(const d of angles){const a=z.angle+d,r=quakeZoneReach(z,a);path.lineTo(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r)}
 path.closePath();z.outline=path
 return path
}
function drawQuakeZones(){
 for(const z of quakeZones){
  if(time<z.at||time>=z.expiresAt||!safe(z)||!inView(z,z.radius+8))continue
  const path=quakeZoneOutline(z)
  g.save();g.clip(path);g.fillStyle='rgba(113,48,14,0.21)';g.fill(path)
  if(!z.cracks){
   const cracks=new Path2D()
   for(let i=-3;i<=3;i++){
    const a=z.angle+i*z.arc/3.5,dx=Math.cos(a),dy=Math.sin(a),r=z.radius*(1-Math.abs(i%2)*.13)
    for(let k=0;k<5;k++){
     const d=r*(.09+.207*k),j=k%2?(i%2?6:-6):0,x=z.x+dx*d-dy*j,y=z.y+dy*d+dx*j
     if(k===0)cracks.moveTo(x,y);else cracks.lineTo(x,y)
    }
   }
   z.cracks=cracks
  }
  g.lineCap='round';g.lineJoin='round';g.strokeStyle='#45250eaa';g.lineWidth=5;g.stroke(z.cracks);g.strokeStyle='#c38947dd';g.lineWidth=1.6;g.stroke(z.cracks)
  const pulse=vfxReducedMotion?.5:.5+.5*Math.cos(10*(time-z.at))
  g.globalAlpha=Math.min(1,(z.expiresAt-time)*3)
  g.strokeStyle='#ffe47c';g.lineWidth=1+pulse;g.setLineDash([14,23]);g.lineDashOffset=vfxReducedMotion?0:-(time-z.at)*52;g.stroke(z.cracks);g.setLineDash([])
  for(let i=-2;i<=2;i++){
   const a=z.angle+i*z.arc/3.5,r=z.radius*(.58+.13*(i%2))
   chiefRock(z.x+r*Math.cos(a),z.y+r*Math.sin(a),6+pulse*2,a)
  }
  g.strokeStyle='#f0b775b3';g.lineWidth=2.8;g.stroke(path);g.restore()
 }
}
function world(){
 if(!atlas||!atlas.width||!atlas.height)makeAtlas();
 if(!foliage||!foliage.width||!foliage.height)prepareFoliage();
 camera();const offset=worldScreenOffset();g.save();g.imageSmoothingEnabled=false;g.translate(offset.x,offset.y)
 function tile(id,x,y,s){const src=id<8&&pics[0]?.complete&&pics[0].naturalWidth?pics[0]:atlas;g.drawImage(src,id*64,0,64,64,x,y,s,s)}
 drawFloor()
 if(left||topRow)for(let y=Math.floor(camY/T)-1;y<=Math.floor((camY+800)/T)+1;y++)for(let x=Math.floor(camX/T)-1;x<=Math.floor((camX+1200)/T)+1;x++){
  if(x<left||x>=W-left||y<topRow||y>=H-topRow)continue
  if(x===left||x===W-left-1||y===topRow||y===H-topRow-1){
   g.fillStyle='rgba(170,90,255,'+(.10+.06*Math.sin(time*4+(x+y)*.7))+')';
   g.fillRect(x*T,y*T,T,T);
  }
 }
 g.restore();g.save();g.translate(offset.x,offset.y)
 for(let y=Math.floor(camY/T)-1;y<=Math.floor((camY+800)/T)+1;y++)for(let x=Math.floor(camX/T)-1;x<=Math.floor((camX+1200)/T)+1;x++){
  if(x<left||x>=W-left||y<topRow||y>=H-topRow)continue
  const k=y*W+x,id=tiles[k],dx=x*T,dy=y*T
  if(id===5){
   g.save();if(k===cell(p)){g.globalAlpha=.59;g.filter='brightness(1.45)'}
   g.drawImage(foliage,0,33,81,69,dx-6,dy-5,92,81)
   g.drawImage(foliage,0,33,81,69,dx+((k%3)*14),dy+33,59,51)
   g.restore()
  }else if(id===6){
   g.drawImage(foliage,106,1,72,54,dx-5,dy-4,90,84)
   g.drawImage(foliage,131,67,49,37,dx+(k%2?51:-3),dy+53,34,25)
  }
 }
 drawQuakeZones()
 const lootGlow=['rgba(168,232,94,0.20)','rgba(106,227,255,0.26)','rgba(255,207,97,0.30)','rgba(255,122,240,0.36)'];
 for(let m of loot)if(Math.abs(m.x-camX-600)<640&&Math.abs(m.y-camY-400)<450){
  let id=Math.max(0,values.indexOf(m.v)),s=29+id*4;
  let spawnBounce=14*Math.abs(Math.sin(Math.min(1,(time-m.t)/.4)*Math.PI*2))*Math.max(0,1-(time-m.t)/.4);
  let idleBob=2.4*Math.sin(time*3.6+m.x*.08+m.y*.04);
  g.fillStyle=lootGlow[id];
  g.beginPath();g.ellipse(m.x,m.y-2,10+id*3.5,4+id*1.4,0,0,7);g.fill();
  tile(8+id,m.x-s/2,m.y-s*.78-spawnBounce-idleBob,s)
 }
 drawItems();wild.ground();drawPoisonSeeds()
 drawGroundVfx();
 drawRangedAttackRange();
 for(let q of units.filter(v=>v===p||inView(v,520)).sort((a,b)=>a.y-b.y)){
  if(q!==p&&!visible(q,p)&&!(q.disguise&&tiles[cell(q)]!==5))continue
  draw(q);
 }
}
const yieldArt=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0))
function prepareFoliage(){
 const cv=document.createElement('canvas');cv.width=180;cv.height=104
 const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(nature,0,0)
 const raw=ctx.getImageData(0,0,180,104),data=raw.data
 for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])<43)data[i+3]=0
 ctx.putImageData(raw,0,0);foliage=cv
}
async function prepareArt(){
 const tones=Float64Array.from({length:1021},(_,i)=>5+Math.pow(i/1020,1.45)*84)
 for(let a=1;a<=8;a++){
  await yieldArt()
  const img=pics[a],out=champ[a]=document.createElement('canvas')
  out.width=img.width;out.height=img.height
  const h=out.getContext('2d',{willReadFrequently:true});h.drawImage(img,0,0)
  const frame=h.getImageData(0,0,out.width,out.height),d=frame.data,src=d.slice()
  for(let i=0;i<d.length;i+=4){
   if(i&&(i&262143)===0)await yieldArt()
   if(!d[i+3])continue
   const x=i/4%100,y=Math.floor(i/4/out.width)%100,row=a===8?Math.floor(i/4%800/100):Math.floor(i/4/out.width/100)
   const r=d[i],v=d[i+1],b=d[i+2]
   const tone=tones[r+v*2+b]
   d[i]=tone*.78;d[i+1]=tone*.88;d[i+2]=tone*1.15
   const trail=a===8 ? (y>=65||((x<18||x>81)&&y>38))&&v>128&&b>105&&r-b<88&&(y>=70||x<23||x>77) :
    a>1&&a<=5&&r>215&&v>150&&(b<82||((x<16||x>84||y>79)&&v>195))
   if(trail){
    const t=clamp((v-125)/130,0,1)
    d[i]=107+148*t;d[i+1]=9+42*t*t;d[i+2]=29+44*t
    continue
   }
   if(![0,1,2,6,7].includes(row)||x<20||x>80||y<(a===1?38:44)||y>62||v<186||b<178||r-b>55)continue
   let skin=0,ink=0
   for(let j=-4;j<=4;j+=2)for(let k=-4;k<=4;k+=2){
    const t=i+4*(j*out.width+k)
    if(src[t+3]<100)continue
    if(src[t]>155&&src[t]-src[t+1]>53&&src[t+1]>65)skin++
    if(src[t]<90)ink++
   }
   if(skin>=3&&ink>=2&&src[i+4*out.width*5+1]<200){d[i]=255;d[i+1]=15;d[i+2]=24}
  }
  h.putImageData(frame,0,0)
 }
}
function drawLegacySprite(ctx,img,sx,sy,sw,sh,x,feetY,size,scaleX=1,scaleY=1,tilt=0){
 ctx.save();
 ctx.translate(x,feetY);
 if(tilt)ctx.rotate(tilt);
 if(scaleX!==1||scaleY!==1)ctx.scale(scaleX,scaleY);
 ctx.drawImage(spriteFrame(img,sx,sy,sw,sh),-size/2,-size*.88,size,size);
 ctx.restore();
}
const bowPickPixel=document.createElement('canvas')
bowPickPixel.width=bowPickPixel.height=1
const bowPickInk=bowPickPixel.getContext('2d',{willReadFrequently:true})
const dashRows=[2,3,0,5,6,7,4,1]
const fighterPlates=new WeakMap()
function drawFighterPlate(q,x,y){
 let plate=fighterPlates.get(q)
 if(!plate){
  const canvas=document.createElement('canvas')
  canvas.width=112;canvas.height=44
  plate={ctx:canvas.getContext('2d'),name:''}
  canvas.addEventListener('contextrestored',()=>{plate.name=''})
  fighterPlates.set(q,plate)
 }
 const name=fighterName(q)+' · Lv'+q.profile.level,full=maxHp(q),slots=maxStamina(q)
 const forecast=q.venom||q.bleed?pendingDotHealth(q):null
 const bleed=forecast?.bleed||0,venom=forecast?.venom||0
 const stamina=Math.round(q.stamina*60/slots)
 const ctx=plate.ctx
 if(plate.name!==name||plate.player!==(q===p)||plate.hp!==q.hp||plate.full!==full||
    plate.slots!==slots||plate.stamina!==stamina||plate.bleed!==bleed||plate.venom!==venom){
  if(plate.name!==name||plate.player!==(q===p)){
   ctx.clearRect(0,0,112,22)
   ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.strokeStyle='#203326';ctx.lineWidth=3
   ctx.strokeText(name,56,17);ctx.fillStyle=q===p?'#91ffc2':'#fff1c5';ctx.fillText(name,56,17)
  }
  plate.name=name;plate.player=q===p;plate.hp=q.hp;plate.full=full
  plate.slots=slots;plate.stamina=stamina;plate.bleed=bleed;plate.venom=venom
  const right=clamp(q.hp/full,0,1)*60,red=bleed/full*60,green=venom/full*60
  ctx.fillStyle='#20251f';ctx.fillRect(24,22,64,10)
  ctx.fillStyle=q===p?'#75ffad':'#ff6353';ctx.fillRect(26,24,right,6)
  if(green>0){ctx.fillStyle=dotHpColors.venom;ctx.fillRect(26+Math.max(0,right-red-green),24,green,6)}
  if(red>0){ctx.fillStyle=dotHpColors.bleed;ctx.fillRect(26+Math.max(0,right-red),24,red,6)}
  ctx.fillStyle='#151b18';ctx.fillRect(24,34,64,9)
  const width=60/slots
  for(let j=0;j<slots;j++){
   const start=26+j*width
   ctx.fillStyle='#65583a';ctx.fillRect(start,36,width-2,5)
   ctx.fillStyle='#ffd34e';ctx.fillRect(start,36,clamp(stamina-j*width,0,width)*(width-2)/width,5)
  }
 }
 g.drawImage(ctx.canvas,x-24,y-22)
}
function draw(q,pick=null){
 if(pick?q.disguise:wild.body(q))return false
 const isLead=leads(q),art=isLead?champ:pics
 const heroClass=q.profile.heroClass;
 const customSprite=hasCustomSprites(heroClass);
 const artSize=heroClass.id==='druid'?(q.act===1?(q.moving?112:118):q.act===4?124:119):heroClass.id==='bear'?(q.act===1&&q.moving?103:110):heroClass.id==='wolf'?(q.act>=2&&q.act<=4?119:110):92
 const inBush=tiles[cell(q)]===5;

 const isDead=!q.hp;
 const deathFade=isDead?Math.max(0,1-Math.max(0,q.t-q.dur*.65)/.45):1;
 const hitting=time<(q.hitFlash||0);
 const jitter=hitting?Math.sin(time*75)*3:0;
 const scale=bodyScale(q);
 const idleFps=heroClass.sprites?.idleFps||6;
 let i=((Math.round(q.a*4/Math.PI)%8)+8)%8,u=q.dur?Math.min(.999,q.t/q.dur):0,f=q.act===1?q.moving?Math.floor(q.stride*8)%8:Math.floor(time*idleFps)%8:Math.floor(u*8),lift=q.act===7?Math.max(0,Math.sin(Math.min(1,u/.84)*Math.PI))*80:0;
 if(q.act>=2&&q.act<=4){
  const m=currentStrike(q)
  const hold=q.act===4&&q.bladeHoldToken===q.contacts?Math.max(0,q.bladeHoldUntil-m.impact):0
  f=q.t<m.impact?Math.floor(4*q.t/m.impact):Math.min(7,4+Math.floor(4*Math.max(0,q.t-m.impact-hold)/Math.max(.01,m.duration-m.impact-hold)))
 }
 if(q.act===5&&q.profile.activeForm==='wolf'&&q.activeMove?.dashRange)f=Math.floor(Math.min(.999,(q.dashDistance||0)/q.activeMove.dashRange)*8)
 const row=q.act===8?0:(q.act===5?dashRows:dirRow)[i]
 const bp=time*2.6+(q.animSeed||0);
 let sx=1,sy=1,tilt=0;
 if(q.act===1&&!q.moving&&q.walkBlend<=.15){
  sx=1-Math.sin(bp)*.022;sy=1+Math.sin(bp)*.028;tilt=Math.sin(bp*.5)*.014;
 }else if(q.act>=2&&q.act<=4){
  const m=currentStrike(q);
  const heavy=q.act===4||Boolean(q.activeMove);
  if(q.t<m.impact){
   const k=clamp(q.t/Math.max(.05,m.impact),0,1);
   sx=1+k*(heavy?.10:.06);sy=1-k*(heavy?.09:.05);
   tilt=-Math.cos(q.a)*k*(heavy?.09:.05);
  }else{
   const k=1-clamp((q.t-m.impact)/Math.max(.08,m.duration-m.impact),0,1);
   sx=1-k*(heavy?.08:.05);sy=1+k*(heavy?.11:.06);
   tilt=Math.cos(q.a)*k*(heavy?.10:.06);
  }
 }else if(q.act===5){
  sx=1.12;sy=.88;tilt=Math.cos(q.a)*.12;
 }else if(q.act===6){
  sx=1.08;sy=.92;tilt=Math.cos(q.dir)*.10;
 }else if(q.act===7){
  tilt=Math.sin(u*Math.PI)*.32*(Math.cos(q.dir)>=0?1:-1);
 }

 const bowCue=heroClass===heroClasses.marksman&&q.act>=2&&q.act<=4&&currentStrike(q)?.projectileRange;
 const ink=pick?bowPickInk:g;
 ink.save();
 if(pick){
  ink.clearRect(0,0,1,1);
  ink.translate(.5-pick.x,.5-pick.y);
  ink.imageSmoothingEnabled=false;
 }
 const pokerStealth=time<(q.pokerStealthUntil||0);
if(pokerStealth)ink.globalAlpha=.38;
else if(inBush)ink.globalAlpha=.62;
 if(isDead)ink.globalAlpha*=deathFade;
 ink.translate(q.x+jitter,q.y);ink.scale(scale,scale);ink.translate(-q.x,-q.y);
 if(!pick){
 if(isLead&&!isDead){
  const pulse=.45+.25*Math.sin(time*5);
  g.save();
  g.strokeStyle='rgba(255,60,82,'+pulse+')';g.lineWidth=3.5;
  g.fillStyle='rgba(110,10,25,0.22)';
  g.beginPath();g.ellipse(q.x,q.y,33,12,0,0,7);g.fill();g.stroke();
  g.restore();
 }
 if((q.ambushUntil>time||q.ambushArmed)&&!isDead){
  g.save();
  g.strokeStyle='rgba(182,255,96,'+(.55+.3*Math.sin(time*10))+')';g.lineWidth=2.5;
  g.beginPath();g.ellipse(q.x,q.y,30,10,0,0,7);g.stroke();
  g.restore();
 }
 if((time<(q.speedUntil||0)||time<(q.rushUntil||0))&&!isDead){
  g.save();
  g.strokeStyle=time<(q.rushUntil||0)?'rgba(255,130,175,0.72)':'rgba(120,242,255,0.72)';
  g.lineWidth=2.5;g.setLineDash([8,6]);
  g.beginPath();g.ellipse(q.x,q.y,32,11,0,0,7);g.stroke();
  g.restore();
 }
 if(q.venom&&!isDead){
  for(let i=0;i<3;i++){
   const u=vfxReducedMotion?.45:(time*1.45+i/3)%1
   venomBubble(q.x+(i-1)*25,q.y-4-27*u,.73*Math.sin(Math.PI*u))
  }
 }
 if(q.bleed&&!isDead){
  g.save();
  g.strokeStyle='rgba(255,58,92,'+(.45+.3*Math.sin(time*11))+')';
  g.fillStyle='rgba(145,16,38,0.16)';
  g.lineWidth=2.5;
  g.beginPath();g.ellipse(q.x,q.y,29,10,0,0,7);g.fill();g.stroke();
  g.restore();
 }
 g.fillStyle='#162d2455';g.beginPath();g.ellipse(q.x,q.y,Math.max(8,26-lift*.12),8,0,0,7);g.fill();
 if(!isDead){
  const age=time-(q.arrivedAt??0)
  if(age>=0&&age<.9)drawArrival(q,false,age/.9)
  if(time<q.ascendUntil)drawArrival(q,true,1-(q.ascendUntil-time)/1.45)
  drawUnitAuras(q,lift)
 }
 if(q.activeMove&&!q.activeMove.ninja&&!q.activeMove.blade&&!q.activeMove.lance&&!q.activeMove.dashRange&&!bowCue&&!(q.act===8&&heroClass.id==='frontliner'))drawSkillCue(q);
 if(q.act===8&&has(q,'cyclone_armor')&&!isDead){
  g.save();
  g.strokeStyle='rgba(255,220,110,0.85)';g.lineWidth=4;
  g.beginPath();g.ellipse(q.x,q.y-24,42,24,0,time*9,time*9+Math.PI*1.3);g.stroke();
  g.beginPath();g.ellipse(q.x,q.y-24,42,24,0,time*9+Math.PI,time*9+Math.PI*2.3);g.stroke();
  g.restore();
 }
 }
 let bob=q.act===3||q.act===4?-4:0,lean=0
 if(q.moving){
  bob=4*Math.abs(Math.sin(q.stride*Math.PI*2))
  lean=3*Math.cos(q.a)
 }
 if(q.act===4)bob=-4+[0,-2,-3,0,7,14,6,0][f]
 if(q.act===3)lean=[0,-2,-3,0,5,6,3,0][f]*Math.cos(q.a)
 if(q.activeMove?.crimsonSlash){
   lean+=(f>=4?10:-5)*Math.cos(q.a);
   if(f===4||f===5)bob+=4;
 }
 if(heroClass.id==='assassin'&&q.act>=2&&q.act<=4&&!isDead){
  const move=currentStrike(q)
  if(!vfxReducedMotion&&!move.crimsonSlash){
   const dt=q.t-move.impact
   const drive=dt<0?Math.max(0,1+dt/.085)**2:Math.max(0,1-dt/.21)**2
   const rise=q.act===4?Math.sin(Math.PI*clamp((dt+.04)/.31,0,1)):0
   lean=Math.cos(q.a)*drive*(q.act===3?13:9)
   bob=rise*14-Math.sin(q.a)*drive*9
  }
 }
 if(!pick&&!jackpot.active(q)&&!pirateArt.active(q)&&heroClass!==ninjaHero&&heroClass!==swordHero&&heroClass!==lancerHero&&q.act===5&&f>0&&f<6){
  g.save()
  if(heroClass.id==='assassin'&&!vfxReducedMotion){
   g.save()
   g.translate(q.x,q.y-30)
   g.rotate(q.a)
   g.globalAlpha*=Math.min(1,q.t*15)
   paintBlade('dash',0,232)
   g.restore()
  }
  for(let k=3;k>0;k--){
   g.globalAlpha=(inBush?.62:1)*(k===1?.32:k===2?.18:.08)
   const x=Math.round(q.x-13*k*Math.cos(q.a)),y=Math.round(q.y-13*k*Math.sin(q.a));
   if(customSprite)drawCustomHeroAction(g,heroClass,5,i,Math.max(0,f-k),true,x,y,artSize,q.stride,q.walkBlend,{sx,sy,tilt});
   else drawLegacySprite(g,art[5],Math.max(0,f-k)*100,row*100,100,100,x,y,100,sx,sy,tilt)
  }
  g.restore()
 }
 spriteTone='none'
 if(inBush&&hitting)spriteTone='brightness(1.9) contrast(1.1)';
 else if(inBush)spriteTone='brightness(1.35)';
 else if(hitting)spriteTone='brightness(1.75) contrast(1.08)';
 let size=q.act===3||q.act===4?90:100
 if(q.act===8){
  let inSweep=q.t>=spinMove.windup&&q.t<spinMove.windup+spinMove.sweep
  let facing=(i+Math.min(23,Math.floor(q.t*16)))%8
  if(inSweep){
   const shadow=dirRow[facing],spinY=q.y-(heroClass.id==='frontliner'?36:27)
   if(!pick&&(q.activeMove||spinRank(q)>=2)){
    const frame=Math.floor(q.t*16)%8
    const radius=50.7*spinScale(q)
    g.save()
    g.globalCompositeOperation='screen'
    g.imageSmoothingEnabled=true
    g.drawImage(spriteFrame(windSheet,frame%4*200,(frame>>2)*200,200,200),q.x-radius*1.25, spinY-radius*.85,radius*2.5,radius*1.7)
    g.restore()
   }
   if(!pick&&heroClass.id==='frontliner'){
    const a=spinAngle(q,q.t),radius=spinMove.range*spinScale(q)
    g.save();g.translate(q.x,spinY);g.scale(1,.78)
    drawCoreVortex(q,radius,a)
    chiefTrail(radius,a,1,2.84,16+q.t*4,true)
    chiefTrail(radius*.95,a+Math.PI,1,2.37,11,false)
    g.restore()
   }
   if(customSprite)drawCustomHeroFrame(ink,heroClass,facing,2,q.x,q.y,artSize,sx,sy,tilt);
   else ink.drawImage(spriteFrame(art[8],shadow*100,0,100,100),Math.round(q.x)-50,Math.round(q.y)-88,100,100)
  }else if(customSprite)drawCustomHeroFrame(ink,heroClass,i,0,q.x,q.y,artSize,sx,sy,tilt);
  else ink.drawImage(spriteFrame(art[1],(q.t<spinMove.windup?1:7)*100,dirRow[i]*100,100,100),Math.round(q.x)-50,Math.round(q.y)-88,100,100)
 }else if(useIdleFallback(heroClass)){
  drawCustomHeroFrame(ink,heroClass,i,0,q.x,q.y-lift,artSize)
 }else if(jackpot.active(q)){
  jackpot.body(ink,q,lift)
 }else if(pirateArt.active(q)){
  pirateArt.body(ink,q,lift)
 }else if(heroClass===swordHero){
  swordArt.draw(ink,q,i,lift,pick)
 }else if(heroClass===ninjaHero){
  ninjaArt.draw(ink,q,i,lift,pick)
 }else if(heroClass===lancerHero){
  lancerArt.drawUnit(ink,q,i,lift,pick)
 }else if(heroClass===windHero){
  windArt.unit(ink,q,i,lift,u,sy)
 }else if(heroClass===pokerManHero){
  pokerManArt.drawUnit(ink,q,i,lift,pick)
 }else if(customSprite){
  if(q.activeMove?.mobileStomp&&!q.hit){
   const walkFrame=Math.floor((q.moving?q.stride:time)*8)%8;
   drawCustomHeroAction(ink,heroClass,1,i,walkFrame,q.moving,q.x,q.y,110,q.stride,q.walkBlend,{sx:1,sy:1,tilt:0,breathPhase:bp});
  }else if(time<q.morphUntil&&q.act===1&&druidArt['transform-'+q.profile.activeForm]?.naturalWidth){
   const frame=clamp(7-Math.floor((q.morphUntil-time)/.07),0,7)
   ink.drawImage(spriteFrame(druidArt['transform-'+q.profile.activeForm],frame%4*192,(frame>>2)*192,192,192),q.x-55,q.y-97,110,110)
  }else{
   if(heroClass===druidHero&&q.act>=2&&q.act<=7){
    const slot=q.activeMove===druidHero.skills[0]?9:q.activeMove===druidHero.skills[1]?10:q.act
    const pose=heroSpriteRegistry.druid.actions[slot]?.naturalWidth?slot:q.act
    if(q.act<=4){
     const m=currentStrike(q)
     f=q.t<m.impact?Math.floor(3*q.t/m.impact):Math.min(7,3+Math.floor(5*(q.t-m.impact)/(m.duration-m.impact)))
    }
    drawCustomHeroAction(ink,heroClass,pose,i,f,false,q.x,q.y-lift,118)
   }else{
   const customBob=q.act===1?0:bob;
   const punchSize=q.activeMove?.crimsonSlash&&(f===4||f===5)?Math.round(artSize*1.09):artSize;
   drawCustomHeroAction(ink,heroClass,q.act,i,f,q.moving,q.x+lean,q.y-lift-customBob,punchSize,q.stride,q.walkBlend,{sx,sy,tilt,breathPhase:bp});
   }
  }
 }else drawLegacySprite(ink,art[q.act],f*100,row*100,100,100,Math.round(q.x+lean),Math.round(q.y-lift-bob),size,sx,sy,tilt);

 spriteTone='none';
 if(pick){ink.restore();return ink.getImageData(0,0,1,1).data[3]>=24}
 if(q.swordFlash||swordTarget(p)===q)swordArt.effects(g,q,lift)
 if(!isDead)drawCoreMarks(q)
 if(heroClass.id==='assassin'&&q.act>=2&&q.act<=4&&!isDead)bladeWindup(q,currentStrike(q))
 if(time<q.rootUntil&&!isDead)jadeArt.cage(q)
 if(time<q.stunUntil&&!isDead){
  g.save();
  for(let st=0;st<3;st++){
   const ang=time*6.5+(st*Math.PI*2)/3;
   const sxp=q.x+Math.cos(ang)*22;
   const syp=q.y-82-lift+Math.sin(ang)*7;
   g.save();
   g.translate(sxp,syp);
   g.rotate(time*4+st);
   drawStar4(8.5,'#ffcb2b','#4a2c08');
   g.restore();
  }
  g.restore();
 }
 if(time<(q.paralyzeUntil||0)&&!isDead){
  g.save();
  const flick=Math.sin(time*40)>=0?1:-1;
  g.strokeStyle='#0a3d52';g.lineWidth=4.5;
  g.beginPath();g.ellipse(q.x,q.y-30-lift,30,18,0,0,Math.PI*2);g.stroke();
  g.strokeStyle='#42e3ff';g.lineWidth=2.2;
  g.setLineDash([7,5]);g.lineDashOffset=-time*45;
  g.beginPath();g.ellipse(q.x,q.y-30-lift,30,18,0,0,Math.PI*2);g.stroke();
  g.setLineDash([]);
  g.strokeStyle='#fff49e';g.lineWidth=2;
  for(const s of [-1,1]){
   g.beginPath();
   g.moveTo(q.x+s*22,q.y-48-lift);
   g.lineTo(q.x+s*28+flick*4,q.y-34-lift);
   g.lineTo(q.x+s*18-flick*4,q.y-20-lift);
   g.stroke();
  }
  g.restore();
 }
 if(q.inv>.25&&!isDead){
  g.save();
  g.strokeStyle='rgba(140,245,255,'+(.45+.3*Math.sin(time*14))+')';
  g.fillStyle='rgba(140,245,255,0.09)';
  g.lineWidth=2.5;
  g.beginPath();g.arc(q.x,q.y-36,38,0,Math.PI*2);g.fill();g.stroke();
  g.restore();
 }
 if(q.tripleShots>0&&!isDead){
  g.save();
  g.globalCompositeOperation='lighter';
  for(let orb=0;orb<q.tripleShots;orb++){
   const ang=time*4.5+(orb*Math.PI*2)/q.tripleShots;
   const ox=q.x+Math.cos(ang)*32;
   const oy=q.y-34+Math.sin(ang)*14;
   g.save();
   g.translate(ox,oy);
   g.rotate(q.a);
   g.fillStyle=orb?'#77ffbc':'#ffeb76';
   g.fill(new Path2D('M9 0L-4 -6L0 0L-4 6Z M-1 0L-9 -4L-6 0L-9 4Z'));
   g.restore();
  }
  g.restore();
 }
 g.restore();

 if(isDead)return;
 g.save();
 g.globalAlpha=1;g.filter='none';
 const x=Math.round(q.x)-32,y=Math.round(Math.max(24,q.y-(105+lift+(q.activeMove?.lance==="e"?58*clamp(Math.min((lancerRideVisualTime(q.t)-.26)/.2,(2.42-lancerRideVisualTime(q.t))/.2),0,1):0))*scale))
 drawFighterPlate(q,x,y)
 let sxIcon=x+66;
 for(const [key,active] of [['root',time<q.rootUntil],['stun',time<q.stunUntil],['poison',q.venom],['bleed',q.bleed]]){
  if(active&&druidArt['icon-'+key]?.naturalWidth){g.drawImage(druidArt['icon-'+key],sxIcon,y,17,17);sxIcon+=18}
 }
 if(isLead&&heroClass!==pokerManHero){
  const cy=y-29+Math.sin(time*4)*2;
  g.fillStyle='#ffcf48';g.strokeStyle='#5c320c';g.lineWidth=1.8;
  g.beginPath();
  g.moveTo(q.x-10,cy+6);g.lineTo(q.x-11,cy-4);g.lineTo(q.x-4,cy+1);g.lineTo(q.x,cy-7);g.lineTo(q.x+4,cy+1);g.lineTo(q.x+11,cy-4);g.lineTo(q.x+10,cy+6);
  g.closePath();g.fill();g.stroke();
 }
 g.restore();
}
function drawBearHook(v,fade){
 const dx=v.x-v.sx,dy=v.y-v.sy
 const len=Math.hypot(dx,dy)*(v.t==null?1:fade*fade)
 if(len<2)return
 g.save()
 g.translate(v.sx,v.sy-v.visualY)
 g.rotate(Math.atan2(dy,dx))
 g.scale(1,1.2)
 g.globalAlpha*=Math.min(1,fade*2,len/18)
 g.lineJoin='round'
 g.lineCap='round'
 const count=Math.ceil(len/33)
 for(let i=0;i<count;i++){
  const x=len*i/count,w=len/count,s=i%2?-1:1
  g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+w*.55,s*9.5,x+w,0)
  g.lineWidth=12;g.strokeStyle='#16331c';g.stroke()
  g.lineWidth=7.2;g.strokeStyle='#579614';g.stroke()
  g.lineWidth=2.4;g.strokeStyle='#e1fb68';g.stroke()
  g.save();g.translate(x+w*.5,s*4.8);g.scale(-.58,-s*.62)
  groveShape('thorn','#c1ea42','#203417',4)
  g.restore()
 }
 g.translate(len,0)
 const tipScale=Math.min(1,len/42)
 g.scale(tipScale,tipScale*1.12)
 g.translate(-23,0)
 for(const side of [-1,1]){
  g.save();g.scale(1,side)
  bearPaint(bearInk.fang,'#e49531','#442512',3.8)
  g.scale(.95,.78);bearPaint(bearInk.fang,'#fff4b8')
  g.restore()
 }
 groveLeaf(-10,0,0,.84,groveColors.root)
 g.restore()
}

const bloomPaths={
 leaf:new Path2D('M-18 0Q-5 -18 8 -9L5 -6L24 -3Q15 6 3 9L6 5Q-6 13 -18 0Z'),
 vein:new Path2D('M-16 0L17 -3L2 0L-5 6L-3 1Z'),
 thorn:new Path2D('M-8 0Q-1 -5 12 -23L5 -4L8 1L-2 6Z'),
 flask:new Path2D('M-6 -15H6V-7Q20 4 10 13Q0 20 -10 13Q-20 4 -6 -7Z'),
 shard:new Path2D('M0 0L5 -4L18 0L6 2Z')
}
const groveColors={
 leaf:['#093634','#00b68a','#80ffcd','#ffffc1'],
 gold:['#41240d','#fc7d12','#ffdb31','#ffffda'],
 root:['#102e29','#048d5a','#97ed25','#ffff97'],
 poison:['#280c43','#8628cc','#f477ff','#ebff87']
}
function groveShape(shape,fill,line,width=2){
 const path=bloomPaths[shape]
 if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(path)}
 g.fillStyle=fill;g.fill(path)
}
function groveLeaf(x,y,a,s,c){
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
 groveShape('leaf',c[1],c[0],4)
 g.fillStyle=c[2];g.beginPath();g.moveTo(-15,0);g.quadraticCurveTo(1,-15,9,-7);g.lineTo(20,-3);g.fill()
 groveShape('vein',c[3])
 g.restore()
}
const jadeArt=(()=>{
const anchors=[[[43, -27], [41, -31], [19, -35], [-18, -34], [-42, -22], [-42, -36], [-16, -48], [22, -44]], [[40, -53], [37, -51], [21, -45], [-10, -48], [-39, -47], [-37, -55], [-16, -60], [14, -60]], [[21, -36], [5, -34], [-14, -34], [-25, -38], [-21, -42], [-5, -44], [14, -44], [25, -40]], [[44, -15], [43, -21], [19, -26], [-21, -25], [-42, -11], [-43, -26], [-15, -41], [25, -34]], [[38, -55], [36, -53], [21, -47], [-8, -49], [-37, -49], [-36, -57], [-16, -62], [13, -62]]]
function origin(owner,move,angle){
 const id=move.projectileKind==='leaf'?(owner.act===3?1:0):move.projectileKind==='poison_flask'?2:move.status?.type==='root'?3:4
 const [x,y]=anchors[id][(Math.round(angle*4/Math.PI)+8)%8]
 const scale=bodyScale(owner)
 return {id,x:owner.x+x*scale,y:owner.y+y*scale}
}
const colors=[['#6affbc','#fffec1','#00af86'],['#ffce46','#fffdd0','#e48913'],['#f477ff','#fff5ff','#8628cc'],['#c4fc42','#fff989','#65da23'],['#e78aff','#ffdbff','#9d2af0']]
function shot(v){
 const {id,x,y}=v.jade
 const d=Math.hypot(v.x-v.sx,v.y-v.sy)
 const u=cl(d/v.move.projectileRange),mix=cl(d/65)
 const [col,core,dark]=colors[id]
 if(id===4){
  layer(v.sx,v.sy,()=>creep(u,x-v.sx,y-v.sy,v.dx*v.move.projectileRange,v.dy*v.move.projectileRange))
  return
 }
 const lift=id===2?38*sin(u*Math.PI):id===1?10*sin(u*Math.PI):0
 const px=x+(v.x-x)*mix,py=y+(v.y-v.visualY-y)*mix-lift
 if(id===2){
  layer(px,py,bottle,u*6*v.dx,1.2,1.2)
 }else layer(px,py,()=>bolt(id,d/173,col,core,dark),v.angle,.82,.82)
}
function impact(id,x,y,angle){
 if(inView({x,y},160))pushCapped(vfxSlashes,{style:'jade',id,x,y,angle,age:0,life:id===4?.55:id===2?.53:.32},VFX_LIMITS.slashes)
}
function burst(v,ground=false){
 const t=cl(v.age/v.life)
 const id=v.id
 layer(v.x,v.y,()=>{
  g.globalAlpha*=1-t*t
  contact(id,t,cos(v.angle),sin(v.angle),...colors[id],ground)
 },0,id===2?1.28:.84,id===2?1:.84)
}
const ink='#291421',tau=2*Math.PI
const paths=new Map()
function layer(x,y,fn,r=0,s=1,h=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);fn();g.restore()}
function shape(path,fill,w=2,edge=ink){
 let p=path
 if(typeof path==='string') {
  p=paths.get(path)
  if(!p){p=new Path2D(path);if(paths.size<48)paths.set(path,p)}
 }
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke(p)}
}
function dot(x,y,r,h,c,w=2){let p=new Path2D;p.ellipse(x,y,r,h,0,0,tau);shape(p,c,w)}
function grad(y,h,...cols){let gr=g.createLinearGradient(0,y,0,y+h);cols.forEach((c,i)=>gr.addColorStop(i/(cols.length-1),c));return gr}
function stroke(d,c,w){shape(d,null,w,c)}
function bottle(){
 shape('M-3 -10H3V-6Q12 2 4 6Q0 8 -4 6Q-12 2 -3 -6Z','#c4f7ed',1.6)
 shape('M-5 -2Q0 0 5 -2Q8 5 0 5Q-8 5 -5 -2','#a239de',0)
 shape('M-3 -12H3V-9H-3Z','#edaa51',1)
 dot(-3,0,1,1.5,'white',0)
}
const sin=Math.sin,cos=Math.cos,cl=x=>Math.max(0,Math.min(1,x))
function halo(x,y,r,c){
 if(r<.01)return
 let h=g.createRadialGradient(x,y,0,x,y,r)
 h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,r,h,0)
}
function leaf(x,y,a,s,c){
 layer(x,y,()=>{
 shape('M-12 1Q-6 -9 5 -6L3 -4L14 -5Q6 9 -12 1',c,1.25,'#183e30')
 shape('M-11 1Q1 3 13 -5Q5 7 -11 1','#288d4b',0)
 shape('M-16 3Q-3 -2 11 -4L0 0L-2 -4L-3 0Z','#fffcca',0)
 },a,s,s)
}
function thorn(x,y,a,s,p){
 layer(x,y,()=>{
 shape('M-5 2Q1 -8 0 -23Q10 -9 5 2Z',p?'#9336bd':'#408d34',1.6,'#222332')
 shape('M-4 1Q1 -7 1 -20L2 -5Z',p?'#ffbaff':'#e4ff76',0)
 },a,s,s)
}
function flare(x,y,r,angle,c){
 if(r<=0)return
 layer(x,y,()=>{
 shape('M-32 0L-5 -3L0 -24L4 -4L31 0L5 3L0 25L-4 4Z',c,1.1,'#26352b')
 shape('M-20 0L-2 -2L0 -17L2 -2L20 0L2 2L0 17L-2 2Z','#ffffeb',0)
 },angle,r,r)
}
function bolt(a,u,col,core,dark){
 let q=a===3,edge='#103c31',w=q?17:a?9:6
 let L=Math.min(118,u*173),trail=g.createLinearGradient(-L,0,1,0)
 trail.addColorStop(0,edge+'00');trail.addColorStop(.62,dark+'d5');trail.addColorStop(1,core)
 shape('M-'+L+' 0L-5 -'+w+'L9 0L-5 '+w+'Z',trail,0)
 for(let i=0;i<11;i++){
 let f=(u*1.8+i*.743)%1
 g.fillStyle=i%2?core:edge;g.fillRect(-L*f,sin(19*i)*w*1.24,-(1-f)*13,1.4)
 }
 if(a<2){
 for(let s of [-1,1])layer(0,0,()=>shape('M-64 12Q-10 -3 10 0Q-13 2 -64 12',core,0),0,1,s*(a?1:.6))
 leaf(1,0,-.04,1.38,col)
 if(a)shape('M-12 -22Q20 0 -12 22Q7 0 -12 -22',core,1.6,edge)
 }else if(q){
 for(let s of [-1,1])layer(0,0,()=>{
 shape('M-55 8Q-37 -11 -23 3T8 0Q-8 21 -28 7T-55 8','#52ba36',2,edge)
 thorn(-14,8,2.4,.78,false);leaf(-28,3,2.83,.55,col)
 },0,1,s)
 shape('M-21 -8L-4 -5L17 0L-4 5L-21 8L-12 0Z',core,2,edge)
 }
}
function contact(a,v,X,Z,col,core,dark,ground){
 const s=1-v,h=cl(v*7),k=cl(s*4),p=a===2||a===4
 if(ground){
 if(a===4){dot(0,1,48*cl(v*4)*k,10*cl(v*4)*k,'#421a556b',0);return}
 layer(0,0,()=>{
 for(let i=0;i<(vfxReducedMotion?4:13);i++){
 let b=i*2.4,r=25+i%4*8
 dot(cos(b)*r,sin(b)*r*.31,17,6,'#6e178e99',0)
 }
 let ring=new Path2D();ring.ellipse(0,0,60,19,0,0,tau);shape(ring,'#8c218455',2,'#ffabfd')
 },0,h*k,h*k)
 return
 }
 if(a===2){
 for(let i=0;i<(vfxReducedMotion?5:18);i++){
 let t=i*2.4,r=sin(4*i)*60
 layer(r*(1-s*s),-35+v*37-47*Math.sin(v*3.14)*cos(t),()=>{
 dot(0,0,4,6,'#cf43f3',1.5,'#461951');dot(-1,-2,1.6,2,'#ffedff',0)
 },t+v*4,s+.2,s+.2)
 }
 }
 if(a===4)return bloom(v)
 layer(0,-44,()=>{
 let angle=Math.atan2(Z,X)
 for(let i=0;i<(vfxReducedMotion?4:13);i++){
 let b=i*2.4,r=(32+i%4*8)*(1-s**4)
 layer(cos(b)*r,sin(b)*r+v*v*27,()=>{
 if(i%3===0&&!p)leaf(0,0,v*6,s*.69,col)
 else shape('M-11 0L1 -2L8 0L1 2Z',i%2?core:col,1,'#342136')
 },b,s,s)
 }
 flare(0,0,cl(1-v*3)*(a>1?1.6:1.18),angle+(a===1?-.89:.29),col)
 })
}
function barb(x,y,b,z){
 if(z<.01)return
 layer(x,y,()=>{
 shape('M-6 2 Q-9 -9 4 -25 Q1 -14 7 -6 L5 2Z',grad(-25,27,'#ffcaff','#bc36ca','#572765'),1.6,'#331836')
 shape('M-5 -1 Q-6 -10 3 -23 Q-2 -8 -2 -3Z','#fff0b7',0)
 shape('M-6 2Q-11 -2 -13 -7Q-5 -6 0 2Q4 -6 10 -5L6 2Z','#80bf37',1.1,'#233321')
 },b,z,z)
}
function creep(f,ox,oy,x,y){
 const at=t=>[ox+(x-ox)*t,(oy+9)*(1-cl(t*3))**2+y*t-9]
 for(let i=1;i<12;i++){
 let t=i/12,h=f-t
 if(h<0||h>.54)continue
 let [m,n]=at(t),z=sin(h/.54*Math.PI),s=i%2?1:-1
 layer(m,n,()=>{
 dot(0,8,11*z,3*z,'#46124870',0)
 barb(0,6,s*.61,z*(.48+.28*t))
 dot(s*11,5-h*38,2*z,2*z,'#ffb6ff',.8,'#772997')
 })
 }
 if(f>=1)return
 let [m,n]=at(f),[r,l]=at(f+.02)
 for(let side of [-1,1]){
 let vine=new Path2D()
 for(let i=0;i<18;i++){
 let q=Math.max(0,f-i*.023),[a,b]=at(q),k=side*sin((f-q)*20)*7
 vine.lineTo(a+k*sin(q*2),b+k)
 }
 for(let [c,w] of [['#392139',5],['#863a83',3],['#ffb1ec',1]])shape(vine,null,w,c)
 }
 halo(m,n,22,'#f032fdcb')
 layer(m,n,()=>{
 for(let s of [-1,1])layer(0,0,()=>{
 shape('M-21 -14Q-4 -13 9 0L-10 0Z','#96ce3b',1.5,'#293823')
 shape('M-11 0Q-7 -11 15 0Q-4 5 -11 0','#cc42ef',1.5,'#401c4b')
 },0,1,s)
 shape('M-9 0L-2 -3L12 0L-2 3Z','#fff9dc',0)
 },Math.atan2(l-n,r-m))
}
function bloom(v){
 let h=1-(1-cl(v*4))**3,k=cl((1-v)*4)

 for(let i=0;i<9;i++){
 let a=tau*i/9,z=cl((v-.09*(i%3))*7)*k
 barb(36*cos(a)*h,10*sin(a)*h,.95*cos(a),z*(.64+.75*Math.abs(cos(a))))
 }
 flare(0,-11,1.4*cl(1-v*4),.35,'#f783fc')
 for(let i=0;i<(vfxReducedMotion?4:17);i++){
 let a=i*2.4,x=cos(a)*(19+34*h),y=sin(a)*9-v*(32+i%5*10),s=k*(1-v*.5)
 if(i%3===0)leaf(x,y,a+v*5,s*.53,'#bde946')
 else{
 dot(x,y,3.1*s,3.6*s,'#c14bf4',s,'#54235b')
 dot(x-s,y-s,s,s,'#fff1fb',0)
 }
 }
}

function cage(q){
 const h=1,k=cl((q.rootUntil-time)*7),col=colors[3][0]
 layer(q.x,q.y,()=>{
 for(let side of [-1,1])layer(0,0,()=>{
 let d='M-37 3Q-22 -9 4 -3C44 5 32 -38 9 -42Q-9 -48 -26 -30'
 stroke(d,'#203a23',9);stroke(d,'#4a9b24',6);stroke(d,'#cef849',1.4)
 for(let i=0;i<3;i++)thorn(24,-13-i*11,1.5-i*.61,.66,false)
 leaf(12,-41,-.9,.75,col)
 },0,side*h*k,.76*h*k)
 for(let i=0;i<2;i++)layer(0,-8-i*10,()=>{
 stroke('M-24 -6Q-1 9 24 -6','#183423',8);stroke('M-24 -6Q-1 9 24 -6','#9edb31',4)
 },i?.27:-.31,h*k,h*k)
 },0,.85,.85)
}
return {origin,shot,impact,burst,cage}
})()

function drawGroveShot(v){
 const dist=Math.hypot(v.x-v.sx,v.y-v.sy)
 const kind=v.move.projectileKind
 const flask=kind==='poison_flask',second=kind==='leaf'&&v.comboStep===3
 const c=flask||v.vine?.poison?groveColors.poison:v.vine?groveColors.root:second?groveColors.gold:groveColors.leaf
 const lift=flask?27*Math.sin(Math.PI*dist/v.move.projectileRange):0
 g.save();g.translate(v.x,v.y-v.visualY-lift);g.rotate(v.angle)
 if(flask){
  for(let i=1;i<=4&&dist>i*13;i++)venomBubble(-i*13,i*2+5*Math.sin(dist*.09-i),1-.17*i)
 }else if(!v.vine){
  const len=Math.min(dist,second?99:82)
  for(const side of [-1,1]){
   g.save();g.scale(1,side)
   const bend=9+6*Math.sin(dist*.063+side)
   g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(-len*.38,bend*2,7,0)
   g.quadraticCurveTo(-len*.34,bend,-len,0)
   g.fillStyle=c[1];g.strokeStyle=c[0];g.lineWidth=1.8;g.stroke();g.fill()
   g.beginPath();g.moveTo(-len*.9,2);g.quadraticCurveTo(-len*.39,bend*1.6,6,0)
   g.strokeStyle=c[3];g.lineWidth=2;g.stroke()
   g.restore()
  }
 }
 if(flask){
  g.rotate(dist*.043)
  groveShape('flask','#aeecff','#311348',4)
  g.fillStyle='#9921b8';g.beginPath();g.arc(0,4,11,0,Math.PI);g.quadraticCurveTo(-3,-5,11,4);g.fill()
  g.fillStyle='#f78cff';g.fillRect(-6,5,7,5)
  g.fillStyle='#fff';g.fillRect(-8,-2,3,7)
  g.fillStyle='#622441';g.fillRect(-7,-20,14,7)
  g.fillStyle='#ffb139';g.fillRect(-5,-19,10,4)
 }else if(v.vine){
  for(const side of [-1,1]){
   g.save();g.scale(1,side);groveLeaf(-8,10,-.55,.74,c);g.restore()
  }
  groveLeaf(2,0,0,.98,c)
  drawStar4(11,c[3],c[1])
 }else{
  if(second)groveLeaf(-19,10*Math.sin(dist*.1),-.6,.66,groveColors.leaf)
  groveLeaf(0,0,.32*Math.sin(dist*.09),1,c)
  g.translate(14,-3);drawStar4(7,c[3],c[1])
 }
 g.restore()
}
const poisonHook=new Path2D('M-8 2Q-5 -6 -14 -17Q-1 -14 7 1L0 4Z')
function drawPoisonWhip(v,fade){
 const dx=v.x-v.sx,dy=v.y-v.sy
 const length=Math.hypot(dx,dy),end=length*fade*(2-fade)
 if(end<2)return
 const phase=vfxReducedMotion?0:time*16
 const bend=Math.min(1,end/90)*(vfxReducedMotion?4:12+10*(1-fade))
 const curve=x=>bend*Math.sin(Math.PI*x/end)*Math.sin(x*.044-phase)
 g.save();g.translate(v.sx,v.sy-v.visualY);g.rotate(Math.atan2(dy,dx))
 g.globalAlpha*=Math.min(1,fade*2.6)
 g.lineJoin=g.lineCap='round'
 const size=.54+.46*fade
 g.beginPath();g.moveTo(0,0)
 for(let x=4;x<end;x+=4)g.lineTo(x,curve(x))
 g.lineTo(end,0)
 g.lineWidth=12*size;g.strokeStyle='#260e33';g.stroke()
 g.lineWidth=8*size;g.strokeStyle='#7b216f';g.stroke()
 g.lineWidth=3*size;g.strokeStyle='#e65ac5';g.stroke()
 for(let i=0,x=14;x<end-5;i++,x+=23){
  const side=i%2?1:-1
  g.save();g.translate(x,curve(x));g.rotate(Math.atan((curve(x+2)-curve(x-2))/4))
  g.scale(size,side*size)
  venomInk(poisonHook,'#adf11c',2.5,'#281337')
  g.fillStyle='#f9ffd0';g.beginPath();g.moveTo(-11,-14);g.lineTo(2,-4);g.lineTo(-3,-6);g.fill()
  g.beginPath();g.moveTo(-8,4);g.quadraticCurveTo(1,4,6,-4)
  g.strokeStyle='#36113e';g.lineWidth=6;g.stroke()
  g.strokeStyle='#94d408';g.lineWidth=3;g.stroke()
  if(i%3===1)venomBubble(4,8,.65)
  g.restore()
 }
 g.restore()
}
function drawThornTrail(v,fade=1){
 if(fade<=0||fade>1)return
 if(v.poison)return drawPoisonWhip(v,fade)
 if(v.trail==='bear-skill1')return drawBearHook(v,fade)
 const dx=v.x-v.sx,dy=v.y-v.sy,len=Math.hypot(dx,dy)
 const c=groveColors.root
 g.save();g.translate(v.sx,v.sy-v.visualY);g.rotate(Math.atan2(dy,dx))
 g.globalAlpha*=fade;g.lineCap='round'
 const start=len*(1-fade)**2
 for(const side of [-1,1]){
  const strand=new Path2D()
  const wave=x=>side*Math.sin(x*.091-time*13)*8*fade
  strand.moveTo(start,wave(start))
  for(let i=start+4;i<len;i+=4)strand.lineTo(i,wave(i))
  strand.lineTo(len,0)
  for(const [width,color] of [[10,c[0]],[6,c[1]],[2,c[2]]]){
   g.strokeStyle=color;g.lineWidth=width;g.stroke(strand)
  }
  for(let i=side>0?15:30;i<len;i+=31){
   if(i<start)continue
   g.save();g.translate(i,wave(i));g.scale(.72,side*.78*fade)
   groveShape('thorn',c[2],c[0],3)
   g.restore()
  }
 }
 g.restore()
}
function groveBurst(x,y,kind,angle,radius){
 if(inView({x,y},160))pushCapped(vfxSlashes,{style:'grove',x,y,kind,angle,radius,age:0,life:kind==='flask'?.53:kind==='poison'?.44:.31},VFX_LIMITS.slashes)
}
function drawGroveBurst(v){
 const u=v.age/v.life,k=1-(1-u)**3
 const flask=v.kind==='flask',flower=v.kind==='poison'
 const c=flask?groveColors.poison:groveColors[v.kind]
 g.save();g.translate(v.x,v.y);g.rotate(v.angle)
 g.globalAlpha=1-u*u
 const n=flask?13:flower?8:6
 for(let i=0;i<n;i++){
  g.save();g.rotate(i*Math.PI*2/n+(i%2?1:-1)*u*.47)
  const d=v.radius*k*(i%2?.7:1)
  if(flask){
   g.translate(d*.83,0);g.rotate(u*3+i)
   groveShape('shard',i%2?'#90f5ff':c[2],c[0])
   g.fillStyle=c[3];g.fillRect(7,6,4,4)
  }else{
   groveLeaf(d,0,flower?.34:1.1*u,(flower?.83:.55)*(1-u*.65),c)
  }
  g.restore()
 }
 if(!flask)drawStar4(24*(1-u)**2,c[3],c[1])
 g.restore()
}
function drawUnitAuras(q,lift){
 const cy=q.y-28-lift;
 if(time<(q.surgeAuraUntil||0)){
  const rem=q.surgeAuraUntil-time;
  const fade=Math.min(1,rem/.5);
  const pulse=.92+.08*Math.sin(time*10);
  g.save();
  const grad=g.createRadialGradient(q.x,cy,8,q.x,cy,46*pulse);
  grad.addColorStop(0,'rgba(255,55,85,'+(.42*fade)+')');
  grad.addColorStop(.6,'rgba(220,24,56,'+(.22*fade)+')');
  grad.addColorStop(1,'rgba(220,24,56,0)');
  g.fillStyle=grad;
  g.beginPath();g.arc(q.x,cy,46*pulse,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(255,90,115,'+(.68*fade)+')';
  g.lineWidth=2.8;
  g.beginPath();g.ellipse(q.x,q.y-2,34*pulse,13*pulse,0,0,Math.PI*2);g.stroke();
  g.strokeStyle='rgba(255,190,200,'+(.45*fade)+')';
  g.lineWidth=1.5;
  g.beginPath();g.ellipse(q.x,q.y-2,40*pulse,16*pulse,0,0,Math.PI*2);g.stroke();
  for(let k=0;k<4;k++){
   const ang=time*4.2+k*Math.PI/2;
   const px=q.x+Math.cos(ang)*32,py=cy+Math.sin(ang)*14-6*((time*2+k)%1);
   g.fillStyle='rgba(255,120,140,'+(.78*fade)+')';
   g.beginPath();g.arc(px,py,3,0,Math.PI*2);g.fill();
  }
  g.restore();
 }
 if(q.tripleShots>0){
  const pulse=.92+.08*Math.sin(time*11);
  g.save();
  const grad=g.createRadialGradient(q.x,cy,8,q.x,cy,52*pulse);
  grad.addColorStop(0,'rgba(120,255,95,.58)');
  grad.addColorStop(.55,'rgba(44,210,72,.34)');
  grad.addColorStop(1,'rgba(32,170,60,0)');
  g.fillStyle=grad;
  g.beginPath();g.arc(q.x,cy,52*pulse,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(145,255,105,.88)';
  g.lineWidth=3.2;
  g.beginPath();g.ellipse(q.x,q.y-2,36*pulse,14*pulse,0,0,Math.PI*2);g.stroke();
  for(let k=0;k<7;k++){
   const phase=(time*2.6+k*.43)%1;
   const side=(k-3)/3;
   const fx=q.x+side*30+Math.sin(time*12+k*2.1)*3;
   const fy=q.y-4-phase*24;
   const fh=(24+10*Math.sin(time*14+k))*(1-phase*.45);
   const fw=(9+3*Math.cos(time*10+k))*(1-phase*.35);
   const alpha=(1-phase*.75)*.88;
   g.fillStyle='rgba(54,225,84,'+alpha+')';
   g.beginPath();
   g.moveTo(fx,fy-fh);
   g.quadraticCurveTo(fx+fw,fy-fh*.35,fx,fy+4);
   g.quadraticCurveTo(fx-fw,fy-fh*.35,fx,fy-fh);
   g.fill();
   g.fillStyle='rgba(220,255,135,'+(alpha*.9)+')';
   g.beginPath();
   g.moveTo(fx,fy-fh*.68);
   g.quadraticCurveTo(fx+fw*.5,fy-fh*.22,fx,fy+2);
   g.quadraticCurveTo(fx-fw*.5,fy-fh*.22,fx,fy-fh*.68);
   g.fill();
  }
  g.restore();
 }
}
function drawCrimsonWave(v){
 const w=v.move.waveWidth;
 const travel=v.move.projectileRange-v.remaining;
 g.save();
 g.translate(v.x,v.y-v.visualY);
 g.rotate(v.angle);
 g.scale(1,Math.min(1,.48+travel/75));
 g.scale(1,w/72)
 if(v.returning){
  g.save()
  g.translate(-15,0)
  g.scale(.66,.85)
  g.rotate(Math.PI)
  traceCrescent(43,30,-1.22,1.22,false)
  g.strokeStyle='#42112f';g.lineWidth=3;g.stroke();g.fillStyle='#f32555';g.fill()
  traceCrescent(41,36,-1.12,1.03,false)
  g.fillStyle='#fff3fb';g.fill()
  g.restore()
 }
 paintBlade('wave',travel/v.move.projectileRange,256)
 drawStar4(8,'#fff7fe','#ff184f')
 g.restore();
}

function drawSkillCue(q){
 const skill=q.activeMove,spin=q.act===8;
 const sinceImpact=q.t-(skill.impact??0);
 if(skill.pullToDistance&&!q.hit&&sinceImpact<0&&q===p){
  const scale=bodyScale(q),dx=Math.cos(q.a),dy=Math.sin(q.a),muzzle=bowMuzzle(q,q.a);
  const start=Math.hypot(muzzle.x-q.x,muzzle.y-q.y)/scale;
  const len=Math.min(skill.projectileRange,arrowWallDistance({...muzzle,dx,dy},skill.projectileRange))/scale,halfW=(29+(skill.hitboxHalfWidth||0))/scale;
  g.save();
  g.translate(q.x,q.y);
  g.rotate(q.a);
  g.fillStyle='rgba(155,235,95,0.12)';
  g.fillRect(start,-halfW,len,halfW*2);
  g.setLineDash([9,6]);
  g.strokeStyle='rgba(225,255,155,0.58)';
  g.lineWidth=2;
  g.strokeRect(start,-halfW,len,halfW*2);
  g.restore();
  return;
 }
 if(skill.projectileRange||skill.crimsonSlash||skill.pokerHeart||(!spin&&!Number.isFinite(skill.range)))return;
 if(skill.quakeSkill&&sinceImpact>=0)return;
 if(skill.mobileStomp){
  if(q.hit||sinceImpact>=0)return;
  const radius=skill.range*1.78;
  const progress=clamp(q.t/skill.impact,0,1);
  const ring=radius*(1-progress**1.25);
  g.save();
  g.translate(q.x,q.y);
  g.beginPath();
  g.arc(0,0,radius,0,Math.PI*2);
  g.fillStyle='rgba(255,139,23,0.10)';
  g.fill();
  g.setLineDash([9,5]);
  g.lineWidth=2;
  g.strokeStyle='#ffd375';
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.arc(0,0,ring,0,Math.PI*2);
  g.strokeStyle='#ff8a2090';
  g.lineWidth=11;
  g.stroke();
  g.strokeStyle='#fff59c';
  g.lineWidth=3.5;
  g.stroke();
  g.fillStyle='#fffad2';
  for(let i=0;i<8;i++){
   g.rotate(Math.PI/4);
   g.beginPath();
   g.moveTo(ring-Math.min(18,ring),0);
   g.lineTo(ring+4,-7);g.lineTo(ring,0);g.lineTo(ring+4,7);g.closePath();
   g.strokeStyle="#75330e";g.lineWidth=2;g.stroke();
   g.fill();
  }
  g.restore();
  return;
 }
 if(!spin&&sinceImpact>.18)return;
 if(skill.status?.type==='stun'&&sinceImpact>=0){
  g.save()
  g.globalAlpha*=Math.max(0,1-sinceImpact/.20)
  g.beginPath()
  g.arc(q.x,q.y,skill.range*1.78*(.65+sinceImpact*2.3),0,Math.PI*2)
  g.strokeStyle='#3b220a';g.lineWidth=8;g.stroke()
  g.strokeStyle='#ffec96';g.lineWidth=4.5;g.stroke()
  g.restore()
 }
 const rMult=skill.quakeSkill&&has(q,'jungle_quake_wide')?1.25:1;
 const radius=spin?spinMove.range*spinScale(q):skill.range*rMult*1.78;
 if(!Number.isFinite(radius)||radius<=0)return;
 const halfAngle=spin?Math.PI:skill.arc;
 g.save();
 g.globalAlpha=sinceImpact<0?.64:.88;
 const fillGrad=g.createRadialGradient(q.x,q.y,radius*.15,q.x,q.y,radius);
 fillGrad.addColorStop(0,'rgba(255,255,255,0)');
 fillGrad.addColorStop(1,skill.executeBonus?'rgba(255,80,120,0.28)':'rgba(255,212,110,0.28)');
 g.fillStyle=fillGrad;
 const lw=sinceImpact<0?2.4:4.5;
 g.beginPath();
 if(!spin&&sinceImpact<0)g.moveTo(q.x,q.y);
 g.arc(q.x,q.y,radius,q.a-halfAngle,q.a+halfAngle);
 if(!spin&&sinceImpact<0)g.closePath();
 g.fill();
 g.strokeStyle=skill.executeBonus?'#3b0a1a':'#3b220a';
 g.lineWidth=lw+3;
 g.stroke();
 g.strokeStyle=skill.executeBonus?'#ff6f96':q.profile.heroClass.color;
 g.lineWidth=lw;
 g.stroke();
 g.restore();
}
function drawReticle(){
 if(!ready||pause||choosing||(matchMode==='ffa'&&time>=360)||!p)return;
 const rx=mouse.x,ry=mouse.y;
 if(rx<0||rx>1200||ry<0||ry>800)return;
 const locked=Boolean(bowPointedEnemy(pointerWorldPoint(rx,ry)));
 const inner=locked?'#ff7590':'#fff6cf';
 g.save();
 g.translate(rx,ry);
 g.lineCap='round';
 g.beginPath();
 g.arc(0,0,9.5,0,Math.PI*2);
 g.strokeStyle='#0f221b';g.lineWidth=4;g.stroke();
 g.strokeStyle=inner;g.lineWidth=2;g.stroke();
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const cx=Math.cos(a),cy=Math.sin(a);
  g.beginPath();g.moveTo(cx*11,cy*11);g.lineTo(cx*15.5,cy*15.5);
  g.strokeStyle='#0f221b';g.lineWidth=4;g.stroke();
  g.strokeStyle=inner;g.lineWidth=2;g.stroke();
 }
 g.fillStyle='#0f221b';g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();
 g.fillStyle=inner;g.beginPath();g.arc(0,0,1.7,0,Math.PI*2);g.fill();
 g.restore();
}
async function cleanArt(ctx,icon=false,weight=0.52){
 const w=ctx.canvas.width,h=ctx.canvas.height,im=ctx.getImageData(0,0,w,h),d=im.data;
 for(let y=0;y<h;y+=100)for(let x=0;x<w;x+=100){
  if(x%400===0)await yieldArt()
  const offset=k=>4*((y+Math.floor(k/100))*w+x+k%100)
  const alpha=new Uint8Array(10000),ink=new Uint8Array(10000)
  for(let k=0;k<10000;k++){
   const i=offset(k)
   alpha[k]=d[i+3]>=40
   ink[k]=alpha[k]&&d[i]<94&&d[i+1]<72&&d[i+2]<75
  }
  const dirs=[1,-1,100,-100,99,-99,101,-101]
  if(!icon)for(let pass=0;pass<2;pass++){
   const trim=[]
   for(let k=101;k<9899;k++){
    if(!alpha[k]||ink[k]||k%100<1||k%100>98)continue
    const i=offset(k)
    if(d[i]-d[i+2]>90)continue
    let hits=0
    for(const s of dirs)if(!alpha[k-s]&&ink[k+s])hits++
    if(hits>pass || (h===100 && dirs.some(s=>ink[k+s]) && dirs.some(s=>!alpha[k+s]) && d[i]-d[i+2]<60 && k/100<60))trim.push(k)
   }
   for(const k of trim)alpha[k]=0
  }
  const seen=new Uint8Array(10000)
  for(let k=0;k<10000;k++){
   if(!alpha[k]||seen[k])continue
   const group=[k];seen[k]=1
   for(const j of group)for(const s of dirs){
    const n=j+s
    if(alpha[n]&&!seen[n]&&Math.abs(j%100-n%100)<=1){seen[n]=1;group.push(n)}
   }
   if(group.length<(icon?100:16))for(const j of group)alpha[j]=0
  }
  const src=new Uint8Array(10000)
  for(let k=0;k<10000;k++)src[k]=alpha[k]?d[offset(k)+3]:0
  for(let k=0;k<10000;k++){
   const i=offset(k)
   if(!alpha[k])d[i+3]=0
   if(icon||k<101||k>=9899||k%100<1||k%100>98)continue
   if(alpha[k]){
    if(ink[k]&&dirs.some(s=>!alpha[k+s])){
     d[i]=36;d[i+1]=17;d[i+2]=18
    }
    continue
   }
   let coverage=0
   for(const s of dirs){
    const j=k+s
    if(ink[j])coverage+=src[j]*(Math.abs(s)===1||Math.abs(s)===100 ? .56 : .20)
   }
   if(coverage<100)continue
   d[i]=32;d[i+1]=15;d[i+2]=17;d[i+3]=weight*Math.min(230,coverage)
  }
 }
 ctx.putImageData(im,0,0)
}
async function matchHelmets(){
 for(const id of [2,3,4,6,7]){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=800
  const ctx=sheet.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(pics[id],0,0)
  for(let row=2;row<=6;row++)for(let f=0;f<8;f++){
   if(!f)await yieldArt()
   const frame=ctx.getImageData(f*100,row*100,100,100),d=frame.data
   const mask=new Uint8Array(10000),bone=[]
   for(let j=0;j<7500;j++){
    let r=d[j*4],g=d[j*4+1],b=d[j*4+2]
    if(d[j*4+3]<200)continue
    if(r>210&&g>167&&b>145)bone.push(j)
    if(r>=75&&r<200&&g>=32&&g<110&&b>=27&&g-b<25&&g-b>-14&&r>g*1.35&&r<g*2.75)mask[j]=1
   }
   for(let j=0;j<7500;j++){
    if(!mask[j])continue
    let group=[j],x=0,y=0
    mask[j]=0
    for(let k of group){
     x+=k%100;y+=k/100|0
     for(let n of [k-1,k+1,k-100,k+100])if(mask[n]){mask[n]=0;group.push(n)}
    }
    if(group.length<24)continue
    x/=group.length;y/=group.length
    if(y>58)continue
    if(!bone.some(k=>Math.hypot(k%100-x,(k/100|0)-y)<17))continue
    let bottom=Math.max(...group.map(k=>k/100|0))
    for(let k of group){
     let t=Math.min(1,Math.max(0,(d[k*4+1]-28)/(id===2?33:45)))
     let shade=Math.max(0,5-bottom+(k/100|0))*8
     d[k*4]=110+138*t-shade
     d[k*4+1]=67+161*t-shade*1.5
     d[k*4+2]=58+150*t-shade*1.4
    }
   }
   ctx.putImageData(frame,f*100,row*100)
  }
  
  if(id<=4)await cleanArt(ctx,false,id===2?0.85:0.20)
  pics[id]=sheet
 }
 const spin=document.createElement('canvas');spin.width=pics[8].naturalWidth;spin.height=pics[8].naturalHeight;const sc=spin.getContext('2d');sc.drawImage(pics[8],0,0);await cleanArt(sc);pics[8]=spin;
}

function drawArrival(q,ascend,t){
 const u=clamp(t,0,1),rise=1-(1-u)**3
 const tone=ascend?'#ffbd39':q.arrivedAt?'#50eaff':'#8dffbc'
 g.save();g.translate(q.x,q.y)
 g.globalAlpha*=Math.min(1,3*(1-u))
 if(!vfxReducedMotion){
  const beam=g.createLinearGradient(0,-155,0,0)
  beam.addColorStop(0,tone+'00');beam.addColorStop(1,tone+'bb')
  g.fillStyle=beam
  for(let i=-2;i<=2;i++){
   const x=i*14,w=(1-rise)*18+2,h=145-Math.abs(i)*24
   g.beginPath();g.moveTo(x-w,-h);g.lineTo(x+w,-h);g.lineTo(x+4,0);g.lineTo(x-4,0);g.fill()
  }
 }
 g.save();g.scale(1,.32)
 const r=vfxReducedMotion?45:24+rise*34
 for(let i=0;i<6;i++){
  g.rotate(Math.PI/3)
  const a=vfxReducedMotion?0:rise*1.6
  g.strokeStyle=tone;g.lineWidth=7;g.beginPath();g.arc(0,0,r,a,a+.82);g.stroke()
  g.strokeStyle='#fffdd6';g.lineWidth=2.5;g.stroke()
 }
 g.restore()
 if(ascend){
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   for(let i=0;i<4;i++){
    const x=37+(vfxReducedMotion?42:57*rise)-i*10,y=-94+i*18
    g.beginPath();g.moveTo(13,-25+i*6);g.lineTo(x,y);g.lineTo(x-9,y+24);g.lineTo(27,-22+i*7)
    g.fillStyle=i%2?'#ff9424':'#ffdb50';g.fill();g.strokeStyle='#fffaad';g.lineWidth=2;g.stroke()
   }
   g.restore()
  }
 }
 for(let i=0;i<8;i++){
  const x=(i%2?1:-1)*(23+(i*17)%38),y=-(vfxReducedMotion?48:rise*94)*(1-i%3*.22)
  g.fillStyle=i%2?'#fffbd3':tone;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+3,y);g.lineTo(x,y+9);g.lineTo(x-3,y);g.fill()
 }
 g.restore()
}
