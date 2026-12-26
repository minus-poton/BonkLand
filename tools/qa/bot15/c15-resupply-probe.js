()=>{
 cancelAnimationFrame(matchFrame);
 const checks=[],ids=['shield','banana-peel','sword','morph-charm'],A=heroClasses.frontliner;
 const check=(name,ok,details={})=>checks.push({name,ok:Boolean(ok),details});
 function setup(card=true){
  matchMode='ffa';time=matchWall=20;bot=false;pause=false;left=topRow=0;tiles.fill(0);floorLeft=-1;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=poisonSeeds.length=0;bursts=[];resetVfx();
  units=Array.from({length:4},(_,i)=>Object.assign(unit(2440+1000*i,makeProfile(A)),{x:2440+1000*i,y:2200,inv:0,a:0,dead:Infinity,lastCombat:time}));
  profiles=units.map(q=>q.profile);p=units[0];b=units[1];
  for(const v of units){v.profile.level=6;v.hp=maxHp(v)}
  if(card&&!chooseSkill(p,'resupply'))throw Error('C15 card not available');
  wild.reset();for(const w of wild.targets()){w.x=7900;w.y=4800}
  camera();return units
 }
 const pocket=q=>[q.held,q.heldNext];
 const same=(q,first,next)=>q.held===first&&q.heldNext===next;
 const pick=(q,id)=>wild.pickup(q,{x:q.x,y:q.y,id});
 const drops=()=>{const a=[];wild.botGoal(units[3],m=>{if(ids.includes(m.id))a.push(m)});return a};
 const newDrops=old=>drops().filter(d=>!old.includes(d));
 const goal=q=>{const a=[];wild.botGoal(q,m=>{if(['magnet','giant-mushroom',...ids].includes(m.id))a.push(m.id)});return a};
 const move=(q,x,y)=>Object.assign(q,{x,y,inv:0,act:1});
 setup(false);p.profile.level=2;
 check('resupply locked before level3',!availablePassives(p).some(s=>s.id==='resupply')&&!chooseSkill(p,'resupply'));
 p.profile.level=3;
 check('resupply common legal lv3',passiveMap.resupply.minLevel===3&&availablePassives(p).some(s=>s.id==='resupply')&&chooseSkill(p,'resupply')&&p.profile.skills.length===1);
 for(const card of [false,true])for(const first of ids)for(const second of ids){
  setup(card);
  check('first pickup '+[card,first,second],pick(p,first)&&same(p,first,null));
  const ok=pick(p,second);
  check('reserve capacity '+[card,first,second],ok===card&&same(p,first,card?second:null),{pocket:pocket(p)});
  if(card){
   check('reject third including duplicates '+[first,second],!pick(p,first)&&same(p,first,second));
   wild.use(p,0);
   check('one use promotes exactly one '+[first,second],same(p,second,null)&&((first==='shield')===(p.shield>time))&&((first==='morph-charm')===!!p.disguise),{pocket:pocket(p),shield:p.shield,disguise:p.disguise});
   if(first==='shield'){
    wild.use(p,0);
    check('active shield cancellation not consuming promoted item '+second,same(p,second,null)&&!(p.shield>time));
   }
   wild.use(p,0);
   check('next explicit use consumes one '+[first,second],same(p,null,null));
  }else check('capacity one rejects all queued items '+first, !pick(p,'sword')&&same(p,first,null));
 }
 for(const auto of ['magnet','giant-mushroom']){
  setup();pick(p,'shield');pick(p,'sword');
  check('automatic works at full capacity '+auto,pick(p,auto)&&same(p,'shield','sword')&&(auto==='magnet'?p.magnet===time+10:p.large===time+3));
 }
 for(const state of ['stun','dash','hit','dead','shield']){
  const [q]=setup();pick(q,'sword');pick(q,'banana-peel');
  if(state==='stun')q.stunUntil=time+4;
  if(state==='dash')q.act=5;
  if(state==='hit')q.act=6;
  if(state==='dead')q.hp=0;
  if(state==='shield')q.shield=time+5;
  wild.use(q,0);
  check('blocked/cancelled item input preserves FIFO '+state,same(q,'sword','banana-peel')&&(state!=='shield'||!q.shield))
 }
 for(const card of [false,true]){
  setup(card);pick(p,'shield');
  const [q,o]=units,mark={x:q.x+47,y:q.y,id:'sword'};chooseSkill(q,'small_magnet');
  move(o,mark.x+28,mark.y);
  const chosen=wild.collector(mark,()=>32,1/60,()=>true);
  check('C6 direct priority with capacity '+card,chosen===(card?q:o),{selected:units.indexOf(chosen)});
  if(card)pick(q,'sword');
  q.magnet=time+10;move(o,q.x+1500,q.y);
  let m={x:q.x+140,y:q.y,id:'banana-peel'};
  const original=m.x;
  check('full queue does not magnet-pull another held item '+card,wild.collector(m,()=>32,1/60,()=>true)===null&&m.x===original);
  m={x:q.x+15,y:q.y,id:'giant-mushroom'};
  check('full queue direct automatic still eligible '+card,wild.collector(m,()=>32,1/60,()=>true)===q);
  check('bot objective ignores regular items when full '+card,goal(q).every(id=>['magnet','giant-mushroom'].includes(id)));
 }
 {
  const [q,o]=setup();
  pick(q,'shield');q.magnet=time+5;
  const m={x:q.x+140,y:q.y,id:'sword'};
  let chosen=null;for(let i=0;i<60&&!chosen;i++){time+=1/60;chosen=wild.collector(m,()=>32,1/60,()=>true)}
  check('magnet pulls into free C15 reserve',chosen===q&&wild.pickup(q,m)&&same(q,'shield','sword'));
 }
 {
  const [q,o]=setup();pick(q,'shield');chooseSkill(q,'small_magnet');
  q.x=q.y=2440;const m={x:q.x+47,y:q.y,id:'sword'};
  tiles[cell({x:q.x+80,y:q.y})]=6;q.x=2391;m.x=2438;m.y=q.y;
  tiles[cell(m)]=6;
  check('C6 extension cannot collect through blocked tile',!wild.collector(m,()=>32,1/60,()=>true));
 }
 for(const first of ids)for(const second of ids){
  const [q,o]=setup(false);q.profile.level=9;chooseSkill(q,'plunder');
  chooseSkill(o,'resupply');pick(o,first);pick(o,second);
  move(o,q.x+66,q.y);const before=drops(),at=time; q.combo=2;q.until=time+2;attack(q,0);
  for(let k=0;k<25;k++){time+=1/60;stepCombatFrame(1/60)}
  const born=newDrops(before);
  check('C12 only head drops '+[first,second],same(o,second,null)&&o.hp>0&&born.length===1&&born[0].id===first&&Math.abs(q.profile.plunderReady-(at+.34+10))<.1,{born:born.map(d=>d.id),pocket:pocket(o)});
  check('C12 does not transfer item',!q.held&&!q.heldNext);
 }
 for(const first of ids)for(const second of ids){
  const [q,o,collector]=setup(false);chooseSkill(q,'plunder');chooseSkill(o,'resupply');
  pick(o,first);pick(o,second);o.inv=0;o.shield=time+5;o.guardAngle=0;
  const before=drops(),at=time;move(o,q.x+64,q.y);
  const profile=o.profile;o.hp=1;
  hit(q,o,{damage:99,kick:0,exact:true},false,true,null,2,0);
  const born=newDrops(before);
  check('death drops both exactly once '+[first,second],!o.hp&&same(o,null,null)&&born.length===2&&born[0].id===first&&born[1].id===second&&born.every(m=>Math.abs(m.t-at-.4)<1e-8)&&!o.shield,{born:born.map(d=>d.id)});
  wild.clear(o);check('repeat clear never duplicates '+[first,second],newDrops(before).length===2);
  for(const v of units)move(v,7000+80*units.indexOf(v),3900);
  q.x=o.x-120;q.hp=maxHp(q);collector.x=born[0]?.x;collector.y=born[0]?.y;collector.hp=maxHp(collector);chooseSkill(collector,'resupply');
  time=at+.399;wild.tick(.01);
  check('both locked until original pickup delay '+[first,second],!collector.held&&!collector.heldNext);
  time=at+.4;wild.tick(.01);
  check('both become collectible FIFO by another player '+[first,second],same(collector,first,second)&&!newDrops(before).length,{pocket:pocket(collector)});
  time=at+2;revive(o);
  check('respawn clears queue but preserves card '+[first,second],o.hp>0&&o.profile===profile&&has(o,'resupply')&&same(o,null,null)&&o.inv===1.2);
 }
 {
  const [q,o]=setup(false);q.profile.level=9;chooseSkill(q,'plunder');chooseSkill(o,'resupply');
  move(o,q.x+65,q.y);pick(o,'shield');pick(o,'sword');
  const before=drops();o.hp=1;q.combo=2;q.until=time+1;attack(q,0);
  for(let k=0;k<30;k++){time+=1/60;stepCombatFrame(1/60)}
  const born=newDrops(before);
  check('lethal C12 only death drops both / no cooldown',!o.hp&&same(o,null,null)&&born.length===2&&born.map(x=>x.id).join(',')==='shield,sword'&&!q.profile.plunderReady);
 }
 {
  const [q,o]=setup();const t=units[2];chooseSkill(t,'resupply');pick(t,'sword');pick(t,'banana-peel');
  move(t,5000,3400);move(o,5100,3400);
  const brain={side:1};
  check('bot sees both slot capacity naturally',goal(t).length>0);
  check('one bot decision only consumes head',wild.ai(t,brain,o,1/60)&&same(t,'banana-peel',null));
  time+=1/60;
  check('next decision uses promoted item',wild.ai(t,brain,o,1/60)&&same(t,null,null));
 }
 {
  setup();pick(p,'shield');pick(p,'sword');
  resetCanvasFrame();world();wild.overlay();g.restore();
  const e=document.getElementById('pocket'),a=e.querySelector('.pocket-primary'),b=e.querySelector('.pocket-reserve');
  check('two slots render actual FIFO and reserve label',e.classList.contains('two-slots')&&e.children.length===2&&a.dataset.id==='shield'&&b.dataset.id==='sword'&&a.textContent==='Dùng'&&b.textContent==='Kế tiếp');
  wild.use(p,0);pick(p,'banana-peel');wild.overlay();
  check('shield active shows held head + locked status + reserve',a.dataset.id==='sword'&&b.dataset.id==='banana-peel'&&a.textContent.startsWith('Hủy'));
  resetGame();cancelAnimationFrame(matchFrame);wild.overlay();
  check('new match removes C15 and returns legacy single pocket',!has(p,'resupply')&&!e.classList.contains('two-slots')&&!e.children.length&&!p.held&&!p.heldNext);
 }
 return checks
}
