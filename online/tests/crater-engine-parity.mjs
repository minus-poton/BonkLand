import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {makeMatch as candidate} from '../server/server-runtime.mjs';
import {makeDelta} from '../shared/view-delta.mjs';
const base=resolve(process.argv[2]||'/tmp/crater-classic-baseline.mjs');
assert.equal(createHash('sha256').update(readFileSync(base)).digest('hex'),'9ed44037e58f01e49c9c437f4b2f786bd938b43647fd5d4c0e9ce12ad4fc8458');
const {makeMatch:original}=await import(pathToFileURL(base).href);
const ids=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman'];
const h=n=>ids.slice(0,n).map((hero,i)=>({id:'h'+i,hero}));
// Cosmetic Math.random() animSeed is not gameplay RNG; everything else must match.
const norm=v=>JSON.parse(JSON.stringify(v,(k,x)=>k==='animSeed'?undefined:x));
let checks=0;
for(const n of [2,5,10]){
 const opt={humans:h(n),names:ids},a=original(10991,opt),b=candidate(10991,opt);
 for(let i=0;i<21600;i++){
  if(i%60===0)for(const u of opt.humans){assert.deepEqual(norm(a.view(u.id)),norm(b.view(u.id)),'Classic mismatch '+i+' '+u.id);checks++}
  a.step(1/60);b.step(1/60);
 }
 assert.deepEqual(norm(a.view('h0')),norm(b.view('h0')));
 console.log(JSON.stringify({classic:n,exactSnapshots:checks,cosmeticAnimSeedExcluded:true}));
}
for(const n of [2,5,10]){
 const opt={humans:h(n),names:ids,mapId:'crater',mapEpoch:'a'.repeat(32)},g=candidate(10991,opt);
 let max=0,meteors=0,captures=0,bytes=0,packets=0;
 const prior=new Map(),seq=new Map(),times=[];
 for(let i=0;i<21600;i++){
  const start=performance.now();g.step(1/60);times.push(performance.now()-start);
  if(i%4===0)for(const u of opt.humans){
   const v=g.view(u.id);
   assert(Number.isFinite(v.self.hp+v.self.x+v.self.y));assert.equal(v.mapEpoch,opt.mapEpoch);
   max=Math.max(max,v.craterActors.length);meteors+=v.craterMeteors.length;captures+=!!v.self.capture;
   const s=(seq.get(u.id)||0)+1;
   bytes+=Buffer.byteLength(JSON.stringify(makeDelta(prior.get(u.id)||null,v,s,30)));
   packets++;prior.set(u.id,v);seq.set(u.id,s);
  }
 }
 assert.equal(g.view('h0').phase,'ended');
 times.sort((a,b)=>a-b);
 console.log(JSON.stringify({crater:n,simulatedSeconds:360,fullProjectionBytes:bytes,packets,maxCraterActorsInView:max,meteorSamples:meteors,captureSamples:captures,stepP95Ms:times[Math.floor(times.length*.95)],afkHumans:true,realclock:false}));
}
