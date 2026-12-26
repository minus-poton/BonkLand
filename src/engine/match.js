function resetMatchClock(){
 if(catchupJob!==null)clearTimeout(catchupJob)
 catchupJob=null;timedInputs=[];matchWall=0;wallStamp=ready?performance.now():null;last=wallStamp??0
}
function sampleWall(ms=performance.now()){
 if(wallStamp===null)wallStamp=ms
 if(ms>wallStamp){if(!pause)matchWall=Math.min(360,matchWall+(ms-wallStamp)/1000);wallStamp=ms}
 if(360-matchWall<WALL_EPS)matchWall=360
}
function scheduleDrain(){
 if(catchupJob!==null)return
 catchupJob=setTimeout(()=>{catchupJob=null;try{sampleWall();drainMatch()}catch(err){haltMatch(err)}},0)
}
function timedInput(fn){
 if(!ready||delivering){fn();return}
 sampleWall()
 if(matchWall-time<=NORMAL_DT&&!timedInputs.length&&!(matchWall===360&&time<360)){
  delivering=true;try{fn()}finally{delivering=false};return
 }
 timedInputs.push({at:matchWall,fn,paused:pause});scheduleDrain()
}
function deliverInputs(){
 if(matchWall===360&&time<360&&360-time<WALL_EPS){time=360;showChoices()}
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
  while(time+WALL_EPS<matchWall){
   const until=Math.min(matchWall,timedInputs[0]?.at??360),gap=until-time
   const fixed=gap>NORMAL_DT
   while(time+WALL_EPS<until){
    const dt=fixed?Math.min(STEP_DT,until-time):until-time;stepMatch(dt);steps++
    if(steps>=120||performance.now()>=deadline){deliverInputs();if(time+WALL_EPS<matchWall)scheduleDrain();return}
   }
   deliverInputs()
  }
 }
 if(matchWall===360&&360-time<WALL_EPS)time=360
 deliverInputs()
}
function haltMatch(err){
 console.error(err);score.textContent='Lỗi game: '+err.message;g.resetTransform()
 if(catchupJob!==null)clearTimeout(catchupJob)
 catchupJob=null;timedInputs=[];pause=true;matchWall=time;wallStamp=performance.now()
}
let matchMode='practice'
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
 resetMatchClock();resetVfx();newWorld()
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
 placeEntrants()
 if(previewRank){p.profile.level=previewRank*3;p.combo=2;p.until=Infinity}
 camera();queue=0;keys={};fx=[];pause=false;syncFfaHeader(true);refreshHud();initActiveHud();showChoices()
}
function resetGame(){arrows.length=0;wins=[0,0];ui.notice.textContent="";restart()}
reset.onclick=()=>{if(ready)resetGame()};ai.onclick=()=>{if(!ready||choosing)return;bot=!bot;ai.textContent=bot?'Tắt bot':'Bật bot'};
function vector(){return [+!!keys.KeyD-!!keys.KeyA,+!!keys.KeyS-!!keys.KeyW]}
onkeydown=e=>{if(!ready)return;keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(e.repeat)return;
if(/^(Digit|Numpad)[12]$/.test(e.code)){
 requestSkill(p,Number(e.code.slice(-1))-1,playerAim());
 return;
}
if(e.code==='KeyR')resetGame();if(time>=360)return;if(e.code==='KeyP')pause=!pause;
if(!pause&&e.code==='Space'&&p.hp&&time>=p.rootUntil&&p.stamina>=1&&(p.act===1||(p.act>=2&&p.act<=4&&p.hit&&!p.activeMove?.rapid))){let [x,y]=vector();action(p,5,.27,x||y?Math.atan2(y,x):aim(p,{x:mouse.x+camX,y:mouse.y+camY}));p.stamina--;p.regen=time+(has(p,'dodge')?1.1:1.3);p.inv=.23;queue=0}}
onkeyup=e=>keys[e.code]=false;onblur=()=>{keys={};queue=0;if(p)p.dashAttack=false}
c.onmousemove=e=>{let r=c.getBoundingClientRect();mouse={x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*800/r.height}
 if(ready&&p&&(p.profile.heroClass===druidHero||p.profile.activeForm)){
  const target=pointedEnemy({x:mouse.x+camX,y:mouse.y+camY})
  if(target){p.lastAim=aim(p,target);p.aimUntil=time+.45}
 }
}
c.onmousedown=e=>{if(time>=360||!ready||(!p.hp&&!pause)||e.button)return;c.onmousemove(e);if(pause){pause=false;return}if(p.act===1)attack(p,playerAim());else if(p.act===5&&!p.activeMove?.dashRange){if(p.t>=p.dur*.55)attackFromDodge(p);else if(!p.dashAttack)p.dashAttack=true;else queue=Math.min(2,queue+1);}else if(p.act>=2&&p.act<=4||p.act===8)queue=Math.min(2,queue+1)}
const gameKeyDown=onkeydown,gameKeyUp=onkeyup,gameBlur=onblur,gameMove=c.onmousemove,gameDown=c.onmousedown,gameAI=ai.onclick
onkeydown=e=>{
 if(e.code==='KeyP'||e.code==='KeyR'){
  if(ready)sampleWall();if(e.code==='KeyP'&&matchWall>=360)return;gameKeyDown(e);return
 }
 if(e.code==='Space'&&e.target.id==='matchMenu')return
 if(e.code==='Space'&&ready)e.preventDefault()
 timedInput(()=>gameKeyDown(e))
}
onkeyup=e=>timedInput(()=>gameKeyUp(e));onblur=e=>timedInput(()=>gameBlur(e))
c.onmousemove=e=>timedInput(()=>gameMove(e))
c.onmousedown=e=>{
 if(ready&&pause&&!e.button){sampleWall();if(matchWall<360){gameDown(e);return}}
 timedInput(()=>gameDown(e))
}
ai.onclick=e=>timedInput(()=>gameAI(e))
ui.active.onmousedown=e=>{
 const slot=e.target.closest('.active-skill')
 if(!slot||e.button)return
 const index=Array.from(ui.active.children).indexOf(slot)
 timedInput(()=>{if(ready)requestSkill(p,index,playerAim(true))})
}
function stepMatch(dt){
 if(time<360){time=Math.min(360,time+dt);if(matchWall===360&&360-time<WALL_EPS)time=360;shrink();for(const q of units)if(time>=q.dead)revive(q);forage();updateItems(dt);advanceArrows(dt);stepUnits(dt);for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){let a=units[i],b=units[j],d=dist(a,b),sep=58*(bodyScale(a)+bodyScale(b))/2;if(a.hp&&b.hp&&d<sep){let angle=aim(a,b);shift(a,angle,(d-sep)/2);shift(b,angle,(sep-d)/2);bound(a);bound(b)}}if(choosing!==canChoosePassive())showChoices();if(time>=noticeUntil)ui.notice.textContent="";camera()}
}
function loop(ms){matchFrame=requestAnimationFrame(loop);try{const normalDt=(ms-last)/1000;last=ms;sampleWall(ms);drainMatch(normalDt);
 updateVfx(pause?0:Math.min(Math.max(0,normalDt),0.05));
 refreshActiveHud();
 world();
 drawArrows();
 drawAirVfx();
 g.restore();drawVignette();g.textAlign="center";clock();if(pause&&time<360){g.fillStyle='#0c251ca8';g.fillRect(0,0,1200,800);g.fillStyle='white';g.font='bold 26px system-ui';g.fillText('Tạm dừng · Nhấp để tiếp tục',600,400)}
 }catch(err){haltMatch(err)}}
