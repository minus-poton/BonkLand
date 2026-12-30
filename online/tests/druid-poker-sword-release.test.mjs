import assert from 'node:assert/strict';
import {makeMatch} from './generated-test-runtime.mjs';
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++};
const setup=(hero='druid',foe='frontliner')=>{
 const g=makeMatch(149,{humans:[{id:'a',hero},{id:'b',hero:foe}]});
 g.arrangeDuel();g.testGrant('a',{fixture:{x:2440,y:2440,inv:0}});g.testGrant('b',{fixture:{x:3440,y:2440,inv:0,stunUntil:20,rootUntil:20}});
 return g;
};
const run=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
for(const combo of [false,true])for(let d=0;d<8;d++){
 const g=setup(),angle=Math.atan2(Math.sin(d*Math.PI/4),Math.cos(d*Math.PI/4));
 g.testGrant('a',{level:6,cores:combo?['druid_bear_form','combo']:['druid_bear_form'],fixture:{morphUntil:0,combo:2,until:10}});
 const st=g.inspect('a').stamina;
 g.command('a',{seq:1,type:'basic',aim:angle});run(g,28);
 const q=g.inspect('a');ok(Math.abs(q.x-2440-80*Math.cos(angle))<.05&&Math.abs(q.y-2440-80*Math.sin(angle))<.05,'free bear leap '+d);
 ok(q.stamina>=st-1e-6&&q.combo===0&&g.validate()===0,'no stamina charge or corrupt combo');
}
for(const [hero,range,radius,mult] of [['druid',480,29,.15],['jackpot',720,41,.225]])for(const angle of [0,Math.PI/4,Math.PI/2,Math.PI]){
 for(const inside of [true,false]){
  const g=setup(hero),d=range+radius+(inside?-.5:.5);
  g.testGrant('a',{held:'sword'});g.testGrant('b',{fixture:{x:2440+Math.cos(angle)*d,y:2440+Math.sin(angle)*d}});
  const hp=g.inspect('b').hp;g.command('a',{seq:1,type:'item',aim:angle});run(g,75);
  ok(hp-g.inspect('b').hp===(inside?Math.round(hp*mult):0),'item sword exact reach '+hero+'/'+angle+'/'+inside);
  ok(!g.inspect('a').held,'consume one sword');
 }
}
for(const c of [0,1,2]){
 const g=setup();g.testGrant('a',{fixture:{combo:c,until:10}});
 g.command('a',{seq:1,type:'basic',aim:0});run(g,22);
 const v=g.view('a'),shots=v.projectiles.filter(a=>a.jadeId===c);
 ok(shots.length>0,'human Druid jade A'+(c+1));
 ok(shots.every(a=>!('jade'in a)&&!('owner'in a)&&!('sx'in a)&&!('sy'in a)),'style only, no hidden origin');
}
for(const [key,id] of [['Q',3],['E',4]]){
 const g=setup();g.command('a',{seq:1,type:key,aim:0});run(g,26);
 ok(g.view('a').projectiles.some(a=>a.jadeId===id),'human Druid jade '+key);
}
const g=setup();g.testGrant('a',{fixture:{x:2440,y:2440}});g.testGrant('b',{fixture:{x:2580,y:2440}});
g.command('a',{seq:1,type:'basic',aim:0});run(g,45);
ok(g.view('a').events.some(e=>e.kind==='jadeImpact'&&e.jadeId===0),'public confirmed jade impact');
const hidden=setup();hidden.testGrant('b',{fixture:{x:2580,y:2440}});hidden.testTile(30,30,5);
hidden.command('a',{seq:1,type:'basic',aim:0});run(hidden,45);
ok(!hidden.view('b').events.some(e=>e.kind==='jadeImpact'&&Number.isInteger(e.jadeId)),'hidden source style stripped');
console.log(JSON.stringify({checks,notes:'Actual server Druid leap, sword boundaries, jade cue only, no hidden origin/style leak; renderer tested separately.'}));
