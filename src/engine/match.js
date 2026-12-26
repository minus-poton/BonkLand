const effectsButton=document.getElementById('effectsMode')
const frameRate=document.getElementById('frameRate')
const effectsNames=['Đầy đủ','Tự động','Tiết kiệm']
let effectsMode=0,frameSeconds=0,frameCount=0,slowSeconds=0,fastSeconds=0
function setEffects(mode){
 effectsMode=mode
 effectsButton.textContent='Hiệu ứng · '+effectsNames[mode]
 particleStride=mode===2?3:1
 frameSeconds=frameCount=slowSeconds=fastSeconds=0
}
try{setEffects(clamp(Number.parseInt(localStorage.getItem('bonkland.fx'))||0,0,2))}catch{}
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
  slowSeconds=fps<43?slowSeconds+frameSeconds:0
  fastSeconds=fps>55?fastSeconds+frameSeconds:0
  if(slowSeconds>=3){particleStride=Math.min(3,particleStride+1);slowSeconds=0}
  if(fastSeconds>=5){particleStride=Math.max(1,particleStride-1);fastSeconds=0}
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
const changeHeroBtn=document.getElementById('changeHero'),matchMenuBtn=document.getElementById('matchMenu');
const practiceLvlBtn=document.getElementById('practiceLvl'),practiceCdBtn=document.getElementById('practiceCd');
const pauseResumeBtn=document.getElementById('pauseResume'),pauseHeroBtn=document.getElementById('pauseHero');
const pauseResetBtn=document.getElementById('pauseReset'),pauseMenuBtn=document.getElementById('pauseMenu');
const lobbyAudioBtn=document.getElementById('lobbyAudio'),audioToggleBtn=document.getElementById('audioToggle');
const pauseMuteBtn=document.getElementById('pauseMute'),pauseVolInput=document.getElementById('pauseVol');
const endReplayBtn=document.getElementById('endReplay'),endHeroBtn=document.getElementById('endHero'),endMenuBtn=document.getElementById('endMenu');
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
for(const btn of [ai,reset,changeHeroBtn,matchMenuBtn,practiceLvlBtn,practiceCdBtn,pauseResumeBtn,pauseHeroBtn,pauseResetBtn,pauseMenuBtn,audioToggleBtn,pauseMuteBtn,endReplayBtn,endHeroBtn,endMenuBtn])guardButtonFocus(btn);
function focusGame(btn){btn?.blur?.();gameScreen.focus()}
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
 pauseVolInput.onchange=e=>{sfxUnlock();sfxSetVolume(Number(e.target.value)/100);if(!sfxState().muted)sfxUiClick();e.target.blur();gameScreen.focus()};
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
 resetVfx();practiceLog.length=0;matchEndSfxPlayed=false;clearConfirms();newWorld()
 const heroes=[selectedHeroClass,...dealBotHeroes(matchMode==='ffa'?15:8)]
 profiles=heroes.map(hero=>makeProfile(hero))
 units=profiles.map((profile,i)=>{
  const q=unit(0,profile)
  q.a=i===0?0:Math.PI
  q.dead=Infinity
  if(matchMode==='ffa'||i>1)q.inv=1.2
  return q
 })
 p=units[0];b=units[1]
 placeEntrants();wild.reset()
 if(previewRank){p.profile.level=previewRank*3;p.combo=2;p.until=Infinity}
 practiceLvlBtn.hidden=practiceCdBtn.hidden=matchMode!=='practice'
 if(ui.pauseOverlay)ui.pauseOverlay.hidden=true
 if(ui.endActions)ui.endActions.hidden=true
 camera();queue=0;lastAttackClick=-1;keys={};fx=[];pause=false;syncFfaHeader(true);refreshHud();initActiveHud();showChoices();resetMatchClock()
}
function resetGame(){arrows.length=0;wins=[0,0];ui.notice.textContent="";restart()}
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
 cancelAnimationFrame(matchFrame);wild.silence();
 ready=false;
 keys={};
 pause=false;
 if(ui.pauseOverlay)ui.pauseOverlay.hidden=true;
 if(ui.endActions)ui.endActions.hidden=true;
 resetMatchClock();
 btn?.blur?.();
 gameScreen.hidden=true;
 if(target==='heroes')lobby.showHeroes(matchMode);
 else lobby.showModes();
}
reset.onclick=()=>{requestReset(false,reset)};
ai.onclick=()=>{if(!ready||choosing)return;sfxUiClick();bot=!bot;ai.textContent=bot?'Tắt bot':'Bật bot';focusGame(ai)};
changeHeroBtn.onclick=()=>{requestExit('heroes',false,changeHeroBtn)};
matchMenuBtn.onclick=()=>{requestExit('modes',false,matchMenuBtn)};
practiceLvlBtn.onclick=()=>{
 if(!ready||matchMode!=='practice')return;
 sfxUiClick();
 if(p.profile.level<15){for(let k=0;k<3&&p.profile.level<15;k++)gainXP(p,needed(p.profile)-p.profile.xp);showChoices()}
 notify('Luyện tập · Cấp '+p.profile.level);
 focusGame(practiceLvlBtn);
};
practiceCdBtn.onclick=()=>{
 if(!ready||matchMode!=='practice')return;
 sfxUiClick();
 p.profile.skillReady=p.profile.heroClass.skills.map(()=>0);
 p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina;
 p.rootUntil=p.stunUntil=0;p.venom=p.bleed=null;
 for(const u of units)if(u.hp>0){u.hp=maxHp(u);u.venom=u.bleed=null;u.rootUntil=u.stunUntil=0}
 practiceLog.length=0;refreshActiveHud();
 notify('Đã hồi chiêu & hồi đầy máu');
 focusGame(practiceCdBtn);
};
pauseResumeBtn.onclick=()=>{pause=false;sfxUiPause(false);if(ui.pauseOverlay)ui.pauseOverlay.hidden=true;focusGame(pauseResumeBtn)};
pauseHeroBtn.onclick=()=>{requestExit('heroes',true,pauseHeroBtn)};
pauseResetBtn.onclick=()=>{requestReset(true,pauseResetBtn)};
pauseMenuBtn.onclick=()=>{requestExit('modes',true,pauseMenuBtn)};
if(endReplayBtn)endReplayBtn.onclick=()=>{requestReset(true,endReplayBtn)};
if(endHeroBtn)endHeroBtn.onclick=()=>{requestExit('heroes',true,endHeroBtn)};
if(endMenuBtn)endMenuBtn.onclick=()=>{requestExit('modes',true,endMenuBtn)};
if(ui.pauseOverlay)ui.pauseOverlay.onclick=e=>{if(e.target===ui.pauseOverlay){pause=false;sfxUiPause(false);ui.pauseOverlay.hidden=true;focusGame()}};
function vector(){return [+!!keys.KeyD-!!keys.KeyA,+!!keys.KeyS-!!keys.KeyW]}
onkeydown=e=>{if(!ready)return;keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(e.repeat)return;
if(e.code==='KeyW'||e.code==='KeyA'||e.code==='KeyS'||e.code==='KeyD')queue=0;
if(e.code==='KeyM'){handleMuteToggle(null,true);return}
const skillIndex=skillHotkeys.findIndex(key=>e.code==='Key'+key);
if(skillIndex!==-1){
 requestSkill(p,skillIndex,playerAim(),false);
 return;
}
if(e.code==='KeyR'){requestReset(false);return}
if(matchMode==='ffa'&&time>=360)return;
if(e.code==='KeyP'){pause=!pause;sfxUiPause(pause);return}
if(!pause&&!(p.shield>time)&&e.code==='Space'&&p.hp&&time>=p.rootUntil&&p.stamina>=1&&(p.act===1||(p.act>=2&&p.act<=4&&p.hit&&!p.activeMove?.rapid))){let [x,y]=vector();action(p,5,.27,x||y?Math.atan2(y,x):aim(p,{x:mouse.x+camX,y:mouse.y+camY}));p.stamina--;p.regen=time+(has(p,'dodge')?1.1:1.3);p.inv=.23;queue=0}}
onkeyup=e=>keys[e.code]=false;onblur=()=>{keys={};queue=0;if(p)p.dashAttack=false}
c.onmousemove=e=>{let r=c.getBoundingClientRect();mouse={x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*800/r.height}
 if(ready&&p&&(p.profile.heroClass===druidHero||p.profile.activeForm)){
  const target=pointedEnemy({x:mouse.x+camX,y:mouse.y+camY})
  if(target){p.lastAim=aim(p,target);p.aimUntil=time+.45}
 }
}
c.onmousedown=e=>{if((matchMode==='ffa'&&time>=360)||!ready||(!p.hp&&!pause)||e.button)return;c.onmousemove(e);if(pause){pause=false;sfxUiPause(false);return}lastAttackClick=time;if(p.act===1)attack(p,playerAim());else if(p.act===5&&!p.activeMove?.dashRange){if(p.t>=p.dur*.55)attackFromDodge(p);else if(!p.dashAttack)p.dashAttack=true;else queue=Math.min(2,queue+1);}else if(p.act>=2&&p.act<=4||p.act===8)queue=Math.min(2,queue+1)}
const gameKeyDown=onkeydown,gameKeyUp=onkeyup,gameBlur=onblur,gameMove=c.onmousemove,gameDown=c.onmousedown,gameAI=ai.onclick
onkeydown=e=>{
 if(e.code==='KeyP'||e.code==='KeyR'||e.code==='KeyM'){
  if(ready)sampleWall();if(e.code==='KeyP'&&matchMode==='ffa'&&matchWall>=360)return;gameKeyDown(e);return
 }
 if(e.code==='Space'&&e.target.closest&&e.target.closest('button'))return
 if(e.code==='Space'&&ready)e.preventDefault()
 timedInput(()=>gameKeyDown(e))
}
onkeyup=e=>timedInput(()=>gameKeyUp(e));onblur=e=>timedInput(()=>gameBlur(e))
c.onmousemove=e=>timedInput(()=>gameMove(e))
c.oncontextmenu=e=>e.preventDefault()
c.onmousedown=e=>{
 if(e.button===2){
  e.preventDefault()
  timedInput(()=>{if(ready&&!pause&&(matchMode==='practice'||time<360)){gameMove(e);wild.use(p,aim(p,{x:mouse.x+camX,y:mouse.y+camY}))}})
  return
 }
 if(ready&&pause&&!e.button){sampleWall();if(matchMode==='practice'||matchWall<360){gameDown(e);return}}
 timedInput(()=>gameDown(e))
}
ai.onclick=e=>timedInput(()=>gameAI(e))
ui.active.onmousedown=e=>{
 const slot=e.target.closest('.active-skill')
 if(!slot||e.button)return
 e.preventDefault()
 const index=Array.from(ui.active.children).indexOf(slot)
 timedInput(()=>{if(ready)requestSkill(p,index,playerAim(true),true)})
}
function stepMatch(dt){
 if(matchMode==='practice'||time<360){
  time=matchMode==='ffa'?Math.min(360,time+dt):time+dt;
  if(matchMode==='ffa'&&matchWall===360&&360-time<WALL_EPS)time=360;
  if(matchMode==='ffa')shrink();
  for(const q of units)if(time>=q.dead)revive(q);
  wild.tick(dt);forage();updateItems(dt);advanceArrows(dt);stepUnits(dt);
  for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){let a=units[i],b=units[j],d=dist(a,b),sep=58*(bodyScale(a)+bodyScale(b))/2;if(a.hp&&b.hp&&d<sep){let angle=aim(a,b);shift(a,angle,(d-sep)/2);shift(b,angle,(sep-d)/2);bound(a);bound(b)}}
  if(choosing!==canChoosePassive())showChoices();
  if(time>=noticeUntil&&ui.notice.textContent)ui.notice.textContent="";
  camera()
 }
}
function resetCanvasFrame(){
 if(typeof g.reset==='function')g.reset();
 else{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.setLineDash([]);g.clearRect(0,0,c.width,c.height);}
 g.fillStyle='#83bd38';
 g.fillRect(0,0,c.width,c.height);
}
c.addEventListener('contextrestored',()=>{if(pics[0]?.complete)makeAtlas();if(nature?.naturalWidth)prepareFoliage();});
function loop(ms){matchFrame=requestAnimationFrame(loop);try{const normalDt=(ms-last)/1000;last=ms;sampleFrames(normalDt);sampleWall(ms);drainMatch(normalDt);
 updateVfx(pause?0:Math.min(Math.max(0,normalDt),0.05));
 if(pause||time>=360)wild.silence();
 refreshActiveHud();
 resetCanvasFrame();
 world();
 drawArrows();
 drawAirVfx();wild.overlay();
 g.restore();drawVignette();g.textAlign="center";clock();drawReticle();
 const hidePause=!(pause&&(matchMode==='practice'||time<360))
 if(ui.pauseOverlay&&ui.pauseOverlay.hidden!==hidePause)ui.pauseOverlay.hidden=hidePause
 }catch(err){haltMatch(err)}}
