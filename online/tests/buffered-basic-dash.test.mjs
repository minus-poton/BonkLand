import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMatch} from './generated-test-runtime.mjs';
import {makeMatch as makeProduction} from '../server/server-runtime.mjs';
const baseArg=process.argv.find(x=>x.startsWith('--base='));
const base=baseArg?await import(baseArg.slice(7)):null;
const heroes=['frontliner','assassin','marksman','druid','druid:bear','druid:wolf','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
let checks=0;const rows=[],ok=(v,m)=>{assert.ok(v,m);checks++};
function setup(make,hero,combo=0){
 const [id,form]=hero.split(':'),g=make(19,{humans:[{id:'a',hero:id},{id:'b',hero:'frontliner'}]});g.arrangeDuel();
 if(form)g.testGrant('a',{level:6,cores:['druid_'+form+'_form']});
 g.testGrant('a',{fixture:{combo,until:5,inv:0}});g.testGrant('b',{fixture:{x:2565,y:2440,stunUntil:20,rootUntil:20,inv:0}});
 // Actual wire commands, same aim point and monotonic sequence.
 let seq=0;const cmd=type=>g.submit('a',{kind:'command',seq:++seq,pointerRev:1,type,point:{x:2565,y:2440}});
 const movement=(x,y)=>g.submit('a',{kind:'input',seq:++seq,pointerRev:1,x,y,attack:false,point:{x:2565,y:2440}});
 return {g,cmd,movement};
}
function step(g,t){while(t>1e-9){const s=Math.min(t,1/60);g.step(s);t-=s;}}
const snapshot=g=>({self:g.view('a').self,foe:g.inspect('b'),projectiles:g.view('a').projectiles.map(p=>({id:p.id,move:p.move})),inspect:g.inspect('a')});
for(const hero of heroes)for(const combo of [0,1,2]){
 const {g:control,cmd:cc}=setup(makeMatch,hero,combo);ok(cc('basic').status==='processed','normal cast '+hero);
 const start=control.view('a').self,m=start.move;ok(Number.isFinite(m?.impact),'actual move impact '+hero);
 const tRelease=m.impact+.001;
 step(control,tRelease);const expected=snapshot(control);
 ok(expected.inspect.hit,'basic release fixture '+hero+' '+combo);
 ok(cc('dash').status==='processed'&&control.inspect('a').act===5&&control.inspect('a').stamina===expected.inspect.stamina-1,'normal postimpact dash still immediately legal');
 for(const delay of [0,.08,Math.max(0,m.impact-.005)]){
  const {g,cmd,movement}=setup(makeMatch,hero,combo);cmd('basic');step(g,delay);
  const before=snapshot(g);if(before.inspect.hit)continue;
  movement(0,1);const beforeQueue=snapshot(g),dash=cmd('dash'),after=snapshot(g);
  ok(dash.status==='processed','preimpact dash buffered '+hero+'/'+combo+'/'+delay);
  ok(after.self.stamina===beforeQueue.self.stamina&&after.self.actionId===beforeQueue.self.actionId&&after.inspect.combo===beforeQueue.inspect.combo&&after.inspect.act===beforeQueue.inspect.act&&after.inspect.queue===beforeQueue.inspect.queue,'no early stamina/action/combo/queue change');
  movement(-1,0);ok(cmd('dash').status==='blocked','second request cannot replace first heading or stack');
  movement(0,0);ok(cmd('dash').status==='blocked','third request cannot stack');
  step(g,tRelease-delay);const released=snapshot(g);
  ok(released.inspect.hit&&released.inspect.act===combo+2&&released.inspect.stamina===beforeQueue.inspect.stamina,'committed basic releases before dash');
  ok(released.foe.hp===expected.foe.hp&&released.projectiles.length===expected.projectiles.length,'same authoritative release as no-dash control');
  ok(cmd('dash').status==='blocked','mash during one-tick release hold cannot skip it');
  step(g,1/60+.002);const post=snapshot(g);
  ok(post.inspect.act===5&&Math.abs(post.inspect.stamina-(released.inspect.stamina-1))<1e-8,'one buffered dash autoexecutes');
  ok(Math.abs(post.inspect.angle-Math.PI/2)<1e-8,'dash keeps first requested heading');
  step(g,.3);ok(g.inspect('a').act===1&&Math.abs(g.inspect('a').stamina-post.inspect.stamina)<1e-8,'no second dash');
  rows.push({hero,combo:combo+1,delay,impact:m.impact,status:dash.status,damage:released.foe.hp,autoDash:post.inspect.act,heading:post.inspect.angle});
 }
}
// Rapid combo (basic -> buffered dash -> queued basic) is not an instant-damage loop.
for(const hero of heroes)for(const combo of [0,1,2]){
 const {g,cmd}=setup(makeMatch,hero,combo);cmd('basic');const first=g.view('a').self.move;
 ok(cmd('dash').status==='processed','queued dash');
 step(g,first.impact+.001);ok(g.inspect('a').hit,'first release before dash');
 step(g,1/60+.002);ok(g.inspect('a').act===5,'exactly one auto-dash');
 cmd('basic');step(g,.1);ok(g.inspect('a').act===5,'no immediate basic while early dash '+hero);
 let elapsed=.1;
 while(g.inspect('a').act===5&&elapsed<.3){step(g,1/60);elapsed+=1/60}
 const next=g.view('a').self;ok(next.act>=2&&next.act<=4&&!next.move.hit,'next attack still has windup '+hero);
 ok(elapsed>=.27*.55-1/60-.004,'existing dodge gate preserved');
 const remaining=next.move.impact-next.t;ok(remaining>0,'positive windup '+hero);
 step(g,Math.max(0,remaining-.005));ok(!g.inspect('a').hit,'no instant second impact '+hero);
 ok(cmd('dash').status==='processed','next dash is buffered, not canceling');
 step(g,.006);ok(g.inspect('a').hit,'second impact released at legal time '+hero);
}
// Skill casts and special mobility are unchanged relative to exact unpatched base.
if(base){
 for(const hero of heroes)for(const type of ['Q','E'])for(const early of [0,.08,.5]){
  const run=make=>{const {g,cmd}=setup(make,hero);const cast=cmd(type);step(g,early);const pre=snapshot(g);const dash=cmd('dash');const post=snapshot(g);step(g,.7);const end=snapshot(g);return {cast:cast.status,dash:dash.status,pre:{act:pre.inspect.act,hit:pre.inspect.hit,stamina:pre.inspect.stamina},post:{act:post.inspect.act,hit:post.inspect.hit,stamina:post.inspect.stamina,stompDashDur:post.self.stompDashDur},end:{hp:end.foe.hp,stamina:end.inspect.stamina,act:end.inspect.act,projectiles:end.projectiles.length}}};
  const before=run(base.makeMatch),after=run(makeMatch);
  ok(JSON.stringify(before)===JSON.stringify(after),'Q/E mobility parity '+hero+'/'+type+'/'+early);
  rows.push({hero,type,early,parity:true,dash:after.dash,details:after});
 }

}
for(const status of ['rootUntil','stunUntil','paralyzeUntil']){
 const {g,cmd}=setup(makeMatch,'windwalker');cmd('basic');ok(cmd('dash').status==='processed','buffer accepted');step(g,.05);
 g.testGrant('a',{fixture:{[status]:.2}});step(g,.06);g.testGrant('a',{fixture:{[status]:0}});step(g,.64);
 ok(g.inspect('a').stamina===g.view('a').self.maxStamina&&g.inspect('a').act!==5,'status cancels stale queued input even after expiry '+status);
}
{
 const {g,cmd}=setup(makeMatch,'windwalker');g.testGrant('a',{fixture:{stamina:0,regen:10}});cmd('basic');ok(cmd('dash').status==='blocked','no stamina cannot queue');step(g,.7);ok(g.inspect('a').act!==5,'no phantom dash');
}
{
 const {g,cmd}=setup(makeMatch,'windwalker');cmd('basic');cmd('dash');g.testGrant('a',{fixture:{stamina:0,regen:10}});step(g,.7);ok(g.inspect('a').act!==5,'stamina revalidated before execution');
}
{
 const {g,cmd}=setup(makeMatch,'windwalker');cmd('basic');cmd('dash');g.testGrant('a',{fixture:{contacts:new Set()}});step(g,.7);ok(g.inspect('a').act!==5&&g.inspect('a').stamina===g.view('a').self.maxStamina,'action token replacement cancels');
}
{
 const {g,cmd}=setup(makeMatch,'windwalker');cmd('basic');cmd('dash');g.testDamage('b','a',999);step(g,1.5);ok(g.inspect('a').act!==5,'actual death/respawn never auto-dashes');
}
{
 const {g,cmd}=setup(makeMatch,'windwalker');cmd('basic');cmd('dash');ok(cmd('Q').status==='processed','new Q accepted');step(g,.85);ok(g.inspect('a').act!==5&&g.inspect('a').stamina===g.view('a').self.maxStamina,'new Q clears dash latch');
}
for(const clear of ['input','disconnect']){
 const g=makeProduction(19,{humans:[{id:'a',hero:'windwalker'},{id:'b',hero:'frontliner'}]});const s=g.view('a').self,point={x:s.x+100,y:s.y};
 const cmd=(type,seq)=>g.submit('a',{kind:'command',seq,pointerRev:1,type,point});
 ok(cmd('basic',1).status==='processed'&&cmd('dash',2).status==='processed','production accepted latch');
 if(clear==='input')ok(g.clearInput('a'),'production clearInput');else{ok(g.setConnected('a',false),'production disconnect');ok(g.setConnected('a',true),'production reconnect');}
 step(g,.6);ok(g.view('a').self.stamina===s.stamina&&g.view('a').self.act!==5,'production '+clear+' clears dash');
}
if(process.env.BONK_DASH_PROOF)fs.writeFileSync(process.env.BONK_DASH_PROOF,JSON.stringify({checks,rows},null,2)+'\n');
console.log(JSON.stringify({checks,rows:rows.length,notes:'Actual wire basic press and exact preimpact boundary, stamina/action/combo/queue guards, same damage/shot vs no-dash, captured first heading/one-tick auto dash, skill parity against base when supplied.'}));
