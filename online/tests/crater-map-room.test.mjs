import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
import {applyDelta} from '../shared/view-delta.mjs';
import {readMapIdentity,readyPacket} from '../shared/map-contract.mjs';

const origin='https://bonkland.test',build='4b408fb-0cc826e-online-v2';
let checks=0;
const check=(v,label)=>{assert(v,label);checks++};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function test(enabled){
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'map-room',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',...(enabled?{QA_MAP_CONTRACT:'1'}:{})},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
 const base=String(await mf.ready).replace('http:','ws:'),peers=[];
 async function api(kind,p){const r=await mf.dispatchFetch('http://local/api/'+kind,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(p)});check(r.status===200,kind);return r.json()}
 async function connect(s,modern,malformed=false){
  const q={messages:[],decoder:null,errors:[],closed:false};
  const ws=q.ws=new WebSocket(base+'room/'+s.room,{origin});peers.push(q);
  ws.on('close',()=>q.closed=true);
  ws.on('message',b=>{try{const m=JSON.parse(b);q.messages.push(m);if(m.kind==='authRequired'){check(m.mapContract===(enabled?1:undefined),'opt-in advertisement');ws.send(JSON.stringify({kind:'auth',token:s.token,preload:true,...(modern?{mapContract:malformed?2:1}:{})}))}if(m.kind==='keyframe'||m.kind==='delta')q.decoder=applyDelta(q.decoder,m)}catch(e){q.errors.push(String(e))}});
  await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});return q;
 }
 async function seen(q,f,from=0){for(let i=0;i<500;i++){const m=q.messages.slice(from).find(f);if(m)return m;await wait(20)}throw Error('timeout '+JSON.stringify(q.messages.slice(-3))+' '+q.errors)}
 const send=(q,m)=>q.ws.send(JSON.stringify(m));
 async function reject(q,m){const from=q.messages.length;send(q,m);const a=await seen(q,m=>m.kind==='ack',from);check(a.received===false&&a.status==='loading','reject stale/malformed readiness');}
 try{
  const s=await api('create',{name:'Modern',hero:'frontliner'}),t=await api('join',{name:'Legacy',hero:'jackpot',code:s.code});
  const wrong=await connect(s,true,true);for(let i=0;i<100&&!wrong.closed;i++)await wait(20);check(wrong.closed,'invalid capability auth rejected');
  const a=await connect(s,enabled),b=await connect(t,false);
  await seen(a,m=>m.kind==='lobby'&&m.humans===2);send(a,{kind:'start'});
  const [pa,pb]=await Promise.all([seen(a,m=>m.kind==='prepare'),seen(b,m=>m.kind==='prepare')]);
  const ai=readMapIdentity(pa.map,{supportsCrater:enabled}),bi=readMapIdentity(pb.map);
  check(ai?.mapId==='classic'&&ai.legacy===!enabled,'classic when crater runtime disabled');check(bi?.legacy,'legacy descriptor unchanged');
  check(pa.self!==pb.self&&pa.wall===0&&pb.wall===0,'preparation and roles');
  if(enabled){
   check(pa.map.terrain.length===4988,'actual terrain');
   await reject(a,{kind:'ready',build});
   await reject(a,{...readyPacket(ai),mapEpoch:'b'.repeat(32)});
   await reject(a,{...readyPacket(ai),mapId:'crater'});
   await reject(a,{...readyPacket(ai),target:'f1'});
  }
  send(a,readyPacket(ai));await wait(120);
  check(!a.messages.some(m=>m.kind==='start'||m.kind==='keyframe')&&!b.messages.some(m=>m.kind==='start'||m.kind==='keyframe'),'no match time before both ready');
  send(b,readyPacket(bi));const [sa,sb]=await Promise.all([seen(a,m=>m.kind==='start'),seen(b,m=>m.kind==='start')]);
  check(sa.map.mapEpoch===pa.map.mapEpoch&&sb.map.mapContract===undefined,'match map identity and legacy compatibility');
  await seen(a,m=>m.kind==='keyframe');await seen(b,m=>m.kind==='keyframe');
  check(a.decoder.state.self.id===pa.self&&b.decoder.state.self.id===pb.self,'actual authenticated private state');
  send(a,{kind:'escape',seq:1});const rej=await seen(a,m=>m.kind==='ack'&&m.status!=='loading');check(!rej.received,'Classic escape denied');
  a.ws.close();await wait(220);const again=await connect(s,enabled);
  const resumePrep=await seen(again,m=>m.kind==='prepare');check(resumePrep.resume===true&&resumePrep.map.mapEpoch===pa.map.mapEpoch,'resume preserves epoch');
  if(enabled)await reject(again,{...readyPacket(ai),mapEpoch:'c'.repeat(32)});
  send(again,readyPacket(readMapIdentity(resumePrep.map,{supportsCrater:enabled})));
  const resume=await seen(again,m=>m.kind==='resume');check(resume.self===pa.self&&resume.map.mapEpoch===pa.map.mapEpoch,'valid resume barrier');
  check(peers.every(p=>!p.errors.length),'no decode error');
 }finally{for(const p of peers)try{p.ws.close()}catch{}await wait(120);await mf.dispose()}
}
await test(true);await test(false);
console.log(JSON.stringify({checks,qaOptIn:true,legacy:true,actualWorkerd:true,craterEnabled:false,productionChanged:false}));
