import assert from 'node:assert/strict';
import {makeMatch} from './generated-test-runtime.mjs';
const g=makeMatch(10991,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'jackpot'}],names:['A','B'],mapId:'crater',mapEpoch:'a'.repeat(32)});
let checks=0;const ck=(v,m)=>{assert(v,m);checks++};
ck(g.mapFor('a').mapId==='crater','actual map');ck(g.testCraterCapture('a'),'controlled position before real bite');
g.step(1/60);
let a=g.view('a'),b=g.view('b');
const escapes=v=>v.craterActors.find(x=>x.ownEscape)?.ownEscape;
ck(a.self.capture?.kind==='rex'&&escapes(a)?.clicks===0,'real authoritative bite holds player');
ck(!b.self.capture&&!escapes(b)&&!b.actors.some(x=>x.id===a.self.id),'no opponent capture progress or victim identity');
const attack={kind:'input',seq:1,x:1,y:0,attack:true,point:{x:a.self.x+200,y:a.self.y},pointerRev:0};
ck(g.submit('a',attack).status==='blocked'&&g.view('a').self.lastSeq===1,'normal input consumed and blocked');
ck(!g.submit('a',{kind:'escape',seq:2,target:'f1'}).received,'forged target denied');
ck(g.submit('b',{kind:'escape',seq:1}).status==='blocked','other authenticated actor cannot escape');
for(let i=0;i<18;i++){
 const seq=i+2;
 ck(g.submit('a',{kind:'escape',seq}).status==='processed','valid escape press '+i);
 ck(!g.submit('a',{kind:'escape',seq}).received,'duplicate rejected '+i);
 ck(escapes(g.view('a'))?.clicks===i+1,'atomic count '+i);
}
ck(g.view('a').craterActors.some(x=>x.state==='release'&&x.ownEscape?.clicks===18),'true release animation');
ck(g.submit('a',{kind:'escape',seq:20}).status==='blocked','no additional progress');
for(let t=0;t<90;t++)g.step(1/60);
a=g.view('a');ck(!a.self.capture&&a.self.inv>=1.8&&!escapes(a),'native landing plus immunity');
console.log(JSON.stringify({checks,actualNativeCraterEngine:true,controlledCaptureFixture:true}));
