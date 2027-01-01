const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(process.argv[2]||'../bonk-crater-base'),mode=process.argv[3]||'candidate',variant=mode==='baseline'?'baseline':'candidate';
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|crater|arena|match|vfx).js$/.test(f));
const noop=()=>{};
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}});
const env={location:{search:""},window:el,customSpriteImages:[],loadSprite:el,heroSpriteRegistry:el,matchMedia:el,inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},assert,variant,document:el,Image:class{decode(){return Promise.resolve()}},pokerManArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:{load:()=>Promise.resolve({})},matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true,encounterSfx:{play:noop,stop:noop},clearMouseAttack:noop,clearTouch:noop};
let src=pieces.map(f=>{
 let s=f.endsWith('/crater.js')&&mode==='candidate'?fs.readFileSync(path.join(__dirname,'src/engine/crater.js'),'utf8'):read(f);
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'));
 return s;
}).join('\n');
for(let [,k] of src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g))env[k]=noop;
const jade=read('src/engine/render.js').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m);
assert(jade,'Missing Druid projectile helpers');
src+='\n'+jade[0];
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const run=new AsyncFunction(...Object.keys(env),src+`
refreshHud=showChoices=refreshActiveHud=mapTerrain=syncFfaHeader=()=>{};
let passed=0;
const check=(ok,label)=>{assert(ok,label);passed++};
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);passed++};
const record={variant,overlap:[],xp:[],defense:[]};
await crater.prepare('ffa','crater');crater.select('ffa');
function fixtureReset(n,hero=heroClasses.frontliner){
 simulationRandom=randomStream(9);time=left=topRow=0;tiles.fill(0);loot.length=0;items=[];refill=itemRefill=Infinity;
 profiles=Array.from({length:n},(_,i)=>makeProfile(i===0?hero:heroClasses.frontliner));
 units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];
 units.forEach((q,i)=>Object.assign(q,{x:2400+40*Math.cos(i*2*Math.PI/n),y:2000+40*Math.sin(i*2*Math.PI/n),hp:500,inv:0}));
 crater.reset([],()=>null);wild.reset();
 crater.reset([],()=>null);
}
function trialTick(t){const dt=t-time;time=t;crater.tick(dt,[],()=>null,()=>{})}
for(let n=1;n<=10;n++){
 fixtureReset(n);trialTick(29.99);trialTick(30);trialTick(31.5);trialTick(33);
 const damages=units.map(q=>500-q.hp);
 eq(damages,Array(n).fill(variant==='candidate'?26:26*n),'overlap '+n);
 record.overlap.push({n,damages});
 trialTick(59.99);trialTick(60);trialTick(63);
 eq(units.map(q=>500-q.hp),Array(n).fill(variant==='candidate'?52:52*n>500?500:52*n),'second wave '+n);
 trialTick(63.5);eq(units.map(q=>500-q.hp),Array(n).fill(variant==='candidate'?52:52*n>500?500:52*n),'wave cleanup '+n);
}
fixtureReset(3);p.x=1200;p.y=2000;units[1].x=2400;units[2].x=3600;trialTick(30);trialTick(33);
eq(units.map(q=>500-q.hp),[26,26,26],'separated impacts');
fixtureReset(2);p.x=2000;p.y=2000;units[1].x=2160;units[1].y=2000;trialTick(30);trialTick(33);eq(units.map(q=>500-q.hp),[26,26],'strict radius boundary');
fixtureReset(4);p.inv=10;units[1].rexHold={id:'rex'};units[2].hp=0;units[3].shield=100;trialTick(30);trialTick(33);
eq(units.map(q=>q.hp),[500,500,0,variant==='candidate'?474:448],'inv held dead shield');record.defense.push({inv:p.hp,held:units[1].hp,dead:units[2].hp,shield:units[3].hp});
fixtureReset(3,jackpotHero);trialTick(30);p.disguise=true;trialTick(33);
eq(500-p.hp,variant==='candidate'?0:52,'disguise consumes one strike');check(!p.disguise,'disguise reveal');record.defense.push({disguise:500-p.hp});
fixtureReset(2);
const stream=simulationRandom;let rolls=0;simulationRandom=()=>rolls++?0.99:0;
trialTick(30);simulationRandom=stream;p.inv=1;trialTick(31.66);eq(p.hp,500,'first invulnerable');
p.inv=0;trialTick(32.38);eq(p.hp,474,'later impact after immunity expires');
trialTick(33);eq(p.hp,474,'not hit twice after immunity');
fixtureReset(2);trialTick(30);trialTick(33);time=33;
const rock={x:p.x,y:p.y,id:'rock',hp:2,volcanic:true};
wild.damage(rock,p);eq(rock.hp,1,'rock first hit');wild.damage(rock,p);eq(rock.hp,0,'rock dies second hit');
eq(p.hp,500-(variant==='candidate'?26:52)-32,'rock unaffected by meteor cap');
wild.damage(rock,p);eq(p.hp,500-(variant==='candidate'?26:52)-32,'dead rock cannot reexplode');
function makeTurtle(){
 const o={id:'turtle',hp:15,r:100,x:2400,y:2000,state:'idle',volcanic:true};
 for(let i=0;i<14;i++){wild.damage(o,p);check(o.hp===14-i&&o.state==='spin','turtle hit '+i)}
 eq(loot.length,0,'no XP before death');wild.damage(o,p);eq(o.hp,0,'turtle death');eq(loot.length,26,'same visible crystal count');
 const total=loot.reduce((a,m)=>a+m.v,0);eq(total,variant==='candidate'?245:520,'raw value');wild.damage(o,p);eq(loot.length,26,'no repeat reward');
 return {total,tiers:Object.fromEntries(values.slice(1).map(v=>[v,loot.filter(m=>m.v===v).length]))}
}
for(const lv of [1,6,10,14,15]){
 fixtureReset(1);
 p.profile.level=lv;p.profile.skills=[];p.hp=maxHp(p);
 const info=makeTurtle();
 time=1;
 loot.forEach(m=>Object.assign(m,{x:p.x,y:p.y}));
 forage(.01);
 const value={start:lv,end:p.profile.level,xp:p.profile.xp,reserve:p.profile.reserveXp,leftover:loot.length,...info};
 record.xp.push(value);
 if(lv===1)eq([p.profile.level,p.profile.xp],variant==='candidate'?[6,115]:[10,95],'level 1 outcome');
 if(lv===6)eq([p.profile.level,p.profile.xp],variant==='candidate'?[9,85]:[12,95],'level 6 outcome');
 if(lv===15)eq(p.profile.reserveXp,150,'reserve cap');
 check(p.profile.level<=15&&p.profile.reserveXp<=150,'legal xp caps');
}
fixtureReset(1);const raw=makeTurtle();let solo=0;for(const m of loot)solo+=farmXpValue(p,m);
eq(solo,raw.total*2,'regular farm XP total');p.profile.skills=['forager'];let forager=0;for(const m of loot)forager+=farmXpValue(p,m);
eq(forager,Math.floor(solo*1.25),'Forager bonus unchanged');
record.farm={solo,forager};
fixtureReset(3);const raw2=makeTurtle();units[1].profile.level=units[2].profile.level=4;
let catchup=0;for(const m of loot)catchup+=farmXpValue(p,m);eq(catchup,Math.floor(raw2.total*2*1.25),'catchup bonus unchanged');
p.profile.skills=['forager'];p.profile.catchupQuarters=p.profile.foragerQuarters=0;let both=0;for(const m of loot)both+=farmXpValue(p,m);
eq(both,raw2.total*3,'stacked catchup and Forager');
record.farm.catchup=catchup;record.farm.both=both;
fixtureReset(1);const rex={id:'rex',x:2400,y:2000,hp:1,r:66,volcanic:true};
wild.damage(rex,p);eq(loot.length,20,'rex reward count unchanged');record.rex=loot.map(m=>m.v);
record.regressionChecks=passed;console.log(JSON.stringify(record,null,2));
`);
run(...Object.values(env)).catch(e=>{console.error(e.stack);process.exitCode=1});
