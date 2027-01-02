import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const anchor='testCraterCapture:id=>'
const hook=`testRexStats:()=>({time,rage:crater.projectFor({includeActor:()=>true,includeMeteor:()=>false}).actors.filter(o=>o.kind==='rex'),deaths:units.reduce((n,q)=>n+q.profile.deaths,0),held:units.filter(q=>crater.held(q)).length,invalid:units.filter(q=>q.hp&&(!safe(q)||!Number.isFinite(q.stamina)||q.stamina<-.01||q.stamina>maxStamina(q)+.01)).length}),`
for(const [label,file] of [['baseline',process.argv[2]],['candidate',process.argv[3]||new URL('./generated-test-runtime.mjs',import.meta.url).pathname]]){
 const s=readFileSync(resolve(file),'utf8');assert.equal(s.split(anchor).length,2);
 const {makeMatch}=await import('data:text/javascript;base64,'+Buffer.from(s.replace(anchor,()=>hook+anchor)).toString('base64'))
 for(const seed of [10991,85108,73]){
  const g=makeMatch(seed,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'jackpot'}],names:['A','B'],mapId:'crater',mapEpoch:'a'.repeat(32)})
  const events=new Set(),totals={rage:0,bite:0,chew:0,release:0};let maxHeld=0,last;
  for(let i=0;i<10800;i++){g.step(1/60);if(i%15===0){last=g.testRexStats();assert.equal(last.invalid,0);maxHeld=Math.max(maxHeld,last.held);for(const o of last.rage){if(!(o.state in totals))continue;const k=o.id+':'+o.state+':'+o.t;if(!events.has(k)){events.add(k);totals[o.state]++}}}}
  last=g.testRexStats();assert.equal(last.invalid,0);assert(Math.abs(last.time-180)<.001);
  console.log(JSON.stringify({label,seed,time:last.time,totals,maxHeld,deaths:last.deaths,invalid:last.invalid}));
 }
}
