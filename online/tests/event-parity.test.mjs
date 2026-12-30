import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMatch} from './generated-test-runtime.mjs';
import vm from 'node:vm';
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++};
function setup(hero,b='frontliner'){const g=makeMatch(19,{humans:[{id:'a',hero},{id:'b',hero:b}]});g.arrangeDuel();return g}
const step=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
const latest=(g,id,k)=>g.view(id).events.filter(e=>e.kind===k).at(-1);
let g=setup('marksman');
g.testDamage('a','b',999);let k1=latest(g,'a','killConfirm');
step(g,100);g.testGrant('b',{fixture:{x:2570,y:2440,inv:0,hp:1,act:1}});g.testDamage('a','b',999);let k2=latest(g,'a','killConfirm');
for(const e of [k1,k2]){
 ok(e&&Object.keys(e).sort().join()==='at,banner,kind,seq','private kill event only');
 ok(Object.keys(e.banner).sort().join()==='at,multi,shutdown,streak,title','banner whitelist; no victim detail/id/coordinates');
}
ok(k1.banner.multi===1&&k2.banner.title==='DOUBLE KILL'&&k1.seq<k2.seq,'distinct actual kill events');
ok(!latest(g,'b','killConfirm'),'recipient scoped');
g=setup('pirate');g.testGrant('b',{fixture:{x:2750,y:2440}});g.command('a',{seq:1,type:'Q',aim:0});step(g,12);
let fire=latest(g,'a','firearm');let projectile=g.view('a').projectiles.find(o=>o.move.firearm==='Q');
ok(fire&&projectile&&fire.oid===projectile.id,'public projectile correlation');
ok([fire.scale,fire.range,fire.speed].every(Number.isFinite)&&!('actor'in fire)&&!('owner'in fire),'public muzzle only');
step(g,60);let stop=latest(g,'a','firearmStop');
ok(stop&&stop.oid===fire.oid&&!('type'in stop)&&!('angle'in stop),'exact public termination');
g=setup('pirate');g.testTile(31,30,5);g.testGrant('b',{fixture:{x:2780,y:2440}});g.command('a',{seq:1,type:'Q',aim:0});step(g,15);
ok(!latest(g,'b','firearm'),'concealed source not published');
ok(g.view('b').projectiles.every(o=>!('owner'in o)&&!('sx'in o)&&!('sy'in o)),'projectile public fields only');
g=setup('jackpot');g.command('a',{seq:1,type:'E',aim:0});
const roll=latest(g,'a','heroSound');ok(roll?.key==='E-slot'&&!('actor'in roll)&&!('x'in roll),'private E-slot');
ok(!latest(g,'b','heroSound'),'other players no private jackpot sound');
g=setup('jackpot');g.testGrant('a',{fixture:{win777:'bomb'}});g.testGrant('b',{fixture:{x:2750,y:2440}});g.command('a',{seq:1,type:'E',aim:0});step(g,60);
let explosion=latest(g,'b','jackpotExplosion'),cue=latest(g,'b','itemCue');ok(explosion&&cue?.type==='chip','actual boosted bomb and item cue');
ok(!('actor'in explosion)&&!('owner'in explosion),'public bomb impact only');
g=makeMatch(3,{humans:[{id:'a',hero:'jackpot'},{id:'b',hero:'frontliner'}]});
const boar=g.view('a').neutral.find(z=>z.kind==='wild-boar');ok(boar,'real boar fixture');g.testGrant('a',{fixture:{x:boar.x-100,y:boar.y,inv:0,hp:100}});step(g,60);
const boss=g.view('a').events.filter(e=>e.kind==='bossSound');ok(boss.some(e=>e.type==='snort')&&boss.some(e=>e.type==='charge'),'actual warning and charge cues');
// Exact dispatcher source, intercept presentation-only calls; exercise duplicates, restored durable banner, and private message.
const code=fs.readFileSync(new URL('../client/online-render.js',import.meta.url),'utf8');
const start=code.indexOf('function onlineEvent(e){'),end=code.indexOf('function onlineUpdateHud(',start);
const calls=[],actor={life:0,actionId:1,profile:{heroClass:'jackpot'},x:10,y:20},r={banner:{title:'LATEST'}};
const ctx=vm.createContext({onlineEventSeq:0,onlineActors:new Map([['f0',actor]]),p:actor,battleRecord:()=>r,sfxKill:(o,k)=>calls.push(['kill',r.banner.title,o===null,k===actor]),jackpotHero:'jackpot',pirateHero:'pirate',swordHero:'sword',windHero:'wind',lancerHero:'lance',ninjaHero:'ninja',pirateArt:{netFire:e=>calls.push(['fire',e.oid]),netStop:e=>calls.push(['stop',e.oid]),swing:()=>{}},jackpot:{play:(q,key)=>calls.push(['jackpot',key]),explode:e=>calls.push(['explosion',e.x])},wild:{netAudio:e=>calls.push(['arena',e.kind,e.type])}});
vm.runInContext(code.slice(start,end),ctx);
const evs=[{seq:1,kind:'killConfirm',banner:k1.banner},{seq:2,kind:'killConfirm',banner:k2.banner},{seq:3,kind:'heroSound',key:'E-slot'},{seq:4,kind:'heroSound',key:'impact2',actor:'f0',life:0,actionId:1},{...fire,seq:5},{...stop,seq:6},{...explosion,seq:7},{...cue,actor:'f0',life:0,actionId:1,seq:8},{...boss[0],seq:9}];
for(const e of evs){ctx.onlineEvent(e);ctx.onlineEvent(e)}
ok(calls.length===evs.length,'duplicate event sequence ignored exactly once');
ok(calls[0][1]==='HẠ GỤC'&&calls[1][1]==='DOUBLE KILL'&&r.banner.title==='LATEST','each authoritative call, durable banner restored');
ok(calls[2][1]==='E-slot'&&calls[3][1]==='impact2'&&calls[4][0]==='fire'&&calls[5][0]==='stop'&&calls[6][0]==='explosion'&&calls[7][0]==='arena'&&calls[8][0]==='arena','all concrete dispatches');
const adapter=fs.readFileSync(new URL('../client/generated/src_engine_arena.js',import.meta.url),'utf8');
ok(!adapter.match(/\["snort","charge","gallop"/),'no unmanaged boss loop');
console.log(JSON.stringify({checks,notes:'Actual server kill, pirate visible/hidden, Jackpot bomb, boss fixture; exact browser dispatcher VM, no audio listening or full match.'}));
