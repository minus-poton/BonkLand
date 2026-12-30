/* Local integration candidate; authoritative room and directory. No test-only routes. */
import { DurableObject } from 'cloudflare:workers';
import { makeMatch } from './server-runtime.mjs';
import { makeDelta } from '../shared/view-delta.mjs';
import { makeRoomCode, Lobby } from './lobby.mjs';

const HEROES=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
const ROOM_TTL=600000, RESERVE_TTL=30000, AUTH_TTL=5000, PREP_TTL=30000, MATCH_STEPS=21600, MIN_HUMANS=2, MAX_HUMANS=10;
const ROOM_ID=/^[a-f0-9]{32}$/,TOKEN=/^[a-f0-9]{64}$/,CODE=/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('')}
const reply=(value,status=200,headers={})=>Response.json(value,{status,headers:{'Cache-Control':'no-store',...headers}});
const deny=(code,status=400)=>reply({ok:false,code},status);
const shortName=v=>typeof v==='string'?v.trim().normalize('NFC'):'';
function validProfile(v){return v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.name==='string'&&shortName(v.name).length>=1&&shortName(v.name).length<=24&&!/[\u0000-\u001f\u007f]/.test(v.name)&&HEROES.includes(v.hero)}
async function body(req,max=512){const length=Number(req.headers.get('content-length')||0);if(length>max)return null;try{const raw=await req.text();if(raw.length>max)return null;return JSON.parse(raw)}catch{return null}}
function exactKeys(v,keys){return v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>keys.includes(k))}
function roomStub(env,id){return env.ROOM.get(env.ROOM.idFromName(id))}
function allowOrigin(req,env){const o=req.headers.get('origin');return !!o&&(o===env.ALLOWED_ORIGIN||o===env.QA_PREVIEW_ORIGIN)}
function cors(req,env){if(!allowOrigin(req,env))throw Error('origin');return {'Access-Control-Allow-Origin':req.headers.get('origin'),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'}}
function noStoreCors(response,req,env){const h=new Headers(response.headers);for(const [k,v] of Object.entries(cors(req,env)))h.set(k,v);return new Response(response.body,{status:response.status,headers:h})}
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(env.PUBLIC_HOST&&u.hostname!==env.PUBLIC_HOST)return deny('not_found',404);
  if(/^\/api\/(quick|create|join)$/.test(u.pathname)){
   if(!allowOrigin(req,env))return deny('origin',403);
   if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(req,env)});
   if(req.method!=='POST')return noStoreCors(deny('method',405),req,env);
   const v=await body(req);if(!validProfile(v)||!exactKeys(v,['name','hero','code','qaCode'])||u.pathname.endsWith('/join')&&!CODE.test(v.code||'')||!u.pathname.endsWith('/join')&&'code'in v)return noStoreCors(deny('invalid_profile'),req,env);
   // Cloudflare supplies CF-Connecting-IP. Do not log or persist it; pass only a keyed digest to the directory (local fallback shared bucket).
   if(env.PUBLIC_HOST&&!env.RATE_PEPPER)return noStoreCors(deny('not_configured',503),req,env);
   if(env.REQUIRE_QA_ACCESS==='1'){if(!env.QA_ACCESS)return noStoreCors(deny('not_configured',503),req,env);if(typeof v.qaCode!=='string'||v.qaCode.length>100||await digest(v.qaCode)!==await digest(env.QA_ACCESS))return noStoreCors(deny('qa_access',403),req,env)}
   const ip=req.headers.get('CF-Connecting-IP')||'local';
   const bucket=await digest((env.RATE_PEPPER||'local-test-only')+'|'+Math.floor(Date.now()/86400000)+'|'+ip);
   const res=await env.DIRECTORY.get(env.DIRECTORY.idFromName('directory-v1')).fetch('https://internal/allocate',{method:'POST',body:JSON.stringify({mode:u.pathname.slice(5),name:shortName(v.name),hero:v.hero,code:v.code,bucket})});
   return noStoreCors(res,req,env)
  }
  const m=u.pathname.match(/^\/room\/([a-f0-9]{32})$/);
  if(!m||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return deny('not_found',404);
  if(!allowOrigin(req,env))return deny('origin',403);
  return roomStub(env,m[1]).fetch('https://internal/socket',{headers:req.headers})
 }
};
class Serial {
 tail=Promise.resolve();
 run(fn){const p=this.tail.then(fn,fn);this.tail=p.catch(()=>{});return p}
}
export class Directory extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;this.serial=new Serial();this.rates=new Map();this.global={at:0,count:0};this.ctx.blockConcurrencyWhile(async()=>{this.data=await ctx.storage.get('data')||{private:{},quick:[]};const saved=await ctx.storage.get('rates');if(saved){this.rates=new Map(saved.rows);this.global=saved.global}})}
 takeRate(bucket,mode,now){
  if(now-this.global.at>=60000)this.global={at:now,count:0};
  if(this.global.count>=300)return false;
  const key=bucket+'|'+(mode==='join'?'join':'allocate'),limit=mode==='join'?8:30;
  for(const [k,v] of this.rates)if(now-v.at>=60000)this.rates.delete(k);
  if(!this.rates.has(key)&&this.rates.size>=512)return false;
  let r=this.rates.get(key);if(!r){r={at:now,count:0};this.rates.set(key,r)}if(r.count>=limit)return false;r.count++;this.global.count++;return true;
 }
 fetch(req){return this.serial.run(async()=>{
  if(new URL(req.url).pathname!=='/allocate'||req.method!=='POST')return deny('not_found',404);
  const v=await body(req,640),now=Date.now();if(!v||!validProfile(v)||!['quick','create','join'].includes(v.mode)||!TOKEN.test(v.bucket||''))return deny('invalid');
  if(!this.takeRate(v.bucket,v.mode,now))return deny('rate_limit',429);await this.ctx.storage.put('rates',{rows:[...this.rates],global:this.global});
  for(const [code,r] of Object.entries(this.data.private))if(r.expires<=now)delete this.data.private[code];
  this.data.quick=this.data.quick.filter(r=>r.expires>now);
  let code=null,room;
  if(v.mode==='join'){
   if(!CODE.test(v.code||''))return deny('invalid_code');code=v.code;room=this.data.private[code];if(!room)return deny('not_available',404);
  }else if(v.mode==='create'){
   if(Object.keys(this.data.private).length>=200)return deny('busy',503);
   code=makeRoomCode(c=>Object.hasOwn(this.data.private,c));room={id:hex(16),expires:now+ROOM_TTL};this.data.private[code]=room;
  }
  const token=hex(32),tokenHash=await digest(token),memberId=hex(16);
  const reserve=async r=>{
   const out=await roomStub(this.env,r.id).fetch('https://internal/reserve',{method:'POST',body:JSON.stringify({mode:v.mode==='quick'?'quick':'private',code,roomId:r.id,expires:r.expires,id:memberId,tokenHash,name:shortName(v.name),hero:v.hero})});
   return {status:out.status,result:await out.json()};
  };
  let result;
  if(v.mode==='quick'){
   for(const candidate of this.data.quick.slice()){
    result=await reserve(candidate);
    if(result.status===200){room=candidate;break}
    if(result.result.code==='name_used')return deny('name_used',409);
    if(['full','started','expired'].includes(result.result.code))this.data.quick=this.data.quick.filter(r=>r.id!==candidate.id)
   }
   if(!room){
    if(this.data.quick.length>=64)return deny('busy',503);
    room={id:hex(16),expires:now+ROOM_TTL};this.data.quick.push(room);result=await reserve(room)
   }
  }else result=await reserve(room);
  await this.ctx.storage.put('data',this.data);
  if(result?.status!==200)return deny(result?.result?.code||'not_available',result?.status||503);
  return reply({ok:true,room:room.id,...(code?{code}:{}),token,expiresIn:RESERVE_TTL/1000})
 })}
}