const lobby=setupLobby(startMatch);

function startMatch(mode,hero,spin=0){
 matchMode=mode;
 bot=mode==='ffa';
 ai.textContent=bot?'Tắt bot':'Bật bot';
 selectedHeroClass=heroClasses[hero.classId];
 const mh=document.getElementById('matchHero');
 mh.textContent=hero.name;
 mh.title=selectedHeroClass.label;
 mh.style.setProperty('--hero-tone',selectedHeroClass.tone||'#f3ba60');
 previewRank=spin;
 lobby.hide();
 gameScreen.hidden=false;
 gameScreen.focus();
 ready=true;
 sfxSyncUi();
 resetGame();
 matchFrame=requestAnimationFrame(loop);
}

const spinPreview=Number(new URLSearchParams(location.search).get('spin'));
async function prepareFighters(done){
 const sources={2:'pose2',3:'combo4',4:'combo8',6:'pose6',7:'pose7',8:'spin-v1'}
 if(!sourceArt){
  const sheets=[]
  for(const i of Object.keys(sources))sheets.push([pics,i,'pics'+i])
  for(let i=1;i<=8;i++)sheets.push([champ,i,'champ'+i])
  try{
   const loaded=await Promise.all(sheets.map(async ([target,i,name])=>{
    const img=new Image()
    img.decoding='async'
    img.src='assets/ready/'+name+'.webp?v=1'
    await img.decode()
    done()
    return [target,i,img]
   }))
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
 const images=[pics[0],pics[1],pics[5],nature,windSheet,...customSpriteImages]
 let count=0,lastPct=-1
 function done(){
  const pct=Math.floor(++count*100/(images.length+14))
  if(pct!==lastPct){lobby.progress(pct);lastPct=pct}
 }
 async function decodeSprite(img){
  try{await img.decode()}catch(err){
   if(!spriteOriginals.has(img))throw err
   img.src=spriteOriginals.get(img)
   await img.decode()
  }
  done()
  if(previews.delete(img)&&!previews.size)lobby.preview(pics[1])
 }
 const decoding=new Map(images.map(img=>[img,decodeSprite(img)]))
 const base=Promise.all([decoding.get(pics[1]),decoding.get(pics[5])])
 await Promise.all([...decoding.values(),base.then(()=>prepareFighters(done))])
 makeAtlas()
 prepareFoliage()
 lobby.setArt(pics[1])
 if([1,2,3].includes(spinPreview))startMatch('ffa',lobby.defaultHero,spinPreview)
}
loadArena().catch(error=>{
 console.error(error)
 lobby.showArtError()
})
