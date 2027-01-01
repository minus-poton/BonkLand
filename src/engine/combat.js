const battleRecords=new WeakMap()
function battleRecord(q){
 let record=battleRecords.get(q.profile)
 if(!record){
  record={damage:0,healing:0,streak:0,best:0,multi:0,last:-Infinity,hits:[]}
  battleRecords.set(q.profile,record)
 }
 return record
}
function applyRecovery(q,next){
 const amount=next-q.hp
 if(amount>0)battleRecord(q).healing+=amount
 q.hp=next
}
function damageSource(m,act,volley){
 if(m.tick)return m.dotKind==='bleed'?'Chảy máu':'Trúng độc'
 if(m.isItem)return m.exact?'Kiếm ném':'Bom'
 if(m.spinToken||act===8&&m.sweep)return 'Công lý rừng xanh'
 if(m.wolfRush)return 'Lao Cắn'
 if(volley)return 'Song cuồng tiễn'
 return m.name||({leaf:'Lá bay',poison_flask:'Bình độc'})[m.projectileKind]||('Đánh thường '+(act>=2&&act<=4?act-1:''))
}
function markDuel(a,b){
 if(a?.profile&&b?.profile&&a!==b)a.duelAt=b.duelAt=time
}
function recordDamage(o,q,amount,source){
 if(amount<=0)return
 markDuel(q,o)
 if(q&&q!==o&&(q===p||o===p))battleRecord(p).combatAt=time
 if(q&&q!==o)battleRecord(q).damage+=amount
 if(o!==p)return
 const hits=battleRecord(o).hits
 while(hits.length&&hits[0].at<time-8)hits.shift()
 hits.push({at:time,from:q?fighterName(q):'Địa hình',source,amount})
}
function recordElimination(o,killer){
 const victim=battleRecord(o),shutdown=victim.streak>=3
 victim.streak=victim.multi=0
 if(o===p){
  const hits=victim.hits.splice(0),groups=new Map()
  let total=0
  for(const h of hits.reverse()){
   const label=h.from+'  ·  '+h.source
   groups.set(label,(groups.get(label)||0)+h.amount)
   total+=h.amount
  }
  victim.recap={at:time,total,killer:killer?fighterName(killer):hits[0]?.source||'Môi trường',rows:[...groups]}
 }
 if(!killer||killer===o)return
 const r=battleRecord(killer)
 r.multi=time-r.last<=10?r.multi+1:1
 r.last=time
 r.best=Math.max(r.best,++r.streak)
 if(killer!==p)return
 const title=r.multi>=4?r.multi+' MẠNG NHANH':r.multi===3?'TRIPLE KILL':r.multi===2?'DOUBLE KILL':shutdown?'SHUTDOWN':r.streak>=5?'RAMPAGE':r.streak>=3?'ĐANG THỐNG TRỊ':'HẠ GỤC'
 r.banner={shutdown,multi:r.multi,streak:r.streak,at:time,title,detail:[fighterName(o),shutdown&&title!=='SHUTDOWN'?'Shutdown':'',r.streak>=2?'Chuỗi '+r.streak:''].filter(Boolean).join('   •   ')}
}
function pointedEnemy(point){
 let best=null,score=Infinity
 for(const enemy of units){
  if(enemy===p||!enemy.hp||crater.held(enemy)||!visible(enemy,p))continue
  const scale=bodyScale(enemy),dx=(point.x-enemy.x)/scale,dy=(point.y-enemy.y)/scale
  if(Math.abs(dx)>29||dy>3||dy<-77)continue
  const d=dx*dx+(dy+36)**2
  if(d<score){best=enemy;score=d}
 }
 return best
}
function bowPointedEnemy(point){
 const drawPoint=point
 const near=units.filter(q=>{
  if(crater.held(q)||q!==p&&!visible(q,p))return false
  const s=bodyScale(q),x=(drawPoint.x-q.x)/s,y=(drawPoint.y-q.y)/s
  return Math.abs(x)<=140&&y>=-230&&y<=65
 }).sort((a,b)=>a.y-b.y)
 for(let i=near.length-1;i>=0;i--){
  const q=near[i]
  if(draw(q,drawPoint))return q!==p&&q.hp?q:null
 }
 return null
}
function bowAimAngle(q,point){
 let a=aim(q,point)
 for(let k=0;k<3;k++){
  const h=(30-10*Math.sin(a))*bodyScale(q)
  a=Math.atan2(point.y-(q.y-h),point.x-q.x)
 }
 return a
}
function playerAim(fromBar=false,pickBow=true){
 if(touchActive)return touchAimAngle??p.a;
 const point=pointerWorldPoint()
 if(pickBow&&p.profile.heroClass===heroClasses.marksman){
  const target=bowPointedEnemy(point)
  return target?aim(p,target):bowAimAngle(p,point)
 }
 if(p.profile.heroClass!==druidHero&&!p.profile.activeForm)return aim(p,point)
 const target=pointedEnemy(point)
 if(target)return aim(p,target)
 if(fromBar&&p.aimUntil>time)return p.lastAim
 return aim(p,point)
}
function playerTargetAim(fromBar=false){
 if(touchActive)return touchAimAngle??p.a;
 const point=pointerWorldPoint()
 const target=bowPointedEnemy(point)
 if(target)return aim(p,target)
 if(p.profile.heroClass===heroClasses.marksman)return bowAimAngle(p,point)
 if(fromBar&&(p.profile.heroClass===druidHero||p.profile.activeForm)&&p.aimUntil>time)return p.lastAim
 return aim(p,point)
}
const playerActionAimInputs=new WeakMap()
function capturePlayerAimInput(angle){
 return touchActive?null:{x:mouse.x,y:mouse.y,angle}
}
function playerAimInputAngle(input){
 return input&&!touchActive&&mouse.x===input.x&&mouse.y===input.y?input.angle:playerTargetAim()
}
function rememberPlayerActionAim(q,angle){
 if(q===p&&!touchActive)playerActionAimInputs.set(q.contacts,capturePlayerAimInput(angle))
}
function queueBasicAim(q,input){
 if(queue===0)q.basicAimQueue=[]
 if(queue<2){(q.basicAimQueue??=[]).push(input);queue++}
}
function bufferBasicDash(q,angle){
 if(q.basicDashPending||!q.hp||!q.basicMove||q.activeMove||q.act<2||q.act>4||q.hit||q.stamina<1||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil||!Number.isFinite(angle))return false
 q.basicDashPending={token:q.contacts,life:q.profile.deaths,angle};return true
}
function releasedBasicDash(q){
 const d=q?.basicDashPending;if(!d)return null
 if(!q.hp||q.contacts!==d.token||q.profile.deaths!==d.life||q.activeMove||q.act<2||q.act>4||q.stamina<1||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil){q.basicDashPending=null;return null}
 if(!q.hit)return null
 if(d.releaseAt==null){d.releaseAt=time+1/60;return null}
 if(time+CONTACT_EPS<d.releaseAt)return null
 q.basicDashPending=null;return d.angle
}
function action(q,id,d,a,continuingDash=false){globalThis.chiefCombo?.stop(q);if(id!==1)wild.reveal(q);if(!q.hp)q.wolfHuntUntil=0;Object.assign(q,{act:id,t:0,dur:d,a,hit:false,contacts:new Set(),dashDistance:0,dashAttack:false,basicDashPending:null,dashCarry:0,dashHeading:0,activeMove:null,basicMove:null,basicLeapBlocked:false,wallPull:null,wolfRushExtra:false,landedFx:false,spinSparkAt:0,stompDashT:0,stompDashDur:0,stompDashA:0});if(id!==1)q.walkBlend=0;else q.ambushArmed=false;if(id===5&&!continuingDash)vfxDash(q)}
function armAmbush(q){if(time<q.ambushUntil){q.ambushArmed=true;q.ambushUntil=0;q.ambushCd=time+4}else q.ambushArmed=false}
function attack(q,a){if(crater.held(q)||q.shield>time||time<q.stunUntil)return false;if(q===p&&time+1e-7<q.basicWalkReadyAt){basicTapPending=true;q.basicPendingAim=capturePlayerAimInput(a);return false}if(q.pokerStealthUntil>time)q.pokerStealthUntil=0;if(time>q.until)q.combo=0;const spadeEmp=q.profile.heroClass===pokerManHero&&time<(q.pokerSpadeAttackUntil||0);let i=spadeEmp?2:q.combo;if(spadeEmp){a=pokerSpadeGapClose(q,a)}let m=basicKit(q)[i],spin=i===2&&q===p&&previewRank;if(q.pokerDiamondBuffShots>0)q.pokerDiamondBuffShots--;if(spadeEmp){q.pokerSpadeAttackUntil=0;if(q.pokerSpadeCdPending>=0)q.pokerSpadeCdAt=time+(spin?spinMove.duration:m.duration)}action(q,spin?8:i+2,spin?spinMove.duration:m.duration,a);rememberPlayerActionAim(q,a);globalThis.chiefCombo?.play(q,spin?4:i);if(!spin)q.basicMove=m.pokerCard==='basic'?{...m,castSuit:pokerSuit(q)}:m;armAmbush(q);if(pirateArt.active(q))pirateArt.swing(q,i);if(q.profile.heroClass===swordHero)swordArt.sound(q,"slash-"+(i+1));if(q.profile.heroClass===lancerHero)lancerArt.sound(q,'atk'+(i+1));q.combo=(i+1)%3;q.until=time+q.dur+1.1;return true}
function wolfDashRange(q,skill){
 return skill.dashRange&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_ambush')&&tiles[cell(q)]===5&&valid(Math.floor(q.x/T),Math.floor(q.y/T))?350:skill.dashRange
}
function wolfHuntCharge(q,index=1){
 return index===1&&q.hp>0&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')&&q.wolfHuntUntil>time
}
function canSpendPirateBomb(q,index){
 return index===1&&q.profile.heroClass===pirateHero&&q.held==='bomb'&&q.profile.skillReady[1]>time
}
function skillAvailable(q,index){
 if(jackpot.active(q))return index===1&&jackpot.readyE(q)
 if(index===1&&pokerSpadeImmune(q))return false
 if(canSpendPirateBomb(q,index))return true
 if(index===1&&swordTarget(q))return true
 return q.profile.skillReady[index]<=time
}
function requestSkill(q,index,angle,fromBar=false){
 if(crater.held(q)||q.shield>time)return
 const skill=q.profile.heroClass.skills[index]
 const cleanse=pokerCanCleanseCast(q,index)
 const picking=skill?.poker==='q'&&q.pokerPick&&time<q.pokerPick.until
 if(q===p&&skill&&!skill.passiveSlot&&!cleanse&&!picking&&q.profile.skillReady[index]>time&&time>=q.stunUntil&&time>=q.paralyzeUntil&&!skillAvailable(q,index))globalThis.bonkGuide?.hint('Kỹ năng đang hồi')
 if(!skill||skill.passiveSlot||!q.hp||pause||(matchMode==='ffa'&&time>=360)||(!cleanse&&!picking&&(time<q.stunUntil||time<q.paralyzeUntil||!skillAvailable(q,index))))return
 if(castHeroSkill(q,index,angle)){q.pendingSkill=null;q.basicDashPending=null;return}
 if(((q.act>=2&&q.act<=5)||(q.act===8&&q.t>=q.dur-.35))&&!((skill.dashRange||skill.lance==='e')&&time<q.rootUntil)&&!(skill.buffShots&&q.tripleShots>0)){
  q.basicDashPending=null;
  q.pendingSkill={index,angle,expiresAt:time+Math.max(.55,q.dur-q.t+.25),useLiveAim:q===p&&!fromBar,aimInput:q===p?capturePlayerAimInput(angle):null}
  if(q===p){queue=0;basicTapPending=false;q.dashAttack=false;refreshActiveHud()}
 }
}
function castHeroSkill(q,index,angle){
 if(crater.held(q)||q.shield>time)return false
 const skill=q.profile.heroClass.skills[index];
 if(skill?.poker)return pokerCastSkill(q,index,angle)
 if(!skill||skill.passiveSlot||time<q.stunUntil||time<q.paralyzeUntil||((skill.dashRange||skill.lance==='e')&&time<q.rootUntil)||!q.hp||pause||(matchMode==="ffa"&&time>=360)||!skillAvailable(q,index))return false;
 if(jackpot.active(q))return jackpot.cast(q,angle)
 if(skill.healPct||skill.missingHealPct||skill.staminaGain){
  wild.reveal(q);const missing=Math.max(0,maxHp(q)-q.hp);
  const missPct=(skill.missingHealPct||0)+(skill.missingHealPct&&has(q,'slasher_blood_frenzy')?.05:0);
  const heal=missPct?Math.round(missing*missPct):Math.round(maxHp(q)*(skill.healPct||0));
  applyRecovery(q,Math.min(maxHp(q),q.hp+heal));
  q.stamina=Math.min(maxStamina(q),q.stamina+(skill.staminaGain||0));
  if(skill.speedBoost&&skill.speedBoostDur){q.rushUntil=time+skill.speedBoostDur;q.rushMult=skill.speedBoost;}
  if(skill.missingHealPct){
   q.surgeAuraUntil=time+(has(q,'slasher_blood_frenzy')?3:2.4);
   if(has(q,'slasher_blood_frenzy'))q.frenzyUntil=time+3;
  }
  q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1);
  vfxHeal(q,heal,Boolean(skill.speedBoost));
  runHeroHooks('onCast',q,{skill,index,angle});
  if(q===p){const extra=skill.speedBoost?' & +'+Math.round((skill.speedBoost-1)*100)+'% tốc chạy':'';notify(skill.name+' · +'+heal+' HP & +1 thể lực'+extra);refreshActiveHud();}
  return true;
 }
 if(skill.buffShots){
  if(q.tripleShots>0)return false;
  wild.reveal(q);const shots=skill.buffShots;
  const arrowsPerShot=has(q,'penetrator_storm_volley')?3:2;
  q.tripleShots=shots;
  q.tripleShotsUntil=skill.buffDuration?time+skill.buffDuration:0;
  q.tripleShotSkillIndex=index;
  q.tripleShotParallel=skill.parallelOffset||7;
  q.tripleShotSpeedMult=skill.speedMult||1.25;
  vfxBuff(q,q.profile.heroClass.color);
  runHeroHooks('onCast',q,{skill,index,angle});
  if(q===p){notify(skill.name+' · '+shots+' đòn bắn '+arrowsPerShot+' mũi tên song song'+(skill.buffDuration?' ('+skill.buffDuration+'s)':''));refreshActiveHud();}
  return true;
 }
 const basicRecovery=q.act>=2&&q.act<=4&&q.hit&&!q.activeMove;
 if(q.act!==1&&!basicRecovery)return false;
 const marked=skill.blade==="throw"?swordTarget(q):null
 if((marked||skill.blade==="q")&&time<q.rootUntil)return false
 const wolfRush=skill.dashRange&&q.profile.activeForm==='wolf';
 if(q===p&&skill.lance==='e'){const [x,y]=vector();angle=x||y?Math.atan2(y,x):(q.lastMoveHeading??q.a);q.lastMoveHeading=angle}
 action(q,skill.dashRange?5:skill.act,skill.duration,angle);
 rememberPlayerActionAim(q,angle);
 armAmbush(q);
 const dashRange=wolfDashRange(q,skill)
 q.activeMove=dashRange&&dashRange!==skill.dashRange?{...skill,dashRange}:skill;
 if(skill.quakeSkill||skill.act===8)globalThis.chiefCombo?.play(q,skill.quakeSkill?3:4)
 if(skill.blade)swordBegin(q,skill,marked)
 if(skill.ninja){q.ninjaCue=null;q.ninjaDashed=false}
 if(skill.ninja==='Q')q.ninjaMark={start:time,x:q.x,y:q.y,angle:q.a,token:q.contacts}
 if(skill.lance)lancerBegin(q,skill);
 if(wolfRush)q.wolfHuntUntil=0

 if(skill.electricArrow)sfxElectricArrow(q.x,q.y,'draw',q===p);
 if(skill.dashRange&&q.profile.heroClass.id==='wolf'){sfxWolfRush(q);wolfRushStart(q)}
 if(skill.crimsonSlash)sfxCrimsonDash(q);
 if(canSpendPirateBomb(q,index))wild.takeHeld(q)
 else if(!marked)q.profile.skillReady[index]=time+effectiveSkillCooldown(q,skill);
 if(skill.invulnerability)q.inv=Math.max(q.inv,skill.invulnerability);
 runHeroHooks('onCast',q,{skill,index,angle});
 if(q===p){
  queue=0;basicTapPending=false;
  refreshActiveHud();
 }
 return true;
}
function finishDodgeAmbush(q){if(q.act===5&&!q.activeMove?.dashRange&&has(q,'ambush')&&time>=q.ambushCd)q.ambushUntil=time+1.5}
function attackFromDodge(q,input=q.dashAttack?q.dashPendingAim:null){
 const heading=q.a
 finishDodgeAmbush(q)
 if(!attack(q,playerAimInputAngle(input)))return
 if(q.act>=2&&q.act<=4){q.dashHeading=heading;q.dashCarry=.10}
}
function onKillRewards(q,victim,gap,top,huntEarned=false){
 if(!q.hp)return
 wild.reward(q,gap,top)
 if(has(q,'bloodlust')){
  applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*.08)))
  q.stamina=Math.min(maxStamina(q),q.stamina+1)
 }
 if(huntEarned&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')){
  q.wolfHuntUntil=time+3
  q.profile.skillReady[1]=time
  if(q===p){notify('Săn Đuổi · Hồi ngay Lao Cắn');refreshActiveHud()}
 }
 if(has(q,'phantom_reset')&&q.profile.skillReady.length>0){
  q.profile.skillReady[0]=0
  if(q===p)refreshActiveHud()
 }
 runHeroHooks('onKill',q,{victim})
}
function settleAssists(killer,victim,impactAt=time){
 for(const [helper,at] of victim.assistHits){
  if(helper!==killer.profile&&helper!==victim.profile&&at<=impactAt+CONTACT_EPS&&impactAt-at<=ASSIST_WINDOW+1e-9){
   helper.assists++;
   const ally=units.find(u=>u.profile===helper&&u.hp>0);
   if(ally)wild.heal(ally,.05)
   if(ally&&has(ally,'bloodlust'))applyRecovery(ally,Math.min(maxHp(ally),ally.hp+Math.round(maxHp(ally)*.03)));
  }
 }
 victim.assistHits.clear()
}
function triggerPlunder(q,o){
 if(q!==o&&time>=(q.profile.plunderReady||0)&&wild.dropHeld(o)){
  q.profile.plunderReady=time+10
  coreBurst('bag',o,o.x,o.y-26,aim(q,o))
  return true
 }
 return false
}
const shieldBreakActions=new WeakMap(),shieldBreakTimes=new WeakMap(),shieldContactEffects=new WeakMap(),staminaBreakActions=new WeakSet()
const thirdBasic=(q,m,id)=>{
 if(id!==4)return false
 if(m.wind==='A3'||m.pokerCard==='basic'||m.pokerStaff===3)return true
 const kit=baseBasicKit(q)
 return m===kit[2]||m===comboKitCache.get(kit)?.[2]
}
function blockStrike(q,o,m,sourceAct,angle,token=q.contacts,melee=false,contact=null){
 if(shieldBreakActions.get(token)===o)return true
 const broken=shieldBreakTimes.get(o),ward=contact&&broken&&contact.shield===broken.deadline&&Math.abs(time-broken.at)<=CONTACT_EPS?contact:o
 const key=m.spinToken===token&&Number.isInteger(m.spinLap)?'spin:'+m.spinLap:null
 let contacts=key?shieldContactEffects.get(token):null,targets=contacts?.get(key)
 const repeat=!!targets?.has(o)
 if(!wild.block(o,angle,melee?q:null,ward,repeat,q))return false
 if(m.blade==='q'&&melee){
  m.qShieldStopped=true
  token.add(o)
  if(q.contacts===token&&q.activeMove===m)q.hit=true
 }
 if(key&&!repeat){
  if(!contacts){contacts=new Map();shieldContactEffects.set(token,contacts)}
  if(!targets){targets=new WeakSet();contacts.set(key,targets)}
  targets.add(o)
 }
 if(ward===o&&q!==o&&o.hp&&thirdBasic(q,m,sourceAct)&&has(q,'shield_break')&&!shieldBreakActions.has(token)&&time>=(q.profile.shieldBreakReady||0)){
  shieldBreakTimes.set(o,{at:time,deadline:o.shield})
  wild.lowerShield(o)
  shieldBreakActions.set(token,o)
  q.profile.shieldBreakReady=time+8
  coreBurst('guard',o,o.x+Math.cos(angle)*38,o.y-28+Math.sin(angle)*38)
  if(o===p||visible(o,p))spawnFloat(o.x,o.y-144*bodyScale(o),'Phá Khiên','#ffe3a0',19,78,.8)
 }
 return true
}
function triggerStaminaBreak(q,o,token){
 if(q===o||!o.hp||o.stamina<=0||staminaBreakActions.has(token)||time<(q.profile.staminaBreakReady||0))return
 o.stamina=Math.max(0,o.stamina-1)
 staminaBreakActions.add(token)
 q.profile.staminaBreakReady=time+6
 coreBurst('energy',o)
 if(o===p||visible(o,p))spawnFloat(o.x,o.y-144*bodyScale(o),'Phá Thể Lực','#ffc36b',19,78,.8)
}
function triggerBattleMomentum(q,o,dealt,m){
 if(!q?.hp||!q.profile||!o?.profile||!o.hp||q===o||!(dealt>0)||m.tick||m.isItem||!has(q,'battle_momentum')||time<(q.profile.battleMomentumReady||0))return false
 const max=maxStamina(q)
 if(max-q.stamina<.75-1e-9)return false
 q.stamina=Math.min(max,q.stamina+.75)
 q.profile.battleMomentumReady=time+5
 return true
}
function wolfDrain(q,dealt,bleed=false){
 if(!q?.hp||q.profile.activeForm!=='wolf'||!(dealt>0)||!Number.isFinite(dealt))return 0
 const skill=q.profile.heroClass.skills[0],before=q.hp,amount=Math.min(Math.max(0,maxHp(q)-before),dealt*(bleed?skill.bleedLifestealPct:skill.lifestealPct))
 if(amount<=0)return 0
 applyRecovery(q,before+amount)
 if(q===p){
  const prev=q.wolfDrainFeedback,active=prev&&time>=prev.start&&time<prev.until
  q.wolfDrainFeedback={amount:(active?prev.amount:0)+amount,start:active?prev.start:time,until:active?prev.until:time+1.2}
 }
 return amount
}
function wolfHitDrain(q,o,dealt,direct,bleed){
 if(q===o||!q.hp||q.profile.activeForm!=='wolf'||!(dealt>0))return
 const gained=wolfDrain(q,dealt,bleed)
 if(direct)vfxLifesteal(o,q,gained>0)
}
function directAttackKind(m){
 if(m.isItem||m.tick||m.exact)return null
 if(m.spinToken||m.wolfRush||m.sweep===spinMove.sweep||m.pokerCard==='heart'||m.pokerCard==='diamond'||m.cooldown>0)return 'skill'
 return 'basic'
}
function offensiveSpecialization(q,m){
 const kind=directAttackKind(m)
 return !kind?1:has(q,'keen')?1.12:kind==='basic'&&has(q,'basic_focus')?1.22:kind==='skill'&&has(q,'spellcraft')?1.18:1
}
function hit(q,o,m,launch=false,damageOnly=false,tradeRewards=null,sourceAct=q.act,projectileAngle=null,ambushHit=null,arrowVolley=0,contact=null,actionToken=q.contacts,impactAt=time){
 if(crater.held(o)||crater.held(q))return false
 const sameVolley=arrowVolley&&o.volleyInv===arrowVolley;
 if(!o.hp||(!contact&&((o.inv&&!sameVolley&&!m.tick)||(projectileAngle===null&&!m.isItem&&!m.tick&&!(m.quakeSkill?quakeTerrainPath(q,o):clearPath(q,o))))))return false
 const a=contact?.angle??projectileAngle??aim(q,o),old=o.hp;
 if(!m.tick&&!m.isItem&&projectileAngle===null&&blockStrike(q,o,m,sourceAct,contact?a+Math.PI:aim(o,q),actionToken,true,contact))return false
 if(!m.tick&&projectileAngle!==null&&blockStrike(q,o,m,sourceAct,projectileAngle+Math.PI,actionToken,false,contact))return false
 if((m.damage>0||m.basicDamageMult>0)&&jackpot.absorb(o))return false
 const baseAmount=m.basicDamageMult?basicKit(q)[0].damage*m.basicDamageMult:m.damage;
 const execThresh=has(q,'slasher_reaper_edge')?.50:.35;
 const execBonus=m.executeBonus?(has(q,'slasher_reaper_edge')?m.executeBonus+10:m.executeBonus):0;
 const executing=execBonus>0&&old<=maxHp(o)*execThresh;
 const bonus=(executing?execBonus:0)+(thirdBasic(q,m,sourceAct)&&has(q,'lance_point')?5:0);
 const isAmbush=m.isItem||m.tick?false:(ambushHit??q.ambushArmed);
 const baseDmgMult=m.isItem||m.tick?1:((!m.cooldown||m.basicDamageMult||m.pokerScaleBasic||m.scaleBasic)?levelDmgMult(q):1);
 const atkMult=baseDmgMult*(m.isItem||m.tick?1:offensiveSpecialization(q,m)*(q.large>impactAt?1.15:1))*(m.quakeSkill&&has(q,'jungle_quake_wide')?1.25:1)*(isAmbush?1.25:1)*(sameVolley?.5:1)*(m.pokerSpade?1.2:1)*(q.profile.heroClass===pokerManHero&&Boolean(m.pokerCard)&&!m.isItem&&!m.tick&&has(q,'poker_card_god')?1.1:1);
 const defMult=(has(o,'druid_bear_hide')&&old<.4*maxHp(o)?.85:1)*(has(o,'guard')?.85:1)*((contact?.act??o.act)===8&&has(o,'cyclone_armor')?.75:1)*(o.activeMove?.lance==='q'?.7:1)*(!m.isItem&&!m.tick&&q!==o?armorSpecializationMult(o,projectileAngle!==null):1);
 const damage=m.exact?Math.round(baseAmount):m.tick?Math.round(baseAmount):Math.round((baseAmount+bonus)*atkMult*defMult);
 o.hp=Math.max(0,o.hp-damage)
 if(old>o.hp)recordDamage(o,q,old-o.hp,o===p?damageSource(m,sourceAct,arrowVolley):null)
 const huntEarned=!o.hp&&old>0&&!m.tick&&!m.isItem&&sourceAct===4&&projectileAngle===null&&m.wolfHuntToken&&!m.wolfHuntToken.has('hunt')&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')
 if(huntEarned)m.wolfHuntToken.add('hunt')
 const gap=o.profile.level-q.profile.level,top=!o.hp&&leads(q)
 if(o.hp<old){o.lastCombat=q.lastCombat=time;wild.reveal(o)}
 o.hitFlash=time+.14
 if(matchMode==='practice'&&q===p&&o!==p&&old>o.hp)practiceLog.push({t:time,dmg:old-o.hp})
 if(o.hp<old&&q!==o)o.assistHits.set(q.profile,impactAt)
 if(q.hp&&o.hp<old&&sourceAct===8&&m.spinToken&&has(q,'jungle_titan_fury')){
  const key='heal:'+m.spinLap
  if(!m.spinToken.has(key)){
   m.spinToken.add(key)
   applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*.04)))
  }
 }
 const drainDirect=!m.tick&&!m.isItem&&Boolean(m.range),drainBleed=m.tick&&m.dotKind==='bleed'
 if(!tradeRewards)wolfHitDrain(q,o,old-o.hp,drainDirect,drainBleed)
 if(old>o.hp&&o.pokerStealthUntil>time)o.pokerStealthUntil=0
 if(o.hp&&m.status?.type==='bleed'&&!pokerSpadeImmune(o,impactAt)){
  (o.bleed??=[]).push({profile:q.profile,next:time+1,left:jackpot.resist(o,m.status.duration+(has(q,'druid_bleed_1')?2:0),'bleed'),status:m.status})
 }
 const immuneCc=contact?.immuneCc??controlImmuneAt(o,impactAt);
 if(old===o.hp&&o.hp&&!immuneCc&&(!damageOnly||m.status?.type==='paralyze'||m.status?.type==='stun'||m.ninja==='E'))markDuel(q,o)
 if(o.hp&&m.status?.type==='paralyze'&&!immuneCc){
  o.paralyzeUntil=Math.max(o.paralyzeUntil||0,time+jackpot.resist(o,m.status.duration,'paralyze'))
  if(o!==p&&visible(o,p))spawnFloat(o.x,o.y-134*bodyScale(o),'Tê liệt','#42e3ff',18,68,.8)
 }
 if(m.ninja==="E"){damageOnly=true;if(!immuneCc&&o.hp)o.ninjaSlowUntil=impactAt+jackpot.resist(o,1,'slow')}
 const shockStun=m.electricArrow&&has(q,'penetrator_shock_arrow');
 if(o.hp&&(m.status?.type==='stun'||shockStun)&&!immuneCc){
  launch=false
  const stunDur=shockStun?.5:(m.mobileStomp&&has(q,'druid_bear_stun')?m.status.duration+1:m.status.duration);
  o.stunUntil=Math.max(o.stunUntil||0,time+jackpot.resist(o,stunDur,'stun'))
  if(m.pullToDistance)damageOnly=false
 }
 const pulls=Boolean(sourceAct===4&&m.comboPull&&!m.wolfRush&&!m.cooldown&&!m.tick&&!m.isItem&&old>o.hp&&o.hp&&!immuneCc&&beginComboPull(q,o,actionToken,impactAt))
 const up=(launch&&!immuneCc)||!o.hp
 if((!immuneCc&&!damageOnly)||!o.hp){
  if(o.activeMove&&!o.hit&&o.t<o.activeMove.impact&&!o.activeMove.dashRange&&(o.profile.heroClass===druidHero||o.profile.activeForm)){
   const slot=o.profile.heroClass.skills.indexOf(o.activeMove)
   if(slot>=0)o.profile.skillReady[slot]=0
  }
  action(o,up?7:6,up?(m.wind==="Q"&&o.hp?(m.windBack?.505:1.01):.76):(sourceAct===8?.29:has(o,'resolve')?.15:.21),a+Math.PI)
  if(up&&o.hp&&jackpot.active(o))o.dur=jackpot.resist(o,o.dur,'launch')
  if(o.profile.heroClass===ninjaHero&&o.hp)ninjaArt.sound(o,up?"Air":"Hit")
  if(o.hp&&time<o.stunUntil)o.dur=Math.max(o.dur,o.stunUntil-time)
  o.v=pulls?0:m.kick*(up?3:1)*(has(o,'resolve')?.7:1);o.dir=m.spinPull&&o.hp?a+Math.PI:a;o.inv=up?(m.windBack&&o.hp?.34:.68)*(jackpot.active(o)?.5:1):.14;o.volleyInv=0
  o.pendingSkill=null
  if(o===p)queue=0;else o.next=time+.42
 }else if(!m.tick){o.inv=.14;o.volleyInv=arrowVolley||0}
 const basicAct=m.range&&!m.cooldown&&!m.tick&&!m.isItem&&sourceAct>=2&&sourceAct<=4?sourceAct:0
 const grove=q.profile.heroClass.id==='druid'&&m.projectileRange?(m.projectileKind||m.status?.type):null;
 const hitOpts={swordBasic:q.profile.heroClass===swordHero?basicAct:0,wolfRush:m.wolfRush, wolfAct:q.profile.heroClass.id==='wolf'?basicAct:0,grove,angle:a,twin:!!arrowVolley,electricArrow:m.electricArrow,bowAct:q.profile.heroClass.id==='marksman'&&m.projectileRange&&!m.cooldown&&!arrowVolley&&sourceAct>=2&&sourceAct<=4?sourceAct:0,crimson:m.crimsonSlash,bladeAct:q.profile.heroClass.id==="assassin"?basicAct:0,clubSpin:sourceAct===8&&q.profile.heroClass.id==='frontliner'&&m.sweep===spinMove.sweep,clubAct:q.profile.heroClass.id==='frontliner'?basicAct:0,bearAct:q.profile.heroClass.id==='bear'?basicAct:0,ambush:isAmbush,execute:executing,launch:up,sameVolley,isTrap:Boolean(m.isItem),isDot:m.tick?(m.dotKind||'venom'):null};
 const plunder=old>o.hp&&o.hp>0&&has(q,'plunder')&&thirdBasic(q,m,sourceAct);
 const staminaBreak=old>o.hp&&o.hp>0&&thirdBasic(q,m,sourceAct)&&has(q,'stamina_break');
 if(tradeRewards){
  tradeRewards.push({q,o,gap,top,impactAt,drainDirect,drainBleed,dealt:old-o.hp,ko:!o.hp,plunder,huntEarned,staminaBreak,actionToken,momentumMove:m});
  vfxHit(q,o,old-o.hp,hitOpts);
  runHeroHooks('onHit',q,{target:o,move:m,damage,dealt:old-o.hp,launch,sourceAct});
  return true
 }
 if(plunder)triggerPlunder(q,o)
 if(staminaBreak)triggerStaminaBreak(q,o,actionToken)
 triggerBattleMomentum(q,o,old-o.hp,m)
 gainDamageXP(q,old-o.hp)
 vfxHit(q,o,old-o.hp,hitOpts);
 if(!o.hp){settleAssists(q,o,impactAt);q.profile.kills++;o.profile.deaths++;wins[+(q!==p)]++;kda();syncFfaHeader(true);o.dead=time+1.2;gainXP(q,40);recordElimination(o,q);vfxKill(o,q);onKillRewards(q,o,gap,top,huntEarned);spill(o);loseLevel(o);if(o===p)showChoices()}
 runHeroHooks('onHit',q,{target:o,move:m,damage,dealt:old-o.hp,launch,sourceAct});
 return true
}
function strikeMeleeTargets(q,m){
 const reach=m.range*1.78*bodyScale(q),path=m.quakeSkill?quakeTerrainPath:clearPath
 if(m.ninja==='Q'){
  wild.melee(q,reach,m.arc,q.a,m.beat,path)
  redirectBomb(q,reach,m.arc,q.a,path)
 }else strikeBomb(q,reach,m.arc,q.a,path)
}
let meleeSliceClock=null
function recordMeleeImmunity(o,at){
 if(meleeSliceClock)meleeSliceClock.writes.set(o,{token:o.contacts,inv:Math.max(0,o.inv-Math.max(0,meleeSliceClock.dt-at))})
}
function checkSpin(q,targets,dt){
 const start=Math.max(0,q.t-dt),end=Math.min(q.t,spinMove.duration)
 if(end<=start)return
 for(let lap=0;lap<3;lap++){
  const lo=Math.max(start,lap*.5),hi=Math.min(end,(lap+1)*.5)
  if(hi<=lo)continue
  wild.melee(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,q.a,lap)
  const a0=spinAngle(q,lo),a1=spinAngle(q,hi);if(!clashRedirectedLaps?.get(q.contacts)?.has(lap))strikeBomb(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,a1)
  for(const o of targets){
   const key=lap+':'+units.indexOf(o)
   const at=Math.max(0,lo-(q.t-dt),meleeSliceClock?.expiring.get(o)||0)
   if(at>=hi-(q.t-dt)||!o.hp||o.inv||q.contacts.has(key)||!spinTouches(q,o))continue
   const first=!q.contacts.has(o)
   if(hit(q,o,spinContactMove(q,first,lap),false,!first,null,q.act,null,null,0,null,q.contacts,time-dt+at)){
    recordMeleeImmunity(o,at);q.contacts.add(key);q.contacts.add(o)
   }
  }
 }
}
function inSwing(q,o,m,at=0){
 if(!(q.hp>0&&o.hp>0&&o.inv<=at+CONTACT_EPS))return false
 if(m.ninja){
  const dx=o.x-q.x,dy=o.y-q.y,c=Math.cos(q.a),s=Math.sin(q.a),f=dx*c+dy*s
  return (m.beat===2?f>=0&&f<=250+1e-6&&Math.abs(dy*c-dx*s)<=22+1e-6:Math.hypot(dx,dy)<=m.range*1.78+1e-6&&Math.cos(aim(q,o)-q.a)>=Math.cos(m.arc)-1e-6)&&clearPath(q,o)
 }
 if(m.quakeSkill)return quakeZoneContains(quakeFootprint(q,m),o)
 return dist(q,o)<m.range*1.78*bodyScale(q)&&Math.cos(aim(q,o)-q.a)>=Math.cos(m.arc)&&clearPath(q,o)
}
function finishTradeRewards(events){
 const deaths=events.filter(e=>e.ko)
 for(const {q,o,dealt,drainDirect,drainBleed} of events)wolfHitDrain(q,o,dealt,drainDirect,drainBleed)
 for(const {q,o,plunder,staminaBreak,actionToken,dealt,momentumMove} of events){
  if(plunder)triggerPlunder(q,o)
  if(staminaBreak)triggerStaminaBreak(q,o,actionToken)
  triggerBattleMomentum(q,o,dealt,momentumMove)
 }
 for(const {q,o,dealt,ko,impactAt} of events){
  gainDamageXP(q,dealt)
  if(ko){settleAssists(q,o,impactAt);q.profile.kills++;o.profile.deaths++;wins[+(q!==p)]++;o.dead=time+1.2;gainXP(q,40);recordElimination(o,q);vfxKill(o,q)}
 }
 for(const {o} of deaths)o.hp=0
 for(const {q,o,ko,gap,top,huntEarned} of events)if(ko)onKillRewards(q,o,gap,top,huntEarned)
 for(const {o} of deaths){spill(o);loseLevel(o);if(o===p)showChoices()}
 if(deaths.length){kda();syncFfaHeader(true)}
}
function dueContact(r,o,dt){
 const q=r.q;if(!q.hp||!o.hp||crater.held(q)||crater.held(o)||q.contacts!==r.token)return null
 if(r.swordTargets){
  const at=r.swordTargets.get(o)
  return at!==undefined&&!r.token.has(o)?{r,o,m:r.m,at,damageOnly:true,swordContact:true}:null
 }
 if(r.rideTargets){
  const v=r.rideTargets.get(o)
  return v&&lancerRideCanContact(r.m,r.token,o)?{r,o,m:r.m,at:v.at,rideAngle:v.angle}:null
 }
 const available=Math.max(o.inv,meleeSliceClock?.expiring.get(o)||0)
 if(r.id!==8){
  if(q.hit||r.lanceBeat!==undefined&&q.activeMove?.beat!==r.lanceBeat||available>r.at+CONTACT_EPS||!inSwing(q,o,r.m,r.at))return null
  return {r,o,m:r.m,at:r.at,launch:r.id===4,damageOnly:r.lanceBeat!==undefined&&r.lanceBeat!==lancerBeats.length-1}
 }
 if(!spinTouches(q,o)||!clearPath(q,o))return null
 for(let lap=0;lap<3;lap++){
  const lo=Math.max(r.t+available,lap*.5),hi=Math.min(r.t+dt,(lap+1)*.5)
  const key=lap+':'+units.indexOf(o)
  if(hi<=lo||r.token.has(key))continue
  const first=!r.token.has(o)
  return {r,o,at:lo-r.t,m:spinContactMove(q,first,lap),damageOnly:!first,key}
 }
 return null
}
const CONTACT_EPS=1e-7
function fighterEventTimes(dt){
 const times=[]
 for(const q of units){
  if(!q.hp||crater.held(q))continue
  if(q.act===8){
   const r={q,id:8,t:q.t,token:q.contacts}
   for(const o of units){
    if(o===q||o.shield>time&&Math.cos(aim(o,q)-o.guardAngle)>=.5)continue
    const c=dueContact(r,o,dt)
    if(c)times.push(Math.max(0,c.at))
   }
  }else if(q.activeMove?.blade==='q'&&!q.hit){
   for(const o of units){if(crater.held(o))continue;const at=swordQDue(q,o,dt);if(at!==null)times.push(at)}
  }else if(q.activeMove?.lance){
   if(q.activeMove.lance==='e')for(const o of units){if(crater.held(o))continue;const v=lancerRideDue(q,o,dt);if(v)times.push(v.at)}
   const next=q.activeMove.lance==='q'?lancerBeats[q.activeMove.beat]:(q.t<lancerMountDelay?lancerMountDelay:q.t<lancerRideEnd?lancerRideEnd:undefined)
   if(next>q.t+CONTACT_EPS&&next<=q.t+dt+CONTACT_EPS)times.push(next-q.t)
  }else if(q.act>=2&&q.act<=4&&!q.hit){
   const m=currentStrike(q),at=m.impact-q.t
   if(at<=dt+CONTACT_EPS)times.push(Math.max(0,at))
  }
 }
 return times
}
function contactSlice(dt,times){
 let boundary=Infinity
 for(const q of units)if(q.hp){
  if(q.inv>0&&q.inv<=dt)boundary=Math.min(boundary,q.inv)
  if(q.shield>time&&q.shield-time<=dt)boundary=Math.min(boundary,q.shield-time)
 }
 dt=Math.min(dt,boundary)
 let first=boundary,last=boundary===Infinity?-Infinity:boundary,next=Infinity
 for(const at of times)if(at>=0&&at<=dt+CONTACT_EPS){
  first=Math.min(first,at);last=Math.max(last,at)
 }
 if(last-first<=CONTACT_EPS||first>=dt-CONTACT_EPS)return dt
 for(const at of times)if(at>first+CONTACT_EPS)next=Math.min(next,at)
 return Math.min(dt,first+Math.min(CONTACT_EPS,(next-first)*.5))
}
function stepUnits(dt){
 let rest=dt,count=0
 const end=time
 try{
  while(rest>0){
   time=end-rest
   const slice=count++<48?contactSlice(rest,fighterEventTimes(rest)):rest
   time=end-rest+slice;stepUnitsSlice(slice);rest-=slice
  }
 }finally{time=end}
}
function contactBatch(at,start=time-at){
 const before=new Map()
 for(const q of units)before.set(q,{token:q.contacts,act:q.act,immuneCc:controlImmuneAt(q,start+at),hp:q.hp,inv:q.inv,volleyInv:q.volleyInv,x:q.x,y:q.y,shield:q.shield,guardAngle:q.guardAngle})
 return {at,start,before,rewards:[],affected:new Set()}
}
function dueMelee(dt){
 const due=new Map()
 for(const q of units){
  let m=null,at=0
  if(!q.hp||crater.held(q))continue
  if(q.act!==8){
   if(q.activeMove?.blade==='q'&&!q.hit){
    const hits=new Map()
    for(const o of units){if(crater.held(o))continue;const at=swordQDue(q,o,dt,time-dt);if(at!==null)hits.set(o,at)}
    if(hits.size)due.set(q,{q,m:q.activeMove,at:Math.min(...hits.values()),t:q.t,id:q.act,token:q.contacts,swordTargets:hits})
    continue
   }
   if(q.activeMove?.lance){
    const a=q.activeMove,beat=a.beat,impact=lancerBeats[beat]
    if(a.lance==='e'){
     const hits=new Map()
     for(const o of units){if(crater.held(o))continue;const v=lancerRideDue(q,o,dt);if(v)hits.set(o,v)}
     if(hits.size)due.set(q,{q,m:a,at:Math.min(...[...hits.values()].map(v=>v.at)),t:q.t,id:q.act,token:q.contacts,rideTargets:hits})
    }
    if(a.lance==='q'&&impact!==undefined&&q.t+dt+CONTACT_EPS>=impact)due.set(q,{q,m:lancerStrike(q,a,beat),at:Math.max(0,impact-q.t),t:q.t,id:q.act,token:q.contacts,lanceBeat:beat})
    continue
   }
   if(q.hit||q.act<2||q.act>4)continue
   m=currentStrike(q)
   if(m.projectileRange)continue
   if(q.t+dt+CONTACT_EPS<m.impact)continue
   at=Math.max(0,m.impact-q.t)
  }
  due.set(q,{q,m,at,t:q.t,id:q.act,token:q.contacts})
 }
 return due
}
function prepareMeleeBatch(due,dt,batch=null){
 const contacts=[]
 for(const r of due.values())for(const o of units){
  if(o===r.q)continue
  const v=dueContact(r,o,dt)
  if(v)contacts.push(v)
 }
 if(!batch&&contacts.length<2&&!contacts.some(v=>v.swordContact))return null
 const first=batch?.at??Math.min(...contacts.map(v=>v.at))
 if(!batch&&[...due.values()].some(r=>r.id!==8&&r.at<first-CONTACT_EPS))return null
 let plans=contacts.filter(v=>Math.abs(v.at-first)<=CONTACT_EPS)
 if(!batch&&new Set(plans.map(v=>v.r.q)).size<2&&!plans.some(v=>v.swordContact))return null
 const swordMoved=prepareSwordContacts(plans,first)
 plans=prepareLancerContacts(plans).filter(v=>{
  const q=v.r.q,o=v.o
  if(v.swordContact)return swordQTouches(q,o)
  if(!swordMoved.has(q)&&!swordMoved.has(o))return true
  if(v.r.rideTargets)return dist(q,o)<=29*(bodyScale(q)+bodyScale(o))+1e-6&&Math.cos(aim(q,o)-q.a)>=.42-CONTACT_EPS&&clearPath(q,o)
  return v.r.id===8?spinTouches(q,o)&&clearPath(q,o):inSwing(q,o,v.m,v.at)
 })
 if(!batch)batch=contactBatch(first,time-dt)
 else{
  for(const q of swordMoved)Object.assign(batch.before.get(q),{x:q.x,y:q.y})
  for(const v of plans)if(v.r.rideTargets)Object.assign(batch.before.get(v.r.q),{x:v.r.q.x,y:v.r.q.y})
 }
 const sources=new Map()
 for(const v of plans){
  const q=v.r.q,o=v.o
  if(!sources.has(q))sources.set(q,{r:v.r,plans:[]})
  sources.get(q).plans.push(v)
  v.contact={...batch.before.get(o),angle:aim(q,o)}
  v.ambush=q.ambushArmed
 }
 for(const {r,plans:swings} of sources.values()){
  const q=r.q
  if(r.rideTargets||r.swordTargets)continue
  if(r.lanceBeat!==undefined)lancerConsumeBeat(q,r.lanceBeat)
  else if(r.id!==8){
   q.hit=true;strikeMeleeTargets(q,r.m)
   if(r.m.quakeSkill)quakeZoneImpact(q,r.m,batch.start+batch.at);else vfxSlash(q,r.m)
  }else{
   if(!clashRedirectedLaps)clashRedirectedLaps=new Map()
   let done=clashRedirectedLaps.get(r.token)
   if(!done){done=new Set();clashRedirectedLaps.set(r.token,done)}
   for(const v of swings){
    const lap=Number(v.key.split(':')[0])
    if(done.has(lap))continue
    const hi=Math.min(r.t+dt,(lap+1)*.5)
    strikeBomb(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,spinAngle(q,hi));done.add(lap)
   }
  }
 }
 return {batch,plans}
}
function applyMeleeBatch(prepared){
 const {batch,plans}=prepared
 const ordered=swordShieldContactOrder(plans)
 for(const v of ordered){
  if(v.swordContact&&v.r.m.qShieldStopped)continue
  const q=v.r.q,o=v.o
  const hitOk=v.r.rideTargets?lancerRideHit(q,o,v.m,v.r.token,batch.start+v.at,batch.rewards,v.r.id,v.ambush,v.contact):hit(q,o,v.m,!!v.launch,!!v.damageOnly,batch.rewards,v.r.id,null,v.ambush,0,v.contact,v.r.token,batch.start+v.at)
  if(!hitOk)continue
  if(v.key){v.r.token.add(v.key);v.r.token.add(o)}
  if(v.swordContact)v.r.token.add(o)
  batch.affected.add(o)
 }
}
function completeContactBatch(batch,dt,remainder){
 for(const o of batch.affected){
  const elapsed=Math.min(dt,Math.max(0,batch.at))
  if(o.contacts!==batch.before.get(o).token){
   o.cd=Math.max(0,o.cd-elapsed)
   if(time>=o.regen)o.stamina=Math.min(maxStamina(o),o.stamina+elapsed/(has(o,'dodge')?1:1.3))
   remainder.set(o,dt-elapsed)
  }else o.inv+=elapsed
 }
 finishTradeRewards(batch.rewards)
}
function stepUnitsSlice(dt,externalRemainder=null){
 const previous=meleeSliceClock,clock={dt,expiring:new Map(),writes:new Map()}
 meleeSliceClock=clock
 try{
  for(const q of units)if(q.inv>0&&q.inv<=dt+1e-12){clock.expiring.set(q,q.inv);q.inv=0;q.volleyInv=0}
  runUnitsSlice(dt,externalRemainder)
 }finally{
  for(const [q,v] of clock.writes)if(q.contacts===v.token)q.inv=v.inv
  meleeSliceClock=previous
 }
}
function runUnitsSlice(dt,externalRemainder){
 if(!externalRemainder)clashRedirectedLaps=null
 const due=dueMelee(dt)
 if(due.size<2&&![...due.values()].some(r=>r.swordTargets)){for(const q of units)step(q,q===p?b:p,externalRemainder?.get(q)??dt);return}
 const remainder=externalRemainder??new Map()
 if(!externalRemainder){
  const prepared=prepareMeleeBatch(due,dt)
  if(prepared){applyMeleeBatch(prepared);completeContactBatch(prepared.batch,dt,remainder)}
 }
 for(const q of units){
  const r=due.get(q)
  if(r&&!r.swordTargets&&q.contacts===r.token&&q.hp){
   let best=null
   for(const s of due.values()){
    if(s===r||s.swordTargets)continue
    const a=dueContact(r,s.q,dt),b=a&&dueContact(s,q,dt)
    if(a&&b&&(!best||Math.min(a.at,b.at)<Math.min(best[0].at,best[1].at)))best=[a,b]
   }
   if(best){
    const [a,b]=best,same=Math.abs(a.at-b.at)<1e-7
    const swings=same?best:[a.at<b.at?a:b],rewards=same?[]:null
    const original=swings.map(v=>v.r.id===8?[v]:units.filter(o=>o!==v.r.q).map(o=>dueContact(v.r,o,dt)).filter(Boolean))
    const plans=original.some(group=>group.some(v=>v.r.rideTargets))?[prepareLancerContacts(original.flat())]:original
    for(const v of swings){
     const u=v.r.q;
     if(v.r.rideTargets)continue
     if(v.r.lanceBeat!==undefined)lancerConsumeBeat(u,v.r.lanceBeat)
     else if(v.r.id!==8){
      u.hit=true;strikeMeleeTargets(u,v.m);if(v.m.quakeSkill)quakeZoneImpact(u,v.m,time-dt+v.at);else vfxSlash(u,v.m)
     }else{
      if(!clashRedirectedLaps)clashRedirectedLaps=new Map();
      let done=clashRedirectedLaps.get(v.r.token);
      if(!done){done=new Set();clashRedirectedLaps.set(v.r.token,done)}
      for(let lap=0;lap<3;lap++){
       const lo=Math.max(v.r.t,lap*.5),hi=Math.min(v.r.t+dt,(lap+1)*.5);
       if(hi<=lo||done.has(lap))continue;
       strikeBomb(u,spinMove.range*spinScale(u)*bodyScale(u),Math.PI,spinAngle(u,hi));done.add(lap)
      }
     }
    }
    for(const group of plans)for(const v of group){
     const src=v.r.q,o=v.o,previous=o.contacts
     const hitOk=v.r.rideTargets?lancerRideHit(src,o,v.m,v.r.token,time-dt+v.at,rewards,v.r.id):hit(src,o,v.m,!!v.launch,!!v.damageOnly,rewards,v.r.id,null,null,0,null,v.r.token,time-dt+v.at)
     if(!hitOk)continue
     if(v.key){v.r.token.add(v.key);v.r.token.add(o)}
     if(o===a.r.q||o===b.r.q){
      const elapsed=Math.min(dt,v.at)
      if(o.contacts!==previous){
       o.cd=Math.max(0,o.cd-elapsed)
       if(time>=o.regen)o.stamina=Math.min(maxStamina(o),o.stamina+elapsed/(has(o,'dodge')?1:1.3))
       remainder.set(o,dt-elapsed)
      }else{
       o.inv+=elapsed
      }
     }
    }
    if(rewards)finishTradeRewards(rewards)
   }
  }
  due.delete(q)
  step(q,q===p?b:p,remainder.get(q)??dt)
 }
}
function advanceBasicLeap(q,m,dt,enemies){
 if(q.basicLeapBlocked||q.hit)return
 const end=m.impact*.8
 const from=clamp((q.t-dt)/end,0,1),to=clamp(q.t/end,0,1)
 let left=m.basicLeapRange*(to-from)
 if(left<=0)return
 const c=Math.cos(q.a),s=Math.sin(q.a)
 for(const o of enemies){
  const dx=o.x-q.x,dy=o.y-q.y,forward=dx*c+dy*s,lateral=dx*s-dy*c
  const radius=29*(bodyScale(q)+bodyScale(o))
  if(forward<=0||Math.abs(lateral)>=radius)continue
  left=Math.min(left,Math.max(0,forward-Math.sqrt(radius*radius-lateral*lateral)))
 }
 const blocked=left<m.basicLeapRange*(to-from)-1e-8
 while(left>1e-8){
  const d=Math.min(6,left),x=q.x,y=q.y
  if(!safeXY(x+c*d,y+s*d)){
   let lo=0,hi=d
   for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(safeXY(x+c*mid,y+s*mid))lo=mid;else hi=mid}
   if(lo>1e-8)shift(q,q.a,lo)
   q.basicLeapBlocked=true;break
  }
  shift(q,q.a,d)
  if(Math.hypot(q.x-x-c*d,q.y-y-s*d)>1e-6){q.basicLeapBlocked=true;break}
  left-=d
 }
 if(blocked||left>1e-8)q.basicLeapBlocked=true
}
function advanceCastDash(q,dt){
 const dur=q.stompDashDur
 const from=q.stompDashT,to=Math.min(dur,from+dt)
 const wave=t=>.7*dur/Math.PI*Math.sin(Math.PI*t/dur)
 shift(q,q.stompDashA,320*(to-from+wave(to)-wave(from)))
 q.stompDashT=to
 if(to>=dur){q.stompDashDur=0;q.stompDashT=0}
}
function advanceStride(q,moved,dt){
 if(q.act!==1&&!q.activeMove?.mobileStomp&&!q.activeMove?.mobileCast)return;
 if(moved>.1){
  q.moving=true;q.stride+=moved/54;
  q.stepDust-=dt;
  const boosted=time<(q.speedUntil||0)||time<(q.rushUntil||0);
  if(q.stepDust<=0){vfxStepDust(q,boosted);q.stepDust=boosted?.11:.18;}
 }else q.stepDust=0;
 q.walkBlend=clamp(q.walkBlend+(q.moving?dt/.10:-dt/.13),0,1);
}
function skillSteeringTarget(q,enemies){
 const brain=botBrains.get(q),v=brain?.foe
 if(!v||!v.hp||crater.held(v)||!enemies.includes(v)||botSq(q,v)>390**2||!visible(v,q)||!clearPath(q,v)){
  if(brain)brain.track=null
  return null
 }
 return botTrack(q,brain,v)
}
function step(q,o,dt){
 if(crater.held(q))return
 if(q!==p&&bot&&q.hp&&q.act!==1){
  const brain=botBrains.get(q)
  if(brain?.track&&time>=brain.track.next)skillSteeringTarget(q,units)
 }
 const enemies=units.filter(v=>v!==q&&v.hp&&!crater.held(v));
 let ox=q.x,oy=q.y;q.moving=false;q.t+=dt;q.cd=Math.max(0,q.cd-dt);q.inv=Math.max(0,q.inv-dt);if(!q.inv)q.volleyInv=0;if(time>=q.regen&&q.act!==5)q.stamina=Math.min(maxStamina(q),q.stamina+dt/(has(q,'dodge')?1:1.3));
 if(q.swordMark&&!swordTarget(q)){q.swordMark=null;if(q.hp)swordArt.sound(q,"e-return")}
 if(q.wallPull&&advanceWallPull(q,dt)){
  advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt)
  return
 }
 if(q.activeMove?.ninja==='Q'&&q.t>=q.dur&&q.stompDashDur>0){
  const elapsed=q.stompDashT
  action(q,5,q.stompDashDur,q.stompDashA,true)
  q.t=elapsed+dt
 }
 if(q.pendingSkill&&q.pendingSkill.expiresAt&&time>q.pendingSkill.expiresAt){q.pendingSkill=null;if(q===p)refreshActiveHud()}
 if(q.pendingSkill&&q.hp&&(q.act===1||q.t>=q.dur||(!q.activeMove&&q.act>=2&&q.act<=4&&q.hit))&&!q.activeMove?.rapid){
  const {index,angle,useLiveAim,aimInput}=q.pendingSkill
  q.pendingSkill=null
  if(q.t>=q.dur){finishDodgeAmbush(q);action(q,1,0,q.a)}
  castHeroSkill(q,index,q===p&&useLiveAim?playerAimInputAngle(aimInput):angle)
 }
 if(q.activeMove?.blade==="q"||q.activeMove?.blade==="rush"){swordStep(q,enemies,dt);return}
 if(q.activeMove?.ninja)ninjaStep(q,dt,enemies)
 if(q.activeMove?.lance){lancerStep(q,enemies,dt);return}
 if(q.activeMove?.dashRange){
  const limit=q.activeMove.dashRange,startDist=q.dashDistance||0
  let left=Math.min((q.activeMove.dashSpeed??640)*dt,limit-startDist)
  while(true){
   const victim=enemies.find(v=>!v.inv&&dist(q,v)<=29*(bodyScale(q)+bodyScale(v))+1e-6&&(v.x-q.x)*Math.cos(q.a)+(v.y-q.y)*Math.sin(q.a)>=0&&clearPath(q,v))
   if(victim){
    const hitA=aim(q,victim)
    const huntSource=q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')
    const wolf=q.profile.activeForm==='wolf',duration=wolf?.27:.30,impact=wolf?.085:.10
    action(q,4,duration,hitA)
    q.activeMove={...basicKit(q)[2],duration,impact,wolfRush:true,wolfHuntToken:huntSource?q.contacts:null}
    return
   }
   if(q.dashDistance>=limit){action(q,1,0,q.a);return}
   if(left<=0)break
   const d=Math.min(6,left),x=q.x,y=q.y
   shift(q,q.a,d)
   left-=d
   q.dashDistance+=d
   if(Math.hypot(q.x-x,q.y-y)<d-.01){action(q,1,0,q.a);return}
  }
  return
 }
 if(q.activeMove?.rapid&&q.t>=q.dur){
  action(q,3,.24,q.a)
  q.activeMove={...basicKit(q)[1],duration:.24,impact:.09}
 }
 if(q.act===8&&q.t>=q.dur)checkSpin(q,enemies,dt);
 if(q.act===7&&q.t>=q.dur*.84&&!q.landedFx){q.landedFx=true;vfxLand(q);}
 if(q===p&&q.act===5&&q.dashAttack&&q.t>=q.dur*.55)attackFromDodge(q)
 if(q.tripleShots>0&&q.tripleShotsUntil>0&&time>=q.tripleShotsUntil){
  q.tripleShots=0;
  q.tripleShotsUntil=0;
  const idx=q.tripleShotSkillIndex,sk=q.profile.heroClass.skills[idx];
  if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1);
  if(q===p)refreshActiveHud();
 }
 if(q.act!==1&&(q.t>=q.dur||q===p&&q.act>=2&&q.act<=4&&!q.activeMove&&q.t>=q.dur-CONTACT_EPS)){if(!q.hp)return;finishDodgeAmbush(q);action(q,1,0,q.a);if(q===p&&queue){const [mx,my]=vector();if((mx||my)&&time-lastAttackClick>=.22)queue=0;else{queue--;attack(q,playerAimInputAngle(q.basicAimQueue?.shift()))}}}
 if(!q.hp&&q.act!==7)return
 const bushNow=tiles[cell(q)]===5;
 if(q.inBush&&!bushNow&&has(q,'ambush')&&time>=q.ambushCd)q.ambushUntil=time+1.5;
 q.inBush=bushNow;
 if(time>=(q.statusFxAt||0)){if(q.venom&&(q===p||visible(q,p)||q.venom.some(v=>!v.seedPlaced)))vfxStatusTick(q,'venom');if(q.bleed)vfxStatusTick(q,'bleed');q.statusFxAt=time+.24;}
 runHeroHooks('onTick',q,{dt});
 if(q.profile.heroClass===pokerManHero)pokerTick(q,enemies,dt);
 if(q.act===1&&q.shield>time){if(q!==p&&bot)botGuard(q,dt);if(!jackpot.active(q)){q.a=q.guardAngle;return}}
 if(q.act===1){
 if(time<q.stunUntil)return
 if(q===p){let [x,y]=vector();q.a=x||y?Math.atan2(y,x):playerAim(false,false);if(x||y){q.lastMoveHeading=q.a;shift(q,q.a,moveSpeed(q,q.profile.heroClass.speed,q.a,dt)*dt,true)}}
 else if(bot)smartBot(q,o,dt)
 }else if(q.act===5)shift(q,q.a,320*dt*(1+0.7*Math.cos(Math.PI*q.t/q.dur)));
 else if(q.act===8){
 const spinSpd=moveSpeed(q,q.profile.heroClass.speed)*1.2;
 if(q===p){let [x,y]=vector();if(x||y)shift(q,Math.atan2(y,x),spinSpd*dt)}
 else if(q.activeMove&&q.t-dt<.30){
  shift(q,q.a,spinSpd*Math.min(dt,.30-(q.t-dt)));
 }else if(bot){const target=skillSteeringTarget(q,enemies);if(target&&dist(q,target)>55)shift(q,aim(q,target),76*dt)}
 if(q.profile.heroClass.id==='frontliner'&&!globalThis.chiefCombo?.played.has(q.contacts))sfxSpin(q);
 if(q.t>=q.spinSparkAt){vfxSpinSpark(q);q.spinSparkAt=q.t+.06;}
 bound(q);checkSpin(q,enemies,dt)
 }
 else if(q.act>=6){shift(q,q.dir,q.v*dt);q.v*=Math.exp(-5*dt)}
 else {let m=currentStrike(q);
 if(q!==p&&bot&&!q.activeMove&&q.hit&&m.projectileRange&&q.t>=m.impact+.15&&botMarksman(q))botRecoverShot(q,dt)
 if(q===p&&!q.activeMove&&q.hit&&q.t>=m.impact+.15){const [mx,my]=vector();if((mx||my)&&(!queue||time-lastAttackClick>=.22)){const travel=moveSpeed(q,q.profile.heroClass.speed,Math.atan2(my,mx),dt)*dt;queue=0;q.basicWalkReadyAt=Math.max(q.basicWalkReadyAt,time+Math.max(0,q.dur-q.t));action(q,1,0,Math.atan2(my,mx));shift(q,q.a,travel);bound(q);advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt);return}}
 if(q===p&&q.profile.heroClass.id==='assassin'&&!q.activeMove&&q.act<=3&&!q.hit&&q.t>=m.impact-.12&&q.windToken!==q.contacts){
  q.windToken=q.contacts
  sfxSlash(q,m)
 }
 if(q.activeMove){
  if(m.mobileStomp||m.mobileCast){
   if(q.stompDashDur>0){
    advanceCastDash(q,dt)
   }else if(m.mobileCast){
    if(q===p){
     const [x,y]=vector();
     if(x||y){
      const heading=Math.atan2(y,x);
      q.lastMoveHeading=heading;
      shift(q,heading,moveSpeed(q,q.profile.heroClass.speed,heading,dt)*dt,true);
     }
    }else if(bot&&q.hp&&time>=q.rootUntil&&time>=q.stunUntil&&time>=q.paralyzeUntil)botMobileCastWalk(q,dt)
   }else{
    const speed=moveSpeed(q,q.profile.heroClass.speed);
    if(q===p){
     const [x,y]=vector();
     if(x||y){q.a=Math.atan2(y,x);shift(q,q.a,speed*dt)}
    }else if(bot){
     const target=skillSteeringTarget(q,enemies);
     if(target&&dist(q,target)>62){q.a=aim(q,target);shift(q,q.a,Math.min(speed*dt,dist(q,target)-62))}
    }
   }
  }else if(m.crimsonSlash&&q.t>=m.impact){
   const u=clamp((q.t-m.impact)/m.recoilTime,0,1);
   const prev=clamp((q.t-dt-m.impact)/m.recoilTime,0,1);
   if(u>prev){
    if(!q.hit){q.hit=true;fireArrow(q,m)}
    shift(q,q.a+Math.PI,m.recoil*((1-prev)**2-(1-u)**2));
    if(Math.hypot(q.x-ox,q.y-oy)>0.1)vfxLungeTrail(q,'#ff2358');
   }
  }else if(m.lungeSpeed){
   const travelTime=Math.max(0,Math.min(dt,m.impact*.8-(q.t-dt)));
   if(travelTime>0){shift(q,q.a,m.lungeSpeed*travelTime);vfxLungeTrail(q,'#ff3d68');}
  }
 }else if(m.basicLeapRange){
  advanceBasicLeap(q,m,dt,enemies)
 }else if(q===p&&q.dashCarry>0){shift(q,q.dashHeading,150*dt);q.dashCarry=Math.max(0,q.dashCarry-dt)}else if(!m.projectileRange&&q.t<m.impact&&!enemies.some(v=>visible(v,q)&&Math.cos(aim(q,v)-q.a)>.35&&dist(q,v)<=60))shift(q,q.a,q.profile.heroClass===lancerHero&&!q.activeMove?lancerBombApproach(q,m,90*dt):90*dt);
 if(!q.hit&&q.t>=m.impact){
  q.hit=true;
  if(m.projectileRange){if(q===p&&!m.crimsonSlash&&q.profile.heroClass===heroClasses.marksman)q.a=playerAimInputAngle(playerActionAimInputs.get(q.contacts));
   else if(q!==p&&bot&&q.profile.heroClass===heroClasses.marksman){
    const t=skillSteeringTarget(q,enemies)
    if(t?.ready)q.a+=clamp(Math.atan2(Math.sin(t.a-q.a),Math.cos(t.a-q.a)),-.24,.24)
   }
   fireArrow(q,m);}
  else{
   strikeMeleeTargets(q,m);
   if(m.quakeSkill)quakeZoneImpact(q,m,time-Math.max(0,q.t-m.impact));
   else vfxSlash(q,m);
   const at=clamp(m.impact-(q.t-dt),0,dt);
   for(const o of enemies)if(inSwing(q,o,m)&&hit(q,o,m,q.act===4,false,null,q.act,null,null,0,null,q.contacts,time-dt+at))recordMeleeImmunity(o,at);
  }
 }}
 bound(q)
 advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt)
}
