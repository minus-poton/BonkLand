import WebSocket from 'ws';
import assert from 'node:assert/strict';
const base=process.env.TARGET||'ws://127.0.0.1:8788',token=process.env.TEST_TOKEN||'local_bonk_test_token_2026';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const connect=()=>new Promise((resolve,reject)=>{
 const ws=new WebSocket(base+'/room/beta',['bonk-v1',token]);const c={ws,seq:0,states:0,count:0,acks:new Map(),lat:[],ids:new Set(),bad:0};
 ws.on('unexpected-response',(_,r)=>{r.resume();reject(Error('HTTP '+r.statusCode))});ws.on('error',reject);
 ws.on('message',raw=>{const m=JSON.parse(raw);if(m.t==='welcome')c.id=m.id; if(m.t==='state'){c.states++;c.count=m.players.length;c.ids=new Set(m.players.map(p=>p.id));if(m.players.some(p=>p.x<0||p.x>1000||p.y<0||p.y>1000))c.bad++;}if(m.t==='ack'&&c.acks.has(m.seq)){c.lat.push(performance.now()-c.acks.get(m.seq));c.acks.delete(m.seq);}if(m.t==='error')c.bad++;});
 ws.on('open',()=>resolve(c));
});
const requests=Number(process.env.MOVES||90);
let peers=[];
try{
 peers=await Promise.all(Array.from({length:10},connect));
 for(let t=0;t<100&&peers.some(c=>c.count!==10);t++)await sleep(30);
 assert.ok(peers.every(c=>c.count===10&&c.ids.size===10&&c.id),'all ten peers see ten players');
 const ids=peers.map(c=>c.id).sort().join();assert.ok(peers.every(c=>[...c.ids].sort().join()===ids),'same roster');
 let denied=false;try{const c=await connect();c.ws.close();}catch(e){denied=String(e).includes('HTTP 429')};assert.ok(denied,'eleventh denied');
 const started=performance.now();for(let i=0;i<requests;i++){
   for(const c of peers){c.seq++;c.acks.set(c.seq,performance.now());c.ws.send(JSON.stringify({t:'move',seq:c.seq,dx:i%2?1:-1,dy:0}));}await sleep(55);
 }
 for(let t=0;t<100&&peers.some(c=>c.acks.size);t++)await sleep(30);
 const lat=peers.flatMap(c=>c.lat),s=lat.sort((a,b)=>a-b);assert.equal(s.length,requests*10,'all moves acknowledged');assert.ok(peers.every(c=>c.bad===0&&c.count===10),'no invalid states');
 const report={peers:10,capacityDenied:denied,messagesSent:requests*10,acks:lat.length,broadcasts:peers.reduce((a,c)=>a+c.states,0),rttP50:+s[Math.floor(s.length*.5)].toFixed(2),rttP95:+s[Math.floor(s.length*.95)].toFixed(2),rttMax:+s.at(-1).toFixed(2),elapsedSec:+((performance.now()-started)/1000).toFixed(2),target:base};
 console.log(JSON.stringify(report,null,2));for(const c of peers)c.ws.close();await sleep(250);process.exit(0)
}catch(e){console.error(e);for(const c of peers)c.ws.close();process.exit(1)}
