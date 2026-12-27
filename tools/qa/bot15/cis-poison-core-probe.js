()=>{
 const oldGain=gainXP,checks=[];
 const check=(name,value,info={})=>checks.push({name,ok:Boolean(value),info});
 const baseX=2440,baseY=2440;
 gainXP=()=>{};
 const mk=(hero,x,y)=>{
  const q=unit(x,makeProfile(hero));
  Object.assign(q,{x,y,inv:0,act:1,a:0,next:0,lastCombat:time});
  return q
 };
 function setup(lv=9,branch='poison',seed=true,deep=true,targets=[]){
  time=8;left=topRow=0;tiles.fill(0);loot.length=items.length=arrows.length=poisonSeeds.length=0;bursts=[];resetVfx();refill=itemRefill=Infinity;
  keys={};queue=0;previewRank=0;bot=false;matchMode='practice';pause=false;matchWall=8;
  p=mk(druidHero,baseX,baseY);p.profile.level=3;
  if(branch){if(!chooseSkill(p,{poison:'druid_poison_1',bear:'druid_bear_form',wolf:'druid_wolf_form'}[branch]))throw Error('branch')}
  p.profile.level=lv;
  if(seed&&lv>=6&&!chooseSkill(p,'druid_poison_seed'))throw Error('Mầm Phục');
  if(deep&&lv>=9&&!chooseSkill(p,'druid_poison_deep'))throw Error('Độc Thâm');
  p.hp=maxHp(p);
  units=[p,...targets.map(v=>mk(jungleFrontHero,baseX+v[0],baseY+v[1]))];b=units[1];profiles=units.map(q=>q.profile);wild.reset();
  mouse={x:800,y:400};camera();
  return p
 }
 function tick(seconds,hz=60){
  for(let i=0;i<Math.round(seconds*hz);i++){
   stepMatch(1/hz);
   if(i%12===0){resetVfx();bursts=bursts.filter(v=>time-v.t<.4)}
  }
 }
 const cast=(i,hz=60,angle=0)=>{
  if(!castHeroSkill(p,i,angle))throw Error('cast '+i);
  tick(.8,hz)
 };
 const moveTarget=(q,x,y)=>Object.assign(q,{x,y,next:Infinity});
 const resetE=()=>{p.profile.skillReady[1]=0;action(p,1,0,0)};
 for(const branch of ['poison','bear','wolf']){
  setup(3,branch,false,false);
  for(const lv of [3,6,9,15]){
   p.profile.level=lv;
   const ids=availablePassives(p).map(s=>s.id);
   check('draft eligibility '+branch+' '+lv,ids.includes('druid_poison_seed')===(branch==='poison'&&lv>=6)&&ids.includes('druid_poison_deep')===(branch==='poison'&&lv>=9)&&!ids.includes('druid_poison_2')&&!ids.includes('druid_poison_3'),{ids})
  }
 }
 setup(9,'poison',false,true);
 check('Deep independent of seed / unchanged basic reach',has(p,'druid_poison_deep')&&!has(p,'druid_poison_seed')&&basicKit(p).every(m=>m.projectileRange===180));
 const oldNames=passiveSkills.map(s=>s.id);
 check('catalog names',!oldNames.includes('druid_poison_2')&&!oldNames.includes('druid_poison_3')&&passiveMap.druid_poison_seed.minLevel===6&&passiveMap.druid_poison_deep.minLevel===9);
 for(const hz of [30,60,120])for(const lv of [6,9]){
  const deep=lv>=9;
  setup(lv,'poison',true,deep,[[1,-120]]);
  const m=druidHero.skills[1],end=bowMuzzle(p,0).x+m.projectileRange;
  castHeroSkill(p,1,0);tick(.72,hz);
  let seed=poisonSeeds[0],victim=units[1];
  check('positive expiry '+hz+' '+lv,poisonSeeds.length===1&&Math.abs(seed.x-end)<1e-7&&Math.abs(seed.armedAt-seed.expiresAt+2.15)<1e-7,{seed:seed&&[seed.x,seed.y,seed.armedAt,seed.expiresAt],end});
  if(!seed)continue;
  moveTarget(victim,seed.x,seed.y);
  const hp=victim.hp;victim.disguise=true;
  tick(.04,hz);
  check('unarmed visual / no invisible reveal '+hz+' '+lv,poisonSeeds.length===1&&!victim.venom&&victim.disguise&&victim.hp===hp);
  while(time<seed.armedAt+.1)tick(1/hz,hz);
  check('armed trigger no direct/CC/reveal '+hz+' '+lv,poisonSeeds.length===0&&victim.hp===hp&&victim.venom?.[0].left===(deep?6:4)&&victim.venom?.[0].profile===p.profile&&victim.disguise&&!victim.rootUntil&&!victim.stunUntil);
  const count=deep?6:4,damage=count*Math.round(m.status.flatPerSec+.02*maxHp(victim));
  tick(count+.1,hz);
  check('tick total '+hz+' '+lv,Math.abs(hp-victim.hp-damage)<1e-7&&!victim.venom&&!victim.disguise,{hp,actual:victim.hp,damage});
 }
 for(const hz of [30,60,120]){
  setup(9,'poison',false,true,[[110,0]]);
  let victim=units[1],hp=victim.hp;cast(1,hz);
  check('direct E retains damage and 6 ticks '+hz,hp-victim.hp===18&&victim.venom?.[0].left===6&&poisonSeeds.length===0);
  const first=victim.venom?.[0],next=first?.next;
  tick(.2,hz);resetE();cast(1,hz);
  const oldTicks=Math.max(0,Math.floor(time-next+1e-7)+1);
  check('normal second application keeps original countdown and adds independent 6 ticks '+hz,victim.venom?.length===2&&victim.venom[0]===first&&first.left===6-oldTicks&&Math.abs(first.next-next-oldTicks)<1e-7&&victim.venom[1].left===6&&victim.venom[1].next>next);
  setup(9,'poison',true,true,[[110,0]]);
  cast(1,hz);
  check('direct contact no seed '+hz,poisonSeeds.length===0&&units[1].venom?.[0].left===6);
  setup(9,'poison',true,true,[[110,0]]);
  units[1].shield=time+5;units[1].guardAngle=Math.PI;
  cast(1,hz);
  check('shield stop no seed '+hz,poisonSeeds.length===0&&!units[1].venom);
  setup(9,'poison',true,true);
  tiles[(Math.floor(baseY/T))*W+Math.floor((baseX+156)/T)]=6;
  cast(1,hz);
  check('wall stop no seed '+hz,poisonSeeds.length===0);
  setup(9,'poison',true,true);
  const x=Math.floor((baseX+180)/T);left=0;topRow=0;p.x=(W-1)*T-60;
  cast(1,hz);
  check('world boundary stop no seed '+hz,poisonSeeds.length===0,{x:p.x});
  setup(9,'poison',true,true);
  cast(0,hz);check('Q miss no seed '+hz,poisonSeeds.length===0);
  p.combo=2;p.until=time+1;attack(p,0);tick(.9,hz);check('flask miss no seed '+hz,poisonSeeds.length===0);
  setup(9,'poison',false,true);
  cast(1,hz);check('without core no seed '+hz,poisonSeeds.length===0);
 }
 for(const hz of [30,60,120])for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2,Math.PI/4]){
  const mx=Math.cos(angle),my=Math.sin(angle);
  for(const index of [0,1])for(const delta of [-.1,.1]){
   setup(9,'poison',true,true,[[0,-150]]);
   const q=units[1],origin=bowMuzzle(p,angle),m=druidHero.skills[index],d=m.projectileRange+29+delta;
   moveTarget(q,origin.x+mx*d,origin.y+my*d);
   const hp=q.hp;cast(index,hz,angle);
   check('Druid Q/E edge '+hz+' '+angle+' '+index+' '+delta,(delta<0?hp-q.hp===m.damage:q.hp===hp)&&(!index||delta<0?!poisonSeeds.length:poisonSeeds.length===1),{actual:hp-q.hp,range:m.projectileRange,angle});
  }
  for(const delta of [-.1,.1]){
   setup(9,'poison',false,true,[[0,-150]]);
   const q=units[1];p.profile=makeProfile(penetratorHero);p.hp=maxHp(p);
   const origin=bowMuzzle(p,angle),m=basicKit(p)[0],d=m.projectileRange+29+delta;
   moveTarget(q,origin.x+mx*d,origin.y+my*d);
   const hp=q.hp;attack(p,angle);tick(.9,hz);
   check('Pen normal edge '+hz+' '+angle+' '+delta,(delta<0?hp-q.hp===m.damage:q.hp===hp)&&m.projectileRange===285,{actual:hp-q.hp,range:m.projectileRange})
  }
 }
 check('approved current Druid skill ranges',druidHero.skills.every(m=>m.projectileRange===300)&&druidHero.forms.bear.skills[0].projectileRange===260&&druidHero.forms.wolf.skills[1].dashRange===160&&basicKit({profile:makeProfile(penetratorHero)})[0].projectileRange===285);
 setup(9,'poison',true,true,[[0,-160],[0,160]]);
 cast(1);
 let seed=poisonSeeds[0],a=units[1],c0=units[2];
 while(time<seed.armedAt+.04)tick(1/60);
 moveTarget(a,seed.x+5,seed.y);a.inv=1;
 moveTarget(c0,seed.x,seed.y+4);
 tick(1/60);
 check('inv first skip, second consume',!a.venom&&c0.venom?.[0].left===6&&poisonSeeds.length===0);
 setup(9,'poison',true,true,[[0,-160],[0,160]]);
 cast(1);seed=poisonSeeds[0];a=units[1];c0=units[2];
 moveTarget(a,seed.x,seed.y-12);moveTarget(c0,seed.x,seed.y);
 a.inv=1;c0.inv=1;while(time<seed.armedAt+.06)tick(1/60);
 check('all inv keep seed',poisonSeeds.length===1&&!a.venom&&!c0.venom);
 c0.inv=.001;tick(1/60);
 check('expiry then consume',poisonSeeds.length===0&&c0.venom?.[0].left===6&&!a.venom);
 setup(9,'poison',true,true,[[0,-160],[0,160]]);
 cast(1);seed=poisonSeeds[0];a=units[1];c0=units[2];time=seed.armedAt+.1;
 moveTarget(a,seed.x+78,seed.y);moveTarget(c0,seed.x,seed.y-38);
 beginPoisonSeedMotion(time,time+.1);
 shift(a,Math.PI,50);shift(c0,Math.PI/2,60);
 time+=.1;finishPoisonSeedMotion();
 check('chronological entrant beats array order',!a.venom&&c0.venom?.[0].left===6&&poisonSeeds.length===0);
 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];time=seed.armedAt+.1;
 moveTarget(a,seed.x+40,seed.y);
 beginPoisonSeedMotion(time,time+.02);shift(a,Math.PI,20);a.inv=.2;
 time+=.02;finishPoisonSeedMotion();
 check('prior entry before later inv not lost',a.venom?.[0].left===6&&!poisonSeeds.length);
 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];time=seed.armedAt+.1;
 moveTarget(a,seed.x+40,seed.y);a.inv=.2;
 beginPoisonSeedMotion(time,time+.02);shift(a,Math.PI,20);time+=.02;finishPoisonSeedMotion();
 check('inv throughout accepted segment cannot consume',!a.venom&&poisonSeeds.length===1);
 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];time=seed.armedAt+.1;
 moveTarget(a,seed.x+60,seed.y);
 beginPoisonSeedMotion(time,time+.02);moveTarget(a,seed.x-60,seed.y);time+=.02;finishPoisonSeedMotion();
 check('unrecorded teleport across seed not swept',!a.venom&&poisonSeeds.length===1);
 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];
 const wallX=Math.floor(seed.x/T)+1;seed.x=wallX*T-1;moveTarget(a,wallX*T+18,seed.y);
 tiles[Math.floor(seed.y/T)*W+wallX]=6;
 time=seed.armedAt+.1;tick(1/60);
 check('seed does not affect wall-opposite invalid point',!a.venom&&poisonSeeds.length===1);
 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];
 seed.x=2800.1;seed.y=2794.9;
 tiles[34*W+34]=6;
 moveTarget(a,2781,2818.1);time=seed.armedAt+.1;
 tick(1/60);
 check('legal wall-corner bodies no through-wall poison',safe(a)&&poisonSeedValid(seed)&&dist(a,seed)<32&&!splashPath(seed,a)&&!a.venom&&poisonSeeds.length===1,{safe:safe(a),d:dist(a,seed),path:splashPath(seed,a)});
 setup(9,'poison',true,true);
 matchMode='ffa';time=210;left=20;topRow=14;
 p.x=left*T+40;p.y=topRow*T+200;
 cast(1,60,Math.PI);
 check('actual shrinking safe-zone boundary no seed',!poisonSeeds.length);
 matchMode='practice';

 setup(9,'poison',true,true,[[0,-150]]);
 cast(1);seed=poisonSeeds[0];a=units[1];time=seed.armedAt+.1;
 moveTarget(a,seed.x,seed.y);a.disguise=true;const before=[a.hp,a.assistHits.size,p.profile.kills,p.profile.xp];
 tick(1/60);
 check('seed apply does not score immediately',a.venom?.[0].left===6&&a.hp===before[0]&&a.assistHits.size===before[1]&&p.profile.kills===before[2]&&p.profile.xp===before[3]&&a.disguise);
 tick(1.1);
 check('normal attributed tick after seed',a.hp<before[0]&&a.assistHits.has(p.profile)&&!a.disguise);
 for(const cover of ['disguise','grass','ordinary']){
  setup(9,'poison',true,true,[[0,-150]]);
  const q=units[1];
  if(cover==='ordinary'){
   moveTarget(q,baseX+130,baseY);cast(1);q.disguise=true
  }else{
   cast(1);const placed=poisonSeeds[0];time=placed.armedAt+.03;moveTarget(q,placed.x,placed.y);
   if(cover==='disguise')q.disguise=true;
   else tiles[cell(q)]=5;
   tick(1/60)
  }
  let seen=0;
  const oldStatusFx=vfxStatusTick;
  vfxStatusTick=(u,k)=>{if(u===q&&k==='venom')seen++;oldStatusFx(u,k)};
  q.statusFxAt=0;const hp=q.hp,credit=q.assistHits.size,hasMarker=!!q.venom?.[0].seedPlaced;
  tick(.3);
  check('pre-damage status concealment '+cover,q.hp===hp&&q.assistHits.size===credit&&(cover==='ordinary'?seen>0&&!hasMarker:seen===0&&hasMarker&&!visible(q,p)),{seen,hasMarker});
  if(cover==='disguise'){
   tick(.8);
   check('damage reveal enables seed status particles',q.hp<hp&&q.assistHits.has(p.profile)&&!q.disguise&&seen>0,{seen,hp:q.hp})
  }else if(cover==='grass'){
   tiles[cell(q)]=0;tick(.3);
   check('visible target leaving grass emits status before damage',q.hp===hp&&seen>0&&visible(q,p),{seen})
  }
  vfxStatusTick=oldStatusFx
 }

 setup(9,'poison',true,true);
 cast(1);seed=poisonSeeds[0];let was=seed;resetE();cast(1,60,Math.PI);
 check('replacement per owner',poisonSeeds.length===1&&poisonSeeds[0]!==was&&poisonSeeds[0].x<baseX);
 const own=poisonSeeds[0];tick(3);
 check('expiry clears harmlessly',poisonSeeds.length===0&&time>=own.expiresAt);
 setup(9,'poison',true,true);
 cast(1);seed=poisonSeeds[0];resetE();tiles[Math.floor(baseY/T)*W+Math.floor((baseX-156)/T)]=6;cast(1,60,Math.PI);
 check('wall stopped new cast does not remove old seed',poisonSeeds.length===1&&poisonSeeds[0]===seed);
 setup(9,'poison',true,true);
 cast(1);seed=poisonSeeds[0];
 tiles[Math.floor(seed.y/T)*W+Math.floor(seed.x/T)]=6;tick(1/60);
 check('terrain boundary removes invalid seed',poisonSeeds.length===0);
 setup(9,'poison',true,true,[[350,0]]);
 p.profile.skillReady[0]=Infinity;
 const pursuer=units[1];pursuer.a=Math.PI;pursuer.act=1;
 const casted=botCast(p,{near:1},pursuer,dist(p,pursuer),0);
 check('bot proactive visible pursuit cast',casted&&p.activeMove===druidHero.skills[1]);
 setup(9,'poison',true,true,[[0,-170]]);
 cast(1);seed=poisonSeeds[0];a=units[1];moveTarget(a,seed.x+110,seed.y);
 const brain={style:'cautious',history:[],retreatAt:0,waitAt:0,side:1};
 botLook(a,brain);
 check('bot detects visible armed or warning seed',brain.trap===seed&&brain.hazard===seed);
 setup(9,'poison',true,true);
 cast(1);resetCanvasFrame();world();g.restore();
 check('render seed on real world / canvas clean',poisonSeeds.length===1&&Number.isFinite(g.getTransform().a));
 practiceCdBtn.click();check('practice reset removes seed',!poisonSeeds.length);
 resetGame();check('restart resets seed and upgrades',!poisonSeeds.length&&p.profile.level===1&&p.profile.skills.length===0);
 gainXP=oldGain;
 return checks
}
