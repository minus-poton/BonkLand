const effectsButton=document.getElementById('effectsMode')
const frameRate=document.getElementById('frameRate')
const effectsNames=['Đầy đủ','Tự động','Tiết kiệm']
let effectsMode=0,frameSeconds=0,frameCount=0,slowSeconds=0,fastSeconds=0
let resolutionDirty=true
window.addEventListener('resize',()=>{resolutionDirty=true})
function fitArenaResolution(){
 const displayWidth=c.clientWidth*(window.devicePixelRatio||1)
 const width=particleStride===3&&displayWidth>0?clamp(Math.ceil(displayWidth/60)*60,900,1200):1200
 if(c.width!==width){
  c.width=width
  c.height=width*2/3
 }
 resolutionDirty=false
}
function setEffects(mode){
 resolutionDirty=true
 effectsMode=mode
 effectsButton.textContent='Hiệu ứng · '+effectsNames[mode]
 particleStride=mode===2?3:1
 frameSeconds=frameCount=slowSeconds=fastSeconds=0
}
setEffects(1)
try{const mode=localStorage.getItem('bonkland.fx');if(mode!==null&&/^[012]$/.test(mode))setEffects(Number(mode))}catch{}
effectsButton.onclick=()=>{
 setEffects((effectsMode+1)%effectsNames.length)
 try{localStorage.setItem('bonkland.fx',effectsMode)}catch{}
}
function sampleFrames(dt){
 if(pause||document.hidden||dt<=0||dt>1||matchMode==='ffa'&&time>=360)return
 frameSeconds+=dt;frameCount++
 if(frameSeconds<1)return
 const fps=frameCount/frameSeconds
 frameRate.textContent=Math.round(fps)+' FPS'
 if(effectsMode===1){
  const previous=particleStride
  slowSeconds=fps<43?slowSeconds+frameSeconds:0
  fastSeconds=fps>55?fastSeconds+frameSeconds:0
  if(slowSeconds>=1){particleStride=Math.min(3,particleStride+1);slowSeconds=0}
  if(fastSeconds>=5){particleStride=Math.max(1,particleStride-1);fastSeconds=0}
  if(previous!==particleStride)resolutionDirty=true
 }
 frameSeconds=frameCount=0
}
function resetMatchClock(){
 frameSeconds=frameCount=slowSeconds=fastSeconds=0
 frameRate.textContent=''
 if(catchupJob!==null)clearTimeout(catchupJob)
 catchupJob=null;timedInputs=[];matchWall=0;wallStamp=ready?performance.now():null;last=wallStamp??0
}
function sampleWall(ms=performance.now()){
 if(wallStamp===null)wallStamp=ms
 if(ms>wallStamp){
  if(!pause)matchWall=matchMode==='ffa'?Math.min(360,matchWall+(ms-wallStamp)/1000):matchWall+(ms-wallStamp)/1000
  wallStamp=ms
 }
 if(matchMode==='ffa'&&360-matchWall<WALL_EPS)matchWall=360
}
function scheduleDrain(){
 if(catchupJob!==null)return
 catchupJob=setTimeout(()=>{catchupJob=null;try{sampleWall();drainMatch()}catch(err){haltMatch(err)}},0)
}
function timedInput(fn){
 if(!ready||delivering){fn();return}
 sampleWall()
 if(matchWall-time<=NORMAL_DT&&!timedInputs.length&&!(matchMode==='ffa'&&matchWall===360&&time<360)){
  delivering=true;try{fn()}finally{delivering=false};return
 }
 timedInputs.push({at:matchWall,fn,paused:pause});scheduleDrain()
}
function deliverInputs(){
 if(matchMode==='ffa'&&matchWall===360&&time<360&&360-time<WALL_EPS){time=360;showChoices()}
 while(timedInputs.length&&timedInputs[0].at<=time+WALL_EPS){
  const cmd=timedInputs.shift(),currentPause=pause;delivering=true;pause=cmd.paused
  try{cmd.fn()}finally{pause=currentPause;delivering=false}
 }
}
function drainMatch(normalFrameDt){
 deliverInputs()
 if(!timedInputs.length&&normalFrameDt>0&&normalFrameDt<=NORMAL_DT&&Math.abs(time+normalFrameDt-matchWall)<WALL_EPS&&time<matchWall){
  stepMatch(normalFrameDt)
 }else{
  const deadline=performance.now()+8;let steps=0
  const cap=matchMode==='ffa'?360:Infinity
  while(time+WALL_EPS<matchWall){
   const until=Math.min(matchWall,timedInputs[0]?.at??cap),gap=until-time
   const fixed=gap>NORMAL_DT
   while(time+WALL_EPS<until){
    const dt=fixed?Math.min(STEP_DT,until-time):until-time;stepMatch(dt);steps++
    if(steps>=120||performance.now()>=deadline){deliverInputs();if(time+WALL_EPS<matchWall)scheduleDrain();return}
   }
   deliverInputs()
  }
 }
 if(matchMode==='ffa'&&matchWall===360&&360-time<WALL_EPS)time=360
 deliverInputs()
}
function haltMatch(err){
 console.error(err);score.textContent='Lỗi game: '+err.message;g.resetTransform()
 if(catchupJob!==null)clearTimeout(catchupJob)
 catchupJob=null;timedInputs=[];pause=true;matchWall=time;wallStamp=performance.now()
}
let matchMode='practice'
let mouseAttackHeld=false,basicTapPending=false,mouseAttackEpoch=0
function clearMouseAttack(){mouseAttackHeld=false;basicTapPending=false;mouseAttackEpoch++}
function canAutoAttack(){return ready&&p?.hp>0&&!pause&&!document.hidden&&!document.getElementById('settings').open&&(matchMode==='practice'||time<360)}
function serviceHeldAttack(){
 if(!canAutoAttack()){if(mouseAttackHeld||basicTapPending)clearMouseAttack();return}
 if(!mouseAttackHeld&&!basicTapPending)return
 if(p.pendingSkill||p.shield>time||p.stunUntil>time||time+1e-7<p.basicWalkReadyAt)return
 if(p.act===1){basicTapPending=false;attack(p,playerAim());return}
 if((mouseAttackHeld||basicTapPending)&&p.act===5&&!p.activeMove?.dashRange&&p.t>=p.dur*.55-CONTACT_EPS){basicTapPending=false;attackFromDodge(p)}
}
const changeHeroBtn=document.getElementById('changeHero'),matchMenuBtn=document.getElementById('matchMenu');
const practiceLvlBtn=document.getElementById('practiceLvl'),practiceCdBtn=document.getElementById('practiceCd');
const practiceSetupBtn=document.getElementById('practiceSetup'),practiceConfigPanel=document.getElementById('practiceConfig');
const practiceOpponentEl=document.getElementById('practiceOpponent'),practiceCountEl=document.getElementById('practiceCount'),practicePlayerLevelEl=document.getElementById('practicePlayerLevel'),practiceEnemyLevelEl=document.getElementById('practiceEnemyLevel'),practiceBotEl=document.getElementById('practiceBot'),practiceApplyBtn=document.getElementById('practiceApply');
const defaultPractice=()=>({opponent:'frontliner',count:8,playerLevel:1,enemyLevel:1})
let practiceConfig=defaultPractice();
const practiceOpponents=new Map(HERO_LIST.map(h=>[h.id,{hero:h,branch:null,name:h.name}]));
for(const core of passiveSkills.filter(s=>s.branch&&s.heroClass==='druid')){
 practiceOpponents.set('druid:'+core.branch,{hero:druidHero,branch:core,name:'Druid · '+core.name})
}
for(const [id,entry] of practiceOpponents)practiceOpponentEl.append(new Option(entry.name,id));
for(const el of [practicePlayerLevelEl,practiceEnemyLevelEl])for(const level of [1,3,6,9,12,15])el.append(new Option('Cấp '+level,String(level)));
function syncPracticeEnemyLevel(){
 const min=practiceOpponents.get(practiceOpponentEl.value)?.branch?3:1;
 for(const option of practiceEnemyLevelEl.options)option.disabled=Number(option.value)<min;
 if(Number(practiceEnemyLevelEl.value)<min)practiceEnemyLevelEl.value=String(min)
}
practiceOpponentEl.onchange=syncPracticeEnemyLevel;
function openPracticeConfig(){
 practiceOpponentEl.value=practiceConfig.opponent;
 practiceCountEl.value=String(practiceConfig.count);
 practicePlayerLevelEl.value=String(practiceConfig.playerLevel);
 practiceEnemyLevelEl.value=String(practiceConfig.enemyLevel);
 practiceBotEl.checked=bot;
 syncPracticeEnemyLevel()
}
const pauseResumeBtn=document.getElementById('pauseResume'),pauseHeroBtn=document.getElementById('pauseHero');
const pauseResetBtn=document.getElementById('pauseReset'),pauseMenuBtn=document.getElementById('pauseMenu');
const lobbyAudioBtn=document.getElementById('lobbyAudio'),audioToggleBtn=document.getElementById('audioToggle');
const pauseMuteBtn=document.getElementById('pauseMute'),pauseVolInput=document.getElementById('pauseVol');
const endReplayBtn=document.getElementById('endReplay'),endHeroBtn=document.getElementById('endHero'),endMenuBtn=document.getElementById('endMenu');
const pauseBackground=Array.from(gameScreen.children).flatMap(el=>el.contains(ui.pauseOverlay)?Array.from(el.children).filter(child=>child!==ui.pauseOverlay):[el])
function syncPauseUI(){
 const visible=ready&&pause&&(matchMode==='practice'||time<360)
 if(typeof musicSetPaused==='function')musicSetPaused(visible)
 if(ui.pauseOverlay.hidden===!visible)return
 ui.pauseOverlay.hidden=!visible
 for(const el of pauseBackground)el.inert=visible
 if(visible){
  if(matchMode==='practice'&&!previewRank)openPracticeConfig();
  keys={};queue=0;clearMouseAttack();if(p)p.dashAttack=false
  if(!document.getElementById('settings').open)pauseResumeBtn.focus({preventScroll:true})
 }else if(ready&&!document.getElementById('settings').open)gameScreen.focus({preventScroll:true})
}
function setPaused(value,sound=true){
 sampleWall();pause=value
 if(value){wild.silence();clearTouch();clearMouseAttack()}
 if(value&&timedInputs.length)timedInput(gameBlur)
 syncPauseUI()
 if(sound)sfxUiPause(value)
}
ui.pauseOverlay.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const controls=Array.from(ui.pauseOverlay.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')).filter(el=>el.getClientRects().length)
 const first=controls[0],last=controls[controls.length-1]
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
})
function clearConfirms(){
 confirmResetUntil=confirmMenuUntil=confirmHeroUntil=0;
 reset.textContent='R · Trận mới';reset.classList.remove('confirming');
 changeHeroBtn.textContent='Đổi tướng';changeHeroBtn.classList.remove('confirming');
 matchMenuBtn.textContent='Menu';matchMenuBtn.classList.remove('confirming');
}
function guardButtonFocus(btn){
 if(!btn)return;
 btn.addEventListener('mousedown',e=>e.preventDefault());
}
for(const btn of [ai,reset,changeHeroBtn,matchMenuBtn,practiceLvlBtn,practiceCdBtn,practiceSetupBtn,practiceApplyBtn,pauseResumeBtn,pauseHeroBtn,pauseResetBtn,pauseMenuBtn,audioToggleBtn,pauseMuteBtn,endReplayBtn,endHeroBtn,endMenuBtn])guardButtonFocus(btn);
function focusGame(btn){btn?.blur?.();(pause&&!ui.pauseOverlay.hidden?pauseResumeBtn:gameScreen).focus({preventScroll:true})}
function handleMuteToggle(btn,inGame){
 const muted=sfxToggleMute();
 if(inGame&&ready)notify(muted?'Đã tắt âm thanh':'Đã bật âm thanh');
 if(inGame)focusGame(btn);
 else btn?.blur?.();
}
if(lobbyAudioBtn)lobbyAudioBtn.onclick=()=>handleMuteToggle(lobbyAudioBtn,false);
if(audioToggleBtn)audioToggleBtn.onclick=()=>handleMuteToggle(audioToggleBtn,true);
if(pauseMuteBtn)pauseMuteBtn.onclick=()=>handleMuteToggle(pauseMuteBtn,true);
if(pauseVolInput){
 pauseVolInput.oninput=e=>{sfxUnlock();sfxSetVolume(Number(e.target.value)/100)};
 pauseVolInput.onchange=e=>{sfxUnlock();sfxSetVolume(Number(e.target.value)/100);if(!sfxState().muted)sfxUiClick()};
}
sfxSyncUi();
function dealBotHeroes(count){
 if(matchMode!=='ffa')return Array(count).fill(heroClasses.frontliner)
 const roster=[]
 while(roster.length<count){
  const bag=HERO_LIST.slice()
  for(let i=bag.length-1;i>0;i--){
   const j=rnd(i+1);[bag[i],bag[j]]=[bag[j],bag[i]]
  }
  roster.push(...bag.slice(0,count-roster.length))
 }
 return roster
}
function restart(){
 if(matchMode==='ffa')bot=true
 ai.hidden=matchMode!=='practice'||Boolean(previewRank);ai.textContent=bot?'Tắt bot':'Bật bot'
 if(typeof announcerReset==='function')announcerReset()
 victoryStart=null;clearTouch();clearMouseAttack();resetVfx();practiceLog.length=0;practicePage=0;practicePageSlot=-1;matchEndSfxPlayed=false;clearConfirms();newWorld()
 const custom=matchMode==='practice'&&!previewRank
 const opponent=practiceOpponents.get(practiceConfig.opponent)
 const heroes=[selectedHeroClass,...(custom?Array(practiceConfig.count).fill(opponent.hero):dealBotHeroes(matchMode==='ffa'?15:8))]
 profiles=heroes.map((hero,i)=>{
  const pf=makeProfile(hero)
  if(custom)pf.level=i===0?practiceConfig.playerLevel:practiceConfig.enemyLevel
  return pf
 })
 units=profiles.map((profile,i)=>{
  const q=unit(0,profile)
  q.a=i===0?0:Math.PI
  q.dead=Infinity
  if(matchMode==='ffa'||i>1)q.inv=1.2
  return q
 })
 p=units[0];b=units[1]
 placeEntrants();wild.reset();piratePreview?.reset()
 if(custom&&opponent.branch)for(const q of units.slice(1))chooseSkill(q,opponent.branch.id)
 if(previewRank){p.profile.level=previewRank*3;p.combo=2;p.until=Infinity}
 practiceLvlBtn.hidden=practiceCdBtn.hidden=matchMode!=='practice'
 practiceSetupBtn.hidden=practiceConfigPanel.hidden=!custom
 if(ui.endActions)ui.endActions.hidden=true
 camera();queue=0;lastAttackClick=-1;keys={};fx=[];pause=false;syncPauseUI();syncFfaHeader(true);refreshHud();initActiveHud();showChoices();resetMatchClock();refreshTouch()
 if(typeof musicSetScene==='function')musicSetScene('match')
}
function resetGame(){windArt.reset();arrows.length=0;poisonSeeds.length=0;wins=[0,0];ui.notice.textContent="";restart()}
function requestReset(instant=false,btn=null){
 if(!ready)return;
 if(instant||matchMode==='practice'||time<5||time>=360||performance.now()<confirmResetUntil){
  sfxUiClick();clearConfirms();resetGame();focusGame(btn);return;
 }
 clearConfirms();
 confirmResetUntil=performance.now()+2600;
 reset.textContent='Bấm lại R · Xác nhận';
 reset.classList.add('confirming');
 sfxUiConfirm();
 notify('Bấm lại R trong 2,5 giây để tạo trận mới');
 focusGame(btn);
}
function requestExit(target,instant=false,btn=null){
 if(!instant&&matchMode==='ffa'&&time>=5&&time<360){
  const until=target==='heroes'?confirmHeroUntil:confirmMenuUntil;
  if(performance.now()>=until){
   clearConfirms();
   sfxUiConfirm();
   if(target==='heroes'){
    confirmHeroUntil=performance.now()+2600;
    changeHeroBtn.textContent='Xác nhận?';
    changeHeroBtn.classList.add('confirming');
    notify('Bấm lại Đổi tướng để rời trận hiện tại');
   }else{
    confirmMenuUntil=performance.now()+2600;
    matchMenuBtn.textContent='Xác nhận?';
    matchMenuBtn.classList.add('confirming');
    notify('Bấm lại Menu để thoát ra màn chọn chế độ');
   }
   focusGame(btn);return;
  }
 }
 sfxUiClick();
 clearConfirms();
 if(typeof announcerReset==='function')announcerReset()
 cancelAnimationFrame(matchFrame);wild.silence();poisonSeeds.length=0;quakeZones.length=0;
 clearTouch();clearMouseAttack();ready=false;
 keys={};
 pause=false;
 syncPauseUI();
 if(ui.endActions)ui.endActions.hidden=true;
 resetMatchClock();
 btn?.blur?.();
 gameScreen.hidden=true;
 if(target==='heroes')lobby.showHeroes(matchMode);
 else lobby.showModes();
 if(typeof musicSetScene==='function')musicSetScene('lobby');
}
reset.onclick=()=>{requestReset(false,reset)};
ai.onclick=()=>{if(!ready||choosing||pause||matchMode!=='practice'||previewRank)return;sfxUiClick();bot=!bot;ai.textContent=bot?'Tắt bot':'Bật bot';focusGame(ai)};
changeHeroBtn.onclick=()=>{requestExit('heroes',false,changeHeroBtn)};
matchMenuBtn.onclick=()=>{requestExit('modes',false,matchMenuBtn)};
practiceSetupBtn.onclick=()=>{
 if(!ready||matchMode!=='practice'||previewRank)return
 setPaused(true)
 practiceOpponentEl.focus({preventScroll:true})
};
practiceApplyBtn.onclick=()=>{
 if(!ready||!pause||matchMode!=='practice'||previewRank)return
 const opponent=practiceOpponents.get(practiceOpponentEl.value)
 const count=Number(practiceCountEl.value),playerLevel=Number(practicePlayerLevelEl.value),enemyLevel=Number(practiceEnemyLevelEl.value)
 const levels=[1,3,6,9,12,15]
 if(!opponent||![1,8].includes(count)||!levels.includes(playerLevel)||!levels.includes(enemyLevel)||opponent.branch&&enemyLevel<3)return
 practiceConfig={opponent:practiceOpponentEl.value,count,playerLevel,enemyLevel}
 bot=practiceBotEl.checked;ai.textContent=bot?'Tắt bot':'Bật bot';
 requestReset(true,practiceApplyBtn)
};
practiceLvlBtn.onclick=()=>{
 if(!ready||pause||matchMode!=='practice')return;
 sfxUiClick();
 if(p.profile.level<15){for(let k=0;k<3&&p.profile.level<15;k++)gainXP(p,needed(p.profile)-p.profile.xp);showChoices()}
 notify('Luyện tập · Cấp '+p.profile.level);
 focusGame(practiceLvlBtn);
};
practiceCdBtn.onclick=()=>{
 if(!ready||pause||matchMode!=='practice')return;
 sfxUiClick();
 p.swordMark=null;p.profile.skillReady=p.profile.heroClass.skills.map(()=>0);p.wolfHuntUntil=0;
 p.hp=maxHp(p);p.stamina=maxStamina(p);p.wolfDrainFeedback=null;
 p.rootUntil=p.stunUntil=0;p.venom=p.bleed=null;poisonSeeds.length=0;quakeZones.length=0;
 for(const u of units)if(u.hp>0){u.hp=maxHp(u);u.venom=u.bleed=null;u.rootUntil=u.stunUntil=0}
 practiceLog.length=0;refreshActiveHud();
 notify('Đã hồi chiêu & hồi đầy máu');
 focusGame(practiceCdBtn);
};
pauseResumeBtn.onclick=()=>{setPaused(false);focusGame(pauseResumeBtn)};
pauseHeroBtn.onclick=()=>{requestExit('heroes',true,pauseHeroBtn)};
pauseResetBtn.onclick=()=>{requestReset(true,pauseResetBtn)};
pauseMenuBtn.onclick=()=>{requestExit('modes',true,pauseMenuBtn)};
if(endReplayBtn)endReplayBtn.onclick=()=>{requestReset(true,endReplayBtn)};
if(endHeroBtn)endHeroBtn.onclick=()=>{requestExit('heroes',true,endHeroBtn)};
if(endMenuBtn)endMenuBtn.onclick=()=>{requestExit('modes',true,endMenuBtn)};
if(ui.pauseOverlay)ui.pauseOverlay.onclick=e=>{if(e.target===ui.pauseOverlay){setPaused(false);focusGame()}};
const held=id=>(id==='standings'&&touchRanksHeld)||binds[id].some(k=>keys[k])
function vector(){const x=+held('right')-held('left'),y=+held('down')-held('up');return x||y?[x,y]:touchMoveVector}
onkeydown=e=>{if(!ready)return;keys[e.code]=true;if(e.repeat)return
const id=Object.keys(binds).find(a=>binds[a].includes(e.code))
if(['up','down','left','right'].includes(id))queue=0
if(e.code==='KeyM'){handleMuteToggle(null,true);return}
if(!pause&&p.hp&&(matchMode==='practice'||time<360)){
 if(id==='attack'){basicInput();return}
 if(id==='item'){wild.use(p,aim(p,{x:mouse.x+camX,y:mouse.y+camY}));return}
}
const skillIndex=id==='skill1'?0:id==='skill2'?1:-1
if(skillIndex!==-1){
 requestSkill(p,skillIndex,playerAim(),false);
 return;
}
if(e.code==='KeyR'){requestReset(false);return}
if(matchMode==='ffa'&&time>=360)return;
if(e.code==='KeyP'){setPaused(!pause);return}
if(id==='dash')requestPlayerDash()
}
function requestPlayerDash(){
 if(!pause&&p.hp&&time>=p.rootUntil&&p.stamina>=1&&(p.activeMove?.mobileStomp||p.activeMove?.mobileCast)&&!p.hit&&!(p.stompDashDur>0)){
  if(time<p.stunUntil||time<p.paralyzeUntil)return
  wild.lowerShield(p)
  let [x,y]=vector();
  p.stompDashA=x||y?Math.atan2(y,x):touchActive?(touchAimAngle??p.a):aim(p,{x:mouse.x+camX,y:mouse.y+camY});
  p.stompDashT=0;p.stompDashDur=.27;
  if(!p.activeMove.mobileCast)p.a=p.stompDashA;
  p.stamina--;p.regen=time+(has(p,'dodge')?1.1:1.3);p.inv=Math.max(p.inv,.23);
  vfxDash(p);queue=0;return
 }
 if(!pause&&p.hp&&time>=p.rootUntil&&p.stamina>=1&&!(p.activeMove?.mobileCast&&p.stompDashDur>0)&&(p.act===1||(p.act>=2&&p.act<=4&&(!p.activeMove||p.hit&&!p.activeMove.rapid)))){
 if(time<p.stunUntil||time<p.paralyzeUntil)return
 wild.lowerShield(p)
 if(p.act>=2&&p.act<=4&&!p.hit)p.combo=p.act-2
 p.pendingSkill=null
 let [x,y]=vector();action(p,5,.27,x||y?Math.atan2(y,x):touchActive?(touchAimAngle??p.a):aim(p,{x:mouse.x+camX,y:mouse.y+camY}));p.stamina--;p.regen=time+(has(p,'dodge')?1.1:1.3);p.inv=.23;queue=0}}
