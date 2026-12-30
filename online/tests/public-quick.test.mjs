import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert/strict';import path from 'node:path';
const origin='https://bonkland.test',ip='203.0.113.21';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'public-test',modules:true,scriptPath:path.resolve('.qa-build/public-quick-room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',PUBLIC_HOST:'127.0.0.1',PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',ROOM_LOCATION_HINT:'apac-se'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),peers=[];let base,checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++};const send=(p,v)=>p.ws.send(JSON.stringify(v));
async function api(kind,p){const r=await mf.dispatchFetch('http://127.0.0.1/api/'+kind,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(p)});return {status:r.status,v:await r.json()}}
async function connect(s,preload=false){const p={messages:[]};p.ws=new WebSocket(base+'room/'+s.room,{origin,headers:{'CF-Connecting-IP':ip}});peers.push(p);p.ws.on('message',b=>p.messages.push(JSON.parse(b)));await new Promise((r,j)=>{p.ws.once('open',r);p.ws.once('error',j)});send(p,{kind:'auth',token:s.token,...(preload?{preload:true}:{})});return p}
async function openPending(s){const p={messages:[]};p.ws=new WebSocket(base+'room/'+s.room,{origin,headers:{'CF-Connecting-IP':ip}});peers.push(p);p.ws.on('message',b=>p.messages.push(JSON.parse(b)));await new Promise((r,j)=>{p.ws.once('open',r);p.ws.once('error',j)});return p}
async function closing(p){for(let i=0;i<400;i++){if(p.ws.readyState!==1)return;await wait(10)}throw Error('pending did not close')}
async function seen(p,f){for(let i=0;i<350;i++){const m=p.messages.find(f);if(m)return m;await wait(20)}throw Error('timeout '+JSON.stringify(p.messages.slice(-4).map(m=>m.kind)))}
async function close(p){if(p.ws.readyState===3)return;await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('close timeout')),4000);p.ws.once('close',()=>{clearTimeout(t);resolve()})})}
try{
 base=String(await mf.ready).replace('http:','ws:');
 const a=await api('quick',{name:'QuickAlpha',hero:'ninja'});ok(a.status===200,'quick allocate first');
 const pa=await connect(a.v,true);
 const one=await seen(pa,m=>m.kind==='lobby'&&m.humans===1);ok(one.startAt===null,'one human waits');
 const b=await api('quick',{name:'QuickBeta',hero:'lancer'});ok(b.status===200&&b.v.room===a.v.room,'same room');
 const pb=await connect(b.v,true);
 const two=await seen(pa,m=>m.kind==='lobby'&&m.humans===2);
 ok(two.startAt!==null&&two.startAt>Date.now(),'two start countdown');
 const prep=await seen(pa,m=>m.kind==='prepare');ok(Date.now()>=two.startAt-100,'no premature start');
 await seen(pb,m=>m.kind==='prepare');
 send(pa,{kind:'ready',build:'4b408fb-0cc826e-online-v2'});send(pb,{kind:'ready',build:'4b408fb-0cc826e-online-v2'});
 const starts=await Promise.all([seen(pa,m=>m.kind==='start'),seen(pb,m=>m.kind==='start')]);
 ok(starts.every(x=>x.roster.length===10),'ten person roster');
 ok(starts[0].self!==starts[1].self,'distinct humans');
 console.log(JSON.stringify({checks,countdownMs:5000,roster:10,mode:'public quick native Workerd',notes:'same NAT, no QA access, auto start & preload barrier'}));
}finally{for(const p of peers)try{p.ws.close()}catch{}await wait(100);await mf.dispose()}
