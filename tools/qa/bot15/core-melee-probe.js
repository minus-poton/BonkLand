()=>{
 const rows=[],J=jungleFrontHero;
 const check=(id,ok,actual={})=>rows.push({id,ok:Boolean(ok),actual});
 function reset(form,level=6,picks=[],offset=2400,y=2440){
  matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx();
  const q=unit(offset,makeProfile(druidHero)),o=unit(offset+1000,makeProfile(J));
  q.y=o.y=y;q.profile.level=level;o.profile.level=15;
  p=q;b=o;units=[q,o];profiles=[q.profile,o.profile];wild.reset();
  chooseSkill(q,'druid_'+form+'_form');
  for(const id of picks)if(!chooseSkill(q,id))throw Error('illegal '+id)
  Object.assign(q,{hp:maxHp(q),stamina:q.profile.heroClass.stamina,inv:0,morphUntil:0,act:1});
  Object.assign(o,{hp:maxHp(o),inv:0,a:Math.PI});
  return [q,o]
 }
 const simulate=(fps,sec,fn)=>{for(let n=0;n<Math.round(fps*sec);n++){stepMatch(1/fps);if(fn)fn(n);if(n%8===0)resetVfx()}};
 for(const form of ['bear','wolf'])for(const lv of [3,6,9,15]){
  const [q]=reset(form,lv);
  const avail=availablePassives(q).map(x=>x.id);
  check('catalog '+form+' '+lv,!avail.includes('druid_bleed_2')&&!avail.includes('druid_bleed_3')&&avail.includes('druid_bear_wall')===(form==='bear'&&lv>=6)&&avail.includes('druid_bleed_1')===(form==='wolf'&&lv>=6)&&avail.includes('druid_wolf_scent')===(form==='wolf'&&lv>=6),avail);
 }
 for(const fps of [30,60,120])for(const mode of ['plain','wall','near','far','bo','body','shield','interrupt','root','wallBehind']){
  const on=mode!=='plain',[q,o]=reset('bear',6,on?['druid_bear_wall']:[]);
  let wall=mode==='near'?2480:mode==='far'?2720:2560;
  if(mode==='wallBehind')wall=2240;
  if(mode==='bo'){left=32;q.x=5980;o.x=q.x-1000;}
  else tiles[Math.floor(q.y/T)*W+Math.floor(wall/T)]=6;
  const x=q.x,y=q.y,hp=o.hp;
  if(mode==='body'||mode==='shield'){o.x=x+100;o.y=q.y;if(mode==='shield'){o.shield=time+4;o.guardAngle=Math.PI}}
  const a=0;let invoked=false,during=0,unsafe=false,castCd=time+10,interrupted=false,interruptAt=0,after=0;
  requestSkill(q,0,a);
  simulate(fps,1.2,()=>{
   const moved=dist(q,{x,y});
   if(q.wallPull){invoked=true;during++;if(mode==='interrupt'&&!interrupted&&moved>10){action(q,6,.33,Math.PI);q.v=0;q.dir=0;interrupted=true;interruptAt=q.x;}
    if(mode==='root'&&!interrupted&&moved>10){q.rootUntil=time+2;interrupted=true;interruptAt=q.x;}}
   unsafe||=!safe(q)||moved>80+1e-5;
  });
  const moved=dist(q,{x,y}),damage=hp-o.hp;
  const exp=mode==='wall'||mode==='near'||mode==='interrupt'||mode==='root';
  const range=mode==='wall'?Math.abs(moved-80)<.02:mode==='near'?Math.abs(moved-62)<.02:mode==='interrupt'||mode==='root'?interrupted&&moved>10&&moved<80&&Math.abs(q.x-interruptAt)<.02:mode==='body'?moved<.01&&damage===14:mode==='shield'?moved<.01&&damage===0:moved<.01;
  check('wall '+mode+' '+fps,invoked===exp&&range&&!unsafe&&Math.abs(q.profile.skillReady[0]-castCd)<.001&&!q.wallPull&&(mode==='body'||damage===0),{moved,damage,invoked,during,unsafe,interrupted,interruptAt,cd:q.profile.skillReady[0]});
 }
 for(const fps of [30,60,120])for(const level of [6,9,15])for(const enhanced of [false,true])for(const attackMode of ['combo','dash']){
  const [q,o]=reset('wolf',level,enhanced?['druid_bleed_1']:[]);o.x=q.x+(attackMode==='combo'?62:125);o.hp=285;let born=null,ticks=0,hpPrior=o.hp,total=0,direct=0,last=0;const orig=hit;
  try{
   hit=(...args)=>{const old=args[1].hp,ok=orig(...args);if(ok&&args[1]===o){const dmg=old-o.hp;if(args[2].tick&&args[2].dotKind==='bleed'){ticks++;total+=dmg;last=time;}else direct+=dmg;}return ok};
   if(attackMode==='dash')requestSkill(q,1,0);else{q.combo=2;q.until=time+5;attack(q,0)}
   simulate(fps,7,()=>{if(!born&&o.bleed)born={left:o.bleed[0].left,profile:o.bleed[0].profile};});
   check('bleed '+fps+' '+level+' '+enhanced+' '+attackMode,born?.left===(enhanced?5:3)&&born.profile===q.profile&&ticks===(enhanced?5:3)&&total===(enhanced?15:9)&&!o.bleed,{direct,ticks,total,last})
  }finally{hit=orig}
 }
 for(const mode of ['own','other','hidden','wall','far','boundary','dead','expired','back','side','diag','nocard','multiple']){
  const [q,o]=reset('wolf',6,mode==='nocard'?[]:['druid_wolf_scent']);o.x=q.x+(mode==='far'?241:mode==='boundary'?240:120);o.y=q.y;
  o.bleed=[{profile:mode==='other'?o.profile:q.profile,left:mode==='expired'?0:3,next:time+1,status:{flatPerSec:3}}];
  if(mode==='hidden')tiles[cell(o)]=5
  if(mode==='wall')tiles[Math.floor(q.y/T)*W+Math.floor((q.x+80)/T)]=6
  if(mode==='dead')o.hp=0
  if(mode==='multiple'){const z=unit(o.x+60,makeProfile(J));z.y=q.y;z.bleed=o.bleed.map(v=>({...v}));units.push(z)}
  const heading=mode==='back'?Math.PI:mode==='side'?Math.PI/2:mode==='diag'?Math.PI/4:0;
  const speed=moveSpeed(q,q.profile.heroClass.speed,heading),base=q.profile.heroClass.speed,got=speed/base;
  check('scent '+mode,Math.abs(got-(['own','boundary','diag','multiple'].includes(mode)?1.08:1))<1e-9,{base,speed,got});
  if(mode==='own'){
   const start=q.x;keys={KeyD:true};simulate(60,.2);check('walk real toward',Math.abs(q.x-start-168*1.08*.2)<.01,q.x-start);
   keys={KeyA:true};let x=q.x;simulate(60,.2);check('walk real away',Math.abs(x-q.x-168*.2)<.01,x-q.x);
   keys={};action(q,5,.27,0);const startDash=q.x;simulate(60,.20);check('dash no scent bonus',q.x-startDash<100,q.x-startDash);
  }
 }
 return {rows,fail:rows.filter(v=>!v.ok)}
}
