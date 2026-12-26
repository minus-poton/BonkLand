function skillIcon(id){
 const s=passiveMap[id];
 const src=s&&s.icon?resolveAssetUrl(s.icon):renderPassiveSplash(id);
 return '<img class="skill-art" alt="" src="'+src+'">';
}
function refreshHud(){
 kda()
 const pf=profiles[0]
 ui.level.textContent='Cấp '+pf.level
 ui.xp.textContent=pf.level===15?'Cấp tối đa':pf.xp+' / '+needed(pf)+' XP'
 ui.fill.style.width=(pf.level===15?100:100*pf.xp/needed(pf))+'%'
 const full=pf.level===15,bar=ui.fill.parentElement
 bar.setAttribute('aria-valuemax',full?100:needed(pf))
 bar.setAttribute('aria-valuenow',full?100:pf.xp)
 bar.setAttribute('aria-valuetext',ui.xp.textContent)
 ui.slots.replaceChildren()
 for(let i=0;i<5;i++){
  const item=document.createElement('span'),skill=skillList.find(s=>s.id===pf.skills[i])
  item.className='skill-slot'+(skill?'':' empty')
  item.innerHTML=skill?skillIcon(skill.id):'?';item.setAttribute('aria-label',skill?skill.name:'Ô nâng cấp cấp '+3*(i+1))
  if(skill)item.title=skill.desc
  ui.slots.append(item)
 }
}
function initActiveHud(){
 const skills=p.profile.heroClass.skills;
 ui.active.classList.toggle('has-icons',skills.some(s=>Boolean(s.icon)));
 ui.active.replaceChildren(...skills.map((skill,index)=>{
  const slot=document.createElement('div');
  slot.className='active-skill'+(skill.icon?' has-icon':'');
  const range=skill.dashRange??skill.projectileRange??(skill.range&&skill.range*1.78);
  const distance=range?' Tầm cơ bản '+range.toLocaleString('vi-VN',{maximumFractionDigits:2})+' đơn vị.':'';
  slot.title=skill.passiveSlot?skill.hint:skill.hint+distance+' Hồi chiêu '+skill.cooldown.toLocaleString('vi-VN')+' giây.';
  const key=document.createElement('kbd'),name=document.createElement('strong'),status=document.createElement('small');
  key.textContent=skill.passiveSlot?'◆':String(index+1);
  name.textContent=skill.name;
  if(skill.icon){
   const icon=document.createElement('img');
   icon.className='active-skill-icon';
   icon.alt='';
   icon.src=resolveAssetUrl(skill.icon);
   slot.append(key,icon,name,status);
  }else{
   slot.append(key,name,status);
  }
  return slot;
 }));
 refreshActiveHud();
}
function refreshActiveHud(){
 for(let index=0;index<ui.active.children.length;index++){
  const slot=ui.active.children[index];
  const skill=p.profile.heroClass.skills[index];
  const activeBuff=skill&&skill.buffShots&&p.tripleShots>0&&p.tripleShotSkillIndex===index;
  const remaining=Math.max(0,p.profile.skillReady[index]-time);
  const state=activeBuff?'active':remaining>0?'cooldown':'ready';
  const label=p.pendingSkill?.index===index?'Đã nhận lệnh':skill.passiveSlot?'Nội tại':activeBuff?'Còn '+p.tripleShots+' đòn':remaining>0?Math.ceil(remaining)+' giây':'Sẵn sàng';
  if(slot.dataset.state!==state)slot.dataset.state=state;
  if(slot.lastElementChild.textContent!==label)slot.lastElementChild.textContent=label;
 }
}
function chooseSkill(q,id){
 const s=passiveMap[id]
 if(!s||(s.requires&&!has(q,s.requires))||has(q,id)||q.profile.skills.length>=skillCount(q.profile))return false
 if(!availablePassives(q).includes(s))return false
 if(s.branch&&q.profile.heroClass===druidHero){
  const pf=q.profile,form=druidHero.forms[s.branch],before=maxHp(q)
  pf.lockedBranch=s.branch
  if(form){
   pf.activeForm=form.id
   pf.heroClass={...druidHero,...form}
   pf.skillReady=[0,0]
   q.hp+=maxHp(q)-before
   q.stamina=Math.min(form.stamina,q.stamina+form.stamina-druidHero.stamina)
   q.pendingSkill=null
   q.combo=0
   if(q.act<6)action(q,1,0,q.a)
   q.morphUntil=time+.56
   if(q===p){queue=0;initActiveHud()}
  }
 }
 q.profile.skills.push(id)
 if(id==='vigor')q.hp=Math.min(maxHp(q),q.hp+vigorBonus(q.profile.heroClass))
 if(q===p){notify('Đã học '+s.name);refreshHud();showChoices()}
 return true
}
const canChoosePassive=()=>!previewRank&&time<360&&p.hp>0&&p.profile.skills.length<skillCount(p.profile);
function showChoices(){
 if(!p)return
 choosing=canChoosePassive()
 ui.choose.hidden=!choosing
 if(!choosing)return
 ui.hint.textContent='Cấp '+profiles[0].level+' · Chọn 1 nâng cấp ('+(profiles[0].skills.length+1)+'/5)'
 ui.choices.replaceChildren()
 const pool=availablePassives(p)
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 pool.slice(0,3).forEach(s=>{
  const btn=document.createElement('button'),name=document.createElement('strong'),tag=document.createElement('em'),desc=document.createElement('span')
  btn.className='pick';btn.dataset.tier=s.heroClass?'class':'common';btn.style.setProperty('--skill-accent',s.accent)
  name.textContent=s.name;tag.className='pick-tag';tag.textContent=s.tag;desc.textContent=s.desc
  btn.append(name,tag);btn.insertAdjacentHTML('beforeend',skillIcon(s.id));btn.append(desc);btn.onclick=()=>timedInput(()=>{if(choosing&&!pause&&p.hp&&time<360)chooseSkill(p,s.id)});ui.choices.append(btn)
 })
 
}
function gainXP(q,n){
 const pf=q.profile,old=pf.level,oldMax=maxHp(q)
 if(pf.level===15)return
 pf.xp+=n
 while(pf.level<15&&pf.xp>=needed(pf)){pf.xp-=needed(pf);pf.level++}
 if(pf.level===15)pf.xp=0
 if(pf.level!==old&&q.hp>0){
  const delta=maxHp(q)-oldMax;
  if(delta>0)q.hp=Math.min(maxHp(q),q.hp+delta);
 }
 if(q===p){
  if(old!==pf.level)notify('Lên cấp '+pf.level+'!')
  refreshHud()
 }else while(pf.skills.length<skillCount(pf)){
  const pool=availablePassives(q);const option=pool[Math.floor(Math.random()*pool.length)]
  if(!option||!chooseSkill(q,option.id))break
 }
}
function loseLevel(q){
 const pf=q.profile,old=pf.level
 pf.level=Math.max(1,pf.level-3);pf.xp=0
 while(pf.skills.length>skillCount(pf)){const i=pf.skills.findLastIndex(id=>!passiveMap[id]?.persistOnDeath);if(i<0)break;pf.skills.splice(i,1)}
 q.hp=Math.min(q.hp,maxHp(q))
 if(q===p){notify('Bị hạ · Mất '+(old-pf.level)+' cấp');refreshHud()}
}
function syncFfaHeader(force=false){
 if(!p||!units.length||(!force&&String(score.textContent||'').startsWith('Lỗi game:')))return;
 const label='Hạng '+rankPlace(p)+'/'+units.length+' · '+p.profile.kills+' mạng · KDA '+kdaPoints(p).toFixed(2);
 if(score.textContent!==label)score.textContent=label;
}
function ffaResult(){
 const first=units.slice().sort(compareFighters)[0],winners=units.filter(q=>compareFighters(q,first)===0);
 const tie=winners.length>1;
 return {headline:tie?'Đồng hạng 1':fighterName(first)+' thắng',detail:(tie?winners.map(fighterName).join(', ')+' · ':'')+first.profile.kills+' mạng · KDA '+kdaPoints(first).toFixed(2)};
}
function standings(){syncFfaHeader();g.save();g.translate(966,12);g.fillStyle='#14271fea';g.beginPath();g.roundRect(0,0,220,210,12);g.fill();g.font='bold 15px system-ui';g.fillStyle='#ffdc90';g.textAlign='left';g.fillText('XẾP HẠNG · '+units.filter(q=>q.hp).length+'/9',14,24);units.slice().sort(compareFighters).slice(0,6).forEach((q,i)=>{g.fillStyle=leads(q)?'#ffcf61':'#fff4dd';g.fillText(rankPlace(q)+'. '+fighterName(q)+' · Lv '+q.profile.level,14,50+i*28);g.fillText(String(q.profile.kills),190,50+i*28)});g.restore()}
function minimap(){
 g.save();g.translate(16,54)
 const s=1.5
 g.fillStyle='#14271f';g.beginPath();g.roundRect(-5,-5,190,130,10);g.fill()
 g.strokeStyle='#f4d693';g.lineWidth=2;g.stroke()
 g.imageSmoothingEnabled=false;g.drawImage(radar,0,0,W*s,H*s)
 g.fillStyle='#242939b8';g.beginPath();g.rect(0,0,W*s,H*s)
 g.rect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s);g.fill('evenodd')
 g.lineWidth=1.5;g.strokeStyle='#fff3b3'
 g.strokeRect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s)
 g.beginPath();g.rect(0,0,W*s,H*s);g.clip()
 g.strokeStyle='#ffffffc9';g.lineWidth=1;g.strokeRect(camX*s/T,camY*s/T,1200*s/T,800*s/T)
 for(const q of units)if(q!==p&&q.hp&&visible(q,p)){g.fillStyle='#ff8265';g.beginPath();g.arc(q.x*s/T,q.y*s/T,2.5,0,Math.PI*2);g.fill()}
 g.translate(p.x*s/T,p.y*s/T)
 for(const [radius,color] of [[6,'#112522'],[4.5,'white'],[3,p.hp?'#36f693':'#ff765c']]){
  g.fillStyle=color;g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fill()
 }
 g.restore()
}
function clock(){
 minimap();standings()
 let n=Math.ceil(360-matchWall-WALL_EPS)
 g.fillStyle='#14271fea';g.fillRect(488,12,224,39);g.fillStyle='#fff4ce';g.font='bold 19px system-ui'
 g.fillText(Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+'  ·  '+(time<120?'Bo mở':time<300?'Bo đang thu':'Bo cuối'),600,38)
 if(matchWall-time>.1){g.fillStyle='#14271fea';g.fillRect(415,53,370,28);g.fillStyle='#fff4ce';g.font='16px system-ui';g.fillText('Đang cập nhật diễn biến trận…',600,73)}
 if(time>=360){
  g.fillStyle='#0c251cce';g.fillRect(0,0,1200,800);g.fillStyle='white';g.font='bold 32px system-ui'
  const result=ffaResult();g.fillText(result.headline,600,375)
  g.font='20px system-ui';g.fillText(result.detail,600,414);g.fillText('R · Trận mới',600,455)
 }
}
