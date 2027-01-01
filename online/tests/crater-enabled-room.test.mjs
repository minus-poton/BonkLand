import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
import {applyDelta} from '../shared/view-delta.mjs';
import {readMapIdentity,readyPacket} from '../shared/map-contract.mjs';
const origin='https://bonkland.test',wait=ms=>new Promise(r=>setTimeout(r,ms));
let checks=0;
const ck=(v,m)=>{assert(v,m);checks++};
async function actual(n){
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'crater-enabled',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',QA_MAP_CONTRACT:'1',QA_CRATER_ENGINE:'1',QA_FORCE_CRATER:'1'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
 const peers=[],base=String(await mf.ready).replace('http:','ws:');
 let ip=0;async function api(k,b){const r=await mf.dispatchFetch('http://local/api/'+k,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(++ip)},body:JSON.stringify(b)});assert.equal(r.status,200);return r.json()}
 async function conn(s,legacy=false){const q={data:[],state:null,bytes:0,errors:[],closed:false};q.ws=new WebSocket(base+'room/'+s.room,{origin});peers.push(q);q.ws.on('close',()=>q.closed=true);q.ws.on('message',buf=>{q.bytes+=buf.length;try{const m=JSON.parse(buf);q.data.push(m);if(m.kind==='authRequired')q.ws.send(JSON.stringify({kind:'auth',token:s.token,preload:true,...(legacy?{}:{mapContract:1})}));if(m.kind==='keyframe'||m.kind==='delta')q.state=applyDelta(q.state,m)}catch(e){q.errors.push(String(e))}});await new Promise((r,j)=>{q.ws.once('open',r);q.ws.once('error',j)});return q}
 async function seen(q,f){for(let i=0;i<500;i++){const m=q.data.find(f);if(m)return m;await wait(20)}throw Error('timeout '+q.data.slice(-2).map(m=>m.kind)+' '+q.errors)}
 const send=(q,m)=>q.ws.send(JSON.stringify(m));
 try{
  const first=await api('create',{name:'Owner',hero:'frontliner'}),sessions=[first],clients=[await conn(first)];
  for(let i=1;i<n;i++){const s=await api('join',{name:'P'+i,hero:'jackpot',code:first.code});sessions.push(s);clients.push(await conn(s))}
  await seen(clients[0],m=>m.kind==='lobby'&&m.humans===n);send(clients[0],{kind:'start'});
  const preps=await Promise.all(clients.map(q=>seen(q,m=>m.kind==='prepare')));
  ck(preps.every(p=>p.map.mapId==='crater'&&p.map.mapEpoch===preps[0].map.mapEpoch&&p.roster.length===10),'actual Crater map descriptor and roster');
  ck(new Set(preps.map(p=>p.self)).size===n,'unique recipient IDs');
  clients.forEach((q,i)=>send(q,readyPacket(readMapIdentity(preps[i].map,{supportsCrater:true}))));
  const starts=await Promise.all(clients.map(q=>seen(q,m=>m.kind==='start')));
  ck(starts.every((m,i)=>m.map.mapEpoch===preps[i].map.mapEpoch&&m.self===preps[i].self),'epoch barrier');
  await Promise.all(clients.map(q=>seen(q,m=>m.kind==='keyframe')));
  ck(clients.every((q,i)=>q.state.state.self.id===preps[i].self&&q.state.state.mapEpoch===preps[i].map.mapEpoch&&Array.isArray(q.state.state.craterActors)&&Array.isArray(q.state.state.craterMeteors)&&!q.state.state.neutral.length),'recipient Crater DTO, no duplicate legacy neutral');
  await wait(1000);
  ck(clients.every(q=>q.state.state.time>0&&q.state.state.craterActors.every(a=>!('target'in a)&&!('victim'in a)&&!('land'in a))),'actual engine advances in Workerd and no raw identity');
  if(n===2){
   const old=await conn(sessions[0],true);for(let i=0;i<100&&!old.closed;i++)await wait(20);ck(old.closed&&!clients[0].closed,'legacy cannot replace Crater controller');
   clients[0].ws.close();await wait(150);const fresh=await conn(sessions[0]);const prep=await seen(fresh,m=>m.kind==='prepare');ck(prep.resume&&prep.map.mapEpoch===preps[0].map.mapEpoch,'resume same map');
   send(fresh,readyPacket(readMapIdentity(prep.map,{supportsCrater:true})));const resumed=await seen(fresh,m=>m.kind==='resume');ck(resumed.self===preps[0].self,'resume preserves controller');
  }
  ck(peers.every(q=>!q.errors.length),'no decoder error');
  console.log(JSON.stringify({humans:n,checks,seconds:clients[1].state.state.time,rxBytesIncludingLobby:clients.reduce((x,q)=>x+q.bytes,0),actualWorkerd:true,notSixMinuteSoak:true}));
 }finally{for(const p of peers)try{p.ws.close()}catch{}await wait(100);await mf.dispose()}
}
for(const n of [2,5,10])await actual(n)
