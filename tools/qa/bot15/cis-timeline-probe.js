()=>{
 cancelAnimationFrame(matchFrame)
 const tests=[],J=heroClasses.frontliner,P=heroClasses.marksman,D=druidHero
 function check(name,ok,info){tests.push({name,ok,info})}
 function reset(a=J,b=J,c=J){
  matchMode='practice';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=0;bursts=[];resetVfx()
  units=[a,b,c].map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2400+i*80,y:2200,inv:0,a:0,dead:Infinity}));profiles=units.map(u=>u.profile);p=units[0];return units
 }
 function swing(a,v,at){attack(a,aim(a,v));a.t=currentStrike(a).impact-at}
 function shot(s,t,at){
  s.a=aim(s,t);fireArrow(s,basicKit(s)[0]);const a=arrows[arrows.length-1],r=29*bodyScale(t)+(a.move.hitboxHalfWidth||0)
  a.x=t.x-a.dx*(r+a.speed*at);a.y=t.y-a.dy*(r+a.speed*at);
  return a
 }
 const near=(q,f)=>q.x=f.x-64,far=(q,f)=>q.x=f.x+64
 for(const hz of [30,60,144])for(const flip of [false,true]){
  {
   const [s,t,v]=reset();near(s,v);far(t,v);v.hp=9;swing(s,v,.001);swing(t,v,.005)
   if(flip)units=[t,s,v];p=units[0];b=units[1];stepMatch(1/hz);
   check('Melee chronological '+hz+'/'+flip,s.profile.kills===1&&t.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [s,t,v]=reset(J,P,J);near(s,v);t.x=v.x+200;t.a=Math.PI;v.hp=9;swing(s,v,.001);shot(t,v,.005)
   if(flip)units.reverse();p=units.find(q=>q===s);b=t;stepMatch(1/hz)
   check('Melee before projectile '+hz+'/'+flip,s.profile.kills===1&&t.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [s,t,v]=reset(J,P,J);near(s,v);t.x=v.x+200;t.a=Math.PI;v.hp=9;swing(s,v,.005);shot(t,v,.001)
   if(flip)units.reverse();p=s;b=t;stepMatch(1/hz)
   check('Projectile before melee '+hz+'/'+flip,t.profile.kills===1&&s.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [s,t,v]=reset(P,P,J);s.x=v.x-200;t.x=v.x+200;v.hp=9;shot(s,v,.001);shot(t,v,.005)
   if(flip){units.reverse();arrows.reverse()}p=s;b=t;stepMatch(1/hz);
   check('Projectile chronological '+hz+'/'+flip,s.profile.kills===1&&t.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [s,t,v]=reset(J,D,J);near(s,v);t.x=v.x+200;v.hp=9;swing(s,v,.005)
   v.venom=[{profile:t.profile,next:time+.001,left:1,status:{flatPerSec:12}}]
   if(flip)units.reverse();p=s;b=t;stepMatch(1/hz)
   check('Earlier DOT than melee '+hz+'/'+flip,t.profile.kills===1&&s.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [s,t,v]=reset(J,D,J);near(s,v);t.x=v.x+200;v.hp=9;swing(s,v,.001)
   v.venom=[{profile:t.profile,next:time+.005,left:1,status:{flatPerSec:12}}]
   if(flip)units.reverse();p=s;b=t;stepMatch(1/hz)
   check('Earlier melee than DOT '+hz+'/'+flip,s.profile.kills===1&&t.profile.kills===0&&v.profile.deaths===1,[s.profile.kills,t.profile.kills,v.hp])
  }
  {
   const [a,b0,c]=reset();near(a,b0);c.x+=1200;a.hp=b0.hp=7;swing(a,b0,.001);swing(b0,a,.001)
   if(flip)units.reverse();p=a;b=b0;stepMatch(1/hz)
   check('Exact reciprocal '+hz+'/'+flip,!a.hp&&!b0.hp&&a.profile.kills===1&&b0.profile.kills===1,[a.profile.kills,b0.profile.kills,a.hp,b0.hp])
  }
  {
   const [a,b0,c]=reset();near(a,b0);c.x+=1200;const h=b0.hp,ha=a.hp;swing(a,b0,.001);swing(b0,a,.005)
   if(flip)units.reverse();p=a;b=b0;stepMatch(1/hz)
   check('Earlier hit cancels late windup '+hz+'/'+flip,a.hp===ha&&b0.hp<h&&b0.act>=6,[a.hp,b0.hp,b0.act])
  }
  {
   const [a,b0,c]=reset();near(a,b0);c.x+=1200;a.hp=b0.hp=7;swing(a,b0,.001);swing(b0,a,.005)
   if(flip)units.reverse();p=a;b=b0;stepMatch(1/hz)
   check('Early melee cancels later lethal '+hz+'/'+flip,a.hp>=7&&!b0.hp&&a.profile.deaths===0&&a.profile.kills===1&&b0.profile.kills===0,[a.profile.kills,b0.profile.kills,a.hp,b0.hp])
  }
 }
 for(const mode of ['practice','ffa'])for(const sec of [355,361])for(const slot of [0,1]){
  const [s]=reset();matchMode=mode;time=sec;
  const cast=castHeroSkill(s,slot,0)
  check('Time gate '+mode+'/'+sec+'/'+slot,cast===(mode==='practice'||sec<360),[cast,s.act,s.profile.skillReady[slot]])
 }
 return {tests,pass:tests.filter(a=>a.ok).length,total:tests.length}
}
