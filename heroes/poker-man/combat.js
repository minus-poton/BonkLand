const pokerMeleeLongCache=new WeakMap()
const pokerSpadeCache=new WeakMap()
const pokerDiamondRangedCache=new WeakMap()
const pokerDiamondMeleeCache=new WeakMap()
function pokerSpadeImmune(q,at=time){
 return Boolean(q&&q.profile.heroClass===pokerManHero&&(q.pokerSpadeCdPending>=0||at<(q.pokerSpadeAttackUntil||0)))
}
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
 const diaBuff=(q.pokerDiamondBuffShots||0)>0
 if(pokerIsRanged(q)&&!(time<q.pokerSpadeAttackUntil)){
  if(!diaBuff)return pokerRangedMoves
  if(!pokerDiamondRangedCache.has(pokerRangedMoves)){
   pokerDiamondRangedCache.set(pokerRangedMoves,pokerRangedMoves.map(m=>({...m,duration:m.duration/1.15,impact:m.impact/1.15,speedMult:m.speedMult*1.15})))
  }
  return pokerDiamondRangedCache.get(pokerRangedMoves)
 }
 const longStaff=has(q,'poker_long_staff')
 const spadeEmp=time<(q.pokerSpadeAttackUntil||0)
 const mult=longStaff?110/95:1
 if(mult===1&&!spadeEmp&&!diaBuff)return pokerMeleeMoves
 const cache=diaBuff?pokerDiamondMeleeCache:(spadeEmp?pokerSpadeCache:pokerMeleeLongCache)
 const key=(longStaff?2:1)+(spadeEmp?4:0)
 if(!cache.has(pokerMeleeMoves))cache.set(pokerMeleeMoves,{})
 const bucket=cache.get(pokerMeleeMoves)
 if(!bucket[key])bucket[key]=pokerMeleeMoves.map(m=>({...m,duration:diaBuff?m.duration/1.15:m.duration,impact:diaBuff?m.impact/1.15:m.impact,range:m.range*mult,pokerLong:longStaff,pokerSpade:spadeEmp}))
 return bucket[key]
}
function pokerCanCleanseCast(q,index){
 return q.profile.heroClass===pokerManHero&&index===1&&!pokerSpadeImmune(q)&&pokerSuit(q)==='club'&&q.hp>0&&!pause&&(matchMode==='practice'||time<360)&&q.profile.skillReady[1]<=time
}
function pokerHeartMove(q){
 return {duration:.75,impact:0,damage:pokerRangedMoves[0].damage*.85,basicDamageMult:0,projectileRange:225,speedMult:800/950,kick:0,pokerCard:'heart',pokerScaleBasic:true,cooldown:0}
}
function pokerDiamondMove(q){
 return {duration:.52,impact:.18,damage:pokerRangedMoves[2].damage,projectileRange:250,speedMult:850/950,hitboxHalfWidth:4.6,kick:0,pokerCard:'diamond',pokerScaleBasic:true,status:{type:'paralyze',duration:2},cooldown:0}
}
function pokerCastSkill(q,index,angle){
 const skill=q.profile.heroClass.skills[index]
 if(!skill||(index===1&&pokerSpadeImmune(q))||!q.hp||pause||(matchMode==='ffa'&&time>=360))return false
 if(skill.poker==='q'){
  if(q.pokerStealthUntil>time)q.pokerStealthUntil=0
  if(q.pokerPick&&time<q.pokerPick.until){
   const chosen=pokerPickCurrent(q)||q.pokerPick.pool[0]
   encounterSfx.play('choose',q)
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
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(simulationRandom()*(i+1))
   const tmp=pool[i];pool[i]=pool[j];pool[j]=tmp
  }
  encounterSfx.play('shuffle',q)
  q.pokerPick={start:time,until:time+9,pool,index}
  if(has(q,'poker_cunning')){
   q.pokerQSpeedUntil=time+1.5
   const heal=Math.round(maxHp(q)*.10)
   if(heal>0&&q.hp>0){applyRecovery(q,Math.min(maxHp(q),q.hp+heal));vfxHeal(q,heal,false)}
  }
  vfxBuff(q,'#f5cb42')
  if(q===p){notify('Bốc Bài · Bấm Q lần nữa để chốt chất');refreshActiveHud()}
  return true
 }
 if(skill.poker==='e'){
  const suit=pokerSuit(q)
  if(q.profile.skillReady[index]>time)return false
  if(suit==='club'){
   wild.reveal(q)
   q.stunUntil=0;q.rootUntil=0;q.paralyzeUntil=0;q.ninjaSlowUntil=0;q.windSlowUntil=0
   q.venom=null;q.bleed=null;q.bearPull=null;q.comboPull=null
   if(q.act===6||q.act===7)action(q,1,0,q.a)
   q.pokerClubUntil=time+3
   encounterSfx.play('club',q)
   pokerHiddenAudio.add(q)
   q.pokerStealthUntil=time+3
   q.pokerClubTick=time+1
   q.pokerClubTicksLeft=3
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,'#38e88c')
   if(q===p){notify('Tép Sinh Tồn · Giải khống chế, tàng hình 3s, +15% HP & +30% tốc chạy');refreshActiveHud()}
   return true
  }
  if(time<q.stunUntil||time<q.paralyzeUntil)return false
  if(q.pokerStealthUntil>time)q.pokerStealthUntil=0
  if(suit==='spade'){
   wild.reveal(q)
   encounterSfx.play('spade',q)
   q.pokerSpadeUntil=time+1
   q.pokerSpadeAttackUntil=time+3.5
   q.pokerSpadeCdPending=index
   q.pokerSpadeCdAt=0
   vfxBuff(q,'#b66bff')
   if(q===p){notify('Bích Ám Sát · Miễn khống chế, +100% tốc 1s, đòn kế nhảy áp sát +20% dame');refreshActiveHud()}
   return true
  }
  const basicRecovery=q.act>=2&&q.act<=4&&q.hit&&!q.activeMove
  if(q.act!==1&&!basicRecovery)return false
  if(suit==='heart'){
   wild.reveal(q)
   q.pokerHeartVolley={angle,aimInput:q===p?capturePlayerAimInput(angle):null,shots:[0,.25,.5],next:0,start:time,lastShotAt:-9}
   q.pokerHeartSpeedUntil=time+.75
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(q===p){queue=0;refreshActiveHud()}
   return true
  }
  if(suit==='diamond'){
   wild.reveal(q)
   const dm=pokerDiamondMove(q)
   action(q,2,dm.duration,angle)
   q.activeMove=dm
   q.pokerDiamondBuffShots=3
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(q===p){queue=0;refreshActiveHud()}
   return true
  }
 }
 return false
}
function pokerSpadeGapClose(q,angle){
 const reach=pokerMeleeBaseRange*(has(q,'poker_long_staff')?110/95:1)*2*1.78*bodyScale(q)
 const enemies=units.filter(v=>v!==q&&v.hp&&!crater.held(v)&&visible(v,q)&&dist(q,v)<=reach&&clearPath(q,v))
 let best=null,bestScore=Infinity
 for(const v of enemies){
  const a=aim(q,v),diff=Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)))
  const score=dist(q,v)+diff*75+(diff>1.5?140:0)
  if(score<bestScore){bestScore=score;best=v}
 }
 if(!best)return angle
 const targetA=aim(q,best)
 q.pokerBlinkFrom={x:q.x,y:q.y,at:time}
 q.pokerLeap={sx:q.x,sy:q.y,target:best,tx:best.x,ty:best.y,start:time,dur:.18}
 vfxDash(q)
 return targetA
}
function pokerStartSpadeCd(q){
 const idx=q.pokerSpadeCdPending
 if(idx<0)return
 const sk=q.profile.heroClass.skills[idx]
 q.pokerSpadeCdPending=-1
 q.pokerSpadeCdAt=0
 if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1)
 if(q===p)refreshActiveHud()
}
const pokerHiddenAudio=new WeakSet()
function pokerTick(q,enemies,dt){
 if(q.profile.heroClass!==pokerManHero)return
 if(pokerHiddenAudio.has(q)&&!(q.pokerStealthUntil>time)){
  pokerHiddenAudio.delete(q)
  if(q.hp)encounterSfx.play('appear',q)
 }
 if(q.pokerSpadeCdPending>=0){
  if(q.pokerSpadeCdAt>0){
   if(time>=q.pokerSpadeCdAt||q.act===1||!q.hp)pokerStartSpadeCd(q)
  }else if(time>=(q.pokerSpadeAttackUntil||0)||!q.hp){
   pokerStartSpadeCd(q)
  }
 }
 if(q.pokerLeap){
  const lp=q.pokerLeap
  if(!q.hp||crater.held(lp.target)){q.pokerLeap=null}else{
   if(lp.target&&lp.target.hp>0){lp.tx=lp.target.x;lp.ty=lp.target.y}
   const u=clamp((time-lp.start)/lp.dur,0,1)
   const e=1-(1-u)*(1-u)
   const dx=lp.tx-lp.sx,dy=lp.ty-lp.sy,d=Math.hypot(dx,dy)
   const stop=44*bodyScale(q),travel=Math.max(0,d-stop)
   const ux=d>.001?dx/d:Math.cos(q.a),uy=d>.001?dy/d:Math.sin(q.a)
   const next={x:lp.sx+ux*travel*e,y:lp.sy+uy*travel*e}
   if(safe(next)&&clearPath(q,next)){
    const x=q.x,y=q.y
    q.x=next.x
    q.y=next.y
    wild.stopAtKing(q,x,y,false,false)
    if(q.x!==next.x||q.y!==next.y)q.pokerLeap=null
   }else q.pokerLeap=null
   if(d>.001)q.a=Math.atan2(lp.ty-q.y,lp.tx-q.x)
   bound(q)
   if(u>=1)q.pokerLeap=null
  }
 }
 if(q.pokerPick&&time>=q.pokerPick.until){
  const idx=q.pokerPick.index,sk=q.profile.heroClass.skills[idx]
  q.pokerPick=null
  if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1)
  if(q===p)refreshActiveHud()
 }
 if(q.pokerClubTicksLeft>0&&q.hp>0&&time>=q.pokerClubTick){
  const heal=Math.round(maxHp(q)*.05)
  applyRecovery(q,Math.min(maxHp(q),q.hp+heal))
  vfxHeal(q,heal,false)
  q.pokerClubTicksLeft--
  q.pokerClubTick+=1
 }
 if(q.pokerHeartVolley){
  const hv=q.pokerHeartVolley
  if(!q.hp){q.pokerHeartVolley=null;return}
  while(hv.next<hv.shots.length&&time-hv.start>=hv.shots[hv.next]){
   const shotA=q===p?playerAimInputAngle(hv.aimInput):hv.angle
   if(q===p)hv.aimInput=capturePlayerAimInput(shotA)
   const savedA=q.a
   q.a=shotA
   wild.reveal(q)
   fireArrow(q,pokerHeartMove(q))
   if(q.act===5)q.a=savedA
   hv.lastShotAt=time
   hv.shotAngle=shotA
   hv.next++
  }
  if(hv.next>=hv.shots.length&&time-(hv.lastShotAt||0)>=.26)q.pokerHeartVolley=null
 }
}
