import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert/strict';import path from 'node:path';import {applyDelta} from '../shared/view-delta.mjs';
const origin='https://bonkland.test';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-online',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),peers=[];let checks=0;
function ok(v,m){assert.ok(v,m);checks++}
async function api(mode,v,o=origin){let r=await mf.dispatchFetch('http://localhost/api/'+mode,{method:'POST',headers:{origin:o,'content-type':'application/json'},body:JSON.stringify(v)});return {status:r.status,v:await r.json()}}
let base;
async function conn(room,token,orig=origin){let p={ws:new WebSocket(base+'room/'+room,{origin:orig}),msg:[],decoded:null,errors:[]};peers.push(p);p.ws.on('message',r=>{try{const m=JSON.parse(r);if(m.kind==='keyframe'||m.kind==='delta'){p.decoded=applyDelta(p.decoded,m);p.msg.push({kind:'state',state:p.decoded.state,packet:m.kind})}else p.msg.push(m)}catch(e){p.errors.push(String(e))}});await new Promise((res,rej)=>{p.ws.once('open',res);p.ws.once('error',rej)});if(token!==undefined)p.ws.send(JSON.stringify({kind:'auth',token}));return p}
async function seen(p,f,start=0,ms=7000){for(let i=0;i<ms/20;i++){const x=p.msg.slice(start).find(f);if(x)return x;await wait(20)}throw Error('timeout '+JSON.stringify(p.msg.slice(-4).map(m=>m.kind))+' '+p.errors)}
async function ack(p,m,expected){const at=p.msg.length;p.ws.send(JSON.stringify(m));const a=await seen(p,m=>m.kind==='ack',at);ok(a.received===expected,'ack '+JSON.stringify(m));return a}
async function closed(p){if(p.ws.readyState===3)return;await new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error('close timeout')),7000);p.ws.once('close',()=>{clearTimeout(t);res()})})}
try{
 base=String(await mf.ready).replace('http:','ws:');
 let r=await api('create',{name:'Owner',hero:'frontliner'},'https://evil.test');ok(r.status===403,'CORS denies');
 const a=(await api('create',{name:'Owner',hero:'frontliner'})).v;
 ok(a.ok&&a.code.length===6&&a.room.length===32&&a.token.length===64,'private admission');
 const distinct=(await api('create',{name:'Other',hero:'marksman'})).v;ok(distinct.ok&&distinct.code!==a.code&&distinct.room!==a.room,'room isolated');
 const pa=await conn(a.room,a.token);const first=await seen(pa,m=>m.kind==='lobby'&&m.humans===1);ok(first.youHost,'host');
 await ack(pa,{kind:'start'},false);
 const fake=await conn(a.room,distinct.token);console.log('close wrong room');await closed(fake);checks++;
 const wrong=await conn(a.room,'0'.repeat(64));console.log('close wrong token');await closed(wrong);checks++;
 const b=(await api('join',{code:a.code,name:'Friend',hero:'jackpot'})).v;ok(b.room===a.room&&b.token!==a.token,'private join');
 const pb=await conn(b.room,b.token);await seen(pb,m=>m.kind==='lobby'&&m.humans===2);await ack(pb,{kind:'start'},false);
 pa.ws.send(JSON.stringify({kind:'start'}));
 const sa=await seen(pa,m=>m.kind==='start'),sb=await seen(pb,m=>m.kind==='start');
 assert.deepEqual(sa.roster,sb.roster);checks++;ok(sa.roster.length===10&&sa.roster.filter(m=>m.kind==='human').length===2,'2+8');
 ok(new Set(sa.roster.map(m=>m.name)).size===10,'unique names');ok(!JSON.stringify(sa).includes(a.token)&&!JSON.stringify(sa).includes(b.token),'no credentials exposed');
 const afterStarted=await api('join',{code:a.code,name:'Late',hero:'frontliner'});ok(afterStarted.status===409,'no late join');
 const va=(await seen(pa,m=>m.kind==='state')).state,vb=(await seen(pb,m=>m.kind==='state')).state;
 const msg={kind:'input',seq:1,pointerRev:1,x:1,y:0,attack:false,point:{x:va.self.x,y:va.self.y}};
 await ack(pa,msg,true);await ack(pa,msg,false);await ack(pa,{...msg,seq:2,damage:-50},false);
 await seen(pa,m=>m.kind==='state'&&m.state.self.lastSeq===1);
 const before=pa.decoded.state.self;const beforeTime=pa.decoded.state.time;console.log('close active A');pa.ws.close(1000);await closed(pa);
 await wait(450);
 const resumed=await conn(a.room,a.token),sr=await seen(resumed,m=>m.kind==='resume');const vr=(await seen(resumed,m=>m.kind==='state')).state;
 ok(sr.self===sa.self&&vr.self.id===before.id&&vr.self.hero===before.hero,'same actor');
 ok(vr.self.lastSeq===1&&vr.time>beforeTime,'seq + clock preserved');ok(vr.scoreboard.length===10,'no duplicated slot');ok(vr.self.level>=1,'existing state');
 await ack(resumed,msg,false);await ack(resumed,{...msg,seq:2},true);
 const replacement=await conn(a.room,a.token);await seen(replacement,m=>m.kind==='resume');console.log('close superseded');await closed(resumed);ok(replacement.decoded===null||replacement.decoded.state.self.lastSeq===2,'old socket replaced');
 const pc=await conn(distinct.room,distinct.token);ok((await seen(pc,m=>m.kind==='lobby'&&m.humans===1)).players[0].name==='Other','other room unaffected');
 const q1=(await api('quick',{name:'QuickA',hero:'ninja'})).v,q2=(await api('quick',{name:'QuickB',hero:'lancer'})).v;
 ok(q1.room===q2.room&&q1.room!==a.room,'quick grouped separate');
 const p1=await conn(q1.room,q1.token),p2=await conn(q2.room,q2.token);
 await seen(p1,m=>m.kind==='lobby'&&m.humans===2);const qstart=await seen(p1,m=>m.kind==='start',0,9000);ok(qstart.roster.length===10,'quick started after countdown');
 const qstart2=await seen(p2,m=>m.kind==='start');assert.deepEqual(qstart.roster,qstart2.roster);checks++;
 for(let i=0;i<8;i++){let r=await api('join',{name:'Guess'+i,hero:'frontliner',code:'AAAAAA'});ok([404,429].includes(r.status),'guess blocked')}
 ok((await api('join',{name:'Guess23',hero:'frontliner',code:'AAAAAA'})).status===429,'join rate limit');
 ok(peers.every(p=>!p.errors.length),'no decoder errors');
 console.log(JSON.stringify({checks,private:'pass',quick:'pass',auth:'pass',reconnect:'pass',roomIsolation:'pass',lateJoinDenied:true,transport:'actual local Miniflare Durable Objects WebSockets'},null,2))
}finally{for(const p of peers)try{p.ws.close()}catch{}await wait(150);await mf.dispose()}
