import assert from 'node:assert/strict';
import {makeMatch} from './generated-test-runtime.mjs';
const baselineArg=process.argv.find(x=>x.startsWith('--base='));
const baseline=baselineArg?(await import(baselineArg.slice(7))).makeMatch:null;
let checks=0;const ok=(v,message)=>{assert.ok(v,message);checks++};
const step=(g,t)=>{for(let i=0;i<Math.round(t*60);i++)g.step(1/60)};
function setup(make,hero='poker-man',target='frontliner'){const g=make(18,{humans:[{id:'a',hero},{id:'b',hero:target}]});g.arrangeDuel();let seq={a:0,b:0};function cmd(id,type,p){const n=++seq[id];return g.submit(id,{kind:'command',seq:n,pointerRev:n,type,point:p||{x:id==='a'?2570:2500,y:2440}})}return {g,cmd};}
function poker(make,suit,armed,core=true,wait=0){
 const {g,cmd}=setup(make);g.testGrant('a',{level:6,cores:core?['ambush']:[],fixture:{pokerSuit:suit}});
 g.testGrant('b',{fixture:{hp:100,rootUntil:10,stunUntil:10,inv:0}});
 if(armed){ok(cmd('a','dash',{x:2300,y:2440}).status==='processed','real dash');step(g,.3)}
 if(wait)step(g,wait);
 const a=g.inspect('a'),point={x:a.x+75,y:a.y};g.testGrant('b',{fixture:point});
 const before=g.inspect('b').hp;ok(cmd('a','E',point).status==='processed','E accepted '+suit);step(g,.9);
 const dealt=before-g.inspect('b').hp;
 g.testGrant('b',{fixture:{...point,hp:100,inv:0}});
 ok(cmd('a','basic',point).status==='processed','next basic accepted');step(g,.65);
 return {dealt,next:100-g.inspect('b').hp};
}
for(const suit of ['heart','diamond']){
 const control=poker(makeMatch,suit,true,false),active=poker(makeMatch,suit,true,true),idle=poker(makeMatch,suit,false,true),expired=poker(makeMatch,suit,true,true,1.6);
 ok(active.dealt>control.dealt,'armed skill gets +25% '+suit);
 ok(idle.dealt===control.dealt&&expired.dealt===control.dealt,'no bonus before/after window '+suit);
 ok(active.next===control.next,'next basic cannot reuse spent buff '+suit);
 if(baseline){const old=poker(baseline,suit,true,true);ok(old.dealt===control.dealt,'reproduced before patch');console.log(JSON.stringify({suit,old,active,control,idle,expired}))}
 else console.log(JSON.stringify({suit,active,control,idle,expired}));
}
for(const skill of ['Q','E']) for(const target of ['pirate','frontliner','windwalker','swordsman']){
 const {g,cmd}=setup(makeMatch,'druid',target);g.testGrant('a',{level:6,cores:['druid_bear_form']});g.testGrant('b',{fixture:{x:2565,y:2440}});
 const a0=g.inspect('a').hp,b0=g.inspect('b').hp;
 cmd('a',skill);step(g,skill==='Q'?.22:.67);cmd('b','basic');step(g,skill==='Q'?.24:.30);
 ok(g.inspect('b').hp<b0 && g.inspect('b').act===6,'bear stun actually interrupts '+skill+'/'+target);
 ok(g.inspect('a').hp===a0,'no late enemy damage during stun '+skill+'/'+target);
}
for(const v of [-1,NaN,Infinity,-Infinity]){
 const {g}=setup(makeMatch,'frontliner','frontliner');const before=g.inspect('b').hp;
 ok(!g.testDamage('a','b',v),'invalid direct damage rejected');ok(g.inspect('b').hp===before,'HP unchanged');
 g.testItemDamage('b',v);ok(g.inspect('b').hp===before,'invalid item damage rejected');
 const pre=g.inspect('a');ok(!g.testAngle('a',v===-1?NaN:v),'invalid angle denied');ok(g.inspect('a').angle===pre.angle,'angle unchanged');
}
function concurrentAim(make,aimAngle,secondAngle){
 const {g,cmd}=setup(make);g.testGrant('b',{fixture:{x:2700,y:2700,stunUntil:5,rootUntil:5}});
 const a=g.inspect('a'),point=ang=>({x:a.x+150*Math.cos(ang),y:a.y+150*Math.sin(ang)});
 const near=(x,y)=>Math.abs(Math.atan2(Math.sin(x-y),Math.cos(x-y)))<1e-8;
 cmd('a','E',point(0));step(g,.1);cmd('a','basic',point(aimAngle));step(g,5/60);
 g.submit('a',{kind:'input',seq:3,pointerRev:3,x:0,y:0,attack:false,point:point(secondAngle)});step(g,5/60);
 const before=g.inspect('a');step(g,5/60);
 const projectiles=g.view('a').projectiles;const basic=projectiles.find(p=>p.move.pokerCard==='basic'),heart=projectiles.find(p=>p.move.pokerCard==='heart');
 return {basic:basic&&near(basic.angle,aimAngle),heart:heart&&near(heart.angle,secondAngle),kept:near(before.angle,aimAngle)};
}
for(const [aimAngle,secondAngle] of [[-Math.PI/2,Math.PI],[Math.PI/2,0],[0,-Math.PI/2],[Math.PI,Math.PI/2]]){
 const v=concurrentAim(makeMatch,aimAngle,secondAngle);ok(v.basic&&v.heart&&v.kept,'concurrent volley retains basic heading without locking E');
 if(baseline){const old=concurrentAim(baseline,aimAngle,secondAngle);ok(!old.basic&&old.heart&&!old.kept,'baseline reproduces direction overwrite')}
}
console.log(JSON.stringify({result:'PASS',checks}));
