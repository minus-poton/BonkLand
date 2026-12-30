import assert from 'node:assert/strict';
import {makeMatch} from './generated-test-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++};
function setup(){const g=makeMatch(19,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'frontliner'}]});g.arrangeDuel();return g}
const effect=(g,viewer,kind,key='shield')=>g.view(viewer).effects.find(e=>e.key===key&&e.event===kind);
const whitelist=e=>ok(Object.keys(e).sort().join()==='angle,event,id,key,t,x,y','no private subject/seen/life');
let g=setup();g.testTile(32,30,5);
ok(g.testArenaEffect('b','pickup'),'actual pickup');
ok(!g.view('a').actors.some(q=>q.id==='f1'),'actor concealed');
ok(!effect(g,'a','pickup'),'hidden pickup absent for observer');
let own=effect(g,'b','pickup');ok(own,'hidden pickup visible to self');whitelist(own);
g.testArenaEffect('b','use');ok(g.view('b').self.shield>0,'actual shield equipped');
ok(g.testArenaEffect('b','block'),'actual shield block');
ok(!effect(g,'a','hit'),'hidden offset shield block absent');whitelist(effect(g,'b','hit'));
g.testArenaEffect('b','lower');
ok(!effect(g,'a','end'),'hidden shield end absent');ok(effect(g,'b','end'),'self shield end');whitelist(effect(g,'b','end'));
g.testTile(32,30,0);ok(g.view('a').actors.some(q=>q.id==='f1'),'actor appears');
for(const k of ['pickup','hit','end'])ok(!effect(g,'a',k),'hidden-origin '+k+' never backfilled after reveal');
g=setup();g.testArenaEffect('b','pickup');g.testArenaEffect('b','use');g.testArenaEffect('b','block');g.testArenaEffect('b','lower');
let prev=g.view('a');for(const k of ['pickup','hit','end']){ok(effect(g,'a',k),'visible '+k);whitelist(effect(g,'a',k));ok(effect(g,'b',k),'self '+k)}
g.testTile(32,30,5);let curr=g.view('a');ok(!curr.effects.length,'rehide removes old visible FX');const delta=makeDelta(prev,curr,2);ok(delta.entities.effects.remove.length===3,'delta explicitly removes concealed FX');
g.testTile(32,30,0);ok(!g.view('a').effects.length,'reveal does not replay purged FX');ok(g.view('b').effects.length===3,'observer hide never removes self');
g=setup();g.testArenaEffect('b','pickup');g.testTime(.49);ok(!g.view('a').effects.length&&!g.view('b').effects.length,'expired FX never projected');
g=setup();g.testTile(32,30,5);g.testArenaEffect('b','king');let neutral=effect(g,'a','mushroom','mushroom-king');ok(neutral,'public neutral damage stays visible even with hidden attacker');whitelist(neutral);
g=setup();g.testArenaEffect('b','pickup');g.testDamage('a','b',999);g.testTime(.2); // dead life retained until next life, consistent with wireLife
g.testGrant('b',{fixture:{hp:100,act:1,inv:0}});ok(!effect(g,'a','pickup'),'respawn generation discards previous FX');
console.log(JSON.stringify({checks,notes:'Actual arena pickup/use/block/end/neutral damage paths, per observer hide/reveal, delta purge, stale time and life, wire whitelist.'}));
