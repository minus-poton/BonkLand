import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const anchor='testCraterCapture:id=>'
const hook=`testRageFixture:()=>{
 time=10;tiles.fill(0);left=topRow=0;items=[];loot.length=0;refill=itemRefill=Infinity
 const q=units.find(q=>ctrl(q)?.id==='a'),b=units.find(q=>ctrl(q)?.id==='b'),actors=wild.targets(),o=actors.find(o=>o.id==='rex'&&o.hp),egg=actors.find(o=>o.id==='egg'&&o.hp)
 if(!o||!egg)throw Error('missing actual actors')
 for(const u of units){u.hp=0;u.dead=Infinity;u.rexHold=null;u.inv=0}
 Object.assign(q,{x:2490,y:2400,dead:Infinity,hp:maxHp(q),act:1,inv:0,stamina:maxStamina(q),stunUntil:0,rootUntil:0,paralyzeUntil:0,a:0})
 Object.assign(b,{x:3600,y:3500,dead:Infinity,hp:maxHp(b),act:1,inv:0,stamina:maxStamina(b)})
 Object.assign(o,{x:2400,y:2400,a:0,hp:12,r:66,state:'idle',t:10,turn:99,tail:-10,swung:true,victim:null,angry:0,ready:99,remove:false})
 Object.assign(egg,{x:2500,y:2400,hp:1,state:'idle',t:10,remove:false})
 actors.splice(0,actors.length,o,egg)
 wild.damage(egg,q);actors.splice(1)
 return {angry:o.angry,phase:o.state,bitesLeft:o.bitesLeft??null}
},testRageState:()=>{
 const q=units.find(q=>ctrl(q)?.id==='a'),o=wild.targets().find(o=>o.id==='rex'&&o.hp)
 return {time,state:o.state,t:o.t,left:o.bitesLeft??null,angry:o.angry||0,resolved:!!o.biteResolved,dist:dist(q,o),q:{x:q.x,y:q.y,inv:q.inv,act:q.act,stamina:q.stamina,hp:q.hp},rex:{x:o.x,y:o.y,a:o.a},held:crater.held(q),targetA:o.target===q}
},testRageTrim:()=>{
 const a=wild.targets(),o=a.find(o=>o.id==='rex'&&o.hp);a.splice(0,a.length,o)
},testRageFar:()=>{const q=units.find(q=>ctrl(q)?.id==='a'),b=units.find(q=>ctrl(q)?.id==='b');q.x=6500;q.y=2400;b.hp=0;b.dead=Infinity},testRageEggAgain:()=>{
 const a=wild.targets(),o=a.find(o=>o.id==='rex'&&o.hp),q=units.find(q=>ctrl(q)?.id==='a')
 const e={x:o.x+20,y:o.y,id:'egg',r:38,hp:1,volcanic:true,state:'idle',t:time}
 a.push(e);wild.damage(e,q);a.splice(0,a.length,o)
},`
const load=async file=>{const s=readFileSync(resolve(file),'utf8');assert.equal(s.split(anchor).length,2);return (await import('data:text/javascript;base64,'+Buffer.from(s.replace(anchor,()=>hook+anchor)).toString('base64'))).makeMatch}
const before=await load(process.argv[2]),after=await load(process.argv[3]||new URL('./generated-test-runtime.mjs',import.meta.url).pathname)
function fixture(make,hero='frontliner'){
 const g=make(10991,{humans:[{id:'a',hero},{id:'b',hero:'jackpot'}],names:['A','B'],mapId:'crater',mapEpoch:'a'.repeat(32)})
 const initial=g.testRageFixture();assert.equal(initial.phase,'rage');let seq=0
 function step(){g.testRageTrim();g.step(1/60);return g.testRageState()}
 function until(f,max=1000){for(let i=0;i<max;i++){const v=g.testRageState();if(f(v))return v;step()}throw Error('timeout '+JSON.stringify(g.testRageState()))}
 function dash(angle){const v=g.testRageState(),r=g.submit('a',{kind:'command',type:'dash',seq:++seq,pointerRev:seq,point:{x:v.q.x+300*Math.cos(angle),y:v.q.y+300*Math.sin(angle)}});assert.equal(r.status,'processed');return g.testRageState()}
 function run(x,y){const v=g.testRageState();const r=g.submit('a',{kind:'input',seq:++seq,x,y,attack:false,pointerRev:seq,point:{x:v.q.x+300,y:v.q.y}});assert(r.received)}
 return {g,initial,step,until,dash,run}
}
const countRetries=make=>{
 let f=fixture(make),attempts=[],misses=[],prior=-1;
 for(let i=0;i<3;i++){
  let v=f.until(x=>(x.state==='bite'&&x.t!==prior)||x.state==='cool'||x.held);
  if(v.state!=='bite'||v.held)break;
  prior=v.t;attempts.push({at:v.t,left:v.left,dist:v.dist});
  if(i===0&&make===after){const key=v.t,ttl=v.angry,left=v.left;f.g.testRageEggAgain();let observed=f.g.testRageState();assert.equal(observed.t,key);assert.equal(observed.angry,ttl);assert.equal(observed.left,left)}
  v=f.until(x=>x.state==='bite'&&x.time-x.t>=.34);
  const away=Math.atan2(v.q.y-v.rex.y,v.q.x-v.rex.x);
  const d=f.dash(away);assert(d.q.inv>0&&d.q.act===5);
  v=f.until(x=>x.held||x.state!=='bite'||x.resolved||x.time-prior>.55);
  misses.push({held:v.held,at:v.time,state:v.state,left:v.left,resolved:v.resolved,stamina:v.q.stamina});
  assert(!v.held);
 }
 let final=f.until(x=>x.held||x.state==='cool'||x.state==='idle',400);
 return {initial:f.initial,attempts,misses,final:{state:final.state,held:final.held,left:final.left,time:final.time}}
}
const baseline=countRetries(before),fixed=countRetries(after)
assert.equal(baseline.attempts.length,1);assert.equal(fixed.attempts.length,3);assert.deepEqual(fixed.attempts.map(x=>x.left),[2,1,0]);assert(fixed.final.time<22&&!fixed.final.held)
console.log(JSON.stringify({baseline,fixed}))
function timed(mode,hero='frontliner'){
 const f=fixture(after,hero),start=f.until(x=>x.state==='bite');const a=Math.atan2(start.rex.y-start.q.y,start.rex.x-start.q.x);
 if(mode==='walk')f.run(1,0);
 if(mode==='early')f.dash(a);
 if(mode==='late'){const t=f.until(x=>x.time-x.t>=.34);f.dash(Math.atan2(t.rex.y-t.q.y,t.rex.x-t.q.x))}
 const v=f.until(x=>x.held||x.resolved||x.state==='cool'||x.time-start.t>.55);
 return {mode,hero,at:start.t,distStart:start.dist,held:v.held,dist:v.dist,inv:v.q.inv,resolved:v.resolved}
}
const timing=['idle','walk','early','late'].map(mode=>timed(mode))
assert(timing[0].held&&timing[1].held&&timing[2].held&&!timing[3].held)
console.log(JSON.stringify({timing}))

const roster=after(7,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'jackpot'}],names:['A','B'],mapId:'crater',mapEpoch:'b'.repeat(32)}).heroIds;
const heroTiming=roster.map(hero=>({hero,walk:timed("walk",hero).held,late:timed("late",hero).held}));
assert.equal(heroTiming.length,11);assert(heroTiming.every(v=>!v.late));
console.log(JSON.stringify({heroTiming,walkCaught:heroTiming.filter(v=>v.walk).length,dashAvoided:heroTiming.filter(v=>!v.late).length}));

const distant=fixture(after);distant.g.testRageFar();const timeout=distant.until(v=>v.state==="cool"||v.held,1000);assert.equal(timeout.state,"cool");assert(!timeout.held&&timeout.time>=22&&timeout.time<22.1);
console.log(JSON.stringify({timeout:{state:timeout.state,time:timeout.time,held:timeout.held}}));
