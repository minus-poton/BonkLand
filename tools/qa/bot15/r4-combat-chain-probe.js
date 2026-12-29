()=>{
 cancelAnimationFrame(matchFrame);
 const rows=[];
 for(const fps of [30,60,90,120,144])for(const seat of [0,1])for(const offset of [-1e-3,0,1e-3]){
  matchMode='practice';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=0;bursts=[];resetVfx();
  const fs=[0,1,2].map(i=>Object.assign(unit(0,makeProfile(heroClasses.frontliner)),{x:2400+64*i,y:2200,inv:0,a:0,dead:Infinity})),[s,o,t]=fs;
  units=seat?[o,s,t]:[s,t,o];profiles=units.map(u=>u.profile);p=s;b=o;
  const dt=1/fps,at=dt*.7;attack(s,0);s.t=currentStrike(s).impact-at;
  attack(t,Math.PI);t.t=currentStrike(t).impact-at-.14-offset;
  const h=o.hp;for(let k=0;k<Math.ceil((at+.16)*fps);k++)stepMatch(dt);
  const actual=h-o.hp,expect=basicKit(s)[0].damage*(offset<0?1:2);rows.push({fps,seat,offset,actual,expect,ok:actual===expect})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
