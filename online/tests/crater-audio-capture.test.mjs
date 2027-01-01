import assert from 'node:assert/strict';import fs from 'node:fs';
import {makeMatch} from './generated-test-runtime.mjs';
const g=makeMatch(10991,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'jackpot'}],names:['a','b'],mapId:'crater',mapEpoch:'a'.repeat(32)});
let checks=0;const ck=(v,m)=>{assert(v,m);checks++};const frames=[];
ck(g.testCraterCapture('a'),'controlled native setup');g.step(1/60);
const cue=(v,k)=>v.events.filter(e=>e.kind==='craterSound'&&e.type===k);
ck(cue(g.view('a'),'bite').length>0,'bite cue victim');ck(cue(g.view('b'),'bite').length>0,'visible boss sound observer');
function collect(label){
 for(const id of ['a','b']){
  const v=g.view(id),own=id==='a';
  frames.push({label,id,frame:{mapEpoch:v.mapEpoch,time:v.time,camX:v.self.x-600,camY:v.self.y-400,left:v.zone.left,topRow:v.zone.topRow,projection:{actors:v.craterActors,meteors:v.craterMeteors}},self:v.self,own});
 }
}
const map=g.mapFor('a');collect('bite');
for(let i=1;i<=18;i++)ck(g.submit('a',{kind:'escape',seq:i}).status==='processed','valid escape');
ck(cue(g.view('a'),'struggle').length===18,'private press cues');ck(cue(g.view('b'),'struggle').length===0,'no observer struggle leak');
let ownLanding=false;
for(let i=0;i<85;i++){g.step(1/60);const a=g.view('a'),b=g.view('b');
 if(a.craterActors.some(o=>Number.isFinite(o.ownEscape?.landingX)&&Number.isFinite(o.ownEscape?.landingY)))ownLanding=true;
 ck(!b.craterActors.some(o=>o.ownEscape),'observer no victim landing/progress');if(i===25||i===63)collect('release');
}
ck(ownLanding,'actual local landing');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({map,frames}));
console.log(JSON.stringify({checks,ownLanding,audioPrivacy:true,actualEngine:true}));
