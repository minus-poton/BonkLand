()=>{
 cancelAnimationFrame(matchFrame)
 const res=[],check=(n,b,data)=>res.push({n,ok:Boolean(b),data})
 const front=heroClasses.frontliner,arch=heroClasses.marksman
 function setup(heroes){
  matchMode='practice';bot=false;pause=false;time=10;left=topRow=0;tiles.fill(0);fx=[];refill=itemRefill=Infinity;arrows.length=items.length=loot.length=0;bursts=[];keys={};queue=0
  units=heroes.map(h=>Object.assign(unit(0,makeProfile(h)),{x:1492,y:1640,inv:0,a:0,dead:Infinity}))
  profiles=units.map(o=>o.profile);p=units[0];b=units[1];return units
 }
 function steps(t,fps){for(let i=0;i<Math.ceil(t*fps);i++)stepMatch(1/fps)}
 for(const fps of [30,60,90,144])for(const rival of [front,heroClasses.assassin,arch])for(const wall of [false,true]){
  const [s,t,u,v]=setup([druidHero,rival,rival,rival])
  Object.assign(t,{x:1640,y:1698});Object.assign(u,{x:1710,y:1581});Object.assign(v,{x:1631.99,y:1705})
  if(wall)tiles[20*W+21]=6
  const validBodies=[s,t,u,v].every(safe)
  fireArrow(s,druidHero.basic[2]);steps(.35,fps)
  const loss=[maxHp(t)-t.hp,maxHp(u)-u.hp,maxHp(v)-v.hp]
  check('flask '+rival.id+' '+fps+(wall?' wall':' open'),validBodies&&loss[0]===20&&Boolean(t.venom)&&loss[1]===(wall?0:20)&&Boolean(u.venom)===!wall&&loss[2]===0&&!v.venom,{loss,poison:[!!t.venom,!!u.venom,!!v.venom],validBodies})
 }
 {
  setup([druidHero,front])
  const origin={x:1660,y:1580},target={x:1700,y:1620}
  tiles[19*W+21]=6;tiles[20*W+20]=6;
  check('no splash through sealed diagonal corner',safe(origin)&&safe(target)&&!splashPath(origin,target))
  tiles[20*W+20]=0
  check('splash fits a free diagonal side',safe(origin)&&safe(target)&&splashPath(origin,target))
 }
 for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2]){
  const [s,t]=setup([druidHero,front]);t.x=1680;t.y=1705
  t.held='shield';wild.use(t,angle)
  fireArrow(s,druidHero.basic[2]);steps(.35,60)
  check('unchanged shield '+angle,maxHp(t)-t.hp===(angle===Math.PI?0:20)&&Boolean(t.venom)===(angle!==Math.PI),{hp:t.hp,venom:!!t.venom})
 }
 for(const fps of [30,60,90,120,144])for(const swap of [false,true]){
  const [a,z,v]=setup([arch,arch,front]),x=2400,y=2440
  Object.assign(a,{x:x-(29+28+950*.002),y,a:0})
  Object.assign(z,{x:x+(29+28+950*.014),y,a:Math.PI})
  Object.assign(v,{x,y,hp:10})
  units=swap?[z,a,v]:[a,z,v];p=units[0];b=units[1]
  attack(a,0);attack(z,Math.PI);a.t=z.t=.219
  steps(.15,fps)
  check('earlier arrival '+fps+' '+swap,a.profile.kills===1&&z.profile.kills===0&&!v.hp&&v.profile.deaths===1,{kills:[a.profile.kills,z.profile.kills],deaths:v.profile.deaths})
 }
 {
  const [a,z,v]=setup([arch,arch,front]),x=2400,y=2440
  Object.assign(a,{x:x-(29+28+950*.002),y,a:0,act:2})
  Object.assign(z,{x:x+(29+28+950*.014),y,a:Math.PI,act:2})
  Object.assign(v,{x,y,hp:10,venom:[{next:time+.01,left:1,profile:z.profile,status:{flatPerSec:10}}]})
  fireArrow(a,arch.basic[0]);fireArrow(z,arch.basic[0])
  const times=arrowEventTimes(.02).sort((a,b)=>a-b)
  check('arrow events read only with DOT',times.length===3&&[.002,.01,.014].every((n,i)=>Math.abs(times[i]-n)<1e-7)&&arrowEventTimes(.001).length===0&&arrows.length===2&&v.hp===10,{times})
 }
 return {n:res.length,ok:res.filter(r=>r.ok).length,fail:res.filter(r=>!r.ok),rows:res}
}
