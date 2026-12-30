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
function natural(seed,margin,unlockD){
 const q=fix(jackpotHero,jungleFrontHero,330,seed);q.hp=margin;q.win777='bomb';q.rootUntil=2.5;q.next=Infinity;q.profile.skillReady[1]=Infinity;vector=()=>[-1,0];playerAim=()=>Math.PI;
 let unlocked=null,cast=null,boom=null,hp=q.hp,enemy=p.hp,trace=[];
 for(let n=0;n<2.3*60;n++){
  if(unlocked===null&&dist(q,p)<=unlockD){unlocked={time:+time.toFixed(3),d:+dist(q,p).toFixed(2),track:!!botBrains.get(q)?.track?.ready};q.next=0;q.profile.skillReady[1]=0;}
  stepMatch(1/60);if(cast===null&&items.some(m=>m.boost&&m.owner===q)){cast={time:+time.toFixed(3),d:+dist(q,p).toFixed(2),mode:botBrains.get(q)?.mode,point:botBrains.get(q)?.track?.point};}
  if(cast&&!items.some(m=>m.boost&&m.owner===q)){boom={time:+time.toFixed(3),hp:q.hp,enemyDamage:enemy-p.hp,d:bursts.at(-1)?+dist(q,bursts.at(-1)).toFixed(2):null};break}
 }
 return{seed,margin,unlockD,unlocked,cast,boom};
}
for(const d of [180,190,200,215])for(let seed=11;seed<15;seed++)rows.push(natural(seed,58,d));
console.log(JSON.stringify(rows));
`
eval(source+tests+'\nreturn;\n\x60)\nrun(...Object.values(env))')
