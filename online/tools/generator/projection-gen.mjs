import fs from 'node:fs';
const d=new URL('./',import.meta.url);let s=fs.readFileSync(new URL('controller-candidate.mjs',d),'utf8');
function r(a,b){if(s.split(a).length!==2)throw Error('expected one: '+a.slice(0,100)+' got '+(s.split(a).length-1));s=s.replace(a,b)}
// Never serialize engine objects (cycles, owner, token, RNG state, private fields).
r('return {takeHeld,itemCue,audio,prepareArt,reset,silence,pickup,tick,melee,targets,','return {netObjects:within=>({drops:drops.filter(v=>within(v,235)).map(v=>projectFields(v,["x","y","id","t"])),traps:traps.filter(v=>within(v,235)).map(v=>projectFields(v,["x","y","t"])),blades:blades.filter(v=>within(v,220)).map(v=>({...projectFields(v,["x","y","a","t","travel"]),boost:jackpot.active(v.owner)})),effects:effects.filter(v=>within(v,380)&&time-v.t<.48).map(v=>projectFields(v,["x","y","id","event","angle","t"]))}),takeHeld,itemCue,audio,prepareArt,reset,silence,pickup,tick,melee,targets,');
r('function snapshot(){',`
const actorId=q=>'f'+units.indexOf(q);
const wireIds=new WeakMap();let nextWireId=0;
function entityId(o){if(!wireIds.has(o))wireIds.set(o,'e'+ ++nextWireId);return wireIds.get(o)}
function projectFields(obj,keys){const out={};for(const k of keys){const v=obj?.[k];if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))out[k]=v}return out}
const renderFields=['x','y','a','act','t','dur','moving','stride','walkBlend','dir','dashDistance','stompDashT','stompDashDur','stompDashA','hitFlash','inv','animSeed','arrivedAt','morphUntil','shield','guardAngle','blockedAt','large','magnet','speedUntil','rushUntil','frenzyUntil','surgeAuraUntil','ascendUntil','pokerSuit','pokerSpadeUntil','pokerHeartSpeedUntil','pokerClubUntil','pokerDiamondBuffShots','tripleShots','tripleShotsUntil','ambushUntil','ambushArmed','wolfHuntUntil'];
const moveFields=['act','duration','impact','blade','ninja','lance','wind','firearm','projectileKind','pokerCard','castSuit','chip','pokerSpade','pokerHeart','crimsonSlash','dashRange','dashSpeed','mobileCast','mobileStomp','beat','rideStopped','range','arc','sweep','buffShots','quakeSkill'];
function actorState(q,self){
 const pf=q.profile;
 return {id:actorId(q),hero:pf.heroClass.id,form:pf.activeForm||null,level:pf.level,scale:bodyScale(q),hp:q.hp,maxHp:maxHp(q),lead:leads(q),...projectFields(q,renderFields),inBush:tiles[cell(q)]===5,disguise:self&&!!q.disguise,venom:!!q.venom,bleed:!!q.bleed,move:q.activeMove?projectFields(q.activeMove,moveFields):q.basicMove?projectFields(q.basicMove,moveFields):null};
}
function selfState(q){
 const pf=q.profile,c=ctrl(q),offer=q.hp&&pf.skills.length<skillCount(pf)?pf.offer?.options||[]:[];
 return {...actorState(q,true),xp:pf.xp,reserveXp:pf.reserveXp,skills:pf.skills.slice(),offer:offer.map(o=>({id:o.id,name:o.name,minLevel:o.minLevel})),offerSlot:pf.skills.length,stamina:q.stamina,maxStamina:maxStamina(q),ready:pf.skillReady.slice(),held:q.held,heldNext:q.heldNext,lastSeq:c.seq,combo:q.combo,pending:q.pendingSkill?.index??null,rootUntil:q.rootUntil,stunUntil:q.stunUntil,paralyzeUntil:q.paralyzeUntil,rolling777:!!q.spin777,rollAt:q.spin777?.at??null,reward777:q.win777??null};
}
function cameraFor(q){return {x:Math.round(clamp(q.x-600,-80,W*T-1120)),y:Math.round(clamp(q.y-400,-80,H*T-720))}}
function insideAt(v,cam,pad=0){return Math.abs(v.x-cam.x-600)<=600+pad&&Math.abs(v.y-cam.y-400)<=400+pad}
function canSee(viewer,q){return q===viewer||visible(q,viewer)}
function view(id){
 const viewer=units.find(q=>ctrl(q)?.id===id);if(!viewer)return null;
 const cam=cameraFor(viewer),within=(v,pad)=>insideAt(v,cam,pad);
 const seen=units.filter(v=>v!==viewer&&canSee(viewer,v));
 const actors=seen.filter(v=>within(v,520)&&(v.hp||v.act===7&&v.t<v.dur*.65+.45)).map(v=>actorState(v,false));
 // Disguise is shown as a map prop outside bushes; do not attach player identity, HP, skills, movement or session to that prop.
 const props=units.filter(v=>v!==viewer&&v.hp&&v.disguise&&tiles[cell(v)]!==5&&within(v,230)).map(v=>({x:v.x,y:v.y,kind:jackpot.active(v)?'tree-disguise':'bush-disguise'})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const radar=seen.filter(v=>v.hp).map(v=>({x:v.x,y:v.y,lead:leads(v)})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const bosses=wild.targets(),kingRadar=bosses.filter(v=>v.id==='mushroom-king'&&v.hp).map(v=>({x:v.x,y:v.y})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const neutral=bosses.filter(v=>within(v,300)||v.id==='wild-boar'&&v.state==='windup'&&within(v,720)).map(v=>({id:entityId(v),kind:v.id,...projectFields(v,['x','y','a','r','hp','state','t','until','flash','last']),invulnerable:!Number.isFinite(v.hp),fruit:v.fruit?.filter(f=>!f.taken).map(f=>projectFields(f,['x','y','sx','sy','start','duration','landed']))||[]}));
 const mapItems=items.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','kind','air','angle','speed','age','flight','primed','boost'])}));
 const mushrooms=loot.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','t','v'])}));
 const projectiles=arrows.filter(v=>within(v,220)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','visualY','speed','remaining','comboStep','bowBasic','empowered','lateral','returning','windStart']),move:projectFields(v.move,moveFields)})); // No owner ID or historical trajectory of a hidden fighter.
 const seeds=poisonSeeds.filter(v=>poisonSeedValid(v)&&within(v,poisonSeedRadius+4)).map(v=>({id:entityId(v),...projectFields(v,['x','y','armedAt','expiresAt'])}));
 const zones=quakeZones.filter(v=>within(v,v.radius+40)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','arc','radius','at','expiresAt'])}));
 const scoreboard=units.map(v=>({id:actorId(v),hero:v.profile.heroClass.id,level:v.profile.level,kills:v.profile.kills,deaths:v.profile.deaths,assists:v.profile.assists,rank:rankPlace(v),alive:v.hp>0}));
 return {version:1,time,phase:time>=360?'ended':'match',zone:{left,topRow},self:selfState(viewer),actors,props,radar,kingRadar,scoreboard,neutral,items:mapItems,mushrooms,projectiles,seeds,zones,...wild.netObjects(within)};
}
function mapFor(id){return units.some(q=>ctrl(q)?.id===id)?{version:1,w:W,h:H,tile:T,terrain:Array.from(tiles)}:null}
function targetFor(q,target,point){
 if(typeof target!=='string')return null;
 const v=units.find(v=>actorId(v)===target);
 if(!v||v===q||!v.hp||!canSee(q,v)||!insideAt(v,cameraFor(q),520))return null;
 const scale=bodyScale(v),dx=(point.x-v.x)/scale,dy=(point.y-v.y)/scale;
 // Same broad envelope as browser's alpha-pixel hit test. Client needs exact draw hit; server never trusts unseen targets or a target outside envelope.
 if(Math.abs(dx)>140||dy < -230||dy>65)return null;
 return v;
}
function resolvePointer(q,point,target,type){
 const v=targetFor(q,target,point);
 if(v&&(type==='basic'||type==='Q'||type==='E'||type==='item'&&q.held==='sword'))return aim(q,v);
 if((type==='basic'||type==='Q'||type==='E')&&q.profile.heroClass===heroClasses.marksman)return bowAimAngle(q,point);
 return aim(q,point)
}
function submit(id,msg){
 const q=units.find(q=>ctrl(q)?.id===id),c=q&&ctrl(q);
 // Strict field whitelist: no health, damage, position, result, cooldown, nested object or forged session accepted.
 const fail=()=>({seq:null,received:false,status:'rejected'});
 if(!c||!msg||Object.getPrototypeOf(msg)!==Object.prototype||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000)return fail();
 const kind=msg.kind,type=msg.type;
 const allowed=kind==='input'?['kind','seq','x','y','attack','point','target']:kind==='command'?['kind','seq','type','point','target','index','offerSlot']:null;
 if(!allowed||Object.keys(msg).some(k=>!allowed.includes(k)))return fail();
 const pt=msg.point;
 if(!pt||Object.getPrototypeOf(pt)!==Object.prototype||Object.keys(pt).length!==2||!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||pt.x < -160||pt.y < -160||pt.x>W*T+160||pt.y>H*T+160)return fail();
 if(msg.target!==undefined&&(typeof msg.target!=='string'||!/^f[0-9]$/.test(msg.target)))return fail();
 if(kind==='input'){
  if(![-1,0,1].includes(msg.x)||![-1,0,1].includes(msg.y)||typeof msg.attack!=='boolean')return fail();
  const a=resolvePointer(q,pt,msg.target,'basic');c.rawAim=aim(q,pt);
  return {seq:msg.seq,received:input(id,{seq:msg.seq,x:msg.x,y:msg.y,attack:msg.attack,aim:a}),status:'input'};
 }
 if(!['basic','dash','Q','E','item','pick'].includes(type))return fail();
 if(type==='pick'){
  if(!Number.isInteger(msg.index)||msg.index<0||msg.index>2||!Number.isInteger(msg.offerSlot)||msg.offerSlot!==q.profile.skills.length)return fail()
 }else if('index'in msg||'offerSlot'in msg)return fail();
 const a=resolvePointer(q,pt,msg.target,type);c.rawAim=aim(q,pt);
 const applied=command(id,{seq:msg.seq,type,aim:a,index:msg.index});
 return {seq:msg.seq,received:true,status:applied?'processed':'blocked'};
}
function snapshot(){`);
r('heroIds:HERO_LIST.map(h=>h.id),testArrows:', 'heroIds:HERO_LIST.map(h=>h.id),view,mapFor,submit,testTile:(x,y,id)=>{tiles[y*W+x]=id},testArrows:');
r('q.guardAngle=isServerHuman(q)?serverAim(q):','q.guardAngle=isServerHuman(q)?(ctrl(q).rawAim??serverAim(q)):');
r('angle=x||y?Math.atan2(y,x):serverAim(q);if(q.activeMove','angle=x||y?Math.atan2(y,x):(ctrl(q).rawAim??serverAim(q));if(q.activeMove');
// Invalid direct engine data fails closed, while zero-damage legal crowd-control moves remain valid.
r('const sameVolley=arrowVolley&&o.volleyInv===arrowVolley;', 'if(!m||m.damage!==undefined&&(!Number.isFinite(m.damage)||m.damage<0)||m.basicDamageMult!==undefined&&(!Number.isFinite(m.basicDamageMult)||m.basicDamageMult<0)||projectileAngle!==null&&!Number.isFinite(projectileAngle)||contact?.angle!==undefined&&!Number.isFinite(contact.angle))return false;\n const sameVolley=arrowVolley&&o.volleyInv===arrowVolley;');
r('const a=contact?.angle??projectileAngle??aim(q,o),old=o.hp;', 'const a=contact?.angle??projectileAngle??aim(q,o),old=o.hp;\n if(!Number.isFinite(a)||!Number.isFinite(old))return false;');
r('o.hp=Math.max(0,o.hp-damage)', 'if(!Number.isFinite(damage)||damage<0)return false;\n o.hp=Math.max(0,o.hp-damage)');
r('function itemDamage(q,n,owner,source="Bẫy gai"){if(!q.hp||q.inv)return;', 'function itemDamage(q,n,owner,source="Bẫy gai"){if(!Number.isFinite(n)||n<0||!q.hp||q.inv)return;');
r('function castHeroSkill(q,index,angle){\n if(q.shield>time)', 'function castHeroSkill(q,index,angle){\n if(!Number.isFinite(angle))return false;\n if(q.shield>time)');
r('function requestSkill(q,index,angle,fromBar=false){\n if(q.shield>time)', 'function requestSkill(q,index,angle,fromBar=false){\n if(!Number.isFinite(angle))return;\n if(q.shield>time)');
r('function attack(q,a){if(q.shield>time', 'function attack(q,a){if(!Number.isFinite(a))return false;if(q.shield>time');
r('view,mapFor,submit,testTile:', 'view,mapFor,submit,testDamage:(src,dst,n)=>hit(units.find(q=>ctrl(q)?.id===src),units.find(q=>ctrl(q)?.id===dst),{damage:n,kick:0,isItem:true},false,true),testItemDamage:(dst,n)=>itemDamage(units.find(q=>ctrl(q)?.id===dst),n,null),testAngle:(id,a)=>castHeroSkill(units.find(q=>ctrl(q)?.id===id),0,a),testTile:');
fs.writeFileSync(new URL('projection-candidate.mjs',d),s);
