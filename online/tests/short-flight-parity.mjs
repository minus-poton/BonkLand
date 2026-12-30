import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
if(!process.argv[2])throw Error('Pass baseline server-runtime.mjs from f844aa9');
const {makeMatch:baseline}=await import(pathToFileURL(path.resolve(process.argv[2])));
import {makeMatch as candidate} from '../server/server-runtime.mjs';
import {makeDelta} from '../shared/view-delta.mjs';
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman'];
for(const n of [2,10]){
 const opts={humans:heroes.slice(0,n).map((hero,i)=>({id:'p'+i,hero,name:'QA'+i}))}; const rng=Math.random;let a,b;
 try{Math.random=()=>.318309886;a=baseline(10991,opts);b=candidate(10991,opts)}finally{Math.random=rng}
 let bytes=[0,0],stepCost=[0,0],frames=0,cues=new Set(),prev=[new Map(),new Map()],seqs=Array(n).fill(0);
 for(let tick=0;tick<3600;tick++){
  if(tick%6===0)for(let i=0;i<n;i++){const id='p'+i,v=a.view(id),candidateView=b.view(id),q=v.self,f=v.actors.find(x=>x.hp>0),x=f?.x??q.x+100*Math.cos(tick*.01+i),y=f?.y??q.y+100*Math.sin(tick*.01+i),ang=Math.atan2(y-q.y,x-q.x),seq=++seqs[i],point={x:Math.max(0,Math.min(6880,x)),y:Math.max(0,Math.min(4640,y))},input={kind:'input',seq,pointerRev:seq,x:Math.sign(Math.cos(ang)),y:Math.sign(Math.sin(ang)),attack:!!f,point};assert.deepEqual(a.submit(id,input),b.submit(id,input));if(tick%60===0){const seq=++seqs[i],cmd={kind:'command',seq,pointerRev:seq,type:['dash','Q','E'][Math.floor(tick/60)%3],point};assert.deepEqual(a.submit(id,cmd),b.submit(id,cmd))}}
  const engines=[a,b];for(const j of tick%2?[0,1]:[1,0]){let t=performance.now();engines[j].step(1/60);stepCost[j]+=performance.now()-t}
  if(tick%4)continue;
  for(let i=0;i<n;i++){
   const id='p'+i,v=a.view(id),w=b.view(id),{events:ev1,...base}=v,{events:ev2,...next}=w;assert.deepEqual(next,base,'gameplay state exact');
   for(const e of ev2)if(e.kind==='shortFlight')cues.add(id+':'+e.seq);
   const clean=events=>events.filter(e=>e.kind!=='shortFlight').map(({seq,...e})=>e);assert.deepEqual(clean(ev1),clean(ev2));
   const seq=Math.floor(tick/4)+1;for(const [j,f] of [v,w].entries()){bytes[j]+=Buffer.byteLength(JSON.stringify(makeDelta(prev[j].get(id),f,seq,30)));prev[j].set(id,f)}frames++;
  }
 }
 console.log(JSON.stringify({humans:n,frames,cues:cues.size,baselineBytes:bytes[0],candidateBytes:bytes[1],extraPct:100*(bytes[1]/bytes[0]-1),baselineSimulationMs:stepCost[0],candidateSimulationMs:stepCost[1],exactGameplay:true}));
}
