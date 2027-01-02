/* Local integration candidate; authoritative room and directory. No test-only routes. */
import { DurableObject } from 'cloudflare:workers';
import { makeMatch } from './server-runtime.mjs';
import { makeDelta, packRadarPacket } from '../shared/view-delta.mjs';
import { makeRoomCode, Lobby } from './lobby.mjs';
import { readMapIdentity, acceptsReady, chooseQaMap } from '../shared/map-contract.mjs';

const HEROES=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
const ROOM_TTL=600000, RESERVE_TTL=30000, AUTH_TTL=5000, PREP_TTL=30000, MATCH_STEPS=21600, MIN_HUMANS=2, MAX_HUMANS=10;
// Public beta only: weighted reservation for Workers Free; cap 50 starts/day, 15 if all ten humans.
const PUBLIC_LIMITS=Object.freeze({startDay:50,unitsDay:65000,createDay:100,allocateDay:600,socketDay:1800,ipCreate:40,ipAllocate:120,ipSocket:180,ipBuckets:512,roomSocketMinute:60,ipRoomSocketMinute:20,roomIpBuckets:32,preAuth:3000,waiting:12,active:3,lease:480000});
const isPublic=env=>env.PUBLIC_BETA==='1';
const mapProtocolEnabled=env=>isPublic(env)?env.PUBLIC_MAP_CONTRACT==='1':env.QA_MAP_CONTRACT==='1';
const mapChoiceEnabled=env=>mapProtocolEnabled(env)&&(isPublic(env)?env.PUBLIC_CRATER_ENGINE==='1':env.QA_CRATER_ENGINE==='1');
const mapChoices=new Set(['random','classic','crater']);
const mapChoice=v=>mapChoices.has(v)?v:'random';
const compatibleMap=(a,b)=>a==='random'||b==='random'||a===b;
const budgetStub=env=>env.DIRECTORY.get(env.DIRECTORY.idFromName('public-budget-v1'));
async function charge(env,op,data){try{return await budgetStub(env).fetch('https://internal/public-budget/'+op,{method:'POST',body:JSON.stringify(data)})}catch{return deny('public_unavailable',503)}}
const trafficEncoder=new TextEncoder();
const trafficBytes=v=>typeof v==='string'?(/[^\x00-\x7f]/.test(v)?trafficEncoder.encode(v).byteLength:v.length):v instanceof ArrayBuffer?v.byteLength:0;
const validTraffic=t=>t&&Number.isInteger(t.humans)&&t.humans>=MIN_HUMANS&&t.humans<=MAX_HUMANS&&['rxBytes','txBytes','rxMessages','txMessages','elapsedMs'].every(k=>Number.isSafeInteger(t[k])&&t[k]>=0)&&['completed','aborted'].includes(t.outcome)&&(t.outcome==='aborted'||t.elapsedMs>=360000)&&t.elapsedMs<=PUBLIC_LIMITS.lease+1000;
const ROOM_ID=/^[a-f0-9]{32}$/,TOKEN=/^[a-f0-9]{64}$/,CODE=/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('')}
const reply=(value,status=200,headers={})=>Response.json(value,{status,headers:{'Cache-Control':'no-store',...headers}});
const deny=(code,status=400)=>reply({ok:false,code},status);
const capacity=reason=>reply({ok:false,code:'public_capacity',reason},429);
const shortName=v=>typeof v==='string'?v.trim().normalize('NFC'):'';
function validProfile(v){return v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.name==='string'&&shortName(v.name).length>=1&&shortName(v.name).length<=24&&!/[\u0000-\u001f\u007f]/.test(v.name)&&HEROES.includes(v.hero)}
async function body(req,max=512){
 const length=Number(req.headers.get('content-length')||0);if(length>max){try{void req.body?.cancel().catch(()=>{})}catch{}return null}
 if(!req.body)return null;
 const reader=req.body.getReader(),bytes=new Uint8Array(max);let size=0;
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||size+value.byteLength>max){void reader.cancel().catch(()=>{});return null}bytes.set(value,size);size+=value.byteLength}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
 }catch{try{void reader.cancel().catch(()=>{})}catch{}return null}finally{reader.releaseLock()}
}
function exactKeys(v,keys){return v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>keys.includes(k))}
function chatText(value){
 if(typeof value!=='string'||/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(value))return null;
 const text=value.trim().normalize('NFC');
 return text&&Array.from(text).length<=100&&trafficBytes(text)<=256?text:null;
}

