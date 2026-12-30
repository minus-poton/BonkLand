import fs from 'node:fs';import {makeMatch} from './generated-test-runtime.mjs';
const cases=[];
for(const hero of ['frontliner','windwalker','swordsman','jackpot'])for(let phase=0;phase<4;phase++){
 const g=makeMatch(19,{humans:[{id:'a',hero},{id:'b',hero:'frontliner'}]});g.arrangeDuel();
 const map=g.mapFor('a'),roster=g.view('a').scoreboard.map(row=>({id:row.id,name:row.name,hero:row.hero,kind:row.id==='f0'||row.id==='f1'?'human':'bot'}));
 let seq=0,lastSeq=0,dashed=false;const frames=[],lost=[];
 for(let n=0;n<=64;n++){
  if(n===6+phase)g.command('a',{seq:++seq,type:'basic',aim:0});
  if(!dashed&&n===6+phase+5){g.command('a',{seq:++seq,type:'dash',aim:Math.PI/2});dashed=true}
  if(n%4===0){const f=g.view('a');const events=f.events.filter(e=>e.seq>lastSeq);lastSeq=Math.max(lastSeq,...events.map(e=>e.seq));for(const e of events)if(e.actor==='f0'&&e.actionId!==f.self.actionId&&['slash','heroSound'].includes(e.kind))lost.push(e.seq);
   frames.push({arrival:1000*f.time+40+[0,11,-9,7][(n/4)%4],f,events});}
  g.step(1/60);
 }
 cases.push({hero,phase,map,roster,frames,lost});
}
fs.writeFileSync(process.argv[2],JSON.stringify(cases));console.log(JSON.stringify({cases:cases.length,confirmedLostCues:cases.reduce((a,c)=>a+c.lost.length,0)}));
