import fs from 'node:fs';
const d=new URL('./',import.meta.url);let s=fs.readFileSync(new URL('commands-candidate.mjs',d),'utf8');
function r(a,b){if(s.split(a).length!==2)throw Error('expected one: '+a.slice(0,130)+' got '+(s.split(a).length-1));s=s.replace(a,b)}
function many(a,b,n){if(s.split(a).length!==n+1)throw Error('expected '+n+': '+a.slice(0,100)+' got '+(s.split(a).length-1));s=s.split(a).join(b)}
r('seq:0,x:0,y:0,aim:0}', 'seq:0,x:0,y:0,aim:0,aimRevision:0,held:false,tap:false,queue:0,lastClick:-1}');
r('const noop=()=>{};', `
// Per-human intent, never a shared global p/queue. For PvE paths keep original variables.
const ctrl=q=>controllers.get(q);
const moveInput=q=>isServerHuman(q)?serverVector(q):vector();
const pendingCount=q=>isServerHuman(q)?ctrl(q).queue:queue;
const lastClick=q=>isServerHuman(q)?ctrl(q).lastClick:lastAttackClick;
function clearQueue(q){if(isServerHuman(q)){ctrl(q).queue=0;q.basicAimQueue=[]}else if(q===p)queue=0}
function setTap(q,v){if(isServerHuman(q))ctrl(q).tap=v;else if(q===p)basicTapPending=v}
function captureAim(q,a){return isServerHuman(q)?{rev:ctrl(q).aimRevision,angle:a}:capturePlayerAimInput(a)}
function resolveAim(q,input){return isServerHuman(q)?input&&input.rev===ctrl(q).aimRevision?input.angle:serverAim(q):playerAimInputAngle(input)}
function dequeueAim(q){if(isServerHuman(q))ctrl(q).queue--;else queue--;return resolveAim(q,q.basicAimQueue?.shift())}
function clearDeadController(q){if(!isServerHuman(q))return;clearQueue(q);setTap(q,false);ctrl(q).held=false;q.dashAttack=false;q.basicDashPending=null}
const noop=()=>{};`);
r('if(q===p&&!touchActive)playerActionAimInputs.set(q.contacts,capturePlayerAimInput(angle))','if(controlled(q)&&!touchActive)playerActionAimInputs.set(q.contacts,captureAim(q,angle))');
r('if(queue===0)q.basicAimQueue=[]\n if(queue<2){(q.basicAimQueue??=[]).push(input);queue++}', 'if(pendingCount(q)===0)q.basicAimQueue=[]\n if(pendingCount(q)<2){(q.basicAimQueue??=[]).push(input);if(isServerHuman(q))ctrl(q).queue++;else queue++}');
r('if(q===p&&time+1e-7<q.basicWalkReadyAt){basicTapPending=true;q.basicPendingAim=capturePlayerAimInput(a);return false}', 'if(controlled(q)&&time+1e-7<q.basicWalkReadyAt){setTap(q,true);q.basicPendingAim=captureAim(q,a);return false}');
r('useLiveAim:q===p&&!fromBar,aimInput:q===p?capturePlayerAimInput(angle):null','useLiveAim:controlled(q)&&!fromBar,aimInput:controlled(q)?captureAim(q,angle):null');
r('if(q===p){queue=0;basicTapPending=false;q.dashAttack=false;refreshActiveHud()}', 'if(controlled(q)){clearQueue(q);setTap(q,false);q.dashAttack=false;if(q===p)refreshActiveHud()}');
r('if(q===p){\n  queue=0;basicTapPending=false;\n  refreshActiveHud();\n }','if(controlled(q)){clearQueue(q);setTap(q,false);if(q===p)refreshActiveHud()}');
r('attack(q,playerAimInputAngle(input))','attack(q,resolveAim(q,input))');
r('if(o===p)queue=0;else o.next=time+.42','if(controlled(o))clearQueue(o);else o.next=time+.42');
r('if(q===p){queue=0;showChoices()}','if(controlled(q))clearQueue(q);if(q===p)showChoices()');
r('function loseLevel(q){','function loseLevel(q){\n clearDeadController(q);');
r('if(q===p){queue=0;initActiveHud()}','if(controlled(q))clearQueue(q);if(!serverMode&&q===p)initActiveHud()');
r('if(q===p)queue=0\n  return true','if(controlled(q))clearQueue(q)\n  return true');
r('if(q===p)queue=0}\n  if(id===morph)','if(controlled(q))clearQueue(q)}\n  if(id===morph)');
r('q.guardAngle=q===p?aim(q,touchActive?{x:mouse.x+camX,y:mouse.y+camY}:pointerWorldPoint()):q.guardAngle','q.guardAngle=isServerHuman(q)?serverAim(q):q===p?aim(q,touchActive?{x:mouse.x+camX,y:mouse.y+camY}:pointerWorldPoint()):q.guardAngle');
r('castHeroSkill(q,index,q===p&&useLiveAim?playerAimInputAngle(aimInput):angle)','castHeroSkill(q,index,controlled(q)&&useLiveAim?resolveAim(q,aimInput):angle)');
r('if(q===p&&q.act===5&&q.dashAttack&&q.t>=q.dur*.55)','if(controlled(q)&&q.act===5&&q.dashAttack&&q.t>=q.dur*.55)');
r('q.t>=q.dur||q===p&&q.act>=2','q.t>=q.dur||controlled(q)&&q.act>=2');
r('if(q===p&&queue){const [mx,my]=vector();if((mx||my)&&time-lastAttackClick>=.22)queue=0;else{queue--;attack(q,playerAimInputAngle(q.basicAimQueue?.shift()))}}','if(controlled(q)&&pendingCount(q)){const [mx,my]=moveInput(q);if((mx||my)&&time-lastClick(q)>=.22)clearQueue(q);else attack(q,dequeueAim(q))}');
r('if(q===p&&!q.activeMove&&q.hit&&q.t>=m.impact+.15){const [mx,my]=vector();if((mx||my)&&(!queue||time-lastAttackClick>=.22))','if(controlled(q)&&!q.activeMove&&q.hit&&q.t>=m.impact+.15){const [mx,my]=moveInput(q);if((mx||my)&&(!pendingCount(q)||time-lastClick(q)>=.22))');
r('dt)*dt;queue=0;q.basicWalkReadyAt','dt)*dt;clearQueue(q);q.basicWalkReadyAt');
many('if(q===p){\n     const [x,y]=vector();','if(controlled(q)){\n     const [x,y]=moveInput(q);',2);
r('else if(q===p&&q.dashCarry>0)','else if(controlled(q)&&q.dashCarry>0)');
r('if(q===p&&!m.crimsonSlash&&q.profile.heroClass===heroClasses.marksman)q.a=playerAimInputAngle(playerActionAimInputs.get(q.contacts))','if(controlled(q)&&!m.crimsonSlash&&q.profile.heroClass===heroClasses.marksman)q.a=resolveAim(q,playerActionAimInputs.get(q.contacts))');
r('if(q!==p&&bot&&!q.activeMove&&q.hit&&m.projectileRange&&q.t>=m.impact+.15&&botMarksman(q))botRecoverShot(q,dt)','if(!controlled(q)&&bot&&!q.activeMove&&q.hit&&m.projectileRange&&q.t>=m.impact+.15&&botMarksman(q))botRecoverShot(q,dt)');
r('else if(q!==p&&bot&&q.profile.heroClass===heroClasses.marksman){','else if(!controlled(q)&&bot&&q.profile.heroClass===heroClasses.marksman){');
r('if(q===p&&queue){queue--;attack(q,playerAimInputAngle(q.basicAimQueue?.shift()))}','if(controlled(q)&&pendingCount(q))attack(q,dequeueAim(q))');
r('const target = q === p ? null : skillSteeringTarget(q, enemies)','const target = controlled(q) ? null : skillSteeringTarget(q, enemies)');
r('if (q === p) { q.a = playerAimInputAngle(playerActionAimInputs.get(q.contacts));','if (controlled(q)) { q.a = resolveAim(q,playerActionAimInputs.get(q.contacts));');
r('const rival = q !== p && bot && skillSteeringTarget(q,enemies)','const rival = !controlled(q) && bot && skillSteeringTarget(q,enemies)');
r('const [dx,dy] = q === p ? vector() : [0,0]','const [dx,dy] = controlled(q) ? moveInput(q) : [0,0]');
r('aimInput:q===p?capturePlayerAimInput(angle):null,shots:', 'aimInput:controlled(q)?captureAim(q,angle):null,shots:');
r('const shotA=q===p?playerAimInputAngle(hv.aimInput):hv.angle','const shotA=controlled(q)?resolveAim(q,hv.aimInput):hv.angle');
r('if(q===p)hv.aimInput=capturePlayerAimInput(shotA)','if(controlled(q))hv.aimInput=captureAim(q,shotA)');
many('if(q===p){queue=0;refreshActiveHud()}','if(controlled(q))clearQueue(q);if(q===p)refreshActiveHud()',2);
r('if(p?.hp&&(mouseAttackHeld||basicTapPending||queue>0)){\n    const wait=p.act===1?p.basicWalkReadyAt-time:p.act>=2&&p.act<=4&&!p.activeMove?p.dur-p.t:p.act===5&&!p.activeMove?.dashRange?Math.max(p.basicWalkReadyAt-time,p.dur*.55-p.t):Infinity;', 'for(const q of serverMode?controllers.keys():[p])if(q?.hp&&(isServerHuman(q)?ctrl(q).held||ctrl(q).tap||ctrl(q).queue>0:mouseAttackHeld||basicTapPending||queue>0)){\n    const wait=q.act===1?q.basicWalkReadyAt-time:q.act>=2&&q.act<=4&&!q.activeMove?q.dur-q.t:q.act===5&&!q.activeMove?.dashRange?Math.max(q.basicWalkReadyAt-time,q.dur*.55-q.t):Infinity;');
r("if(p?.hp&&p.activeMove?.lance==='e'&&!p.activeMove.rideStopped&&p.t<lancerRideEnd){\n    const [x,y]=vector()\n    if(x||y){const desired=Math.atan2(y,x),diff=Math.atan2(Math.sin(desired-p.a),Math.cos(desired-p.a));p.a=p.lastMoveHeading=p.a+clamp(diff,-Math.PI*4/3*slice,Math.PI*4/3*slice)}\n   }", "for(const q of serverMode?controllers.keys():[p])if(q?.hp&&q.activeMove?.lance==='e'&&!q.activeMove.rideStopped&&q.t<lancerRideEnd){\n    const [x,y]=moveInput(q)\n    if(x||y){const desired=Math.atan2(y,x),diff=Math.atan2(Math.sin(desired-q.a),Math.cos(desired-q.a));q.a=q.lastMoveHeading=q.a+clamp(diff,-Math.PI*4/3*slice,Math.PI*4/3*slice)}\n   }");
r("if(bot)for(const q of units)if(q!==p&&q.hp&&q.activeMove?.lance==='e'", "if(bot)for(const q of units)if(!controlled(q)&&q.hp&&q.activeMove?.lance==='e'");
r('   const bufferedDash=releasedBasicDash(p);if(bufferedDash!==null)requestPlayerDash(bufferedDash);','   for(const q of serverMode?controllers.keys():[p])if(controlled(q)){const bufferedDash=releasedBasicDash(q);if(bufferedDash!==null)remoteDash(q,bufferedDash);}')
r('   serviceHeldAttack();','   if(serverMode)for(const q of controllers.keys())serviceRemoteHeld(q);else serviceHeldAttack();');
r('function input(id,msg){','function legacyInput(id,msg){');
r('function remoteDash(q,bufferedAngle){',`
function setAim(c,a){if(c.aim!==a){c.aim=a;c.aimRevision++}}
function remoteBasic(q){
 const c=ctrl(q),angle=c.aim,aimInput=captureAim(q,angle);c.lastClick=time;
 if(q.act===1){if(time+1e-7<q.basicWalkReadyAt){setTap(q,true);q.basicPendingAim=aimInput}else attack(q,angle)}
 else if(q.act===5&&!q.activeMove?.dashRange){if(q.t>=q.dur*.55)attackFromDodge(q,aimInput);else if(!q.dashAttack){q.dashAttack=true;q.dashPendingAim=aimInput}else queueBasicAim(q,aimInput)}
 else if(q.act>=2&&q.act<=4||q.act===8)queueBasicAim(q,aimInput);
}
function serviceRemoteHeld(q){
 const c=ctrl(q);
 if(!q.hp||time>=360){clearDeadController(q);return}
 if(!c.held&&!c.tap||q.pendingSkill||q.shield>time||q.stunUntil>time||time+1e-7<q.basicWalkReadyAt)return;
 if(q.act===1){const a=c.tap?q.basicPendingAim:null;setTap(q,false);attack(q,resolveAim(q,a))}
 else if(q.act===5&&!q.activeMove?.dashRange&&q.t>=q.dur*.55-CONTACT_EPS){const a=c.tap?q.basicPendingAim:q.dashAttack?q.dashPendingAim:null;setTap(q,false);attackFromDodge(q,a)}
}
function input(id,msg){
 const q=units.find(q=>ctrl(q)?.id===id),c=q&&ctrl(q);
 if(!c||!msg||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000||![-1,0,1].includes(msg.x)||![-1,0,1].includes(msg.y)||!Number.isFinite(msg.aim)||Math.abs(msg.aim)>Math.PI||typeof msg.attack!=='boolean')return false;
 const tap=msg.attack&&!c.held;
 c.seq=msg.seq;c.x=msg.x;c.y=msg.y;setAim(c,msg.aim);c.held=msg.attack&&q.hp>0&&time<360;
 if(tap&&c.held)remoteBasic(q);
 return true;
}
function remoteDash(q,bufferedAngle){`);
r("if(q.activeMove?.ninja==='Q'){ninjaDash(q,angle);return true}","if(q.activeMove?.ninja==='Q'){return ninjaDash(q,angle)===true}");
r('){wild.lowerShield(q);q.stompDashA','){if(!jackpot.active(q))wild.lowerShield(q);q.stompDashA');
r(' wild.lowerShield(q);q.pendingSkill',' if(!jackpot.active(q))wild.lowerShield(q);q.pendingSkill');
r('vfxDash(q);return true;}\n if(q.act>=2','vfxDash(q);clearQueue(q);return true;}\n if(q.act>=2');
r('q.inv=Math.max(q.inv,.23);return true;}\nfunction command','q.inv=Math.max(q.inv,.23);clearQueue(q);return true;}\nfunction command');
r("['dash','Q','E','item','pick']","['dash','Q','E','item','pick','basic']");
r('c.seq=msg.seq;c.aim=msg.aim;if(!q.hp||time>=360)return false;','c.seq=msg.seq;setAim(c,msg.aim);if(!q.hp||time>=360)return false;\n if(msg.type===\'basic\'){remoteBasic(q);return true}');
r('requestSkill(q,k,c.aim,true);','requestSkill(q,k,c.aim,false);');
r('shield:q.shield,held:q.held,ready:', 'shield:q.shield,guardAngle:q.guardAngle,angle:q.a,combo:q.combo,queue:ctrl(q).queue,tap:ctrl(q).tap,heldAttack:ctrl(q).held,dashCarry:q.dashCarry,active:q.activeMove?.lance||q.activeMove?.ninja||q.activeMove?.blade||null,hit:q.hit,held:q.held,ready:');
r('function testGrant(id,{held,level})','function testGrant(id,{held,level,fixture})');
r('if(level)q.profile.level=level;}','if(level)q.profile.level=level;if(fixture)Object.assign(q,fixture);}');
r('return {step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,validate:', 'return {step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,heroIds:HERO_LIST.map(h=>h.id),validate:');
r('if(chosen.length>10||serverMode&&chosen.length<2)', 'if(chosen.length>10||serverMode&&(chosen.length<2||options.humans.some(h=>typeof h.id!=="string"||!h.id||h.id.length>64)||new Set(options.humans.map(h=>h.id)).size!==chosen.length))');
r('return pf.offer.options;}','return pf.offer.options;}');
r('offer:getOffer(q)?.map(x=>x.id)||[]','offer:q.hp&&q.profile.skills.length<skillCount(q.profile)?q.profile.offer?.options.map(x=>x.id)||[]:[]');
r('if(level)q.profile.level=level;if(fixture)Object.assign(q,fixture);','if(level)q.profile.level=level;if(fixture)Object.assign(q,fixture);getOffer(q);');
r('return chooseSkill(q,offer[msg.index].id);','const selected=chooseSkill(q,offer[msg.index].id);if(selected)getOffer(q);return selected;');
r('if(pf.level!==old&&q.hp>0){','if(pf.level!==old&&q.hp>0){');
r("  if(!option||!chooseSkill(q,option.id))break\n }\n}","  if(!option||!chooseSkill(q,option.id))break\n }\n if(isServerHuman(q))getOffer(q);\n}");
r('if(time>=noticeUntil&&ui.notice.textContent)','if(serverMode)for(const q of controllers.keys())getOffer(q);\n  if(time>=noticeUntil&&ui.notice.textContent)');
// Windwalker gameplay lives inside art.js; extract original non-render functions verbatim.
const windSource=fs.readFileSync(new URL('art-audit/windwalker.js',d),'utf8');
const start=windSource.indexOf(' function path(a){'),end=windSource.indexOf(' function ground(g){');
if(start<0||end<=start||!windSource.slice(start,end).includes('q.windSlowUntil'))throw Error('wind gameplay extraction');
r('simulationRandom=randomStream(seed);', 'const windGameplay=(()=>{const paths=[];'+windSource.slice(start,end)+'return {path,tick,reset:()=>{paths.length=0},impact:noop,sound:noop}})();windArt=windGameplay;\nsimulationRandom=randomStream(seed);');
r('wild.reset();jackpot.reset();}', 'wild.reset();jackpot.reset();windArt.reset();}');
r('function testGrant(id,{held,level,fixture})','function testGrant(id,{held,level,fixture,cores})');
r('if(level)q.profile.level=level;if(fixture)', 'if(level)q.profile.level=level;if(cores)for(const k of cores){if(!chooseSkill(q,k))throw Error("illegal test core "+k)}if(fixture)');
r('angle:q.a,combo:q.combo','angle:q.a,windSlowUntil:q.windSlowUntil||0,combo:q.combo');
r('heroIds:HERO_LIST.map(h=>h.id),validate:', 'heroIds:HERO_LIST.map(h=>h.id),testArrows:()=>arrows.map(a=>({x:a.x,y:a.y,wind:a.move.wind,refund:!!a.refund,owner:ctrl(a.owner)?.id})),validate:');
fs.writeFileSync(new URL('controller-candidate.mjs',d),s);