function roomStub(env,id){const object=env.ROOM.idFromName(id);return isPublic(env)&&env.ROOM_LOCATION_HINT==='apac-se'?env.ROOM.get(object,{locationHint:'apac-se'}):env.ROOM.get(object)}
function allowOrigin(req,env){const o=req.headers.get('origin');return !!o&&(o===env.ALLOWED_ORIGIN||o===env.QA_PREVIEW_ORIGIN)}
function cors(req,env){if(!allowOrigin(req,env))throw Error('origin');return {'Access-Control-Allow-Origin':req.headers.get('origin'),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'}}
function noStoreCors(response,req,env){const h=new Headers(response.headers);for(const [k,v] of Object.entries(cors(req,env)))h.set(k,v);return new Response(response.body,{status:response.status,headers:h})}
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(env.REQUIRE_QA_ACCESS==='0'&&!isPublic(env))return deny('public_paused',503);
  if(isPublic(env)&&(env.REQUIRE_QA_ACCESS!=='0'||!env.RATE_PEPPER||!env.PUBLIC_HOST))return deny('not_configured',503);
  if(env.PUBLIC_HOST&&u.hostname!==env.PUBLIC_HOST)return deny('not_found',404);
  if(/^\/api\/(quick|create|join)$/.test(u.pathname)){
   if(!allowOrigin(req,env))return deny('origin',403);
   if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(req,env)});
   if(req.method!=='POST')return noStoreCors(deny('method',405),req,env);
   const v=await body(req);if(!validProfile(v)||!exactKeys(v,['name','hero','code','qaCode',...(mapChoiceEnabled(env)&&!u.pathname.endsWith('/join')?['mapPreference']:[])])||('mapPreference'in v&&!mapChoices.has(v.mapPreference))||u.pathname.endsWith('/join')&&!CODE.test(v.code||'')||!u.pathname.endsWith('/join')&&'code'in v)return noStoreCors(deny('invalid_profile'),req,env);
   // Cloudflare supplies CF-Connecting-IP. Do not log or persist it; pass only a keyed digest to the directory (local fallback shared bucket).
   if(env.PUBLIC_HOST&&!env.RATE_PEPPER)return noStoreCors(deny('not_configured',503),req,env);
   if(env.REQUIRE_QA_ACCESS==='1'){if(!env.QA_ACCESS)return noStoreCors(deny('not_configured',503),req,env);if(typeof v.qaCode!=='string'||v.qaCode.length>100||await digest(v.qaCode)!==await digest(env.QA_ACCESS))return noStoreCors(deny('qa_access',403),req,env)}
   const ip=req.headers.get('CF-Connecting-IP')||(isPublic(env)?null:'local');
   if(!ip)return noStoreCors(deny('not_configured',503),req,env);
   const bucket=await digest((env.RATE_PEPPER||'local-test-only')+'|'+Math.floor(Date.now()/86400000)+'|'+ip);
   const res=await env.DIRECTORY.get(env.DIRECTORY.idFromName('directory-v1')).fetch('https://internal/allocate',{method:'POST',body:JSON.stringify({mode:u.pathname.slice(5),name:shortName(v.name),hero:v.hero,code:v.code,bucket,...(mapChoiceEnabled(env)&&!u.pathname.endsWith('/join')?{mapPreference:mapChoice(v.mapPreference)}:{})})});
   return noStoreCors(res,req,env)
  }
  const m=u.pathname.match(/^\/room\/([a-f0-9]{32})$/);
  if(!m||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return deny('not_found',404);
  if(!allowOrigin(req,env))return deny('origin',403);
  if(isPublic(env)){
   const ip=req.headers.get('CF-Connecting-IP');if(!ip)return deny('not_configured',503);
   const bucket=await digest(env.RATE_PEPPER+'|'+Math.floor(Date.now()/86400000)+'|'+ip);
   const admit=await charge(env,'socket',{id:m[1],bucket});if(!admit.ok)return admit;
  }
  return roomStub(env,m[1]).fetch('https://internal/socket',{headers:req.headers})
 }
};
class Serial {
 tail=Promise.resolve();
 run(fn){const p=this.tail.then(fn,fn);this.tail=p.catch(()=>{});return p}
}
export class Directory extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;this.serial=new Serial();this.rates=new Map();this.global={at:0,count:0};this.ctx.blockConcurrencyWhile(async()=>{this.data=await ctx.storage.get('data')||{private:{},quick:[]};const saved=await ctx.storage.get('rates');if(saved){this.rates=new Map(saved.rows);this.global=saved.global}this.budget=isPublic(env)?await ctx.storage.get('public-budget')||null:null})}
 takeRate(bucket,mode,now,knownCode=false){
  const wait=(at,scope)=>({retryAfter:Math.max(1,Math.min(60,Math.ceil((at+60000-now)/1000))),scope});
  if(now-this.global.at>=60000)this.global={at:now,count:0};
  if(this.global.count>=300)return wait(this.global.at,'all');
  const join=mode==='join',publicJoin=join&&isPublic(this.env),scope=join?'join':'allocate',key=bucket+'|'+scope,limit=join?(publicJoin?20:8):30;
  for(const [k,v] of this.rates)if(now-v.at>=60000)this.rates.delete(k);
  if(!this.rates.has(key)&&this.rates.size>=512)return wait(Math.min(...Array.from(this.rates.values(),v=>v.at)),'all');
  let r=this.rates.get(key);if(!r){r={at:now,count:0,invalid:0};this.rates.set(key,r)}
  if(r.count>=limit)return wait(r.at,scope);
  const invalid=Number.isInteger(r.invalid)?r.invalid:r.count;
  if(publicJoin&&!knownCode&&invalid>=8)return wait(r.at,'invalid');
  r.count++;if(publicJoin)r.invalid=invalid+(knownCode?0:1);this.global.count++;return null;
 }
 async publicBudget(op,v,now){
  if(!isPublic(this.env)||!v||typeof v!=='object')return deny('not_found',404);
  const day=Math.floor(now/86400000),L=PUBLIC_LIMITS;
  const old=this.budget||{day,starts:0,units:0,creates:0,allocations:0,sockets:0,ips:{},rooms:{}};
  // Keep prior-day live leases, never prior-day IP digests/counters.
  const b=old.day===day?structuredClone(old):{day,starts:0,units:0,creates:0,allocations:0,sockets:0,ips:{},rooms:structuredClone(old.rooms)};
  for(const [id,r] of Object.entries(b.rooms))if(r.expires<=now)delete b.rooms[id];
  if(['allocate','create','socket'].includes(op)&&!TOKEN.test(v.bucket||''))return deny('invalid');
  if(op!=='allocate'&&!ROOM_ID.test(v.id||''))return deny('invalid');
  const ip=b.ips[v.bucket]||{creates:0,allocations:0,sockets:0},room=b.rooms[v.id];
  if(['allocate','create','socket'].includes(op)&&!b.ips[v.bucket]&&Object.keys(b.ips).length>=L.ipBuckets)return capacity('server_network_daily');
  if(op==='allocate'){
   if(b.allocations>=L.allocateDay)return capacity('server_room_requests_daily');if(ip.allocations>=L.ipAllocate)return capacity('network_room_requests_daily');
   b.allocations++;ip.allocations++;b.ips[v.bucket]=ip;
  }else if(op==='create'){
   if(room)return deny('invalid');
   if(b.creates>=L.createDay)return capacity('server_create_daily');if(ip.creates>=L.ipCreate)return capacity('network_create_daily');if(Object.values(b.rooms).filter(r=>r.phase==='waiting').length>=L.waiting)return capacity('waiting_full');
   b.creates++;ip.creates++;b.ips[v.bucket]=ip;b.rooms[v.id]={phase:'waiting',expires:now+ROOM_TTL};
  }else if(op==='socket'){
   if(!room)return deny('not_available',404);
   if(b.sockets>=L.socketDay)return capacity('server_socket_daily');if(ip.sockets>=L.ipSocket)return capacity('network_socket_daily');
   // Fixed one-minute window; retain across waiting -> active and actor reconnects.
   const w=room.socketWindow&&now-room.socketWindow.at<60000?room.socketWindow:{at:now,count:0,ips:{}};
   const same=w.ips[v.bucket]||0;
   if(w.count>=L.roomSocketMinute||same>=L.ipRoomSocketMinute||!same&&Object.keys(w.ips).length>=L.roomIpBuckets)return capacity('room_socket_rate');
   w.count++;w.ips[v.bucket]=same+1;room.socketWindow=w;
   b.sockets++;ip.sockets++;b.ips[v.bucket]=ip;
  }else if(op==='admit'){
   if(!room)return deny('not_available',404);
   if(!Number.isInteger(v.humans)||v.humans<MIN_HUMANS||v.humans>MAX_HUMANS)return deny('invalid');
   if(room.phase==='active')return reply({ok:true,expires:room.expires});
   const units=400*v.humans+200;
   if(b.starts>=L.startDay||(b.units||0)+units>L.unitsDay)return capacity('server_match_daily');if(Object.values(b.rooms).filter(r=>r.phase==='active').length>=L.active)return capacity('active_full');
   b.starts++;b.units=(b.units||0)+units;b.rooms[v.id]={...room,phase:'active',expires:now+L.lease,admitDay:day,reservedUnits:units,humans:v.humans};
  }else if(op==='release'){
   if(!room)return reply({ok:true});
   if(room.phase==='active'&&validTraffic(v.traffic)&&room.humans===v.traffic.humans&&this.ctx.storage.sql){
    const t=v.traffic;
    try{
    this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS ops_match_traffic (id INTEGER PRIMARY KEY, completed_at_ms INTEGER NOT NULL, humans INTEGER NOT NULL, outcome TEXT NOT NULL, rx_bytes INTEGER NOT NULL, tx_bytes INTEGER NOT NULL, rx_messages INTEGER NOT NULL, tx_messages INTEGER NOT NULL, elapsed_ms INTEGER NOT NULL)');
    this.ctx.storage.sql.exec('INSERT INTO ops_match_traffic(completed_at_ms,humans,outcome,rx_bytes,tx_bytes,rx_messages,tx_messages,elapsed_ms) VALUES (?,?,?,?,?,?,?,?)',now,t.humans,t.outcome,t.rxBytes,t.txBytes,t.rxMessages,t.txMessages,t.elapsedMs);
    this.ctx.storage.sql.exec('DELETE FROM ops_match_traffic WHERE completed_at_ms<?',now-14*86400000);
    if(t.outcome==='completed'&&Number.isSafeInteger(room.admitDay)&&room.admitDay<=day&&room.reservedUnits===400*t.humans+200){
     const measured=Math.ceil(t.rxMessages/20)+200+40*t.humans;
     b.units=Math.max(0,b.units-(room.admitDay===day?room.reservedUnits:0)+measured);
    }
    }catch{}
   }
   delete b.rooms[v.id]; // Start count stays charged; only measured completed matches reconcile the reserved units.
  }else return deny('not_found',404);
  // Account-owned Data Studio status mirror (no public endpoint or player/room identifiers).
  // Only initialize or write if the active lease set changes; no per-frame/polling write.
  const activeLeaseExpiries=JSON.stringify(Object.values(b.rooms).filter(r=>r.phase==='active').map(r=>r.expires).sort((x,y)=>x-y));
  if(this.ctx.storage.sql&&activeLeaseExpiries!==this.opsLeaseSignature){
   this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS ops_match_status (id INTEGER PRIMARY KEY CHECK(id=1), lease_expiries TEXT NOT NULL, updated_at_ms INTEGER NOT NULL)');
   this.ctx.storage.sql.exec('INSERT INTO ops_match_status(id,lease_expiries,updated_at_ms) VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET lease_expiries=excluded.lease_expiries,updated_at_ms=excluded.updated_at_ms',activeLeaseExpiries,now);
   this.opsLeaseSignature=activeLeaseExpiries;
  }
  if(this.ctx.storage.sql&&(op==='admit'||op==='release'&&room?.phase==='active')){
   try{
    this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS ops_daily_budget (day INTEGER PRIMARY KEY, starts INTEGER NOT NULL, reserved_units INTEGER NOT NULL, updated_at_ms INTEGER NOT NULL)');
    this.ctx.storage.sql.exec('INSERT INTO ops_daily_budget(day,starts,reserved_units,updated_at_ms) VALUES (?,?,?,?) ON CONFLICT(day) DO UPDATE SET starts=excluded.starts,reserved_units=excluded.reserved_units,updated_at_ms=excluded.updated_at_ms',day,b.starts,b.units,now);
    this.ctx.storage.sql.exec('DELETE FROM ops_daily_budget WHERE day<?',day-14);
   }catch{}
  }
  // One durable ledger write per accepted budget operation. Denials do not write or schedule alarms.
  await this.ctx.storage.put('public-budget',b);this.budget=b;
  return reply({ok:true,...(op==='admit'?{expires:b.rooms[v.id].expires}:{})});
 }
 fetch(req){return this.serial.run(async()=>{
  const path=new URL(req.url).pathname;
  if(path.startsWith('/public-budget/')&&req.method==='POST')return this.publicBudget(path.slice('/public-budget/'.length),await body(req,640),Date.now());
  if(path!=='/allocate'||req.method!=='POST')return deny('not_found',404);
  const v=await body(req,640),now=Date.now();if(!v||!validProfile(v)||!['quick','create','join'].includes(v.mode)||!TOKEN.test(v.bucket||''))return deny('invalid');
  const choiceOn=mapChoiceEnabled(this.env),pref=choiceOn?mapChoice(v.mapPreference):'random';
  if('mapPreference'in v&&(!choiceOn||v.mode==='join'||!mapChoices.has(v.mapPreference)))return deny('invalid_profile');
  const knownCode=v.mode==='join'&&typeof v.code==='string'&&CODE.test(v.code)&&Object.hasOwn(this.data.private,v.code)&&this.data.private[v.code].expires>now;
  const limited=this.takeRate(v.bucket,v.mode,now,knownCode);if(limited)return reply({ok:false,code:'rate_limit',...limited},429);
  if(isPublic(this.env)){const limit=await charge(this.env,'allocate',{bucket:v.bucket});if(!limit.ok)return limit;}
  await this.ctx.storage.put('rates',{rows:[...this.rates],global:this.global});
  for(const [code,r] of Object.entries(this.data.private))if(r.expires<=now)delete this.data.private[code];
  this.data.quick=this.data.quick.filter(r=>r.expires>now);
  let code=null,room;
  if(v.mode==='join'){
   if(!CODE.test(v.code||''))return deny('invalid_code');code=v.code;room=this.data.private[code];if(!room)return deny('not_available',404);
  }else if(v.mode==='create'){
   if(Object.keys(this.data.private).length>=200)return deny('busy',503);
   code=makeRoomCode(c=>Object.hasOwn(this.data.private,c));room={id:hex(16),expires:now+ROOM_TTL,...(choiceOn?{mapPreference:pref}:{})};
   if(isPublic(this.env)){const limit=await charge(this.env,'create',{bucket:v.bucket,id:room.id});if(!limit.ok)return limit;}
   this.data.private[code]=room;
  }
  const token=hex(32),tokenHash=await digest(token),memberId=hex(16);
  const reserve=async r=>{
   const out=await roomStub(this.env,r.id).fetch('https://internal/reserve',{method:'POST',body:JSON.stringify({mode:v.mode==='quick'?'quick':'private',code,roomId:r.id,expires:r.expires,id:memberId,tokenHash,name:shortName(v.name),hero:v.hero,...(choiceOn&&v.mode!=='join'?{mapPreference:pref}:{})})});
   return {status:out.status,result:await out.json()};
  };
  let result;
  if(v.mode==='quick'){
   for(const candidate of this.data.quick.slice()){
    if(choiceOn&&!compatibleMap(mapChoice(candidate.mapPreference),pref))continue;
    result=await reserve(candidate);
    if(result.status===200){room=candidate;if(choiceOn)room.mapPreference=mapChoice(result.result.mapPreference);break}
    // Public quick queue: a duplicate display name in another queue must not block retry.
    if(result.result.code==='name_used'){if(isPublic(this.env))continue;return deny('name_used',409);}
    if(['full','started','expired'].includes(result.result.code))this.data.quick=this.data.quick.filter(r=>r.id!==candidate.id)
   }
   if(!room){
    if(this.data.quick.length>=64)return deny('busy',503);
    room={id:hex(16),expires:now+ROOM_TTL,...(choiceOn?{mapPreference:pref}:{})};
    if(isPublic(this.env)){const limit=await charge(this.env,'create',{bucket:v.bucket,id:room.id});if(!limit.ok)return limit;}
    this.data.quick.push(room);result=await reserve(room)
   }
  }else result=await reserve(room);
  await this.ctx.storage.put('data',this.data);
  if(result?.status!==200)return deny(result?.result?.code||'not_available',result?.status||503);
  return reply({ok:true,room:room.id,...(code?{code}:{}),token,expiresIn:RESERVE_TTL/1000})
 })}
}

