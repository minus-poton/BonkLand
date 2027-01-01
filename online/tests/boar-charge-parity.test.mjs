import assert from 'node:assert/strict';
import fs from 'node:fs';
const filename=new URL('./generated-test-runtime.mjs',import.meta.url);
const source=fs.readFileSync(filename,'utf8');
const anchor=' return {netObjects:(within,viewer)=>';
const probe=`auditBoar(spec){
  tiles.fill(0);left=topRow=0;time=10;items.length=loot.length=0;
  for(const q of units)q.hp=0;
  const o=actors.find(x=>x.id===boar),k={id:king,r:87,hp:12};
  actors=spec.near?[o,k]:[o];
  Object.assign(o,{x:spec.x,y:spec.y,a:spec.a,state:'windup',until:time,ready:time,t:time});
  if(spec.near)Object.assign(k,{x:spec.x+900,y:spec.y,hp:12});
  if(spec.wall)tiles[(spec.cell??32)*W+(spec.cell??32)]=6;
  const initial=spec.wall?safe(o):true;
  let invalid=0;
  for(let i=0;i<spec.rate&&['windup','charge'].includes(o.state);i++){
    time+=1/spec.rate;charge(o,1/spec.rate);
    if(!safe(o))invalid++;
  }
  return {travel:o.travel,state:o.state,invalid,initial,hp:o.hp===Infinity?'infinite':o.hp,ready:o.ready-time,until:o.until-time};
 },`;
assert.equal(source.split(anchor).length,2,'test fixture anchor');
const api='return {step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,';
assert.equal(source.split(api).length,2,'test export anchor');
const fixture=source.replace(anchor,' return {'+probe+'netObjects:(within,viewer)=>').replace(api,'return {auditBoar:spec=>wild.auditBoar(spec),step:dt=>stepMatch(dt),snapshot,input,command,inspect,testGrant,arrangeDuel,');
const {makeMatch}=await import('data:text/javascript;base64,'+Buffer.from(fixture).toString('base64'));
const g=makeMatch(19,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'frontliner'}]});
const records=[];
function record(name,actual,predicate){records.push({name,pass:predicate(actual),actual})}
for(const rate of [30,60,120]){
 for(const near of [false,true]){
  const a=g.auditBoar({x:1800,y:1800,a:0,near,rate});
  record('open-'+rate+'-'+near,a,x=>Math.abs(x.travel-560)<1e-6&&x.state==='idle'&&x.hp==='infinite'&&x.invalid===0&&Math.abs(x.ready-5)<1e-6);
 }
 const direct=g.auditBoar({x:1560,y:1600,a:5.6450493,wall:true,cell:20,rate});
 record('historical-body-corner-'+rate,direct,v=>v.initial&&v.invalid===0&&v.state==='stun'&&v.travel>0&&v.travel<560&&Math.abs(v.until-2)<1e-6);
 for(const direction of [0,Math.PI/4,Math.PI/2,3*Math.PI/4,Math.PI,5*Math.PI/4,3*Math.PI/2,7*Math.PI/4]){
  const a=g.auditBoar({x:2600-Math.cos(direction)*310,y:2600-Math.sin(direction)*310,a:direction,wall:true,rate});
  record('wall-'+rate+'-'+direction,a,x=>x.initial&&x.state==='stun'&&x.travel<560&&x.invalid===0&&Math.abs(x.ready-5)<1e-6&&Math.abs(x.until-2)<1e-6);
 }
 for(const a of [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4]){
  for(const sign of [-1,1]){
   for(const tangent of [39,44,55,65,75]){
    const x=2600-Math.cos(a)*310-sign*Math.sin(a)*tangent,y=2600-Math.sin(a)*310+sign*Math.cos(a)*tangent;
    const b=g.auditBoar({x,y,a,wall:true,rate});
    record('corner-'+rate+'-'+a+'-'+sign+'-'+tangent,b,v=>v.initial&&!v.invalid&&['stun','idle'].includes(v.state)&&v.hp==='infinite');
   }
  }
 }
}
const failed=records.filter(x=>!x.pass);
console.log(JSON.stringify({total:records.length,passed:records.length-failed.length,failed,records},null,2));
if(!process.argv.includes('--record-baseline'))assert.equal(failed.length,0,'boar regression');
