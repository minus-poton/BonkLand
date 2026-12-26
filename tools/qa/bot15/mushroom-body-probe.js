()=>{
const rows=[],J=jungleFrontHero,check=(id,ok,actual={})=>rows.push({id,ok:!!ok,actual}),radius=arenaBossSize['mushroom-king'].radius;
function reset(hero=J,n=2){
 matchMode='ffa';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;poisonSeeds.length=quakeZones.length=0;bursts=[];resetVfx();
 units=Array.from({length:n},(_,i)=>Object.assign(unit(800+i*600,makeProfile(i?J:hero)),{y:960,inv:0,lastCombat:time,dead:Infinity}));p=units[0];b=units[1];profiles=units.map(q=>q.profile);wild.reset();
 const actors=wild.targets(),m=actors.find(o=>o.id==='mushroom-king'),boar=actors.find(o=>o.id==='wild-boar');
 if(!m||!boar)throw Error('boss missing');
 for(const o of actors){o.x=6800;o.y=5000;o.remove=o!==m&&o!==boar?true:false;}
 Object.assign(m,{x:3200,y:2720,hp:12,remove:false,state:'idle',ready:Infinity,until:Infinity});
 Object.assign(boar,{x:6000,y:4800,hp:Infinity,remove:false,state:'idle',ready:Infinity,until:Infinity});
 p.hp=maxHp(p);p.x=m.x-240;p.y=m.y;b.x=1200;b.y=1600;
 matchMode='practice';
 return {q:p,o:b,m,boar};
}
const step=(fps,sec,fn)=>{for(let i=0;i<Math.round(fps*sec);i++){stepMatch(1/fps);if(fn)fn(i);if(i%8===0)resetVfx()}};
for(const fps of [30,60,90,120,144])for(const dir of Array.from({length:8},(_,i)=>i*Math.PI/4))for(const kind of ['walk','giant','force']){
 const {q,m}=reset();q.x=m.x+Math.cos(dir)*250;q.y=m.y+Math.sin(dir)*250;
 if(kind==='giant'){q.profile.kills=20;q.profile.deaths=1;q.large=time+4;q.launched=new Set()}
 const gap=radius+29*bodyScale(q),speed=kind==='force'?410:140,heading=dir+Math.PI;
 if(kind==='force')action(q,7,.76,heading);let min=Infinity,maxStep=0,old={x:q.x,y:q.y};for(let i=0;i<Math.round(fps*2.4);i++){
  shift(q,heading,speed/fps,kind!=='force');const n=dist(q,m);min=Math.min(min,n);maxStep=Math.max(maxStep,dist(q,old));old={x:q.x,y:q.y};
 }
 check('body '+kind+' '+fps+' '+dir,min>=gap-1e-6&&Math.abs(dist(q,m)-gap)<.01&&maxStep<=speed/fps+1e-6&&safe(q),{gap,min,end:dist(q,m),maxStep});
}
for(const fps of [30,60,120])for(const offset of [-90,-65,65,90]){
 const {q,m}=reset();q.x=m.x-230;q.y=m.y+offset;let min=Infinity,maxStep=0,old={x:q.x,y:q.y};
 for(let i=0;i<Math.round(fps*4);i++){shift(q,0,140/fps,true);min=Math.min(min,dist(q,m));maxStep=Math.max(maxStep,dist(q,old));old={x:q.x,y:q.y}}
 check('slide around '+fps+' '+offset,min>=116-1e-6&&q.x>m.x+100&&maxStep<=140/fps+1e-6&&safe(q),{min,x:q.x,y:q.y,maxStep});
}
for(const fps of [30,60,120])for(const mode of ['dodge','wolf','pull','wall','overlap','ghost','cap','boRelease']){
 const {q,o,m}=reset(mode==='wolf'?druidHero:J);let min=Infinity,travel=0;
 if(mode==='dodge'||mode==='wolf'){
  q.x=m.x-150;q.y=m.y;if(mode==='wolf'){q.profile.level=3;chooseSkill(q,'druid_wolf_form');q.morphUntil=0;requestSkill(q,1,0)}else{action(q,5,.27,0);q.inv=.23}
  step(fps,.9,()=>{min=Math.min(min,dist(q,m))});check(mode+' body '+fps,min>=116-1e-6&&Math.abs(dist(q,m)-116)<.05,{min,end:dist(q,m),hp:q.hp})
 }else if(mode==='pull'){
  q.x=m.x-150;q.y=m.y;o.x=m.x+240;o.y=m.y;action(q,6,.30,Math.PI);q.bearPull={src:o,stop:62,left:.25,distance:328};
  step(fps,.4,()=>{min=Math.min(min,dist(q,m))});check('pull stops '+fps,min>=116-1e-6,{min,end:dist(q,m)})
 }else if(mode==='wall'){
  q.x=m.x-185;q.y=m.y-75;tiles[cell({x:m.x-80,y:m.y-100})]=6;
  for(let i=0;i<fps;i++){shift(q,Math.PI*.13,130/fps,true);min=Math.min(min,dist(q,m))}
  check('wall and King '+fps,safe(q)&&min>=116-1e-6,{min,q:{x:q.x,y:q.y}})
 }else if(mode==='overlap'){
  q.x=m.x-80;q.y=m.y;const old=dist(q,m);
  for(let i=0;i<fps;i++)shift(q,Math.PI,130/fps,true);
  check('overlap can exit '+fps,Math.abs(dist(q,m)-old-130)<.001,{old,end:dist(q,m)})
 }else if(mode==='ghost'){
  const obj={x:m.x-160,y:m.y,kind:3,air:true};for(let i=0;i<fps;i++)shift(obj,0,320/fps);
  check('object unchanged '+fps,Math.abs(obj.x-(m.x+160))<.001,{x:obj.x})
 }else if(mode==='cap'){
  q.x=m.x-140;q.y=m.y-180;
  for(let i=0;i<fps*2;i++){shift(q,0,140/fps,true);min=Math.min(min,dist(q,m))}
  check('cap not physical '+fps,Math.abs(q.x-(m.x+140))<.001&&min>=116,{min,x:q.x})
 }else{
  m.x=2430;m.y=2720;q.x=2500;q.y=m.y;left=31;
  q.x=2500;for(let i=0;i<fps;i++)shift(q,0,140/fps,true);
  check('outside-bo King removed '+fps,Math.abs(q.x-2640)<.001,{x:q.x,safe:safe(q)})
 }
}
for(const fps of [30,60,120])for(const kind of ['bodyAttack','capAttack','release','respawn','bot','boar']){
 const {q,o,m,boar}=reset();
 if(kind==='bodyAttack'||kind==='capAttack'){
  q.x=kind==='bodyAttack'?m.x-116:m.x;q.y=kind==='capAttack'?m.y-205:m.y;
  const aim0=kind==='bodyAttack'?0:Math.PI/2,before=m.hp;attack(q,aim0);step(fps,.72);
  check('one hit '+kind+' '+fps,m.hp===before-1&&dist(q,m)>=116-1e-6,{hp:m.hp,pos:[q.x,q.y]});
 }else if(kind==='release'){
  q.x=m.x-116;q.y=m.y;
  for(let k=0;k<12;k++){action(q,2,.52,0);wild.melee(q,86,1.2,0)}
  const drops=loot.length;for(let i=0;i<fps*2;i++)shift(q,0,140/fps,true);
  check('death releases '+fps,m.hp===0&&q.x>m.x+150&&drops>=21,{hp:m.hp,x:q.x,drops});
 }else if(kind==='respawn'){
  const oldRand=Math.random;const col=Math.floor(m.x/T),row=Math.floor(m.y/T);
  Math.random=(()=>{let i=0;return ()=>((i++%2===0)?(col+.25)/W:(row+.25)/H)})();
  try{q.hp=0;revive(q)}finally{Math.random=oldRand}
  check('respawn legal '+fps,q.hp>0&&safe(q)&&dist(q,m)>=116-1e-6,{x:q.x,y:q.y,dist:dist(q,m)})
 }else if(kind==='bot'){
  o.x=m.x-240;o.y=m.y;q.x=m.x+250;q.y=m.y;const brain={side:1,routeAt:0};let min=Infinity;
  for(let i=0;i<fps*6;i++){time+=1/fps;botWalk(o,brain,q,1/fps);min=Math.min(min,dist(o,m));}
  check('bot head-on route '+fps,dist(o,q)<30&&min>=116-1e-6&&safe(o),{dist:dist(o,q),min,x:o.x,y:o.y})
 }else{
  boar.x=m.x+500;boar.y=m.y;boar.a=0;q.x=boar.x-170;q.y=boar.y;
  matchMode='ffa';for(let i=0;i<fps*2;i++)shift(q,0,140/fps,true);
  check('boar original '+fps,Math.abs(q.x-(boar.x-127.5))<.01,{x:q.x,expected:boar.x-127.5});
 }
}
return {rows,fail:rows.filter(v=>!v.ok)}
}
