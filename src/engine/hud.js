function statText(value){
 return String(Math.round(value*100)/100)
}
const damageText=value=>String(value>0?Math.max(1,Math.round(value)):0)
function effectiveSkillCooldown(q,skill){
 if(!skill||skill.passiveSlot)return 0
 return Math.max(1,skill.cooldown-(skill.lance==='e'&&has(q,'lance_horse')?3:0)-(skill.act===8&&has(q,'jungle_titan_fury')?3:0)-(skill.electricArrow&&has(q,'penetrator_shock_arrow')?2:0))*(has(q,'haste')?.82:1)
}
function skillIcon(id){
 const s=passiveMap[id];
 const src=s&&s.icon?resolveAssetUrl(s.icon):renderPassiveSplash(id);
 return '<img class="skill-art" alt="" src="'+src+'">';
}
function refreshXpBar(pf){
 const banking=pf.level===15,bar=ui.fill.parentElement
 const current=banking?pf.reserveXp:pf.xp,limit=banking?reserveCap:needed(pf)
 ui.xp.textContent=statText(current)+' / '+statText(limit)+(banking?' XP dự phòng':' XP')
 ui.fill.style.width=100*current/limit+'%'
 ui.fill.style.background=banking?'#ffc259':''
 bar.setAttribute('aria-valuemax',limit)
 bar.setAttribute('aria-valuenow',current)
 bar.setAttribute('aria-valuetext',ui.xp.textContent)
}
function refreshHud(){
 kda()
 const pf=profiles[0]
 ui.level.textContent='Cấp '+pf.level
 refreshXpBar(pf)
 ui.slots.replaceChildren()
 for(let i=0;i<5;i++){
  const reqLv=3*(i+1);
  const item=document.createElement('span'),skill=skillList.find(s=>s.id===pf.skills[i])
  item.className='skill-slot'+(skill?'':' empty')
  item.innerHTML=skill?skillIcon(skill.id):'Lv'+reqLv;
  item.setAttribute('aria-label',skill?skill.name:'Ô nâng cấp cấp '+reqLv)
  item.title=skill?skill.desc:'Mở khóa ở cấp '+reqLv
  ui.slots.append(item)
 }
}
function lancerSkillTitle(q,skill){
 const detail=skill.lance==='q'
  ? 'Đâm thẳng 5 nhát: '+(has(q,'lance_flurry')?'nhát đầu tăng 25% sát thương (75% đòn thường thứ nhất), 4 nhát sau mỗi nhát 60%':'mỗi nhát 60% sát thương đòn thường thứ nhất')+', giảm 30% sát thương nhận vào khi đang đâm. Tầm cơ bản '+Math.round(skill.range*1.78)+' đv.'
  : 'Lên ngựa sau 0,35 giây rồi phi tối đa 420 đv; dừng sớm nếu vướng địa hình. Điều khiển WASD, quay tối đa 240°/s, nhả phím vẫn lao hướng cũ; mỗi húc gây 50% sát thương đòn thường thứ nhất, hất tung và đẩy nhẹ sang bên, tối đa 3 lần mỗi mục tiêu. Miễn khống chế khi trên yên (tối đa 1,5 giây).';
 return detail
}
function activeSkillTitle(q,skill){
 if(skill.passiveSlot)return skill.hint
 const range=skill.dashRange??skill.projectileRange??(skill.range&&skill.range*1.78)
 const distance=skill.ninja==="Q"?"":range?' Tầm cơ bản '+Math.round(range)+' đv.':''
 const detail=skill.lance?lancerSkillTitle(q,skill):skill.hint+distance
 const ambush=skill.dashRange&&has(q,'druid_wolf_ambush')?' Phục Săn: tầm '+wolfDashRange(q,skill)+' đv lúc này.':''
 const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})
 const base=skill.cooldown,actual=effectiveSkillCooldown(q,skill)
 return detail+ambush+' Hồi gốc '+fmt(base)+'s · Hồi thực tế '+fmt(actual)+'s.'
}
function initActiveHud(){
 const skills=p.profile.heroClass.skills;
 ui.active.classList.toggle('has-icons',skills.some(s=>Boolean(s.icon)));
 ui.active.replaceChildren(...skills.map((skill,index)=>{
  const slot=document.createElement('div');
  slot.className='active-skill'+(skill.icon?' has-icon':'');
  slot.title=activeSkillTitle(p,skill)
  const key=document.createElement('kbd'),name=document.createElement('strong'),status=document.createElement('small');
  key.dataset.index=index;key.textContent=skill.passiveSlot?'◆':skillHotkeys[index];
  name.textContent=skill.name;
  if(skill.icon){
   const icon=skillImage(skill.icon);
   icon.className='active-skill-icon';
   slot.append(key,icon,name,status);
  }else{
   slot.append(key,name,status);
  }
  return slot;
 }));
 refreshActiveHud();
}
function refreshActiveHud(){
 if(p){
  kda()
  const curHp=Math.max(p.hp>0?1:0,Math.ceil(p.hp-1e-9)),fullHp=Math.max(1,maxHp(p)),pct=clamp(curHp/fullHp,0,1);
  if(ui.vitals){
   const vText='HP '+curHp+'/'+fullHp+' · TL '+Math.floor(p.stamina)+'/'+maxStamina(p);
   if(ui.vitals.textContent!==vText)ui.vitals.textContent=vText;
  }
  if(ui.hpFill){
   const width=Math.round(pct*1000)/10+'%';
   if(ui.hpFill.style.width!==width)ui.hpFill.style.width=width;
   const hpState=pct<=.28?'low':pct<=.55?'mid':'high';
   if(ui.hpFill.dataset.hp!==hpState)ui.hpFill.dataset.hp=hpState;
   const forecast=pendingDotHealth(p),hp=clamp(p.hp,0,fullHp);
   const safeStop=hp>0?clamp(100*(hp-forecast.venom-forecast.bleed)/hp,0,100):100;
   const poisonStop=hp>0?clamp(100*(hp-forecast.bleed)/hp,safeStop,100):100;
   for(const [key,value] of [['--dot-safe-stop',safeStop+'%'],['--dot-poison-stop',poisonStop+'%']]){
    if(ui.hpFill.style.getPropertyValue(key)!==value)ui.hpFill.style.setProperty(key,value);
   }
  }
  if(ui.hpText){
   const hpTxt=curHp+' / '+fullHp;
   if(ui.hpText.textContent!==hpTxt)ui.hpText.textContent=hpTxt;
  }
  if(ui.staminaPips){
   const slots=maxStamina(p);
   if(ui.staminaPips.children.length!==slots){
    ui.staminaPips.replaceChildren(...Array.from({length:slots},()=>{
     const pip=document.createElement('span'),fill=document.createElement('i');
     pip.className='sta-pip';pip.append(fill);return pip;
    }));
   }
   for(let j=0;j<slots;j++){
    const amt=clamp(p.stamina-j,0,1);
    const pip=ui.staminaPips.children[j];
    const width=Math.round(amt*100)+'%';
    if(pip.firstElementChild.style.width!==width)pip.firstElementChild.style.width=width;
    if(pip.dataset.full!==String(amt>=.999))pip.dataset.full=String(amt>=.999);
   }
  }
 }
 const hideEnd=!(matchMode==='ffa'&&time>=360)
 if(ui.endActions&&ui.endActions.hidden!==hideEnd)ui.endActions.hidden=hideEnd
 const nowMs=performance.now();
 if(confirmResetUntil&&nowMs>=confirmResetUntil){confirmResetUntil=0;reset.textContent='R · Trận mới';reset.classList.remove('confirming')}
 if(confirmHeroUntil&&nowMs>=confirmHeroUntil){confirmHeroUntil=0;const btn=document.getElementById('changeHero');if(btn){btn.textContent='Đổi tướng';btn.classList.remove('confirming')}}
 if(confirmMenuUntil&&nowMs>=confirmMenuUntil){confirmMenuUntil=0;const btn=document.getElementById('matchMenu');if(btn){btn.textContent='Menu';btn.classList.remove('confirming')}}
 for(let index=0;index<ui.active.children.length;index++){
  const slot=ui.active.children[index];
  const skill=p.profile.heroClass.skills[index];
  const pokerSuitForm=skill.poker==='e'&&p.profile.heroClass===pokerManHero?pokerManHero.suitForms.find(s=>s.id===pokerSuit(p)):null;
  const shownSkill=jackpot.active(p)&&index===1?jackpot.shown(p,skill):pokerSuitForm?pokerSuitForm.eSkill:skill;
  const activeBuff=skill&&skill.buffShots&&p.tripleShots>0&&p.tripleShotSkillIndex===index;
  const titleKey=[shownSkill.name,shownSkill.icon||'',p.profile.skills.length,skill.dashRange&&has(p,'druid_wolf_ambush')?wolfDashRange(p,skill):0].join('|')
  if(slot.dataset.titleKey!==titleKey){
   slot.dataset.titleKey=titleKey;
   slot.title=activeSkillTitle(p,shownSkill);
   const nameEl=slot.querySelector('strong');
   if(nameEl&&nameEl.textContent!==shownSkill.name)nameEl.textContent=shownSkill.name;
   const iconEl=slot.querySelector('.active-skill-icon');
   if(iconEl&&shownSkill.icon){
    const nextSrc=resolveAssetUrl(shownSkill.icon);
    if(iconEl.getAttribute('src')!==nextSrc)iconEl.setAttribute('src',nextSrc);
   }
  }
  const recast=index===1&&swordTarget(p)
  const readyAt=recast?0:p.profile.skillReady[index],remaining=Math.max(0,readyAt-time);
  if(slot.dataset.readyAt!==String(readyAt)){
   slot.dataset.readyAt=String(readyAt)
   slot.dataset.cdDuration=String(Math.max(remaining,effectiveSkillCooldown(p,skill)))
  }
  const fullCd=Number(slot.dataset.cdDuration);
  const cdPct=remaining>0&&fullCd>0?Math.min(100,Math.round(remaining/fullCd*100)):0;
  const pokerPicking=skill.poker==='q'&&p.pokerPick&&time<p.pokerPick.until;
  const pokerPickMeta=pokerPicking?pokerSuitMeta[pokerPickCurrent(p)]:null;
  const pokerSpadeArmed=skill.poker==='e'&&p.pokerSpadeCdPending===index;
  const paralyzed=time<(p.paralyzeUntil||0)&&!pokerCanCleanseCast(p,index)&&!pokerPicking;
  const bomb=canSpendPirateBomb(p,index)
  const state=p.spin777&&index===1||activeBuff||pokerPicking||pokerSpadeArmed?'active':(remaining>0&&!bomb)||paralyzed?'cooldown':'ready';
  const buffTime=activeBuff&&p.tripleShotsUntil>time?' · '+Math.ceil(p.tripleShotsUntil-time)+'s':'';
  const drain=index===0&&skill?.passiveSlot&&p.profile.activeForm==='wolf'&&p.hp>0?p.wolfDrainFeedback:null;
  const healing=drain?.amount>0&&time>=drain.start&&time<drain.until;
  const label=jackpot.active(p)&&index===1&&p.spin777?'Đang quay':jackpot.active(p)&&index===1&&p.win777?'E · Dùng':pokerPicking?pokerPickMeta.symbol+' '+pokerPickMeta.name+' · '+Math.ceil(p.pokerPick.until-time)+'s':pokerSpadeArmed?(time<p.pokerSpadeAttackUntil?'Đòn kế · '+Math.ceil(p.pokerSpadeAttackUntil-time)+'s':'Đang ra đòn'):paralyzed?'Tê liệt':bomb?'Bom · '+Math.ceil(remaining)+'s':index===1&&p.held==='bomb'?'Sẵn · 1 bom':recast?"E · "+(p.swordMark.until-time).toFixed(1)+"s":healing?(drain.amount<.005?'<0.01':'+'+statText(drain.amount))+' HP':p.pendingSkill?.index===index?'Đã nhận lệnh':skill.passiveSlot?'Nội tại':activeBuff?'Còn '+p.tripleShots+' đòn'+buffTime:remaining>0?Math.ceil(remaining)+' giây':'Sẵn sàng';
  if(slot.dataset.state!==state)slot.dataset.state=state;
  if(slot.lastElementChild.textContent!==label)slot.lastElementChild.textContent=label;
  if(slot.style.getPropertyValue('--cd-pct')!==cdPct+'%')slot.style.setProperty('--cd-pct',cdPct+'%');
 }
}
function chooseSkill(q,id){
 const s=passiveMap[id]
 if(!s||(s.requires&&!has(q,s.requires))||has(q,id)||q.profile.skills.length>=skillCount(q.profile))return false
 if(!availablePassives(q).includes(s))return false
 if(s.branch&&q.profile.heroClass===druidHero){
  const pf=q.profile,form=druidHero.forms[s.branch],before=maxHp(q)
  pf.lockedBranch=s.branch
  if(s.branch==="poison")venomFx("attune",q.x,q.y,54,q)
  if(s.basicRange)pf.branchBasic=druidHero.basic.map(m=>({...m,projectileRange:s.basicRange}))
  if(form){
   pf.activeForm=form.id
   pf.heroClass={...druidHero,...form}
   pf.skillReady=[0,0]
   if(q.hp>0)q.hp+=maxHp(q)-before
   q.stamina=Math.min(form.stamina,q.stamina+form.stamina-druidHero.stamina)
   q.pendingSkill=null
   q.combo=0
   if(q.act<6)action(q,1,0,q.a)
   q.morphUntil=time+.56
   vfxMorph(q,form.id)
   if(q===p){queue=0;initActiveHud()}
  }
 }
 q.profile.skills.push(id)
 if(q===p)refreshActiveHud()
 if(q===p&&id==='resupply')coreBurst('stock',q)
 if(id==='vigor'&&q.hp>0)q.hp=Math.min(maxHp(q),q.hp+vigorBonus(q.profile.heroClass))
 if(q===p){sfxPassivePick();notify('Đã học '+s.name);refreshHud();showChoices()}
 return true
}
const canChoosePassive=()=>!previewRank&&(matchMode==='practice'||time<360)&&p.hp>0&&p.profile.skills.length<skillCount(p.profile);
const practicePager=document.getElementById('practicePager'),practicePageLabel=document.getElementById('practicePageLabel'),practicePrev=document.getElementById('practicePrev'),practiceNext=document.getElementById('practiceNext')
let practicePage=0,practicePageSlot=-1
practicePrev.onclick=()=>{if(choosing&&!pause&&matchMode==='practice'&&practicePage>0){practicePage--;showChoices()}}
practiceNext.onclick=()=>{if(choosing&&!pause&&matchMode==='practice'&&!practiceNext.disabled){practicePage++;showChoices()}}
function passiveOffer(q){
 const choices=availablePassives(q)
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(simulationRandom()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 return choices.slice(0,3)
}
function showChoices(){
 if(!p)return
 choosing=canChoosePassive()
 ui.choose.hidden=!choosing
 practicePager.hidden=true
 if(!choosing)return
 ui.hint.textContent='Cấp '+profiles[0].level+' · Chọn 1 nâng cấp ('+(profiles[0].skills.length+1)+'/5)'
 ui.choices.replaceChildren()
 const pf=p.profile
 let pool
 if(matchMode==='practice'){
  const choices=availablePassives(p).slice().sort((a,b)=>Number(Boolean(b.heroClass))-Number(Boolean(a.heroClass)))
  if(practicePageSlot!==pf.skills.length){practicePageSlot=pf.skills.length;practicePage=0}
  const pages=Math.max(1,Math.ceil(choices.length/3))
  practicePage=Math.max(0,Math.min(practicePage,pages-1))
  pool=choices.slice(practicePage*3,practicePage*3+3)
  practicePager.hidden=pages<=1
  practicePageLabel.textContent='Lõi hợp lệ · '+(practicePage+1)+'/'+pages
  practicePrev.disabled=practicePage===0;practiceNext.disabled=practicePage===pages-1
 }else{
  if(!pf.offer||pf.offer.slot!==pf.skills.length){
   pf.offer={slot:pf.skills.length,options:passiveOffer(p)}
  }
  pool=pf.offer.options
 }
 const slot=pf.skills.length,mode=matchMode,offer=pf.offer,page=practicePage
 pool.slice(0,3).forEach((s,i)=>{
  const btn=document.createElement('button'),name=document.createElement('strong'),tag=document.createElement('em'),desc=document.createElement('span')
  if(s.minLevel>pf.level){btn.disabled=true;btn.title='Cần cấp '+s.minLevel}
  btn.className='pick';btn.dataset.passive=s.id;btn.dataset.tier=s.heroClass?'class':'common';btn.style.setProperty('--skill-accent',s.accent)
  if(s.cardDesc&&!btn.disabled)btn.title=s.desc
  name.textContent=s.name;tag.className='pick-tag';btn.dataset.tag=s.tag;tag.textContent=keyName(binds['pick'+(i+1)][0])+' · '+s.tag;desc.textContent=(btn.disabled?btn.title+' · ':'')+(s.cardDesc||s.desc)
  btn.append(name,tag);btn.insertAdjacentHTML('beforeend',skillIcon(s.id));btn.append(desc)
  btn.onclick=()=>timedInput(()=>{
   if(!choosing||pause||p?.profile!==pf||pf.skills.length!==slot||matchMode!==mode||!canChoosePassive())return
   if(mode==='ffa'?(pf.offer!==offer||offer.options[i]!==s):(practicePage!==page||ui.choices.children[i]?.dataset.passive!==s.id))return
   chooseSkill(p,s.id)
  })
  ui.choices.append(btn)
 })
}
function gainXP(q,n){
 const pf=q.profile,old=pf.level,oldMax=maxHp(q)
 if(pf.level===15)return
 pf.xp+=n
 while(pf.level<15&&pf.xp>=needed(pf)){pf.xp-=needed(pf);pf.level++}
 if(pf.level===15){pf.xp=0;pf.foragerQuarters=pf.catchupQuarters=pf.damageXpRemainder=0}
 if(pf.level!==old&&q.hp>0){
  const delta=maxHp(q)-oldMax;
  if(delta>0)q.hp=Math.min(maxHp(q),q.hp+delta);
  vfxLevelUp(q);
 }
 if(q===p){
  if(old!==pf.level)notify('Lên cấp '+pf.level+'!')
  refreshHud();if(choosing&&old!==pf.level)showChoices()
 }else while(pf.skills.length<skillCount(pf)){
  const option=botChooseCore(q,passiveOffer(q))
  if(!option||!chooseSkill(q,option.id))break
 }
}
function gainDamageXP(q,dealt){
 if(matchMode!=='ffa'){gainXP(q,Math.round(dealt));return}
 if(!(dealt>0)||!Number.isFinite(dealt)||q.profile.level===15)return
 const pf=q.profile,total=(pf.damageXpRemainder||0)+dealt,n=Math.floor((total+1e-9)/2)
 pf.damageXpRemainder=Math.max(0,total-n*2)
 if(n)gainXP(q,n)
}
function loseLevel(q){
 q.wolfDrainFeedback=null
 wild.clear(q)
 q.venom=q.bleed=null
 const pf=q.profile,old=pf.level,total=totalXp(pf),lost=deathXpLoss(pf),used=pf.reserveXp
 pf.reserveXp=0;pf.foragerQuarters=pf.catchupQuarters=0
 let rem=Math.max(0,total-lost),lv=1
 while(lv<15&&rem>=needed({level:lv})){rem-=needed({level:lv});lv++}
 pf.level=lv;pf.xp=lv===15?0:rem
 q.hp=Math.min(q.hp,maxHp(q))
 if(q===p){notify('Bị hạ · Mất '+lost+' XP'+(used?' · Dự phòng bù '+used:'')+(old>pf.level?' (-'+(old-pf.level)+' cấp)':''));refreshHud()}
}
function syncFfaHeader(force=false){
 if(!p||!units.length||(!force&&String(score.textContent||'').startsWith('Lỗi game:')))return;
 const label=matchMode==='practice'
  ?'Luyện tập · '+p.profile.kills+' hạ gục · Cấp '+p.profile.level
  :'Hạng '+rankPlace(p)+'/'+units.length+' · '+p.profile.kills+' mạng · KDA '+kdaPoints(p).toFixed(2);
 if(score.textContent!==label)score.textContent=label;
}
function ffaResult(){
 const first=units.slice().sort(compareFighters)[0],winners=units.filter(q=>compareFighters(q,first)===0);
 const tie=winners.length>1;
 return {headline:tie?'Đồng hạng 1':fighterName(first)+' thắng',detail:(tie?winners.map(fighterName).join(', ')+' · ':'')+first.profile.kills+' mạng · KDA '+kdaPoints(first).toFixed(2)};
}
function standings(){
 syncFfaHeader();
 if(matchMode==='practice'){
  while(practiceLog.length&&time-practiceLog[0].t>5)practiceLog.shift();
  const lastDmg=practiceLog.length?practiceLog[practiceLog.length-1].dmg:0;
  const total=practiceLog.reduce((s,e)=>s+e.dmg,0);
  const span=practiceLog.length?Math.max(1,time-practiceLog[0].t):1;
  const dps=practiceLog.length?Math.round(total/span):0;
  g.save();
  g.translate(956,12);
  g.fillStyle='rgba(14,30,22,0.78)';
  g.strokeStyle='#a8986288';
  g.lineWidth=1.5;
  g.beginPath();g.roundRect(0,0,232,164,12);g.fill();g.stroke();
  g.font='bold 14px system-ui';g.fillStyle='#ffdc90';g.textAlign='left';
  g.fillText('LUYỆN TẬP · '+(units.length===2?'ĐẤU ĐƠN':'TỰ DO'),14,26);
  g.font='12px system-ui';g.fillStyle='#cdd8c2';
  const targetName=b?.profile.lockedBranch?practiceOpponents.get('druid:'+b.profile.lockedBranch)?.name||b.profile.heroClass.name:b?.profile.heroClass.name||'';
  g.fillText(targetName+' · Lv '+(b?.profile.level||1)+(bot?' · AI':' · Tắt AI'),14,45,204);
  const rows=[['Đòn vừa rồi',damageText(lastDmg)],['Tổng 5 giây',damageText(total)],['DPS',String(dps)],['Lần gây ST / 5s',String(practiceLog.length)]];
  rows.forEach(([k,v],i)=>{
   const ry=70+i*24;
   g.font='13px system-ui';g.fillStyle='#cdd8c2';g.textAlign='left';g.fillText(k,14,ry);
   g.font='bold 14px system-ui';g.fillStyle=i===2?'#8bffb8':'#fff4dd';g.textAlign='right';g.fillText(v,218,ry);
  });
  g.restore();
  return;
 }
 paintRanks(g,956,12,held('standings'),(touchActive?'BXH':keyName(binds.standings[0])))
}
const rankSheet=document.createElement('canvas')
rankSheet.width=236;rankSheet.height=402
const rankCtx=rankSheet.getContext('2d')
let lastRanks=''
rankSheet.addEventListener('contextrestored',()=>{lastRanks=''})
function drawStandings(){
 if(matchMode==='practice')return standings()
 syncFfaHeader()
 const expanded=held('standings'),shortcut=(touchActive?'BXH':keyName(binds.standings[0]))
 let key=expanded+'|'+shortcut+'|'+units.indexOf(p)
 for(const q of units){
  const pf=q.profile
  key+=';'+pf.kills+','+pf.deaths+','+pf.assists+','+pf.level+','+pf.heroClass.tone+','+(q.hp>0)
 }
 if(lastRanks!==key){
  rankCtx.clearRect(0,0,rankSheet.width,rankSheet.height)
  paintRanks(rankCtx,2,2,expanded,shortcut)
  lastRanks=key
 }
 const h=81+(expanded?units.length:Math.min(5,units.length))*20
 g.drawImage(rankSheet,0,0,236,h,954,10,236,h)
}
function paintRanks(g,x,y,expanded,shortcut){
 g.save();
 g.translate(x,y);
 g.fillStyle='rgba(14,30,22,0.74)';
 g.strokeStyle='#a8986288';
 g.lineWidth=1.5;
 const sorted=units.slice().sort(compareFighters)
 const rows=expanded?sorted:sorted.slice(0,5)
 g.beginPath();g.roundRect(0,0,232,77+rows.length*20,12);g.fill();g.stroke();
 g.font='bold 13.5px system-ui';g.fillStyle='#ffdc90';g.textAlign='left';
 g.fillText('XẾP HẠNG · '+units.filter(q=>q.hp).length+'/'+units.length,14,24);
 g.font='bold 11.5px system-ui';g.fillStyle='#c4d4b6';g.textAlign='right';
 g.textAlign='left';g.fillText('Đấu sĩ',29,42);g.textAlign='right';g.fillText('K/D/A',219,42);g.fillText('KDA',152,42);
 g.fillStyle='#c4d4b6';g.textAlign='center'
 g.fillText(expanded?'Thả '+shortcut+' để thu gọn':'Giữ '+shortcut+' để xem tất cả',116,65+rows.length*20,216)
 rows.forEach((q,i)=>{
  const ry=64+i*20;
  if(q===p){g.fillStyle='#2a543daa';g.beginPath();g.roundRect(8,ry-14,216,19,6);g.fill();}
  g.fillStyle=q.profile.heroClass.tone||'#fff4dd';
  g.beginPath();g.arc(19,ry-5,4,0,Math.PI*2);g.fill();
  g.font=(q===p?'bold ':'')+'13px system-ui';
  g.fillStyle=leads(q)?'#ffcf61':q===p?'#8bffb8':'#fff4dd';
  g.textAlign='left';
  g.fillText(rankPlace(q)+'. '+fighterName(q)+' · Lv'+q.profile.level,29,ry,85);
  g.textAlign='right';
  g.fillText(kdaPoints(q).toFixed(2),152,ry,38);
  g.fillText(q.profile.kills+'/'+q.profile.deaths+'/'+(q.profile.assists||0),219,ry,62);
 });
 g.restore();
}
function minimap(){
 g.save();g.translate(16,54)
 const s=Math.min(180/W,120/H)
 g.fillStyle='#14271f';g.beginPath();g.roundRect(-5,-5,190,130,10);g.fill()
 g.strokeStyle='#f4d693';g.lineWidth=2;g.stroke()
 g.imageSmoothingEnabled=false;g.drawImage(radar,0,0,W*s,H*s)
 if(matchMode==='ffa'){
  g.fillStyle='#242939b8';g.beginPath();g.rect(0,0,W*s,H*s)
  g.rect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s);g.fill('evenodd')
  g.lineWidth=1.5;g.strokeStyle='#fff3b3'
  g.strokeRect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s)
 }
 g.beginPath();g.rect(0,0,W*s,H*s);g.clip()
 g.strokeStyle='#ffffffc9';g.lineWidth=1;g.strokeRect(camX*s/T,camY*s/T,1200*s/T,800*s/T)
 for(const q of units)if(q!==p&&q.hp&&visible(q,p)){
  g.fillStyle='#112522';g.beginPath();g.arc(q.x*s/T,q.y*s/T,(leads(q)?4.4:3.7),0,Math.PI*2);g.fill();
  g.fillStyle=matchMode==='practice'?'#6ee7ff':leads(q)?'#ffcf61':'#ff8265';
  g.beginPath();g.arc(q.x*s/T,q.y*s/T,(leads(q)?3.2:2.6),0,Math.PI*2);g.fill()
 }
 wild.radarMarks(s)
 g.translate(p.x*s/T,p.y*s/T)
 for(const [radius,color] of [[6,'#112522'],[4.5,'white'],[3,p.hp?'#36f693':'#ff765c']]){
  g.fillStyle=color;g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fill()
 }
 g.restore()
}
function clock(){
 minimap();drawStandings()
 if(matchMode==='practice'||time<360)drawBattleNotices()
 g.save()
 g.fillStyle='rgba(14,30,22,0.86)'
 const phaseColor=matchMode==='practice'?'#82ebd5':time<120?'#a8e85e':time<300?'#ffcf54':'#e082ff'
 g.strokeStyle=phaseColor+'aa';g.lineWidth=1.8
 g.beginPath();g.roundRect(488,12,224,39,10);g.fill();g.stroke()
 g.fillStyle=matchMode==='practice'?'#d8fff6':'#fff4ce';g.font='bold 18.5px system-ui';g.textAlign='center'
 if(matchMode==='practice'){
  g.fillText(units.length===2?'Luyện tập · Đấu đơn':'Luyện tập · Tự do',600,38)
  g.restore()
  return
 }
 let n=Math.max(0,Math.ceil(360-matchWall-WALL_EPS))
 g.fillText(Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+'  ·  '+(time<120?'Bo mở':time<300?'Bo đang thu':'Bo cuối'),600,38)
 g.restore()
 if(matchWall-time>.1){g.fillStyle='#14271fea';g.fillRect(415,53,370,28);g.fillStyle='#fff4ce';g.font='16px system-ui';g.textAlign='center';g.fillText('Đang cập nhật diễn biến trận…',600,73)}
 if(time>=360){
  if(!matchEndSfxPlayed){matchEndSfxPlayed=true;sfxMatchEnd(rankPlace(p)===1)}
  drawFinalBoard()
 }
}

