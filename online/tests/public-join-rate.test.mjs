import fs from 'node:fs';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../server/room.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default {','const worker={').replace(/export class /g,'class ');
const {Directory,L}=new Function('DurableObject','makeMatch','makeDelta','makeRoomCode','Lobby',src+';return {Directory,L:PUBLIC_LIMITS}')(class{},()=>{},()=>{},()=>{},class{});
const now=86400000*200,bucket='a'.repeat(64);let checks=0;
const mk=(pub=true)=>({env:publicEnv(pub),global:{at:now,count:0},rates:new Map()});function publicEnv(pub){return pub?{PUBLIC_BETA:'1'}:{}}
const take=(x,mode,at=now,known=true)=>Directory.prototype.takeRate.call(x,bucket,mode,at,known);const ok=(x,m)=>{assert.ok(x,m);checks++};
let x=mk();for(let i=0;i<8;i++)ok(take(x,'join',now,false)===null,'eight invalid');assert.deepEqual(take(x,'join',now,false),{retryAfter:60,scope:'invalid'});checks++;
for(let i=0;i<12;i++)ok(take(x,'join',now,true)===null,'known after wrong attempts');assert.deepEqual(take(x,'join',now+1000,true),{retryAfter:59,scope:'join'});checks++;
ok(take(x,'join',now+59999,true).retryAfter===1,'countdown ceil');ok(take(x,'join',now+60000,false)===null,'window resets');
x=mk();for(let i=0;i<20;i++)ok(take(x,'join')===null,'20 valid');ok(take(x,'join').scope==='join','21 blocked');
x=mk();x.rates.set(bucket+'|join',{at:now,count:8});ok(take(x,'join',now,false).scope==='invalid','legacy counts remain conservative');ok(take(x,'join')===null,'legacy blocked network can enter valid code');
x=mk(false);for(let i=0;i<8;i++)ok(take(x,'join')===null,'QA unchanged');ok(take(x,'join').scope==='join','QA 9 blocked');
x=mk();for(let i=0;i<30;i++)ok(take(x,'create')===null,'create cap unchanged');ok(take(x,'quick').scope==='allocate','shared create quick cap');x.global.count=300;ok(take(x,'join').scope==='all','global cap unchanged');
assert.deepEqual([L.ipAllocate,L.ipCreate,L.allocateDay,L.createDay,L.startDay,L.unitsDay,L.active,L.waiting],[120,40,600,100,50,65000,3,12]);checks++;
console.log(JSON.stringify({checks,scope:'exact Directory rate method, old persisted counts, 8 wrong / 20 total, QA/global unchanged, bounded per-IP daily increase'}));
