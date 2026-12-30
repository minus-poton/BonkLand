import assert from 'node:assert/strict';
import {makeMatch} from '../server/server-runtime.mjs';
import {makeDelta as old} from './view-delta-baseline.mjs';
import {makeDelta as candidate} from '../shared/view-delta.mjs';
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman'];
const g=makeMatch(85108,{humans:heroes.map((hero,i)=>({id:'p'+i,hero,name:'QA'+i}))}),last=new Map(),inputs=[],seq=Array(10).fill(0);
for(let t=0;t<1200;t++){if(t%6===0)for(let i=0;i<10;i++){const id='p'+i,v=g.view(id),q=v.self,f=v.actors.find(x=>x.hp>0),x=f?.x??q.x+100*Math.cos(t*.01+i),y=f?.y??q.y+100*Math.sin(t*.01+i),a=Math.atan2(y-q.y,x-q.x),s=++seq[i];g.submit(id,{kind:'input',seq:s,pointerRev:s,x:Math.sign(Math.cos(a)),y:Math.sign(Math.sin(a)),attack:!!f,point:{x:Math.max(0,Math.min(6880,x)),y:Math.max(0,Math.min(4640,y))}})}g.step(1/60);if(t%4===0)for(let i=0;i<10;i++){const id='p'+i,v=g.view(id),args=[last.get(id),v,t/4+1,30];inputs.push(args);last.set(id,v)}}
const funcs={old,candidate};for(const a of inputs)assert.equal(JSON.stringify(candidate(...a)),JSON.stringify(old(...a)));
const fields=['actors','neutral','items','mushrooms','projectiles','seeds','zones','winds','ropes','props','drops','traps','blades','effects','scoreboard'];let entityComparisons=0,fastPaths=0;
for(const [a,b,seq,period] of inputs){if(!a||seq%period===0)continue;for(const k of fields){if(!Array.isArray(a[k])||!Array.isArray(b[k]))continue;entityComparisons++;if(a[k].length===b[k].length&&a[k].every((v,i)=>v.id===b[k][i].id))fastPaths++}}
for(const f of Object.values(funcs))for(const a of inputs)f(...a);
const times={old:[],candidate:[]};for(let i=0;i<6;i++)for(const k of i%2?['old','candidate']:['candidate','old']){const st=process.cpuUsage();let n=0;for(const a of inputs)n+=!!funcs[k](...a);assert.equal(n,inputs.length);const elapsed=process.cpuUsage(st);times[k].push((elapsed.user+elapsed.system)/1000)}
console.log(JSON.stringify({frames:inputs.length,entityComparisons,fastPaths,mapsAvoided:2*fastPaths,measurement:'process CPU milliseconds',times,median:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,v.sort((a,b)=>a-b).slice(2,4).reduce((a,b)=>a+b,0)/2]))}));