function reportBox(x,y,w,h,color,r=10,edge){
 g.fillStyle=color
 g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 if(edge){g.lineWidth=1.5;g.strokeStyle=edge;g.stroke()}
}
function reportText(text,x,y,size,color,align='left',width=1000,weight=700){
 g.textAlign=align;g.fillStyle=color;g.font=weight+' '+size+'px system-ui'
 g.fillText(text,x,y,width)
}
function reportCrown(x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale)
 g.beginPath();g.moveTo(-19,-9);g.lineTo(-8,-3);g.lineTo(0,-16);g.lineTo(8,-3);g.lineTo(19,-9);g.lineTo(14,9);g.lineTo(-14,9);g.closePath()
 g.fillStyle='#ffbd42';g.fill();g.lineWidth=2;g.strokeStyle='#fff1a2';g.stroke()
 reportBox(-14,11,28,3,'#ffe476',1)
 g.rotate(Math.PI/4);reportBox(-3,-3,6,6,'#b44120',1);g.restore()
}
function drawBattleNotices(){
 const r=battleRecord(p),b=r.banner,d=r.recap
 if(b&&time-b.at<1.85){
  const t=time-b.at
  g.save();g.translate(600,107)
  const scale=vfxReducedMotion?1:1+.14*Math.sin(Math.min(1,t/.24)*Math.PI)
  g.scale(scale,scale);g.globalAlpha=Math.min(1,(1.85-t)*3)
  const gold='#ffdc78'
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   for(let i=0;i<3;i++){
    const x=123-i*2,y=-21+i*13
    g.fillStyle=['#ffe891','#ffaf32','#e96622'][i]
    g.beginPath();g.moveTo(x,y);g.lineTo(x+62-i*14,y-9);g.lineTo(x+39-i*12,y+5);g.lineTo(x,y+8);g.fill()
   }
   g.restore()
  }
  reportBox(-131,-35,262,70,'#14291ff5',16,'#ffc154')
  reportText(b.title,0,-3,26,gold,'center',241,900)
  reportText(b.detail,0,22,16,'#fff9df','center',232)
  g.restore()
 }
 if(!d||time-d.at>=5.5)return
 const rows=d.rows.slice(0,3)
 if(d.rows.length>3)rows.push(['Nguồn khác',d.rows.slice(3).reduce((s,e)=>s+e[1],0)])
 const h=99+rows.length*26
 g.save();g.translate(18,277);g.globalAlpha=Math.min(1,(5.5-time+d.at)*3)
 reportBox(0,0,320,h,'#101f21f5',14,'#b0795c')
 reportText('TỬ TRẬN',16,25,14,'#ff9674')
 reportText(p.hp?'Đã hồi sinh':'Hồi sinh '+Math.max(0,p.dead-time).toFixed(1)+' s',304,25,14,'#ffe4b2','right')
 reportText(d.killer+' hạ bạn',16,52,21,'#fff7de','left',290,850)
 rows.forEach(([label,n],i)=>{
  const y=77+i*26
  reportBox(16,y+4,287*n/d.total,3,i?'#7f9994':'#ff8457',1)
  reportText(label,16,y,14,i?'#d4e1d8':'#ffbe92','left',238)
  reportText(damageText(n),304,y,15,'#fff','right')
 })
 reportText('8 giây cuối  ·  Đòn kết liễu ở đầu',16,h-10,13,'#abd0bd')
 reportText(damageText(d.total)+' HP',304,h-10,14,'#ffdb87','right')
 g.restore()
}
let victoryStart=null
function drawFinalBoard(){
 victoryStart??=performance.now()
 const sorted=units.slice().sort(compareFighters),first=sorted[0],tie=rankPlace(sorted[1])===1
 const cream='#fff7df',gold='#ffd370',mint='#84fac1',dim='#a2bfb4'
 const me=battleRecord(p),max=Math.max(1,...sorted.map(q=>battleRecord(q).damage))
 g.save()
 g.fillStyle='#061812df';g.fillRect(0,0,1200,800)
 reportBox(69,36,1062,657,'#102822',22,'#a58c51')
 reportBox(87,54,1026,83,'#203c30',14)
 reportCrown(135,95,1.35)
 reportText(tie?'ĐỒNG HẠNG 1':'MVP  /  '+first.profile.heroClass.name,180,83,15,gold)
 reportText(ffaResult().headline,179,119,31,cream,'left',283,900)
 const elapsed=(performance.now()-victoryStart)/1000
 const champions=tie?sorted.filter(q=>rankPlace(q)===1):[first]
 const champion=champions[Math.floor(elapsed/2.8)%champions.length]
 drawChampion(champion,elapsed)
 reportText('HẠNG CỦA BẠN',1088,83,14,dim,'right')
 reportText('#'+rankPlace(p)+' / '+units.length,1088,119,29,mint,'right',180,900)
 reportText('ĐẤU TRƯỜNG   /   06:00',870,83,14,dim,'right')
 reportText('Chuỗi tốt nhất   '+me.best,870,116,21,cream,'right')
 const columns=[['HẠNG',105],['ĐẤU SĨ',183],['TƯỚNG',335],['CẤP',548],['K / D / A',708],['SÁT THƯƠNG',927],['HỒI MÁU',1090]]
 columns.forEach(([label,x],i)=>reportText(label,x,165,14,dim,i<3?'left':'right'))
 sorted.forEach((q,i)=>{
  const pf=q.profile,r=battleRecord(q),y=190+i*26,rank=rankPlace(q)
  if(q===p||i%2===0)reportBox(87,y-18,1026,25,q===p?'#235744':'#17342d',5)
  const ink=q===p?mint:rank===1?gold:cream
  reportText('#'+rank,105,y,16,rank<=3?gold:dim)
  reportText(fighterName(q),183,y,16,ink)
  if(rank===1)reportCrown(288,y-5,.54)
  reportText(pf.heroClass.name,335,y,15,ink,'left',170,600)
  reportText(pf.level,548,y,15,ink,'right')
  reportText([pf.kills,pf.deaths,pf.assists].join(' / '),708,y,16,ink,'right')
  reportBox(745,y-9,104,6,'#091f1a',3)
  if(r.damage)reportBox(745,y-9,104*r.damage/max,6,q===p?mint:'#dfa358',3)
  reportText(damageText(r.damage),927,y,16,ink,'right')
  reportText(damageText(r.healing),1090,y,16,ink,'right')
 })
 reportBox(87,611,1026,65,'#0b201c',11)
 reportText('LÕI CỦA BẠN',104,649,14,gold)
 if(!p.profile.skills.length)reportText('Chưa chọn lõi',261,649,16,dim)
 p.profile.skills.forEach((id,i)=>{
  const x=251+170*i
  reportBox(x,624,161,39,'#25483a',8)
  reportText(passiveMap[id]?.name||id,x+80,649,15,cream,'center',150)
 })
 g.restore()
}

