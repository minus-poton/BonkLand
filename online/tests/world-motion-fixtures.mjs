import fs from 'node:fs';
const source=fs.readFileSync(new URL('../server/server-runtime.mjs',import.meta.url),'utf8');
const anchor='return Object.freeze({step:dt=>';
if(source.split(anchor).length!==2)throw Error('production fixture anchor changed');
const fixture=`function fixtureMotion(kind){
 tiles.fill(0);items=[];loot.length=0;itemRefill=refill=Infinity;
 const q=units.find(q=>ctrl(q)?.id==='a');for(const v of units.filter(v=>v!==q)){if(ctrl(v)?.id==='b'){Object.assign(v,{x:3000,y:2780,a:0,inv:0,act:1});continue}v.hp=0;v.dead=Infinity}
 Object.assign(q,{x:2600,y:2440,a:0,inv:0,act:1,stamina:maxStamina(q),hp:maxHp(q),shield:0,rootUntil:0,stunUntil:0,paralyzeUntil:0,basicWalkReadyAt:0})
 for(const v of wild.targets())Object.assign(v,{x:6000,y:4000,ready:Infinity,until:Infinity,state:"idle"});
 if(kind==='bomb')items.push({x:q.x+21,y:q.y,kind:3});
 if(kind==='blade')q.held='sword';
}
`;
const runtime=source.replace(anchor,fixture+'return Object.freeze({fixtureMotion,step:dt=>');
const {makeMatch}=await import('data:text/javascript;base64,'+Buffer.from(runtime).toString('base64'));
const cases=[];
for(const kind of ['bomb','blade']){
 const g=makeMatch(42,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'frontliner'}]});
 g.fixtureMotion(kind);
 const map=g.mapFor('a'),roster=g.view('a').scoreboard.map(row=>({id:row.id,name:row.name,hero:row.hero,kind:row.id==='f0'||row.id==='f1'?'human':'bot'}));
 const frames=[];let last=0,n=0;
 function snapshot(){const v=g.view('a');const events=v.events.filter(e=>e.seq>last);last=v.events.at(-1)?.seq||last;frames.push({arrival:n*1000/15,f:{...v,wall:v.time},events});n++}
 snapshot();
 for(let i=1;i<=90;i++){
  if(i===5)g.submit('a',{kind:'command',type:kind==='bomb'?'basic':'item',seq:1,pointerRev:1,point:{x:2800,y:2440}});
  g.step(1/60);if(i%4===0)snapshot();
 }
 const data=frames.map(f=>kind==='bomb'?f.f.items.find(o=>o.kind===3):f.f.blades[0]).filter(Boolean);
 if(!data.some(z=>kind==='bomb'?z.air&&z.speed===330:z.travel>0))throw Error(kind+' did not produce actual flight')
 cases.push({kind,map,roster,frames});
 console.log(kind, JSON.stringify(data.map(o=>({x:o.x,y:o.y,age:o.age,air:o.air,speed:o.speed,flight:o.flight,travel:o.travel,id:o.id}))));
}
fs.writeFileSync(process.argv[2],JSON.stringify(cases))
