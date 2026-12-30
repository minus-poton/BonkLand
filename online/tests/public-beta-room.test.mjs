import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert/strict';import path from 'node:path';
const origin='https://bonkland.test',ip='203.0.113.21';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'public-test',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test',PUBLIC_HOST:'127.0.0.1',PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',ROOM_LOCATION_HINT:'apac-se'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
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
 const unknown=new WebSocket(base+'room/'+'f'.repeat(32),{origin,headers:{'CF-Connecting-IP':ip}});const status=await new Promise((resolve,reject)=>{unknown.on('unexpected-response',(_,r)=>{r.resume();resolve(r.statusCode)});unknown.on('open',()=>reject(Error('unexpected open')));unknown.on('error',()=>{})});ok(status===404,'unknown room rejected');
 const games=[];
 for(let i=0;i<4;i++){const a=await api('create',{name:'Owner'+i,hero:'frontliner'});ok(a.status===200,'create');const b=await api('join',{name:'Friend'+i,hero:'jackpot',code:a.v.code});ok(b.status===200&&b.v.room===a.v.room,'same NAT join');const preload=i===0&&process.env.BONK_PREAUTH_PREPARING==='1';const pa=await connect(a.v,preload),pb=await connect(b.v,preload);await seen(pa,m=>m.kind==='lobby'&&m.humans===2);if(i===0&&process.env.BONK_HOST_HANDOFF==='1'){
  pa.ws.terminate();await close(pa);console.log('host disconnected');
  const t=Date.now();let handed=null;while(Date.now()-t<35000){handed=pb.messages.find(m=>m.kind==='lobby'&&m.humans===1&&m.youHost);if(handed)break;await wait(100)}
  ok(handed&&Date.now()-t>=29000&&pb.ws.readyState===1,'host transferred after 30s without dropping remaining friend');
  const c=await api('join',{name:'Replacement',hero:'frontliner',code:b.v.code});ok(c.status===200&&c.v.room===b.v.room,'replacement joins surviving room');
  const pc=await connect(c.v);await seen(pb,m=>m.kind==='lobby'&&m.youHost&&m.humans===2);
  games.push({pa:pb,pb:pc,a:b.v,b:c.v});
 }else games.push({pa,pb,a:a.v,b:b.v})}
 const target=games[0];for(const raw of ['{bad',JSON.stringify({kind:'auth',token:{toString:null}})]){
  const bad=await openPending(target.a);for(let i=0;i<10;i++)try{bad.ws.send(raw)}catch{}await closing(bad);ok(!bad.messages.some(m=>m.kind==='ack'),'unauth invalid closed without ACK');bad.ws.terminate();
 }
 if(process.env.BONK_PREAUTH_PREPARING==='1'){
  send(target.pa,{kind:'start'});await Promise.all([seen(target.pa,m=>m.kind==='prepare'),seen(target.pb,m=>m.kind==='prepare')]);const stale=await openPending(target.a);
  await closing(stale);ok(!target.pa.messages.some(m=>m.kind==='start'||m.kind==='keyframe'),'pending TTL closes without early start/timeout');stale.ws.terminate();
  send(target.pa,{kind:'ready',build:'4b408fb-0cc826e-online-v2'});send(target.pb,{kind:'ready',build:'4b408fb-0cc826e-online-v2'});
  await seen(target.pa,m=>m.kind==='start');ok(true,'normal prepare barrier survives pending TTL');
 }
 for(const game of (process.env.BONK_PREAUTH_PREPARING==='1'?games.slice(1):games))send(game.pa,{kind:'start'});
 const settled=await Promise.all(games.map(game=>seen(game.pa,m=>m.kind==='start'||m.kind==='prepareFailed')));ok(settled.filter(x=>x.kind==='start').length===3,'three active');ok(settled.filter(x=>x.kind==='prepareFailed'&&x.code==='public_capacity').length===1,'fourth denied');
 const j=settled.findIndex(x=>x.kind==='start'),game=games[j],start=settled[j];ok(!JSON.stringify(start).includes(game.a.token)&&!JSON.stringify(start).includes(ip),'no identity leaks');ok(start.roster.length===10,'normal roster retained');
 game.pa.ws.close(1000);await close(game.pa);
 const pending=[];for(let i=0;i<10;i++){const p={ws:new WebSocket(base+'room/'+game.a.room,{origin,headers:{'CF-Connecting-IP':ip}})};peers.push(p);pending.push(p);await new Promise((r,j)=>{p.ws.once('open',r);p.ws.once('error',j)})}
 const resumed=await connect(game.a),resume=await seen(resumed,m=>m.kind==='resume');ok(resume.self===start.self,'reconnect same actor after ten pending');ok(pending[0].ws.readyState!==1,'oldest pending closing or closed');ok(game.pb.ws.readyState===1,'never evict authenticated');for(const p of pending)try{p.ws.terminate()}catch{}
 for(let i=0;i<50;i++)send(resumed,{kind:'ping',at:i});
 await close(resumed);ok(resumed.messages.filter(m=>m.kind==='ack'&&m.status==='rate_limited').length>=7,'flood closes after repeated rate limit');
 const resumed2=await connect(game.a);await seen(resumed2,m=>m.kind==='resume');for(let i=0;i<12;i++)send(resumed2,{kind:'ping',at:i});await close(resumed2);ok(resumed2.messages.filter(m=>m.kind==='pong').length<12,'reconnect does not reset tokens');
 const other=games[(j+1)%4];const wrong=await connect({...game.a,token:other.a.token});await close(wrong);ok(!wrong.messages.some(m=>m.kind==='start'||m.kind==='resume'),'cross-room token denied');
 for(let i=0;i<8;i++)game.pb.ws.send('{malformed');await close(game.pb);ok(game.pb.messages.some(m=>m.kind==='ack'&&m.status==='rejected'),'malformed flood closes');
 console.log(JSON.stringify({checks,active:3,denied:1,notes:'Actual Miniflare WebSockets, same-NAT players, concurrent admission, reconnect, unknown room, rate flood then immediate reconnect; no hosted deployment.'}));
}finally{for(const p of peers)try{p.ws.close()}catch{}await wait(100);await mf.dispose()}
