import fs from 'node:fs';
import {createHash} from 'node:crypto';
const d=new URL('.',import.meta.url),sha=s=>createHash('sha256').update(s).digest('hex');
const root=process.argv[2];
if(!root)throw Error('Crater generator requires pinned source directory');
const source=fs.readFileSync(new URL('crater-runtime-source.js',root),'utf8');
if(sha(source)!=='8aacf372fd750333973fed93c42f3ce9ff964ba7733a2b6913f9489ba94f2199')throw Error('Crater source pin mismatch');
const marker="const crater=createCraterRuntime({headless:typeof window==='undefined'||typeof document==='undefined'})";
function replace(s,a,b){if(s.split(a).length!==2)throw Error('Crater overlay anchor mismatch: '+a.slice(0,150));return s.replace(a,()=>b)}
const factory=replace(source,marker,"const crater=createCraterRuntime({headless:true,isHuman:q=>controlled(q),onCapture:q=>{const c=ctrl(q);if(c){c.x=c.y=0;c.held=false;c.tap=false;clearQueue(q);q.dashAttack=false;q.basicDashPending=null;q.pendingSkill=null}}})");
const overlay=JSON.parse(fs.readFileSync(new URL('crater-overlay.json',root),'utf8'));
for(const [file,expected,test] of [
 ['server-render-runtime.mjs','9ed44037e58f01e49c9c437f4b2f786bd938b43647fd5d4c0e9ce12ad4fc8458',false],
 ['server-render-test-candidate.mjs','ccec3f2bb9e97f1b33722dc4704a0ec05d51aa584f663aeec5b52e964725c958',true]
]){
 const p=new URL(file,d);let s=fs.readFileSync(p,'utf8');
 if(sha(s)!==expected)throw Error('Rebase Crater overlay on exact generated engine: '+file);
 for(const [before,after] of overlay)s=replace(s,before,after.replace('@@CRATER_FACTORY@@',()=>factory));
 if(test)s=replace(s,'view,mapFor,submit,testArenaEffect:',`view,mapFor,submit,testCraterCapture:id=>{const q=units.find(q=>ctrl(q)?.id===id);const o=wild.targets().find(o=>o.id==='rex'&&o.hp);if(!crater.on||!q||!o)return false;
 const other=units.find(v=>v!==q&&ctrl(v));const at={x:o.x+60,y:o.y};if(!safe(at)||!clearPath(o,at))return false;
 Object.assign(q,at,{hp:maxHp(q),inv:0,dead:Infinity});if(other){const pt={x:o.x-100,y:o.y};if(safe(pt))Object.assign(other,pt)}
 Object.assign(o,{state:'bite',t:time-.51,target:q,a:0});return true},testArenaEffect:`);
 fs.writeFileSync(p,s);
}
