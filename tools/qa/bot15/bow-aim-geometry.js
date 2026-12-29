async()=>{
 aimScene()
 const checks=[],fail=[]
 const check=(k,val)=>{checks.push(Boolean(val));if(!val)fail.push(k)}
 const pick=typeof bowPointedEnemy==='function'?bowPointedEnemy:null
 const actorHash=async()=>{
  resetCanvasFrame()
  g.save();g.translate(-2140,-2175)
  const roster=[heroClasses.frontliner,heroClasses.marksman,heroClasses.assassin,druidHero,...Object.values(druidHero.forms)]
  roster.forEach((cl,i)=>{
   const q=unit(2300+135*i,makeProfile(cl));q.y=2390;q.animSeed=2;q.a=(i+1)*Math.PI/4
   draw(q);q.y=2600;action(q,2,.45,(i-2)*Math.PI/4);q.t=.21;draw(q);q.y=2800;action(q,7,.8,i*Math.PI/4);q.t=.29;q.dir=.4;draw(q)
  })
  g.restore()
  const raw=g.getImageData(0,0,c.width,c.height).data
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('')
 }
 const visualHash=await actorHash()
 if(!pick)return {visualHash,checks:0}
 const mask=document.createElement('canvas');mask.width=mask.height=440
 const ctx=mask.getContext('2d',{willReadFrequently:true}),half=220
 function actualPose(q){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,mask.width,mask.height)
  const original=g.drawImage
  g.save();g.setTransform(1,0,0,1,half-q.x,half-q.y)
  g.drawImage=function(sheet,...args){
   if(framePool.some(slot=>sheet===slot.canvas)){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,mask.width,mask.height)
    ctx.setTransform(g.getTransform());ctx.imageSmoothingEnabled=g.imageSmoothingEnabled
    ctx.drawImage(sheet,...args)
   }
   return original.call(g,sheet,...args)
  }
  try{draw(q)}finally{g.drawImage=original;g.restore()}
  ctx.setTransform(1,0,0,1,0,0)
  return ctx.getImageData(0,0,mask.width,mask.height).data
 }
 const roster=[heroClasses.frontliner,heroClasses.marksman,heroClasses.assassin,druidHero,...Object.values(druidHero.forms)]
 for(const cl of roster)for(let dir=0;dir<8;dir++)for(const [si,sc] of [1,1.6,2.56].entries()){
  b=unit(p.x+275,makeProfile(cl));b.y=p.y+75;units=[p,b];profiles=units.map(q=>q.profile);b.a=dir*Math.PI/4;b.animSeed=0
  if(si>=1)b.large=time+2
  if(si===2)b.profile.kills=13
  if(dir%4===1){b.moving=true;b.stride=.27;b.walkBlend=.8}
  if(dir%4===2){action(b,3,.9,b.a);b.t=.27}
  if(dir%4===3){action(b,7,.8,b.a);b.t=.195;b.dir=b.a}
  const k=[cl.id,dir,si].join('/')
  check(k+' scale',Math.abs(bodyScale(b)-sc)<.001)
  const data=actualPose(b),pix=(x,y)=>data[4*(y*440+x)+3]
  let solid=null,clear=null
  for(let y=2;y<half&&!solid;y++)for(let off=0;off<65&&!solid;off+=2)for(const x of [half-off,half+off])if(pix(x,y)>210&&pix(x,y+1)>210&&pix(x+1,y)>210&&pix(x-1,y)>210)solid={x:b.x+x+.5-half,y:b.y+y+.5-half}
  for(let y=half-Math.round(70*sc);y<half&&!clear;y+=2)for(let ox=0;ox<65*sc&&!clear;ox+=2){const x=half+ox;if(!pix(x,y)&&!pix(x+1,y)&&!pix(x-1,y)&&!pix(x,y+1))clear={x:b.x+x+.5-half,y:b.y+y+.5-half}}
  check(k+' on-art',solid&&pick(solid)===b)
  check(k+' transparent',clear&&pick(clear)===null)
 }
 aimScene();const high=units[1];high.x=b.x-5;high.y=b.y-19;units=[p,b,high]
 const overlap={x:b.x,y:b.y-41}
 check('draw order beats array order',pick(overlap)===b)
 high.y=b.y;check('equal Y follows stable draw order',pick(overlap)===high)
 high.y=b.y-19;b.hp=0;b.act=7;b.t=0;b.dur=1
 check('opaque dead body not a target or a through-click',pick(overlap)===null)
 aimScene();const pt={x:b.x,y:b.y-59};units=[p,b]
 b.disguise=true;check('disguise',!pick(pt));b.disguise=false
 tiles[cell(b)]=5;check('bush invisible',!pick(pt));tiles[cell(b)]=0
 shakeX=8;shakeY=-7;check('shaken camera',pick(pointerWorldPoint(b.x+8-camX,b.y-65-7-camY))===b)
 shakeX=shakeY=0;const normal=await actorHash()
 check('pick did not change rendered colors or tone',normal===visualHash&&spriteTone==='none')
 return {visualHash,afterPickHash:normal,checks:checks.length,pass:checks.filter(Boolean).length,fail}
}
