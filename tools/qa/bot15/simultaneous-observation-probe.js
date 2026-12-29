()=>{
 const out=[];bot=false;pause=false;left=topRow=0;tiles.fill(0);time=20;fx=[];
 function init(knobs,order=[0,1,2]){const qs=knobs.map((v,i)=>Object.assign(unit(0,makeProfile(heroClasses.frontliner)),{x:v.x,y:v.y,a:v.a||0,dead:Infinity,inv:0,hp:v.hp??140}));units=order.map(i=>qs[i]);profiles=units.map(q=>q.profile);p=units[0];b=units[1];return qs}
 function doAttack(q,at=.001,angle=q.a){attack(q,angle);q.t=currentStrike(q).impact-at}
 function stat(q){return {hp:q.hp,xp:q.profile.xp,act:q.act,k:q.profile.kills,d:q.profile.deaths,a:q.profile.assists}}
 for(const order of [[0,1,2],[1,0,2],[2,0,1]]){
  const qs=init(Array.from({length:3},(_,i)=>({x:1200+37*Math.cos(i*Math.PI*2/3),y:850+37*Math.sin(i*Math.PI*2/3)})),order)
  for(let i=0;i<3;i++){
   const angle=aim(qs[i],qs[(i+1)%3]),other=aim(qs[i],qs[(i+2)%3]),delta=Math.atan2(Math.sin(other-angle),Math.cos(other-angle))
   doAttack(qs[i],.001,angle-Math.sign(delta)*.40)
  }
  const edges=qs.map(q=>qs.map(o=>q!==o&&inSwing(q,o,currentStrike(q))));
  stepUnits(.016);out.push({fixture:'cycle',order,edges,result:qs.map(stat)})
  for(const hp of [100,20,10]){
   const qs=init([{x:1200-68,y:850,a:0},{x:1200+68,y:850,a:Math.PI},{x:1200,y:850,hp}],order);
   doAttack(qs[0]);doAttack(qs[1]);const edges=qs.slice(0,2).map(q=>qs.map(o=>q!==o&&inSwing(q,o,currentStrike(q))));
   stepUnits(.016);out.push({fixture:'two attackers one victim',order,hp,edges,result:qs.map(stat)})
  }
  const q=init([{x:1200,y:850,a:0},{x:1264,y:850,a:Math.PI},{x:1800,y:850}],order);
  doAttack(q[0],.001);doAttack(q[1],.006);
  stepUnits(.016);out.push({fixture:'earlier B late A',order,result:q.map(stat)})
 }return out
}
