()=>{
const result={trades:[],asst:[],regular:[],bad:[]};
let origin=center(Math.floor(H/2)*W+Math.floor(W/2));
const reset=(reverse=false,d=70)=>{
time=3;bot=false;pause=false;queue=0;left=topRow=0;tiles.fill(0);arrows.length=0;
p=unit(origin.x,makeProfile(lancerHero));p.y=origin.y;p.inv=0;
b=unit(p.x+d,makeProfile(heroClasses.frontliner));b.y=p.y;b.inv=0;
units=reverse?[b,p]:[p,b];practiceLog=[];return [p,b]
};
const adv=(secs,hz)=>{let left=secs;while(left>1e-9){let d=Math.min(left,1/hz);time+=d;stepCombatFrame(d);left-=d}}
const reg=(n,ok,actual)=>{result.regular.push([n,!!ok,actual]);if(!ok)result.bad.push([n,actual])};
for(const hz of [30,60,90,120,144])for(const reverse of [false,true]){
for(const beat of [0,5])for(const gap of [-.001,0,.001])for(const lethal of [false,true]){
reset(reverse);
castHeroSkill(p,0,0);p.activeMove.beat=beat;p.t=lancerBeats[beat]-.012;
attack(b,Math.PI);b.t=basicKit(b)[0].impact-(.012+gap);
p.hp=lethal?8:90;b.hp=lethal?6:90;
adv(.04,hz);
result.trades.push({hz,reverse,beat,gap,lethal,p:p.hp,b:b.hp,ko:[p.profile.kills,b.profile.kills],dmg:[battleRecord(p).damage,battleRecord(b).damage]});
}
reset(reverse);castHeroSkill(p,0,0);adv(.19,hz);
result.asst.push({hz,reverse,stamp:b.assistHits.get(p.profile),exact:3.16});
for(const wall of [false,true])for(const ward of ['none','front','back'])for(const flurry of [false,true]){
reset(reverse,72);if(wall){p.x=origin.x+20;b.x=p.x+100;tiles[cell(p)+1]=6}
if(ward!=='none'){b.shield=20;b.guardAngle=ward==='front'?Math.PI:0}
if(flurry)p.profile.skills=['lance_flurry'];
castHeroSkill(p,0,0);adv(1.44,hz);const sum=battleRecord(p).damage;reg([hz,reverse,wall,ward,flurry],sum===(wall||ward==='front'?0:flurry?50:42),sum)
}
for(const third of [0,1,2])for(const ward of ['none','front','back']){
reset(reverse,72);p.combo=third;p.until=20;if(ward!=='none'){b.shield=20;b.guardAngle=ward==='front'?Math.PI:0}attack(p,0);adv(.38,hz);
const d=battleRecord(p).damage;reg(['basic',hz,reverse,third,ward],d===(ward==='front'?0:[16,19,26][third]),d)
}
reset(reverse);castHeroSkill(p,0,0);p.hp=80;
for(let i=0;i<6;i++) {
 const d=[.16,.16,.16,.16,.16,.20][i];adv(d,hz);
}
reg(['six',hz,reverse],battleRecord(p).damage===42,battleRecord(p).damage);
}

result.age=[];result.arrow=[];result.extra=[];
for(const hz of [30,60,90,120,144])for(const reverse of [false,true]){
 for(const [first,last] of [['Q','melee'],['melee','Q']])for(const age of [9.999,10,10.001]){
  reset(reverse);const helper=p,killer=unit(p.x,makeProfile(lancerHero)),victim=b;
  Object.assign(killer,{x:p.x,y:p.y,inv:0});units=reverse?[killer,victim,helper]:[helper,victim,killer];
  const realImpact=(u,kind)=>{
   action(u,1,0,0);
   if(kind==='Q'){castHeroSkill(u,0,0);u.t=.159}
   else{attack(u,0);u.t=basicKit(u)[0].impact-.001}
   time+=1/hz;stepCombatFrame(1/hz)
  };
  time=10;realImpact(helper,first);const recorded=victim.assistHits.get(helper.profile);
  helper.x-=300;action(helper,1,0,0);action(victim,1,0,0);victim.inv=0;victim.hp=2;
  time=10+age;realImpact(killer,last);
  result.age.push({hz,reverse,first,last,age,stamp:recorded,assist:helper.profile.assists,expect:age<=10?1:0,kill:killer.profile.kills,dead:victim.profile.deaths});
 }
 for(const offset of [-.001,0,.001]){
  reset(reverse);b.profile=makeProfile(heroClasses.marksman);p.hp=6;b.hp=6;
  castHeroSkill(p,0,0);p.t=.16-.012;
  b.a=Math.PI;fireArrow(b,basicKit(b)[0]);const ar=arrows.at(-1);Object.assign(ar,{x:p.x+29*bodyScale(p)+(.012+offset)*ar.speed,y:p.y,dx:-1,dy:0});
  adv(.04,hz);result.arrow.push({hz,reverse,offset,ko:[p.profile.kills,b.profile.kills],dead:[p.profile.deaths,b.profile.deaths],damage:[battleRecord(p).damage,battleRecord(b).damage]})
 }
 for(const hidden of ['bush','disguise'])for(const at of ['in','out']){
  reset(reverse,at==='in'?72:320);
  if(hidden==='bush')tiles[cell(b)]=5;else b.disguise=true;
  const visibleBefore=visible(b,p);castHeroSkill(p,0,0);adv(1.38,hz);result.extra.push({hz,reverse,hidden,at,visibleBefore,dealt:battleRecord(p).damage,disguise:!!b.disguise})
 }
}
const assertions=[]
for(const r of result.trades){
 const g=r.gap,b=r.beat,l=r.lethal,actual=l?r.ko:r.dmg
 const expected=l?[+(g>=0),+(g<=0)]:[(b===0?6:12)*+(g>=0),16*+(g<=0||b===0)]
 assertions.push({id:'trade',...r,ok:actual.every((x,i)=>x===expected[i])})
}
for(const r of result.arrow)assertions.push({id:'arrow',...r,ok:r.ko[0]===+(r.offset>=0)&&r.ko[1]===+(r.offset<=0)})
for(const r of result.age)assertions.push({id:'age',...r,ok:r.assist===r.expect&&r.kill===1&&r.dead===1})
for(const r of result.asst)assertions.push({id:'stamp',...r,ok:Math.abs(r.stamp-r.exact)<1e-7})
for(const [id,ok,actual] of result.regular)assertions.push({id,ok,actual})
for(const r of result.extra)assertions.push({id:'camouflage',...r,ok:!r.visibleBefore&&r.dealt===(r.at==='in'?42:0)})
return {rows:assertions,fail:assertions.filter(v=>!v.ok)}
}
