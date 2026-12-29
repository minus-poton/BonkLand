()=>{
 cancelAnimationFrame(matchFrame);
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const rows=[],fail=[];
 const check=(name,ok,data={})=>{const row={name,ok:Boolean(ok),...data};rows.push(row);if(!ok)fail.push(row)}
 const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
 const same=(a,b)=>near(a.venom,b.venom)&&near(a.bleed,b.bleed);
 const stats=(q,src,bn,pn,bNext,pNext)=>{
  q.bleed=[{profile:src.profile,next:bNext,left:bn,status:{type:'bleed',flatPerSec:3}}];
  q.venom=[{profile:src.profile,next:pNext,left:pn,status:druidHero.skills[1].status}];
 }
 const scene=(hp=100,level=1,scale=1)=>{
  time=matchWall=20;wallStamp=1e15;matchMode='practice';bot=false;pause=false;keys={};queue=0;left=topRow=0;
  tiles.fill(0);arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity;resetVfx();sfxSetMuted(true);
  p=unit(3200,makeProfile(heroClasses.frontliner));p.profile.level=level;
  Object.assign(p,{y:2400,hp:hp===Infinity?maxHp(p):hp,inv:0,act:1,a:0});
  if(scale>1){p.profile.kills=30;p.profile.deaths=1}
  b=unit(5000,makeProfile(druidHero));b.y=4200;b.inv=0;
  units=[p,b];profiles=units.map(q=>q.profile);wild.reset();camera();
 }
 const testTick=(name,hp,level,bl,ve,bNext,pNext,expected=null,guard=false,deadOwner=false)=>{
  scene(hp,level);
  if(guard)p.profile.skills.push('guard');
  if(deadOwner)b.hp=0;
  stats(p,b,bl,ve,bNext,pNext);if(bl===0)p.bleed=null;if(ve===0)p.venom=null;
  const snapshot=JSON.stringify([p.bleed,p.venom,p.hp]);
  const plan=pendingDotHealth(p),again=pendingDotHealth(p);
  check(name+' read only',snapshot===JSON.stringify([p.bleed,p.venom,p.hp])&&same(plan,again));
  if(expected)check(name+' expected split',same(plan,expected),{plan,expected})
  const fullHp=maxHp(p),before=p.hp,damageBy={bleed:0,venom:0},original=hit;
  try{
   hit=function(src,o,m,...args){
    const old=o.hp,value=original(src,o,m,...args);
    if(o===p&&m.tick)damageBy[m.dotKind]+=old-o.hp;
    return value
   };
   for(let k=0;k<480;k++){time+=1/60;stepCombatFrame(1/60)}
  }finally{hit=original}
  check(name+' actual rounded ticks',same(plan,damageBy)&&near(before-p.hp,plan.bleed+plan.venom)&&plan.bleed+plan.venom<=before+1e-8,{plan,damageBy,before,after:p.hp,fullHp});
 }
 testTick('bleed 15 HP',100,1,5,0,21,21,{bleed:15,venom:0});
 testTick('poison formula lvl1',100,1,0,3,21,21);
 testTick('poison formula lvl15',200,15,0,5,21,21);
 testTick('both healthy',100,1,3,4,21,21);
 testTick('both tied lethal',4,1,4,4,21,21,{bleed:0,venom:4});
 testTick('bleed first lethal',4,1,4,4,20.5,21,{bleed:3,venom:1});
 testTick('poison first lethal',11,1,4,4,21,20.5,{bleed:3,venom:8});
 testTick('fractional HP',6.5,1,4,4,20.5,21,{bleed:3,venom:3.5});
 testTick('guard does not affect dot',75,5,3,4,20.75,21,null,true);
 testTick('dead caster poison still ticks',100,1,0,4,21,21,null,false,true);
 scene(100);stats(p,b,3,4,21,21);const before=pendingDotHealth(p);
 const old=p.venom[0],unitTick=Math.round(old.status.flatPerSec+maxHp(p)*.02);
 p.venom.push({...old,left:1,next:23});const stacked=pendingDotHealth(p);
 check('additional poison layer contributes without resetting original',stacked.venom===before.venom+unitTick&&stacked.bleed===before.bleed&&p.venom[0]===old&&old.left===4&&old.next===21);
 p.venom=[old];
 const source=b.profile;units=[p];check('missing owner cannot forecast',same(pendingDotHealth(p),{bleed:0,venom:0}));units=[p,b];p.venom[0].left=p.bleed[0].left=0;
 check('expired status cannot forecast',same(pendingDotHealth(p),{bleed:0,venom:0}));
 p.venom[0].profile=source;p.venom[0].left=3;p.bleed[0].left=2;p.profile.level=15;
 check('live maxHP scales poison',pendingDotHealth(p).venom===Math.round(druidHero.skills[1].status.flatPerSec+maxHp(p)*.02)*3);
 scene(100);time=359;matchMode='ffa';stats(p,b,5,5,360.5,360);
 check('no ticks after FFA deadline',same(pendingDotHealth(p),{bleed:0,venom:Math.round(druidHero.skills[1].status.flatPerSec+maxHp(p)*.02)}));
 time=360;check('no post-match forecast',same(pendingDotHealth(p),{bleed:0,venom:0}));
 scene(2);stats(p,b,3,0,20.2,20.2);p.venom=null;time=20.2;stepCombatFrame(.2);
 check('lethal clears display immediately',p.hp===0&&same(pendingDotHealth(p),{bleed:0,venom:0}));
 revive(p);check('respawn does not keep forecast',p.hp>0&&!p.venom&&!p.bleed&&same(pendingDotHealth(p),{bleed:0,venom:0}));
 const colors={bleed:[168,24,62],venom:[43,139,35]};
 const count=(img,color)=>{let n=0;for(let i=0;i<img.length;i+=4)if(img[i]===color[0]&&img[i+1]===color[1]&&img[i+2]===color[2]&&img[i+3]===255)n++;return n}
 const samples=[];
 for(const enemy of [false,true])for(const lv of [1,15])for(const size of [1,1.6])for(const hp of [Infinity,65,7]){
  scene(Infinity,lv,size);const q=enemy?b:p;
  q.profile.level=lv;if(size>1){q.profile.kills=30;q.profile.deaths=1}
  Object.assign(q,{x:600,y:400,hp:Math.min(maxHp(q),hp),act:1});
  stats(q,enemy?p:b,5,4,21,21);const f=pendingDotHealth(q),fullHp=maxHp(q);
  if(enemy){Object.assign(p,{x:700,y:500});wild.reset()}
  g.reset();draw(q);const top=Math.floor(q.y-105*bodyScale(q))+4;
  const raw=g.getImageData(570,top,60,1).data,w={};
  for(const k of ['bleed','venom'])w[k]=count(raw,colors[k]);
  const e={bleed:60*f.bleed/fullHp,venom:60*f.venom/fullHp};
  check('canvas pixel '+enemy+' '+lv+' '+size+' '+hp,Object.keys(e).every(k=>w[k]<=e[k]+1.01&&w[k]>=Math.max(0,e[k]-2.01)),{widths:w,expected:e,fullHp,hp:q.hp});
  samples.push({enemy,lv,size,hp:q.hp,w,e})
 }
 scene(100);Object.assign(p,{x:3200,y:2400});Object.assign(b,{x:p.x+120,y:p.y,xp:0});b.profile.level=1;b.hp=maxHp(b);stats(b,p,5,3,21,21);
 const countEnemyBar=()=>{
  resetCanvasFrame();world();g.restore();const raw=g.getImageData(Math.round(b.x-camX-30),Math.round(b.y-camY-105)+4,60,1).data;
  return count(raw,colors.bleed)+count(raw,colors.venom)
 }
 floorLeft=-1;
 check('visible opponent forecast shown',countEnemyBar()>0);
 tiles[cell(b)]=5;floorLeft=-1;
 check('outside grass no hidden forecast',!visible(b,p)&&countEnemyBar()===0);
 tiles[cell(b)]=0;floorLeft=-1;b.disguise=true;
 check('disguise has no HP-forecast reveal',countEnemyBar()===0);
 return {n:rows.length,passed:rows.length-fail.length,rows,fail,samples}
}
