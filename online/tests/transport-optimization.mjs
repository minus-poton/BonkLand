import assert from 'node:assert/strict';
import {makeMatch} from '../server/server-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
import {BonkOnlineClient} from '../client/bonk-online-client.mjs';
const heroIds=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
const totals=[];
const enc=v=>Buffer.byteLength(JSON.stringify(v));
for(const n of [2,10]){
 const match=makeMatch(10991,{humans:Array.from({length:n},(_,i)=>({id:'p'+i,hero:heroIds[i],name:'QA'+i}))});
 const prev=new Map(),a=new Map(),b=new Map(),seqs=new Map();let raw=0,newBytes=0,frames=0,keys15=0,keys30=0,commands=Array(n).fill(0);let t0=performance.now();
 for(let tick=0;tick<3600;tick++){
  if(tick%6===0)for(let i=0;i<n;i++){
   const id='p'+i,frame=match.view(id),own=frame.self,foe=frame.actors.find(q=>q.hp>0),x=foe?.x??own.x+100*Math.cos(tick*.01+i),y=foe?.y??own.y+100*Math.sin(tick*.01+i),angle=Math.atan2(y-own.y,x-own.x);
   const seq=++commands[i];match.submit(id,{kind:'input',seq,pointerRev:seq,x:Math.sign(Math.cos(angle)),y:Math.sign(Math.sin(angle)),attack:!!foe,point:{x:Math.max(0,Math.min(6880,x)),y:Math.max(0,Math.min(4640,y))}});
   if(tick%60===0){const seq=++commands[i];match.submit(id,{kind:'command',seq,pointerRev:seq,type:['dash','Q','E'][Math.floor(tick/60)%3],point:{x:Math.max(0,Math.min(6880,x)),y:Math.max(0,Math.min(4640,y))}})}
  }
  match.step(1/60);
  if(tick%4!==0)continue;
  for(let i=0;i<n;i++){
   const id='p'+i,state=match.view(id),seq=(seqs.get(id)||0)+1;seqs.set(id,seq);
   const p15=makeDelta(prev.get(id),state,seq,15),p30=makeDelta(prev.get(id),state,seq,30);
   keys15+=p15.kind==='keyframe';keys30+=p30.kind==='keyframe';raw+=enc(p15);newBytes+=enc(p30);
   a.set(id,applyDelta(a.get(id),p15));b.set(id,applyDelta(b.get(id),p30));
   assert.deepEqual(a.get(id).state,b.get(id).state);assert.deepEqual(b.get(id).state,state);prev.set(id,state);frames++;
  }
 }
 totals.push({humans:n,frames,keys15,keys30,baselineBytes:raw,candidateBytes:newBytes,savingsPct:Math.round(10000*(1-newBytes/raw))/100,seconds:(performance.now()-t0)/1000});
}
globalThis.WebSocket={OPEN:1};const sent=[];const client=new BonkOnlineClient({baseUrl:'https://example.invalid',storage:null});
client.phase='playing';client.decoder={state:{self:{}}};client.socket={readyState:1,send:raw=>sent.push(JSON.parse(raw))};
const v={x:1,y:0,attack:false,point:{x:10,y:20}};
for(let i=0;i<600;i++)client.input(v,{immediate:true});
assert.equal(sent.length,1);client.input({...v,attack:true},{immediate:true});client.input({...v,attack:false},{immediate:true});client.input(v,{newPointer:true,immediate:true});client.neutralize();client.neutralize();
assert.deepEqual(sent.map(m=>[m.x,m.attack,m.pointerRev]),[[1,false,1],[1,true,1],[1,false,1],[1,false,2],[0,false,2]]);
console.log(JSON.stringify({projection:totals,duplicateProbe:{identicalCalls:600,wireInputMessages:1,edgesAfterProbe:4,notes:'Intent-only duplicate suppression; not representative of continuous mouse movement or a billing forecast.'}},null,2));
