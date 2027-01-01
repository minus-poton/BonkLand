import fs from 'node:fs';
const d=new URL('.',import.meta.url);
function replace(s,a,b){if(s.split(a).length!==2)throw Error('Encounter audio anchor mismatch: '+a.slice(0,120));return s.replace(a,()=>b)}
for(const name of ['server-render-runtime.mjs','server-render-test-candidate.mjs']){
 const p=new URL(name,d);let s=fs.readFileSync(p,'utf8');
 const cue=(kind,point='q',args='')=>"encounterCue('"+kind+"',"+point+args+")";
 const r=(a,b)=>s=replace(s,a,b);
 r('function pokerCastSkill(q,index,angle){',`const pokerHiddenAudio=new WeakSet();
function encounterCue(type,o,level=.56,ms=110,range=840){emitEvent('craterSound',o,o?.profile?o:null,{type,level,ms,range})}
function pokerCastSkill(q,index,angle){`);
 r('   q.pokerSuit=chosen','   q.pokerSuit=chosen\n   '+cue('choose'));
 r('  q.pokerPick={start:time,until:time+9,pool,index}','  q.pokerPick={start:time,until:time+9,pool,index}\n  '+cue('shuffle'));
 r('   q.pokerStealthUntil=time+3','   q.pokerStealthUntil=time+3\n   pokerHiddenAudio.add(q);if(controllers.has(q))emitPrivate(q,"craterSound",{x:q.x,y:q.y,type:"club",level:.56,ms:110,range:840})');
 r('   q.pokerSpadeUntil=time+1','   q.pokerSpadeUntil=time+1\n   '+cue('spade'));
 r('function pokerTick(q,enemies,dt){\n if(q.profile.heroClass!==pokerManHero)return','function pokerTick(q,enemies,dt){\n if(q.profile.heroClass!==pokerManHero)return\n if(pokerHiddenAudio.has(q)&&!(q.pokerStealthUntil>time)){pokerHiddenAudio.delete(q);if(q.hp)'+cue('appear')+'}');
 r('function fireArrow(owner, move, spread=0, ambush=Boolean(owner.ambushArmed)) {','function fireArrow(owner, move, spread=0, ambush=Boolean(owner.ambushArmed)) {\n  if(move.pokerCard==="basic")'+cue('deal','owner')+';else if(move.pokerCard==="diamond")'+cue('diamond','owner')+';else if(move.pokerCard==="heart")'+cue('heart','owner',',.54,650')+';');
 r('  if(id===king)keepGroundReachable()','  if(id===king){keepGroundReachable();'+cue('king','v',',.58,600,1350')+'}');
 r('  if(o.id===boar){o.flash=time+.12;return}','  if(o.id===boar){o.flash=time+.12;'+cue('boarHit','o',',.52')+';return}');
 r('  if(!o.hp)o.respawn=time+45','  if(!o.hp){o.respawn=time+45;'+cue('kingDeath','o')+'}');
 r('  if(o.hp%3===0){\n   const n=o.hp?3+rnd(3):12+rnd(7)','  if(o.hp%3===0){\n   '+cue('drop','o',',.42')+';\n   const n=o.hp?3+rnd(3):12+rnd(7)');
 fs.writeFileSync(p,s);
}
