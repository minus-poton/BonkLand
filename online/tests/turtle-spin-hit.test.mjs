import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const hook=`testTurtleSpin:()=>{
 const q=units.find(q=>ctrl(q)?.id==='a'),other=units.find(q=>ctrl(q)?.id==='b'),o=wild.targets().find(o=>o.id==='turtle'&&o.hp)
 if(!o)throw Error('missing true turtle')
 tiles.fill(0);left=topRow=0;time=10;loot.length=0;items=[]
 for(const u of units)Object.assign(u,{hp:0,x:800,y:800,rexHold:null,inv:0})
 Object.assign(q,{x:2300,y:2400,hp:maxHp(q),act:1,inv:0})
 Object.assign(other,{x:2440,y:2400,hp:maxHp(other),act:1,inv:0})
 const actors=wild.targets();actors.splice(0,actors.length,o)
 Object.assign(o,{id:'turtle',volcanic:true,x:2400,y:2400,a:0,hp:15,r:100,state:'idle',t:10,turn:99,remove:false})
 wild.damage(o,q);const spinStart=o.t,firstHeading=o.a,initialSeen=o.seen
 time=10.2;wild.damage(o,other);
 const windup={start:o.t,heading:o.a,hp:o.hp,seenSame:o.seen===initialSeen}
 time=10.7;wild.tick(.01);const activeSeen=o.seen;const launched=activeSeen.has(other)
 time=10.8;wild.damage(o,q);
 const active={start:o.t,heading:o.a,hp:o.hp,seenSame:o.seen===activeSeen,previousContact:o.seen.has(other),launched}
 time=12.26;wild.tick(.01);const completed=o.state
 time=13;wild.damage(o,q);const next={state:o.state,start:o.t,hp:o.hp}
 loot.length=0;o.hp=1;wild.damage(o,q);const death={state:o.state,hp:o.hp,loot:loot.length};wild.damage(o,q);death.repeat=loot.length
 return {spinStart,firstHeading,windup,active,completed,next,death}
},`
for(const [label,file] of [['baseline',process.argv[2]],['fixed',process.argv[3]]]){
 const s=readFileSync(resolve(file),'utf8'),anchor='testCraterCapture:id=>'
 assert.equal(s.split(anchor).length,2)
 const {makeMatch}=await import('data:text/javascript;base64,'+Buffer.from(s.replace(anchor,()=>hook+anchor)).toString('base64'))
 const g=makeMatch(10991,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'jackpot'}],names:['A','B'],mapId:'crater',mapEpoch:'a'.repeat(32)})
 const r=g.testTurtleSpin()
 assert.equal(r.spinStart,10);assert.equal(r.windup.hp,13);assert.equal(r.active.hp,12);assert.equal(r.next.hp,11)
 assert.equal(r.death.hp,0);assert.equal(r.death.state,'dead');assert.equal(r.death.loot,26);assert.equal(r.death.repeat,26)
 if(label==='fixed'){
  assert.equal(r.windup.start,10);assert.equal(r.windup.heading,r.firstHeading);assert(r.windup.seenSame)
  assert.equal(r.active.start,10);assert(r.active.seenSame&&r.active.previousContact&&r.active.launched)
  assert.equal(r.completed,'idle');assert.equal(r.next.start,13);assert.equal(r.next.state,'spin')
 }else{assert.equal(r.windup.start,10.2);assert.equal(r.active.start,10.8);assert.equal(r.completed,'spin');assert(!r.active.seenSame)}
 console.log(JSON.stringify({label,...r}))
}
