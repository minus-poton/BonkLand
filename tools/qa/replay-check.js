({seed,reduced,seconds})=>{
 cancelAnimationFrame(matchFrame)
 vfxReducedMotion=reduced
 setEffects(reduced?2:0)
 sfxSetMuted(reduced)
 resetGame(seed)
 const snapshots=[]
 const position=o=>[o.x,o.y]
 const actor=q=>[q.profile.heroClass.id,q.hp,q.stamina,q.x,q.y,q.a,q.act,q.t,q.inv,q.dead,q.held,q.heldNext,q.profile.level,q.profile.xp,q.profile.reserveXp,q.profile.kills,q.profile.deaths,q.profile.assists,q.profile.skills,q.profile.skillReady]
 for(let i=1;i<=seconds*30;i++){
  matchWall=i/30
  stepMatch(Math.min(1/30,360-time))
  if(!reduced||i%3===0)updateVfx(reduced?.1:1/30)
  if(i%150===0){
   if(units.length!==16||units.some(q=>![q.x,q.y,q.hp,q.stamina].every(Number.isFinite)))throw Error('Invalid simulation at '+time)
   snapshots.push([i,units.map(actor),items.map(o=>[o.kind,o.air,...position(o)]),loot.map(o=>[o.v,...position(o)]),wild.targets().map(o=>[o.id,o.hp,o.state,...position(o)]),arrows.map(position)])
  }
 }
 if(Math.abs(time-seconds)>1e-6)throw Error('Unexpected end '+time)
 return JSON.stringify(snapshots)
}
