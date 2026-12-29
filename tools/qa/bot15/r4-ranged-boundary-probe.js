() => {
  cancelAnimationFrame(matchFrame);
  const failures=[], count={}, ranges=[30,60,90,120,144], A=heroClasses.marksman, F=heroClasses.frontliner;
  const check=(kind,name,actual,expected)=>{
    count[kind]=(count[kind]||0)+1;
    if(actual!==expected)failures.push({kind,name,actual,expected});
  };
  function scene(mode='basic',reverse=false){
    matchMode='practice';time=10;bot=false;pause=false;left=topRow=0;tiles.fill(0);
    refill=itemRefill=Infinity;arrows.length=items.length=loot.length=0;bursts=[];keys={};queue=0;resetVfx();
    const druid=mode==='venom'||mode==='flask', a=unit(0,makeProfile(druid?druidHero:A)), t=unit(0,makeProfile(F));
    units=reverse?[t,a]:[a,t];profiles=units.map(o=>o.profile);p=a;b=t;
    Object.assign(a,{x:1500,y:1610,a:0,inv:0});Object.assign(t,{x:1640,y:1638.9,inv:0});
    wild.reset();
    if(mode==='E3')a.profile.skills.push('penetrator_storm_volley');
    if(mode==='E2'||mode==='E3')castHeroSkill(a,1,0);
    const move=mode==='Q'?A.skills[0]:mode==='venom'?druidHero.skills[1]:
      mode==='flask'?druidHero.basic[2]:A.basic[0];
    a.act=mode==='Q'?3:mode==='flask'||mode==='venom'?4:2;
    fireArrow(a,move);action(a,1,0,0);return [a,t,arrows[0]];
  }
  function play(t,hz){for(let n=0;n<Math.ceil(t*hz);n++)stepMatch(1/hz);}
  for(const hz of ranges)for(const reverse of [false,true])for(const gate of ['inv','shield'])for(const expiry of [.003,.010,.017,.022,.030]){
    const [,t,shot]=scene('basic',reverse),dx=16,r=29,dy=28.9,chord=Math.sqrt(r*r-dy*dy);
    const enter=(dx-chord)/shot.speed,exit=(dx+chord)/shot.speed;
    shot.x=t.x-dx;shot.remaining-=shot.x-shot.sx;
    if(gate==='inv')t.inv=expiry;
    else{t.held='shield';wild.use(t,Math.PI);t.shield=time+expiry;}
    play(.09,hz);
    check('graze-'+gate,[hz,reverse,expiry],maxHp(t)-t.hp,(gate==='inv'?expiry<exit:expiry<=enter)?13:0);
  }
  for(const hz of ranges)for(const mode of ['basic','Q','E2','E3','venom'])for(const ep of [-.00025,0,.00025])for(const d of [24,29,29.001]){
    const [,t,shot]=scene(mode), rem=.015625, range=shot.remaining, end=shot.sx+range, y=shot.sy;
    for(const arrow of arrows){arrow.x=arrow.sx+range-rem*arrow.speed;arrow.remaining=rem*arrow.speed;}
    Object.assign(t,{x:end+d,y,inv:rem+ep});
    const lanes=arrows.filter(a=>{const off=Math.max(0,Math.abs(t.y-a.y)-(a.move.hitboxHalfWidth||0));return d*d+off*off<=29*29;}).length;
    const perHit=mode==='Q'?16:mode==='venom'?18:13, expected=ep<=0?lanes*perHit:0;
    play(.055,hz);
    check('endpoint-'+mode,[hz,ep,d],maxHp(t)-t.hp,expected);
    check('no-extra-flight',[hz,mode,ep,d],arrows.length,0);
    if(mode==='venom')check('venom-applied',[hz,ep,d],!!t.venom,expected>0);
  }
  for(const hz of ranges)for(const ep of [-.00025,0,.00025]){
    const [,t,shot]=scene('flask'), rem=.015625, end=shot.sx+shot.remaining;
    shot.x=end-rem*shot.speed;shot.remaining=rem*shot.speed;
    Object.assign(t,{x:end+50,y:shot.y,inv:rem+ep});play(.055,hz);
    check('splash-at-expiry',[hz,ep],maxHp(t)-t.hp,ep<=0?20:0);
    check('splash-poison',[hz,ep],!!t.venom,ep<=0);
  }
  for(const hz of ranges)for(const mode of ['basic','Q','E2','E3']){
    const [,t,shot]=scene(mode);tiles[20*W+21]=6;
    Object.assign(t,{x:1779,y:shot.sy});play(.45,hz);
    check('stopped-at-wall',[hz,mode],maxHp(t)-t.hp,0);
    check('wall-no-extra-flight',[hz,mode],arrows.length,0);
  }
  for(const hz of ranges)for(const mode of ['basic','E2','E3'])for(const guard of [false,true])for(const fallen of [false,true]){
    const [a,t,shot]=scene(mode),rear=unit(0,makeProfile(F));
    Object.assign(t,{x:shot.sx+115,y:a.y});Object.assign(rear,{x:shot.sx+205,y:a.y,inv:0});
    units.push(rear);profiles.push(rear.profile);tiles[cell(t)]=5;
    if(guard){t.held='shield';wild.use(t,Math.PI);}
    if(fallen){
      const killer=unit(0,makeProfile(F));Object.assign(killer,{x:a.x-70,y:a.y});units.push(killer);profiles.push(killer.profile);
      a.hp=1;hit(killer,a,F.basic[0],false,false);
    }
    practiceLog.length=0;
    play(.42,hz);
    const hits=guard?0:mode==='E3'?6:mode==='E2'?2:1;
    check('total-impact-count',[hz,mode,guard,fallen],practiceLog.length,hits);
    check('first-body-'+mode,[hz,guard,fallen],maxHp(t)-t.hp,guard?0:(mode==='E3'?39:mode==='E2'?26:13));
    check('rear-body-'+mode,[hz,guard,fallen],maxHp(rear)-rear.hp>=39,!guard&&mode==='E3');
    if(fallen)check('no-ghost-heal',[hz,mode,guard],a.hp,0);
  }
  return {n:Object.values(count).reduce((a,b)=>a+b,0),count,fail:failures};
}
