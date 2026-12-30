import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import WebSocket from 'ws';import assert from 'node:assert/strict';import path from 'node:path';import {applyDelta} from '../shared/view-delta.mjs';
const origin='https://bonkland.test';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-online-capacity',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),peers=[];let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++};
let base;
async function api(mode,v){const r=await mf.dispatchFetch('http://localhost/api/'+mode,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(Number(v.name.match(/\d+$/)?.[0]||1)+1)},body:JSON.stringify(v)});return {status:r.status,v:await r.json()}}
async function conn(a,token=true){const p={ws:new WebSocket(base+'room/'+a.room,{origin}),messages:[],state:null,errors:[]};peers.push(p);p.ws.on('message',r=>{try{const m=JSON.parse(r);if(m.kind==='keyframe'||m.kind==='delta'){p.state=applyDelta(p.state,m);p.messages.push({kind:'state',state:p.state.state})}else p.messages.push(m)}catch(e){p.errors.push(String(e))}});await new Promise((res,rej)=>{p.ws.once('open',res);p.ws.once('error',rej)});if(token)p.ws.send(JSON.stringify({kind:'auth',token:a.token}));return p}
async function seen(p,f,ms=7000,start=0){for(let t=0;t<ms;t+=20){const x=p.messages.slice(start).find(f);if(x)return x;await wait(20)}throw Error('timeout '+p.messages.slice(-5).map(m=>m.kind).join(',')+' '+p.errors)}
try{
 base=String(await mf.ready).replace('http:','ws:');const a=(await api('create',{name:'User0',hero:'frontliner'})).v;
 const joins=await Promise.all(Array.from({length:10},(_,i)=>api('join',{name:'User'+(i+1),hero:'jackpot',code:a.code})));
 ok(joins.filter(x=>x.status===200).length===9,'exact 9 additional slots under concurrent reservations');ok(joins.filter(x=>x.status===409).length===1,'11th denied');
 const reservations=[a,...joins.filter(x=>x.status===200).map(x=>x.v)];
 const ps=await Promise.all(reservations.map(x=>conn(x)));
 for(const p of ps)await seen(p,m=>m.kind==='lobby'&&m.humans===10);
 ps[0].ws.send(JSON.stringify({kind:'start'}));
 const starts=await Promise.all(ps.map(p=>seen(p,m=>m.kind==='start')));
 ok(starts.every(s=>s.roster.length===10&&s.roster.every(m=>m.kind==='human')),'all 10 humans');
 ok(new Set(starts.map(s=>s.self)).size===10,'one identity per socket');
 const snapshots=await Promise.all(ps.map(p=>seen(p,m=>m.kind==='state')));
 ok(new Set(snapshots.map(s=>s.state.self.id)).size===10,'personal view');
 for(let i=0;i<10;i++){const me=snapshots[i].state.self;ps[i].ws.send(JSON.stringify({kind:'input',seq:1,pointerRev:1,x:i%2?1:-1,y:0,attack:false,point:{x:me.x,y:me.y}}))}
 for(const p of ps)await seen(p,m=>m.kind==='ack'&&m.seq===1&&m.received);
 checks+=10;
 for(const p of ps)await seen(p,m=>m.kind==='state'&&m.state.self.lastSeq===1);
 checks+=10;
 const bad={kind:'input',seq:2,pointerRev:2,x:0,y:0,attack:false,point:{x:0,y:0}};
 for(let i=0;i<45;i++)ps[0].ws.send(JSON.stringify({...bad,seq:2+i}));
 await seen(ps[0],m=>m.kind==='ack'&&m.status==='rate_limited');checks++;
 let me=ps[1].state.state.self;
 ps[1].ws.send(JSON.stringify({...bad,seq:2,point:{x:me.x,y:me.y}}));
 await seen(ps[1],m=>m.kind==='ack'&&m.seq===2&&m.received);checks++;
 ok(ps.every(p=>!p.errors.length),'no errors');
 console.log(JSON.stringify({checks,room10:'pass',concurrentReservations:'pass',rateIsolation:'pass',all10Snapshots:'pass'},null,2))
}finally{for(const p of peers)try{p.ws.close(1000)}catch{}await wait(150);await mf.dispose()}
