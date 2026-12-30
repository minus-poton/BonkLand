import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {makeMatch} from './generated-test-runtime.mjs';
const s=fs.readFileSync(new URL('../client/online-render.js',import.meta.url),'utf8'),ctx=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),Math,Number,Map,Set,arrows:[]});
vm.runInContext(s.slice(s.indexOf('const onlinePlayback='),s.indexOf('const onlineEl='))+'\nthis.pose=onlineProjectilePose;',ctx);
let checked=0,turns=0;
for(let phase=0;phase<4;phase++){
 const g=makeMatch(22,{humans:[{id:'a',hero:'windwalker'},{id:'b',hero:'frontliner'}]});g.arrangeDuel();g.testGrant('b',{fixture:{x:3100,y:2600,stunUntil:100,rootUntil:100}});
 let prev={};for(let i=0;i<120;i++){if(i===phase)g.command('a',{seq:1,type:'E',aim:0});g.step(1/60);if(i%4!==3)continue;const v=g.view('a');for(const a of v.projectiles){const x=prev[a.id];if(x&&!x.returning&&a.returning){turns++;const back=a.move.projectileRange*2-a.remaining,turn=v.time-back/a.speed,tx=a.x-Math.cos(a.angle)*back;
 for(const t of [x.time,(turn+x.time)/2,turn,(turn+v.time)/2,v.time]){const p=ctx.pose(x,a,(t-x.time)/(v.time-x.time),x.time,v.time,t);assert.equal(p.returning,t>=turn);assert.ok(Math.abs(p.angle-(t<turn?x.angle:a.angle))<1e-8);assert.ok(Math.abs(p.x-(t<turn?x.x+x.speed*(t-x.time):tx-a.speed*(t-turn)))<1e-6);checked+=3}
 }prev[a.id]={...a,time:v.time}}
 }
}
assert.equal(turns,4);console.log(JSON.stringify({turns,checked,notes:'Actual Wind E authoritative turn snapshots, phase/angle/position on recovered confirmed path.'}))
