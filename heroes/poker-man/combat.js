const pokerMeleeLongCache=new WeakMap()
const pokerSpadeCache=new WeakMap()
function pokerSuit(q){
 return q?.pokerSuit||'heart'
}
function pokerIsRanged(q){
 const s=pokerSuit(q)
 return s==='heart'||s==='diamond'
}
function pokerPickCurrent(q){
 const pk=q?.pokerPick
 if(!pk||time>=pk.until)return null
 const idx=Math.floor(Math.max(0,time-pk.start))%pk.pool.length
 return pk.pool[idx]
}
function pokerBasicKit(q){
 if(pokerIsRanged(q))return pokerRangedMoves
 const longStaff=has(q,'poker_long_staff')
 const spadeEmp=time<(q.pokerSpadeAttackUntil||0)
 const mult=(longStaff?1.25:1)*(spadeEmp?2:1)
 if(mult===1)return pokerMeleeMoves
 const cache=spadeEmp?pokerSpadeCache:pokerMeleeLongCache
 const key=longStaff?2:1
 if(!cache.has(pokerMeleeMoves))cache.set(pokerMeleeMoves,{})
 const bucket=cache.get(pokerMeleeMoves)
 if(!bucket[key])bucket[key]=pokerMeleeMoves.map(m=>({...m,range:m.range*mult,pokerLong:longStaff,pokerSpade:spadeEmp}))
 return bucket[key]
}
function pokerCanCleanseCast(q,index){
 return q.profile.heroClass===pokerManHero&&index===1&&pokerSuit(q)==='club'&&q.hp>0&&!pause&&(matchMode==='practice'||time<360)&&q.profile.skillReady[1]<=time
}
function pokerHeartMove(q){
 return {duration:.9,impact:0,damage:pokerRangedMoves[1].damage*2/3,basicDamageMult:0,projectileRange:220,speedMult:800/950,kick:0,pokerCard:'heart',pokerScaleBasic:true,cooldown:0}
}
function pokerDiamondMove(q){
 return {duration:.52,impact:.18,damage:pokerRangedMoves[2].damage,projectileRange:225,speedMult:800/950,hitboxHalfWidth:4.6,kick:0,pokerCard:'diamond',pokerScaleBasic:true,status:{type:'paralyze',duration:2},cooldown:0}
}
function pokerCastSkill(q,index,angle){
 const skill=q.profile.heroClass.skills[index]
 if(!skill||!q.hp||pause||(matchMode==='ffa'&&time>=360))return false
 if(skill.poker==='q'){
  if(q.pokerPick&&time<q.pokerPick.until){
   const chosen=pokerPickCurrent(q)||q.pokerPick.pool[0]
   q.pokerSuit=chosen
   q.pokerPick=null
   q.combo=0
   q.stamina=Math.min(maxStamina(q),q.stamina)
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,pokerSuitMeta[chosen].color)
   if(q===p){notify('Bốc Bài · Chọn '+pokerSuitMeta[chosen].symbol+' '+pokerSuitMeta[chosen].name);refreshActiveHud()}
   return true
  }
  if(time<q.stunUntil||time<q.paralyzeUntil||q.profile.skillReady[index]>time)return false
  const cur=pokerSuit(q)
  const pool=pokerSuits.filter(s=>s!==cur)
  q.pokerPick={start:time,until:time+9,pool,index}
  if(has(q,'poker_cunning'))q.pokerQSpeedUntil=time+1.5
  vfxBuff(q,'#f5cb42')
  if(q===p){notify('Bốc Bài · Bấm Q lần nữa để chốt chất');refreshActiveHud()}
  return true
 }
 if(skill.poker==='e'){
  const suit=pokerSuit(q)
  if(q.profile.skillReady[index]>time)return false
  if(suit==='club'){
   wild.reveal(q)
   q.stunUntil=0;q.rootUntil=0;q.paralyzeUntil=0
   q.venom=null;q.bleed=null;q.bearPull=null;q.comboPull=null
   if(q.act===6||q.act===7)action(q,1,0,q.a)
   q.pokerClubUntil=time+3
   q.pokerClubTick=time+1
   q.pokerClubTicksLeft=3
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,'#38e88c')
   if(q===p){notify('Bất Hoại Tép · Giải & miễn khống chế 3s, +30% HP & tốc chạy');refreshActiveHud()}
   return true
  }
  if(time<q.stunUntil||time<q.paralyzeUntil)return false
  if(suit==='spade'){
   wild.reveal(q)
   q.pokerSpadeUntil=time+1
   q.pokerSpadeAttackUntil=time+3.5
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,'#b66bff')
   if(q===p){notify('Bích Ám Sát · +100% tốc chạy 1s, đòn kế x2 tầm & áp sát');refreshActiveHud()}
   return true
  }
  const basicRecovery=q.act>=2&&q.act<=4&&q.hit&&!q.activeMove
  if(q.act!==1&&!basicRecovery)return false
  if(suit==='heart'){
   wild.reveal(q)
   action(q,4,.9,angle)
   q.activeMove={...skill,pokerHeart:true,projectileRange:220,duration:.9,impact:99}
   q.pokerHeartVolley={angle,shots:[0,.3,.6],next:0,start:time}
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(q===p){queue=0;refreshActiveHud()}
   return true
  }
  if(suit==='diamond'){
   wild.reveal(q)
   const dm=pokerDiamondMove(q)
   action(q,2,dm.duration,angle)
   q.activeMove=dm
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(q===p){queue=0;refreshActiveHud()}
   return true
  }
 }
 return false
}
function pokerSpadeGapClose(q,angle){
 const reach=pokerMeleeBaseRange*(has(q,'poker_long_staff')?1.25:1)*2*1.78*bodyScale(q)
 const enemies=units.filter(v=>v!==q&&v.hp&&visible(v,q)&&dist(q,v)<=reach&&clearPath(q,v))
 let best=null,bestScore=Infinity
 for(const v of enemies){
  const a=aim(q,v),diff=Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)))
  if(diff>1.15)continue
  const score=dist(q,v)+diff*80
  if(score<bestScore){bestScore=score;best=v}
 }
 if(!best)return angle
 const ox=q.x,oy=q.y,targetA=aim(q,best),gap=Math.max(0,dist(q,best)-46*bodyScale(q))
 if(gap>4){
  q.pokerBlinkFrom={x:ox,y:oy,at:time}
  shift(q,targetA,gap)
  bound(q)
  vfxDash(q)
 }
 return targetA
}
function pokerTick(q,enemies,dt){
 if(q.profile.heroClass!==pokerManHero)return
 if(q.pokerPick&&time>=q.pokerPick.until){
  const idx=q.pokerPick.index,sk=q.profile.heroClass.skills[idx]
  q.pokerPick=null
  if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1)
  if(q===p)refreshActiveHud()
 }
 if(q.pokerClubTicksLeft>0&&q.hp>0&&time>=q.pokerClubTick){
  const heal=Math.round(maxHp(q)*.10)
  applyRecovery(q,Math.min(maxHp(q),q.hp+heal))
  vfxHeal(q,heal,false)
  q.pokerClubTicksLeft--
  q.pokerClubTick+=1
 }
 if(q.pokerHeartVolley){
  const hv=q.pokerHeartVolley
  if(!q.hp||!q.activeMove?.pokerHeart){q.pokerHeartVolley=null;return}
  while(hv.next<hv.shots.length&&time-hv.start>=hv.shots[hv.next]){
   q.a=q===p?playerAim():hv.angle
   fireArrow(q,pokerHeartMove(q))
   hv.next++
  }
  if(hv.next>=hv.shots.length)q.pokerHeartVolley=null
 }
}
