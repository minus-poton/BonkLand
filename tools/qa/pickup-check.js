()=>{
 cancelAnimationFrame(matchFrame)
 sfxSetMuted(true)
 const getMask=collectorMask
 const baseline=wild.collector
 const results=[]
 try{
  for(const indexed of [false,true,true,false]){
   resetGame(2912)
   let checks=0,reachable=0,calls=0
   collectorMask=m=>{
    const mask=getMask(m)
    if(m.kind===undefined)return mask
    checks++
    if(mask)reachable++
    return indexed?mask:(2**units.length-1)>>>0
   }
   wild.collector=(m,radius,dt,eligible,mask,attract)=>{
    if(m.kind!==undefined)calls++
    return baseline(m,radius,dt,eligible,mask,attract)
   }
   for(let i=0;i<900;i++)stepMatch(1/60)
   const snapshot=JSON.stringify([
    units.map(q=>[q.x,q.y,q.hp,q.profile.xp,q.profile.kills,q.held,q.speedUntil]),
    items.map(m=>[m.x,m.y,m.kind,m.age,m.air]),loot.map(m=>[m.x,m.y,m.v])
   ])
   if(results.length&&results[0].snapshot!==snapshot)throw Error('Pickup divergence')
   results.push({indexed,checks,reachable,calls,snapshot})
  }
 }finally{
  collectorMask=getMask
  wild.collector=baseline
 }
 const samples=results.map(({snapshot,...sample})=>sample)
 if(samples[0].calls<=samples[1].calls||samples[1].reachable!==samples[1].calls)throw Error('Pickup filtering')
 resetGame(2912)
 tiles.fill(0)
 for(const q of units)q.hp=0
 const first=units[0],second=units[1]
 for(const q of [first,second])Object.assign(q,{x:640-29,y:640,hp:1,inv:0})
 indexCollectors()
 const m={x:640,y:640,kind:1}
 const choose=()=>wild.collector(m,()=>29,1/60,()=>true,getMask(m),true)
 if(choose()!==first)throw Error('Order at cell edge')
 first.hp=0
 if(choose()!==second)throw Error('Stale dead candidate')
 second.magnet=10
 second.x=640-189
 indexCollectors()
 if(!(getMask(m)&2))throw Error('Magnet reach')
 return samples
}
