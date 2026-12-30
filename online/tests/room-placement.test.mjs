import fs from 'node:fs';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../server/room.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default {','const worker={').replace(/export class /g,'class ');
const {roomStub}=new Function('DurableObject','makeMatch','makeDelta','makeRoomCode','Lobby',src+';return {roomStub}')(class{},()=>{},()=>{},()=>{},class{});
const calls=[],ROOM={idFromName:id=>'object:'+id,get:(...args)=>{calls.push(args);return args}};
roomStub({ROOM,PUBLIC_BETA:'1',ROOM_LOCATION_HINT:'apac-se'},'abc');roomStub({ROOM,PUBLIC_BETA:'1'},'abc');roomStub({ROOM,PUBLIC_BETA:'0',ROOM_LOCATION_HINT:'apac-se'},'abc');
assert.deepEqual(calls,[['object:abc',{locationHint:'apac-se'}],['object:abc'],['object:abc']]);
console.log('PASS 3 placement cases: production SE Asia hint, fallback, QA unchanged. Workerd local cannot prove physical selection/RTT.');
