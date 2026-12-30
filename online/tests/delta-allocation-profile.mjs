import assert from 'node:assert/strict';
import {makeMatch} from '../server/server-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
import {makeDelta as oldDelta} from './view-delta-baseline.mjs';
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman'];
for(const n of [2,10]){
 const game=makeMatch(10991,{humans:heroes.slice(0,n).map((hero,i)=>({id:'p'+i,hero,name:'QA'+i}))});
 const old=new Map(),seqs=new Map(),decoder=new Map();let frames=0,bytes=0,oldMs=0,newMs=0,projectMs=0,stepsMs=0;
 for(let tick=0;tick<3600;tick++){
  if(tick%6===0)for(let i=0;i<n;i++){const id='p'+i,v=game.view(id),q=v.self,f=v.actors.find(x=>x.hp>0),x=f?.x??q.x+100*Math.cos(tick*.01+i),y=f?.y??q.y+100*Math.sin(tick*.01+i),a=Math.atan2(y-q.y,x-q.x),seq=(seqs.get(id)||0)+1;seqs.set(id,seq);game.submit(id,{kind:'input',seq,pointerRev:seq,x:Math.sign(Math.cos(a)),y:Math.sign(Math.sin(a)),attack:!!f,point:{x:Math.max(0,Math.min(6880,x)),y:Math.max(0,Math.min(4640,y))}});}
  let t=performance.now();game.step(1/60);stepsMs+=performance.now()-t;
  if(tick%4)continue;
  for(let i=0;i<n;i++){const id='p'+i,p=old.get(id);t=performance.now();const v=game.view(id);projectMs+=performance.now()-t;const seq=1+tick/4;let a,b;
   if((i+seq)%2){t=performance.now();a=oldDelta(p,v,seq,30);oldMs+=performance.now()-t;t=performance.now();b=makeDelta(p,v,seq,30);newMs+=performance.now()-t}
   else{t=performance.now();b=makeDelta(p,v,seq,30);newMs+=performance.now()-t;t=performance.now();a=oldDelta(p,v,seq,30);oldMs+=performance.now()-t}
   assert.equal(JSON.stringify(a),JSON.stringify(b));const d=applyDelta(decoder.get(id),b);assert.deepEqual(d.state,v);decoder.set(id,d);old.set(id,v);frames++;bytes+=Buffer.byteLength(JSON.stringify(b));
  }
 }
 console.log(JSON.stringify({humans:n,frames,bytes,oldMs,newMs,projectMs,stepsMs,deltaSavingsPct:100*(1-newMs/oldMs),exactWire:true}));
}
