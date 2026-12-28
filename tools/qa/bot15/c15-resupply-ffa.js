seed=>{
 cancelAnimationFrame(matchFrame)
 const oldRandom=Math.random;let state=seed;
 Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 try{
  resetGame();bot=true;keys={};previewRank=0;
  const roster=units.map(q=>q.profile.heroClass.id),holders=new Set(),twoHeld=new Set(),failures=[];
  let dualSeconds=0,filledSeconds=0,maxAlive=0,minAlive=16;
  for(let n=0;n<21600;n++){
   stepMatch(1/60);updateVfx(1/60);
   const alive=units.filter(q=>q.hp).length;maxAlive=Math.max(maxAlive,alive);minAlive=Math.min(minAlive,alive);
   for(let i=0;i<units.length;i++){
    const q=units[i],card=has(q,'resupply'),next=!!q.heldNext;
    if(card){holders.add(i);if(q.hp)dualSeconds+=1/60}
    if(next){twoHeld.add(i);filledSeconds+=1/60}
    if((next&&(!card||!q.held))||(!q.hp&&(q.held||q.heldNext))||(q.held&&!['shield','banana-peel','sword','morph-charm','giant-mushroom'].includes(q.held))||(next&&!['shield','banana-peel','sword','morph-charm','giant-mushroom'].includes(q.heldNext))||![q.x,q.y,q.hp,q.stamina].every(Number.isFinite)||q.hp&&!safe(q)){
     if(failures.length<20)failures.push({time,i,card,hp:q.hp,held:q.held,heldNext:q.heldNext})
    }
   }
  }
  if(time<360&&360-time<1e-6)stepMatch(360-time);
  return {seed,roster,holders:[...holders],twoHeld:[...twoHeld],dualSeconds,filledSeconds,gameTime:time,units:units.length,mode:matchMode,minAlive,maxAlive,failures};
 }finally{Math.random=oldRandom}
}
