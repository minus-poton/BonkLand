import WebSocket from 'ws';
import assert from 'node:assert/strict';
const base=process.env.TARGET||'ws://127.0.0.1:8788';
const token=process.env.TEST_TOKEN||'local_bonk_test_token_2026';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const checks=[];
function check(name,ok){assert.ok(ok,name);checks.push(name);}
function conn(room,secret=token){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(base+'/room/'+room,['bonk-v1',secret]);let messages=[],waiters=[];
    const c={ws,messages,seq:0,send(o){ws.send(JSON.stringify(o))},wait(fn,ms=2000){const hit=messages.find(fn);if(hit)return Promise.resolve(hit);return new Promise((res,rej)=>{const timer=setTimeout(()=>{waiters=waiters.filter(w=>w.res!==res);rej(Error('message timeout'))},ms);waiters.push({fn,res,rej,timer});})},close(){ws.close();}};
    ws.on('message',data=>{const m=JSON.parse(data);messages.push(m);for(const w of [...waiters])if(w.fn(m)){clearTimeout(w.timer);waiters=waiters.filter(x=>x!==w);w.res(m);}});
    ws.on('unexpected-response',(_,res)=>{res.resume();reject(Error('HTTP '+res.statusCode))});
    ws.on('error',reject);
    ws.on('open',()=>resolve(c));
  });
}
async function rejects(room,token,status){let ok=false;try{let c=await conn(room,token);c.close();}catch(e){ok=String(e).includes('HTTP '+status)}return ok;}
try{
 const http=base.replace(/^ws/,'http');
 const health=await (await fetch(http+'/health')).json();check('health',health.roomLimit===4&&health.mode==='network-only');
 const body=await (await fetch(http+'/')).text();check('browser UI',body.includes('kiểm kết nối phòng đấu'));
 check('unauthorized denied',await rejects('alpha','wrong_token_1234567890',403));
 check('invalid room denied',await rejects('gamma',token,404));
 const alpha=await Promise.all(Array.from({length:4},()=>conn('alpha')));
 const beta=await conn('beta');
 const welcomes=await Promise.all(alpha.map(c=>c.wait(m=>m.t==='welcome')));
 const bw=await beta.wait(m=>m.t==='welcome');
 check('four unique players',new Set(welcomes.map(w=>w.id)).size===4);
 check('all players see same room', (await Promise.all(alpha.map(c=>c.wait(m=>m.t==='state'&&m.players.length===4)))).every(s=>s.players.map(p=>p.id).sort().join()===welcomes.map(w=>w.id).sort().join()));
 check('room beta isolated',bw.players.length===1&&!welcomes.some(w=>w.id===bw.id));
 check('fifth blocked',await rejects('alpha',token,429));
 let times=[];let sent=0;
 for(let i=0;i<70;i++){
  const t=performance.now();
  await Promise.all(alpha.map(async(c)=>{const seq=++c.seq;c.send({t:'move',seq,dx:i%2?1:-1,dy:0});const a=await c.wait(m=>m.t==='ack'&&m.seq===seq);times.push(performance.now()-t);sent++;}));
  await sleep(55);
 }
 check('280/280 movement acks',sent===280);
 check('beta never receives alpha',beta.messages.every(m=>!m.players||m.players.every(p=>p.id===bw.id)));
 let pings=[];for(let i=0;i<5;i++){await Promise.all(alpha.map(async c=>{const seq=++c.seq,t=performance.now();c.send({t:'ping',seq});await c.wait(m=>m.t==='pong'&&m.seq===seq);pings.push(performance.now()-t)}));await sleep(60)}
 check('20/20 pings',pings.length===20);
 alpha[0].send({t:'move',seq:alpha[0].seq+1,dx:999,dy:0});
 check('invalid input rejected',(await alpha[0].wait(m=>m.code==='bad_input')).code==='bad_input');
 await sleep(200);
 alpha[1].send({t:'move',seq:1,dx:1,dy:0});check('replay rejected',(await alpha[1].wait(m=>m.code==='bad_sequence')).code==='bad_sequence');
 await sleep(200);for(let i=0;i<20;i++)beta.send({t:'ping',seq:++beta.seq});
 check('rate limiting',(await beta.wait(m=>m.code==='rate_limited')).code==='rate_limited');
 alpha[3].close();await Promise.all(alpha.slice(0,3).map(c=>c.wait(m=>m.t==='state'&&m.players.length===3&&m.players.every(p=>p.id!==welcomes[3].id))));
 check('leave updates room',true);
 const replacement=await conn('alpha');await replacement.wait(m=>m.t==='welcome');check('spot can rejoin',true);
 const all=[...alpha.slice(0,3),replacement];
 const waitClose=Promise.all(all.map(c=>new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error('expiry timeout')),20000);c.ws.once('close',(code,reason)=>{clearTimeout(t);res([code,String(reason)])})})));
 if(!process.env.TARGET){const closed=await waitClose;check('match expiry closes all',closed.every(([code,reason])=>code===1000&&reason==='match ended'));}else{all.forEach(c=>c.close()); await waitClose;}
 beta.close();
 const percentile=(xs,q)=>Number(xs.slice().sort((a,b)=>a-b)[Math.min(xs.length-1,Math.floor(xs.length*q))].toFixed(2));
 console.log(JSON.stringify({checks,passed:checks.length,sent,ackP50:percentile(times,.5),ackP95:percentile(times,.95),pingP50:percentile(pings,.5),pingP95:percentile(pings,.95),target:base},null,2));
 process.exit(0);
}catch(e){console.error(e,checks);process.exit(1)}
