([variant,seed0])=>{
 const mode="afk",heroId=null;
 const original=[];
 const change=(h,hp,hpPerLevel,speed,stamina,dmgPerLevel,damages,range=null)=>{
  const fields={hp,hpPerLevel,speed,stamina,dmgPerLevel};
  const old=Object.fromEntries([...Object.keys(fields),"basic"].map(k=>[k,h[k]]));original.push([h,old]);
  Object.assign(h,fields);h.basic=h.basic.map((m,i)=>({...m,damage:damages[i],...(range!==null?{projectileRange:range}:{})}));
 };
 const rangedHp=variant==="B"?90:85,rangedDmg=variant==="B"?[14,16,22]:[13,15,20];
 if(variant!=="base"){
 change(heroClasses.frontliner,125,.08,140,3,.045,(variant==="D"||variant==="E")?[16,20,26]:[17,21,26]);
 change(heroClasses.assassin,variant==="E"?100:95,.07,165,4,.055,(variant==="D"||variant==="E")?[19,24,32]:[19,23,31]);
 change(heroClasses.marksman,rangedHp,.065,150,2,.06,rangedDmg,(variant==="D"||variant==="E")?270:260);
 change(druidHero,rangedHp,.065,150,3,.06,rangedDmg,160);
 change(druidHero.forms.bear,125,.08,140,3,.045,(variant==="D"||variant==="E")?[17,21,26]:[18,21,26]);
 change(druidHero.forms.wolf,variant==="E"?95:90,.07,168,4,.05,[19,22,30]);
 }
 const applied=original.map(([h])=>({id:h.id,hp:h.hp,hpPerLevel:h.hpPerLevel,speed:h.speed,stamina:h.stamina,dmgPerLevel:h.dmgPerLevel,basic:h.basic.map(m=>({damage:m.damage,range:m.projectileRange||m.range}))}));
 const native=Math.random;let seed=seed0;
 const rand=(s)=>{seed=s;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)};
 const timing=1/30;let peakBleed=0,stackFrames=0,totalBleed=0,peakVenom=0,multiVenomFrames=0,totalVenom=0;
 cancelAnimationFrame(matchFrame);
 const classes=HERO_LIST.map(v=>v.id), maxLV=[],lvArea=[],aliveTicks=[],foeTicks=[],formTicks=[],activeSeconds=[],opened=Date.now(),checks=[];
 try{
  rand(seed0);resetGame();const classCounts=Object.fromEntries(classes.map(c=>[c,units.slice(1).filter(v=>v.profile.heroClass.id===c).length]));
  const omitted=classes.find(c=>classCounts[c]===3);
  if(mode==='screen')return {seed:seed0,omitted,classes,classCounts};
  selectedHeroClass=heroClasses[heroId||omitted];rand(seed0);resetGame();
  bot=true;keys={};previewRank=0;
  const roster=units.map((q,i)=>({i,hero:q.profile.heroClass.id,x:q.x,y:q.y}));
  const nPer=Object.fromEntries(classes.map(c=>[c,roster.filter(v=>v.hero===c).length]));
  if(!classes.every(c=>nPer[c]===4))throw new Error('Roster not balanced '+JSON.stringify(nPer));
  const snapStats=(q,i)=>({i,h:roster[i].hero,k:q.profile.kills,d:q.profile.deaths,a:q.profile.assists,l:q.profile.level,r:rankPlace(q),hp:q.hp,skills:q.profile.skills.slice(),branch:q.profile.lockedBranch||null,activeForm:q.profile.activeForm||null,reserveXp:q.profile.reserveXp??0});
  const phases=[{t:0,units:units.map(snapStats)}], snapshotEvery=30*60;
  const input=(x,y)=>{keys={KeyD:x>.38,KeyA:x<-.38,KeyS:y>.38,KeyW:y<-.38}};
  const walkTo=(x,y)=>{let m=Math.hypot(x,y);input(x/(m||1),y/(m||1))};
  const nearest=(arr,distOf)=>arr.reduce((a,v)=>!a||distOf(v)<distOf(a)?v:a,null);
  let extra={bossHpTicks:{},disguisedTicks:0,disguisedTravel:0,shieldTicks:0,shieldActive:0,forms:{},held:{},xpTotal:0}, last={};
  let policies={commands:0,dodges:0,skillCasts:0};
  for(let i=0;i<16;i++){maxLV[i]=1;lvArea[i]=aliveTicks[i]=foeTicks[i]=formTicks[i]=activeSeconds[i]=0;}
  for(let n=0;n<10800;n++){
   if(mode!=='afk'&&n%6===0){
    if(!p.hp)keys={};
    else{
     const foes=units.filter(v=>v!==p&&v.hp>0&&visible(v,p)&&Math.abs(v.x-p.x)<570&&Math.abs(v.y-p.y)<370&&clearPath(p,v));
     const foe=nearest(foes,v=>dist(v,p)),d=foe?dist(p,foe):Infinity;
     const kit=basicKit(p),m=kit[time>p.until?0:p.combo]||kit[0],range=m.projectileRange||m.range*1.78*bodyScale(p);
     const hp=p.hp/maxHp(p);
     const objective=nearest(loot.filter(v=>Math.abs(v.x-p.x)<560&&Math.abs(v.y-p.y)<360&&clearPath(p,v)),v=>dist(p,v)/(.92+.08*v.v));
     const health=nearest(items.filter(v=>v.kind===0&&!v.air&&Math.abs(v.x-p.x)<560&&Math.abs(v.y-p.y)<360&&clearPath(p,v)),v=>dist(p,v));
     const retreat=foe&&((hp<.34&&foe.hp/maxHp(foe)>.3)||(m.projectileRange&&d<range*.5&&foe.hp/maxHp(foe)>.24));
     if(hp<.65&&health&&(!foe||d>80))walkTo(health.x-p.x,health.y-p.y);
     else if(retreat)walkTo(p.x-foe.x,p.y-foe.y);
     else if(foe&&d>range*.85)walkTo(foe.x-p.x,foe.y-p.y);
     else if(foe)input(0,0);
     else if(objective)walkTo(objective.x-p.x,objective.y-p.y);
     else{const a=(Math.floor(time/3)+seed0)*1.819;input(Math.cos(a),Math.sin(a))}
     if(foe&&p.act===1){
      const a=aim(p,foe);
      const br={near:foes.filter(v=>dist(p,v)<120).length};
      if(botCast(p,br,foe,d,a,retreat))policies.skillCasts++;
      else if(d<=range*.95&&p.act===1){attack(p,a);policies.commands++;}
      else if(retreat&&d<100&&p.stamina>=1&&time>=p.regen&&time>=p.rootUntil){
       action(p,5,.27,a+Math.PI);p.stamina--;p.regen=time+1.3;p.inv=.23;policies.dodges++;
      }
     }
     if(choosing){const btn=ui.choices.firstElementChild;if(btn){delivering=true;try{btn.click()}finally{delivering=false}}}
    }
   }
   stepMatch(timing);updateVfx(timing);
   for(const q of units){if(q.bleed){if(!Array.isArray(q.bleed)||!q.bleed.length||q.bleed.some(v=>v.left<=0||!Number.isFinite(v.next)||!units.some(u=>u.profile===v.profile)))checks.push({t:time,p:'invalid bleed'});peakBleed=Math.max(peakBleed,q.bleed.length);if(q.bleed.length>1)stackFrames++;totalBleed+=q.bleed.length;}if(q.venom){if(!Array.isArray(q.venom)||!q.venom.length||q.venom.some(v=>v.left<=0||!Number.isFinite(v.next)||!units.some(u=>u.profile===v.profile)))checks.push({t:time,p:"invalid venom"});peakVenom=Math.max(peakVenom,q.venom.length);if(q.venom.length>1)multiVenomFrames++;totalVenom+=q.venom.length;}}
   for(let i=0;i<16;i++)maxLV[i]=Math.max(maxLV[i],units[i].profile.level);
   if((n+1)%30===0)for(let i=0;i<16;i++){
    const q=units[i];if(i){const l=last[i],f=q.profile.activeForm||'none';extra.forms[f]=(extra.forms[f]||0)+1;if(q.held)extra.held[q.held]=(extra.held[q.held]||0)+1;if(q.disguise){extra.disguisedTicks++;if(l?.dg&&q.hp>0)extra.disguisedTravel+=Math.hypot(l.x-q.x,l.y-q.y)}if(q.shield>time)extra.shieldTicks++;last[i]={x:q.x,y:q.y,dg:q.disguise}}if(i===0)for(const o of wild.targets()){const key=o.id+'_'+o.hp;extra.bossHpTicks[key]=(extra.bossHpTicks[key]||0)+1}lvArea[i]+=q.profile.level;if(q.hp)aliveTicks[i]++;
    if(q.hp&&botBrains.get(q)?.foe?.hp)foeTicks[i]++;if(q.profile.activeForm)formTicks[i]++;
    if(q.hp&&q.act!==1)activeSeconds[i]++;
    if(![q.hp,q.x,q.y,q.stamina].every(Number.isFinite))checks.push({t:time,i,p:'non-finite'});
   }
   if((n+1)%snapshotEvery===0)phases.push({t:Math.round(time),units:units.map(snapStats)});
  }
  if(time<360&&360-time<1e-6)stepMatch(360-time);
  const final=units.map(snapStats).map((v,i)=>({...v,max:maxLV[i],meanLevel:lvArea[i]/360,aliveSeconds:aliveTicks[i],foeSeconds:foeTicks[i],formSeconds:formTicks[i],actionSeconds:activeSeconds[i]}));
  return {variant,applied,mode,seed:seed0,omitted,roster,nPer,phases,final,policies,extra,checks,peakBleed,stackFrames,totalBleed,peakVenom,multiVenomFrames,totalVenom,gameTime:time,took:(Date.now()-opened)/1000,matchMode};
 } finally {Math.random=native;for(const [h,old] of original)Object.assign(h,old)}
}
