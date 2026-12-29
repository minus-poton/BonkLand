()=>{
cancelAnimationFrame(matchFrame);const results=[],bad=[],totals={hits:0,casts:0,dots:0,revives:0,duals:0},forms=new Set(),ids=new Set();const hit0=hit,cast0=castHeroSkill,rev0=revive,finish0=finishTradeRewards;hit=(...a)=>{const yes=hit0(...a);if(yes){totals.hits++;if(a[2].tick)totals.dots++}return yes};castHeroSkill=(...a)=>{const yes=cast0(...a);if(yes)totals.casts++;return yes};revive=(...a)=>{const was=a[0].hp;rev0(...a);if(!was&&a[0].hp)totals.revives++};finishTradeRewards=(...a)=>{totals.duals++;return finish0(...a)};
 for(let seed=0;seed<5;seed++){
  let z=1299709+seed*232779;Math.random=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};
  selectedHeroClass=[druidHero,heroClasses.marksman,heroClasses.assassin,heroClasses.frontliner,druidHero][seed];resetGame();bot=true;matchWall=0;ready=true;tiles.fill(0);time=[2,45,120,250,299][seed];
  const cx=Math.floor(W/2)*T,cy=Math.floor(H/2)*T;const initial=units.map(q=>q.profile.heroClass.id);for(const [i,q] of units.entries()){
   q.x=cx+(i%4-1.5)*67;q.y=cy+((i>>2)-1.5)*67;const former=q.profile.heroClass.id;ids.add(former);
   gainXP(q,needed(q.profile)+60);if(q===p&&q.profile.skills.length===0){const opts=availablePassives(q);chooseSkill(q,opts[seed%opts.length].id)}
   q.inv=0;q.dead=Infinity;q.hp=maxHp(q);q.a=Math.PI*i/8;
  }
  const dts=[1/30,1/60,1/90,1/120,1/144,1/20],steps=[1,2,3,4,5,1];let t0=time,count=0;for(let i=0;time<t0+45;i++){
   const dt=dts[(i+seed)%6];if(!p.hp){}else if(i%4===0){const target=units.slice(1).filter(q=>q.hp&&visible(q,p)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(target){const angle=aim(p,target);if(i%12===0)castHeroSkill(p,(i>>2)%2,angle);else if(p.act===1)attack(p,angle);if(i%28===0)keys={KeyW:true,KeyA:i%56===0};}}
   stepMatch(dt);count++;if(i%11===0)for(const [j,q] of units.entries()){
    if(q.profile.activeForm)forms.add(q.profile.activeForm);if(!Number.isFinite(q.x+q.y+q.hp+q.stamina)||q.hp<0||q.hp>maxHp(q)+.001||q.hp>0&&q.dead!==Infinity||q.hp===0&&!Number.isFinite(q.dead))bad.push({seed,i,j,hp:q.hp,dead:q.dead});
   }
   if(bad.length>3)break;
  }
  const k=units.reduce((a,q)=>a+q.profile.kills,0),d=units.reduce((a,q)=>a+q.profile.deaths,0);
  results.push({seed,ticks:count,elapsed:+(time-t0).toFixed(2),n:units.length,roster:[...new Set(initial)].length,k,d});if(bad.length||d<k)break;
 }
 return {results,bad,totals,forms:[...forms],heroes:[...ids]};
}
