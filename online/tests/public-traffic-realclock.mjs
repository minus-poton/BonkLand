import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import {applyDelta} from '../shared/view-delta.mjs';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const origin='https://bonkland.test';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-public-traffic-soak',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',PUBLIC_HOST:'127.0.0.1',PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',ROOM_LOCATION_HINT:'apac-se'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const peers=[],rooms=[];let base,ip=1;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
async function api(mode,v){const r=await mf.dispatchFetch('http://127.0.0.1/api/'+mode,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(ip++)},body:JSON.stringify(v)});assert.equal(r.status,200);return r.json()}
async function conn(session,old=null){
 const p=old||{session,seq:0,rev:0,frames:0,bytes:0,decodeErrors:[],rejected:0,acks:0,last:null,sent:0,sendBytes:0,rtt:[],resumeCount:0,ends:0};
 let ws=p.ws=new WebSocket(base+'room/'+session.room,{origin,headers:{'CF-Connecting-IP':'192.0.2.45'}});if(!old)peers.push(p);p.decoded=null;p.started=false;p.connectedAt=Date.now();p.closed=false;
 ws.on('message',raw=>{try{
  p.bytes+=raw.length;const m=JSON.parse(raw);
  if(m.kind==='authRequired'){ws.send(JSON.stringify({kind:'auth',token:session.token}));return}
  if(m.kind==='lobby'){p.lobby=m;return}
  if(m.kind==='start'||m.kind==='resume'){p.started=true;p.publicId=m.self;p.seq=m.lastSeq;p.startTime??=Date.now();if(m.kind==='resume')p.resumeCount++;return}
  if(m.kind==='ack'){p.acks++;if(!m.received)p.rejected++;return}
  if(m.kind==='pong'){p.rtt.push(Date.now()-m.at);return}
  if(m.kind==='keyframe'||m.kind==='delta'){p.decoded=applyDelta(p.decoded,m);p.last=p.decoded.state;p.frames++;p.rev=Math.max(p.rev,p.last.self.pointerRev||0);if(p.last.phase==='ended')p.endAt=Date.now();return}
  if(m.kind==='ended')p.ends++
 }catch(e){p.decodeErrors.push(String(e))}});
 ws.on('close',()=>p.closed=true);ws.on('error',e=>{if(!p.intentional)p.decodeErrors.push(String(e))});
 await new Promise((res,rej)=>{ws.once('open',res);ws.once('error',rej)});return p;
}
async function until(f,ms=10000){for(let t=0;t<ms;t+=20){if(f())return;await wait(20)}throw Error('timeout')}
function send(p,m){if(!p.started||p.closed||p.ws.readyState!==1)return; const raw=JSON.stringify(m);p.ws.send(raw);p.sent++;p.sendBytes+=Buffer.byteLength(raw)}
function action(p,t){
 const v=p.last;if(!v?.self||v.phase!=='match'||p.closed)return;
 const own=v.self,op=v.actors.filter(q=>q.hp>0).sort((a,b)=>Math.hypot(a.x-own.x,a.y-own.y)-Math.hypot(b.x-own.x,b.y-own.y))[0];
 const angle=(t/2500+p.i*1.7)%6.28,dir=op?Math.atan2(op.y-own.y,op.x-own.x):angle,dist=op?Math.hypot(op.x-own.x,op.y-own.y):999;
 const point=op?{x:op.x,y:op.y-24}:{x:Math.max(0,Math.min(6880,own.x+Math.cos(dir)*250)),y:Math.max(0,Math.min(4640,own.y+Math.sin(dir)*250))};
 const rev=++p.rev,seq=++p.seq;
 send(p,{kind:'input',seq,pointerRev:rev,x:dist<85?0:Math.abs(Math.cos(dir))>.4?Math.sign(Math.cos(dir)):0,y:dist<85?0:Math.abs(Math.sin(dir))>.4?Math.sign(Math.sin(dir)):0,attack:dist<300,point,...(op?{target:op.id}:{})});
 if(t-p.lastCommand>=900){p.lastCommand=t;const type=own.offer.length?'pick':own.held&&own.held!=='bomb'?'item':own.stamina>1&&dist>160?'dash':own.ready[1]<=v.time?'E':'Q';
  send(p,{kind:'command',seq:++p.seq,pointerRev:++p.rev,type,point,...(op?{target:op.id}:{}),...(type==='pick'?{index:0,offerSlot:own.offerSlot,offerId:own.offerId}:{})});
 }
}
async function setup(n,tag){
 const a=await api('create',{name:tag+'1',hero:heroes[0]}),sessions=[a];for(let i=1;i<n;i++)sessions.push(await api('join',{code:a.code,name:tag+(i+1),hero:heroes[i]}));
 const ps=[];for(let i=0;i<n;i++){const p=await conn(sessions[i]);p.i=i;p.lastCommand=0;ps.push(p)}
 await until(()=>ps.every(p=>p.lobby?.humans===n));ps[0].ws.send(JSON.stringify({kind:'start'}));await until(()=>ps.every(p=>p.started&&p.last));assert.equal(ps[0].last.scoreboard.length,10);return {n,ps,at:Date.now()}
}
function quant(a){a=a.slice().sort((x,y)=>x-y);return {median:a[Math.floor(a.length*.5)]??null,p95:a[Math.floor(a.length*.95)]??null,max:a.at(-1)??null}}
let timer;
try{
 base=String(await mf.ready).replace('http:','ws:');rooms.push(await setup(2,'A'),await setup(10,'B'));let reconnect=false,checkpoint=0;
 timer=setInterval(()=>{const now=Date.now();for(const room of rooms)for(const p of room.ps)action(p,now);if(now%5000<100)for(const p of peers)send(p,{kind:'ping',at:now})},100);
 const start=Date.now();
 while(!rooms.every(room=>room.ps.every(p=>p.endAt))){
  await wait(250);let elapsed=Date.now()-start;
  if(!reconnect&&elapsed>25000){reconnect=true;const p=rooms[0].ps[0];p.intentional=true;const previous=p.publicId,before=p.last.self.lastSeq;p.ws.close(1000,'test drop');await wait(1200);await conn(p.session,p);await until(()=>p.started&&p.last);assert.equal(p.publicId,previous);assert.ok(p.last.self.lastSeq>=before);p.intentional=false}
  if(elapsed/60000>=checkpoint+1){checkpoint++;console.log(JSON.stringify({wallMinute:checkpoint,rooms:rooms.map(r=>({n:r.n,time:r.ps[0].last?.time,wall:r.ps[0].last?.wall,frames:r.ps[0].frames,kills:r.ps[0].last?.scoreboard.reduce((s,v)=>s+v.kills,0),errors:r.ps.reduce((s,p)=>s+p.decodeErrors.length,0)}))}));}
  if(elapsed>420000)throw Error('match wall timeout');if(peers.some(p=>p.decodeErrors.length))throw Error(JSON.stringify(peers.flatMap(p=>p.decodeErrors).slice(0,5)));
 }
 const result=rooms.map(r=>({humans:r.n,bots:10-r.n,clock:r.ps[0].last.time,wall:r.ps[0].last.wall,elapsedMs:Math.max(...r.ps.map(p=>p.endAt))-r.at,frames:r.ps.map(p=>p.frames),bytes:r.ps.reduce((s,p)=>s+p.bytes,0),sentMessages:r.ps.reduce((s,p)=>s+p.sent,0),sentBytes:r.ps.reduce((s,p)=>s+p.sendBytes,0),acks:r.ps.reduce((s,p)=>s+p.acks,0),rejected:r.ps.reduce((s,p)=>s+p.rejected,0),rejoins:r.ps.reduce((s,p)=>s+p.resumeCount,0),rtt:quant(r.ps.flatMap(p=>p.rtt)),scoreboard:r.ps[0].last.scoreboard,result:r.ps[0].last.result}));
 assert.ok(result.every(r=>r.clock===360&&r.result?.rows.length===10));console.log(JSON.stringify({outcome:'PASS 2 simultaneous local public-mode Workerd rooms real wall clock',result},null,2));fs.writeFileSync('.qa-build/public-traffic-realclock-proof.json',JSON.stringify({result},null,2))
}finally{clearInterval(timer);for(const p of peers)try{p.ws.close(1000)}catch{};await wait(200);await mf.dispose()}