onkeyup=e=>keys[e.code]=false;onblur=()=>{keys={};queue=0;clearTouch();clearMouseAttack();if(p)p.dashAttack=false}
c.onmousemove=e=>{let r=c.getBoundingClientRect();mouse={x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*800/r.height}
 if(ready&&p&&(p.profile.heroClass===druidHero||p.profile.activeForm)){
  const target=pointedEnemy({x:mouse.x+camX,y:mouse.y+camY})
  if(target){p.lastAim=aim(p,target);p.aimUntil=time+.45}
 }
}
c.onmousedown=e=>{if((matchMode==='ffa'&&time>=360)||!ready||(!p.hp&&!pause)||e.button)return;c.onmousemove(e);if(pause){setPaused(false);return}if(!touchActive)mouseAttackHeld=true;basicInput()}
function basicInput(){lastAttackClick=time;if(p.act===1){if(time+1e-7<p.basicWalkReadyAt)basicTapPending=true;else attack(p,playerAim())}else if(p.act===5&&!p.activeMove?.dashRange){if(p.t>=p.dur*.55)attackFromDodge(p);else if(!p.dashAttack)p.dashAttack=true;else queue=Math.min(2,queue+1);}else if(p.act>=2&&p.act<=4||p.act===8)queue=Math.min(2,queue+1)}
const gameKeyDown=onkeydown,gameKeyUp=onkeyup,gameBlur=onblur,gameMove=c.onmousemove,gameDown=c.onmousedown,gameAI=ai.onclick
onkeydown=e=>{
 if(settings.open||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return
 if(!ready){
  if(e.code==='KeyM'&&!e.repeat){e.preventDefault();handleMuteToggle(null,false)}
  return
 }
 if(pause&&e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();return}
 if(e.code==='KeyP'||e.code==='KeyR'||e.code==='KeyM'){
  if(ready)sampleWall();if(e.code==='KeyP'&&matchMode==='ffa'&&matchWall>=360)return;gameKeyDown(e);return
 }
 if(pause)return
 if(binds.standings.includes(e.code)&&(pause||matchMode!=='ffa'||time>=360))return
 const id=Object.keys(binds).find(id=>binds[id].includes(e.code))
 if(id)e.preventDefault()
 if(id?.startsWith('pick')){
  if(!e.repeat&&choosing)ui.choices.children[Number(id.slice(-1))-1]?.click()
  return
 }
 timedInput(()=>gameKeyDown(e))
}
onkeyup=e=>timedInput(()=>gameKeyUp(e));onblur=e=>{clearMouseAttack();timedInput(()=>gameBlur(e))}
window.addEventListener('mouseup',e=>{if(e.button!==0)return;const epoch=mouseAttackEpoch;timedInput(()=>{if(epoch===mouseAttackEpoch)mouseAttackHeld=false})})
window.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')clearMouseAttack()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearMouseAttack()})
c.onmousemove=e=>timedInput(()=>gameMove(e))
c.oncontextmenu=e=>e.preventDefault()
c.onmousedown=e=>{
 if(e.button===2){
  e.preventDefault()
  timedInput(()=>{if(ready&&!pause&&(matchMode==='practice'||time<360)){gameMove(e);wild.use(p,aim(p,{x:mouse.x+camX,y:mouse.y+camY}))}})
  return
 }
 if(ready&&pause&&!e.button){sampleWall();if(matchMode==='practice'||matchWall<360){gameDown(e);return}}
 const epoch=mouseAttackEpoch;timedInput(()=>{if(epoch===mouseAttackEpoch)gameDown(e)})
}
ai.onclick=e=>timedInput(()=>gameAI(e))
ui.active.onmousedown=e=>{
 const slot=e.target.closest('.active-skill')
 if(!slot||e.button)return
 e.preventDefault()
 const index=Array.from(ui.active.children).indexOf(slot)
 timedInput(()=>{if(ready)requestSkill(p,index,playerAim(true),true)})
}
function stepCombatFrame(dt){
 let rest=dt,count=0
 const end=time
 try{
  while(rest>0){
   time=end-rest
   let maxSlice=returnWaveSlice(rest);
   if(p?.hp&&(mouseAttackHeld||basicTapPending||queue>0)){
    const wait=p.act===1?p.basicWalkReadyAt-time:p.act>=2&&p.act<=4&&!p.activeMove?p.dur-p.t:p.act===5&&!p.activeMove?.dashRange?Math.max(p.basicWalkReadyAt-time,p.dur*.55-p.t):Infinity;
    if(wait>CONTACT_EPS)maxSlice=Math.min(maxSlice,wait)
   }
   const start=time,fighters=fighterEventTimes(maxSlice),projectiles=arrowEventTimes(maxSlice),times=[...fighters,...projectiles]
   const slice=count++<48?contactSlice(maxSlice,times):maxSlice
   const first=Math.min(...times),atFirst=at=>Math.abs(at-first)<=CONTACT_EPS
   const shared=first<=slice+CONTACT_EPS&&projectiles.some(atFirst)&&times.filter(atFirst).length>1
   const batch=shared?contactBatch(first,start):null
   time=end-rest+slice
   beginPoisonSeedMotion(start,time);
   if(batch){
    clashRedirectedLaps=null
    const prepared=prepareMeleeBatch(dueMelee(slice),slice,batch),remainder=new Map()
    advanceArrows(slice,batch);applyMeleeBatch(prepared);completeContactBatch(batch,slice,remainder);stepUnitsSlice(slice,remainder)
   }else{
    advanceArrows(slice);stepUnitsSlice(slice)
   }
   finishPoisonSeedMotion();
   if(p?.hp&&p.activeMove?.lance==='e'&&!p.activeMove.rideStopped&&p.t<lancerRideEnd){
    const [x,y]=vector()
    if(x||y){const desired=Math.atan2(y,x),diff=Math.atan2(Math.sin(desired-p.a),Math.cos(desired-p.a));p.a=p.lastMoveHeading=p.a+clamp(diff,-Math.PI*4/3*slice,Math.PI*4/3*slice)}
   }
   if(bot)for(const q of units)if(q!==p&&q.hp&&q.activeMove?.lance==='e'&&!q.activeMove.rideStopped&&q.t<lancerRideEnd)botSteerLancer(q,Math.min(slice,q.t))
   serviceHeldAttack();
   rest-=slice
  }
 }finally{time=end}
}
function stepMatch(dt){
 if(touchActive&&(!p.hp||pause||matchMode==='ffa'&&time>=360))clearTouch();
 if((mouseAttackHeld||basicTapPending)&&!canAutoAttack())clearMouseAttack();
 if(matchMode==='practice'||time<360){
  time=matchMode==='ffa'?Math.min(360,time+dt):time+dt;
  if(matchMode==='ffa'&&matchWall===360&&360-time<WALL_EPS)time=360;
  if(matchMode==='ffa')shrink();
  for(const q of units)if(time>=q.dead)revive(q);
  wild.tick(dt);forage(dt);updateItems(dt);
  stepCombatFrame(dt);
  piratePreview?.tick()
  beginPoisonSeedMotion(time,time);
  for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){let a=units[i],b=units[j],d=dist(a,b),sep=58*(bodyScale(a)+bodyScale(b))/2;if(a.hp&&b.hp&&d<sep&&!swordPassing(a)&&!swordPassing(b)){let angle=aim(a,b);shift(a,angle,(d-sep)/2);shift(b,angle,(sep-d)/2);bound(a);bound(b)}}
  finishPoisonSeedMotion();pruneQuakeZones();
  if(choosing!==canChoosePassive())showChoices();
  if(time>=noticeUntil&&ui.notice.textContent)ui.notice.textContent="";
  camera()
 }
}
function resetCanvasFrame(){
 if(resolutionDirty)fitArenaResolution()
 if(typeof g.reset==='function')g.reset();
 else{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.setLineDash([]);g.clearRect(0,0,c.width,c.height);}
 g.fillStyle='#83bd38';
 g.fillRect(0,0,c.width,c.height);
 if(c.width!==1200)g.scale(c.width/1200,c.height/800)
}
c.addEventListener('contextrestored',()=>{if(pics[0]?.complete)makeAtlas();if(nature?.naturalWidth)prepareFoliage();});
function loop(ms){matchFrame=requestAnimationFrame(loop);try{const normalDt=(ms-last)/1000;last=ms;sampleFrames(normalDt);sampleWall(ms);drainMatch(normalDt);
 updateVfx(pause?0:Math.min(Math.max(0,normalDt),0.05));
 if(pause||time>=360)wild.silence();
 refreshActiveHud();
 updateBattleMusic();
 resetCanvasFrame();
 world();
 drawArrows();
 piratePreview?.paint()
 drawAirVfx();wild.overlay();
 g.restore();drawVignette();g.textAlign="center";clock();drawReticle();
 syncPauseUI();refreshTouch()
 }catch(err){haltMatch(err)}}