export class MatchRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.ctx=ctx;this.env=env;this.serial=new Serial();this.game=null;this.timer=null;this.socketRate=new Map();this.last=new Map();this.lastHeard=new Map();this.streamSeq=new Map();this.eventFloor=new Map();this.tick=0;this.anchor=0;this.lastWall=0;this.lastFrameTick=0;this.result=null;this.readyIds=new Set();this.awaitReady=new Set();this.prepDeadline=0;
  ctx.blockConcurrencyWhile(async()=>{
   this.data=await ctx.storage.get('room')||null;
   if(['active','preparing'].includes(this.data?.phase)){
    // Active simulation is memory-only by design. Never silently restart a game after eviction/crash.
    this.data.phase='lost';await ctx.storage.put('room',this.data);await ctx.storage.setAlarm(Math.max(Date.now()+30000,this.data.expires+1));for(const ws of ctx.getWebSockets())try{ws.close(1011,'match_lost')}catch{}
   }
  })
 }
 peers(){return this.ctx.getWebSockets().filter(w=>w.readyState===1)}
 send(ws,m){try{ws.send(JSON.stringify(m));return true}catch{return false}}
 authPeers(){return this.peers().filter(w=>{const a=w.deserializeAttachment();return a?.id&&this.data?.members.some(m=>m.id===a.id&&m.generation===a.generation)})}
 publicWaiting(){
  const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  return {kind:'lobby',mode:this.data.mode,code:this.data.code,humans:connected.size,slots:10,min:2,startAt:this.data.startAt??null,players:this.data.members.filter(m=>connected.has(m.id)).map(m=>({name:m.name,hero:m.hero,host:m.id===this.data.host}))}
 }
 broadcastWaiting(){if(this.data?.phase!=='waiting')return;const msg=this.publicWaiting();for(const ws of this.authPeers())this.send(ws,{...msg,youHost:ws.deserializeAttachment().id===this.data.host})}
 async persist(){await this.ctx.storage.put('room',this.data)}
 async nextAlarm(){
  if(!this.data||this.data.phase!=='waiting'){await this.ctx.storage.deleteAlarm();return}
  const now=Date.now(),active=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  const deadlines=[this.data.expires,...this.data.members.filter(m=>!active.has(m.id)).map(m=>m.reserveUntil),...this.peers().map(w=>w.deserializeAttachment()).filter(a=>!a?.id).map(a=>a?.until||now)];
  if(this.data.startAt!==null)deadlines.push(this.data.startAt);
  await this.ctx.storage.setAlarm(Math.max(now+1,Math.min(...deadlines)))
 }
 async updateWaiting(now=Date.now()){
  if(!this.data||this.data.phase!=='waiting')return;
  for(const ws of this.peers()){const a=ws.deserializeAttachment();if(!a?.id&&a?.until<=now)try{ws.close(1008,'auth_timeout')}catch{}}
  const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
  this.data.members=this.data.members.filter(m=>connected.has(m.id)||m.reserveUntil>now);
  if(!this.data.members.some(m=>m.id===this.data.host))this.data.host=this.data.members[0]?.id??null;
  if(now>=this.data.expires){this.data.phase='expired';await this.persist();for(const w of this.peers())try{w.close(1000,'room_expired')}catch{};await this.ctx.storage.setAlarm(now+30000);return}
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
   if(!this.data)this.data={phase:'waiting',mode:v.mode,code:v.code??null,roomId:v.roomId,expires:v.expires,host:null,startAt:null,members:[]};
   if(this.data.phase!=='waiting')return deny(this.data.phase==='expired'?'expired':'started',409);
   if(this.data.expires<=now){await this.updateWaiting(now);return deny('expired',409)}
   if(v.mode!==this.data.mode||v.roomId!==this.data.roomId||v.mode==='private'&&v.code!==this.data.code)return deny('not_available',404);
   const connected=new Set(this.authPeers().map(w=>w.deserializeAttachment().id));
   this.data.members=this.data.members.filter(m=>connected.has(m.id)||m.reserveUntil>now);
   if(this.data.members.length>=10)return deny('full',409);
   if(this.data.members.some(m=>m.name.toLocaleLowerCase('vi')===shortName(v.name).toLocaleLowerCase('vi')))return deny('name_used',409);
   this.data.members.push({id:v.id,tokenHash:v.tokenHash,name:shortName(v.name),hero:v.hero,reserveUntil:now+RESERVE_TTL,generation:0});
   this.data.host??=v.id;await this.updateWaiting(now);return reply({ok:true});
  }
  if(path!=='/socket'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!this.data||!['waiting','preparing','active'].includes(this.data.phase))return deny('not_available',404);
  if(this.peers().length>=MAX_HUMANS+4||this.peers().filter(w=>!w.deserializeAttachment()?.id).length>=10)return deny('busy',429);
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);ws.serializeAttachment({until:now+AUTH_TTL});this.send(ws,{kind:'authRequired',preload:true});
  if(this.data.phase==='waiting')await this.nextAlarm();
  return new Response(null,{status:101,webSocket:client})
 })}
 async start(){
  const connected=this.authPeers();if(connected.length<2||this.data.phase!=='waiting')return false;
  const ids=new Set(connected.map(w=>w.deserializeAttachment().id));this.data.members=this.data.members.filter(m=>ids.has(m.id));
  const l=new Lobby({mode:'private',host:this.data.members[0].id,heroIds:HEROES});for(const m of this.data.members)l.join({id:m.id,name:m.name,hero:m.hero},Date.now());
  const roster=l.start(Date.now(),l.host);
  this.data.phase='preparing';this.data.startAt=null;await this.persist();
  this.game=makeMatch(crypto.getRandomValues(new Uint32Array(1))[0],{humans:roster.filter(m=>m.kind==='human'),names:roster.map(m=>m.name)});
  // Engine chooses actual bot hero bag; use engine's roster, not the temporary lobby bot class.
  const v=this.game.view(this.data.members[0].id);this.publicRoster=roster.map((m,i)=>({id:'f'+i,name:m.name,kind:m.kind,hero:v.scoreboard[i].hero}));
  this.tick=0;this.lastFrameTick=0;this.lastWall=0;this.readyIds.clear();this.awaitReady.clear();this.prepDeadline=Date.now()+PREP_TTL;
  for(const ws of this.authPeers()){const a=ws.deserializeAttachment();if(a.preload)this.sendPrepare(ws,false);else this.readyIds.add(a.id)}
  if(this.readyIds.size===this.data.members.length)await this.beginActive();else await this.ctx.storage.setAlarm(this.prepDeadline);
  return true
 }
 sendPrepare(ws,resume){const a=ws.deserializeAttachment(),v=this.game.view(a.id);if(!v)return;
  const map=this.game.mapFor(a.id);this.awaitReady.add(a.id);this.game.setConnected(a.id,false);this.send(ws,{kind:'prepare',self:v.self.id,roster:this.publicRoster,map,lastSeq:v.self.lastSeq,wall:this.lastWall/60,resume,deadline:resume?Date.now()+PREP_TTL:this.prepDeadline});
 }
 async beginActive(timeout=false){
  if(this.data?.phase!=='preparing')return;
  const peers=this.authPeers(),ready=peers.filter(w=>this.readyIds.has(w.deserializeAttachment().id));
  if(ready.length<2){if(!timeout)return;this.data.phase='expired';await this.persist();for(const ws of peers){this.send(ws,{kind:'prepareFailed',code:'not_enough_ready'});try{ws.close(1000,'prepare_failed')}catch{}}await this.ctx.storage.setAlarm(Date.now()+30000);return}
  if(!timeout&&ready.length!==this.data.members.length)return;
  this.data.phase='active';await this.persist();await this.ctx.storage.deleteAlarm();this.anchor=Date.now();
  for(const m of this.data.members)this.game.setConnected(m.id,ready.some(w=>w.deserializeAttachment().id===m.id));
  for(const ws of ready){this.awaitReady.delete(ws.deserializeAttachment().id);this.sendStart(ws,false)}
  this.timer=setInterval(()=>this.pump(),16)
 }
 async prepared(ws,id){
  this.awaitReady.delete(id);this.readyIds.add(id);
  if(this.data.phase==='preparing'){this.game.setConnected(id,true);await this.beginActive();return}
  if(this.data.phase==='active'){this.game.setConnected(id,true);this.sendStart(ws,true)}
 }
 sendStart(ws,resume){
  const id=ws.deserializeAttachment().id,v=this.game.view(id);
  if(!v)return;
  this.last.delete(id);this.streamSeq.delete(id);this.eventFloor.set(id,v.events.at(-1)?.seq||0);this.send(ws,{kind:resume?'resume':'start',self:v.self.id,roster:this.publicRoster,map:this.game.mapFor(id),lastSeq:v.self.lastSeq,wall:this.lastWall/60});this.sendState(ws,true)
 }
 sendState(ws,force=false){
  const id=ws.deserializeAttachment().id,v=this.game?.view(id);if(!v)return;
  if(typeof ws.bufferedAmount==='number'&&ws.bufferedAmount>262144){this.last.delete(id);return}
  const old=this.last.get(id),seq=(this.streamSeq.get(id)||0)+1;
  const view={...v,wall:this.lastWall/60};
  // On rejoin/keyframe skip old transient events: client receives current durable state and only new semantic cues.
  if(force){this.eventFloor.set(id,Math.max(this.eventFloor.get(id)||0,v.events.at(-1)?.seq||0));view.events=[]}else view.events=view.events.filter(e=>e.seq>(this.eventFloor.get(id)||0));
  const pkt=makeDelta(force?null:old?.state,view,seq,30); // periodic full frame every two seconds; start/resync remain immediate
  if(this.send(ws,pkt)){this.streamSeq.set(id,seq);this.last.set(id,{seq,state:view})}else this.last.delete(id)
 }
 pump(){
  if(!this.game||this.data?.phase!=='active')return;
  const now=Date.now();
  for(const ws of this.authPeers()){const id=ws.deserializeAttachment().id;if(now-(this.lastHeard.get(id)||now)>15000){try{ws.close(1001,'heartbeat_timeout')}catch{};this.game.setConnected(id,false);this.lastHeard.delete(id)}}
  for(const ws of this.peers()){const a=ws.deserializeAttachment();if(!a?.id&&a?.until<=now)try{ws.close(1008,'auth_timeout')}catch{}}
  const target=Math.min(MATCH_STEPS,Math.max(this.lastWall,Math.floor((now-this.anchor)*60/1000)));this.lastWall=target;
  let count=0;while(this.tick<target&&count++<8){this.game.step(1/60);this.tick++}
  if(this.tick-this.lastFrameTick>=4||this.tick===MATCH_STEPS){this.lastFrameTick=this.tick;for(const ws of this.authPeers())if(!this.awaitReady.has(ws.deserializeAttachment().id))this.sendState(ws)}
  if(this.tick===MATCH_STEPS){if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.data.phase='ended';this.serial.run(async()=>{await this.persist();for(const ws of this.authPeers())this.send(ws,{kind:'ended'});await this.ctx.storage.setAlarm(Date.now()+30000)})}
 }
 takeSocketRate(id,now,resync=false){
  let r=this.socketRate.get(id);if(!r){r={tokens:30,at:now,lastResync:-Infinity};this.socketRate.set(id,r)}
  r.tokens=Math.min(30,r.tokens+(now-r.at)*.02);r.at=now;
  if(r.tokens<1||resync&&now-r.lastResync<1000)return false;r.tokens--;if(resync)r.lastResync=now;return true
 }
 webSocketMessage(ws,raw){return this.serial.run(async()=>{
  const a=ws.deserializeAttachment(),now=Date.now();if(typeof raw!=='string'||raw.length>512){try{ws.close(1008,'bad_payload')}catch{};return}
  let m;try{m=JSON.parse(raw)}catch{this.send(ws,{kind:'ack',received:false,status:'rejected',seq:null});return}
  if(!a?.id){
   if(a?.until<=now||!exactKeys(m,['kind','token','preload'])||m.kind!=='auth'||!TOKEN.test(m.token||'')||('preload'in m&&m.preload!==true)){try{ws.close(1008,'auth_failed')}catch{};return}
   const hash=await digest(m.token),entry=this.data?.members.find(v=>v.tokenHash===hash);
   if(!entry||!['waiting','preparing','active'].includes(this.data.phase)||this.data.phase==='waiting'&&entry.reserveUntil<=now&&!this.authPeers().some(p=>p.deserializeAttachment().id===entry.id)){try{ws.close(1008,'auth_failed')}catch{};return}
   entry.generation++;ws.serializeAttachment({id:entry.id,generation:entry.generation,preload:m.preload===true});
   for(const old of this.peers())if(old!==ws&&old.deserializeAttachment()?.id===entry.id)try{old.close(1008,'replaced')}catch{}
   this.socketRate.delete(entry.id);this.last.delete(entry.id);this.lastHeard.set(entry.id,now);
   if(this.data.phase==='active'||this.data.phase==='preparing'){
    this.game.clearInput(entry.id);this.game.setConnected(entry.id,true);
    if(m.preload===true){this.readyIds.delete(entry.id);this.sendPrepare(ws,this.data.phase==='active')}
    else if(this.data.phase==='active'){this.awaitReady.delete(entry.id);this.sendStart(ws,true)}
    else {this.readyIds.add(entry.id);await this.beginActive()}
    await this.persist()
   }else await this.updateWaiting(now);
   return
  }
  const member=this.data?.members.find(v=>v.id===a.id&&v.generation===a.generation);
  if(!member){try{ws.close(1008,'stale_socket')}catch{};return}
  this.lastHeard.set(member.id,now);if(!this.takeSocketRate(member.id,now,m?.kind==='resync')){this.send(ws,{kind:'ack',received:false,status:'rate_limited',seq:null});return}
  if(m?.kind==='ping'&&exactKeys(m,['kind','at'])&&Number.isFinite(m.at)){this.send(ws,{kind:'pong',at:m.at});return}
  if(this.data.phase==='waiting'){
   if(m?.kind==='start'&&exactKeys(m,['kind'])&&this.data.mode==='private'&&this.data.host===member.id&&this.authPeers().length>=2){await this.start();return}
   this.send(ws,{kind:'ack',received:false,status:'waiting',seq:null});return
  }
  if(['preparing','active'].includes(this.data.phase)&&this.awaitReady.has(member.id)){
   if(m?.kind==='ready'&&exactKeys(m,['kind','build'])&&m.build==='4b408fb-0cc826e-online-v2'){await this.prepared(ws,member.id);return}
   this.send(ws,{kind:'ack',received:false,status:'loading',seq:null});return
  }
  if(this.data.phase==='preparing'){this.send(ws,{kind:'ack',received:false,status:'loading',seq:null});return}
  if(this.data.phase==='active'){
   if(m?.kind==='ping'&&exactKeys(m,['kind','at'])&&Number.isFinite(m.at)){this.send(ws,{kind:'pong',at:m.at});return}
   if(m?.kind==='resync'&&exactKeys(m,['kind'])){this.sendState(ws,true);return}
   this.send(ws,{kind:'ack',...this.game.submit(member.id,m)});return
  }
  this.send(ws,{kind:'ack',received:false,status:'ended',seq:null})
 })}
 webSocketClose(ws,code,reason){return this.serial.run(async()=>{
  const a=ws.deserializeAttachment(),entry=this.data?.members.find(v=>v.id===a?.id&&v.generation===a?.generation);try{ws.close([1005,1006,1015].includes(code)?1000:code,reason)}catch{}
  if(!entry)return;this.last.delete(entry.id);this.streamSeq.delete(entry.id);this.eventFloor.delete(entry.id);this.lastHeard.delete(entry.id);this.socketRate.delete(entry.id);
  if(['active','preparing'].includes(this.data.phase)){this.game?.setConnected(entry.id,false);this.readyIds.delete(entry.id);this.awaitReady.delete(entry.id)}
  if(this.data.phase==='waiting'){entry.reserveUntil=Date.now()+RESERVE_TTL;await this.updateWaiting()}
 })}
 webSocketError(ws){try{ws.close(1011,'socket_error')}catch{};return this.webSocketClose(ws,1011,'socket_error')}
 alarm(){return this.serial.run(async()=>{
  if(this.data?.phase==='waiting'){await this.updateWaiting();return}
  if(this.data?.phase==='preparing'){await this.beginActive(true);return}
  if(['ended','lost','expired'].includes(this.data?.phase)){for(const ws of this.peers())try{ws.close(1000,'closed')}catch{};this.game=null;this.publicRoster=null;this.last.clear();this.lastHeard.clear();this.streamSeq.clear();this.eventFloor.clear();this.result=null;if(Date.now()<this.data.expires){this.data.members=[];await this.persist();await this.ctx.storage.setAlarm(this.data.expires+1)}else{await this.ctx.storage.deleteAll();this.data=null}}
 })}
}
