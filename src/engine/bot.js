function pursue(q,o,dt){
 if(!visible(o,q)){target=-1;route=[];return}
 let goal=o
 if(!clearPath(q,o)){
  if(target!==cell(o)||!route.length){
   target=cell(o);route=[]
   let start=cell(q),todo=[start],prev=new Map([[start,-1]])
   for(let k of todo){
    if(k===target)break
    for(let j of [k+1,k-1,k+W,k-W])if(!prev.has(j)&&Math.abs(j%W-k%W)<=1&&valid(j%W,Math.floor(j/W))){prev.set(j,k);todo.push(j)}
   }
   if(prev.has(target))for(let k=target;k!==-1;k=prev.get(k))route.push(center(k))
  }
  while(route.length&&dist(q,route.at(-1))<6)route.pop()
  goal=route.at(-1)||o
 }else target=-1
 q.a=aim(q,goal)
 if(goal!==o||dist(q,o)>74){shift(q,q.a,95*dt);q.next=Math.max(q.next,time+.27)}
 else if(time>q.next){attack(q,q.a);q.next=time+(q.combo?.59:1.35)}
}
function navigateBot(q,goal,speed,dt){
 let a=aim(q,goal);
 if(time<(q.escapeUntil||0))a=q.escapeAngle;
 else if(!safe({x:q.x+Math.cos(a)*24,y:q.y+Math.sin(a)*24})){
  for(const d of [Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,Math.PI]){let v=a+d;if(safe({x:q.x+Math.cos(v)*28,y:q.y+Math.sin(v)*28})){a=v;q.escapeAngle=v;q.escapeUntil=time+.65;break}}
 }
 q.a=a;shift(q,a,moveSpeed(q,speed)*dt);
}
function smartBot(q,o,dt){
 const nearby=units.filter(v=>v!==q&&v.hp&&visible(v,q)&&dist(q,v)<280).sort((a,b)=>dist(q,a)-dist(q,b));
 const enemy=nearby[0],d=enemy?dist(q,enemy):Infinity;
 const danger=enemy&&(enemy.profile.level>q.profile.level+1||q.hp/maxHp(q)<.28);
 if(danger&&d<155){q.lock=null;q.a=aim(enemy,q);if(d<95&&time>=q.rootUntil&&q.stamina>=1&&time>(q.dodgeNext||0)){action(q,5,.27,q.a);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=.23;q.dodgeNext=time+2;return}navigateBot(q,{x:q.x+Math.cos(q.a)*100,y:q.y+Math.sin(q.a)*100},110,dt);return}
 if(q.lock&&(!q.lock.hp||!visible(q.lock,q)||dist(q,q.lock)>300||q.lock.profile.level>q.profile.level+1))q.lock=null;
 if(time>(q.intentNext||0)){q.intentNext=time+2+Math.random()*2;q.aggressive=Math.random()<.55}
 if(!q.lock)q.lock=nearby.find(v=>v.profile.level<=q.profile.level+1&&(dist(q,v)<135||q.aggressive&&dist(q,v)<230)&&clearPath(q,v));
 if(q.lock){
  const rival=q.lock,r=dist(q,rival);q.a=aim(q,rival);
  if([2,3,4,8].includes(rival.act)&&r<95&&Math.cos(aim(rival,q)-rival.a)>.5&&time>=q.rootUntil&&q.stamina>=1&&time>(q.dodgeNext||0)&&Math.random()<dt*2){action(q,5,.27,q.a+Math.PI/2*(Math.random()<.5?-1:1));q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=.23;q.dodgeNext=time+2.5;return}
  if(!clearPath(q,rival)){navigateBot(q,rival,110,dt);return}
  const slamRange=(q.profile.heroClass.skills[0].range||0)*1.78*bodyScale(q);
  if(time>=q.next&&r<slamRange){
   const grouped=r<60&&nearby.some(v=>v!==rival&&dist(q,v)<72);
   if((grouped&&castHeroSkill(q,1,q.a))||castHeroSkill(q,0,q.a)){q.next=time+.8;return}
  }
  if(r>68)navigateBot(q,rival,110,dt);
  else if(time>=q.next){attack(q,q.a);q.next=time+(q.combo?.75:1.15)}
  else if(r<48)shift(q,q.a+Math.PI,65*dt);
  return
 }
 if(q.profile.level>=15){q.food=null;return}
 if(!q.food||!loot.includes(q.food)||time>(q.foodNext||0)){q.foodNext=time+.6;q.food=loot.reduce((best,m)=>safe(m)&&(!best||dist(q,m)<dist(q,best))?m:best,null)}
 if(q.food)navigateBot(q,q.food,105,dt)
}