const defaultBindings={
 up:['Lên','KeyW','ArrowUp'],down:['Xuống','KeyS','ArrowDown'],left:['Trái','KeyA','ArrowLeft'],right:['Phải','KeyD','ArrowRight'],
 attack:['Đánh','KeyJ','Numpad1'],item:['Dùng đồ','KeyK','Numpad2'],dash:['Lướt','ShiftLeft','Space','KeyL','Numpad3'],
 standings:['Giữ để xem bảng xếp hạng','Tab'],
 skill1:['Kỹ năng 1','KeyQ'],skill2:['Kỹ năng 2','KeyE'],pick1:['Nâng cấp 1','Digit1'],pick2:['Nâng cấp 2','Digit2'],pick3:['Nâng cấp 3','Digit3']
}
const defaults=()=>Object.fromEntries(Object.entries(defaultBindings).map(([id,row])=>[id,row.slice(1)]))
let binds=defaults(),capture=null
const byId=id=>document.getElementById(id)
const settings=byId('settings'),bindingList=byId('bindings'),feedback=byId('bindStatus')
const reserved=['KeyP','KeyM','KeyR','Escape','ControlLeft','ControlRight','MetaLeft','MetaRight','AltLeft','AltRight']
const keyName=k=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Shift trái',ShiftRight:'Shift phải',Backspace:'Backspace'}[k]||k.replace(/^Key|^Digit/,'').replace('Numpad','Num '))
try{
 const saved=JSON.parse(localStorage.getItem('bonkland.keys'))
 if(saved&&typeof saved==='object'&&!saved.standings){
  const used=new Set(Object.values(saved).flat())
  const candidates=['Tab',...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',letter=>'Key'+letter),...Array.from('0123456789',digit=>'Digit'+digit)]
  saved.standings=[candidates.find(k=>!reserved.includes(k)&&!used.has(k))]
 }
 const valid=Object.keys(binds).every(id=>Array.isArray(saved?.[id])&&saved[id].length>0&&saved[id].length<=5&&saved[id].every(k=>typeof k==='string'&&!reserved.includes(k)&&/^[A-Za-z0-9]+$/.test(k)))
 if(valid){
  const all=Object.keys(binds).flatMap(id=>saved[id])
  if(new Set(all).size===all.length){
   if(['ShiftLeft,Space,Backspace,KeyL,Numpad3','Backspace,ShiftLeft,KeyL,Numpad3'].includes(saved.dash.join())){
    const spaceOccupied=Object.keys(binds).some(id=>id!=='dash'&&saved[id].includes('Space'))
    saved.dash=binds.dash.filter(k=>k!=='Space'||!spaceOccupied)
    try{localStorage.setItem('bonkland.keys',JSON.stringify(saved))}catch{}
   }
   for(const id of Object.keys(binds))binds[id]=saved[id]
  }
 }
}catch{}
function syncLabels(){
 const labels={standings:keyName(binds.standings[0]),move:['up','left','down','right'].map(id=>keyName(binds[id][0])).join(' '),dash:binds.dash.slice(0,2).map(keyName).join(' / '),attack:'Trái / '+keyName(binds.attack[0]),item:'Phải / '+keyName(binds.item[0]),skills:[1,2].map(i=>keyName(binds['skill'+i][0])).join(' / ')}
 document.querySelectorAll('[data-hint]').forEach(el=>el.textContent=labels[el.dataset.hint])
 for(let i=0;i<2;i++)skillHotkeys[i]=keyName(binds['skill'+(i+1)][0])
 document.querySelectorAll('.active-skill kbd,.hero-kit-skill kbd').forEach((el,i)=>{if(el.textContent!=='◆')el.textContent=skillHotkeys[el.dataset.index]||el.textContent})
 Array.from(ui.choices.children).forEach((btn,i)=>btn.querySelector('em').textContent=keyName(binds['pick'+(i+1)][0])+' · '+btn.dataset.tag)
}
function drawBindings(){
 bindingList.replaceChildren()
 for(const [id,codes] of Object.entries(binds)){
  const row=document.createElement('div'),label=document.createElement('b')
  label.textContent=defaultBindings[id][0]
  row.append(label)
  if(id==='attack'||id==='item')row.append(id==='attack'?'Chuột trái':'Chuột phải')
  for(let i=0;i<Math.min(5,codes.length+1);i++){
   const btn=document.createElement('button')
   btn.textContent=codes[i]?keyName(codes[i]):'+'
   btn.setAttribute('aria-label',label.textContent+' · '+btn.textContent)
   btn.onclick=()=>{
    capture?.btn.classList.remove('listening')
    capture={id,i,btn}
    btn.classList.add('listening')
    feedback.textContent='Nhấn phím mới · Esc để hủy'+(codes.length>1&&codes[i]?' · Delete để bỏ':'')
   }
   row.append(btn)
  }
  bindingList.append(row)
 }
}
function saveBindings(){
 capture=null
 drawBindings();syncLabels()
 feedback.textContent='Đã lưu phím điều khiển'
 try{localStorage.setItem('bonkland.keys',JSON.stringify(binds))}catch{feedback.textContent='Chỉ áp dụng trong phiên này'}
}
function syncSound(){
 byId('volume').value=Math.round(sfxVolume*100)
 byId('levelText').textContent=byId('volume').value+'%'
 byId('muteSound').checked=sfxMuted
 if(typeof musicVolume==='number'){
  byId('musicVolume').value=Math.round(musicVolume*100)
  byId('musicLevelText').textContent=byId('musicVolume').value+'%'
 }
}
let resumeSettings=false
for(const btn of document.querySelectorAll('[data-settings]'))btn.onclick=()=>{
 resumeSettings=ready&&!pause
 if(resumeSettings){sampleWall();pause=true;wild.silence()}
 gameBlur();capture=null;feedback.textContent='Chọn phím để đổi hoặc bấm + để thêm.'
 byId('graphics').value=effectsMode
 syncSound();drawBindings();settings.showModal();syncPauseUI()
}
byId('graphics').onchange=e=>{
 setEffects(Number(e.target.value))
 try{localStorage.setItem('bonkland.fx',effectsMode)}catch{}
}
byId('volume').oninput=e=>{sfxSetVolume(e.target.value/100);syncSound()}
byId('volume').onchange=()=>sfxUiClick()
if(byId('musicVolume'))byId('musicVolume').oninput=e=>{musicSetVolume(Number(e.target.value)/100);syncSound()}
byId('muteSound').onchange=e=>{sfxSetMuted(e.target.checked);syncSound()}
byId('resetKeys').onclick=()=>{binds=defaults();saveBindings()}
byId('closeSettings').onclick=()=>settings.close()
settings.onclose=()=>{
 capture=null
 if(resumeSettings&&ready){setPaused(false,false);focusGame()}
 else if(ready&&pause&&!ui.pauseOverlay.contains(document.activeElement))pauseResumeBtn.focus({preventScroll:true})
 resumeSettings=false
}
settings.onkeydown=e=>{
 e.stopPropagation()
 if(e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();return}
 if(!capture)return
 e.preventDefault()
 if(e.repeat)return
 const {id,i}=capture,k=e.code
 if(k==='Escape'){capture=null;drawBindings();feedback.textContent='Đã hủy';return}
 if(k==='Delete'&&binds[id].length>1&&binds[id][i])binds[id].splice(i,1)
 else{
  if(!k||reserved.includes(k)||k==='Delete'||e.ctrlKey||e.metaKey||e.altKey||k==='Unidentified'){feedback.textContent='Phím dành riêng. Hãy chọn phím khác.';return}
  const owner=Object.keys(binds).find(a=>binds[a].includes(k))
  if(owner&&binds[id][i]!==k){feedback.textContent='Đã dùng cho '+defaultBindings[owner][0];return}
  binds[id][i]=k
 }
 saveBindings()
}
syncLabels()

let piratePreview=null
const lobby=setupLobby(startMatch);

function startMatch(mode,hero,spin=0){
 matchMode=mode;
 practiceConfig=defaultPractice();
 bot=mode==='ffa';
 ai.textContent=bot?'Tắt bot':'Bật bot';
 selectedHeroClass=mode==='practice'&&hero===piratePreview?.hero?hero:heroClasses[hero.classId];
 const mh=document.getElementById('matchHero');
 mh.textContent=hero.name;
 mh.title=selectedHeroClass.label;
 mh.style.setProperty('--hero-tone',selectedHeroClass.tone||'#f3ba60');
 previewRank=spin;
 lobby.hide();
 gameScreen.hidden=false;
 resolutionDirty=true;
 gameScreen.focus();
 ready=true;
 sfxSyncUi();
 resetGame();
 matchFrame=requestAnimationFrame(loop);
}

const spinPreview=Number(new URLSearchParams(location.search).get('spin'));
async function loadBatch(list,load){
 let cursor=0
 async function worker(){
  while(cursor<list.length){
   const entry=list[cursor++]
   await load(entry)
   await yieldArt()
  }
 }
 await Promise.all(Array.from({length:3},worker))
}
async function prepareFighters(done){
 const sources={2:'pose2',3:'combo4',4:'combo8',6:'pose6',7:'pose7',8:'spin-v1'}
 if(!sourceArt){
  const sheets=[]
  for(const i of Object.keys(sources))sheets.push([pics,i,'pics'+i])
  for(let i=1;i<=8;i++)sheets.push([champ,i,'champ'+i])
  try{
   const loaded=[]
   await loadBatch(sheets,async ([target,i,name])=>{
    const img=new Image()
    img.decoding='async'
    img.src='assets/ready/'+name+'.webp?v=1'
    await img.decode()
    if(target===pics)await keepCombatSheet(img)
    done()
    loaded.push([target,i,img])
   })
   for(const [target,i,img] of loaded)target[i]=img
   return
  }catch(err){console.warn('Dùng bộ hình gốc',err)}
 }
 await Promise.all(Object.entries(sources).map(([i,name])=>new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=name+'.js'
  tag.onload=()=>pics[i].decode().then(resolve,reject)
  tag.onerror=reject
  document.head.append(tag)
 })))
 await matchHelmets()
 await prepareArt()
}
async function loadArena(){
 const previews=new Set([pics[1],...Object.values(heroSpriteRegistry).flatMap(v=>[v.base,v.actions[0],v.actions[1]]).filter(Boolean)])
 const combatSheets=new Set(HERO_LIST.flatMap(hero=>{
  const actions=heroSpriteRegistry[hero.id]?.actions
  return actions?[actions[1],actions[2],actions[3],actions[4],actions[6],actions[7]]:[]
 }))
 const images=[pics[0],pics[1],pics[5],nature,windSheet,...customSpriteImages]
 let count=0,lastPct=-1
 function done(){
  const pct=Math.floor(++count*100/(images.length+14))
  if(pct!==lastPct){lobby.progress(pct);lastPct=pct}
 }
 async function decodeSprite(img){
  try{await img.decode()}catch(err){
   const original=spriteOriginals.get(img)||img.src,uri=new URL(original,location.href)
   const candidates=spriteOriginals.has(img)?[original]:[]
   if(/^https?:$/.test(uri.protocol)){uri.searchParams.set('retry','1');candidates.push(uri.href)}
   let decoded=false,failure=err
   for(const src of candidates){
    try{img.src=src;await img.decode();decoded=true;break}catch(error){failure=error}
   }
   if(!decoded){
    const key=optionalSpriteIcons.get(img)
    if(!key)throw failure
    img.src=fallbackSkillIcon(key)
    await img.decode()
   }
  }
  if(combatSheets.has(img))await keepCombatSheet(img)
  done()
  if(previews.delete(img)&&!previews.size)lobby.preview(pics[1])
 }
 await loadBatch([pics[0],nature,pics[1],pics[5]],decodeSprite)
 await Promise.all([prepareFighters(done),prepareScene()])
 async function prepareScene(){
  makeAtlas()
  await yieldArt()
  prepareFoliage()
  await yieldArt()
  drawFloor()
  floorLeft=-1
  await yieldArt()
  const rest=images.filter(img=>![pics[0],nature,pics[1],pics[5]].includes(img))
  rest.sort((a,b)=>Number(previews.has(b))-Number(previews.has(a)))
  await loadBatch(rest,decodeSprite)
 }
 if(new URLSearchParams(location.search).has('pirate')){
  piratePreview=(await import('./pirate-preview.js?v=pirate-practice-2')).default
  await piratePreview.loaded
 }
 lobby.setArt(pics[1])
 if(piratePreview){
  startMatch('practice',piratePreview.hero)
  return
 }
 if([1,2,3].includes(spinPreview))startMatch('ffa',lobby.defaultHero,spinPreview)
}
loadArena().catch(error=>{
 console.error(error)
 lobby.showArtError()
})
