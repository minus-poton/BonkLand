import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert/strict';import path from 'node:path';import {applyDelta} from '../shared/view-delta.mjs';
const origin='https://bonkland.test',ip='203.0.113.24';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'match-chat-test',modules:true,scriptPath:path.resolve('online/.qa-build/match-chat/room.js'),compatibilityDate:'2026-12-29',bindings:{PUBLIC_HOST:'127.0.0.1',ALLOWED_ORIGIN:origin,PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',RATE_PEPPER:'local-test'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),peers=[];let base,checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++},send=(p,m)=>p.ws.send(JSON.stringify(m)),ready={kind:'ready',build:'4b408fb-0cc826e-online-v2'};
const chats=p=>p.messages.filter(m=>m.kind==='chat');
async function api(kind,p){const r=await mf.dispatchFetch('http://127.0.0.1/api/'+kind,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(p)});ok(r.status===200,'allocation');return r.json()}
async function connect(s,{auth=true,preload=false}={}){const p={messages:[],decoded:null};p.ws=new WebSocket(base+'room/'+s.room,{origin,headers:{'CF-Connecting-IP':ip}});peers.push(p);p.ws.on('message',b=>{const m=JSON.parse(b);p.messages.push(m);if(['keyframe','delta'].includes(m.kind))try{p.decoded=applyDelta(p.decoded,m)}catch{}if(m.kind==='authRequired'&&auth)send(p,{kind:'auth',token:s.token,...(preload?{preload:true}:{})})});await new Promise((r,j)=>{p.ws.once('open',r);p.ws.once('error',j)});return p}
async function seen(p,f,start=0){for(let i=0;i<350;i++){const m=p.messages.slice(start).find(f);if(m)return m;await wait(20)}throw Error('timeout '+JSON.stringify(p.messages.slice(-4).map(m=>m.kind)))}
async function closing(p){for(let i=0;i<300;i++){if(p.ws.readyState!==1)return;await wait(10)}throw Error('pending not closed')}
try{
 base=String(await mf.ready).replace('http:','ws:');
 const name='<b id=x>Khách</b>',a0=await api('create',{name,hero:'frontliner'}),b0=await api('join',{name:'Bạn',hero:'jackpot',code:a0.code}),c0=await api('create',{name:'Room2',hero:'frontliner'});const a=await connect(a0);let b=await connect(b0),c=await connect(c0);
 await seen(a,m=>m.kind==='lobby'&&m.humans===2);await seen(c,m=>m.kind==='lobby');
 send(a,{kind:'chat',text:'not in match'});await seen(a,m=>m.kind==='ack'&&m.status==='waiting');ok(chats(a).length===0&&chats(b).length===0,'waiting denied');
 const unauth=await connect(a0,{auth:false});send(unauth,{kind:'chat',text:'unauth'});await closing(unauth);ok(chats(a).length===0,'unauth denied');unauth.ws.terminate();
 const wrong=await connect({...a0,token:c0.token});await closing(wrong);ok(chats(a).length===0,'cross-room token denied');wrong.ws.terminate();
 send(a,{kind:'start'});await Promise.all([seen(a,m=>m.kind==='start'),seen(b,m=>m.kind==='start')]);await seen(a,m=>m.kind==='keyframe');const initial=a.decoded.state.self.lastSeq;
 send(a,{kind:'chat',text:'fake',name:'spoof'});await seen(a,m=>m.kind==='chatRejected'&&m.code==='invalid_chat');ok(chats(b).length===0,'spoof denied');
 const text='  Tiếng Việt <img id=bad>  ';send(a,{kind:'chat',text});const [m1,m2]=await Promise.all([seen(a,m=>m.kind==='chat'),seen(b,m=>m.kind==='chat')]);
 ok(JSON.stringify(m1)===JSON.stringify(m2)&&m1.name===name&&m1.text===text.trim()&&m1.seq===1,'same literal authored message');ok(Object.keys(m1).sort().join(',')==='kind,name,seq,text','no hidden fields');ok(chats(c).length===0,'cross-room isolated');ok(a.decoded.state.self.lastSeq===initial,'chat no engine seq');
 for(let i=0;i<6;i++)send(a,{kind:'chat',text:'spam'});await wait(1100);send(a,{kind:'chat',text:'spam2'});await seen(a,m=>m.kind==='chatRejected'&&m.code==='chat_rate');ok(chats(a).length===1&&chats(b).length===1,'rapid repeat denied');
 await wait(950);send(a,{kind:'chat',text:'next'});await seen(b,m=>m.kind==='chat'&&m.seq===2);ok(chats(b).length===2,'rate resets');
 send(b,{kind:'chat',text:'before reconnect'});await seen(a,m=>m.kind==='chat'&&m.seq===3);b.ws.terminate();b=await connect(b0,{preload:true});await seen(b,m=>m.kind==='prepare'&&m.resume);send(b,{kind:'chat',text:'loading'});await seen(b,m=>m.kind==='ack'&&m.status==='loading');ok(chats(a).length===3,'preload denied');
 send(b,ready);await seen(b,m=>m.kind==='resume');send(b,{kind:'chat',text:'reconnect spam'});await seen(b,m=>m.kind==='chatRejected'&&m.code==='chat_rate');ok(chats(a).length===3&&chats(b).length===0,'reconnect rate preserved; no history replay');
 await wait(2050);send(b,{kind:'chat',text:'after reconnect'});await seen(a,m=>m.kind==='chat'&&m.seq===4);ok(chats(b).length===1,'rejoin receives only new chat');
 send(a,{kind:'chat',text:'x\u202e'});await seen(a,m=>m.kind==='chatRejected'&&m.code==='invalid_chat',a.messages.findIndex(m=>m.kind==='chat'&&m.seq===4));ok(chats(c).length===0,'controls rejected, room isolated');
 const own=a.decoded.state.self;send(a,{kind:'input',seq:initial+1,pointerRev:1,x:1,y:0,attack:false,point:{x:own.x,y:own.y}});await seen(a,m=>m.kind==='ack'&&m.seq===initial+1&&m.received);ok(true,'normal engine command sequence unaffected');
 console.log(JSON.stringify({checks,events:chats(a).map(m=>m.seq),notes:'Actual public Workerd, two rooms, real match, strict auth, cooldown/rejoin, no replay, engine input parity.'}));
}finally{for(const p of peers)try{p.ws.terminate()}catch{}await wait(100);await mf.dispose()}
