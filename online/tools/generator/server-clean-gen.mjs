import fs from 'node:fs';
const d=new URL('./',import.meta.url);
let s=fs.readFileSync(new URL('projection-candidate.mjs',d),'utf8');
function r(a,b){if(s.split(a).length!==2)throw Error('expected one: '+a.slice(0,120)+' got '+(s.split(a).length-1));s=s.replace(a,b)}
function cut(a,b,replacement=''){const at=s.indexOf(a),end=s.indexOf(b,at+a.length);if(at<0||end<0||end<=at)throw Error('missing boundaries '+a+' → '+b);s=s.slice(0,at)+replacement+s.slice(end)}
// Explicit semantic presentation interface; no browser object impersonation.
cut('const noop=()=>{};','function randomStream(seed){',`
const noop=()=>{};
const matchMode='ffa',touchActive=false,mouseAttackHeld=false;let basicTapPending=false;
const vector=()=>[0,0],playerAim=()=>0,serviceHeldAttack=noop;
const sfxMaster=null,sfxVolume=0,sfxMuted=true;
const zeroSound=()=>false;
const sfxSlash=noop,sfxElectricArrow=noop,sfxBowBasic=noop,sfxTwinBow=noop,sfxReady=zeroSound,sfxWolfTear=zeroSound,sfxPassivePick=noop,sfxMatchEnd=noop,sfxWolfRush=noop,sfxCrimsonDash=noop,sfxSpin=noop,sfxSlam=noop,sfxHeal=noop,sfxLifesteal=noop,sfxMorph=noop,sfxPoisonSplash=noop,sfxThornCast=noop,sfxPull=noop,sfxWindPush=noop,sfxArrowImpact=noop,sfxBuff=noop,sfxDash=noop,sfxHit=noop,sfxKill=noop,sfxLevelUp=noop,sfxPickup=noop,sfxExplosion=noop,sfxMuzzle=noop,sfxArrowWall=noop,sfxRespawn=noop,sfxLand=noop;
const inView=()=>false,groveBurst=noop;
const eventBook=new WeakMap();
function emitEvent(kind,point,subject=null,data={},source=null){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
 for(const viewer of controllers.keys()){
  if(subject&&subject!==viewer&&!visible(subject,viewer))continue;
  if(subject!==viewer&&(!insideAt(point,cameraFor(viewer),220)||!subject&&tiles[cell(point)]===5&&cell(point)!==cell(viewer)))continue;
  let rec=eventBook.get(viewer);if(!rec){rec={seq:0,events:[]};eventBook.set(viewer,rec)}
  const safeData=source&&source!==viewer&&!visible(source,viewer)?{cue:'damage',amount:data.amount}:data;
  const event={seq:++rec.seq,kind,at:time,x:point.x,y:point.y,...(subject?{actor:'f'+units.indexOf(subject)}:{}),...safeData};
  rec.events.push(event);if(rec.events.length>160)rec.events.shift();
 }
}
function emitPrivate(viewer,kind,data={}){
 if(!controllers.has(viewer))return;
 let rec=eventBook.get(viewer);if(!rec){rec={seq:0,events:[]};eventBook.set(viewer,rec)}
 rec.events.push({seq:++rec.seq,kind,at:time,...data});if(rec.events.length>160)rec.events.shift();
}
function recentEvents(q){const rec=eventBook.get(q);return rec?rec.events.filter(e=>time-e.at<=1.5).map(e=>({...e})):[]}
const pirateArt={active:q=>q?.profile?.heroClass===pirateHero,fire:a=>emitEvent('firearm',a,null,{type:a.move.firearm,angle:a.angle}),stop:(a,d,hit)=>emitEvent('firearmStop',{x:a.x+a.dx*d,y:a.y+a.dy*d},null,{hit:!!hit}),tick:noop,swing:(q,i)=>emitEvent('heroSound',q,q,{key:'hook'+(i+1)})};
const swordArt={sound:(q,key)=>emitEvent('heroSound',q,q,{key})};
const lancerArt=swordArt,ninjaArt=swordArt;
const nearPlayer=()=>false;
const jadeArt={origin:(q,m)=>({id:m.projectileKind==='leaf'?(q.act===3?1:0):m.projectileKind==='poison_flask'?2:m.status?.type==='root'?3:4}),impact:(id,x,y,angle,source)=>emitEvent('jadeImpact',{x,y},null,{jadeId:id,angle},source)};
const pokerManArt={cardImpact:(x,y,angle,m)=>emitEvent('cardImpact',{x,y},null,{angle,card:m.pokerCard||''}),cardCast:(q)=>emitEvent('cardCast',q,q)};
let windArt;
const refreshHud=noop,showChoices=noop,refreshActiveHud=noop,refreshXpBar=noop,initActiveHud=noop,kda=noop,syncFfaHeader=noop,mapTerrain=noop;
`);
cut('function drawPoisonSeeds() {','const comboPullVictims=new WeakMap()');
cut('function drawArrows() {','const jackpot=(()=>{');
const jStart=s.indexOf(' function readyE(q){'),jEnd=s.indexOf(" const colors=['#ff4036'",jStart);
if(jStart<0||jEnd<0)throw Error('Jackpot extraction');
const logic=s.slice(jStart,jEnd).replace("if(q===p){destination();play(q,'E-slot')}","play(q,'E-slot')");
cut('const jackpot=(()=>{','const moves = {',`const jackpot=(()=>{
 const active=q=>q?.profile?.heroClass===jackpotHero;
 const {min,max}=Math;
 const names=['shield','banana-peel','magnet','sword','giant-mushroom','morph-charm','chicken','bomb'];
 const labels=['Khiên','Vỏ chuối','Nam châm','Kiếm','Nấm khổng lồ','Bùa biến hình','Đùi gà','Bom'];
 function play(q,key){if(key==='E-slot')emitPrivate(q,'heroSound',{key});else emitEvent('heroSound',q,q,{key})}
 ${logic}
 return {active,readyE,cast,tick,shown,absorb,resist,buff,play,reset:noop,explode:m=>emitEvent('jackpotExplosion',m)}
})()
`);
r("const c=document.querySelector('.arena canvas'),g=c.getContext('2d'),clamp=", 'const clamp=');
cut('const ui={level:document.querySelector','const makeProfile=');
cut("const kda=()=>{const el=document.getElementById('kda')",'const needed=');
r('function notify(s){ui.notice.textContent=s;noticeUntil=time+2.5}','function notify(s){if(p)emitPrivate(p,\'notice\',{text:String(s).slice(0,200)})}');
cut("const radar=document.createElement('canvas')","let foliage");
cut("const gameScreen=document.getElementById('matchScreen');","function runHeroHooks(");
cut('function worldScreenOffset(){','function statText(value){');
cut('function skillIcon(id){','function chooseSkill(q,id){');
cut('const canChoosePassive=()=>','function passiveOffer(q){');
cut('function showChoices(){','function gainXP(q,n){');
cut('function syncFfaHeader(force=false){','const battleRecords=new WeakMap()');
cut('function pointedEnemy(point){','function bowAimAngle(q,point){');
cut('function playerAim(fromBar=false,pickBow=true){','const playerActionAimInputs=new WeakMap()');
cut('function capturePlayerAimInput(angle){','function rememberPlayerActionAim(q,angle){',`
function capturePlayerAimInput(angle){return {angle}}
function playerAimInputAngle(input){return input?.angle??0}
`);
// VFX geometry/audio lives on client. Preserve the three exact animation state writes and emit typed cues instead.
cut('const vfxParticles = [];','const arenaBossSize = Object.freeze({',`
const vfxSlashes=[],VFX_LIMITS={slashes:48};const shakeX=0,shakeY=0;
function pushCapped(pool,item,limit){if(item?.style==='spentArrow')emitEvent('spentArrow',item,null,projectFields(item,['angle','color','life']))}
function resetVfx(){for(const q of controllers.keys())eventBook.delete(q)}
function vfxSlash(q,move){emitEvent('slash',q,q,{angle:q.a,move:projectFields(move,moveFields)})}
function vfxSlam(q,move){emitEvent('slam',q,q,{angle:q.a,move:projectFields(move,moveFields)})}
function vfxSpinSpark(q){emitEvent('spinSpark',q,q,{angle:q.a})}
function vfxHeal(q,n,rush){emitEvent('heal',q,q,{amount:n,rush:!!rush})}
function vfxLungeTrail(q,color){emitEvent('lungeTrail',q,q,{color})}
function vfxLifesteal(o,q,healed){emitEvent('lifesteal',q,q,{healed:!!healed})}
function wolfRushStart(q){emitEvent('wolfRush',q,q,{angle:q.a})}
function vfxMorph(q,formId){emitEvent('morph',q,q,{form:formId})}
function venomFx(kind,x,y,r,target=null){emitEvent('venom',{x,y},target?.profile?target:null,{effect:kind,radius:r})}
function vfxPoisonSplash(x,y,radius){emitEvent('poisonSplash',{x,y},null,{radius})}
function vfxThornCast(x,y,angle,kind){emitEvent('thornCast',{x,y},null,{angle,type:kind})}
function vfxPull(src,target){emitEvent('pull',target,target?.profile?target:null)}
function vfxWindPush(x,y,angle){emitEvent('windPush',{x,y},null,{angle})}
function vfxArrowImpact(x,y,angle,kind){emitEvent('arrowImpact',{x,y},null,{angle,type:kind})}
function vfxStatusTick(q,type){emitEvent('statusTick',q,q,{type})}
function vfxBuff(q,color){emitEvent('buff',q,q,{color})}
function vfxDash(q){emitEvent('dash',q,q,{angle:q.a})}
function vfxStepDust(q,boosted){/* derived from motion on client; do not broadcast high-frequency dust */}
function vfxHit(q,o,dealt,opts={}){
 // Only publish victim location to viewers who can see victim at impact. An unseen hit can still confirm damage privately to the attacker without coordinates.
 emitEvent('hit',o,o,{amount:dealt,...projectFields(opts,['angle','launch','ambush','execute','isTrap','isDot','bearAct','wolfAct','bladeAct','bowAct','clubAct','swordBasic','electricArrow','twin','crimson'])},q);
 if(q!==o&&controllers.has(q)&&!visible(o,q))emitPrivate(q,'hitConfirm',{amount:dealt});
}
function vfxKill(o,killer){emitEvent('kill',o,o);if(killer&&controllers.has(killer))emitPrivate(killer,'killConfirm',{banner:projectFields(battleRecord(killer).banner,['title','multi','streak','shutdown','at'])})}
function vfxLevelUp(q){if(q.profile.level===15)q.ascendUntil=time+1.45;emitEvent('levelUp',q,q,{level:q.profile.level})}
function vfxPickup(x,y,color,count=8,label=null,silent=false){emitEvent('pickup',{x,y},null,{color,count,silent:!!silent})}
function vfxExplosion(x,y){emitEvent('explosion',{x,y})}
function vfxMuzzle(x,y,angle,color,tier=0){emitEvent('muzzle',{x,y},null,{angle,color,tier})}
function vfxArrowWall(x,y,angle,color,height=26,shown=true){if(shown)emitEvent('arrowWall',{x,y},null,{angle,color,height})}
function vfxRespawn(q){q.arrivedAt=time;q.ascendUntil=0;emitEvent('respawn',q,q)}
function vfxLand(q){emitEvent('land',q,q)}
function coreBurst(kind,q,x=q.x,y=q.y-29,angle=0){emitEvent('core',{x,y},q,{type:kind,angle})}
function bowBurst(x,y,angle,tier,contact){emitEvent('bowBurst',{x,y},null,{angle,tier,contact:!!contact})}
function electricPulse(x,y,angle,contact){emitEvent('electricPulse',{x,y},null,{angle,contact:!!contact})}
function twinFlash(x,y,angle,offset,hit){emitEvent('twinFlash',{x,y},null,{angle,offset,hit:!!hit})}
function spawnFloat(){/* derived from typed hit/heal/etc events; generic text may leak hidden actors */}
function spawnParticle(){/* client derives projectile trails from projectile state */}
function twinColor(offset){return offset<0?'#57ffc2':offset>0?'#ffe766':'#d1ff89'}
`);
cut('function drawSizedBoss(ctx,','const FruitTree=(()=>{');
cut(' function paint(c,kind,x,y,t,hp=3,dt=Infinity){','const wild=(()=>{',' return {create,hit,update,collect}\n})()\n');
cut(' const ids=Object.keys(names),slot=document.getElementById',' const offset=(o,a,d)=>',`
 const ids=Object.keys(names);
 let actors=[],drops=[],effects=[],blades=[],traps=[],next=0,owner;
 const itemSound=noop;
 const volume=()=>0;
 function sound(o,id){emitEvent('bossSound',o,null,{type:id})}
 const fruitAudio=o=>id=>emitEvent('fruitSound',o,null,{type:id});
 function effect(o,id,event,angle=0){
  effects.push({x:o.x,y:o.y,id,event,angle,t:time});
 }
`);
r("function itemCue(q,id){itemSound?.(id,'active',volume(q))}","function itemCue(q,id){emitEvent('itemCue',q,q,{type:id})}");
cut(' function art(id,event,o,t,opt={}){',' return {netObjects:');
r('  audio()\n','');
r('takeHeld,itemCue,audio,prepareArt,reset,silence,pickup,tick,melee,targets,','takeHeld,itemCue,reset,silence,pickup,tick,melee,targets,');
r('keepGroundReachable,use,ground,overlay,body,radarMarks,botGoal,ai,swordRange}','keepGroundReachable,use,botGoal,ai,swordRange}');
r("  if(choosing!==canChoosePassive())showChoices();\n  if(serverMode)for(const q of controllers.keys())getOffer(q);\n  if(time>=noticeUntil&&ui.notice.textContent)ui.notice.textContent=\"\";","  for(const q of controllers.keys())getOffer(q);");
r('refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{};','');
r('return {path,tick,reset:()=>{paths.length=0},impact:noop,sound:noop}','return {path,tick,reset:()=>{paths.length=0},impact:(a,q)=>emitEvent("windImpact",q,q,{angle:a.angle,type:a.move.wind}),sound:(q,key)=>emitEvent("heroSound",q,q,{key})}');
r("const fighterName=q=>q===p?'Bạn':'Bot '+units.indexOf(q);", "const fighterName=q=>options.names?.[units.indexOf(q)]??(ctrl(q)?'Player '+(units.indexOf(q)+1):'Bot '+units.indexOf(q));");
r('if(q&&q!==o&&(q===p||o===p))battleRecord(p).combatAt=time','if(q&&q!==o){if(controlled(q))battleRecord(q).combatAt=time;if(controlled(o))battleRecord(o).combatAt=time}');
r('if(o!==p)return\n const hits=','if(!controlled(o))return\n const hits=');
r('if(o===p){\n  const hits=victim.hits','if(controlled(o)){\n  const hits=victim.hits');
r('if(killer!==p)return','if(!controlled(killer))return');
r("o===p?damageSource(m,sourceAct,arrowVolley):null","controlled(o)?damageSource(m,sourceAct,arrowVolley):null");
r("rank:rankPlace(v),alive:v.hp>0","rank:rankPlace(v),name:fighterName(v),alive:v.hp>0");
r('rolling777:!!q.spin777,rollAt:q.spin777?.at??null,reward777:q.win777??null','rolling777:!!q.spin777,rollAt:q.spin777?.at??null,reward777:q.win777??null,banner:battleRecord(q).banner??null,recap:battleRecord(q).recap??null');
r('self:selfState(viewer),actors,props,radar,','self:selfState(viewer),events:recentEvents(viewer),actors,props,radar,');
// A real server starts only populated rooms. A separate QA target keeps test hooks, never export them in runtime.
r('const serverMode=Array.isArray(options.humans),controllers=new Map();','const serverMode=Array.isArray(options.humans),controllers=new Map();if(!serverMode)throw Error("human roster required");');
r('function legacyInput(id,msg){', 'function legacyInput(id,msg){');
// Original restart sets facing, invulnerability and death clock on every entrant.
r('units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];','units=profiles.map((pf,i)=>Object.assign(unit(0,pf),{a:i?Math.PI:0,dead:Infinity,inv:1.2}));p=units[0];b=units[1];');
r('seq:0,x:0,y:0,aim:0,aimRevision:0','seq:0,x:0,y:0,aim:units[i].a,aimRevision:0');
// Owner approved temporary bot takeover. Membership/identity stays in Map; only connected actors are controlled.
r('const controlled=q=>isServerHuman(q)||(!serverMode&&q===p);','const controlled=q=>isServerHuman(q)&&ctrl(q).connected!==false||(!serverMode&&q===p);');
r('seq:0,x:0,y:0,aim:units[i].a,aimRevision:0','seq:0,x:0,y:0,aim:units[i].a,aimRevision:0,connected:true');
r('if(q===p){\n  if(old!==pf.level)notify', 'if(q===p&&controlled(q)){\n  if(old!==pf.level)notify');
r('}else if(!isServerHuman(q))while(pf.skills.length<skillCount(pf)){','}else if(!controlled(q))while(pf.skills.length<skillCount(pf)){');
r('if(isServerHuman(q))getOffer(q);','if(controlled(q))getOffer(q);');
r('for(const q of controllers.keys())getOffer(q);','for(const q of controllers.keys())if(controlled(q))getOffer(q);');
r('for(const q of controllers.keys())serviceRemoteHeld(q);','for(const q of controllers.keys())if(controlled(q))serviceRemoteHeld(q);');
r("if(!c||!msg||Object.getPrototypeOf(msg)!==Object.prototype", "if(!c||!controlled(q)||!msg||Object.getPrototypeOf(msg)!==Object.prototype");
r("const viewer=units.find(q=>ctrl(q)?.id===id);if(!viewer)return null;","const viewer=units.find(q=>ctrl(q)?.id===id);if(!viewer||!controlled(viewer))return null;");
r("return units.some(q=>ctrl(q)?.id===id)?{version:1", "return units.some(q=>ctrl(q)?.id===id&&controlled(q))?{version:1");
const test=s;
cut('function snapshot(){','function setAim(c,a){');
cut('function inspect(id){','function testGrant(id,');
const start=s.indexOf('function testGrant(id,'),end=s.indexOf('return {step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,',start);
if(start<0||end<0)throw Error('test fixture boundaries');
s=s.slice(0,start)+s.slice(end);
const api=s.indexOf('return {step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,');
s=s.slice(0,api)+`function clearInput(id){const q=units.find(q=>ctrl(q)?.id===id);if(!q)return false;const c=ctrl(q);c.x=c.y=0;c.held=false;c.tap=false;clearQueue(q);q.dashAttack=false;q.basicDashPending=null;q.pendingSkill=null;return true}
function setConnected(id,connected){const q=units.find(q=>ctrl(q)?.id===id);if(!q||typeof connected!=='boolean'||time>=360)return false;const c=ctrl(q);if(c.connected===connected)return true;clearInput(id);q.pendingSkill=null;botBrains.delete(q);c.connected=connected;if(connected){c.aim=q.a;c.rawAim=q.a;c.aimRevision++;getOffer(q)}else while(q.hp&&q.profile.skills.length<skillCount(q.profile)){const offered=q.profile.offer?.slot===q.profile.skills.length?q.profile.offer.options:passiveOffer(q);const option=botChooseCore(q,offered);if(!option||!chooseSkill(q,option.id))break}return true}
return Object.freeze({step:dt=>{if(!Number.isFinite(dt)||dt<=0||dt>1/30)throw Error('invalid step');stepMatch(dt)},view,mapFor,submit,clearInput,setConnected});
}
`;
fs.writeFileSync(new URL('server-clean-test-candidate.mjs',d),test);
fs.writeFileSync(new URL('server-runtime.mjs',d),s);
