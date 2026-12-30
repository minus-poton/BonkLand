import fs from 'node:fs';
const d=new URL('./',import.meta.url);
let source=fs.readFileSync(new URL('server-runtime.mjs',d),'utf8');
function augment(s){
 function r(a,b){if(s.split(a).length!==2)throw Error('anchor '+a.slice(0,100)+' got '+(s.split(a).length-1));s=s.replace(a,b)}
 // Per-view action identity and short visual history: IDs do not count acts performed while unseen.
 r("const actorId=q=>'f'+units.indexOf(q);","const actorId=q=>'f'+units.indexOf(q);\nconst wireLife=q=>Math.max(0,q.profile.deaths-(q.hp?0:1));\nconst viewActions=new WeakMap();\nfunction viewBook(viewer){let b=viewActions.get(viewer);if(!b){b={next:0,seen:new Map(),props:new Map(),nextProp:0};viewActions.set(viewer,b)}return b}\nfunction actionFor(viewer,q){const b=viewBook(viewer),old=b.seen.get(q);let record=old;if(!old||old.token!==q.contacts||old.life!==wireLife(q)){record={actionId:++b.next,token:q.contacts,life:wireLife(q),previous:old?{x:old.x,y:old.y,at:old.at}:null};b.seen.set(q,record)}return record}\nfunction visibleHistory(viewer,q,point){if(q===viewer)return true;const b=viewBook(viewer),last=b.seen.get(q);if(!last||!point)return false;const prev=last.previous;return [last,prev].some(v=>v&&Number.isFinite(v.x)&&Math.hypot(v.x-point.x,v.y-point.y)<=45&&Math.abs(time-v.at)<=.75)&&!(tiles[cell(point)]===5&&cell(point)!==cell(viewer))}\nfunction pruneView(viewer,seen,disguised){const b=viewBook(viewer);for(const q of b.seen.keys())if(q!==viewer&&!seen.has(q))b.seen.delete(q);for(const q of b.props.keys())if(!disguised.has(q))b.props.delete(q)}");
 // Event storage stays private. On send, visible-subject events are dropped after hiding/death generation; hidden source flags are stripped again.
 r("rec.events.push(event);if(rec.events.length>160)rec.events.shift();","if(subject){event.actionId=actionFor(viewer,subject).actionId;event.life=wireLife(subject)}rec.events.push({event,subject,source});if(rec.events.length>160)rec.events.shift();");
 r("rec.events.push({seq:++rec.seq,kind,at:time,...data});","rec.events.push({event:{seq:++rec.seq,kind,at:time,...data},subject:null,source:null});");
 r("function recentEvents(q){const rec=eventBook.get(q);return rec?rec.events.filter(e=>time-e.at<=1.5).map(e=>({...e})):[]}","function recentEvents(q){const rec=eventBook.get(q);return rec?rec.events.filter(({event:e,subject})=>time-e.at<=1.5&&(!subject||wireLife(subject)===e.life&&(subject===q||visible(subject,q)))).map(({event:e,source})=>{if(source&&source!==q&&!visible(source,q)&&e.kind==='hit'){const {seq,kind,at,x,y,actor,actionId,life,amount}=e;return {seq,kind,at,x,y,actor,actionId,life,amount,cue:'damage'}}return {...e}}):[]}");
 // No foe inventory/offer/skill IDs. These visuals are explicitly observed or derivable by the renderer.
 r("function actorState(q,self){\n const pf=q.profile;\n return {id:actorId(q),hero:pf.heroClass.id,form:pf.activeForm||null,level:pf.level,scale:bodyScale(q),hp:q.hp,maxHp:maxHp(q),lead:leads(q),...projectFields(q,renderFields),inBush:tiles[cell(q)]===5,disguise:self&&!!q.disguise,venom:!!q.venom,bleed:!!q.bleed,move:q.activeMove?projectFields(q.activeMove,moveFields):q.basicMove?projectFields(q.basicMove,moveFields):null};\n}",`
function actorState(q,self,viewer=q){
 const pf=q.profile,record=actionFor(viewer,q),m=q.activeMove||(q.act>=2&&q.act<=4?currentStrike(q):null);
 const dot=pendingDotHealth(q);
 const visual={...projectFields(q,['tripleShots','pokerSuit','pokerClubUntil','pokerSpadeAttackUntil','pokerHeartSpeedUntil'])};
 if(q.guard777)Object.assign(visual,{guardAt:q.guard777.at,guardKind:q.guard777.kind});
 if(q.buff777)Object.assign(visual,{buffAt:q.buff777.at,buffKind:q.buff777.id,buffAngle:q.buff777.a});
 if(pf.activeForm)visual.activeForm=pf.activeForm;
 if(q.ninjaMark){const mark=q.ninjaMark;if(visibleHistory(viewer,q,mark)||!mark.landed&&Math.hypot(mark.x-q.x,mark.y-q.y)<1)Object.assign(visual,{markX:mark.x,markY:mark.y,markStart:mark.start,markAngle:mark.angle,landed:!!mark.landed})}
 if(m?.lance){visual.unstoppable=!!m.unstoppable;visual.carriedVisible=[...(m.carried||[])].filter(o=>o.hp&&canSee(viewer,o)).map(actorId)}
 if(q.pokerPick&&time<q.pokerPick.until)Object.assign(visual,{shownSuit:pokerPickCurrent(q),pickingUntil:q.pokerPick.until});
 if(q.pokerBlinkFrom&&visibleHistory(viewer,q,q.pokerBlinkFrom))Object.assign(visual,{blinkAt:q.pokerBlinkFrom.at,blinkX:q.pokerBlinkFrom.x,blinkY:q.pokerBlinkFrom.y});
 if(q.pokerLeap)Object.assign(visual,{leapStart:q.pokerLeap.start,leapDur:q.pokerLeap.dur});
 if(q.pokerHeartVolley)Object.assign(visual,projectFields(q.pokerHeartVolley,['lastShotAt','shotAngle']));
 // swordFlash direction is emitted only when source visible, never infer source from raw victim field.
 let move=null;
 if(m){const k=pf.heroClass.skills.findIndex(sk=>sk===m||sk.name&&sk.name===m.name);move={...projectFields(m,[...moveFields,'hitboxHalfWidth','projectileRange','windup','unstoppable','pullToDistance','executeBonus','pierce']),key:k>=0?(k===0?'Q':'E'):q.activeMove?'active':'A'+(q.act-1),hit:!!q.hit};}
 const status={...projectFields(q,['stunUntil','rootUntil','paralyzeUntil','windSlowUntil','ninjaSlowUntil','speedUntil','rushUntil','surgeAuraUntil','shield','guardAngle','blockedAt','large','magnet','morphUntil','ambushUntil','ambushArmed']),...(q.bleed?{bleedHp:dot.bleed,bleedMark:true}:{}),...(q.venom?{venomHp:dot.venom,toxicMark:true}:{}),cycloneArmor:has(q,'cyclone_armor')&&q.act===8,spinPull:has(q,'jungle_spin_pull')&&q.act===8};
 const result={id:actorId(q),hero:pf.heroClass.id,baseHero:pf.activeForm?'druid':pf.heroClass.id,form:pf.activeForm||null,level:pf.level,scale:bodyScale(q),hp:q.hp,maxHp:maxHp(q),stamina:q.stamina,maxStamina:maxStamina(q),lead:leads(q),life:wireLife(q),actionId:record.actionId,since:time-q.t,...projectFields(q,renderFields),inBush:tiles[cell(q)]===5,disguise:self&&!!q.disguise,venom:!!q.venom,bleed:!!q.bleed,invUntil:q.inv>0?time+q.inv:0,move,status,visual};
 record.x=q.x;record.y=q.y;record.at=time;
 return result;
}
function slotState(q,skill,index){
 const recast=index===1&&swordTarget(q),readyAt=recast?0:q.profile.skillReady[index],remaining=Math.max(0,readyAt-time);
 const activeBuff=skill.buffShots&&q.tripleShots>0&&q.tripleShotSkillIndex===index,picking=skill.poker==='q'&&q.pokerPick&&time<q.pokerPick.until,spade=skill.poker==='e'&&q.pokerSpadeCdPending===index;
 const paralyzed=time<(q.paralyzeUntil||0)&&!pokerCanCleanseCast(q,index)&&!picking,bomb=canSpendPirateBomb(q,index);
 const state=q.spin777&&index===1||activeBuff||picking||spade?'active':(remaining>0&&!bomb)||paralyzed?'cooldown':'ready';
 const shown=jackpot.active(q)&&index===1?jackpot.shown(q,skill):skill.poker==='e'&&q.profile.heroClass===pokerManHero?pokerManHero.suitForms.find(s=>s.id===pokerSuit(q))?.eSkill||skill:skill;
 return {key:index?'E':'Q',name:shown.name,icon:shown.icon,readyAt,cooldown:Math.max(remaining,effectiveSkillCooldown(q,skill)),state,available:!skill.passiveSlot&&skillAvailable(q,index)&&!paralyzed,range:skill.dashRange?wolfDashRange(q,skill):skill.projectileRange??(skill.range||0)*1.78,count:activeBuff?q.tripleShots:0,until:activeBuff?q.tripleShotsUntil:0,hintKey:skill.passiveSlot?'passive':paralyzed?'paralyzed':recast?'recast':bomb?'bomb':q.spin777&&index===1?'roll':q.win777&&index===1?'reward':picking?'pick':spade?'spade':null,queued:q.pendingSkill?.index===index}
}
`);
 r("if(subject&&subject!==viewer&&!visible(subject,viewer))continue;","if(subject&&subject!==viewer&&!visible(subject,viewer))continue;if(source&&source!==viewer&&!visible(source,viewer)&&kind!=='hit')continue;");
 r("(!subject||wireLife(subject)===e.life&&(subject===q||visible(subject,q)))).map","(!subject||wireLife(subject)===e.life&&(subject===q||visible(subject,q)))&&(!source||e.kind==='hit'||source===q||visible(source,q))).map"); 
 // Fix destructuring: source is private record, never sent on wire.
 r("filter(({event:e,subject})=>time-e.at","filter(({event:e,subject,source})=>time-e.at");
 r("target.swordFlash={at:time,gold:k!=='q',angle:q.a}","target.swordFlash={at:time,gold:k!=='q',angle:q.a};emitEvent('swordFlash',target,target,{angle:q.a,gold:k!=='q'},q)");
 // Preserve exact wolf feedback for both controlled users, not only first p.
 r('if(q===p){\n  const prev=q.wolfDrainFeedback','if(controlled(q)){\n  const prev=q.wolfDrainFeedback');
 r("return {...actorState(q,true),xp:pf.xp,reserveXp:pf.reserveXp,skills:pf.skills.slice(),offer:offer.map(o=>({id:o.id,name:o.name,minLevel:o.minLevel})),offerSlot:pf.skills.length,",`const target=swordTarget(q),mark=target&&canSee(q,target)?actorId(target):null;
 const special={disguise:!!q.disguise,changed:q.changed??null,pokerStealthUntil:q.pokerStealthUntil??0,pickSuit:q.pokerPick?pokerPickCurrent(q):null,pickUntil:q.pokerPick?.until??0,spadePending:q.pokerSpadeCdPending>=0,rollAt:q.spin777?.at??null,win777:q.win777??null,drainAt:q.wolfDrainFeedback?.start??null,drainAmount:q.wolfDrainFeedback?.amount??0,hunt:wolfHuntCharge(q),scent:wolfScent(q,q.a),markedPid:mark,markUntil:target?q.swordMark?.until??0:0};
 return {...actorState(q,true,q),xp:pf.xp,xpLimit:pf.level===15?reserveCap:needed(pf),reserveXp:pf.reserveXp,skills:pf.skills.slice(),slots:pf.heroClass.skills.map((sk,i)=>slotState(q,sk,i)),respawnAt:Number.isFinite(q.dead)?q.dead:null,combatAt:battleRecord(q).combatAt??null,best:time>=360?battleRecord(q).best:null,special,offer:offer.map(o=>({id:o.id,name:o.name,minLevel:o.minLevel})),offerId:pf.offer?.slot===pf.skills.length&&offer.length?'offer-'+pf.skills.length+'-'+offer.map(o=>o.id).join('.') : null,offerSlot:pf.skills.length,`);
 r("const seen=units.filter(v=>v!==viewer&&canSee(viewer,v));\n const actors=seen.filter(v=>within(v,520)&&(v.hp||v.act===7&&v.t<v.dur*.65+.45)).map(v=>actorState(v,false));","const seen=units.filter(v=>v!==viewer&&canSee(viewer,v));\n const drawable=seen.filter(v=>within(v,520)&&(v.hp||v.act===7&&v.t<v.dur*.65+.45));\n const disguised=units.filter(v=>v!==viewer&&v.hp&&v.disguise&&tiles[cell(v)]!==5&&within(v,230));pruneView(viewer,new Set(drawable),new Set(disguised));\n const actors=drawable.map(v=>actorState(v,false,viewer));");
 r("const props=units.filter(v=>v!==viewer&&v.hp&&v.disguise&&tiles[cell(v)]!==5&&within(v,230)).map(v=>({x:v.x,y:v.y,kind:jackpot.active(v)?'tree-disguise':'bush-disguise'})).sort((a,b)=>a.x-b.x||a.y-b.y);","const props=disguised.map(v=>{const b=viewBook(viewer);if(!b.props.has(v))b.props.set(v,'prop'+ ++b.nextProp);return {id:b.props.get(v),x:v.x,y:v.y,kind:jackpot.active(v)?'tree-disguise':'bush-disguise',since:v.changed??time}}).sort((a,b)=>a.x-b.x||a.y-b.y);");
 // Wind path is public area hazard, independent of hidden owner identity. Rope requires visible endpoints.
 r('return {path,tick,reset:()=>{paths.length=0},impact:',"return {path,tick,netPaths:within=>paths.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','phase','until'])})),reset:()=>{paths.length=0},impact:");
 r("const scoreboard=units.map(v=>({id:actorId(v)",`const winds=windArt.netPaths(within),ropes=[];
 for(const q of [viewer,...drawable]){
  if(q.bearPull?.src&&canSee(viewer,q.bearPull.src)&&within(q.bearPull.src,520)){
   const src=q.bearPull.src,start=bowMuzzle(src,aim(src,q));ropes.push({id:entityId(q.bearPull),sx:start.x,sy:start.y,visualY:start.visualY,x:q.x,y:q.y-26+start.visualY});
  }
  if(q.wallPull?.anchor){const anchor=q.wallPull.anchor,start=bowMuzzle(q,aim(q,anchor));ropes.push({id:entityId(q.wallPull),sx:start.x,sy:start.y,visualY:start.visualY,x:anchor.x,y:anchor.y})}
 }
 const scoreboard=units.map(v=>({id:actorId(v)`);
 r("return {version:1,time,phase:time>=360?'ended':'match',zone:{left,topRow}","const result=time>=360?{won:rankPlace(viewer)===1,winners:units.filter(q=>rankPlace(q)===1).map(actorId),rows:units.slice().sort(compareFighters).map(q=>({id:actorId(q),form:q.profile.heroClass.id,level:q.profile.level,kills:q.profile.kills,deaths:q.profile.deaths,assists:q.profile.assists,damage:battleRecord(q).damage,healing:battleRecord(q).healing,rank:rankPlace(q)}))}:null;\n return {version:2,time,phase:time>=360?'ended':'match',aliveCount:units.filter(q=>q.hp>0).length,result,zone:{left,topRow}");
 r("neutral,items:mapItems,mushrooms,projectiles,seeds,zones,...wild.netObjects(within)","neutral,items:mapItems,mushrooms,projectiles,seeds,zones,winds,ropes,...wild.netObjects(within)");
 // Need offer identity, not index of a stale slot. Accept offerId only from private current offer and never trust choice IDs.
 r("['kind','seq','type','point','target','index','offerSlot']","['kind','seq','type','point','target','index','offerSlot','offerId']");
 r("msg.offerSlot!==q.profile.skills.length)return fail()","msg.offerSlot!==q.profile.skills.length||msg.offerId!==selfState(q).offerId||typeof msg.offerId!=='string')return fail()");
 r("else if('index'in msg||'offerSlot'in msg)return fail();","else if('index'in msg||'offerSlot'in msg||'offerId'in msg)return fail();");
 r("version:1,w:W,h:H,tile:T,terrain:Array.from(tiles)","version:2,build:'4b408fb-0cc826e-online-v2',mode:'ffa',duration:360,w:W,h:H,tile:T,terrain:Array.from(tiles)");
 // Distinct object IDs, independent from player IDs; only public rendering fields.
 r("drops:drops.filter(v=>within(v,235)).map(v=>projectFields(v,[\"x\",\"y\",\"id\",\"t\"]))","drops:drops.filter(v=>within(v,235)).map(v=>({id:entityId(v),key:v.id,...projectFields(v,['x','y','t'])}))");
 r("traps:traps.filter(v=>within(v,235)).map(v=>projectFields(v,[\"x\",\"y\",\"t\"]))","traps:traps.filter(v=>within(v,235)).map(v=>({id:entityId(v),...projectFields(v,['x','y','t'])}))");
 r("map(v=>({...projectFields(v,[\"x\",\"y\",\"a\",\"t\",\"travel\"]),boost:jackpot.active(v.owner)}))","map(v=>({id:entityId(v),...projectFields(v,['x','y','a','t','travel']),boost:jackpot.active(v.owner)}))");
 r("map(v=>projectFields(v,[\"x\",\"y\",\"id\",\"event\",\"angle\",\"t\"]))","map(v=>({id:entityId(v),key:v.id,...projectFields(v,['x','y','event','angle','t'])}))");
 r("map(f=>projectFields(f,['x','y','sx','sy','start','duration','landed']))","map(f=>({id:entityId(f),...projectFields(f,['x','y','sx','sy','start','duration','landed'])}))");
 // Actor-bound arena effects must satisfy the same concealment gate when created and projected.
 // Public ground, projectile-impact and neutral effects keep their existing behavior.
 r("function effect(o,id,event,angle=0){\n  effects.push({x:o.x,y:o.y,id,event,angle,t:time});\n }",`function effect(o,id,event,angle=0,subject=o.profile?o:null){
  const fx={x:o.x,y:o.y,id,event,angle,t:time};
  if(subject){
   fx.subject=subject;fx.life=wireLife(subject);
   fx.seen=new Set(units.filter(viewer=>ctrl(viewer)&&(subject===viewer||visible(subject,viewer))&&insideAt(fx,cameraFor(viewer),380)));
  }
  effects.push(fx);
 }
 function effectVisible(fx,viewer){
  if(!fx.subject)return true;
  if(wireLife(fx.subject)!==fx.life||fx.subject!==viewer&&!visible(fx.subject,viewer))fx.seen.delete(viewer);
  return fx.seen.has(viewer);
 }`);
 r("effect(offset(q,ward.guardAngle,50),'shield','hit',ward.guardAngle)","effect(offset(q,ward.guardAngle,50),'shield','hit',ward.guardAngle,q)");
 r("netObjects:within=>(","netObjects:(within,viewer)=>(");
 r("effects:effects.filter(v=>within(v,380)&&time-v.t<.48)","effects:effects.filter(v=>effectVisible(v,viewer)&&within(v,380)&&time-v.t<.48)");
 r("...wild.netObjects(within)","...wild.netObjects(within,viewer)");
 // Public projectile effects do not reveal a concealed source's audio position or attack style.
 r("fire:a=>emitEvent('firearm',a,null,{type:a.move.firearm,angle:a.angle})","fire:a=>emitEvent('firearm',a,null,{type:a.move.firearm,angle:a.angle,oid:entityId(a),scale:bodyScale(a.owner),range:a.move.projectileRange,speed:a.speed},a.owner)");
 r("emitEvent('firearmStop',{x:a.x+a.dx*d,y:a.y+a.dy*d},null,{hit:!!hit})","emitEvent('firearmStop',{x:a.x+a.dx*d,y:a.y+a.dy*d},null,{hit:!!hit,oid:entityId(a)})");
 r("cardImpact:(x,y,angle,m)=>emitEvent('cardImpact',{x,y},null,{angle,card:m.pokerCard||''})","cardImpact:(x,y,angle,m,owner)=>emitEvent('cardImpact',{x,y},null,{angle,card:m.pokerCard||''},owner)");
 r("function vfxThornCast(x,y,angle,kind){emitEvent('thornCast',{x,y},null,{angle,type:kind})}","function vfxThornCast(x,y,angle,kind,sound,local,source){emitEvent('thornCast',{x,y},null,{angle,type:kind},source)}");
 r("castKind,owner===p);","castKind,owner===p,owner);");
 r("electricPulse(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,false);","electricPulse(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,false,owner);");
 r("bowBurst(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,comboStep-2,false);","bowBurst(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,comboStep-2,false,owner);");
 r("vfxMuzzle(muzzle.x, muzzle.y - muzzle.visualY + 28, baseAngle, color, tier);","vfxMuzzle(muzzle.x, muzzle.y - muzzle.visualY + 28, baseAngle, color, tier,owner);");
 r("twinFlash(muzzle.x+px*offset,muzzle.y-muzzle.visualY+py*offset,baseAngle,offset,false);","twinFlash(muzzle.x+px*offset,muzzle.y-muzzle.visualY+py*offset,baseAngle,offset,false,owner);");
 r("bowBurst(x,y,arrow.angle,arrow.comboStep-2,true);","bowBurst(x,y,arrow.angle,arrow.comboStep-2,true,arrow.owner);");
 r("electricPulse(x,y,arrow.angle,true);","electricPulse(x,y,arrow.angle,true,arrow.owner);");
 r("twinFlash(x,y,arrow.angle,arrow.lateral,true);","twinFlash(x,y,arrow.angle,arrow.lateral,true,arrow.owner);");
 r("function vfxMuzzle(x,y,angle,color,tier=0){emitEvent('muzzle',{x,y},null,{angle,color,tier})}","function vfxMuzzle(x,y,angle,color,tier=0,source){emitEvent('muzzle',{x,y},null,{angle,color,tier},source)}");
 r("function bowBurst(x,y,angle,tier,contact){emitEvent('bowBurst',{x,y},null,{angle,tier,contact:!!contact})}","function bowBurst(x,y,angle,tier,contact,source){emitEvent('bowBurst',{x,y},null,{angle,tier,contact:!!contact},source)}");
 r("function electricPulse(x,y,angle,contact){emitEvent('electricPulse',{x,y},null,{angle,contact:!!contact})}","function electricPulse(x,y,angle,contact,source){emitEvent('electricPulse',{x,y},null,{angle,contact:!!contact},source)}");
 r("function twinFlash(x,y,angle,offset,hit){emitEvent('twinFlash',{x,y},null,{angle,offset,hit:!!hit})}","function twinFlash(x,y,angle,offset,hit,source){emitEvent('twinFlash',{x,y},null,{angle,offset,hit:!!hit},source)}");
 r("function vfxPull(src,target){emitEvent('pull',target,target?.profile?target:null)}","function vfxPull(src,target){emitEvent('pull',target,target?.profile?target:null,{},src)}");
 r("vfxWindPush(target.x, target.y, arrow.angle);","vfxWindPush(target.x, target.y, arrow.angle,arrow.owner);");
 r("vfxArrowImpact(target.x, target.y, arrow.angle, 'heavy');","vfxArrowImpact(target.x, target.y, arrow.angle, 'heavy',arrow.owner);");
 r("vfxArrowImpact(target.x, target.y, arrow.angle, 'leaf');","vfxArrowImpact(target.x, target.y, arrow.angle, 'leaf',arrow.owner);");
 r("function vfxWindPush(x,y,angle){emitEvent('windPush',{x,y},null,{angle})}","function vfxWindPush(x,y,angle,source){emitEvent('windPush',{x,y},null,{angle},source)}");
 r("function vfxArrowImpact(x,y,angle,kind){emitEvent('arrowImpact',{x,y},null,{angle,type:kind})}","function vfxArrowImpact(x,y,angle,kind,source){emitEvent('arrowImpact',{x,y},null,{angle,type:kind},source)}");
 r("emitEvent(\"windImpact\",q,q,{angle:a.angle,type:a.move.wind})","emitEvent(\"windImpact\",q,q,{angle:a.angle,type:a.move.wind},a.owner)");
 r("isBow ? arrow.visualY : undefined, !isBow || bowWall);","isBow ? arrow.visualY : undefined, !isBow || bowWall,arrow.owner);");
 r("function vfxArrowWall(x,y,angle,color,height=26,shown=true){if(shown)emitEvent('arrowWall',{x,y},null,{angle,color,height})}","function vfxArrowWall(x,y,angle,color,height=26,shown=true,source){if(shown)emitEvent('arrowWall',{x,y},null,{angle,color,height},source)}");
 // Add only public, presentation-specific projectile geometry/style. No origin/owner/hidden history.
 r("move:projectFields(v.move,moveFields)})); // No owner ID", "move:{...projectFields(v.move,[...moveFields,'projectileRange','hitboxHalfWidth','waveWidth','electricArrow','kick','pierce','pullToDistance']),...(v.move.status?.type?{status:{type:v.move.status.type}}:{})}})); // No owner ID");

 // A close-range, straight projectile can be born and hit between 15 Hz projections.
 // Send only a confirmed short flight, to observers who were allowed both endpoints.
 r("function emitEvent(kind,point,subject=null,data={},source=null){","function emitEvent(kind,point,subject=null,data={},source=null,audience=null){");
 r("for(const viewer of controllers.keys()){\n  if(subject", "for(const viewer of controllers.keys()){\n  if(audience&&!audience.has(viewer))continue;\n  if(subject");
 r("const pirateArt={active:", `let shortFlightId=0;
 function shortFlightStart(a){
  if(a.returnLife!=null||a.move.firearm||a.move.pullToDistance)return;
  const observers=new Set();
  for(const q of controllers.keys())if((q===a.owner||visible(a.owner,q))&&insideAt(a,cameraFor(q),220)&&(tiles[cell(a)]!==5||cell(a)===cell(q)))observers.add(q);
  if(observers.size)a.flightCue={at:time,x:a.x,y:a.y,remaining:a.remaining,observers};
 }
 function shortFlightEnd(a,d,at){
  const f=a.flightCue;if(!f)return;
  at=Math.max(f.at,Math.min(time,at));if(at-f.at>.16||d<0||!Number.isFinite(d))return;
  const x=a.x+a.dx*d,y=a.y+a.dy*d;
  if(Math.hypot(x-f.x,y-f.y)<.5)return;
  const style=projectFields(a,['angle','visualY','speed','comboStep','bowBasic','empowered','lateral','windStart','jadeId']);
  const move={...projectFields(a.move,[...moveFields,'projectileRange','hitboxHalfWidth','waveWidth','electricArrow','kick','pierce','pullToDistance']),...(a.move.status?.type?{status:{type:a.move.status.type}}:{})};
  emitEvent('shortFlight',{x,y},null,{at,oid:wireIds.get(a)||"sf"+ ++shortFlightId,start:f.at,sx:f.x,sy:f.y,initial:f.remaining,remaining:Math.max(0,f.remaining-Math.hypot(x-f.x,y-f.y)),...style,move},a.owner,f.observers);
 }
 const pirateArt={active:`);
 r("empowered, volley, lateral, trail: [{ x: sx, y: sy }], trailFxAt: 0,\n    });", "empowered, volley, lateral, trail: [{ x: sx, y: sy }], trailFxAt: 0,\n    });shortFlightStart(arrows[arrows.length-1]);");
 r("vfxPoisonSplash(origin.x, origin.y, arrow.move.splashRadius);\n        arrows.splice", "vfxPoisonSplash(origin.x, origin.y, arrow.move.splashRadius);\n        shortFlightEnd(arrow,d,time-dt+impact);\n        arrows.splice");
 r("if(arrow.move.firearm)pirateArt.stop(arrow,endDistance,stopped)", "shortFlightEnd(arrow,endDistance,time-dt+endDistance/arrow.speed);\n      if(arrow.move.firearm)pirateArt.stop(arrow,endDistance,stopped)");
 // Pointer revision is a separate, monotonic mouse/aim intent epoch (not the input seq).
 r("seq:0,x:0,y:0,aim:units[i].a,aimRevision:0,connected:true","seq:0,x:0,y:0,aim:units[i].a,aimRevision:0,pointerRev:-1,connected:true");
 r("lastSeq:c.seq,combo:q.combo","lastSeq:c.seq,pointerRev:c.pointerRev??-1,combo:q.combo");
 r("['kind','seq','x','y','attack','point','target']","['kind','seq','x','y','attack','point','target','pointerRev']");
 r("['kind','seq','type','point','target','index','offerSlot','offerId']","['kind','seq','type','point','target','index','offerSlot','offerId','pointerRev']");
 r("const pt=msg.point;","if(!Number.isSafeInteger(msg.pointerRev)||msg.pointerRev<0||msg.pointerRev<(c.pointerRev??-1)||msg.pointerRev>(c.pointerRev??-1)+100000)return fail();\n const pt=msg.point;");
 r("const a=resolvePointer(q,pt,msg.target,'basic');c.rawAim=aim(q,pt);","const fresh=msg.pointerRev!==(c.pointerRev??-1)||msg.attack&&!c.held;const a=fresh?resolvePointer(q,pt,msg.target,'basic'):c.aim;c.rawAim=aim(q,pt);c.pointerRev=msg.pointerRev;");
 r("const a=resolvePointer(q,pt,msg.target,type);c.rawAim=aim(q,pt);","const a=resolvePointer(q,pt,msg.target,type);c.rawAim=aim(q,pt);c.pointerRev=msg.pointerRev;");
 return s;
}
fs.writeFileSync(new URL('server-render-runtime.mjs',d),augment(source));
let fixture=augment(fs.readFileSync(new URL('server-clean-test-candidate.mjs',d),'utf8'));fixture=fixture.replace('view,mapFor,submit,testDamage:', 'view,mapFor,submit,testArenaEffect:(id,kind)=>{const q=units.find(q=>ctrl(q)?.id===id);if(kind==="pickup")return wild.pickup(q,{id:"shield",x:q.x,y:q.y,t:time});if(kind==="use")return wild.use(q,0);if(kind==="lower")return wild.lowerShield(q);if(kind==="block")return wild.block(q,0,null);if(kind==="king"){const k=wild.targets().find(o=>o.id==="mushroom-king");Object.assign(k,{x:q.x+220,y:q.y});return wild.damage(k,q)}},testTime:t=>{time=t},testLink:(kind,src,dst)=>{const a=units.find(q=>ctrl(q)?.id===src),b=units.find(q=>ctrl(q)?.id===dst);if(kind==="rope")b.bearPull={src:a};else if(kind==="mark")a.swordMark={target:b,until:time+3,deaths:b.profile.deaths,ownerDeaths:a.profile.deaths};else if(kind==="carry")a.activeMove={lance:"e",carried:new Set([b]),unstoppable:true};},testDamage:');fs.writeFileSync(new URL('server-render-test-candidate.mjs',d),fixture);
