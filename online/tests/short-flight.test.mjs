import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {makeMatch} from './generated-test-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
const code=fs.readFileSync(new URL('../client/online-render.js',import.meta.url),'utf8');
const ctx=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),Math,Number,Map,Set,arrows:[]});
vm.runInContext(code.slice(code.indexOf('const onlinePlayback='),code.indexOf('const onlineEl='))+'\nthis.api={reset:onlinePlaybackReset,frame:onlinePlaybackFrame,step:onlinePlaybackStep,completed:onlineCompletedFlights,projectiles:onlinePresentProjectiles};',ctx);
const api=ctx.api;
function match(){const g=makeMatch(19,{humans:[{id:'a',hero:'swordsman'},{id:'b',hero:'frontliner'}]});g.arrangeDuel();return g}
function cast(g){const q=g.view('a').self;assert.ok(g.submit('a',{kind:'command',type:'E',seq:1,pointerRev:1,point:{x:q.x+160,y:q.y}}).ok!==false)}
let cases=[],fixtures=[];
for(let phase=0;phase<4;phase++){
 const g=match();cast(g);api.reset();let samples=0,cue,old=null,seq=0,rendered=[],latest,eventsSeq=0;
 const packets=[],first=g.view('a'),roster=first.scoreboard.map(row=>({id:row.id,name:row.name,hero:row.hero,kind:row.id==='f0'||row.id==='f1'?'human':'bot'}));
 for(let i=1;i<=60;i++){
  g.step(1/60);if(i%4!==phase)continue;const v=g.view('a');samples+=v.projectiles.length;cue??=v.events.find(e=>e.kind==='shortFlight');
  const packet=makeDelta(old?.state,v,++seq);old=applyDelta(old,packet);packets.push({arrival:i*1000/60+25,state:old.state});
 }
 assert.ok(cue&&cue.move.blade==='throw');assert.equal(cue.initial-cue.remaining,41);assert.ok(cue.at>cue.start&&cue.at-cue.start<.04);
 assert.ok(!('owner'in cue)&&!('actor'in cue)&&!('target'in cue));
 fixtures.push({phase,roster,map:g.mapFor('a'),frames:packets.map(p=>({arrival:p.arrival,f:p.state,events:p.state.events}))});
 let i=0;
 for(let ms=0;ms<800;ms+=1000/60){
  while(i<packets.length&&packets[i].arrival<=ms){latest=packets[i++];const ev=latest.state.events.filter(e=>e.seq>eventsSeq);if(ev.length)eventsSeq=ev.at(-1).seq;api.frame(latest.state,latest.arrival,ev)}
  if(!latest)continue;const t=api.step(ms);
  ctx.arrows=latest.state.projectiles.map(a=>({...a,trail:[]}));const drawable=api.projectiles(t);
  for(const p of drawable)if(p.move.blade==='throw')rendered.push(p.x);
  for(const p of api.completed(t,ms)){assert.ok(p.x>=cue.sx&&p.x<=cue.x);assert.ok(t>=cue.start&&t<=cue.at+.12);rendered.push(p.x)}
 }
 assert.ok(rendered.length>=2, 'short flight appears at all snapshot phases: '+phase);
 assert.ok(rendered.every((x,i)=>i===0||x>=rendered[i-1]-1e-6),'no reverse movement');
 cases.push({phase,originalSnapshots:samples,reconstructedFrames:rendered.length,positions:rendered});
}
// Source concealed at launch, revealed only after hit: no retroactive path for observer.
let g=match();g.testTile(31,30,5);cast(g);for(let i=0;i<22;i++)g.step(1/60);
assert.ok(g.view('a').events.some(e=>e.kind==='shortFlight'));
assert.ok(!g.view('b').events.some(e=>e.kind==='shortFlight'));
g.testTile(31,30,0);assert.ok(!g.view('b').events.some(e=>e.kind==='shortFlight'));
// Visible shot then owner concealment before dispatch must not reveal historical flight.
g=match();cast(g);for(let i=0;i<22;i++)g.step(1/60);assert.ok(g.view('b').events.some(e=>e.kind==='shortFlight'));
g.testTile(31,30,5);assert.ok(!g.view('b').events.some(e=>e.kind==='shortFlight'));
// Unconfirmed removal still instant (no extrapolation / hallucinated trajectory).
api.reset();const v=g.view('a');api.frame({...v,time:5,projectiles:[{id:'p',x:1,y:2}]},0,[]);api.frame({...v,time:5.066,projectiles:[]},66,[]);assert.equal(api.completed(5.01).length,0);
if(process.argv[2]){for(const c of fixtures){let last=0;for(const v of c.frames){v.events=v.events.filter(e=>e.seq>last);if(v.events.length)last=v.events.at(-1).seq}}fs.writeFileSync(process.argv[2],JSON.stringify(fixtures));}
console.log(JSON.stringify({cases,privacy:'PASS',unknownRemoval:'PASS'}));
