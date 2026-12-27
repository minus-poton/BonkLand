()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[]
 for(const hz of [30,60,90,120,144])for(const first of ['swing','arrow','bleed'])for(const last of ['swing','arrow','bleed'])for(const age of [9.999,10,10.001])for(const reverse of [false,true]){
  const dt=1/hz,offset=.001,pr=type=>makeProfile(type==='arrow'?heroClasses.marksman:heroClasses.frontliner)
  matchMode='practice';time=matchWall=10;left=topRow=0;tiles.fill(0);bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=quakeZones.length=poisonSeeds.length=0;bursts=[];resetVfx()
  const t=unit(2800,pr('swing')),a=unit(2400,pr(first)),b0=unit(3200,pr(last))
  units=reverse?[b0,t,a]:[a,t,b0];profiles=units.map(v=>v.profile);p=a;b=t;wild.reset()
  for(const q of units)Object.assign(q,{y:2300,inv:0,dead:Infinity,lastCombat:time})
  const impact=(u,kind)=>{
   if(kind==='swing'){u.x=t.x-62;u.y=t.y;attack(u,0);u.t=currentStrike(u).impact-offset}
   else if(kind==='arrow'){u.x=t.x-140;u.y=t.y;u.a=0;fireArrow(u,basicKit(u)[0]);const ar=arrows.at(-1);Object.assign(ar,{x:t.x-29*bodyScale(t)-offset*ar.speed,y:t.y,dx:1,dy:0})}
   else t.bleed=[{profile:u.profile,next:time+offset,left:1,status:{type:'bleed',flatPerSec:3}}]
   time+=dt;stepCombatFrame(dt)
  }
  impact(a,first);const recorded=t.assistHits.get(a.profile)
  time=10+age;a.x=1900;action(a,1,0,0);action(t,1,0,0);t.inv=0;t.hp=2
  impact(b0,last)
  const expected=age<=10?1:0
  rows.push({hz,first,last,age,reverse,recorded,assist:a.profile.assists,kill:b0.profile.kills,death:t.profile.deaths,ok:Math.abs(recorded-10.001)<1e-8&&a.profile.assists===expected&&b0.profile.kills===1&&t.profile.deaths===1})
 }
 return {rows,fail:rows.filter(v=>!v.ok)}
}
