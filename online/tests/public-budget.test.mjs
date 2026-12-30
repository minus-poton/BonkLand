import fs from 'node:fs';import assert from 'node:assert/strict';
// Exact source methods against fake clock/storage. No separate budget implementation.
const src=fs.readFileSync(new URL('../server/room.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default {','const worker={').replace(/export class /g,'class ');
const {Directory,MatchRoom,worker,body,limits}=new Function('DurableObject','makeMatch','makeDelta','makeRoomCode','Lobby',src+';return {Directory,MatchRoom,worker,body,limits:PUBLIC_LIMITS}')(class{},()=>{},()=>{},()=>{},class{});
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++};const day=86400000,now=day*200;
const env={PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',RATE_PEPPER:'test',PUBLIC_HOST:'local'};
function memory(saved=new Map()){const jobs=[];let writes=0;const ctx={storage:{get:async k=>structuredClone(saved.get(k)),put:async(k,v)=>{saved.set(k,structuredClone(v));writes++}},blockConcurrencyWhile:f=>jobs.push(f())};return {ctx,saved,jobs,writes:()=>writes}}
const hex=(n,len)=>n.toString(16).padStart(len,'0'),ip=n=>hex(n,64),id=n=>hex(n,32);
async function ledger(m=memory()){const d=new Directory(m.ctx,env);await Promise.all(m.jobs);return {d,m}}
const take=(d,op,v,t=now)=>d.serial.run(()=>d.publicBudget(op,op==='admit'?{humans:10,...v}:v,t));const good=async(d,op,v,t)=>ok((await take(d,op,v,t)).ok,op);const deny=async(d,op,v,t,status=429)=>ok((await take(d,op,v,t)).status===status,op);
let {d,m}=await ledger();for(let i=0;i<12;i++)await good(d,'create',{id:id(i),bucket:ip(0)});
let before=m.writes();await deny(d,'create',{id:id(12),bucket:ip(0)});ok(m.writes()===before,'denials no writes');
const race=await Promise.all([0,1,2,3].map(i=>take(d,'admit',{id:id(i)})));ok(race.filter(x=>x.ok).length===3&&race.filter(x=>x.status===429).length===1,'concurrent starts bounded');
const replay=await take(d,'admit',{id:id(0)});ok(replay.ok&&d.budget.starts===3,'idempotent active permit');
await good(d,'release',{id:id(0)});await good(d,'admit',{id:id(3)});ok(d.budget.starts===4,'release not refunded');
await deny(d,'socket',{id:id(999),bucket:ip(0)},now,404);await good(d,'socket',{id:id(3),bucket:ip(0)});
const persisted=await ledger(memory(m.saved));d=persisted.d;m=persisted.m;ok(d.budget.starts===4,'durable restart preserves limits');
// release all live; 15 total starts from same network, no per-IP simultaneous human restriction
for(let i=1;i<=3;i++)await good(d,'release',{id:id(i)});
for(let i=4;i<12;i++){await good(d,'admit',{id:id(i)});await good(d,'release',{id:id(i)})}
for(let i=12;i<15;i++){await good(d,'create',{id:id(i),bucket:ip(0)});await good(d,'admit',{id:id(i)});await good(d,'release',{id:id(i)})}
await good(d,'create',{id:id(15),bucket:ip(0)});await deny(d,'admit',{id:id(15)});ok(d.budget.starts===15&&d.budget.units===63000,'weighted 10-human daily cap');
await good(d,'create',{id:id(16),bucket:ip(0)},now+day);ok(d.budget.starts===0&&d.budget.creates===1,'UTC daily reset');
await good(d,'admit',{id:id(16)},now+day);const at=now+day+limits.lease+1;await deny(d,'socket',{id:id(16),bucket:ip(0)},at,404);
let fresh=await ledger();d=fresh.d;
for(let i=0;i<50;i++){await good(d,'create',{id:id(i),bucket:ip(Math.floor(i/20))});await good(d,'admit',{id:id(i),humans:2});await good(d,'release',{id:id(i)})}
await good(d,'create',{id:id(50),bucket:ip(10)});await deny(d,'admit',{id:id(50),humans:2});ok(d.budget.starts===50&&d.budget.units===50000,'50 two-human starts hard cap');
await deny(d,'admit',{id:id(50),humans:1},now,400);await deny(d,'admit',{id:id(50),humans:11},now,400);
fresh=await ledger();d=fresh.d;for(let i=0;i<limits.ipAllocate;i++)await good(d,'allocate',{bucket:ip(9)});await deny(d,'allocate',{bucket:ip(9)});
for(let i=0;i<180;i++){if(i===0)await good(d,'create',{id:id(99),bucket:ip(9)});await good(d,'socket',{id:id(99),bucket:ip(9)},now+Math.floor(i/20)*60000)}await deny(d,'socket',{id:id(99),bucket:ip(9)},now+9*60000);
fresh=await ledger();d=fresh.d;await good(d,'create',{id:id(97),bucket:ip(9)});for(let i=0;i<20;i++)await good(d,'socket',{id:id(97),bucket:ip(9)});let noWrites=fresh.m.writes();await deny(d,'socket',{id:id(97),bucket:ip(9)});ok(fresh.m.writes()===noWrites,'room denial no writes');
await good(d,'admit',{id:id(97)});await deny(d,'socket',{id:id(97),bucket:ip(9)});for(let i=0;i<40;i++)await good(d,'socket',{id:id(97),bucket:ip(10+Math.floor(i/20))});await deny(d,'socket',{id:id(97),bucket:ip(15)});await good(d,'socket',{id:id(97),bucket:ip(9)},now+60000);
fresh=await ledger();d=fresh.d;for(let i=0;i<100;i++){await good(d,'create',{id:id(i),bucket:ip(Math.floor(i/20))});await good(d,'release',{id:id(i)})}await deny(d,'create',{id:id(100),bucket:ip(20)});
fresh=await ledger();d=fresh.d;for(let i=0;i<600;i++)await good(d,'allocate',{bucket:ip(Math.floor(i/60))});await deny(d,'allocate',{bucket:ip(20)});
// Actual MatchRoom waiting lifecycle with controlled timestamps: valid reservations survive,
// last leave expires after 30s, and released waiting rooms never consume match starts.
fresh=await ledger();d=fresh.d;
for(let i=0;i<3;i++){
 const rid=id(800+i),t=now+i*60000;await good(d,'create',{id:rid,bucket:ip(9)},t);
 let releases=0,alarms=0;
 const room={env,data:{phase:'waiting',mode:'private',roomId:rid,expires:t+600000,host:'host',members:[{id:'host',reserveUntil:t+30000}],startAt:null},peers:()=>[],authPeers:()=>[],persist:async()=>{},releaseBudget:async()=>{releases++;await take(d,'release',{id:rid},t+30000)},broadcastWaiting:()=>{},nextAlarm:async()=>{},ctx:{storage:{setAlarm:async()=>{alarms++}}}};
 await MatchRoom.prototype.updateWaiting.call(room,t+29999);ok(room.data.phase==='waiting'&&releases===0,'reserved reconnect grace');
 await MatchRoom.prototype.updateWaiting.call(room,t+30000);ok(room.data.phase==='expired'&&releases===1&&alarms===1,'empty waiting lease released');
 ok(d.budget.starts===0&&!d.budget.rooms[rid],'no match quota charged');
}
const hostRoom={env,data:{phase:'waiting',mode:'private',expires:now+600000,host:'host',members:[{id:'host',reserveUntil:now+30000},{id:'friend',reserveUntil:now+30000}],startAt:null},peers:()=>[],authPeers:()=>[{deserializeAttachment:()=>({id:'friend'})}],persist:async()=>{},releaseBudget:async()=>{throw Error('reserved friend room must not release')},broadcastWaiting:()=>{},nextAlarm:async()=>{},ctx:{storage:{setAlarm:async()=>{throw Error('unexpected alarm')}}}};
await MatchRoom.prototype.updateWaiting.call(hostRoom,now+29999);ok(hostRoom.data.host==='host'&&hostRoom.data.members.length===2,'host grace preserved while friend remains');
await MatchRoom.prototype.updateWaiting.call(hostRoom,now+30000);ok(hostRoom.data.phase==='waiting'&&hostRoom.data.host==='friend'&&hostRoom.data.members.length===1,'connected friend becomes host without room loss');
hostRoom.data.members.push({id:'newFriend',reserveUntil:now+60000});
await MatchRoom.prototype.updateWaiting.call(hostRoom,now+30001);ok(hostRoom.data.host==='friend'&&hostRoom.data.members.length===2,'new friend reservation accepted under surviving host');
const active={data:{phase:'active',members:[]},releaseBudget:async()=>{throw Error('active must not release early')}};
await MatchRoom.prototype.updateWaiting.call(active,now+30000);ok(active.data.phase==='active','active unaffected');
const closed=[];const f={env,socketRate:new Map(),rejectFlood:MatchRoom.prototype.rejectFlood};for(let i=0;i<8;i++)f.rejectFlood({close:(...args)=>closed.push(args)},'member',now+i);ok(closed.length===1&&closed[0][1]==='rate_limited','flood closure');
const r=await worker.fetch(new Request('https://local/api/create'),{REQUIRE_QA_ACCESS:'0'});ok(r.status===503&&(await r.json()).code==='public_paused','kill switch');
const r2=await worker.fetch(new Request('https://local/api/create'),{...env,REQUIRE_QA_ACCESS:'1'});ok(r2.status===503,'mutually exclusive gates');
// Public first frame must be a valid string-token auth; never ACK unauth malformed.
for(const [raw,until,reason] of [['{broken',Date.now()+3000,'auth_failed'],['{broken',Date.now()-1,'auth_timeout'],[JSON.stringify({kind:'auth',token:{toString:null}}),Date.now()+3000,'auth_failed']]){
 const closed=[],sent=[],fake={env,serial:{run:f=>f()},send:(_,m)=>sent.push(m),rejectFlood:()=>{}};
 await MatchRoom.prototype.webSocketMessage.call(fake,{readyState:1,deserializeAttachment:()=>({until}),close:(...args)=>closed.push(args)},raw);
 ok(closed.length===1&&closed[0][1]===reason&&sent.length===0,'public preauth '+reason);
}
const qaPending={env:{},serial:{run:f=>f()},send:(_,m)=>qaPending.sent.push(m),sent:[],rejectFlood:()=>{}};
await MatchRoom.prototype.webSocketMessage.call(qaPending,{readyState:1,deserializeAttachment:()=>({until:Date.now()+3000}),close:()=>{throw Error('QA behavior altered')}},'{broken');ok(qaPending.sent[0].status==='rejected','QA malformed legacy behavior');
const pendingClosed=[],pendingAlarm=[],preparing={prepDeadline:now+30000,peers:()=>[{deserializeAttachment:()=>({until:now-1}),close:(...args)=>pendingClosed.push(args)},{deserializeAttachment:()=>({until:now+3000})}],ctx:{storage:{setAlarm:async t=>pendingAlarm.push(t)}}};
await MatchRoom.prototype.publicPrepAlarm.call(preparing,now);ok(pendingClosed[0][1]==='auth_timeout'&&pendingAlarm[0]===now+3000,'preparing reaps stale pending before prep deadline');
const enc=new TextEncoder(),unicode=enc.encode(JSON.stringify({name:'Tiêu Dao – Nguyễn'}));
let seenBytes=0;const split=new ReadableStream({pull(c){if(seenBytes<unicode.length)c.enqueue(unicode.slice(seenBytes,++seenBytes));else c.close()}});
ok((await body(new Request('https://local',{method:'POST',body:split,duplex:'half'}),64)).name==='Tiêu Dao – Nguyễn','chunked Unicode valid');
let cancelled=false,chunks=0;const over=new ReadableStream({pull(c){chunks++;c.enqueue(enc.encode('12345678'))},cancel(){cancelled=true}});
ok(await body(new Request('https://local',{method:'POST',body:over,duplex:'half'}),12)===null,'chunked bytes over max denied');await Promise.resolve();ok(cancelled&&chunks<5,'oversized stream cancelled early');
ok(await body(new Request('https://local',{method:'POST',body:'{}',headers:{'content-length':'99'}}),12)===null,'declared oversize rejected');
ok(await body(new Request('https://local',{method:'POST',body:new Uint8Array([34,255,34])}),12)===null,'invalid UTF-8 rejected');ok(await body(new Request('https://local',{method:'POST',body:'{'}),12)===null,'invalid JSON rejected');
console.log(JSON.stringify({checks,limits,notes:'Exact ledger methods, fake UTC clock/storage, serial race, restart, expiry, no denial writes, NAT, quota, pause and flood; no hosted deploy.'}));
