import assert from 'node:assert/strict';
import {makeMatch} from './generated-test-runtime.mjs';
const list=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
let checked=0;
for(let i=0;i<6;i++){
 const seed=[17,203,409,997,6031,8067][i],game=makeMatch(seed,{humans:[{id:'a',hero:list[2*i]},{id:'b',hero:list[(2*i+1)%11]}]});
 let r=seed>>>0;const rand=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
 let seq=[0,0],rev=[0,0],actions=0,started=performance.now(),findings=[];
 const ids=['a','b'];
 for(let f=0;f<21600;f++){
  if(f%15===0){for(const [j,id] of ids.entries()){const v=game.view(id);if(!v||v.phase==='ended')continue;const foe=v.actors.filter(a=>a.id!==v.self.id&&a.hp>0).sort((a,b)=>Math.hypot(a.x-v.self.x,a.y-v.self.y)-Math.hypot(b.x-v.self.x,b.y-v.self.y))[0];const a=foe?Math.atan2(foe.y-v.self.y,foe.x-v.self.x):rand()*2*Math.PI;
   const point={x:Math.max(0,Math.min(6880,foe?.x??v.self.x+Math.cos(a)*100)),y:Math.max(0,Math.min(4640,foe?.y??v.self.y+Math.sin(a)*100))};const pointerRev=++rev[j];
   if(v.self.offer?.length&&v.self.offerId){game.submit(id,{kind:'command',type:'pick',seq:++seq[j],pointerRev,point,index:Math.floor(rand()*v.self.offer.length),offerSlot:v.self.offerSlot,offerId:v.self.offerId})}
   const x=rand()<.6?Math.sign(Math.cos(a)):Math.floor(rand()*3)-1,y=rand()<.6?Math.sign(Math.sin(a)):Math.floor(rand()*3)-1;
   game.submit(id,{kind:'input',seq:++seq[j],pointerRev,point,x,y,attack:!!foe||rand()<.1});actions++;
   if(rand()<.44){game.submit(id,{kind:'command',seq:++seq[j],pointerRev,point,type:['Q','E','dash','item','basic'][Math.floor(rand()*5)]});actions++}
  }}
  game.step(1/60);
  if(f%60===0||f===21599){const s=game.snapshot();for(const u of s.units){for(const k of ['x','y','a','hp','stamina','level','xp','kills','deaths','assists'])if(!Number.isFinite(u[k]))findings.push({time:s.time,who:u.i,k,v:u[k]});if(u.hp<0||u.stamina<-.01||u.level<1||u.level>15)findings.push({time:s.time,who:u.i,hp:u.hp,stamina:u.stamina,level:u.level})}if(game.validate())findings.push({time:s.time,invalid:game.validate()});checked++}
  if(findings.length){console.log(JSON.stringify({seed,findings:findings.slice(0,10)}));break}
 }
 const s=game.snapshot();console.log(JSON.stringify({seed,heroA:list[2*i],heroB:list[(2*i+1)%11],time:s.time,actions,findings:findings.length,elapsed:Math.round(performance.now()-started),ranks:s.units.map(u=>[u.hero,u.kills,u.deaths,u.level])}));if(findings.length)process.exitCode=1;
}
console.log(JSON.stringify({checked}));
