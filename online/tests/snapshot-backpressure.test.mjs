import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
const source=fs.readFileSync(new URL('../server/room.mjs',import.meta.url),'utf8');
const method=source.slice(source.indexOf(' sendState(ws,force=false){'),source.indexOf('\n pump(){'));
const sendState=Function('makeDelta','return ({'+method+'}).sendState')(makeDelta);
const ws={bufferedAmount:0,deserializeAttachment:()=>({id:'a'})};let t=0,views=0,packets=[];
const room={game:{view:()=>{views++;return {self:{id:'a',x:t},events:[],phase:'active'}}},last:new Map(),streamSeq:new Map(),eventFloor:new Map(),lastWall:0,send(_ws,pkt){packets.push(pkt);return true}};
let decoded=null;
sendState.call(room,ws,true);decoded=applyDelta(decoded,packets.at(-1));assert.equal(decoded.state.self.x,0);
for(let i=1;i<=10;i++){t=i;room.lastWall=i;sendState.call(room,ws);decoded=applyDelta(decoded,packets.at(-1));assert.equal(decoded.state.self.x,i)}
const baseline=views,packetCount=packets.length;ws.bufferedAmount=65536;
for(let i=11;i<=25;i++){t=i;room.lastWall=i;sendState.call(room,ws)}
assert.equal(views,baseline);assert.equal(packets.length,packetCount);assert.equal(room.last.has('a'),false);
ws.bufferedAmount=0;t=26;room.lastWall=t;sendState.call(room,ws);assert.equal(packets.at(-1).kind,'keyframe');decoded=applyDelta(decoded,packets.at(-1));assert.equal(decoded.state.self.x,26);
for(let i=27;i<=50;i++){t=i;room.lastWall=i;sendState.call(room,ws);decoded=applyDelta(decoded,packets.at(-1));assert.equal(decoded.state.self.x,i)}
assert.equal(packets.length,36);assert.equal(views,36);
ws.bufferedAmount=undefined;t=51;room.lastWall=t;sendState.call(room,ws);assert.equal(applyDelta(decoded,packets.at(-1)).state.self.x,51);
console.log('PASS: normal cadence exact; 15 congested sends/projections avoided at 64KiB; current keyframe on drain; unsupported bufferedAmount preserves normal behavior.');
