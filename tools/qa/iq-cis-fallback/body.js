// Runtime probe appended after the exact existing ffa-bots.cjs engine bootstrap.
// Instrumentation only; no new RNG calls, no removal of legal objects or abilities.
newWorld()
profiles=[heroClasses.frontliner,...dealBotHeroes(benchBots)].map(makeProfile)
units=profiles.map((pf,i)=>{
 const q=unit(0,pf)
 if(benchSpawnInv){q.a=i===0?0:Math.PI;q.inv=1.2}
 return q
})
p=units[0];b=units[1];placeEntrants();wild.reset()
function form(q){
 const pf=q.profile
 if(pf.heroClass===pokerManHero)return 'poker-man:'+pokerSuit(q)
 if(pf.lockedBranch)return 'druid:'+pf.lockedBranch
 return pf.heroClass.id
}
function classification(hero){
 const map={frontliner:'frontliner',pirate:'frontliner',lancer:'frontliner',ninja:'frontliner',
  assassin:'assassin',swordsman:'assassin','poker-man':'assassin',
  marksman:'marksman',druid:'marksman',windwalker:'marksman',jackpot:'marksman'}
 if(!map[hero.id])throw Error('unclassified base hero '+hero.id)
 return map[hero.id]
}
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n}
const rowByProfile=new Map(),eventRows=[]
const stats=units.map((q,i)=>{
 const r={actor:i,isBot:q!==p,baseHero:q.profile.heroClass.id,baseClass:classification(q.profile.heroClass),
  initialForm:form(q),start:{x:q.x,y:q.y,a:q.a,inv:q.inv},forms:{},
  coreChoicesById:{},dash:{calls:0,success:0,escapeCalls:0,escapeSuccess:0,commitCalls:0,commitSuccess:0,spent:0},
  deathsWithStamina:0,deathEvents:0,attacks:{calls:0,success:0,rangedStarts:0,rangedWhileFlee:0},
  shootBack:{calls:0,success:0},cast:{calls:0,success:0},ownBombEscape:{calls:0,trueReturns:0},
  ordinaryItemSlotsConsumed:{},shieldLowered:0,
  jackpot:jackpot.active(q)?{rollStarted:{},ready:{},consumed:{},deathHeld:{},deathSpinning:{},
    botCastRewardCalls:{},botCastRewardSuccess:{},rewardCastCalls:{},rewardCastSuccess:{},bombGuardCalls:0,bombGuardAllowed:0,
    finishGuardAvailable:typeof botCanFinishFromShield==='function',finishGuardCalls:0,finishGuardAllowed:0}:null}
 rowByProfile.set(q.profile,r)
 return r
})
const R=q=>rowByProfile.get(q?.profile)
const formRow=q=>{
 const r=R(q),name=form(q)
 return r.forms[name]??={seconds:0,aliveSeconds:0,kills:0,deaths:0,assists:0}
}
const clockRound=x=>+x.toFixed(6)
const initial={seed,seconds:benchSeconds,spawnInv:benchSpawnInv?1.2:0,bots:benchBots,
 roster:stats.map(r=>({actor:r.actor,hero:r.baseHero,baseClass:r.baseClass,start:r.start})),
 terrain:Array.from(tiles),loot:loot.map(v=>({...v})),items:items.map(v=>({...v})),
 neutral:wild.targets().map(o=>({id:o.id,x:o.x,y:o.y,hp:Number.isFinite(o.hp)?o.hp:'Infinity',r:o.r,a:o.a}))}
