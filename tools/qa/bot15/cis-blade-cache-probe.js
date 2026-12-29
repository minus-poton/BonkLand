()=>{
 const kinds=['blade_cut','blade_twin','blade_fang','dash','wave','impact']
 const counts={},recovery={},firstRead=HTMLCanvasElement.prototype.getContext
 for(const kind of kinds){
  const frames=kind==='dash'?1:24
  let clipped=0,most=0,displaced=0
  for(let i=0;i<frames;i++){
   const key=kind+i,t=(i+.25)/frames
   bladeFrames.delete(key)
   HTMLCanvasElement.prototype.getContext=function(...args){
    HTMLCanvasElement.prototype.getContext=firstRead
    this.width=this.height=256
    const ref=firstRead.apply(this,args),shift=ref.translate
    ref.translate=function(){delete ref.translate;shift.call(ref,128,128)}
    return ref
   }
   let ref
   try{ref=bladeFrame(kind,t)}finally{HTMLCanvasElement.prototype.getContext=firstRead}
   const expected=ref.getContext('2d').getImageData(0,0,256,256).data
   bladeFrames.delete(key)
   g.save();g.resetTransform();g.clearRect(0,0,256,256);g.translate(128,128)
   paintBlade(kind,t,128);g.restore()
   const actual=g.getImageData(0,0,256,256).data
   const w=bladeFrames.get(key).width,h=bladeFrames.get(key).height
   let missing=0,delta=0,total=0
   for(let j=3;j<actual.length;j+=4){
    const x=(j>>2)%256-128,y=(j>>10)-128
    if((x< -w/2||x>=w/2||y< -h/2||y>=h/2)&&expected[j]>8)missing++
    delta+=Math.abs(expected[j]-actual[j]);total+=expected[j]
   }
   if(delta>total*.015)displaced++
   if(missing)clipped++
   most=Math.max(most,missing)
  }
  counts[kind]={frames,clipped,most,displaced}
 }
 const digest=cv=>{
  const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data
  let hash=2166136261,ink=0
  for(const b of a)hash=Math.imul(hash^b,16777619)>>>0
  for(let i=3;i<a.length;i+=4)ink+=a[i]>0
  return [hash,ink]
 }
 for(const name of ['blade','wolf']){
  const get=()=>name==='wolf'?wolfFrames:bladeFrame('blade_twin',.42),cv=get(),before=digest(cv)
  cv.width=cv.width
  cv.dispatchEvent(new Event('contextrestored'))
  const after=digest(get());recovery[name]={inkBefore:before[1],inkAfter:after[1],identical:before[1]>0&&before[0]===after[0]}
 }
 const pillars=(()=>{
 const results=[]
 for(const dy of [80,91,120,160,219,240]){
  camX=camY=0;g.reset();resetVfx()
  spawnParticle({x:600,y:800+dy,shape:'pillar',size:36,life:.6,alpha:.85,color:'#ffef73'});const pt=vfxParticles[0]
  const ink=()=>{const a=g.getImageData(565,640,70,160).data;let n=0;for(let i=3;i<a.length;i+=4)n+=a[i]>0;return n}
  drawParticleItem(pt);const now=ink();g.reset();camY=dy;drawParticleItem(pt);const expected=ink()
  results.push({dy,now,expected})
 }
 return results
})()

 return {counts,recovery,pillars,ok:pillars.every(r=>r.now===r.expected)&&Object.values(counts).every(v=>!v.clipped&&!v.displaced)&&Object.values(recovery).every(v=>v.identical)}
}
