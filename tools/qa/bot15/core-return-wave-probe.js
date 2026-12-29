()=>{
 cancelAnimationFrame(matchFrame);
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const rows=[],fails=[];
 const core='slasher_return_wave',sx=3200,sy=2400;
 const plus=(x,y)=>({x:sx+x,y:sy+y});
 const check=(name,ok,detail={})=>{const row={name,ok:Boolean(ok),...detail};rows.push(row);if(!ok)fails.push(row)}
 const near=(a,b,tol=1e-6)=>Math.abs(a-b)<=tol;
 const setup=(boost=true,extra=[],actors=[])=>{
   time=matchWall=20;wallStamp=1e15;matchMode='practice';pause=false;bot=false;keys={};queue=0;timedInputs=[];left=topRow=0;
   tiles.fill(0);arrows.length=items.length=loot.length=0;resetVfx();sfxSetMuted(true);
   const pf=makeProfile(heroClasses.assassin);
   pf.level=15;pf.skills=[...(boost?[core]:[]),...extra];
   p=unit(sx,pf);Object.assign(p,{y:sy,a:0,act:1,inv:0,hp:maxHp(p)});
   const target=(x,y,skills=[])=>{
    const q=unit(x,makeProfile(heroClasses.frontliner));q.profile.level=15;q.profile.skills=skills;
    Object.assign(q,{y,inv:0,act:1,hp:maxHp(q),a:Math.PI});return q
   };
   b=target(sx+1000,sy+800);
   units=[p,b,...actors.map(o=>target(sx+o[0],sy+o[1],o[2]??[]))];profiles=units.map(q=>q.profile);wild.reset();
   camera();mouse={x:p.x+1000-camX,y:p.y-camY};
 };
 const relocate=(q,point)=>Object.assign(q,point);
 const cast=()=>{p.act=4;fireArrow(p,p.profile.heroClass.skills[1]);p.act=1;p.t=0;return arrows[0]};
 const stepReturn=dt=>{time+=dt;stepCombatFrame(dt)};
 const run=(hz,sec=.9,fn)=>{let now=0,n=0;while(now<sec-1e-9){
   const dt=Math.min(hz?1/hz:[.011,.024,.007,.031,.018][n%5],sec-now);stepReturn(dt);now+=dt;n++;if(fn)fn(now,dt)
 }};
 const finishTurn=()=>stepReturn(246/720);
 const base=()=>Math.round(basicKit(p)[0].damage*2*levelDmgMult(p));
 const half=()=>Math.round(basicKit(p)[0].damage*levelDmgMult(p)*(has(p,'keen')?1.12:1));
 const deck=passiveMap[core];
 check('card registered at level9',deck?.heroClass==='assassin'&&deck.minLevel===9);
 setup(false);p.profile.level=8;check('not offered below min',!availablePassives(p).some(s=>s.id===core));p.profile.level=9;check('offered at min',availablePassives(p).some(s=>s.id===core));b.profile.level=15;check('not offered to non-assassin',!availablePassives(b).some(s=>s.id===core));
 for(const hz of [30,60,120,144,0]){
   setup(false);let a=cast();run(hz,.8);check(hz+' original unchanged',!arrows.length&&!a.returning);
   setup();a=cast();let turn=null,last=null,turns=0;
   run(hz,.9,(t)=>{
     if(a.returning&&!turn){turn={t,x:a.x,y:a.y};turns++}
     if(arrows.length)last={t,x:a.x,y:a.y};
   });
   check(hz+' exactly one bounded return',turns===1&&!arrows.length&&turn.x<=sx+246+1e-6&&turn.x>=sx+222-1e-6&&Math.abs(turn.y-sy)<1e-6&&last.t<=.7,{turn,last})
   setup(true,['slasher_reaper_edge','keen']);
   a=cast();finishTurn();
   check(hz+' turn exact',a.returning&&near(a.x,sx+246)&&near(a.remaining,246)&&a.move.kick===0&&!a.move.executeBonus&&!a.ambush);
   relocate(b,plus(120,0));b.hp=Math.ceil(maxHp(b)*.33);
   const initial=b.hp,expected=half();let seen=0;
   run(hz,.55,()=>{if(a.hits.has(b))seen++});
   check(hz+' return half normal damage no execute/knockup',initial-b.hp===expected&&b.act!==7&&b.v===0&&seen>0&&!arrows.length,{initial,after:b.hp,expected,seen});
   setup();a=cast();finishTurn();relocate(b,plus(115,0));b.profile.skills=['guard'];const h=b.hp;
   run(hz,.5);
   check(hz+' guard on return',h-b.hp===Math.round(basicKit(p)[0].damage*levelDmgMult(p)*.85));
   setup();relocate(b,plus(105,0));const before=b.hp;a=cast();run(hz,.9);
   check(hz+' normal outbound inv not forcibly bypassed',before-b.hp===base(),{dmg:before-b.hp,expected:base()});
   setup();a=cast();finishTurn();relocate(b,plus(125,0));b.inv=1;const hInv=b.hp;run(hz,.5);
   check(hz+' existing inv blocks return',b.hp===hInv);
   setup();relocate(b,plus(125,0));const hOut=b.hp;a=cast();finishTurn();
   relocate(b,plus(125,0));Object.assign(b,{inv:0,act:1,v:0,dir:0});
   run(hz,.5,()=>{if(a.hits.has(b)){b.inv=0;relocate(b,plus(a.x-5,a.y-sy))}});
   check(hz+' separate hit set once only upon return',hOut-b.hp===base()+half()&&!arrows.length,{dmg:hOut-b.hp,expected:base()+half()});
   setup();a=cast();finishTurn();relocate(p,plus(0,180));relocate(b,plus(100,120));const hMove=b.hp;
   run(hz,.1);
   check(hz+' moving caster changes direction',a.returning&&a.dy>.3);
   run(hz,.5);
   check(hz+' changed line can hit target off outbound line',hMove-b.hp===half()&&!arrows.length);
   setup();a=cast();finishTurn();relocate(p,plus(-900,400));let min=246;
   run(hz,.7,()=>{min=Math.min(min,a.remaining)});
   check(hz+' cannot chase caster indefinitely',!arrows.length&&min>=-1e-7);
   setup();tiles[cell(plus(160,0))]=6;a=cast();run(hz,.9);check(hz+' outbound wall cancels return',!a.returning&&!arrows.length);
   setup();a=cast();finishTurn();tiles[cell(plus(160,0))]=6;relocate(b,plus(70,0));const hWall=b.hp;run(hz,.6);
   check(hz+' new wall blocks return',!arrows.length&&b.hp===hWall);
   setup();a=cast();finishTurn();relocate(b,plus(110,0));b.shield=time+5;b.guardAngle=0;const hs=b.hp;
   run(hz,.6);check(hz+' face shield intercepts return',!arrows.length&&b.hp===hs&&b.blockedAt>=20);
   setup();a=cast();p.hp=0;run(hz,.9);check(hz+' dead owner cancels turnaround',!a.returning&&!arrows.length);
   setup();a=cast();finishTurn();p.profile.deaths++;p.hp=maxHp(p);run(hz,.9);check(hz+' new life cannot catch old wave',!arrows.length&&near(a.remaining,246));
   setup();a=cast();finishTurn();p.profile.skills=[];relocate(b,plus(100,0));const hLife=b.hp;run(hz,.6);check(hz+' cast snapshot persists after skill list change',hLife-b.hp===half());
   setup(false);a=cast();p.profile.skills=[core];run(hz,.6);check(hz+' acquiring card mid-flight not retroactive',!a.returning&&!arrows.length);
 }
 setup();let a=cast();finishTurn();matchMode='ffa';wild.reset();const actors=wild.targets(),king=actors.find(q=>q.id==='mushroom-king');
 actors.forEach((q,i)=>relocate(q,plus(1500+i*100,700)));relocate(king,plus(125,0));const hp=king.hp;run(60,.5);check('return no extra wild farm',king.hp===hp&&!arrows.length);
 setup(true,[],[[120,0],[75,40],[150,-40]]);
 a=cast();for(const q of units.slice(2)){relocate(q,plus(900,600))}
 finishTurn();[[-126,0],[-171,40],[-96,-40]].forEach((xy,i)=>relocate(units[i+2],plus(246+xy[0],xy[1])));
 const h=units.slice(2).map(q=>q.hp);run(60,.6);
 check('multiple unique return contacts',units.slice(2).every((q,i)=>h[i]-q.hp===half()),{damages:units.slice(2).map((q,i)=>h[i]-q.hp)});
 for(const hz of [30,60,120,144])for(const reversed of [true,false])for(const lead of [-.015,0,.015]){
  setup(true,[],[[900,600]]);
  const archer=units[2], incoming=heroClasses.marksman.basic[0];
  archer.profile=makeProfile(heroClasses.marksman);archer.profile.level=15;archer.hp=maxHp(archer);
  a=cast();finishTurn();relocate(b,plus(146,0));
  const expectedTime=arrowContacts(a,246).find(v=>v.target===b).entry/a.speed;
  relocate(archer,plus(-28-29-950*(expectedTime+lead),0));archer.a=0;archer.act=2;
  fireArrow(archer,incoming);archer.act=1;
  if(reversed)arrows.reverse();p.hp=1;
  const hp=b.hp,expected=lead<0?0:half();
  run(hz,.5);
  check('owner death timing '+hz+' '+reversed+' '+lead,!p.hp&&hp-b.hp===expected&&!arrows.length,{damage:hp-b.hp,expected});
 }
 for(const hz of [30,60,120,144,0]){
  setup();p.x=3440-246;tiles[cell({x:3440,y:sy})]=6;a=cast();run(hz,.9);
  check('wall precisely at max range '+hz,!a.returning&&!arrows.length,{returning:a.returning,x:a.x});
  setup();left=20;p.x=(W-left)*T-246;a=cast();run(hz,.9);
  check('bo precisely at max range '+hz,!a.returning&&!arrows.length,{returning:a.returning,x:a.x});
  setup();a=cast();finishTurn();left=Math.floor(a.x/T)+1;p.x=left*T+40;run(hz,.6);
  check('bo closes on returning wave '+hz,!arrows.length);
 }
 return {n:rows.length,passed:rows.length-fails.length,rows,fails}
}