// Preserve every production function return; observe calls rather than attempting alternative actions.
const originalDodge=botDodge
botDodge=(q,b,angle,escape=false,commit=false)=>{
 const r=R(q),before=q.stamina
 if(r){r.dash.calls++;if(escape)r.dash.escapeCalls++;if(commit)r.dash.commitCalls++}
 const ok=originalDodge(q,b,angle,escape,commit)
 if(ok&&r){r.dash.success++;if(escape)r.dash.escapeSuccess++;if(commit)r.dash.commitSuccess++;r.dash.spent+=Math.max(0,before-q.stamina)}
 return ok
}
const originalAttack=attack
attack=(q,...args)=>{
 const r=R(q);if(r)r.attacks.calls++
 const ok=originalAttack(q,...args)
 if(ok&&r){r.attacks.success++;if(q.basicMove?.projectileRange){r.attacks.rangedStarts++;if(botBrains.get(q)?.flee)r.attacks.rangedWhileFlee++}}
 return ok
}
const originalShootBack=botShootBack
botShootBack=(q,...args)=>{
 const r=R(q);if(r)r.shootBack.calls++
 const ok=originalShootBack(q,...args)
 if(ok&&r)r.shootBack.success++
 return ok
}
const originalOwnBombEscape=botOwnBombEscape
botOwnBombEscape=(q,...args)=>{
 const r=R(q);if(r)r.ownBombEscape.calls++
 const ok=originalOwnBombEscape(q,...args)
 if(ok&&r)r.ownBombEscape.trueReturns++
 return ok
}
const originalBotCast=botCast
botCast=(q,...args)=>{
 const r=R(q),reward=q.win777
 if(r?.jackpot&&reward)inc(r.jackpot.botCastRewardCalls,reward)
 const ok=originalBotCast(q,...args)
 if(ok&&r?.jackpot&&reward)inc(r.jackpot.botCastRewardSuccess,reward)
 return ok
}
const originalCast=castHeroSkill
castHeroSkill=(q,index,...args)=>{
 const r=R(q),reward=q.win777,spin=q.spin777
 if(r)r.cast.calls++
 if(index===1&&r?.jackpot&&reward)inc(r.jackpot.rewardCastCalls,reward)
 const ok=originalCast(q,index,...args)
 if(ok&&r){
  r.cast.success++
  if(index===1&&r.jackpot){
   if(reward){
    inc(r.jackpot.rewardCastSuccess,reward)
    if(!q.win777){inc(r.jackpot.consumed,reward);eventRows.push({type:'rewardConsumed',actor:r.actor,reward,t:clockRound(time),hp:q.hp,stamina:q.stamina,flee:!!botBrains.get(q)?.flee})}
   }else if(!spin&&q.spin777){
    inc(r.jackpot.rollStarted,q.spin777.id)
    eventRows.push({type:'rollStarted',actor:r.actor,reward:q.spin777.id,t:clockRound(time)})
   }
  }
 }
 return ok
}
const originalTick=jackpot.tick
jackpot.tick=(...args)=>{
 const waiting=units.filter(q=>R(q)?.jackpot&&q.spin777&&q.hp).map(q=>({q,reward:q.spin777.id}))
 const ret=originalTick(...args)
 for(const {q,reward} of waiting)if(q.win777===reward&&!q.spin777){
  const r=R(q);inc(r.jackpot.ready,reward)
  eventRows.push({type:'rewardReady',actor:r.actor,reward,t:clockRound(time)})
 }
 return ret
}
const originalBombGuard=botBombSafe
botBombSafe=(q,...args)=>{
 const r=R(q);if(r?.jackpot)r.jackpot.bombGuardCalls++
 const ok=originalBombGuard(q,...args)
 if(ok&&r?.jackpot)r.jackpot.bombGuardAllowed++
 return ok
}
if(typeof botCanFinishFromShield==='function'){
 const originalFinishGuard=botCanFinishFromShield
 botCanFinishFromShield=(q,...args)=>{
  const r=R(q);if(r?.jackpot)r.jackpot.finishGuardCalls++
  const ok=originalFinishGuard(q,...args)
  if(ok&&r?.jackpot)r.jackpot.finishGuardAllowed++
  return ok
 }
}
const originalLower=wild.lowerShield
wild.lowerShield=(q,...args)=>{
 const before=q.shield,r=R(q)
 const ret=originalLower(q,...args)
 if(r&&before>time&&q.shield<=time)r.shieldLowered++
 return ret
}
const originalUse=wild.use
wild.use=(q,...args)=>{
 const r=R(q),before=q.held,reserve=q.heldNext,boosted=args[1]
 const ret=originalUse(q,...args)
 if(r&&before&&!boosted&&(before!==q.held||reserve!==q.heldNext)){inc(r.ordinaryItemSlotsConsumed,before)}
 return ret
}
const originalChoose=chooseSkill
chooseSkill=(q,id,...args)=>{
 const ok=originalChoose(q,id,...args)
 if(ok&&R(q))inc(R(q).coreChoicesById,id)
 return ok
}
const originalEliminate=recordElimination
recordElimination=(victim,killer,...args)=>{
 const v=R(victim),k=R(killer),stamina=victim.stamina
 if(v){
  v.deathEvents++;formRow(victim).deaths++
  if(stamina>=1)v.deathsWithStamina++
  if(v.jackpot&&victim.win777)inc(v.jackpot.deathHeld,victim.win777)
  if(v.jackpot&&victim.spin777)inc(v.jackpot.deathSpinning,victim.spin777.id)
  eventRows.push({type:'death',actor:v.actor,form:form(victim),killer:k?.actor??null,stamina,t:clockRound(time),
   flee:!!botBrains.get(victim)?.flee,root:time<(victim.rootUntil||0),stun:time<(victim.stunUntil||0),paralyze:time<(victim.paralyzeUntil||0)})
 }
 if(k&&killer!==victim)formRow(killer).kills++
 return originalEliminate(victim,killer,...args)
}
const originalAssist=settleAssists
settleAssists=(killer,victim,...args)=>{
 const before=units.map(q=>q.profile.assists)
 const ret=originalAssist(killer,victim,...args)
 for(let i=0;i<units.length;i++){
  const q=units[i],delta=q.profile.assists-before[i]
  if(delta>0&&R(q))formRow(q).assists+=delta
 }
 return ret
}
const originalRevive=revive
revive=(q,...args)=>{
 const ret=originalRevive(q,...args)
 if(q.hp&&R(q))inc(R(q),'revivals')
 return ret
}
let ticks=0
for(let i=0;i<Math.round(benchSeconds*30);i++){
 const before=time
 stepMatch(1/30)
 const dt=Math.max(0,time-before)
 for(const q of units){
  const f=formRow(q);f.seconds+=dt;if(q.hp)f.aliveSeconds+=dt
 }
 if(i%30===0)for(const q of units)assert(Number.isFinite(q.x+q.y+q.hp+q.stamina)&&q.stamina>=0&&q.profile.skills.length<=5)
 ticks++
}
const complete=time>=360-1e-7
const final=stats.map(r=>{
 const q=units[r.actor],pf=q.profile
 for(const f of Object.values(r.forms)){f.seconds=clockRound(f.seconds);f.aliveSeconds=clockRound(f.aliveSeconds)}
 const check=k=>Object.values(r.forms).reduce((n,f)=>n+f[k],0)===pf[k]
 if(!check('kills')||!check('deaths')||!check('assists')||r.deathEvents!==pf.deaths)throw Error('event/profile mismatch actor '+r.actor)
 return {...r,finalHero:pf.heroClass.id,finalForm:form(q),level:pf.level,skills:pf.skills.slice(),kills:pf.kills,deaths:pf.deaths,assists:pf.assists,kda:kdaPoints(q),
  rank:rankPlace(q),win:complete?rankPlace(q)===1:null,damage:battleRecord(q).damage,healing:battleRecord(q).healing,hp:q.hp,stamina:q.stamina}
})
return {initial,complete,time:clockRound(time),ticks,actors:final,events:eventRows}
