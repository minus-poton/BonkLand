()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],eq=(a,b,e=1e-6)=>Math.abs(a-b)<=e,check=(id,ok,actual={})=>rows.push({id,ok:Boolean(ok),actual}),angles=Array.from({length:8},(_,i)=>i*Math.PI/4)
 const movement=[{KeyD:true},{KeyD:true,KeyS:true},{KeyS:true},{KeyA:true,KeyS:true},{KeyA:true},{KeyA:true,KeyW:true},{KeyW:true},{KeyD:true,KeyW:true},{}]
 const reset=(npc=false)=>{
  matchMode='practice';time=matchWall=30;wallStamp=performance.now()+3600000;left=topRow=0;tiles.fill(0);items.length=loot.length=arrows.length=quakeZones.length=poisonSeeds.length=0;refill=itemRefill=Infinity;keys={};bot=false;pause=false;queue=previewRank=0;timedInputs=[];if(catchupJob!==null)clearTimeout(catchupJob);catchupJob=null;resetVfx()
  const q=unit(2440,makeProfile(jungleFrontHero)),o=unit(4000,makeProfile(jungleFrontHero))
  q.y=2200;o.y=4000;p=npc?o:q;b=npc?q:o;units=[p,b];profiles=units.map(u=>u.profile);wild.reset();return [q,o]
 }
 function advance(sec,hz,fn){for(let r=sec;r>1e-10;r-=1/hz){stepMatch(Math.min(r,1/hz));if(fn)fn()}}
 function vec(k,h,s){return k===8?[0,0]:[Math.cos(h)*s,Math.sin(h)*s]}
 const speed=140*1.12;
 for(const hz of [15,30,60,90,144])for(let heading=0;heading<9;heading++)for(const a of angles){
  const [q]=reset(),h=angles[heading]??0,start={x:q.x,y:q.y},castAt=time;keys={...movement[heading]};
  requestSkill(q,1,a);advance(.2,hz)
  const [dx,dy]=vec(heading,h,speed*.2),distX=q.x-start.x,distY=q.y-start.y,prev={x:q.x,y:q.y};
  keys={};advance(.2,hz);
  check('all aims, hold-release, exact spin travel',eq(distX,dx)&&eq(distY,dy)&&eq(q.x,prev.x)&&eq(q.y,prev.y)&&q.act===8&&eq(q.a,a)&&eq(q.profile.skillReady[1],castAt+13)&&eq(q.stamina,3),{hz,heading,a,distX,distY,dx,dy,post:[q.x-prev.x,q.y-prev.y]})
 }
 for(const hz of [15,30,60,90,144]){
  {
   const [q]=reset();const start={x:q.x,y:q.y};keys={KeyA:true};requestSkill(q,1,-Math.PI/4);advance(.1,hz);keys={KeyS:true};advance(.1,hz);keys={KeyD:true};advance(.1,hz);
   check('change heading before first .30 s',eq(q.x,start.x)&&eq(q.y,start.y+speed*.1),{hz,dx:q.x-start.x,dy:q.y-start.y})
  }
  {
   const [q]=reset();keys={KeyA:true};attack(q,Math.PI/2);requestSkill(q,1,-Math.PI/4)
   const queued=q.pendingSkill?.index===1;let after=null
   advance(.6,hz,()=>{if(q.act===8&&!after)after={x:q.x,y:q.y,a:q.a}})
   const x=q.x,y=q.y;advance(.15,hz)
   check('basic windup buffered E obeys latest held direction',queued&&after&&q.act===8&&q.x<x&&eq(q.y,y)&&!q.pendingSkill&&eq(q.a,after.a),{hz,x:q.x-x,y:q.y-y})
  }
  {
   const [q]=reset();keys={KeyA:true};action(q,5,.27,Math.PI);requestSkill(q,1,-Math.PI/4)
   const queued=q.pendingSkill?.index===1;advance(.5,hz)
   const x=q.x,y=q.y;advance(.15,hz)
   check('queued E after dash obeys movement',queued&&q.act===8&&q.x<x&&eq(q.y,y)&&!q.pendingSkill,{hz,x:q.x-x,y:q.y-y})
  }
  {
   const [q]=reset();const x=q.x,y=q.y;keys={KeyD:true};const wallX=Math.floor(q.x/T)+1;for(let j=0;j<H;j++)tiles[j*W+wallX]=6;
   requestSkill(q,1,-Math.PI/4);let allSafe=true;advance(.5,hz,()=>allSafe&&=safe(q));
   check('spin cannot tunnel into wall and no unintended vertical drift',allSafe&&q.x>x&&q.x<=wallX*T-18+1e-6&&eq(q.y,y),{hz,x:q.x-x,y:q.y-y})
  }
  {
   const [q]=reset();left=30;topRow=20;q.x=left*T+22;q.y=2200;const x=q.x,y=q.y;keys={KeyA:true};requestSkill(q,1,-Math.PI/4);let allSafe=true;advance(.5,hz,()=>allSafe&&=safe(q));
   check('spin respects shrink boundary',allSafe&&q.x<=x&&q.x>=left*T+18-1e-6&&eq(q.y,y),{hz,x:q.x-x,y:q.y-y})
  }
  {
   const [q]=reset();keys={KeyA:true};const x=q.x,y=q.y;q.rootUntil=time+1;requestSkill(q,1,-Math.PI/4);advance(.2,hz)
   check('existing spin immunity bypasses root movement gate',eq(q.x,x-speed*.2)&&eq(q.y,y)&&q.act===8,{hz})
  }
  {
   const [q,o]=reset();o.profile.level=15;o.hp=maxHp(o);o.x=q.x+65;o.y=q.y;q.profile.level=15;q.hp=maxHp(q);const before=o.hp,x=q.x,y=q.y,at=time;requestSkill(q,1,-Math.PI/4)
   const expected=Math.round(basicKit(q)[0].damage*1.05*levelDmgMult(q));let hits=0,old=hit
   try{
    hit=(a,b,m,...args)=>{const hp=b.hp,res=old(a,b,m,...args);if(a===q&&b===o&&res&&b.hp<hp)hits++;return res}
    advance(1.7,hz,()=>{o.x=q.x+65;o.y=q.y;o.v=0})
   }finally{hit=old}
   check('stationary E keeps all three hits, damage and duration/cooldown',hits===3&&before-o.hp===3*expected&&eq(q.x,x)&&eq(q.y,y)&&q.act===1&&eq(q.profile.skillReady[1],at+13),{hz,hits,dmg:before-o.hp,expected,act:q.act})
  }
  {
   const [q,o]=reset();o.x=q.x+65;o.y=q.y;const old=q.hp;keys={};requestSkill(q,1,0);hit(o,q,basicKit(o)[2],true)
   check('E retains immunity to knockback action while still receiving damage',q.hp<old&&q.act===8,{hz,act:q.act,hp:q.hp})
  }
  {
   const [q]=reset(true),x=q.x,y=q.y;keys={KeyA:true};requestSkill(q,1,-Math.PI/4);advance(.2,hz)
   check('AI initial aim movement remains unchanged',eq(q.x-x,speed*.2*Math.SQRT1_2)&&eq(q.y-y,-speed*.2*Math.SQRT1_2),{hz,x:q.x-x,y:q.y-y})
  }
 }
 {
  const [q]=reset(),x=q.x,y=q.y,at=time;keys={KeyA:true};q.a=Math.PI;mouse={x:q.x-camX+180,y:q.y-camY-180};matchWall=at+.15;
  onkeydown(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}))
  const queued=timedInputs.length===1;matchWall=at+.25;onkeyup(new KeyboardEvent('keyup',{code:'KeyA',key:'a'}))
  matchWall=at+.60;
  while(time+WALL_EPS<matchWall)drainMatch()
  check('lagged queued E uses held key through cast, then release without drift',queued&&q.act===8&&!timedInputs.length&&eq(q.x-x,-140*.15-speed*.10,.05)&&eq(q.y,y),{x:q.x-x,y:q.y-y,cd:q.profile.skillReady[1]})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