const lobby=setupLobby(startMatch);

function startMatch(mode,hero,spin=0){
 matchMode=mode;
 bot=mode==='ffa';
 ai.textContent=bot?'Tắt bot':'Bật bot';
 selectedHeroClass=heroClasses[hero.classId];
 document.getElementById('matchHero').textContent=hero.name;
 document.getElementById('matchHero').title=selectedHeroClass.label;
 previewRank=spin;
 lobby.hide();
 gameScreen.hidden=false;
 gameScreen.focus();
 ready=true;
 resetGame();
 matchFrame=requestAnimationFrame(loop);
}

document.getElementById('matchMenu').onclick=()=>{
 cancelAnimationFrame(matchFrame);
 ready=false;
 keys={};
 resetMatchClock();
 gameScreen.hidden=true;
 lobby.showModes();
};

const spinPreview=Number(new URLSearchParams(location.search).get('spin'));
Promise.all([...pics,nature,windSheet,...customSpriteImages].map(i=>i.decode()))
 .then(makeAtlas).then(matchHelmets).then(prepareArt).then(()=>{
  lobby.setArt(pics[1]);
  if([1,2,3].includes(spinPreview))startMatch('ffa',lobby.defaultHero,spinPreview);
 }).catch(error=>{
  console.error(error);
  lobby.showArtError();
 });
