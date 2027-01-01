import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
import {applyDelta} from '../shared/view-delta.mjs';
import {readMapIdentity,readyPacket} from '../shared/map-contract.mjs';
const origin='https://bonkland.test',wait=ms=>new Promise(r=>setTimeout(r,ms));
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'crater-realclock',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',QA_MAP_CONTRACT:'1',QA_CRATER_ENGINE:'1',QA_FORCE_CRATER:'1'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const base=String(await mf.ready).replace('http:','ws:'),peers=[],rooms=[];
let ip=0;
const hero=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman'];
const pct=(a,q)=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]:null;
async function api(k,b){const r=await mf.dispatchFetch('http://local/api/'+k,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(++ip)},body:JSON.stringify(b)});if(r.status!==200)throw Error(k+' '+r.status+' '+await r.text());return r.json()}
function send(q,m){if(q.ws.readyState!==1)return;const raw=JSON.stringify(m);if(q.start&&!q.ended){q.up+=Buffer.byteLength(raw);q.upMsgs++;q.peak=Math.max(q.peak,q.ws.bufferedAmount)}q.ws.send(raw)}
async function conn(s,index){const q={s,index,up:0,down:0,upMsgs:0,downMsgs:0,state:null,seq:0,errors:[],start:0,ended:0,closed:false,acks:0,rejected:0,resync:0,peak:0,gaps:[],lag:[],rtt:[],last:0,lastResync:0,met:0,capture:0,events:0};q.ws=new WebSocket(base+'room/'+s.room,{origin});peers.push(q);
 q.ws.on('close',()=>q.closed=true);
 q.ws.on('message',buf=>{try{const m=JSON.parse(buf),now=Date.now();if(m.kind==='start'){q.start=now;q.decoder=null;q.seq=m.lastSeq||0;assert.equal(m.map.mapId,'crater')}
 if(q.start&&!q.ended){q.down+=buf.length;q.downMsgs++}
 if(m.kind==='authRequired')send(q,{kind:'auth',token:s.token,preload:true,mapContract:1,compactRadar:true});
 if(m.kind==='lobby')q.lobby=m;
 if(m.kind==='prepare'){q.prep=m;send(q,readyPacket(readMapIdentity(m.map,{supportsCrater:true})))}
 if(m.kind==='keyframe'||m.kind==='delta'){try{q.decoder=applyDelta(q.decoder,m);q.state=q.decoder.state;if(q.last)q.gaps.push(now-q.last);q.last=now;if(Number.isFinite(q.state.wall))q.lag.push((q.state.wall-q.state.time)*1000);q.met+=q.state.craterMeteors?.length||0;q.capture+=!!q.state.self.capture;q.events+=q.state.events?.length||0}catch(e){if(now-q.lastResync>=1200){q.lastResync=now;q.resync++;send(q,{kind:'resync'})}}}
 if(m.kind==='ack'){q.acks++;if(!m.received)q.rejected++}
 if(m.kind==='pong')q.rtt.push(now-m.at);
 if(m.kind==='ended'){q.ended=now}
 if(m.kind==='prepareFailed')q.errors.push('prepareFailed '+m.code)
 }catch(e){q.errors.push(String(e))}});
 await new Promise((r,j)=>{q.ws.once('open',r);q.ws.once('error',j)});return q}
async function openRoom(n){
 const s=await api('create',{name:'S'+n+'-0',hero:hero[0]}),clients=[await conn(s,0)];
 for(let i=1;i<n;i++){const t=await api('join',{name:'S'+n+'-'+i,hero:hero[i],code:s.code});clients.push(await conn(t,i))}
 for(let i=0;i<500&&clients[0].lobby?.humans!==n;i++)await wait(20);
 assert.equal(clients[0].lobby?.humans,n);rooms.push({n,clients});send(clients[0],{kind:'start'});
 for(let i=0;i<1000&&!clients.every(q=>q.start&&q.state);i++)await wait(20);
 assert(clients.every(q=>q.start&&q.state),'room ready');
 console.log(JSON.stringify({event:'start',humans:n,epoch:clients[0].state.mapEpoch,at:Date.now()}));
}
let round=0,timer;
function tick(){
 round++;
 for(const q of peers){
  if(!q.state||q.ended||q.closed)continue;
  const s=q.state.self,rev=round,heading=(Math.floor(round/10)+q.index)%8,angles=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],d=angles[heading];
  if(s.capture){if(round%2===0)send(q,{kind:'escape',seq:++q.seq})}
  else {
   const point={x:Math.max(-80,Math.min(6960,s.x+d[0]*200)),y:Math.max(-80,Math.min(4720,s.y+d[1]*200))};
   send(q,{kind:'input',seq:++q.seq,x:d[0],y:d[1],attack:round%10<6,point,pointerRev:rev});
   if(round%13===q.index%13)send(q,{kind:'command',seq:++q.seq,type:['Q','E','dash','item'][Math.floor(round/13)%4],point,pointerRev:rev});
  }
  if(round%20===q.index%20)send(q,{kind:'ping',at:Date.now()});
 }
 if(round%600===0)console.log(JSON.stringify({event:'progress',rooms:rooms.map(r=>({n:r.n,t:r.clients[0].state?.time,bytes:r.clients.reduce((s,q)=>s+q.down+q.up,0)}))}));
}
try{
 // Concurrent three actual local rooms: avoid a serial 18 minute test.
 await Promise.all([2,5,10].map(openRoom));
 timer=setInterval(tick,100);
 const deadline=Date.now()+430000;
 while(Date.now()<deadline&&!peers.every(q=>q.ended))await wait(1000);
 for(const r of rooms){
  const c=r.clients;
  console.log(JSON.stringify({event:'final',humans:r.n,ended:c.every(q=>q.ended),seconds:c[0].state?.time,elapsedMs:c[0].ended-c[0].start,
   rxBytes:c.reduce((s,q)=>s+q.up,0),txBytes:c.reduce((s,q)=>s+q.down,0),rxMsgs:c.reduce((s,q)=>s+q.upMsgs,0),txMsgs:c.reduce((s,q)=>s+q.downMsgs,0),rejected:c.reduce((s,q)=>s+q.rejected,0),resync:c.reduce((s,q)=>s+q.resync,0),maxBuffered:Math.max(...c.map(q=>q.peak)),p95GapMs:pct(c.flatMap(q=>q.gaps),.95),p95ServerDebtMs:pct(c.flatMap(q=>q.lag),.95),localRttP95Ms:pct(c.flatMap(q=>q.rtt),.95),meteorSamples:c.reduce((s,q)=>s+q.met,0),captureSamples:c.reduce((s,q)=>s+q.capture,0),errors:c.flatMap(q=>q.errors),localWorkerdOnly:true}));
  if(c.some(q=>!q.ended||q.errors.length||q.state?.phase!=='ended'))process.exitCode=1
 }
}finally{if(timer)clearInterval(timer);for(const q of peers)try{q.ws.close()}catch{};await wait(150);await mf.dispose()}
