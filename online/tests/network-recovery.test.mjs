import assert from 'node:assert/strict';
import {BonkOnlineClient} from '../client/bonk-online-client.mjs';
let now=0,wall=1000,serial=0;const jobs=new Map(),sockets=[],sent=[],pings=[],notices=[],states=[];
const real={performance:globalThis.performance,setTimeout,clearTimeout,setInterval,clearInterval,now:Date.now};
Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}});Date.now=()=>wall+now;
globalThis.setTimeout=(fn,delay)=>{const id=++serial;jobs.set(id,{fn,delay});return id};globalThis.setInterval=globalThis.setTimeout;
globalThis.clearTimeout=globalThis.clearInterval=id=>jobs.delete(id);
class Socket{static OPEN=1;readyState=1;bufferedAmount=0;constructor(){sockets.push(this)}send(raw){sent.push(JSON.parse(raw))}close(code,reason){this.readyState=3;this.closeEvent={code,reason}}msg(m){this.onmessage({data:JSON.stringify(m)})}}
globalThis.WebSocket=Socket;
const client=new BonkOnlineClient({baseUrl:'https://example.invalid',storage:null,callbacks:{onState:v=>states.push(v),onPing:(ms,stats)=>pings.push({ms,stats}),onPeerStatus:m=>notices.push(m)}});
client.session={room:'a'.repeat(32),token:'b'.repeat(64)};client.connect();const ws=sockets[0];ws.onopen();ws.msg({kind:'start',map:{build:client.build}});
const initial={self:{id:'f0'},events:[],phase:'active'};ws.msg({kind:'keyframe',seq:1,state:initial});
for(let i=0;i<15;i++){now=i*66.7;ws.msg({kind:'delta',seq:3+i,base:2+i});}
assert.equal(sent.filter(m=>m.kind==='resync').length,1);assert.equal(states.length,1);
now=1130;ws.msg({kind:'delta',seq:20,base:19});assert.equal(sent.filter(m=>m.kind==='resync').length,2);
now=1300;ws.msg({kind:'keyframe',seq:21,state:initial});assert.equal(states.length,2);assert.equal(client.decoder.seq,21);
now=1367;ws.msg({kind:'delta',seq:22,base:21});assert.equal(states.length,3);assert.equal(client.decoder.seq,22);
const beat=jobs.get(client.heartbeatTimer).fn;now=3000;ws.bufferedAmount=199;beat();const at=sent.at(-1).at;assert.equal(at,3000);
now=3800;ws.msg({kind:'pong',at});assert.equal(pings.at(-1).ms,800);assert.equal(pings.at(-1).stats.sendQueuePeak,199);assert.equal(pings.at(-1).stats.gapMax,1300);assert.equal(pings.at(-1).stats.resyncs,2);
ws.msg({kind:'pong',at});assert.equal(pings.length,1);
now=6000;beat();const late=sent.at(-1).at;now=9000;beat();const later=sent.at(-1).at;now=10000;ws.msg({kind:'pong',at:late});ws.msg({kind:'pong',at:later});assert.deepEqual(pings.map(p=>p.ms),[800,4000,1000]);assert.equal(pings.at(-1).stats.rttMax,4000);
ws.msg({kind:'peerStatus',seq:1,status:'disconnected',name:'QA'});assert.equal(notices.length,1);
now=24000;beat();assert.equal(client.phase,'reconnecting');const retry=client.reconnectTimer;assert.equal(client.retry,1);ws.onclose(ws.closeEvent);assert.equal(client.reconnectTimer,retry);assert.equal(client.retry,1);
client.close({forget:true});assert.equal(client.networkStats().samples,0);assert.equal(client.networkStats().resyncs,0);assert.equal(jobs.size,0);
Object.defineProperty(globalThis,'performance',{configurable:true,value:real.performance});Date.now=real.now;Object.assign(globalThis,{setTimeout:real.setTimeout,clearTimeout:real.clearTimeout,setInterval:real.setInterval,clearInterval:real.clearInterval});
console.log('PASS: resync flood 15 bad deltas -> 1 request; keyframe recovers, 800/4000ms measured honestly, retry generation stable.');