export class MatchRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.ctx=ctx;this.env=env;this.serial=new Serial();this.game=null;this.mapEpoch=null;this.mapId='classic';this.timer=null;this.socketRate=new Map();this.last=new Map();this.lastHeard=new Map();this.streamSeq=new Map();this.eventFloor=new Map();this.tick=0;this.anchor=0;this.lastWall=0;this.lastFrameTick=0;this.result=null;this.readyIds=new Set();this.awaitReady=new Set();this.preparedMaps=new Map();this.prepDeadline=0;this.traffic=null;this.abandoned=new Set();this.chatRate=new Map();this.chatRejects=new Map();this.chatWindow=[];this.chatSeq=0;
  ctx.blockConcurrencyWhile(async()=>{
   this.data=await ctx.storage.get('room')||null;
   if(['active','preparing'].includes(this.data?.phase)){
    // Active simulation is memory-only by design. Never silently restart a game after eviction/crash.
    this.data.phase='lost';await ctx.storage.put('room',this.data);await this.releaseBudget();await ctx.storage.setAlarm(Math.max(Date.now()+30000,this.data.expires+1));for(const ws of ctx.getWebSockets())try{ws.close(1011,'match_lost')}catch{}
   }
  })
 }
 peers(){return this.ctx.getWebSockets().filter(w=>w.readyState===1)}
 send(ws,m){try{const raw=JSON.stringify(m);ws.send(raw);if(this.traffic){this.traffic.txBytes+=trafficBytes(raw);this.traffic.txMessages++}return true}catch{return false}}
 authPeers(){return this.peers().filter(w=>{const a=w.deserializeAttachment();return a?.id&&this.data?.members.some(m=>m.id===a.id&&m.generation===a.generation)})}
 peerStatus(member,next){
  if(!member||!['waiting','preparing','active'].includes(this.data?.phase))return;
  const old=member.peerPresence;
  if(old===next||next!=='online'&&['disconnected','left'].includes(old))return;
  member.peerPresence=next;
  const status=next==='online'?(['disconnected','left'].includes(old)?'reconnected':null):next;
  if(!status||!member.generation)return;
  const seq=(this.data.peerStatusSeq||0)+1;this.data.peerStatusSeq=seq;
  const msg={kind:'peerStatus',seq,status,name:member.name};
  for(const ws of this.authPeers())if(ws.deserializeAttachment().id!==member.id)this.send(ws,msg);
 }

 chatReject(ws,member,code,now){
  if(now-(this.chatRejects.get(member.id)??-Infinity)<1000)return;
  this.chatRejects.set(member.id,now);this.send(ws,{kind:'chatRejected',code});
 }
 sendChat(ws,member,m,now){
  const text=exactKeys(m,['kind','text'])?chatText(m.text):null;
  if(!text){this.chatReject(ws,member,'invalid_chat',now);return}
  this.chatWindow=this.chatWindow.filter(t=>now-t<10000);
  if(now-(this.chatRate.get(member.id)??-Infinity)<2000||this.chatWindow.length>=20){this.chatReject(ws,member,'chat_rate',now);return}
  this.chatRate.set(member.id,now);this.chatWindow.push(now);
  const packet={kind:'chat',seq:++this.chatSeq,name:member.name,text};
  for(const peer of this.authPeers()){
   if(this.awaitReady.has(peer.deserializeAttachment().id)||typeof peer.bufferedAmount==='number'&&peer.bufferedAmount>32768)continue;
   this.send(peer,packet);
  }
 }
 publicWaiting(){
  const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  return {kind:'lobby',mode:this.data.mode,code:this.data.code,humans:connected.size,slots:10,min:2,startAt:this.data.startAt??null,...(mapChoiceEnabled(this.env)?{mapPreference:mapChoice(this.data.mapPreference)}:{}),players:this.data.members.filter(m=>connected.has(m.id)).map(m=>({name:m.name,hero:m.hero,host:m.id===this.data.host}))}
 }
 broadcastWaiting(){if(this.data?.phase!=='waiting')return;const msg=this.publicWaiting();for(const ws of this.authPeers())this.send(ws,{...msg,youHost:ws.deserializeAttachment().id===this.data.host})}
 async persist(){await this.ctx.storage.put('room',this.data)}
 async releaseBudget(completed=false){if(isPublic(this.env)&&this.data?.roomId){const t=this.traffic?{...this.traffic,outcome:completed?'completed':'aborted',elapsedMs:Date.now()-this.traffic.startedAt}:null;if(t)delete t.startedAt;this.traffic=null;await charge(this.env,'release',{id:this.data.roomId,...(validTraffic(t)?{traffic:t}:{})})}}
 async nextAlarm(){
  if(!this.data||this.data.phase!=='waiting'){await this.ctx.storage.deleteAlarm();return}
  const now=Date.now(),active=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  const deadlines=[this.data.expires,...this.data.members.filter(m=>!active.has(m.id)).map(m=>m.reserveUntil),...this.peers().map(w=>w.deserializeAttachment()).filter(a=>!a?.id).map(a=>a?.until||now)];
  if(this.data.startAt!==null)deadlines.push(this.data.startAt);
  await this.ctx.storage.setAlarm(Math.max(now+1,Math.min(...deadlines)))
 }
 async publicPrepAlarm(now=Date.now()){
  for(const w of this.peers()){const a=w.deserializeAttachment();if(!a?.id&&(a?.until||0)<=now)try{w.close(1008,'auth_timeout')}catch{}}
  const pending=this.peers().map(w=>w.deserializeAttachment()).filter(a=>!a?.id&&a?.until>now).map(a=>a.until);
  await this.ctx.storage.setAlarm(Math.max(now+1,Math.min(this.prepDeadline,...pending)));
 }
 async updateWaiting(now=Date.now()){
  if(!this.data||this.data.phase!=='waiting')return;
  for(const ws of this.peers()){const a=ws.deserializeAttachment();if(!a?.id&&a?.until<=now)try{ws.close(1008,'auth_timeout')}catch{}}
  const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  this.data.members=this.data.members.filter(m=>connected.has(m.id)||m.reserveUntil>now);
  if(!this.data.members.some(m=>m.id===this.data.host))this.data.host=this.data.members[0]?.id??null;
  if(now>=this.data.expires||isPublic(this.env)&&this.data.members.length===0){this.data.phase='expired';await this.persist();await this.releaseBudget();for(const w of this.peers())try{w.close(1000,'room_expired')}catch{};await this.ctx.storage.setAlarm(now+30000);return}
  if(this.data.mode==='quick'){
   if(connected.size<2)this.data.startAt=null;
   else if(connected.size===10)this.data.startAt=now;
   else this.data.startAt??=now+5000;
  }
  if(this.data.mode==='quick'&&connected.size>=2&&this.data.startAt<=now){await this.start();return}
  await this.persist();this.broadcastWaiting();await this.nextAlarm();
 }
 fetch(req){return this.serial.run(async()=>{
  const path=new URL(req.url).pathname,now=Date.now();
  if(path==='/reserve'&&req.method==='POST'){
   const v=await body(req,1024);if(!validProfile(v)||!['quick','private'].includes(v.mode)||!ROOM_ID.test(v.roomId||'')||!ROOM_ID.test(v.id||'')||!TOKEN.test(v.tokenHash||'')||v.mode==='private'&&!CODE.test(v.code||'')||!Number.isFinite(v.expires)||v.expires<=now)return deny('invalid');
   const choiceOn=mapChoiceEnabled(this.env),pref=choiceOn?mapChoice(v.mapPreference):'random';
   if('mapPreference'in v&&(!choiceOn||!mapChoices.has(v.mapPreference)))return deny('invalid_profile');
   if(!this.data)this.data={phase:'waiting',mode:v.mode,code:v.code??null,roomId:v.roomId,expires:v.expires,host:null,startAt:null,members:[],...(choiceOn?{mapPreference:pref}:{})};
   if(this.data.phase!=='waiting')return deny(this.data.phase==='expired'?'expired':'started',409);
   if(this.data.expires<=now){await this.updateWaiting(now);return deny('expired',409)}
   if(v.mode!==this.data.mode||v.roomId!==this.data.roomId||v.mode==='private'&&v.code!==this.data.code)return deny('not_available',404);
   const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
   this.data.members=this.data.members.filter(m=>connected.has(m.id)||m.reserveUntil>now);
   if(this.data.members.length>=10)return deny('full',409);
   if(this.data.members.some(m=>m.name.toLocaleLowerCase('vi')===shortName(v.name).toLocaleLowerCase('vi')))return deny('name_used',409);
   if(choiceOn&&v.mode==='quick'){const current=mapChoice(this.data.mapPreference);if(!compatibleMap(current,pref))return deny('map_mismatch',409);if(current==='random'&&pref!=='random'){if(pref==='crater'&&this.authPeers().some(ws=>ws.deserializeAttachment().mapContract!==1))return deny('map_mismatch',409);this.data.mapPreference=pref;}}
   this.data.members.push({id:v.id,tokenHash:v.tokenHash,name:shortName(v.name),hero:v.hero,reserveUntil:now+RESERVE_TTL,generation:0});
   this.data.host??=v.id;await this.updateWaiting(now);return reply({ok:true,...(choiceOn?{mapPreference:mapChoice(this.data.mapPreference)}:{})});
  }
  if(path!=='/socket'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!this.data||!['waiting','preparing','active'].includes(this.data.phase))return deny('not_available',404);
  if(isPublic(this.env)){
   // Do not let unauthenticated connections monopolize a room. Never evict an authenticated socket.
   const pending=()=>this.peers().filter(w=>!w.deserializeAttachment()?.id).sort((a,b)=>(a.deserializeAttachment()?.until||0)-(b.deserializeAttachment()?.until||0));
   for(const w of pending())if((w.deserializeAttachment()?.until||0)<=now)try{w.close(1008,'auth_timeout')}catch{}
   if(this.peers().length>=MAX_HUMANS+4||pending().length>=10){
    const oldest=pending()[0];if(oldest)try{oldest.close(1008,'auth_replaced')}catch{}
   }
  }
  if(this.peers().length>=MAX_HUMANS+4||this.peers().filter(w=>!w.deserializeAttachment()?.id).length>=10)return deny('busy',429);
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);ws.serializeAttachment({until:now+(isPublic(this.env)?PUBLIC_LIMITS.preAuth:AUTH_TTL)});this.send(ws,{kind:'authRequired',preload:true,compactRadar:true,...(mapProtocolEnabled(this.env)?{mapContract:1}:{})});
  if(this.data.phase==='waiting')await this.nextAlarm();
  else if(isPublic(this.env)&&this.data.phase==='preparing')await this.publicPrepAlarm(now);
  return new Response(null,{status:101,webSocket:client})
 })}
 async start(){
  const connected=this.authPeers();if(connected.length<2||this.data.phase!=='waiting')return false;
  if(isPublic(this.env)){
   const permit=await charge(this.env,'admit',{id:this.data.roomId,humans:connected.length});
   const result=await permit.json().catch(()=>null),lease=permit.ok?result:null;
   if(!lease?.ok||!Number.isFinite(lease.expires)||lease.expires<=Date.now()){
    this.data.phase='expired';this.data.startAt=null;await this.persist();await this.releaseBudget();
    for(const ws of connected){this.send(ws,{kind:'prepareFailed',code:'public_capacity',...(typeof result?.reason==='string'?{reason:result.reason}:{})});try{ws.close(1000,'public_capacity')}catch{}}
    await this.ctx.storage.setAlarm(Date.now()+30000);return false;
   }
   this.data.budgetExpires=lease.expires;this.traffic={humans:connected.length,rxBytes:0,txBytes:0,rxMessages:0,txMessages:0,startedAt:Date.now()};
  }
  const ids=new Set(connected.map(w=>w.deserializeAttachment().id));this.data.members=this.data.members.filter(m=>ids.has(m.id));
  const l=new Lobby({mode:'private',host:this.data.members[0].id,heroIds:HEROES});for(const m of this.data.members)l.join({id:m.id,name:m.name,hero:m.hero},Date.now());
  const roster=l.start(Date.now(),l.host);
  this.data.phase='preparing';this.data.startAt=null;await this.persist();
  this.mapEpoch=mapProtocolEnabled(this.env)?hex(16):null;
  const seed=crypto.getRandomValues(new Uint32Array(1))[0],allMapCapable=connected.every(ws=>ws.deserializeAttachment().mapContract===1);
  const allowCrater=mapChoiceEnabled(this.env);
  // Deterministic QA test mode is never available in public mode; both released modes use server choice.
  const mapSeed=allowCrater&&!isPublic(this.env)&&!this.env.PUBLIC_HOST&&this.env.QA_FORCE_CRATER==='1'?1:seed;
  const pref=mapChoiceEnabled(this.env)?mapChoice(this.data.mapPreference):'random';
  this.mapId=pref==='classic'?'classic':pref==='crater'&&allowCrater&&allMapCapable?'crater':chooseQaMap({qaOnly:mapProtocolEnabled(this.env),allowCrater,seed:mapSeed,allMapCapable});
  this.game=makeMatch(seed,{humans:roster.filter(m=>m.kind==='human'),names:roster.map(m=>m.name),...(this.mapId==='crater'?{mapId:this.mapId,mapEpoch:this.mapEpoch}:{})});
  // Engine chooses actual bot hero bag; use engine's roster, not the temporary lobby bot class.
  const v=this.game.view(this.data.members[0].id);this.publicRoster=roster.map((m,i)=>({id:'f'+i,name:m.name,kind:m.kind,hero:v.scoreboard[i].hero}));
  this.tick=0;this.lastFrameTick=0;this.lastWall=0;this.readyIds.clear();this.awaitReady.clear();this.preparedMaps.clear();this.prepDeadline=Date.now()+PREP_TTL;
  for(const ws of this.authPeers()){const a=ws.deserializeAttachment();if(a.preload)this.sendPrepare(ws,false);else this.readyIds.add(a.id)}
  if(this.readyIds.size===this.data.members.length)await this.beginActive();else if(isPublic(this.env))await this.publicPrepAlarm();else await this.ctx.storage.setAlarm(this.prepDeadline);
  return true
 }
 mapForPeer(a){
  const map=this.game.mapFor(a.id);
  if(!map||!this.mapEpoch||a.mapContract!==1||!mapProtocolEnabled(this.env))return map;
  return {...map,mapContract:1,mapId:this.mapId,mapEpoch:this.mapEpoch};
 }
 sendPrepare(ws,resume){const a=ws.deserializeAttachment(),v=this.game.view(a.id);if(!v)return;
  const map=this.mapForPeer(a);const identity=readMapIdentity(map,{supportsCrater:a.mapContract===1});if(!identity)return;this.preparedMaps.set(a.id,identity);this.awaitReady.add(a.id);this.game.setConnected(a.id,false);this.send(ws,{kind:'prepare',self:v.self.id,roster:this.publicRoster,map,lastSeq:v.self.lastSeq,wall:this.lastWall/60,resume,deadline:resume?Date.now()+PREP_TTL:this.prepDeadline});
 }
 async beginActive(timeout=false){
  if(this.data?.phase!=='preparing')return;
  const peers=this.authPeers(),ready=peers.filter(w=>this.readyIds.has(w.deserializeAttachment().id));
  if(ready.length<2){if(!timeout)return;this.data.phase='expired';await this.persist();await this.releaseBudget();for(const ws of peers){this.send(ws,{kind:'prepareFailed',code:'not_enough_ready'});try{ws.close(1000,'prepare_failed')}catch{}}await this.ctx.storage.setAlarm(Date.now()+30000);return}
  if(!timeout&&ready.length!==this.data.members.length)return;
  this.data.phase='active';await this.persist();await this.ctx.storage.deleteAlarm();this.anchor=Date.now();
  for(const m of this.data.members)this.game.setConnected(m.id,ready.some(w=>w.deserializeAttachment().id===m.id));
  for(const ws of ready){this.awaitReady.delete(ws.deserializeAttachment().id);this.sendStart(ws,false)}
  this.timer=setInterval(()=>this.pump(),16)
 }
 async prepared(ws,id){
  this.awaitReady.delete(id);this.preparedMaps.delete(id);this.readyIds.add(id);
  if(this.data.phase==='preparing'){this.game.setConnected(id,true);this.peerStatus(this.data.members.find(m=>m.id===id),'online');await this.beginActive();return}
  if(this.data.phase==='active'){this.game.setConnected(id,true);this.sendStart(ws,true);this.peerStatus(this.data.members.find(m=>m.id===id),'online')}
 }
 sendStart(ws,resume){
  const id=ws.deserializeAttachment().id,v=this.game.view(id);
  if(!v)return;
  this.last.delete(id);this.streamSeq.delete(id);this.eventFloor.set(id,v.events.at(-1)?.seq||0);this.send(ws,{kind:resume?'resume':'start',self:v.self.id,roster:this.publicRoster,map:this.mapForPeer(ws.deserializeAttachment()),lastSeq:v.self.lastSeq,wall:this.lastWall/60});this.sendState(ws,true)
 }
 sendState(ws,force=false){
  const id=ws.deserializeAttachment().id;
  if(typeof ws.bufferedAmount==='number'&&ws.bufferedAmount>32768){this.last.delete(id);return}
  const v=this.game?.view(id);if(!v)return;
  const old=this.last.get(id),seq=(this.streamSeq.get(id)||0)+1;
  const view={...v,wall:this.lastWall/60};
  // On rejoin/keyframe skip old transient events: client receives current durable state and only new semantic cues.
  if(force){this.eventFloor.set(id,Math.max(this.eventFloor.get(id)||0,v.events.at(-1)?.seq||0));view.events=[]}else view.events=view.events.filter(e=>e.seq>(this.eventFloor.get(id)||0));
  const pkt=makeDelta(force?null:old?.state,view,seq,30); // periodic full frame every two seconds; start/resync remain immediate
  if(this.send(ws,ws.deserializeAttachment().compactRadar?packRadarPacket(pkt):pkt)){this.streamSeq.set(id,seq);this.last.set(id,{seq,state:view})}else this.last.delete(id)
 }
 pump(){
  if(!this.game||this.data?.phase!=='active')return;
  const now=Date.now();
  if(isPublic(this.env)&&(!Number.isFinite(this.data.budgetExpires)||now>=this.data.budgetExpires)){
   if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.data.phase='lost';
   this.serial.run(async()=>{await this.persist();await this.releaseBudget();for(const ws of this.peers())try{ws.close(1011,'match_lost')}catch{};await this.ctx.storage.setAlarm(Date.now()+30000)});return;
  }
  for(const ws of this.authPeers()){const id=ws.deserializeAttachment().id;if(now-(this.lastHeard.get(id)||now)>15000){try{ws.close(1001,'heartbeat_timeout')}catch{};this.game.setConnected(id,false);this.lastHeard.delete(id);this.peerStatus(this.data.members.find(m=>m.id===id),'disconnected')}}
  for(const ws of this.peers()){const a=ws.deserializeAttachment();if(!a?.id&&a?.until<=now)try{ws.close(1008,'auth_timeout')}catch{}}
  const target=Math.min(MATCH_STEPS,Math.max(this.lastWall,Math.floor((now-this.anchor)*60/1000)));this.lastWall=target;
  let count=0;while(this.tick<target&&count++<8){this.game.step(1/60);this.tick++}
  if(this.tick-this.lastFrameTick>=4||this.tick===MATCH_STEPS){this.lastFrameTick=this.tick;for(const ws of this.authPeers())if(!this.awaitReady.has(ws.deserializeAttachment().id))this.sendState(ws)}
  if(this.tick===MATCH_STEPS){if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.data.phase='ended';this.serial.run(async()=>{await this.persist();await this.releaseBudget(true);for(const ws of this.authPeers())this.send(ws,{kind:'ended'});await this.ctx.storage.setAlarm(Date.now()+30000)})}
 }
 takeSocketRate(id,now,resync=false){
  let r=this.socketRate.get(id);if(!r){r={tokens:30,at:now,lastResync:-Infinity};this.socketRate.set(id,r)}
  r.tokens=Math.min(30,r.tokens+(now-r.at)*.02);r.at=now;
  if(r.tokens<1||resync&&now-r.lastResync<1000)return false;r.tokens--;if(resync)r.lastResync=now;return true
 }
 rejectFlood(ws,id,now){
  if(!isPublic(this.env)||!id)return;
  const r=this.socketRate.get(id)||{tokens:30,at:now,lastResync:-Infinity};
  if(!r.strikeAt||now-r.strikeAt>=10000){r.strikeAt=now;r.strikes=0;}
  r.strikes=(r.strikes||0)+1;this.socketRate.set(id,r);
  if(r.strikes>=8)try{ws.close(1008,'rate_limited')}catch{}
 }
 webSocketMessage(ws,raw){return this.serial.run(async()=>{
  if(this.traffic){this.traffic.rxBytes+=trafficBytes(raw);this.traffic.rxMessages++}
  const a=ws.deserializeAttachment(),now=Date.now(),publicPending=isPublic(this.env)&&!a?.id;
  if(isPublic(this.env)&&ws.readyState!==1)return;
  if(publicPending&&(!Number.isFinite(a?.until)||a.until<=now)){try{ws.close(1008,'auth_timeout')}catch{};return}
  if(typeof raw!=='string'||raw.length>512){try{ws.close(1008,'bad_payload')}catch{};return}
  let m;try{m=JSON.parse(raw)}catch{
   if(publicPending){try{ws.close(1008,'auth_failed')}catch{};return}
   this.rejectFlood(ws,a?.id,now);this.send(ws,{kind:'ack',received:false,status:'rejected',seq:null});return
  }
  if(!a?.id){
   if(a?.until<=now||!exactKeys(m,['kind','token','preload','compactRadar','mapContract'])||('mapContract'in m&&(!mapProtocolEnabled(this.env)||m.mapContract!==1||m.preload!==true))||m.kind!=='auth'||typeof m.token!=='string'||!TOKEN.test(m.token)||('preload'in m&&m.preload!==true)||('compactRadar'in m&&m.compactRadar!==true)){try{ws.close(1008,'auth_failed')}catch{};return}
   const hash=await digest(m.token),entry=this.data?.members.find(v=>v.tokenHash===hash);
   if(!entry||!['waiting','preparing','active'].includes(this.data.phase)||this.data.phase==='waiting'&&entry.reserveUntil<=now&&!this.authPeers().some(p=>p.deserializeAttachment().id===entry.id)){try{ws.close(1008,'auth_failed')}catch{};return}
   if(((this.mapId==='crater'&&['preparing','active'].includes(this.data.phase))||(mapChoiceEnabled(this.env)&&this.data.phase==='waiting'&&this.data.mapPreference==='crater'))&&m.mapContract!==1){try{ws.close(1008,'map_capability_required')}catch{};return}
   entry.generation++;this.abandoned.delete(entry.id);ws.serializeAttachment({id:entry.id,generation:entry.generation,preload:m.preload===true,compactRadar:m.compactRadar===true,...(m.mapContract===1?{mapContract:1}:{})});
   for(const old of this.peers())if(old!==ws&&old.deserializeAttachment()?.id===entry.id)try{old.close(1008,'replaced')}catch{}
   if(!isPublic(this.env))this.socketRate.delete(entry.id);this.last.delete(entry.id);this.lastHeard.set(entry.id,now);
   if(this.data.phase==='active'||this.data.phase==='preparing'){
    this.game.clearInput(entry.id);this.game.setConnected(entry.id,true);
    if(m.preload===true){this.readyIds.delete(entry.id);this.sendPrepare(ws,this.data.phase==='active')}
    else if(this.data.phase==='active'){this.awaitReady.delete(entry.id);this.sendStart(ws,true);this.peerStatus(entry,'online')}
    else {this.readyIds.add(entry.id);this.peerStatus(entry,'online');await this.beginActive()}
    await this.persist()
   }else {this.peerStatus(entry,'online');await this.updateWaiting(now)}
   return
  }
  const member=this.data?.members.find(v=>v.id===a.id&&v.generation===a.generation);
  if(!member){try{ws.close(1008,'stale_socket')}catch{};return}
  this.lastHeard.set(member.id,now);if(!this.takeSocketRate(member.id,now,m?.kind==='resync')){this.rejectFlood(ws,member.id,now);this.send(ws,{kind:'ack',received:false,status:'rate_limited',seq:null});return}
  if(m?.kind==='ping'&&exactKeys(m,['kind','at'])&&Number.isFinite(m.at)){this.send(ws,{kind:'pong',at:m.at});return}
  if(this.data.phase==='waiting'){
   if(m?.kind==='start'&&exactKeys(m,['kind'])&&this.data.mode==='private'&&this.data.host===member.id&&this.authPeers().length>=2){await this.start();return}
   this.send(ws,{kind:'ack',received:false,status:'waiting',seq:null});return
  }
  if(['preparing','active'].includes(this.data.phase)&&this.awaitReady.has(member.id)){
   if(m?.kind==='ready'&&acceptsReady(this.preparedMaps.get(member.id),m)){await this.prepared(ws,member.id);return}
   this.send(ws,{kind:'ack',received:false,status:'loading',seq:null});return
  }
  if(this.data.phase==='preparing'){this.send(ws,{kind:'ack',received:false,status:'loading',seq:null});return}
  if(this.data.phase==='active'){
   if(m?.kind==='chat'){if(ws.readyState===1)this.sendChat(ws,member,m,now);return}
   if(m?.kind==='ping'&&exactKeys(m,['kind','at'])&&Number.isFinite(m.at)){this.send(ws,{kind:'pong',at:m.at});return}
   if(m?.kind==='resync'&&exactKeys(m,['kind'])){this.sendState(ws,true);return}
   this.send(ws,{kind:'ack',...this.game.submit(member.id,m)});return
  }
  this.send(ws,{kind:'ack',received:false,status:'ended',seq:null})
 })}
 webSocketClose(ws,code,reason){return this.serial.run(async()=>{
  const a=ws.deserializeAttachment(),entry=this.data?.members.find(v=>v.id===a?.id&&v.generation===a?.generation);try{ws.close([1005,1006,1015].includes(code)?1000:code,reason)}catch{}
  if(!entry)return;
  this.peerStatus(entry,code===1000&&reason==='client_close'?'left':'disconnected');
  this.last.delete(entry.id);this.streamSeq.delete(entry.id);this.eventFloor.delete(entry.id);this.lastHeard.delete(entry.id);if(!isPublic(this.env))this.socketRate.delete(entry.id);
  if(['active','preparing'].includes(this.data.phase)){
   this.game?.setConnected(entry.id,false);this.readyIds.delete(entry.id);this.awaitReady.delete(entry.id);this.preparedMaps.delete(entry.id);
   if(isPublic(this.env)&&code===1000&&reason==='client_close'){
    this.abandoned.add(entry.id);
    if(this.data.members.every(m=>this.abandoned.has(m.id))){
     if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.data.phase='expired';await this.persist();await this.releaseBudget();
     for(const w of this.peers())try{w.close(1000,'room_expired')}catch{}
     await this.ctx.storage.setAlarm(Date.now()+30000);return
    }
   }
  }
  if(this.data.phase==='waiting'){
   if(isPublic(this.env)&&this.data.mode==='quick'&&code===1000&&reason==='client_close')this.data.members=this.data.members.filter(m=>m!==entry);
   else entry.reserveUntil=Date.now()+RESERVE_TTL;
   await this.updateWaiting()
  }
 })}
 webSocketError(ws){try{ws.close(1011,'socket_error')}catch{};return this.webSocketClose(ws,1011,'socket_error')}
 alarm(){return this.serial.run(async()=>{
  if(this.data?.phase==='waiting'){await this.updateWaiting();return}
  if(this.data?.phase==='preparing'){if(isPublic(this.env)&&Date.now()<this.prepDeadline){await this.publicPrepAlarm();return}await this.beginActive(true);return}
  if(['ended','lost','expired'].includes(this.data?.phase)){for(const ws of this.peers())try{ws.close(1000,'closed')}catch{};this.game=null;this.mapEpoch=null;this.mapId='classic';this.preparedMaps.clear();this.publicRoster=null;this.last.clear();this.lastHeard.clear();this.streamSeq.clear();this.eventFloor.clear();this.result=null;if(Date.now()<this.data.expires){this.data.members=[];await this.persist();await this.ctx.storage.setAlarm(this.data.expires+1)}else{await this.ctx.storage.deleteAll();this.data=null}}
 })}
}
