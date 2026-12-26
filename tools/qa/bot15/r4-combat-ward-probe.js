()=>{
 cancelAnimationFrame(matchFrame);
 const rows=[];
 for(const fps of [30,60,90,120,144])for(const seat of [0,1])for(const invf of [.2,.55,0])for(const impactf of [.199,.2,.201,.3,.55,.7]){
  matchMode='ffa';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=0;bursts=[];resetVfx();
  const fs=[0,1].map((i)=>Object.assign(unit(0,makeProfile(heroClasses.frontliner)),{x:2400+65*i,y:2200,inv:0,a:0,dead:Infinity})),[s,o]=fs;
  units=seat?[o,s]:[s,o];profiles=units.map(u=>u.profile);p=s;b=o;
  const dt=1/fps; o.shield=time+invf*dt;o.guardAngle=Math.PI;attack(s,0);s.t=currentStrike(s).impact-dt*impactf;
  const h=o.hp;stepMatch(dt);const actual=h-o.hp,expect=invf<=impactf?basicKit(s)[0].damage:0;
  rows.push({fps,seat,invf,impactf,actual,expect,ok:actual===expect})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
