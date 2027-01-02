import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import path from 'node:path';
const origin='https://bonkland.test';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'public-map-choice',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{PUBLIC_HOST:'127.0.0.1',PUBLIC_BETA:'1',ALLOWED_ORIGIN:origin,REQUIRE_QA_ACCESS:'0',RATE_PEPPER:'fixture-only',PUBLIC_MAP_CONTRACT:'1',PUBLIC_CRATER_ENGINE:'1'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));let ip=0,pk=0,checks=0;const peers=[];
const eq=(a,b)=>{assert.equal(a,b);checks++};
let wsBase;
async function request(kind,p={},expected=200){let r=await mf.dispatchFetch('http://127.0.0.1/api/'+kind,{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(++ip)},body:JSON.stringify({name:'Test-'+(++pk),hero:'frontliner',...p})});const out=await r.json();assert.equal(r.status,expected,JSON.stringify(out));checks++;return out;}
async function connect(s,legacy=false){const ws=new WebSocket(wsBase+'room/'+s.room,{origin,headers:{'CF-Connecting-IP':'192.0.2.'+(++ip)}});const q={ws,messages:[]};peers.push(q);ws.on('message',v=>{const m=JSON.parse(v);q.messages.push(m);if(m.kind==='authRequired')ws.send(JSON.stringify({kind:'auth',token:s.token,preload:true,...(!legacy?{mapContract:1}:{})}));});ws.on('close',(code,why)=>q.closed={code,why:String(why)});return q;}
async function until(fn){for(let i=0;i<250;i++){const v=fn();if(v)return v;await wait(40)}throw Error('timeout');}
const lobby=q=>q.messages.filter(m=>m.kind==='lobby').at(-1),prepare=q=>q.messages.find(m=>m.kind==='prepare');
async function privateMap(pref){const h=await request('create',{mapPreference:pref}),a=await connect(h);await until(()=>lobby(a));eq(lobby(a).mapPreference,pref);const b=await connect(await request('join',{code:h.code}));await until(()=>lobby(a)?.humans===2&&lobby(b));eq(lobby(b).mapPreference,pref);a.ws.send(JSON.stringify({kind:'start'}));await until(()=>prepare(a)&&prepare(b));eq(prepare(a).map.mapId,pref);eq(prepare(b).map.mapId,pref);a.ws.close();b.ws.close();}
try{
 wsBase=String(await mf.ready).replace('http:','ws:');
 const fetch=(host,origin,body,ip='192.0.2.240')=>mf.dispatchFetch('http://'+host+'/api/create',{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(body)});
 eq((await fetch('127.0.0.1','https://unrelated.invalid',{name:'X',hero:'druid',mapPreference:'crater'})).status,403);
 eq((await fetch('badhost.invalid',origin,{name:'X',hero:'druid',mapPreference:'crater'})).status,404);
 eq((await fetch('127.0.0.1',origin,{name:'X',hero:'druid',mapPreference:'crater',hp:9999})).status,400);

 eq((await request('create',{mapPreference:'wrong'},400)).code,'invalid_profile');
 eq((await request('join',{code:'AAAAAA',mapPreference:'crater'},400)).code,'invalid_profile');
 const random=await request('create'),r=await connect(random);await until(()=>lobby(r));eq(lobby(r).mapPreference,'random');r.ws.close();
 await privateMap('classic');await privateMap('crater');
 const x=await request('quick',{mapPreference:'classic'});const y=await request('quick',{mapPreference:'crater'});assert.notEqual(x.room,y.room);checks++;
 const z=await request('quick',{mapPreference:'random'});eq(z.room,x.room);
 const lock=await request('quick',{mapPreference:'crater'});eq(lock.room,y.room);
 const h=await request('create',{mapPreference:'crater'});const old=await connect(await request('join',{code:h.code}),true);await until(()=>old.closed);eq(old.closed.why,'map_capability_required');
 console.log(`${checks}/${checks} public map choice checks PASS (actual Workerd HTTP/WebSocket; no complete matches)`);
}finally{for(const q of peers)if(q.ws.readyState===1)q.ws.close();await mf.dispose();}
