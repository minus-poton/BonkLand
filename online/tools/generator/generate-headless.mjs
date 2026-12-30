import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]||'bonk-v3-objects-chain10-local');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const pieces=[...read('index.html').matchAll(/<script[^>]+src="([^"?]+)\?/g)].map(m=>m[1]).filter(f=>f==='heroes/jackpot/art.js'||/\/hero.js$|\/combat.js$|\/(?:random|registry|definitions|projectiles|state|world|hud|bot|sizing|fruit|arena|match|vfx).js$/.test(f));
const parts=pieces.map(f=>{
 let s=read(f);
 if(f.endsWith('/match.js'))s=s.slice(s.indexOf('function dealBotHeroes'),s.indexOf('function restart()'))+s.slice(s.indexOf('function stepCombatFrame'),s.indexOf('function resetCanvasFrame'));
 return s;
});
const src=parts.join('\n');
const silenced=[...new Set([...src.matchAll(/\b((?:sfx|announcer|music)\w+)\s*\(/g)].map(x=>x[1]))];
const pre=`export function makeMatch(seed){
const noop=()=>{};
const el=new Proxy(function(){},{get(_,k){if(k===Symbol.iterator)return function*(){};if(k===Symbol.toPrimitive)return ()=>0;return el},apply(){return el}});
const env={window:el,matchMedia:()=>({matches:false}),heroSpriteRegistry:{jackpot:{actions:[]}},loadSprite:()=>({}),customSpriteImages:[],inView:()=>false,groveBurst:noop,Path2D:class{constructor(){return el}},DOMMatrix:class{constructor(){return el}},document:el,Image:class{},jadeArt:{origin:(q,m)=>({id:m.projectileKind==="leaf"?(q.act===3?1:0):m.projectileKind==="poison_flask"?2:m.status?.type==="root"?3:4}),impact:noop},nearPlayer:()=>false,pokerManArt:el,jackpotArt:el,pirateArt:{fire:noop,stop:noop,active:q=>q.profile.heroClass.id==='pirate',tick:noop,swing:noop},lancerArt:el,swordArt:el,pokerArt:el,windArt:el,ninjaArt:el,ArenaItems:el,matchMode:'ffa',touchActive:false,mouseAttackHeld:false,basicTapPending:false,serviceHeldAttack:noop,vector:()=>[0,0],playerAim:()=>0,shake:noop,sfxMaster:null,sfxVolume:0,sfxMuted:true};
for(const name of ${JSON.stringify(silenced)})env[name]=noop;
let {${['window','matchMedia','heroSpriteRegistry','loadSprite','customSpriteImages','inView','groveBurst','Path2D','DOMMatrix','document','Image','jadeArt','nearPlayer','pokerManArt','jackpotArt','pirateArt','lancerArt','swordArt','pokerArt','windArt','ninjaArt','ArenaItems','matchMode','touchActive','mouseAttackHeld','basicTapPending','serviceHeldAttack','vector','playerAim','shake','sfxMaster','sfxVolume','sfxMuted',...silenced].filter((k,i,a)=>a.indexOf(k)===i&&!new RegExp('(?:function|const|let|var)\\s+'+k+'\\b').test(src)).join(',')}}=env;
`;
const api=`
refreshHud=showChoices=refreshActiveHud=mapTerrain=()=>{};
simulationRandom=randomStream(seed);
const cancelAnimationFrame=()=>{};
function resetGame(){arrows.length=poisonSeeds.length=0;newWorld();profiles=[heroClasses.frontliner,...dealBotHeroes(9)].map(makeProfile);units=profiles.map(pf=>unit(0,pf));p=units[0];b=units[1];placeEntrants();wild.reset();jackpot.reset();}
time=0;resetGame();
function snapshot(){return {time,units:units.map((q,i)=>({i,hero:q.profile.heroClass.id,x:q.x,y:q.y,a:q.a,hp:q.hp,stamina:q.stamina,act:q.act,kills:q.profile.kills,deaths:q.profile.deaths,assists:q.profile.assists,level:q.profile.level,xp:q.profile.xp})),loot:loot.length,items:items.length,arrows:arrows.length}}
return {step:dt=>stepMatch(dt),snapshot,validate:()=>units.filter(q=>q.hp&&(!safe(q)||!Number.isFinite(q.stamina)||q.stamina<-.01||q.stamina>maxStamina(q)+.01)).length};
}
`;
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname),'headless-candidate.mjs'),pre+src+api);
console.log({sourceFiles:pieces.length,generatedBytes:Buffer.byteLength(pre+src+api),silenced:silenced.length});
