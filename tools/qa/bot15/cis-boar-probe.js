()=>{cancelAnimationFrame(matchFrame)
 let checks=0
 const check=(pass,name)=>{if(!pass)throw Error(name);checks++}
 resetGame();bot=false;time=10;tiles.fill(0);arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity
 const actors=wild.targets(),boar=actors.find(o=>o.id==='wild-boar')
 actors.forEach((o,i)=>Object.assign(o,{x:1000+i*100,y:900}))
 units.forEach((u,i)=>Object.assign(u,{x:400+i*80,y:420,hp:maxHp(u),inv:0,act:1}))
 Object.assign(boar,{x:3735,y:2600,a:0,state:'stun',until:time+30,ready:time+30,t:time})
 Object.assign(p,{x:3600,y:2600,hp:Math.floor(maxHp(p)*.3),lastCombat:0})
 check(boar.hp===6,'boar initial health')
 for(let j=0;j<5;j++){
  p.contacts=new Set();wild.melee(p,105,Math.PI,0)
  check(boar.flash===time+.12&&boar.hp===5-j,'one segment per strike')
 }
 check(p.lastCombat===time&&!loot.length&&!items.length,'combat before defeat')
 wild.damage(boar,p);wild.damage(boar,p)
 check(!boar.hp&&boar.respawn===time+45,'boar defeated')
 check(loot.length===5&&loot.reduce((n,m)=>n+m.v,0)===22,'single mushroom reward')
 check(items.length===2&&items.every(m=>m.kind===0),'two chicken drops')
 boar.hp=6
 const king=wild.targets().find(o=>o.id==='mushroom-king')
 king.hp=12;wild.damage(king,p);check(p.lastCombat===time&&king.hp===11,'king damage still combat')
 for(const rate of [30,60,120]){
  Object.assign(boar,{x:3735,y:2600,state:'idle',until:time+30,ready:time,t:time})
  Object.assign(p,{x:boar.x+180,y:boar.y,inv:0,hp:maxHp(p),act:1})
  time+=1/rate;wild.tick(1/rate)
  check(boar.state==='windup','boar detects target')
  const hp=p.hp
  p.x=boar.x+629
  for(let j=0;j<Math.ceil(rate*1.7);j++){time+=1/rate;wild.tick(1/rate)}
  check(hp-p.hp===Math.round(maxHp(p)*.15),'unchanged charge damage at '+rate)
  check(Math.abs(boar.x-4455)<1e-6,'nine tile charge distance at '+rate)
 }
 wild.targets().forEach((o,i)=>Object.assign(o,{x:7000+i*20,y:4000}))
 Object.assign(boar,{x:600.375,y:400.1875,state:'windup',a:0,t:time,until:time+.8,ready:time+5})
 camX=camY=0;Object.assign(p,{x:600,y:400,hp:maxHp(p),act:1})
 let warnChecks=0
 const originalFill=g.fill
 try{
  g.fill=function(...args){
   if(String(g.fillStyle).startsWith('rgba(218, 47, 21,')){
    const radius=arenaBossSize[boar.id].radius+29*bodyScale(p)
    const samples=[]
    for(const angle of [boar.a]){
     const ux=Math.cos(angle),uy=Math.sin(angle)
     for(const [x,y] of [[-55,0],[-55-radius+2,0],[-55-radius-2,0],[775+radius-2,0],[775+radius+2,0],[250,radius-2],[250,radius+2],[775+radius*.6,radius*.5],[775+radius*.9,radius*.9]]){
      const at={x:boar.x+x*ux-y*uy,y:boar.y+x*uy+y*ux}
      if(at.x<1||at.x>=c.width-1||at.y<1||at.y>=c.height-1)continue
      const inside=arenaBossTouches(boar.id,boar.x,boar.y,angle,at.x,at.y,29*bodyScale(p),720)
      const ix=Math.floor(at.x),iy=Math.floor(at.y)
      samples.push({ix,iy,inside,label:[angle,x,y],before:g.getImageData(ix,iy,1,1).data})
     }
    }
    const result=originalFill.apply(this,args)
    for(const {ix,iy,inside,label,before} of samples){
     const after=g.getImageData(ix,iy,1,1).data
     const changed=after.some((v,i)=>Math.abs(v-before[i])>3)
     check(changed===inside,'warning pixels match sweep '+label);warnChecks++
    }
    return result
   }
   return originalFill.apply(this,args)
  }
  for(const angle of [0,.49,1.57,2.36,3.14,4,5.7,.2,3.3]){
   boar.a=angle;boar.x=600-360*Math.cos(angle);boar.y=400-360*Math.sin(angle);resetCanvasFrame();wild.ground()
  }
 }finally{g.fill=originalFill}
 check(warnChecks>=57,'warning checks actually triggered '+warnChecks)
 Object.assign(boar,{x:600.375,y:400.1875})
 const ref=document.createElement('canvas');ref.width=ref.height=832
 const refctx=ref.getContext('2d')
 let poseCount=0,layerPixels=0,clipped=0,draws=0,worstCropDiff=0,worstMeanCropDiff=0,worstLargeCropFraction=0,contextLeaks=0
 const savedImage=g.drawImage
 let expectedSize
 try{
  g.drawImage=function(im,x,y,...args){
   if(im instanceof HTMLCanvasElement&&im.width===expectedSize&&im.height===expectedSize){
    draws++
    check(g.filter==='brightness(1.7)','flash uses one filtered draw')
    const t=time-boar.t,progress=boar.state==='windup'?Math.min(1,t/(boar.until-boar.t)):t/(boar.state==='idle'?1.2:boar.state==='charge'?.32:.72)%1
    const a=416+boar.x-Math.floor(boar.x),b=416+boar.y-Math.floor(boar.y)
    refctx.clearRect(0,0,832,832)
    drawSizedBoss(refctx,boar.id,boar.state,progress,a,b,boar.a,t)
    const margin=(832-expectedSize)/2
    const bound=refctx.getImageData(0,0,832,832).data
    for(let y=0;y<832;y++)for(let x=0;x<832;x++){
     if(y>=margin&&y<832-margin&&x===margin){x=832-margin-1;continue}
     if(bound[(y*832+x)*4+3])clipped++
    }
    const pixels=im.getContext('2d').getImageData(0,0,expectedSize,expectedSize).data
    let peak=0,live=0,alphaSum=0,large=0
    for(let y=0;y<expectedSize;y++)for(let x=0;x<expectedSize;x++){
     const i=(y*expectedSize+x)*4,j=((y+margin)*832+x+margin)*4
     if(pixels[i+3]||bound[j+3]){
      live++
      const diff=Math.abs(pixels[i+3]-bound[j+3])
      peak=Math.max(peak,diff);alphaSum+=diff;if(diff>16)large++
     }
    }
    worstCropDiff=Math.max(worstCropDiff,peak);layerPixels+=live
    worstMeanCropDiff=Math.max(worstMeanCropDiff,alphaSum/Math.max(1,live))
    worstLargeCropFraction=Math.max(worstLargeCropFraction,large/Math.max(1,live))
    return
   }
   return savedImage.call(this,im,x,y,...args)
  }
  for(const state of ['idle','walk','stun','windup','charge']){
   expectedSize=state==='charge'?768:320
   for(const angle of state==='charge'?Array.from({length:16},(_,i)=>i*Math.PI/8):state==='windup'?Array.from({length:8},(_,i)=>i*Math.PI/4):[0,Math.PI]){
    for(let i=0;i<=8;i++){
     const t=i*(state==='idle'?1.2:state==='windup'||state==='charge'?.8:.72)/8
     Object.assign(boar,{state,a:angle,t:time-t,until:time-t+.8,flash:time+.12})
     resetCanvasFrame();wild.ground();poseCount++
     if(g.filter!=='none')contextLeaks++
    }
   }
  }
 }finally{g.drawImage=savedImage;g.fill=originalFill}
 check(draws===poseCount,'single composite draw in every pose')
 check(clipped===0,'no opaque pixels outside layers '+clipped)
 check(worstMeanCropDiff<=1&&worstLargeCropFraction<=.02,'transparent layer alpha matches uncropped reference '+[worstCropDiff,worstMeanCropDiff,worstLargeCropFraction])
 check(contextLeaks===0,'filter always restored')
 return {checks,warnChecks,poseCount,draws,clipped,layerPixels,worstCropDiff,worstMeanCropDiff,worstLargeCropFraction,contextLeaks}
}
