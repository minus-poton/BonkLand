function makeAtlas(){
 atlas=document.createElement('canvas');atlas.width=768;atlas.height=64
 const ctx=atlas.getContext('2d');ctx.drawImage(pics[0],0,0)
 const im=ctx.getImageData(512,0,256,64),d=im.data
 for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])<80||((i/4)%256>=192&&d[i+1]<115&&d[i]<185))d[i+3]=0
 ctx.putImageData(im,512,0)
}
function drawItems(){g.save();g.imageSmoothingEnabled=false;for(const m of items){if(Math.abs(m.x-camX-600)>650||Math.abs(m.y-camY-400)>450)continue;let h=m.air?Math.sin(Math.PI*Math.min(1,m.age/m.flight))*65:0;g.fillStyle='#162d2444';g.beginPath();g.ellipse(m.x,m.y,15,5,0,0,7);g.fill();let im=itemArt[m.kind];if(im.complete&&im.naturalWidth)g.drawImage(im,m.x-22,m.y-40-h,44,44)}for(const v of bursts){if(v.trail){drawThornTrail(v);continue}let u=(time-v.t)/.4;g.fillStyle=(v.druid?'rgba(91,177,43,':'rgba(255,145,25,')+(1-u)+')';g.beginPath();g.arc(v.x,v.y,15+65*u,0,Math.PI*2);g.fill();g.fillStyle=(v.druid?'rgba(201,255,126,':'rgba(255,240,130,')+(1-u)+')';g.beginPath();g.arc(v.x,v.y,10+35*u,0,Math.PI*2);g.fill()}g.restore()}
function world(){
 camera();g.save();g.translate(-camX,-camY)
 function tile(id,x,y,s){g.drawImage(atlas,id*64,0,64,64,x,y,s,s)}
 for(let y=Math.floor(camY/T);y<=Math.floor((camY+800)/T);y++)for(let x=Math.floor(camX/T);x<=Math.floor((camX+1200)/T);x++){
  let k=y*W+x,id=x<left||x>=W-left||y<topRow||y>=H-topRow?7:tiles[k]
  if(id===7){g.save();g.translate(x*T,y*T);if(x%2){g.translate(T,0);g.scale(-1,1)}if(y%2){g.translate(0,T);g.scale(1,-1)}tile(id,0,0,T);g.restore()}else tile(id===5||id===6?0:id,x*T,y*T,T)
 }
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
 for(let m of loot)if(Math.abs(m.x-camX-600)<640&&Math.abs(m.y-camY-400)<450){
  let id=values.indexOf(m.v),s=29+id*4,dy=14*Math.abs(Math.sin(Math.min(1,(time-m.t)/.4)*Math.PI*2))*Math.max(0,1-(time-m.t)/.4)
  tile(8+id,m.x-s/2,m.y-s*.78-dy,s)
 }
 drawItems();for(let q of units.slice().sort((a,b)=>a.y-b.y)){
  if(q!==p&&!visible(q,p))continue
  g.save();if(tiles[cell(q)]===5){g.globalAlpha=.62;g.filter="brightness(1.35)"};draw(q);g.restore()
 }
}
function prepareArt(){
 const cv=document.createElement('canvas');cv.width=180;cv.height=104
 const ctx=cv.getContext('2d');ctx.drawImage(nature,0,0)
 const raw=ctx.getImageData(0,0,180,104),data=raw.data
 for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])<43)data[i+3]=0
 ctx.putImageData(raw,0,0);foliage=cv
 for(let a=1;a<=8;a++){
  const img=pics[a],out=champ[a]=document.createElement('canvas')
  out.width=img.width;out.height=img.height
  const h=out.getContext('2d');h.drawImage(img,0,0)
  const frame=h.getImageData(0,0,out.width,out.height),d=frame.data,src=d.slice()
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   const x=i/4%100,y=Math.floor(i/4/out.width)%100,row=a===8?Math.floor(i/4%800/100):Math.floor(i/4/out.width/100)
   const r=d[i],v=d[i+1],b=d[i+2],light=(r+v*2+b)/4
   const tone=5+Math.pow(light/255,1.45)*84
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
function draw(q){
 const art=leads(q)?champ:pics
 const heroClass=q.profile.heroClass;
 const customSprite=hasCustomSprites(heroClass);
 const artSize=heroClass.id==='druid'?(q.act===1?(q.moving?112:118):q.act===4?124:119):heroClass.id==='bear'?(q.act===1&&q.moving?103:110):heroClass.id==='wolf'?(q.act>=2&&q.act<=4?119:110):92
 g.save();g.translate(q.x,q.y);g.scale(bodyScale(q),bodyScale(q));g.translate(-q.x,-q.y);
 const idleFps=heroClass.sprites?.idleFps||6;
 let i=(Math.round(q.a*4/Math.PI)+8)%8,u=q.dur?Math.min(.999,q.t/q.dur):0,f=q.act===1?q.moving?Math.floor(q.stride*8)%8:Math.floor(time*idleFps)%8:Math.floor(u*8),lift=q.act===7?Math.max(0,Math.sin(Math.min(1,u/.84)*Math.PI))*80:0;
 if(q.act>=2&&q.act<=4){let m=currentStrike(q);f=q.t<m.impact?Math.floor(4*q.t/m.impact):Math.min(7,4+Math.floor(4*(q.t-m.impact)/(m.duration-m.impact)))}
 let row=q.act===8?0:[[6,7,0,1,2,3,4,5],[6,7,0,1,2,3,4,5],[6,7,0,1,2,3,4,5],[6,7,0,1,2,3,4,5],[2,3,0,5,6,7,4,1],[6,7,0,1,2,3,4,5],[6,7,0,1,2,3,4,5]][q.act-1][i];
 g.fillStyle='#162d2455';g.beginPath();g.ellipse(q.x,q.y,26-lift*.12,8,0,0,7);g.fill();
 if(q.activeMove&&!q.activeMove.dashRange)drawSkillCue(q);
 let bob=q.act===3||q.act===4?-4:0,lean=0
 if(q.moving){
   bob=4*Math.abs(Math.sin(q.stride*Math.PI*2))
   lean=3*Math.cos(q.a)
 }
 if(q.act===4)bob=-4+[0,-2,-3,0,7,14,6,0][f]
 if(q.act===3)lean=[0,-2,-3,0,5,6,3,0][f]*Math.cos(q.a)
 if(q.act===5&&f>0&&f<6){
   g.save()
   for(let k=2;k>0;k--){
    g.globalAlpha=k===1?.26:.11
    const x=Math.round(q.x-13*k*Math.cos(q.a)),y=Math.round(q.y-13*k*Math.sin(q.a));
    if(customSprite)drawCustomHeroAction(g,heroClass,5,i,Math.max(0,f-k),true,x,y,artSize);
    else g.drawImage(art[5],Math.max(0,f-k)*100,row*100,100,100,x-50,y-88,100,100)
   }
   g.restore()
 }
 
 let size=q.act===3||q.act===4?90:100
 if(q.act===8){
  let inSweep=q.t>=spinMove.windup&&q.t<spinMove.windup+spinMove.sweep

  let facing=(i+Math.min(23,Math.floor(q.t*16)))%8
  if(inSweep){
   const shadow=dirRow[facing]
   if(q.activeMove||spinRank(q)>=2){
    const frame=Math.floor(q.t*16)%8
    const radius=50.7*spinScale(q)
    g.save()
    g.globalCompositeOperation='screen'
    g.imageSmoothingEnabled=true
    g.drawImage(windSheet,frame%4*200,(frame>>2)*200,200,200,q.x-radius*1.25,q.y-27-radius*.85,radius*2.5,radius*1.7)
    g.restore()
   }
   if(customSprite)drawCustomHeroFrame(g,heroClass,facing,2,q.x,q.y,artSize);
   else g.drawImage(art[8],shadow*100,0,100,100,Math.round(q.x)-50,Math.round(q.y)-88,100,100)
  }else if(customSprite)drawCustomHeroFrame(g,heroClass,i,0,q.x,q.y,artSize);
  else g.drawImage(art[1],(q.t<spinMove.windup?1:7)*100,dirRow[i]*100,100,100,Math.round(q.x)-50,Math.round(q.y)-88,100,100)
 }else if(customSprite){
  if(time<q.morphUntil&&q.act===1){
   const frame=clamp(7-Math.floor((q.morphUntil-time)/.07),0,7)
   g.drawImage(druidArt['transform-'+q.profile.activeForm],frame%4*192,(frame>>2)*192,192,192,q.x-55,q.y-97,110,110)
  }else
  {
  const customBob=q.act===1?0:bob;
  drawCustomHeroAction(g,heroClass,q.act,i,f,q.moving,q.x+lean,q.y-lift-customBob,artSize,q.stride,q.walkBlend);
  }
 }else g.drawImage(art[q.act],f*100,row*100,100,100,Math.round(q.x+lean)-size/2,Math.round(q.y-lift-bob-size*.88),size,size);
 g.restore();let x=q.x-32,y=Math.max(8,q.y-(105+lift)*bodyScale(q));g.fillStyle='#20251f';g.fillRect(x,y,64,10);g.fillStyle=q===p?'#75ffad':'#ff6353';g.fillRect(x+2,y+2,q.hp/maxHp(q)*60,6);
 let sx=x+66
 for(const [key,active] of [['root',time<q.rootUntil],['stun',time<q.stunUntil],['poison',q.venom],['bleed',q.bleed]]){
  if(active){g.drawImage(druidArt['icon-'+key],sx,y,17,17);sx+=18}
 }
 g.font='bold 12px system-ui';g.textAlign='center';g.strokeStyle='#203326';g.lineWidth=3;g.strokeText('Cấp '+q.profile.level,q.x,y-5);g.fillStyle='#fff1c5';g.fillText('Cấp '+q.profile.level,q.x,y-5);g.globalAlpha=1;g.filter='none';g.fillStyle='#151b18';g.fillRect(x,y+12,64,9);const staminaSlots=q.profile.heroClass.stamina, slotWidth=60/staminaSlots;for(let j=0;j<staminaSlots;j++){const slotX=x+2+j*slotWidth;g.fillStyle='#65583a';g.fillRect(slotX,y+14,slotWidth-2,5);g.fillStyle='#ffd34e';g.fillRect(slotX,y+14,(slotWidth-2)*clamp(q.stamina-j,0,1),5)}
}
function drawThornTrail(v){
 const u=clamp((time-v.t)/.32,0,1)
 const dx=v.x-v.sx,dy=v.y-v.sy,len=Math.hypot(dx,dy)
 g.save()
 g.translate(v.sx,v.sy-26)
 g.rotate(Math.atan2(dy,dx))
 g.globalAlpha=(1-u)*.96
 g.lineCap='round'
 for(const [width,color] of [[8,v.poison?'#552163':'#305719'],[3,v.poison?'#e697ff':'#bbfa53']]){
  g.strokeStyle=color
  g.lineWidth=width
  g.beginPath()
  g.moveTo(0,0)
  for(let i=1;i<=len;i+=3)g.lineTo(i,Math.sin(i*.14)*4)
  g.stroke()
 }
 for(let i=12;i<len;i+=22){
  const y=Math.sin(i*.14)*4
  g.drawImage(druidArt['icon-'+v.trail],i-11,y-11,22,22)
 }
 g.restore()
}
function drawSkillCue(q){
 const skill=q.activeMove,spin=q.act===8;
 const sinceImpact=q.t-(skill.impact??0);
 if(!spin&&sinceImpact>.15)return;
 if(skill.projectileRange){
  if(sinceImpact<0){
   g.save();
   g.strokeStyle=q.profile.heroClass.color;
   g.globalAlpha*=.65;
   g.setLineDash([6,7]);
   g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+Math.cos(q.a)*skill.projectileRange,q.y+Math.sin(q.a)*skill.projectileRange);g.stroke();
   g.restore();
  }
  return;
 }
 if(skill.status?.type==='stun'&&sinceImpact>=0){
  g.save()
  g.globalAlpha*=Math.max(0,1-sinceImpact/.20)
  g.strokeStyle='#ffec96'
  g.lineWidth=5
  g.beginPath()
  g.arc(q.x,q.y,skill.range*1.78*(.65+sinceImpact*2.3),0,Math.PI*2)
  g.stroke()
  g.restore()
 }
 const radius=spin?spinMove.range*spinScale(q):skill.range*1.78;
 const halfAngle=spin?Math.PI:skill.arc;
 g.save();
 g.globalAlpha*=sinceImpact<0?.5:.8;
 g.strokeStyle=q.profile.heroClass.color;
 g.lineWidth=sinceImpact<0?1.5:4;
 g.beginPath();
 if(!spin&&sinceImpact<0)g.moveTo(q.x,q.y);
 g.arc(q.x,q.y,radius,q.a-halfAngle,q.a+halfAngle);
 if(!spin&&sinceImpact<0)g.closePath();
 g.stroke();
 g.restore();
}
function cleanArt(ctx,icon=false,weight=0.52){
 const w=ctx.canvas.width,h=ctx.canvas.height,im=ctx.getImageData(0,0,w,h),d=im.data;
 for(let y=0;y<h;y+=100)for(let x=0;x<w;x+=100){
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
function matchHelmets(){
 for(const id of [2,3,4,6,7]){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=800
  const ctx=sheet.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(pics[id],0,0)
  for(let row=2;row<=6;row++)for(let f=0;f<8;f++){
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
  
  if(id<=4)cleanArt(ctx,false,id===2?0.85:0.20)
  pics[id]=sheet
 }
 const spin=document.createElement('canvas');spin.width=pics[8].naturalWidth;spin.height=pics[8].naturalHeight;const sc=spin.getContext('2d');sc.drawImage(pics[8],0,0);cleanArt(sc);pics[8]=spin;
}
