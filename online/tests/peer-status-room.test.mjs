import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
const origin='https://bonkland.test',ip='203.0.113.24';
const bundle=path.resolve('online/.qa-build/peer-status/room.js');
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'peer-status-test',modules:true,scriptPath:bundle,compatibilityDate:'2026-12-29',bindings:{PUBLIC_HOST:'127.0.0.1',ALLOWED_ORIGIN:origin,PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',RATE_PEPPER:'local-test'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),peers=[];let base,checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++},send=(p,m)=>p.ws.send(JSON.stringify(m)),ready={kind:'ready',build:'4b408fb-0cc826e-online-v2'};
async function api(kind,p){const r=await mf.dispatchFetch('http://127.0.0.1/api/'+kind,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(p)});ok(r.status===200,'allocation');return r.json()}
async function connect(s){const p={messages:[]};p.ws=new WebSocket(base+'room/'+s.room,{origin,headers:{'CF-Connecting-IP':ip}});peers.push(p);p.ws.on('message',b=>{const m=JSON.parse(b);p.messages.push(m);if(m.kind==='authRequired')send(p,{kind:'auth',token:s.token,preload:true})});await new Promise((r,j)=>{p.ws.once('open',r);p.ws.once('error',j)});return p}
async function seen(p,f,start=0){for(let i=0;i<350;i++){const m=p.messages.slice(start).find(f);if(m)return m;await wait(20)}throw Error('timeout '+JSON.stringify(p.messages.slice(-4).map(m=>m.kind)))}
const notices=p=>p.messages.filter(m=>m.kind==='peerStatus');
try{
 base=String(await mf.ready).replace('http:','ws:');
 const name='<b id=x>Khách</b>',a0=await api('create',{name:'Chủ',hero:'frontliner'}),b0=await api('join',{name,hero:'jackpot',code:a0.code});const a=await connect(a0);let b=await connect(b0);
 await seen(a,m=>m.kind==='lobby'&&m.humans===2);ok(notices(a).length===0&&notices(b).length===0,'no false initial join');
 b.ws.terminate();const gone=await seen(a,m=>m.kind==='peerStatus'&&m.status==='disconnected');ok(gone.seq===1&&gone.name===name,'waiting disconnected');
 b=await connect(b0);const back=await seen(a,m=>m.kind==='peerStatus'&&m.status==='reconnected');ok(back.seq===2&&back.name===name,'waiting rejoined');ok(notices(b).length===0,'never self notice');
 send(a,{kind:'start'});await Promise.all([seen(a,m=>m.kind==='prepare'),seen(b,m=>m.kind==='prepare')]);send(a,ready);send(b,ready);await Promise.all([seen(a,m=>m.kind==='start'),seen(b,m=>m.kind==='start')]);
 b.ws.terminate();const lost=await seen(a,m=>m.kind==='peerStatus'&&m.seq===3);ok(lost.status==='disconnected','active disconnect');
 b=await connect(b0);await seen(b,m=>m.kind==='prepare'&&m.resume);await wait(300);ok(notices(a).length===3,'not rejoined before ready');send(b,ready);await seen(b,m=>m.kind==='resume');const resumed=await seen(a,m=>m.kind==='peerStatus'&&m.seq===4);ok(resumed.status==='reconnected','ready resumes');
 const newer=await connect(b0);await seen(newer,m=>m.kind==='prepare'&&m.resume);await wait(300);send(newer,ready);await seen(newer,m=>m.kind==='resume');await wait(200);ok(notices(a).length===4,'superseded live socket no false pair');ok(notices(newer).length===0,'replacement gets no own notification');
 newer.ws.close(1000,'client_close');const left=await seen(a,m=>m.kind==='peerStatus'&&m.seq===5);ok(left.status==='left'&&left.name===name,'intentional leave');await wait(250);
 ok(notices(a).length===5,'exact five semantic events');ok(notices(a).every(m=>Object.keys(m).sort().join(',')==='kind,name,seq,status'),'no hidden data');ok(!JSON.stringify(notices(a)).includes(a0.token)&&!JSON.stringify(notices(a)).includes(b0.token),'no tokens');
 console.log(JSON.stringify({checks,events:notices(a),notes:'Actual production-guard Workerd WebSockets; waiting and active, preload readiness, replacement, explicit leave; no full match.'}));
}finally{for(const p of peers)try{p.ws.terminate()}catch{}await wait(80);await mf.dispose()}
