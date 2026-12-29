()=>{
 cancelAnimationFrame(matchFrame);
 const res=[],check=(n,b,d)=>res.push({n,ok:!!b,why:b?undefined:d}), stamps={};
 const setup=(...heroes)=>{bot=false;pause=false;time=10;left=topRow=0;tiles.fill(0);fx=[];refill=itemRefill=Infinity;arrows.length=items.length=loot.length=0;bursts=[];keys={};queue=0;matchWall=0;
 units=heroes.map((h,i)=>Object.assign(unit(0,makeProfile(h)),{x:1180+i*64,y:840,inv:0,a:i?Math.PI:0,dead:Infinity}));profiles=units.map(u=>u.profile);p=units[0];b=units[1];return units;};
 const tick=(n,rate=60)=>{for(let i=0;i<n;i++)stepMatch(1/rate)};
 const human=heroClasses.frontliner,d=druidHero,arch=heroClasses.marksman;
 {
  const [src,tgt]=setup(human,human),move=d.forms.bear.skills[0]
  tgt.x=src.x+210
  druidStatus(src,tgt,move)
  check('hook stays at impact',dist(src,tgt)===210)
  advanceArrows(.1)
  check('hook travels over time',dist(src,tgt)>62&&dist(src,tgt)<210)
  advanceArrows(.15)
  check('hook stops near bear',Math.abs(dist(src,tgt)-62)<.01&&!tgt.bearPull)
  tgt.x=src.x+210
  druidStatus(src,tgt,move)
  tiles[cell({x:src.x+105,y:src.y})]=6
  advanceArrows(.1)
  check('hook stops at blocked path',!tgt.bearPull&&dist(src,tgt)===210)
 }
 for(const [id,hc] of [['druid_bear_form',d],['druid_wolf_form',d],['vigor',human]]){
  const [victim,src]=setup(human,hc);src.hp=0;src.dead=time+1.2;src.profile.level=2;src.profile.xp=needed(src.profile)-1;
  const only=availablePassives({...src,profile:{...src.profile,level:3}}).map(s=>s.id);const orig=Math.random;Math.random=()=>(only.indexOf(id)+.1)/only.length;victim.venom=[{profile:src.profile,next:time,left:1,status:{flatPerSec:3}}];advanceArrows(.02);Math.random=orig;const k=src.profile.kills;const prior=src.hp;
  check('no ghost after '+id,src.profile.skills.includes(id)&&src.hp===0&&src.dead>time,{hp:src.hp,ids:src.profile.skills,pool:only});check('corpse unhittable '+id,hit(victim,src,{damage:999,kick:0})===false&&src.profile.kills===k,{hp:src.hp});
  tick(75);check('form/upgrade retained on real respawn '+id,src.dead===Infinity&&src.hp===maxHp(src)&&src.profile.skills.includes(id),{hp:src.hp,dead:src.dead,now:time,prior});
 }
 {
 const [src,tgt]=setup(d,human);src.x=1200;tgt.x=1350;src.a=0;const move=d.skills[1];fireArrow(src,move);for(let i=0;i<5;i++)advanceArrows(.05);
 check('single-target projectile poison',!!tgt.venom&&tgt.hp===maxHp(tgt)-18,{hp:tgt.hp,v:tgt.venom});const hp=tgt.hp;
 for(let i=1;i<=4;i++){time+=1;advanceArrows(.016)}check('poison has exactly three ticks',hp-tgt.hp===3*Math.round(move.status.flatPerSec+.02*maxHp(tgt))&&!tgt.venom,{hp,after:tgt.hp});
 time=20;src.a=0;tgt.hp=4;tgt.inv=0;tgt.venom=[{profile:src.profile,next:time,left:2,status:{flatPerSec:7}}];tgt.bleed=[{profile:src.profile,next:time,left:2,status:{flatPerSec:8}}];advanceArrows(.05);advanceArrows(.05);check('coincident lethal bleed + poison only one KO',tgt.hp===0&&tgt.profile.deaths===1&&src.profile.kills===1,{hp:tgt.hp,k:src.profile.kills,d:tgt.profile.deaths});tick(75);const before=tgt.hp;tick(125);check('revive cleans DOT and preserves HP',before===tgt.hp&&!tgt.venom&&!tgt.bleed,{before,after:tgt.hp});
 }
 {
 const [s,t]=setup(d,human);t.x=s.x+130;fireArrow(s,d.skills[0]);advanceArrows(.2);const x=t.x,ok1=t.rootUntil>time;t.a=0;shift(t,0,20);const canCast=castHeroSkill(t,0,Math.PI);check('root blocks movement not casts',ok1&&x===t.x&&canCast,{r:t.rootUntil,ok1,x,now:t.x,canCast});
 }
 for(const through of [false,true]){
  const [s,t]=setup(arch,human),scenario=through?'wall':'open';
  s.x=1190;t.x=1380;s.a=0;
  if(through)tiles[cell({x:1240,y:840})]=6;
  castHeroSkill(s,1,0);
  fireArrow(s,basicKit(s)[0]);
  advanceArrows(.25);
  check('parallel volley '+(through?'blocked by wall':'both arrows strike'),maxHp(t)-t.hp===(through?0:26),{hp:t.hp});
  check(scenario+' first volley leaves one charge',s.tripleShots===1&&s.profile.skillReady[1]<=time,{shots:s.tripleShots,ready:s.profile.skillReady[1]});
  time+=1;
  const before=arrows.length;
  fireArrow(s,basicKit(s)[0]);
  const ready=s.profile.skillReady[1];
  check(scenario+' second volley starts 12s cooldown',arrows.length===before+2&&s.tripleShots===0&&ready===time+12,{arrows:arrows.length-before,shots:s.tripleShots,ready});
  fireArrow(s,basicKit(s)[0]);
  check(scenario+' third shot is normal',arrows.length===before+3&&s.profile.skillReady[1]===ready,{arrows:arrows.length-before-2,ready:s.profile.skillReady[1]});
 }
 {
  const [s]=setup(arch,human);
  castHeroSkill(s,1,0);
  time=14.9;tick(1);
  check('unused volleys last five seconds',s.tripleShots===2&&s.tripleShotsUntil===15,{shots:s.tripleShots,until:s.tripleShotsUntil});
  time=15-1/60;tick(1);
  check('expiry starts 12s cooldown',s.tripleShots===0&&s.profile.skillReady[1]===time+12,{shots:s.tripleShots,ready:s.profile.skillReady[1]});
 }
 {
 const [s,t,u]=setup(d,human,human);s.x=1160;t.x=1275;u.x=1300;u.y=872;s.a=0;fireArrow(s,d.basic[2]);advanceArrows(.3);check('flask splash poisons both nearby targets',t.venom&&u.venom&&!s.venom&&s.hp===maxHp(s),{hp:t.hp,hp2:u.hp});
 }
 {
 const [a,b,x]=setup(human,human,human);a.hp=b.hp=7;x.x+=600;attack(a,0);attack(b,Math.PI);a.t=b.t=currentStrike(a).impact-.001;stepUnits(.016);check('true reciprocal lethal trade',a.hp===0&&b.hp===0&&a.profile.kills===1&&b.profile.kills===1&&a.profile.deaths===1&&b.profile.deaths===1,{hp:[a.hp,b.hp],k:[a.profile.kills,b.profile.kills],d:[a.profile.deaths,b.profile.deaths]});
 }
 {
 const [s,t,helper]=setup(human,human,arch);helper.x=1300;t.hp=10;t.assistHits.set(helper.profile,time-9.99);hit(s,t,{damage:999,kick:0});check('assist only to contributor, never killer',s.profile.assists===0&&helper.profile.assists===1&&t.profile.deaths===1,{sa:s.profile.assists,ha:helper.profile.assists});
 }
 {
 const [w,t]=setup(d,human);w.profile.level=3;chooseSkill(w,'druid_wolf_form');w.hp=45;t.x=w.x-58;castHeroSkill(w,1,0);tick(50,90);check('wolf dash away does not snap behind',t.hp===maxHp(t)&&w.x>1250,{hp:t.hp,x:w.x});
 }
 return {n:res.length,ok:res.filter(x=>x.ok).length,fail:res.filter(x=>!x.ok)};
}
