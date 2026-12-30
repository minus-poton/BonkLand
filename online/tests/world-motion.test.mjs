import assert from 'node:assert/strict'; import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../client/online-render.js',import.meta.url),'utf8');
const C=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),Math,Number,Map,Set,arrows:[]});
vm.runInContext(s.slice(s.indexOf('const onlinePlayback='),s.indexOf('const onlineEl='))+'\nthis.api={reset:onlinePlaybackReset,frame:onlinePlaybackFrame,bombs:onlinePresentBombs,blades:onlinePresentBlades,neutral:onlinePresentNeutral,ropes:onlinePresentRopes,step:onlinePlaybackStep};',C);const {api}=C;
const bomb=(extra={})=>({id:'b',kind:3,x:100,y:100,angle:0,speed:330,air:true,primed:false,flight:.65,age:.2,...extra});
const blade=(extra={})=>({id:'s',x:100,y:100,a:0,t:0,travel:20,boost:false,...extra});
const self={id:'self',x:0,y:0,life:0,form:null};
const frame=(t,bombs=[],blades=[])=>({time:t,self,actors:[],projectiles:[],items:bombs,blades});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b]);let checks=0;
function ck(test){test();checks++}
let a=bomb(),z=bomb({x:122,age:.2+1/15});
api.reset();api.frame(frame(1,[a]),1000);api.frame(frame(1+1/15,[z]),1067);
ck(()=>near(api.bombs([z],1+1/30)[0].x,111));ck(()=>near(api.bombs([z],1+1/30)[0].age,.2+1/30));ck(()=>near(api.bombs([z],2)[0].x,122));ck(()=>near(api.bombs([z],.9)[0].x,100));
a=bomb({primed:true,speed:0,flight:.85,age:.25});z=bomb({x:109.9,age:.03});
api.reset();api.frame(frame(1,[a]),1000);api.frame(frame(1.06,[z]),1060);
ck(()=>{const q=api.bombs([z],1.02)[0];assert.ok(q.primed);near(q.x,100);near(q.age,.27);});
ck(()=>{const q=api.bombs([z],1.045)[0];assert.equal(q.primed,false);near(q.x,104.95);near(q.age,.015);});
ck(()=>{const q=api.bombs([z],1.06)[0];near(q.x,109.9);near(q.age,.03);});
a=bomb({age:.25});z=bomb({angle:Math.PI,age:.03,x:100});
api.reset();api.frame(frame(1,[a]),1000);api.frame(frame(1.06,[z]),1060);
ck(()=>{const q=api.bombs([z],1.015)[0];near(q.x,104.95);near(q.angle,0);near(q.age,.265);});
ck(()=>{const q=api.bombs([z],1.03)[0];near(q.x,109.9);near(q.angle,Math.PI);near(q.age,0);});
ck(()=>{const q=api.bombs([z],1.045)[0];near(q.x,104.95);near(q.angle,Math.PI);near(q.age,.015);});
ck(()=>near(api.bombs([z],1.06)[0].x,100));
z=bomb({angle:Math.PI,age:.03,x:95,y:103});api.reset();api.frame(frame(1,[a]),1000);api.frame(frame(1.06,[z]),1060);
ck(()=>{const q=api.bombs([z],1.03)[0];near(q.x,97.5);near(q.y,101.5);}); // inconsistent kinematics: no invented turn
api.frame(frame(1.12,[]),1120);
ck(()=>assert.equal(api.bombs([],1.03).length,0));
ck(()=>assert.equal(vm.runInContext('onlinePlayback.bombs.size',C),0));
z=bomb({x:900,age:.35});api.frame(frame(1.18,[z]),1180);
ck(()=>near(api.bombs([z],1.12)[0].x,900)); // reappearance does not trail hidden sample
a=blade();z=blade({x:145.3333333333333,travel:65.3333333333333});
api.reset();api.frame(frame(1,[],[a]),1000);api.frame(frame(1+1/15,[],[z]),1067);
ck(()=>near(api.blades([z],1+1/30)[0].x,122.6666666666666));
ck(()=>near(api.blades([z],1+1/30)[0].travel,42.6666666666666));
api.frame(frame(1+2/15,[],[]),1133);ck(()=>assert.equal(api.blades([],1.05).length,0));ck(()=>assert.equal(vm.runInContext('onlinePlayback.blades.size',C),0));
api.reset();ck(()=>assert.equal(vm.runInContext('onlinePlayback.bombs.size+onlinePlayback.blades.size',C),0));

const boss=(extra={})=>({id:'boar',kind:'wild-boar',x:100,y:100,a:0,state:'charge',t:1,until:2,hp:1,fruit:[],...extra});
const rope=(extra={})=>({id:'rope',x:100,y:100,sx:4,sy:22,visualY:28,...extra});
let ba=boss(),bz=boss({x:146.6666667}),ra=rope(),rz=rope({x:120,y:110,sx:24,sy:12});
api.reset();api.frame({...frame(1),neutral:[ba],ropes:[ra]},1000);api.frame({...frame(1+1/15),neutral:[bz],ropes:[rz]},1067);
ck(()=>near(api.neutral([bz],1+1/30)[0].x,123.33333335));
ck(()=>near(api.ropes([rz],1+1/30)[0].x,110));ck(()=>near(api.ropes([rz],1+1/30)[0].sx,14));
ck(()=>{const tree={kind:'fruit-tree',id:'tree',fruit:[{start:1.2}]};assert.equal(api.neutral([tree],1.1)[0].fruit.length,0);assert.equal(api.neutral([tree],1.3)[0].fruit.length,1)});
api.frame({...frame(1.12),neutral:[],ropes:[]},1120);
ck(()=>assert.equal(api.neutral([],1.03).length,0));ck(()=>assert.equal(api.ropes([],1.03).length,0));
ck(()=>assert.equal(vm.runInContext('onlinePlayback.neutral.size+onlinePlayback.ropes.size',C),0));
console.log(JSON.stringify({checks,phaseReset:true,reversal:true,ambiguousFallback:true,visibility:true,noExtrapolation:true,neutral:true,rope:true,fruit:true}));
