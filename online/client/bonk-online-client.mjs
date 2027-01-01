/* BONKLAND transport client. No drawing, no game rules, no DOM mutation.
   Renderer/owner UI supplies pointer-world intent and actual alpha-hit target. */
import {applyDelta} from '../shared/view-delta.mjs?v=516bf839c54a';
import {readMapIdentity,readyPacket,sameMapIdentity} from '../shared/map-contract.mjs?v=473933cf063a';

const ROOM=/^[a-f0-9]{32}$/,TOKEN=/^[a-f0-9]{64}$/;
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const chatEncoder=new TextEncoder();
function chatText(value){
 if(typeof value!=='string'||/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(value))return null;
 const text=value.trim().normalize('NFC');
 return text&&Array.from(text).length<=100&&chatEncoder.encode(text).byteLength<=256?text:null;
}

const capacityReasons=new Set(['server_network_daily','server_room_requests_daily','network_room_requests_daily','server_create_daily','network_create_daily','waiting_full','server_socket_daily','network_socket_daily','room_socket_rate','server_match_daily','active_full']);
const errorCode=(m,fallback)=>m?.code==='public_capacity'&&capacityReasons.has(m.reason)?m.reason:m?.code||fallback;
export class BonkOnlineClient {
 constructor({baseUrl,supportsCrater=false,build='4b408fb-0cc826e-online-v2',storage=globalThis.sessionStorage,callbacks={}}){
  this.base=new URL(baseUrl);if(!['https:','http:'].includes(this.base.protocol))throw Error('bad endpoint');
  this.build=build;this.supportsCrater=supportsCrater===true;this.preparedMap=null;this.prepareToken=0;this.prepareChain=Promise.resolve();this.storage=storage;this.callbacks=callbacks;this.storageKey='bonk-online-session-v2:'+this.base.origin;
  this.phase='idle';this.session=null;this.socket=null;this.generation=0;this.seq=0;this.pointerRev=0;this.intent=null;this.decoder=null;this.retry=0;this.lastPong=0;this.closed=false;this.lastInputAt=0;this.lastInputKey=null;this.resetNetworkStats();
 }
 emit(name,...values){try{this.callbacks[name]?.(...values)}catch(error){console.error('BonkLand callback',name,error)}}
 resetNetworkStats(){this.lastResyncAt=-Infinity;this.resyncCount=0;this.latencySamples=[];this.snapshotGaps=[];this.lastSnapshotAt=null;this.sendQueuePeak=0;this.pendingPings=[]}
 networkStats(now=performance.now()){
  const pct=(a,q)=>a.length?a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*q)-1]:null;
  return {rttP95:pct(this.latencySamples,.95),rttMax:pct(this.latencySamples,1),samples:this.latencySamples.length,gapP95:pct(this.snapshotGaps,.95),gapMax:pct(this.snapshotGaps,1),snapshotAge:this.lastSnapshotAt===null?null:Math.max(0,now-this.lastSnapshotAt),sendQueuePeak:this.sendQueuePeak,resyncs:this.resyncCount}
 }
 status(state){if(this.phase!==state){this.phase=state;this.emit('onStatus',state)}}
 remember(){try{if(this.session)this.storage?.setItem(this.storageKey,JSON.stringify(this.session));else this.storage?.removeItem(this.storageKey)}catch{}}
 load(){try{const s=JSON.parse(this.storage?.getItem(this.storageKey)||'null');return s&&ROOM.test(s.room)&&TOKEN.test(s.token)?s:null}catch{return null}}
 async allocate(kind,{name,hero,code,qaCode,mapPreference}){
  this.close({forget:true});this.closed=false;this.status('allocating');
  const packet={name,hero,...(kind==='join'?{code:String(code||'').trim().toUpperCase()}:this.supportsCrater&&['random','classic','crater'].includes(mapPreference)?{mapPreference}:{}),...(typeof qaCode==='string'&&qaCode?{qaCode}: {})};
  try{
   const res=await fetch(new URL('/api/'+kind,this.base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(packet),cache:'no-store'});
   const out=await res.json();if(!res.ok||!out.ok||!ROOM.test(out.room)||!TOKEN.test(out.token)){const error=Error(errorCode(out,'allocation_failed'));if(out.code==='rate_limit'&&Number.isInteger(out.retryAfter)&&out.retryAfter>=1&&out.retryAfter<=60&&['all','join','allocate','invalid'].includes(out.scope)){error.retryAfter=out.retryAfter;error.rateScope=out.scope;error.attemptCode=packet.code||''}throw error}
   this.session={room:out.room,token:out.token,...(out.code?{code:out.code}:{})};this.remember();this.connect();return {room:out.room,code:out.code??null};
  }catch(err){this.status('idle');this.emit('onError',String(err.message||err),err);throw err}
 }
 quick(profile){return this.allocate('quick',profile)}
 create(profile){return this.allocate('create',profile)}
 join(profile){return this.allocate('join',profile)}
 resume(){const s=this.session||this.load();if(!s)return false;this.session=s;this.closed=false;this.connect();return true}
 connect(){
  if(!this.session||this.closed)return;
  this.stopTimers();const old=this.socket;if(old)try{old.close(1000,'reconnect')}catch{};
  const gen=++this.generation, url=new URL('/room/'+this.session.room,this.base);url.protocol=url.protocol==='https:'?'wss:':'ws:';
  const ws=this.socket=new WebSocket(url);this.decoder=null;this.intent=null;this.lastInputKey=null;this.preparedMap=null;this.prepareToken++;this.lastPong=Date.now();this.resetNetworkStats();this.status(this.retry?'reconnecting':'connecting');
  ws.onopen=()=>{if(gen!==this.generation)return;this.status('authenticating');this.heartbeatTimer=setInterval(()=>{if(gen!==this.generation)return;if(Date.now()-this.lastPong>11000){try{ws.close(4000,'heartbeat')}catch{};this.retryConnect(gen);return}const at=performance.now();if(this.send({kind:'ping',at})){this.pendingPings.push(at);if(this.pendingPings.length>4)this.pendingPings.shift()}},3000)};
  ws.onmessage=({data})=>{if(gen!==this.generation)return;let m;try{m=JSON.parse(data)}catch{return}this.lastPong=Date.now();
   if(m.kind==='authRequired'){this.send({kind:'auth',token:this.session.token,...(m.preload===true&&typeof this.callbacks.onPrepare==='function'?{preload:true}:{}),...(m.compactRadar===true?{compactRadar:true}:{}),...(m.mapContract===1&&this.supportsCrater?{mapContract:1}:{})});return}
   if(m.kind==='lobby'){this.retry=0;this.status('waiting');this.emit('onLobby',m);return}
   if(m.kind==='prepare'){
    const identity=readMapIdentity(m.map,{build:this.build,supportsCrater:this.supportsCrater});
    if(!identity){this.emit('onError','build_mismatch');this.close({forget:false});return}
    const token=++this.prepareToken;this.preparedMap={identity,self:m.self,complete:false};
    this.status('preparing');this.prepareChain=this.prepareChain.catch(()=>{}).then(()=>{if(gen!==this.generation||token!==this.prepareToken)return;return this.callbacks.onPrepare?.(m)}).then(()=>{if(gen===this.generation&&token===this.prepareToken&&this.phase==='preparing'){this.preparedMap.complete=true;this.send(readyPacket(identity))}}).catch(error=>{if(gen===this.generation&&token===this.prepareToken)this.emit('onError',String(error?.message||'asset_load_failed'))});return
   }
   if(m.kind==='prepareFailed'){this.emit('onError',errorCode(m,'prepare_failed'));this.close({forget:true});return}
   if(m.kind==='start'||m.kind==='resume'){
    const identity=readMapIdentity(m.map,{build:this.build,supportsCrater:this.supportsCrater}),prepared=this.preparedMap;
    if(!identity||prepared&&(!prepared.complete||prepared.self!==m.self||!sameMapIdentity(prepared.identity,identity))||!identity.legacy&&!prepared){this.emit('onError','build_mismatch');this.close({forget:false});return}
    this.preparedMap=null;this.prepareToken++;this.retry=0;this.decoder=null;this.seq=Number(m.lastSeq)||0;this.pointerRev=0;this.intent=null;this.lastInputKey=null;this.status('playing');this.emit('onStart',m);return
   }
   if(m.kind==='ack'){this.emit('onAck',m);return}
   if(m.kind==='peerStatus'){this.emit('onPeerStatus',m);return}
   if(m.kind==='chat'){if(this.phase==='playing')this.emit('onChat',m);return}
   if(m.kind==='chatRejected'){if(this.phase==='playing')this.emit('onChatRejected',m.code);return}
   if(m.kind==='pong'){
    const sent=this.pendingPings.indexOf(m.at);if(sent<0||!Number.isFinite(m.at))return;this.pendingPings.splice(sent,1);
    const now=performance.now(),ms=Math.max(0,now-m.at);this.latencySamples.push(ms);if(this.latencySamples.length>20)this.latencySamples.shift();
    this.emit('onPing',ms,this.networkStats(now));return
   }
   if(m.kind==='keyframe'||m.kind==='delta'){
    if(this.decoder&&m.seq<=this.decoder.seq)return;
    try{this.decoder=applyDelta(this.decoder,m)}catch{this.resync();return}
    const arrival=performance.now();if(this.lastSnapshotAt!==null){this.snapshotGaps.push(Math.max(0,arrival-this.lastSnapshotAt));if(this.snapshotGaps.length>90)this.snapshotGaps.shift()}this.lastSnapshotAt=arrival;
    const v=this.decoder.state;if(v.self&&Number.isSafeInteger(v.self.pointerRev))this.pointerRev=Math.max(this.pointerRev,v.self.pointerRev);
    if(v.self&&Number.isSafeInteger(v.self.lastSeq))this.seq=Math.max(this.seq,v.self.lastSeq);
    const events=(v.events||[]).filter(e=>e.seq>(this.lastEventSeq||0));if(events.length)this.lastEventSeq=events.at(-1).seq;
    this.emit('onState',v,events,m.kind);
    if(v.phase==='ended'){this.status('ended');this.emit('onEnd',v.result);this.session=null;this.remember();this.stopTimers()}
    return
   }
   if(m.kind==='ended'){this.status('ended');this.session=null;this.remember();this.stopTimers()}
  };
  ws.onerror=()=>{if(gen===this.generation)this.emit('onError','socket_error')};
  ws.onclose=e=>{if(gen!==this.generation)return;if(this.closed||this.phase==='ended'){this.stopTimers();return}if(e.code===1008&&['auth_failed','replaced','stale_socket'].includes(e.reason)){this.stopTimers();this.status('closed');this.session=null;this.remember();this.emit('onError',e.reason);return}this.retryConnect(gen)}
 }
 retryConnect(gen){
  if(gen!==this.generation||this.closed||!this.session||this.reconnectTimer)return;
  this.stopTimers();
  if(this.retry>=8){this.status('offline');this.emit('onError','reconnect_exhausted');return}
  this.status('reconnecting');const delay=Math.min(5000,300*2**this.retry++);
  this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null;if(gen===this.generation)this.connect()},delay)
 }
 stopTimers(){clearInterval(this.heartbeatTimer);clearTimeout(this.reconnectTimer);clearTimeout(this.inputTimer);this.heartbeatTimer=this.reconnectTimer=this.inputTimer=null}
 send(m){if(this.socket?.readyState!==WebSocket.OPEN)return false;try{const queued=this.socket.bufferedAmount;if(Number.isFinite(queued))this.sendQueuePeak=Math.max(this.sendQueuePeak,queued);this.socket.send(JSON.stringify(m));return true}catch{return false}}
 nextSeq(){return ++this.seq}
 aimIntent(intent,{newPointer=false}={}){
  if(!validPoint(intent?.point))throw Error('invalid pointer');
  if(newPointer||!this.intent)this.pointerRev++;
  this.intent={x:intent.x??this.intent?.x??0,y:intent.y??this.intent?.y??0,attack:intent.attack??this.intent?.attack??false,point:{x:intent.point.x,y:intent.point.y},...(typeof intent.target==='string'?{target:intent.target}:{})};
  return this.intent
 }
 // Call on movement/attack changes and real pointer events. Camera-only world updates use newPointer:false.
 input(intent,{newPointer=false,immediate=false}={}){
  if(this.phase!=='playing'||!this.decoder)return false;
  if(![-1,0,1].includes(intent.x)||![-1,0,1].includes(intent.y)||typeof intent.attack!=='boolean')throw Error('bad input');
  const old=this.intent,changed=!old||old.x!==intent.x||old.y!==intent.y||old.attack!==intent.attack;
  this.aimIntent(intent,{newPointer});
  const sendInput=()=>{this.inputTimer=null;if(!this.intent||this.phase!=='playing')return false;const key=JSON.stringify([this.pointerRev,this.intent]);if(key===this.lastInputKey)return true;this.lastInputAt=performance.now();const ok=this.send({kind:'input',seq:this.nextSeq(),pointerRev:this.pointerRev,...this.intent});if(ok)this.lastInputKey=key;return ok};
  if(immediate||changed||performance.now()-this.lastInputAt>=100){clearTimeout(this.inputTimer);return sendInput()}
  if(!this.inputTimer)this.inputTimer=setTimeout(sendInput,Math.max(0,100-(performance.now()-this.lastInputAt)));
  return true
 }
 command(type,{point,target}={}){
  if(this.phase!=='playing'||!this.decoder||!['basic','dash','Q','E','item'].includes(type))return false;
  const p=point||this.intent?.point;if(!validPoint(p))return false;
  this.pointerRev++;
  return this.send({kind:'command',seq:this.nextSeq(),pointerRev:this.pointerRev,type,point:p,...(typeof target==='string'?{target}:{})})
 }
 escape(){const own=this.decoder?.state?.self;if(!this.supportsCrater||this.phase!=='playing'||!own||own.capture?.kind!=='rex')return false;return this.send({kind:'escape',seq:this.nextSeq()})}
 pick(index){
  const own=this.decoder?.state?.self;if(this.phase!=='playing'||!own?.offerId||!Number.isInteger(index)||index<0||index>=own.offer.length)return false;
  return this.send({kind:'command',seq:this.nextSeq(),pointerRev:this.pointerRev,type:'pick',point:this.intent?.point||{x:own.x,y:own.y},index,offerSlot:own.offerSlot,offerId:own.offerId})
 }
 chat(value){const text=chatText(value);return this.phase==='playing'&&!!this.decoder&&!!text&&this.send({kind:'chat',text})}
 start(){return this.phase==='waiting'&&this.send({kind:'start'})}
 resync(){const now=performance.now();if(this.phase!=='playing'||now-this.lastResyncAt<1100)return false;if(!this.send({kind:'resync'}))return false;this.lastResyncAt=now;this.resyncCount++;return true}
 neutralize(){if(this.intent&&this.phase==='playing')this.input({...this.intent,x:0,y:0,attack:false},{immediate:true})}
 close({forget=false}={}){
  this.closed=true;this.generation++;this.stopTimers();if(this.socket)try{this.socket.close(1000,'client_close')}catch{};this.socket=null;this.decoder=null;this.intent=null;this.lastInputKey=null;this.lastEventSeq=0;this.retry=0;this.seq=0;this.pointerRev=0;this.resetNetworkStats();
  if(forget){this.session=null;this.remember()}
  this.status('idle')
 }
}
