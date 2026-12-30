import {makeMatch} from './generated-test-runtime.mjs';
import fs from 'node:fs';
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
const cases=[];
for(const hero of heroes)for(const type of ['basic','Q','E','dash']){
 const g=makeMatch(19,{humans:[{id:'a',hero},{id:'b',hero:'frontliner'}]});g.arrangeDuel();
 const frames=[],map=g.mapFor('a'),roster=g.view('a').scoreboard.map(row=>({id:row.id,name:row.name,hero:row.hero,kind:row.id==='f0'||row.id==='f1'?'human':'bot'}));
 const own=g.view('a').self;
 // Valid commands via the engine's actual input gate.
 const ack=g.submit('a',{kind:'command',type,seq:1,pointerRev:1,point:{x:own.x+160,y:own.y}});
 let last=0;
 for(let step=0;step<165;step++){g.step(1/60);if(step%9===0||step===164){const v=g.view('a');frames.push({...v,wall:v.time,events:v.events.filter(e=>e.seq>last)});last=v.events.at(-1)?.seq||last}}
 cases.push({hero,type,map,roster,ack,frames});
}
const g=makeMatch(19,{humans:[{id:'a',hero:'swordsman'},{id:'b',hero:'lancer'}]});g.arrangeDuel();g.testLink('mark','a','b');g.testLink('rope','a','b');g.testLink('carry','b','a');
const map=g.mapFor('a'),roster=g.view('a').scoreboard.map(row=>({id:row.id,name:row.name,hero:row.hero,kind:'human'}));
let frames=[g.view('a')];g.testTile(32,30,5);frames.push(g.view('a'));g.testTile(32,30,0);frames.push(g.view('a'));cases.push({hero:'mark/rope/carried/privacy/end',type:'fixture',map,roster,frames:frames.map(v=>({...v,wall:v.time}))});
const end=makeMatch(19,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'frontliner'}]});end.arrangeDuel();end.testTime(359.98);end.step(1/60);end.step(1/60);const e=end.view('a');cases.push({hero:'end',type:'fixture',map:end.mapFor('a'),roster:e.scoreboard.map(r=>({id:r.id,name:r.name,hero:r.hero,kind:'human'})),frames:[{...e,wall:e.time}]});
fs.writeFileSync(process.argv[2],JSON.stringify({heroes,cases}));console.log('scenarios',cases.length,'frames',cases.reduce((n,c)=>n+c.frames.length,0));
