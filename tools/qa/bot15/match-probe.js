window.runProbe=(task)=>{
const [kind,seed0,dur0,style]=task.split(':');let seed=+seed0||481;
Math.random=()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
resetGame();
const r={dims:[W,H],count:units.length,styles:units.slice(1).map(v=>v.profile.heroClass.name),violations:[]};
function uniq(s){if(r.violations.indexOf(s)===-1)r.violations.push(s)}
const pos=(a,b)=>center(b*W+a);
function nearestWalk(q,list){return list.reduce((acc,v)=>!acc||dist(q,v)<dist(q,acc)?v:acc,null)}
function passConnectivity(){const m=new Set(),s=cell(p),todo=[s];m.add(s);for(let j=0;j<todo.length;j++){const i=todo[j],x=i%W,y=i/W|0;for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const ix=b*W+a;if(valid(a,b)&&!m.has(ix)){todo.push(ix);m.add(ix)}}}
let pass=0;for(let x=left;x<W-left;x++)for(let y=topRow;y<H-topRow;y++)pass+=+valid(x,y);
return [m.size,pass,units.filter(q=>!m.has(cell(q))).length,loot.filter(q=>!m.has(cell(q))).length,items.filter(q=>!m.has(cell(q))).length]}
if(kind==='map'){
const hist={startsOverlapping:0,disconnected:0,zoneReach:0,confs:{}};let d=[];
for(let loop=0;loop<+dur0;loop++){if(loop)resetGame();
for(let i=0;i<units.length;i++){let e=units.filter(q=>q!==units[i]);let md=Math.min(...e.map(q=>dist(q,units[i])));d.push(md);if(md<58||!safe(units[i]))hist.startsOverlapping++}
for(const t of [0,120,210,299,300,360]){time=t;shrink();let v=passConnectivity();if(v[0]!==v[1]||v.slice(2,4).some(x=>x))hist.disconnected++;
if(units.some(q=>!safe(q)))hist.zoneReach++;hist.confs[t]=[W-left*2,H-topRow*2]}}
d.sort((a,b)=>a-b);return {...r,...hist,nearMedian:d[Math.floor(d.length*.5)]|0,nearP90:d[Math.floor(d.length*.9)]|0}
}
if(kind==='spawnParity'){
const inv=units.map(q=>q.inv),hero=Object.keys(heroClasses)[0],leftPos=pos(Math.floor(W/2),Math.floor(H/2)),rightPos={x:leftPos.x+58,y:leftPos.y};const losses=[];
for(const idx of [0,1,2,15]){if(idx>=units.length)continue;const target=units[idx],a=units.find(q=>q!==target);Object.assign(target,rightPos);Object.assign(a,leftPos);const hp=target.hp;
a.a=0;const ok=hit(a,target,{damage:20,kick:0},false,true);losses.push([idx,inv[idx],ok,hp-target.hp])}
return {...r,inv,controlledHits:losses}}
if(kind==='wallFoe'){
const cx=Math.floor(W/2),cy=Math.floor(H/2);tiles.fill(0);loot.length=0;items.length=0;arrows.length=0;
for(const q of units) {q.hp=0;q.dead=Infinity} if(typeof botBrains==='undefined')return r;
let failures=0,passes=0;
for(const cls of HERO_LIST){const q=units[1];p.hp=maxHp(p);Object.assign(p,pos(cx+1,cy));Object.assign(q,unit(0,makeProfile(cls)),pos(cx-1,cy),{dead:Infinity,inv:0});const wall=cy*W+cx;tiles[wall]=6;time+=10;smartBot(q,p,1/60);if(botBrains.get(q).foe===p||botBrains.get(q).threat===p)failures++;else passes++;tiles[wall]=0;time+=1;smartBot(q,p,1/60);if(botBrains.get(q).foe===p&&botBrains.get(q).threat===p)passes++;else failures++;
}
return {...r,passes,failures}}
if(kind==='clock'){
const epoch=wallStamp??performance.now();let results=[];
const go=(ms)=>{sampleWall(epoch+ms);let iters=0;do{drainMatch();if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}if(++iters>10000)throw Error('drain stalled')}while(matchWall-time>WALL_EPS);return [Math.round(matchWall*1e3)/1e3,Math.round(time*1e3)/1e3,left,topRow]};
results.push(go(23_000));pause=true;results.push(go(123_000));pause=false;results.push(go(220_000));results.push(go(400_000));results.push(go(460_000));results.push(go(625_000));
const endKills=units.reduce((a,b)=>a+b.profile.kills,0);const afterTime=time;let lagQueue=timedInputs.length;resetGame();return {...r,results,afterTime,lagQueue,resetTime:time,ready,postResetCount:units.length,postResetKills:units.reduce((a,b)=>a+b.profile.kills,0),endKills};
}
if(kind==='fixture'){
let q=units[1],cx=Math.floor(W/2),cy=Math.floor(H/2);
for(const o of units){o.hp=0;o.dead=Infinity}
const setup=(x=0,xx=1)=>{
Object.assign(q,unit(0,makeProfile(heroClasses.frontliner)),pos(cx+x,cy),{inv:0,dead:Infinity});
Object.assign(p,unit(0,makeProfile(heroClasses.frontliner)),pos(cx+xx,cy),{inv:0,dead:Infinity});
loot.length=0;items.length=0;refill=itemRefill=Infinity;
for(let y=cy-6;y<=cy+6;y++)for(let x=cx-6;x<=cx+6;x++)tiles[y*W+x]=0;time+=10;}
const isLocked=(q,p)=>typeof botBrains==='undefined'?q.lock===p:botBrains.get(q)?.foe===p;
function think(sec){for(let i=0;i<sec*60;i++){time+=1/60;smartBot(q,p,1/60)}}
setup();const pix=cell(p);tiles[pix]=5;smartBot(q,p,1/60);r.hiddenLock=isLocked(q,p);tiles[pix]=0;q.aggressive=true;q.intentNext=Infinity;time+=1;smartBot(q,p,1/60);r.visibleLock=isLocked(q,p);
tiles[pix]=5;time+=1;smartBot(q,p,1/60);r.lockRetainedHidden=isLocked(q,p);
setup();q.hp=2;q.stamina=0;q.profile.skillReady=[Infinity,Infinity];let d=dist(q,p);think(1);r.fleeGain=+(dist(q,p)-d).toFixed(1);
setup();p.hp=0;q.profile.level=15;let prev={x:q.x,y:q.y};think(10);r.emptyArenaLevel15Move=dist(q,prev)|0;
setup(-1,5);p.hp=0;tiles[cy*W+cx]=6;const goal=pos(cx+1,cy);loot.push({...goal,v:5,t:0});for(let i=0;i<60*15;i++){stepMatch(1/60);if(q.profile.xp)break}r.detouredToForage=q.profile.xp>0;r.distForage=dist(q,goal)|0;
setup();q.hp=2;q.stamina=0;q.profile.skillReady=[Infinity,Infinity];tiles[cy*W+cx-1]=6;tiles[(cy-1)*W+cx]=6;d=dist(q,p);think(1);r.cornerFlee=+(dist(q,p)-d).toFixed(1);
setup(-1,5);p.hp=0;{const spike=pos(cx,cy),food=pos(cx+1,cy);items.push({...spike,kind:2});loot.push({...food,v:20,t:0});const hp=q.hp;for(let i=0;i<8*60;i++){stepMatch(1/60);if(q.profile.xp)break}r.wentThroughKnownStake=hp-q.hp;r.trapForageXP=q.profile.xp}
return r}
const dur=+dur0||360;const attr=()=>units.slice(1).map(q=>[q.x,q.y]);let prev=attr(),still=prev.map(()=>0),maxStill=0;
window.__matchContact=null;window.__matchActions={};window.__matchDamage={};
if(!window.__matchPatched){window.__matchPatched=true;const oldHit=hit;hit=function(q,o,...args){let res=oldHit(q,o,...args);if(res&&q!==p&&o!==p&&window.__matchContact===null)window.__matchContact=time;
if(res){let name=q.profile.heroClass.name;window.__matchDamage[name]=(window.__matchDamage[name]||0)+1}return res};
const oldA=action;action=function(q,id,...args){if(q!==p&&[2,3,4,5,8].includes(id)){let key=q.profile.heroClass.name+'/'+id;window.__matchActions[key]=(window.__matchActions[key]||0)+1}return oldA(q,id,...args)}}
let checkpoints={}, foundGrass=null, counter=0, deathBefore=0, rev=0,earlyRevs=0,nearPlayerRevs=0,playerDeathsEarly=0, deadPrev=units.map(q=>!q.hp),rt0=performance.now();
if(style==='cluster'){const v=center(cell(p));for(const q of units)Object.assign(q,v)}
for(let i=0;i<Math.ceil(dur*30);i++){
 if(i%6===0){
 let goal=null;
 if(style==='kite') {let near=nearestWalk(p,units.filter(q=>q!==p&&q.hp));if(near){let a=aim(near,p);goal={x:p.x+80*Math.cos(a),y:p.y+80*Math.sin(a)}} }
 if(style==='forage'){goal=nearestWalk(p,loot)}
 if(style==='edge')goal=pos(left,topRow);
 if(style==='wall'){if(!foundGrass||!safe(foundGrass)){const wallSide=[];for(let j=0;j<tiles.length;j++)if(tiles[j]===6)for(const k of [j-1,j+1,j-W,j+W])if(k>=0&&k<tiles.length&&safe(center(k)))wallSide.push(center(k));foundGrass=nearestWalk(p,wallSide)}goal=foundGrass}

 if(style==='grass'){if(!foundGrass||!safe(foundGrass)){const bushes=Array.from(tiles.keys()).filter(i=>tiles[i]===5).map(center).filter(safe);foundGrass=nearestWalk(p,bushes)}goal=foundGrass}
 if(goal){let x=goal.x-p.x,y=goal.y-p.y;keys={KeyD:x>5,KeyA:x< -5,KeyS:y>5,KeyW:y< -5}}
 }
 const dt=Math.min(1/30,dur-time);matchWall=Math.min(dur,time+dt);stepMatch(dt);
 for(let j=0;j<units.length;j++){const q=units[j];if(deadPrev[j]&&q.hp){rev++;if(j>0&&time<120){earlyRevs++;if(dist(q,p)>345&&dist(q,p)<855)nearPlayerRevs++}if(!safe(q))uniq('unsafe respawn')}if(!deadPrev[j]&&!q.hp&&!j&&time<120)playerDeathsEarly++;deadPrev[j]=!q.hp}
 if(i%30===29||i===0){const arr=attr();for(let j=1;j<units.length;j++){const q=units[j];if(!Number.isFinite(q.x+q.y+q.hp+q.profile.xp)||q.hp<0||!safe(q))uniq('bad unit #'+j+' at '+(time|0));if(Math.hypot(prev[j-1][0]-q.x,prev[j-1][1]-q.y)<3&&q.hp&&q.act===1)still[j-1]++;else still[j-1]=0;maxStill=Math.max(maxStill,still[j-1])}prev=arr;fx=fx.filter(v=>time-v.t<.5);
 const t=Math.round(time);if([1,30,60,120,180,240,300,360].includes(t))checkpoints[t]=[left,topRow,units.reduce((s,q)=>s+q.profile.kills,0),units.reduce((s,q)=>s+q.profile.deaths,0),Math.max(...units.map(q=>q.profile.level))]
 if(tiles[cell(p)]===5)counter++
 }
}
return {...r,firstBotHit:Math.round(100*window.__matchContact)/100,neverBotHit:window.__matchContact===null,maxStill:Math.round(maxStill),pGrassSeconds:counter,rev,earlyRevs,nearPlayerRevs,playerDeathsEarly,playerDeaths:p.profile.deaths,checkpoints,costMs:Math.round(performance.now()-rt0),damage:window.__matchDamage,actions:window.__matchActions,endTime:time,live:units.filter(v=>v.hp).length};
}
