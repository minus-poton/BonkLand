function navigateBot(q,goal,speed,dt){
 let a=aim(q,goal);
 if(time<(q.escapeUntil||0))a=q.escapeAngle;
 else if(!safe({x:q.x+Math.cos(a)*24,y:q.y+Math.sin(a)*24})){
  for(const d of [Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,Math.PI]){let v=a+d;if(safe({x:q.x+Math.cos(v)*28,y:q.y+Math.sin(v)*28})){a=v;q.escapeAngle=v;q.escapeUntil=time+.65;break}}
 }
 q.a=a;shift(q,a,moveSpeed(q,speed)*dt);
}
function smartBot(q,o,dt){
 const skills=q.profile.heroClass.skills;
 const isRanged=basicKit(q).some(m=>m.projectileRange);
 const nearby=units.filter(v=>v!==q&&v.hp&&visible(v,q)&&dist(q,v)<(isRanged?360:280)).sort((a,b)=>dist(q,a)-dist(q,b));
 const enemy=nearby[0],d=enemy?dist(q,enemy):Infinity;
 const danger=enemy&&(enemy.profile.level>q.profile.level+1||q.hp/maxHp(q)<.28);
 if(skills[0]&&!skills[0].passiveSlot&&(skills[0].missingHealPct||skills[0].healPct)&&(q.hp/maxHp(q)<.65||q.stamina<1.2)){
  castHeroSkill(q,0,q.a);
 }
 if(danger&&d<(isRanged?210:155)){
  q.lock=null;q.a=aim(enemy,q);
  if(d<105&&time>=q.rootUntil&&q.stamina>=1&&time>(q.dodgeNext||0)){action(q,5,.27,q.a);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=.23;q.dodgeNext=time+2;return}
  navigateBot(q,{x:q.x+Math.cos(q.a)*100,y:q.y+Math.sin(q.a)*100},115,dt);return
 }
 if(q.lock&&(!q.lock.hp||!visible(q.lock,q)||dist(q,q.lock)>(isRanged?380:300)||q.lock.profile.level>q.profile.level+1))q.lock=null;
 if(time>(q.intentNext||0)){q.intentNext=time+2+Math.random()*2;q.aggressive=Math.random()<.6}
 if(!q.lock)q.lock=nearby.find(v=>v.profile.level<=q.profile.level+1&&(dist(q,v)<(isRanged?260:135)||q.aggressive&&dist(q,v)<(isRanged?330:230))&&clearPath(q,v));
 if(q.lock){
  const rival=q.lock,r=dist(q,rival);q.a=aim(q,rival);
  if([2,3,4,8].includes(rival.act)&&r<95&&Math.cos(aim(rival,q)-rival.a)>.5&&time>=q.rootUntil&&q.stamina>=1&&time>(q.dodgeNext||0)&&Math.random()<dt*2){action(q,5,.27,q.a+Math.PI/2*(Math.random()<.5?-1:1));q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=.23;q.dodgeNext=time+2.5;return}
  if(!clearPath(q,rival)){navigateBot(q,rival,115,dt);return}
  if(isRanged){
   if(skills[1]&&skills[1].buffShots&&r<320)castHeroSkill(q,1,q.a);
   if(time>=q.next){
    if(skills[1]&&skills[1].projectileRange&&r<skills[1].projectileRange&&castHeroSkill(q,1,q.a)){q.next=time+.85;return}
    if(skills[0]&&!skills[0].passiveSlot&&skills[0].projectileRange&&r<Math.min(185,skills[0].projectileRange)&&castHeroSkill(q,0,q.a)){q.next=time+.85;return}
   }
   const kiteDist=Math.min(155,(basicKit(q)[0].projectileRange||300)*.55);
   const engageDist=Math.min(310,(basicKit(q)[0].projectileRange||300)*.95);
   if(r<kiteDist){navigateBot(q,{x:q.x-Math.cos(q.a)*120,y:q.y-Math.sin(q.a)*120},115,dt);return}
   if(r>engageDist){navigateBot(q,rival,112,dt);return}
   if(time>=q.next){attack(q,q.a);q.next=time+(q.combo?.68:1.05)}
   return
  }
  const s0Range=skills[0]?.range?skills[0].range*1.78*bodyScale(q):0;
  const s1Range=skills[1]?.range?skills[1].range*1.78*bodyScale(q):0;
  if(time>=q.next){
   if(skills[1]?.dashRange&&r<skills[1].dashRange&&castHeroSkill(q,1,q.a)){q.next=time+.9;return}
   if(skills[1]?.executeBonus&&r<s1Range+55&&(rival.hp/maxHp(rival)<=.45||r<s1Range)&&castHeroSkill(q,1,q.a)){q.next=time+.9;return}
   const grouped=r<72&&nearby.some(v=>v!==rival&&dist(q,v)<78);
   if(skills[1]?.act===8&&(grouped||r<85)&&castHeroSkill(q,1,q.a)){q.next=time+.8;return}
   if(s1Range>0&&!skills[1]?.executeBonus&&r<s1Range&&castHeroSkill(q,1,q.a)){q.next=time+.85;return}
   if(s0Range>0&&!skills[0]?.passiveSlot&&r<s0Range&&castHeroSkill(q,0,q.a)){q.next=time+.85;return}
   if(skills[0]?.projectileRange&&!skills[0]?.passiveSlot&&r<skills[0].projectileRange&&r>65&&castHeroSkill(q,0,q.a)){q.next=time+.85;return}
  }
  if(r>68)navigateBot(q,rival,112,dt);
  else if(time>=q.next){attack(q,q.a);q.next=time+(q.combo?.75:1.15)}
  else if(r<48)shift(q,q.a+Math.PI,65*dt);
  return
 }
 if(q.profile.level>=15){q.food=null;return}
 if(!q.food||!loot.includes(q.food)||time>(q.foodNext||0)){q.foodNext=time+.6;q.food=loot.reduce((best,m)=>safe(m)&&(!best||dist(q,m)<dist(q,best))?m:best,null)}
 if(q.food)navigateBot(q,q.food,108,dt)
}
