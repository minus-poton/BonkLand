()=>{
 cancelAnimationFrame(matchFrame);
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 const classes=[heroClasses.frontliner,heroClasses.assassin,heroClasses.marksman,druidHero,...Object.values(druidHero.forms).map(f=>({...druidHero,...f}))];
 const original=drawSkillCue;
 const rows=[];
 const fingerprint=({x=280,y=100,w=640,h=600}={})=>{
  const pixels=g.getImageData(x,y,w,h).data;
  let n=0,hash=2166136261;
  for(let i=0;i<pixels.length;i++){hash=Math.imul(hash^pixels[i],16777619)>>>0;if(i%4===3&&pixels[i]>0)n++}
  return {hash,n,pixels};
 };
 const difference=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++;return n};
 const frame=()=>{resetCanvasFrame();world();drawArrows();drawAirVfx();wild.overlay();g.restore()};
 const init=(cls,angle)=>{
  let seed=10991;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  time=matchWall=20;wallStamp=1e15;matchMode='practice';pause=false;bot=false;keys={};queue=0;left=topRow=0;tiles.fill(0);floorLeft=-1;
  arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity;resetVfx();sfxSetMuted(true);
  p=unit(600,makeProfile(cls));Object.assign(p,{x:600,y:400,a:angle,inv:0,hp:maxHp(p),act:1});p.profile.level=1;
  if(cls.id==='bear'||cls.id==='wolf'){p.profile.activeForm=cls.id;p.profile.lockedBranch=cls.id}
  b=unit(1600,makeProfile(heroClasses.frontliner));b.y=1200;
  units=[p,b];profiles=units.map(q=>q.profile);wild.reset();
 };
 for(const cls of classes)for(let dir=0;dir<8;dir++)for(let i=0;i<2;i++){
  const ang=dir*Math.PI/4;init(cls,ang);
  const move=cls.skills[i],cast=castHeroSkill(p,i,ang);
  if(p.activeMove)p.t=(p.activeMove.impact||.25)*.4;
  p.a=ang;
  resetVfx();frame();const actual=fingerprint();
  try{
   drawSkillCue=function(q){if(q.activeMove?.projectileRange||q.activeMove?.crimsonSlash)return;return original(q)};
   frame();
  }finally{drawSkillCue=original}
  const control=fingerprint();
  const diff=difference(actual.pixels,control.pixels);
  let shotPixels=0,groundPixels=0,shotHash=0,groundHash=0;
  if(cast&&p.activeMove?.projectileRange){
   for(let t=0;t<120&&(!arrows.length||arrows[0]?.remaining===arrows[0]?.move.projectileRange);t++){time+=1/120;stepCombatFrame(1/120)}
   g.reset();drawArrows();const f=fingerprint();shotPixels=f.n;shotHash=f.hash;
  }
  if(cast&&move.mobileStomp||cast&&move.quakeSkill){
   g.reset();p.act=move.act;p.activeMove=move;p.t=move.impact*.4;p.hit=false;p.a=ang;drawSkillCue(p);const f=fingerprint();groundPixels=f.n;groundHash=f.hash
  }
  const row={hero:cls.id,dir,slot:i,cast,projectile:Boolean(move.projectileRange),guidePixels:diff,shotPixels,shotHash,groundPixels,groundHash,controlHash:control.hash}
  rows.push(row)
 }
 const ranges=[];
 for(const cls of classes){
  init(cls,0);g.reset();drawRangedAttackRange();let f=fingerprint();
  ranges.push({hero:cls.id,rangePixels:f.n,hash:f.hash})
 }
 init(heroClasses.frontliner,0);
 ready=true;choosing=false;mouse={x:600,y:400};camX=camY=0;g.reset();drawReticle();const ret=fingerprint();
 items.push({air:true,x:600,y:400,angle:.3,speed:180,age:.25,flight:.7,kind:3});
 g.reset();drawItems();const bomb=fingerprint();
 return {rows,forms:classes.map(c=>c.id),ranges,reticle:{pixels:ret.n,hash:ret.hash},bomb:{pixels:bomb.n,hash:bomb.hash},guideCases:rows.filter(r=>r.guidePixels>0).map(r=>[r.hero,r.slot,r.dir,r.guidePixels]),shots:rows.filter(r=>r.projectile&&r.cast).length,ground:rows.filter(r=>r.groundPixels>0).length}
}
