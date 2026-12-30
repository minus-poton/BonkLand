import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../client/online-render.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('const onlinePlayback='),source.indexOf('const onlineEl='));
const ctx=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),Math,Number,Map,Set,arrows:[]});
vm.runInContext(helper+'\nthis.api={reset:onlinePlaybackReset,frame:onlinePlaybackFrame,step:onlinePlaybackStep,present:onlinePresentActor,projectiles:onlinePresentProjectiles,stats:onlineMotionStats};',ctx);
const {api}=ctx;
const make=(t,x=t*200,extra={})=>({id:'self',x,y:100,a:0,life:0,form:null,actionId:1,t,stride:x/54,walkBlend:1,...extra});
const frame=(t,self=make(t),actors=[],projectiles=[])=>({time:t,self,actors,projectiles});
function run(jitter,fps=60){
 api.reset();const arrivals=[];let last=0;
 for(let i=0;i<300;i++){const t=i/15;last=Math.max(last+1,i*1000/15+25+jitter[i%jitter.length]);arrivals.push({ms:last,f:frame(t)})}
 let j=0,a=null,b=null,arrival=0,oldX=null,newX=null,oldSteps=[],newSteps=[],delays=[],lastTime=-1;
 for(let ms=0;ms<arrivals.at(-1).ms;ms+=1000/fps){
  while(j<arrivals.length&&arrivals[j].ms<=ms){a=b;b=arrivals[j].f;arrival=arrivals[j].ms;api.frame(b,arrival);j++}
  if(!b)continue;
  const f=a?Math.max(0,Math.min(1,(ms-arrival)/Math.max(35,Math.min(100,1000*(b.time-a.time))))):1;
  const old=a?a.self.x+(b.self.x-a.self.x)*f:b.self.x,now=api.step(ms),q={};api.present(q,b.self,now);
  assert.ok(now>=lastTime-1e-6&&now<=b.time+1e-6,'no rewind or extrapolation');lastTime=now;
  if(ms>3000){if(oldX!==null){oldSteps.push(old-oldX);newSteps.push(q.x-newX)}delays.push((b.time-now)*1000)}
  oldX=old;newX=q.x;
 }
 const stats=v=>({n:v.length,zero:v.filter(x=>Math.abs(x)<.00001).length,backwards:v.filter(x=>x<-.00001).length,p95:[...v].sort((a,b)=>a-b)[Math.floor(v.length*.95)],max:Math.max(...v),meanAbsError:v.reduce((sum,x)=>sum+Math.abs(x-200/fps),0)/v.length});
 const result={old:stats(oldSteps),candidate:stats(newSteps),delayMedianMs:[...delays].sort((a,b)=>a-b)[Math.floor(delays.length*.5)],delayMaxMs:Math.max(...delays),motion:api.stats()};
 assert.ok(jitter.length===1?result.candidate.meanAbsError<.1:result.candidate.meanAbsError<result.old.meanAbsError,'movement cadence improved');assert.equal(result.candidate.backwards,0);assert.ok(result.delayMaxMs<=200,'bounded delay');
 return result;
}
const regular=run([0]),irregular=run([0,18,-12,27,-19,2,8,-4,35,-28]),slowRender=run([0,18,-12,27,-19,2,8,-4,35,-28],25);
api.reset();
api.frame(frame(0,make(0),[{...make(0),id:'enemy'}],[{id:'shot',x:0,y:0}]),0);
api.frame(frame(1/15,make(1/15),[],[]),67);const q={};api.present(q,make(1/15),api.step(80));
assert.equal(vm.runInContext('onlinePlayback.tracks.has("enemy")',ctx),false,'drop hidden enemy track immediately');
assert.equal(vm.runInContext('onlinePlayback.shots.size',ctx),0,'drop vanished shot immediately');
api.frame(frame(2/15,make(2/15,1000,{life:1}),[],[]),134);api.present(q,make(2/15,1000,{life:1}),api.step(135));assert.equal(q.x,1000,'respawn does not trail old position');
api.frame(frame(3/15,make(3/15,1170,{life:1,visual:{blinkAt:.2}}),[],[]),200);api.present(q,make(3/15,1170,{life:1,visual:{blinkAt:.2}}),api.step(203));assert.equal(q.x,1170,'blink snaps without crossing space');
api.reset();api.frame(frame(4),0);api.step(1);api.frame(frame(4.0667),67);api.frame(frame(4.1333),67);api.frame(frame(4.2),67);api.frame(frame(4.2667),67);const recovered=api.step(68);assert.ok(recovered>=4.14&&recovered<=4.2667,'burst backlog catch-up bounded');
console.log(JSON.stringify({regular,irregular,slowRender,visibility:'PASS',respawn:'PASS',blink:'PASS',burstRecovery:'PASS'},null,2));
