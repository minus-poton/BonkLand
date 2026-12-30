const fs=require('node:fs')
const source=fs.readFileSync('tools/qa/bot15/ffa-bots.cjs','utf8').split('if(rangeTest){')[0]
const tests=`
const rows=[];
function fix(hero,foe,dist,seed=11){
 time=0;simulationRandom=randomStream(seed);resetGame();tiles.fill(0);loot.length=0;items=[];refill=itemRefill=Infinity;
 units.splice(2);profiles.splice(2);
 const q=units[1]=unit(1600,profiles[1]=makeProfile(hero));p=units[0]=unit(1600+dist,profiles[0]=makeProfile(foe));
 Object.assign(q,{x:1600,y:1640,a:0,inv:0,next:0});Object.assign(p,{x:1600+dist,y:1640,a:Math.PI,inv:0,next:0});
 for(const [i,o] of wild.targets().entries())Object.assign(o,{x:6000+i*8,y:5000,ready:Infinity,until:Infinity,state:'idle'});
 bot=true;vector=()=>[0,0];playerAim=()=>Math.PI;
 return q;
}
function sword(d,control){
 const q=fix(jackpotHero,jungleFrontHero,d);q.win777='sword';
 const track={ready:true,point:{x:p.x,y:p.y},x:p.x,y:p.y,a:0,v:p};const brain={foe:p,track,style:botStyle(q),margin:1,closeFoes:[p]};
 const hp=p.hp,cast=control?castHeroSkill(q,1,0):botCast(q,brain,p,d,0);
 for(let i=0;i<60;i++){time+=1/60;wild.tick(1/60)}
 return {name:'sword',d,control,cast,damage:hp-p.hp,reward:q.win777,cd:q.profile.skillReady[1]};
}
for(const d of [235,310,311,350,385])for(const control of [false,true])rows.push(sword(d,control));
function shield(d,seed,shield,foe){
 const q=fix(jackpotHero,foe,d,seed);
 p.hp=Math.round(maxHp(p)*.6);q.profile.skillReady[1]=Infinity;
 if(shield){q.held='shield';wild.use(q,0)}
 const start={x:q.x,y:q.y},oldAttack=attack;let failed=0,ok=0,still=0,failedFrames=0,mode={},trace=[];
 attack=(o,...args)=>{const result=oldAttack(o,...args);if(o===q)result?ok++:failed++;return result};
 for(let i=0;i<150;i++){
   const ox=q.x,oy=q.y,prev=failed;stepMatch(1/60);p.v=0;p.inv=0;const b=botBrains.get(q);
   if(b?.mode)mode[b.mode]=(mode[b.mode]||0)+1;
   if(Math.hypot(q.x-ox,q.y-oy)<.001)still++;
   if(failed>prev&&Math.hypot(q.x-ox,q.y-oy)<.001)failedFrames++;
   if(i%30===29)trace.push({t:+time.toFixed(2),d:+dist(q,p).toFixed(2),mode:b?.mode,shield:q.shield>time,act:q.act,failed,ok});
 }
 attack=oldAttack;
 return {name:'shield',seed,d,shield,foe:foe.id,failed,ok,failedFrames,still,mode,moved:+dist(start,q).toFixed(2),shieldLeft:q.shield-time,trace};
}
function finish(seed,d){
 const q=fix(jackpotHero,jungleFrontHero,d,seed);p.hp=8;q.held='shield';wild.use(q,0);q.profile.skillReady[1]=Infinity;
 const hp=p.hp,oldAttack=attack;let failed=0,ok=0,finishFrames=0,shieldFrames=0,firstFinish=null,trace=[];
 attack=(o,...args)=>{const result=oldAttack(o,...args);if(o===q)result?ok++:failed++;return result};
 for(let i=0;i<240;i++){stepMatch(1/60);p.v=0;p.inv=0;const b=botBrains.get(q);if(b?.finish){finishFrames++;firstFinish??=time;}if(q.shield>time)shieldFrames++;if(i%60===59)trace.push({time:+time.toFixed(2),d:+dist(q,p).toFixed(2),finish:b?.finish,shieldLeft:q.shield-time,failed,ok});}
 attack=oldAttack;return{name:'finish',seed,d,damage:hp-p.hp,failed,ok,finishFrames,firstFinish,shieldFrames,trace};
}
for(const d of [175,215,245])for(let seed=11;seed<14;seed++)rows.push(finish(seed,d));
function bomb(d,v,rooted){
 const q=fix(jackpotHero,jungleFrontHero,d,11);q.win777='bomb';q.hp=58;if(rooted)q.rootUntil=1.2;
 const track={ready:true,point:{x:p.x,y:p.y,lead:{x:p.x-v*.22,y:p.y}},x:p.x,y:p.y,a:0,v:p};const brain={foe:p,track,style:botStyle(q),margin:q.hp/maxHp(q),closeFoes:[p]};
 const hp=q.hp,enemy=p.hp,eligible=botBombSafe(q,track,0),cast=botCast(q,brain,p,d,0),start=q.x;
 let boom=null;for(let i=0;i<60;i++){
  time+=1/60;shift(p,Math.PI,v/60,true);if(!rooted)shift(q,Math.PI,150/60,true);updateItems(1/60);
  if(!items.some(m=>m.kind===3&&m.boost)){boom=bursts.at(-1)?{x:+bursts.at(-1).x.toFixed(2),d:+dist(q,bursts.at(-1)).toFixed(2),time:+time.toFixed(3)}:null;break;}
 }
 return{name:'bomb',d,v,rooted,eligible,cast,hpBefore:hp,hpAfter:q.hp,enemyDamage:enemy-p.hp,boom,qTravel:q.x-start};
}
for(const d of [190,205,220,235])for(const v of [0,145,190])for(const rooted of [true,false])rows.push(bomb(d,v,rooted));
console.log(JSON.stringify(rows));
`
eval(source+tests+'\nreturn;\n\x60)\nrun(...Object.values(env))')
