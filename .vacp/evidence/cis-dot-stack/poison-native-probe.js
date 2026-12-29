(candidate)=>{
 cancelAnimationFrame(matchFrame);
 const cases=[],checks=[],oldGain=gainXP,oldHit=hit,oldFx=vfxStatusTick;
 let log=[],fxlog=[],hz=60,owner,target;
 gainXP=()=>{};
 const layers=q=>q.venom?Array.isArray(q.venom)?q.venom:[q.venom]:[];
 const snap=q=>layers(q).map(v=>({src:units.find(u=>u.profile===v.profile)?.lab, next:v.next,left:v.left,flat:v.status.flatPerSec,pct:v.status.maxHpPctPerSec,seed:!!v.seedPlaced}));
 const bLayers=q=>q.bleed?Array.isArray(q.bleed)?q.bleed:[q.bleed]:[];
 const damage=q=>Math.round((candidate?3:2)+.02*maxHp(q));
 const eq=(name,a,b,context)=>checks.push({name,ok:Math.abs(a-b)<1e-5,actual:a,expected:b,context});
 const truth=(name,a,context)=>checks.push({name,ok:!!a,actual:!!a,expected:true,context});
 hit=function(q,o,m,...rest){
  const hp=o.hp,ret=oldHit(q,o,m,...rest);
  if(ret&&hp>o.hp)log.push({t:time,src:q.lab,dst:o.lab,kind:m.tick?m.dotKind:m===druidHero.skills[0]?'Q':m===druidHero.skills[1]?'E':m.projectileKind==='poison_flask'?'flask':'other',damage:hp-o.hp,hp:o.hp});
  return ret
 };
 vfxStatusTick=function(q,k){fxlog.push({t:time,dst:q.lab,kind:k,visible:visible(q,p)});return oldFx(q,k)};
 function mk(h,x,y,lab,picks=[]){
  const q=Object.assign(unit(x,makeProfile(h)),{x,y,lab,inv:0,a:0,act:1,next:0,lastCombat:time});
  for(const [i,k] of picks.entries()){q.profile.level=3*(i+1);if(!chooseSkill(q,k))throw Error('illegal '+k)}
  q.profile.level=15;q.hp=maxHp(q);q.stamina=q.profile.heroClass.stamina;return q
 }
 function reset(picks=[],victimPlayer=false){
  time=matchWall=10;pause=false;bot=false;matchMode='practice';left=topRow=0;tiles.fill(0);floorLeft=-1;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=poisonSeeds.length=quakeZones.length=0;bursts=[];resetVfx();log=[];fxlog=[];
  owner=mk(druidHero,2440,2440,'A',picks);target=mk(jungleFrontHero,2595,2440,'victim');p=victimPlayer?target:owner;b=victimPlayer?owner:target;units=[p,b];profiles=units.map(q=>q.profile);wild.reset();camera();return [owner,target]
 }
 const tick=s=>{for(let i=0;i<Math.round(s*hz);i++)stepMatch(1/hz)};
 const until=t=>{const steps=Math.max(0,Math.ceil((t-time)*hz-1e-9));for(let i=0;i<steps;i++)stepMatch(1/hz)};
 const whiff=(q,a)=>{attack(q,a);tick(.61);attack(q,a);tick(.61)};
 const e=(q,a)=>{const r=castHeroSkill(q,1,a);tick(.70);return r};
 const flask=(q,a)=>{attack(q,a);tick(.75)};
 const ticksSince=(i=0)=>log.slice(i).filter(v=>v.dst==='victim'&&v.kind==='venom');
 const sum=(a)=>a.reduce((n,v)=>n+v.damage,0);
 const hpCheck=(name,q,i,fore,ctx)=>{eq(name+' forecast poison damage',sum(log.slice(i).filter(v=>v.dst===q.lab&&v.kind==='venom')),fore.venom,ctx);eq(name+' forecast bleed damage',sum(log.slice(i).filter(v=>v.dst===q.lab&&v.kind==='bleed')),fore.bleed,ctx)};
 const picked={3:[],4:['druid_poison_1'],6:['druid_poison_1','druid_poison_seed','druid_poison_deep']};
 try{
 for(hz of [30,60,120])for(const n of [3,4,6])for(const pattern of ['E','flask','overlap']){
  reset(picked[n],true);const ctx={hz,n,pattern},d=damage(target);
  if(pattern!=='E')whiff(owner,Math.PI);
  if(pattern!=='flask'){truth('E cast legal',e(owner,0),ctx)}
  if(pattern!=='E')flask(owner,0);
  const stacks=snap(target),f=pendingDotHealth(target),i=log.length;
  refreshActiveHud();const css=[ui.hpFill.style.getPropertyValue('--dot-safe-stop'),ui.hpFill.style.getPropertyValue('--dot-poison-stop')];
  const beforeHP=target.hp;
  eq('expected stack count',stacks.length,pattern==='overlap'&&candidate?2:1,ctx);
  for(const st of stacks){eq('tick flat',st.flat,candidate?3:2,ctx);eq('% max HP',st.pct,.02,ctx)}
  tick(n+1);
  const poison= ticksSince();eq('full ticks',poison.length,n*(pattern==='overlap'&&candidate?2:1),ctx);
  for(const t of poison)eq('tick damage',t.damage,d,ctx);
  hpCheck('HUD',target,i,f,ctx);
  eq('HUD green start',parseFloat(css[0]),100*(beforeHP-f.venom)/beforeHP,ctx);
  eq('HUD green end',parseFloat(css[1]),100,ctx);
  eq('complete expiry',layers(target).length,0,ctx);
  cases.push({...ctx,initial:stacks,forecast:f,css,log:log.slice()});
 }
 for(hz of [30,60,120])for(const control of ['wall','shield','inv','miss-no-seed','miss-flask-empty','seed-expired']){
  reset(control==='miss-no-seed'||control==='miss-flask-empty'?[]:picked[6],control!=='shield');const ctx={hz,control};
  if(control==='wall'){for(let y=29;y<=31;y++)tiles[y*W+31]=6;target.x=2635}
  if(control==='shield'){target.shield=time+8;target.guardAngle=Math.PI}
  if(control==='inv')target.inv=2;
  if(control.startsWith('miss')||control==='seed-expired')target.y+=400;
  if(control==='miss-flask-empty'){whiff(owner,Math.PI);flask(owner,0)}else truth('blocked/miss cast accepted',e(owner,0),ctx);
  if(control==='seed-expired')truth('actual seed at range end',poisonSeeds.length===1,ctx);
  if(['wall','shield','miss-no-seed','miss-flask-empty'].includes(control))eq('no seed on invalid hit/miss',poisonSeeds.length,0,ctx);
  tick(7);
  eq('no poison layer',layers(target).length,0,ctx);
  eq('no poison tick on blocked/miss',ticksSince().length,0,ctx);
  cases.push({...ctx,log:log.slice(),seeds:poisonSeeds.length});
 }
 // True same-owner E + flask + seed, all legal: miss E, late entry, Haste gives enough time to overlap second E.
 for(hz of [30,60,120]){
  const ctx={hz,pattern:'same-owner-triple'};
  reset(['druid_poison_1','druid_poison_seed','druid_poison_deep','haste'],true);const t0=time;
  const endpoint=poisonSeedEnd(owner,0,druidHero.skills[1]);Object.assign(target,{x:endpoint.x,y:endpoint.y+64});
  truth('miss E cast',e(owner,0),ctx);truth('actual seed',poisonSeeds.length===1,ctx);const seed=poisonSeeds[0];
  if(!seed){cases.push({...ctx,log:log.slice(),error:'no seed'});continue}
  // Move only when the original seed is near expiry; target is the actual controlled player.
  until(seed.expiresAt-.38);keys={KeyW:true};for(let k=0;k<hz&&poisonSeeds.length;k++)tick(1/hz);keys={};
  const first=snap(target);eq('seed applies one layer',first.length,1,ctx);truth('seed marker belongs to layer',first[0]?.seed,ctx);eq('seed has no direct hit',log.length,0,ctx);
  const trigger=time;keys={KeyA:true};for(let k=0;k<hz*2&&dist(owner,target)>153;k++)tick(1/hz);keys={};
  const ready=owner.profile.skillReady[1];until(ready-1.22);whiff(owner,Math.PI);until(ready+1e-5);
  truth('second E full cooldown elapsed',time>=ready-1e-7,ctx);
  truth('second E legal',e(owner,aim(owner,target)),ctx);flask(owner,aim(owner,target));
  const stacked=snap(target),i=log.length,f=pendingDotHealth(target);eq('triple independent layers',stacked.length,candidate?3:1,ctx);eq('seed marker retained',stacked.filter(s=>s.seed).length,candidate?1:0,ctx);tick(7);
  if(candidate)eq('full triple ticks',ticksSince().length,18,ctx);
  hpCheck('triple',target,i,f,ctx);cases.push({...ctx,trigger:trigger-t0,ready:ready-t0,stacked,forecast:f,log:log.slice()});
 }
 // Two separate Druid owners and a Wolf: natural casts, independent poison + bleed and chronological lethal attribution.
 for(hz of [30,60,120])for(const lethal of [false,true]){
  const ctx={hz,pattern:'mixed_owner_bleed',lethal};reset(picked[6],true);
  const other=mk(druidHero,2595,2595,'B',picked[4]),wolf=mk(druidHero,2656,2440,'wolf',['druid_wolf_form','druid_bleed_1']);
  units.push(other,wolf);profiles=units.map(q=>q.profile);
  truth('A E',e(owner,aim(owner,target)),ctx);
  truth('B E',e(other,aim(other,target)),ctx);
  // Wolf's legal E = third attack with bleed; may lunge toward p.
  truth('Wolf E',castHeroSkill(wolf,1,aim(wolf,target)),ctx);tick(.75);
  const initial=snap(target),bleed=bLayers(target).map(v=>({left:v.left,next:v.next,src:units.find(u=>u.profile===v.profile)?.lab}));
  eq('two owner layers retained',initial.length,candidate?2:1,ctx);
  truth('wolf bleed applied',bleed.length>0,ctx);
  if(lethal)target.hp=5;
  refreshActiveHud();const f=pendingDotHealth(target),i=log.length,css=[ui.hpFill.style.getPropertyValue('--dot-safe-stop'),ui.hpFill.style.getPropertyValue('--dot-poison-stop')],beforeHP=target.hp;
  const alive=target.hp>0;
  tick(lethal?.99:7);
  if(lethal){truth('target dies on due tick',!target.hp||target.profile.deaths===1,ctx);eq('one kill',owner.profile.kills+other.profile.kills+wolf.profile.kills,1,ctx);
    const killers=units.filter(q=>q!==target&&q.profile.kills);if(killers.length){const last=log.slice(i).filter(v=>v.dst==='victim').at(-1);truth('killer owns lethal tick',killers[0].lab===last?.src,ctx);eq('other damage contributors assist',units.filter(q=>q!==target&&q!==killers[0]).reduce((s,q)=>s+q.profile.assists,0),2,ctx)}
   }
  hpCheck('mixed',target,i,f,ctx);
  eq('mixed HUD safe end',parseFloat(css[0]),100*(beforeHP-f.venom-f.bleed)/beforeHP,ctx);eq('mixed HUD poison end',parseFloat(css[1]),100*(beforeHP-f.bleed)/beforeHP,ctx);
  cases.push({...ctx,initial,bleed,f,css,log:log.slice(),KDA:units.map(q=>[q.lab,q.profile.kills,q.profile.deaths,q.profile.assists])});
 }
 // Seed origin remains hidden before damage; ordinary poison is not accidentally marked seed.
 for(hz of [30,60,120]){
  const ctx={hz,pattern:'seed-stealth'};reset(picked[6],false);const end=poisonSeedEnd(owner,0,druidHero.skills[1]);target.x=end.x;target.y=end.y+75;
  e(owner,0);const seed=poisonSeeds[0];if(!seed){truth('seed exists',false,ctx);continue}
  target.x=seed.x;target.y=seed.y;target.disguise=true;tiles[cell(target)]=5;target.statusFxAt=0;
  tick(.5);const marked=snap(target),before=fxlog.filter(v=>v.dst==='victim'&&v.kind==='venom').length,preHidden=!visible(target,p);
  eq('seed stack marker',marked.filter(v=>v.seed).length,1,ctx);truth('seed target hidden before damage',preHidden,ctx);eq('no hidden seed status particles',before,0,ctx);
  tick(1.0);truth('real first tick landed',ticksSince().length>=1,ctx);truth('legitimate damage removes disguise',!target.disguise,ctx);
  cases.push({...ctx,marked,before,preHidden,log:log.slice(),fx:fxlog.slice()});
 }
 }finally{hit=oldHit;gainXP=oldGain;vfxStatusTick=oldFx;keys={}}
 return {cases,checks};
}
