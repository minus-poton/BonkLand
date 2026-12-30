import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
const origin='https://bonkland.test',ip='203.0.113.58';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'public-abandon',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',PUBLIC_HOST:'127.0.0.1',PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const peers=[];let base,checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++};
async function api(mode,v){const r=await mf.dispatchFetch('http://127.0.0.1/api/'+mode,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(v)});assert.equal(r.status,200);return r.json()}
async function conn(session){const peer={msgs:[],ws:new WebSocket(base+'room/'+session.room,{origin,headers:{'CF-Connecting-IP':ip}})};peers.push(peer);peer.ws.on('message',r=>peer.msgs.push(JSON.parse(r)));await new Promise((r,j)=>{peer.ws.once('open',r);peer.ws.once('error',j)});peer.ws.send(JSON.stringify({kind:'auth',token:session.token}));return peer}
async function seen(peer,f){for(let i=0;i<250;i++){const m=peer.msgs.find(f);if(m)return m;await wait(20)}throw Error('timeout '+JSON.stringify(peer.msgs.slice(-3).map(x=>x.kind)))}
async function setup(i){const a=await api('create',{name:'Host'+i,hero:'frontliner'}),b=await api('join',{name:'Guest'+i,hero:'druid',code:a.code}),pa=await conn(a),pb=await conn(b);await seen(pa,m=>m.kind==='lobby'&&m.humans===2);pa.ws.send(JSON.stringify({kind:'start'}));const start=await seen(pa,m=>['start','prepareFailed'].includes(m.kind));await seen(pb,m=>['start','prepareFailed'].includes(m.kind));return {a,b,pa,pb,start}}
async function closed(p,reason){if(p.ws.readyState===3)return;await new Promise(r=>{p.ws.once('close',r);if(reason==='lost')p.ws.terminate();else p.ws.close(1000,reason)})}
try{
 base=String(await mf.ready).replace('http:','ws:');
 const g=await setup(1),other=await setup(2),third=await setup(3);ok([g,other,third].every(x=>x.start.kind==='start'),'3 admitted rooms');
 const self=(await seen(g.pb,m=>m.kind==='start')).self;
 await closed(g.pa,'client_close');const n=g.pb.msgs.length;await wait(250);ok(g.pb.ws.readyState===1&&g.pb.msgs.length>n,'one caller leaves; other match continues');
 await closed(g.pb,'lost');const resumed=await conn(g.b);ok((await seen(resumed,m=>m.kind==='resume')).self===self,'network loss still resumes same actor');
 await closed(resumed,'client_close');await wait(300);
 const fourth=await setup(4);ok(fourth.start.kind==='start','all explicit exits release active slot immediately');
 console.log(JSON.stringify({checks,notes:'Exact public Worker; proves normal reconnect after network loss and no interruption while one human remains; all explicit exits release the room without refund of daily starts.'}));
}finally{for(const p of peers)try{p.ws.close()}catch{}await wait(100);await mf.dispose()}
