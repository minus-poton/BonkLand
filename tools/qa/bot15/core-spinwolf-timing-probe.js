()=>{
 const rows=[];
 for(const fps of [30,60,90,120,144])for(const delta of [-.001,0,.001])for(const reverse of [false,true])for(const useHunt of [false,true]){
  if(useHunt&&!passiveMap.druid_wolf_hunt)continue;
  matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx();
  p=unit(2400,makeProfile(druidHero));p.y=2440;p.profile.level=9;chooseSkill(p,'druid_wolf_form');if(useHunt)chooseSkill(p,'druid_wolf_hunt');p.hp=1;p.lastCombat=time;
  b=unit(2525,makeProfile(jungleFrontHero));b.y=2440;b.profile.level=15;b.hp=1;b.a=Math.PI;b.lastCombat=time;
  units=reverse?[b,p]:[p,b];profiles=units.map(q=>q.profile);wild.reset();
  requestSkill(p,1,0);
  for(let i=0;i<fps;i++){stepMatch(1/fps);if(p.act===4&&p.activeMove&&!p.activeMove.dashRange)break}
  const now=p.activeMove.impact-p.t,m=basicKit(b)[0];action(b,2,m.duration,Math.PI);b.t=m.impact-now-delta;
  const init={t:[p.t,b.t],impacts:[p.activeMove.impact,m.impact],dist:dist(p,b)},trace=[];
  for(let k=0;k<Math.ceil(.2*fps);k++){trace.push({k,t:time,contact:fighterEventTimes(1/fps),due:[...dueMelee(1/fps).values()].map(v=>v.at),hp:[p.hp,b.hp],act:[p.act,b.act]});stepMatch(1/fps)}
  const actual=[p.hp>0,b.hp>0],expected=delta>0?[true,false]:delta<0?[false,true]:[false,false];
  const charge=useHunt?wolfHuntCharge(p):false,ok=actual[0]===expected[0]&&actual[1]===expected[1]&&charge===Boolean(useHunt&&delta>0);
  rows.push({fps,delta,reverse,useHunt,expected,actual,charge,ok,init,trace})
 }
 return {rows,fail:rows.filter(v=>!v.ok)}
}
