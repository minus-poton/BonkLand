()=>{
cancelAnimationFrame(matchFrame)
const tests=[],J=heroClasses.frontliner,D=druidHero
function setup(name){
 matchMode='practice';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;items.length=loot.length=arrows.length=0;bursts=[];resetVfx()
 units=[name==='wolf'?D:J,J,J].map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:2560+64*i,y:2200,inv:0,a:0,dead:Infinity}));profiles=units.map(s=>s.profile);p=units[0];b=units[1];return units.slice()
}
function sw(q,o,at=.005,ang=aim(q,o)){attack(q,ang);q.t=currentStrike(q).impact-at}
for(const hz of [30,60,144])for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
 const [w,a,b0]=setup('wolf')
 w.profile.level=9;chooseSkill(w,'druid_wolf_form');w.hp=1
 a.x=w.x+64;b0.x=w.x-64;b0.y=w.y
 sw(w,a);sw(b0,w);units=order.map(i=>[w,a,b0][i]);p=w;b=a
 const before=a.hp;stepMatch(1/hz)
 tests.push({name:'Wolf no revive simultaneous',hz,order,ok:w.hp===0&&w.profile.deaths===1&&b0.profile.kills===1&&a.hp<before,values:[w.hp,a.hp,b0.hp,w.profile.deaths,b0.profile.kills]})
 {
 const [a,b0,v]=setup('j');a.x=v.x-64;b0.x=v.x+64;v.hp=20
 sw(a,v);sw(b0,v)
 units=order.map(i=>[a,b0,v][i]);p=a;b=b0
 const early=order.indexOf(0)<order.indexOf(1)?a:b0,late=early===a?b0:a
 stepMatch(1/hz)
 tests.push({name:'single finishing blow and assist',hz,order,ok:v.hp===0&&v.profile.deaths===1&&late.profile.kills===1&&early.profile.kills===0&&early.profile.assists===1&&late.profile.assists===0,values:[v.hp,a.profile.kills,b0.profile.kills,a.profile.assists,b0.profile.assists]})
 }
 {
 const [a,b0,v]=setup('j');a.x=v.x-55;b0.x=v.x+64;v.hp=100
 sw(a,v,.005,Math.PI);sw(b0,v)
 units=order.map(i=>[a,b0,v][i]);p=a;b=b0
 stepMatch(1/hz)
 tests.push({name:'backward attack not counted',hz,order,ok:v.hp===84&&a.profile.xp===0,values:[v.hp,a.profile.xp,b0.profile.xp]})
 }
}
return {n:tests.length,ok:tests.filter(t=>t.ok).length,tests}
}
