()=>{
 cancelAnimationFrame(matchFrame);
 const rows=[],J=heroClasses.frontliner,A=heroClasses.assassin,W=druidHero;
 const rowsCheck=(id,expect,actual,extra={})=>rows.push({id,ok:Math.abs(expect-actual)<1e-6,expect,actual,...extra});
 function reset(hero=J,n=2){
  matchMode='ffa';left=topRow=0;tiles.fill(0);time=20;matchWall=20;keys={};queue=0;previewRank=0;bot=false;pause=false;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];choosing=false;
  units=Array.from({length:n},(_,i)=>Object.assign(unit(0,makeProfile(i?J:hero)),{x:2400+180*i,y:2120,a:i?Math.PI:0,inv:0,dead:Infinity,lastCombat:20}));profiles=units.map(q=>q.profile);p=units[0];b=units[1];wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
  return units
 }
 const step=(dt)=>{time+=dt;stepCombatFrame(dt)};
 const repeat=(dt,n)=>{for(let k=0;k<n;k++)step(dt)};
 for(const fps of [30,60,90,120,144]){
  for(const path of ['natural-basic','buffer-basic','cancel-basic','natural-Q','buffer-Q','locked-basic','no-card-basic','cancelled-CC']){
   const [q,o]=reset();q.profile.level=3;
   if(path!=='no-card-basic')q.profile.skills.push('ambush');
   q.hp=maxHp(q);if(path==='locked-basic')q.ambushCd=time+4;
   const base=basicKit(q)[0].damage*levelDmgMult(q),scale=path.endsWith('Q')?1.5:1;
   mouse={x:o.x-camX,y:o.y-camY};action(q,5,.27,0);q.stamina--;q.inv=.23;q.regen=time+1.3;
   if(path==='buffer-basic'||path==='no-card-basic'||path==='locked-basic')basicInput();
   if(path==='buffer-Q')requestSkill(q,0,0);
   if(path==='cancelled-CC'){action(q,6,.21,0);repeat(1/fps,Math.ceil(.25*fps));basicInput()}
   if(path.startsWith('natural')){repeat(1/fps,Math.ceil(.28*fps));if(path.endsWith('Q'))requestSkill(q,0,0);else basicInput()}
   if(path==='cancel-basic'){repeat(1/fps,Math.ceil(.17*fps));basicInput()}
   let guard=0;while(q.act===5&&guard++<60)step(1/fps);
   o.x=q.x+64;o.y=q.y;mouse={x:o.x-camX,y:o.y-camY};
   const before=o.hp;
   repeat(1/fps,Math.ceil(.45*fps));
   const expectBuff=!['no-card-basic','locked-basic','cancelled-CC'].includes(path);
   rowsCheck(path,Math.round(base*scale*(expectBuff?1.25:1)),before-o.hp,{fps,armed:q.ambushArmed,cd:q.ambushCd});
  }
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
