import {pathToFileURL} from 'node:url';
import path from 'node:path';
if(!process.argv[2])throw Error('Supply exact old server-runtime.mjs');
const {makeMatch:oldMatch}=await import(pathToFileURL(path.resolve(process.argv[2])));
import {makeMatch as newMatch} from '../server/server-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
import assert from 'node:assert/strict';
const out=[];
for(const humans of [2,10])for(const [label,make] of [['old',oldMatch],['candidate',newMatch]]){
 const roster=Array.from({length:humans},(_,i)=>({id:'u'+i,hero:'frontliner'}));
 const g=make(10991,{humans:roster}),last=new Map();
 for(const {id} of roster){assert.equal(g.mapFor(id).version,2);assert.ok(g.view(id).self.id);}
 let bytes=0,snapshotCount=0;
 const t=performance.now();
 for(let i=1;i<=1800;i++){
  g.step(1/60);
  if(i%4)continue;
  for(const {id} of roster){
   const old=last.get(id),v=g.view(id),seq=i/4;
   assert.ok(Number.isFinite(v.self.x)&&Number.isFinite(v.self.y));
   const packet=makeDelta(old?.state,v,seq,30),restored=applyDelta(old,packet);
   assert.deepEqual(restored.state,v);
   last.set(id,restored);bytes+=Buffer.byteLength(JSON.stringify(packet));snapshotCount++;
  }
 }
 out.push({label,humans,steps:1800,snapshotCount,bytes,wallMs:performance.now()-t});
 console.log(JSON.stringify(out.at(-1)));
}
