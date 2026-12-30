import fs from 'node:fs';
const dir=new URL('./',import.meta.url);let s=fs.readFileSync(new URL('headless-candidate.mjs',dir),'utf8');
function replace(before,after){if(s.split(before).length!==2)throw Error('ambiguous patch '+before.slice(0,100));s=s.replace(before,after);}
replace('export function makeMatch(seed){','export function makeMatch(seed,options={}){');
replace('const noop=()=>{};',`const serverMode=Array.isArray(options.humans),controllers=new Map();
const isServerHuman=q=>serverMode&&controllers.has(q);
const controlled=q=>isServerHuman(q)||(!serverMode&&q===p);
const serverVector=q=>{const c=controllers.get(q);return c?[c.x,c.y]:[0,0]};
const serverAim=q=>controllers.get(q)?.aim??q.a;
const noop=()=>{};`);
replace('if(q!==p&&bot&&q.hp&&q.act!==1){','if(!controlled(q)&&bot&&q.hp&&q.act!==1){');
replace('if(q.act===1&&q.shield>time){if(q!==p&&bot)botGuard(q,dt);','if(q.act===1&&q.shield>time){if(!controlled(q)&&bot)botGuard(q,dt);');
replace('if(q===p){let [x,y]=vector();q.a=x||y?Math.atan2(y,x):playerAim(false,false);if(x||y){q.lastMoveHeading=q.a;shift(q,q.a,moveSpeed(q,q.profile.heroClass.speed,q.a,dt)*dt,true)}}','if(controlled(q)){let [x,y]=isServerHuman(q)?serverVector(q):vector();q.a=x||y?Math.atan2(y,x):isServerHuman(q)?serverAim(q):playerAim(false,false);if(x||y){q.lastMoveHeading=q.a;shift(q,q.a,moveSpeed(q,q.profile.heroClass.speed,q.a,dt)*dt,true)}}');
replace("}else while(pf.skills.length<skillCount(pf)){","}else if(!isServerHuman(q))while(pf.skills.length<skillCount(pf)){");
replace('profiles=[heroClasses.frontliner,...dealBotHeroes(9)].map(makeProfile);units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];placeEntrants();wild.reset();',`const chosen=serverMode?options.humans.map(h=>{const hero=HERO_LIST.find(v=>v.id===h.hero);if(!hero)throw Error("unknown hero");return hero;}):[heroClasses.frontliner];if(chosen.length>10||serverMode&&chosen.length<2)throw Error("invalid real-player count");profiles=[...chosen,...dealBotHeroes(10-chosen.length)].map(makeProfile);units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];if(serverMode)for(let i=0;i<chosen.length;i++)controllers.set(units[i],{id:options.humans[i].id,seq:0,x:0,y:0,aim:0});placeEntrants();wild.reset();`);
replace('return {step:dt=>stepMatch(dt),snapshot,validate:',`function input(id,msg){let q=units.find(q=>controllers.get(q)?.id===id);if(!q||!msg||!Number.isSafeInteger(msg.seq)||msg.seq<=controllers.get(q).seq||msg.seq>controllers.get(q).seq+1000||![-1,0,1].includes(msg.x)||![-1,0,1].includes(msg.y)||!Number.isFinite(msg.aim)||Math.abs(msg.aim)>Math.PI||typeof msg.attack!=="boolean")return false;const c=controllers.get(q);Object.assign(c,{seq:msg.seq,x:msg.x,y:msg.y,aim:msg.aim});if(msg.attack&&q.hp&&q.act===1&&q.shield<=time&&q.stunUntil<=time&&q.paralyzeUntil<=time&&q.basicWalkReadyAt<=time+1e-7)attack(q,c.aim);return true}
function arrangeDuel(){if(!serverMode||controllers.size!==2)throw Error("test fixture");tiles.fill(0);items=[];loot.length=0;itemRefill=refill=Infinity;for(const q of units.slice(2)){q.hp=0;q.dead=Infinity}for(const [i,q] of units.slice(0,2).entries())Object.assign(q,{x:2500+i*70,y:2440,a:i?Math.PI:0,inv:0,act:1,stamina:maxStamina(q),hp:maxHp(q),stunUntil:0,rootUntil:0,paralyzeUntil:0,shield:0,basicWalkReadyAt:0});for(const v of wild.targets())Object.assign(v,{x:6000,y:4000,ready:Infinity,until:Infinity,state:"idle"});}
return {step:dt=>stepMatch(dt),snapshot,input,arrangeDuel,validate:`);
fs.writeFileSync(new URL('multi-human-candidate.mjs',dir),s);