function drawChampion(q,elapsed){
 const hero=q.profile.heroClass,id=hero.id
 const t=vfxReducedMotion?.58:(elapsed%2.8)/2.8
 const peak=Math.sin(Math.PI*Math.min(1,t*2))
 const leap={frontliner:10,assassin:16,marksman:6,druid:8,wolf:15,bear:5}[id]||6
 const x=552,y=132-leap*peak
 const color={assassin:'#ff546b',marksman:'#66eaff',druid:'#91fc91',wolf:'#c8afff',bear:'#ff9054'}[id]||'#ffcd47'
 g.save();g.translate(x,130)
 g.fillStyle='#0b211b';g.beginPath();g.ellipse(0,0,39,5,0,0,7);g.fill()
 for(const side of [-1,1]){
  g.save();g.scale(side,1)
  for(let i=0;i<3;i++){
   const a=t*6.28+i*2.1
   g.save();g.translate(35+i*9+4*Math.cos(a),-24-i*13+6*Math.sin(a))
   g.fillStyle=i===1?'#fff6b0':color
   if(id==='druid'){
    g.rotate(a);g.beginPath();g.ellipse(0,0,3,8,0,0,7);g.fill()
   }else if(id==='marksman'){
    g.rotate(.32);g.fillRect(-1,-5-peak*7,2,23)
    g.beginPath();g.moveTo(-4,-4-peak*7);g.lineTo(0,-13-peak*7);g.lineTo(4,-4-peak*7);g.fill()
   }else if(id==='frontliner'||id==='bear'){
    g.rotate(a);g.fillRect(-3,-3,7,7)
   }else{
    g.rotate(id==='wolf'?.48:-.64);g.beginPath();g.moveTo(-3,9);g.lineTo(0,-12-peak*9);g.lineTo(2,6);g.fill()
   }
   g.restore()
  }
  g.restore()
 }
 g.restore()
 const act={frontliner:4,assassin:3,marksman:2,druid:3,bear:4,wolf:2}[id]||1
 const pose=t<.6?act:1,frame=pose===1?Math.floor((t-.6)*20):Math.min(7,Math.floor(t*14))
 const direction=id==='assassin'?Math.floor(t*8+2)%8:2
 if(hasCustomSprites(hero))drawCustomHeroAction(g,hero,pose,direction,frame,false,x,y,id==='druid'?96:79)
 else chiefCombo.draw(g,{profile:{heroClass:hero},act:pose,t:frame*.065,x,y,hp:1,a:Math.PI/2},2,0,true)
}
