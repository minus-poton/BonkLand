()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],J=heroClasses.frontliner,P=heroClasses.marksman
 function reset(heroes){
  matchMode='practice';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=0;bursts=[];resetVfx()
  const list=heroes.map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2400+i*64,y:2200,inv:0,a:0,dead:Infinity}));units=list;profiles=units.map(u=>u.profile);p=list[0];b=list[1];return list
 }
 function swing(a,v,at,delta=0){attack(a,aim(a,v)+delta);a.t=currentStrike(a).impact-at}
 function shot(s,t,at,move=basicKit(s)[0]){
  s.a=aim(s,t);fireArrow(s,move);const a=arrows[arrows.length-1],r=29*bodyScale(t)
  a.x=t.x-a.dx*(r+a.speed*at);a.y=t.y-a.dy*(r+a.speed*at)
 }
 const record=(kind,fps,order,qu,expected,elig,extra={})=>{
  const d={kind,fps,order,hp:qu.map(q=>q.hp),kill:qu.map(q=>q.profile.kills),death:qu.map(q=>q.profile.deaths),assist:qu.map(q=>q.profile.assists),expected,elig,...extra};d.ok=expected===null?null:JSON.stringify(d.hp)===JSON.stringify(expected.hp)&&JSON.stringify(d.kill)===JSON.stringify(expected.kill)&&JSON.stringify(d.death)===JSON.stringify(expected.death);rows.push(d)
 }
 const credits=(kind,fps,order,qu,kill,death,assist,more={})=>{
  const d={kind,fps,order,hp:qu.map(q=>q.hp),kill:qu.map(q=>q.profile.kills),death:qu.map(q=>q.profile.deaths),assist:qu.map(q=>q.profile.assists),...more}
  d.ok=JSON.stringify(d.kill)===JSON.stringify(kill)&&JSON.stringify(d.death)===JSON.stringify(death)&&JSON.stringify(d.assist)===JSON.stringify(assist)
  rows.push(d)
 }
 const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
 for(const fps of [30,60,144])for(const order of perms){
  {
   const q=reset([J,J,J]);q[2].x=2432;q[2].y=2200+32*Math.sqrt(3)
   for(let i=0;i<3;i++){q[i].hp=7;swing(q[i],q[(i+1)%3],.005,-.45)}
   const elig=q.map(a=>q.map(o=>a!==o&&inSwing(a,o,currentStrike(a))))
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('three-cycle lethal',fps,order,q,{hp:[0,0,0],kill:[1,1,1],death:[1,1,1]},elig)
  }
  {
   const q=reset([J,J,J]);q[2].x=2432;q[2].y=2200+32*Math.sqrt(3)
   for(let i=0;i<3;i++)swing(q[i],q[(i+1)%3],.005,-.45)
   const elig=q.map(a=>q.map(o=>a!==o&&inSwing(a,o,currentStrike(a))))
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('three-cycle nonlethal',fps,order,q,{hp:[114,114,114],kill:[0,0,0],death:[0,0,0]},elig)
  }
  {
   const q=reset([J,J,J]);q[2].x=2432;q[2].y=2200+32*Math.sqrt(3)
   for(let i=0;i<3;i++)swing(q[i],q[(i+1)%3],.005,0)
   const elig=q.map(a=>q.map(o=>a!==o&&inSwing(a,o,currentStrike(a))))
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('triangle all-six nonlethal',fps,order,q,{hp:[98,98,98],kill:[0,0,0],death:[0,0,0]},elig)
  }
  {
   const q=reset([J,P,J]);q[2].x+=1000;q[0].hp=q[1].hp=9
   swing(q[0],q[1],.005);shot(q[1],q[0],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1]
   const h=arrowEventTimes(1/fps);stepMatch(1/fps)
   record('mixed reciprocal lethal',fps,order,q,{hp:[0,0,130],kill:[1,1,0],death:[1,1,0]},null,{event:h})
  }
  {
   const q=reset([J,P,J]);q[2].x+=1000
   swing(q[0],q[1],.005);shot(q[1],q[0],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('mixed reciprocal nonlethal',fps,order,q,{hp:[117,66,130],kill:[0,0,0],death:[0,0,0]},null)
  }
  {
   const q=reset([J,P,J]);q[2].x+=1000
   swing(q[0],q[1],.005);shot(q[1],q[0],.005,P.skills[0])
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('mixed knockback reciprocal nonlethal',fps,order,q,{hp:[114,66,130],kill:[0,0,0],death:[0,0,0]},null)
  }
  {
   const q=reset([J,P,J]);q[2].x=2464;q[1].x=2664
   q[2].held='shield';wild.use(q[2],Math.PI);swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('same victim one blocked one valid',fps,order,q,{hp:[130,82,117],kill:[0,0,0],death:[0,0,0]},null)
  }
  {
   const q=reset([J,P,J]);q[2].x=2464;q[1].x=2664;q[2].inv=.5
   swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('same victim prior invulnerability',fps,order,q,{hp:[130,82,130],kill:[0,0,0],death:[0,0,0]},null)
  }
  {
   const q=reset([J,P,J]);q[2].x=2464;q[1].x=2664
   swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('same victim mixed nonlethal',fps,order,q,{hp:[130,82,101],kill:[0,0,0],death:[0,0,0]},null)
  }
  {
   const q=reset([J,P,J]);q[2].x=2464;q[1].x=2664;q[2].hp=9
   swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   credits('same victim one hit kills no zero assist',fps,order,q,[0,1,0],[0,0,1],[0,0,0])
  }
  for(const hp of [14,20,29]){
   const q=reset([J,P,J]);q[2].x=2464;q[1].x=2664;q[2].hp=hp
   swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   credits('same victim killing blow and positive assist hp'+hp,fps,order,q,[1,0,0],[0,0,1],[0,1,0])
  }
  {
   const q=reset([P,P,J]);q[0].x=2264;q[1].x=2664;q[2].x=2464;q[2].hp=20
   shot(q[0],q[2],.005);shot(q[1],q[2],.005)
   const flip=order.indexOf(1)<order.indexOf(0)
   if(flip)arrows.reverse()
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   credits('two arrows exact final damage stable projectile sequence',fps,order,q,flip?[1,0,0]:[0,1,0],[0,0,1],flip?[0,1,0]:[1,0,0])
  }
  {
   const q=reset([J,P,J]);q[2].x=2432;q[2].y=2200+32*Math.sqrt(3);q.forEach(v=>v.hp=7)
   swing(q[0],q[1],.005,-.45);shot(q[1],q[2],.005);swing(q[2],q[0],.005,-.45)
   units=order.map(i=>q[i]);p=q[0];b=q[1];stepMatch(1/fps)
   record('mixed triangle cycle lethal',fps,order,q,{hp:[0,0,0],kill:[1,1,1],death:[1,1,1]},null)
  }
  {
   const q=reset([J,P,J,J]);q[2].x=2464;q[1].x=2664;q[3].x=3800;q[2].hp=22
   swing(q[0],q[2],.005);shot(q[1],q[2],.005)
   q[2].venom=[{profile:q[3].profile,next:time+.005,left:1,status:{flatPerSec:7}}]
   units=order.map(i=>q[i]).concat(q[3]);p=q[0];b=q[1];stepMatch(1/fps)
   credits('DOT arrow melee tie positive damage two assists',fps,order,q,[1,0,0,0],[0,0,1,0],[0,1,0,1])
  }

 }
 return {n:rows.filter(r=>r.ok!==null).length,ok:rows.filter(r=>r.ok).length,fail:rows.filter(r=>r.ok===false),rows}
}
