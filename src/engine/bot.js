const botBrains=new WeakMap()
const botSq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
const botEdges=[[1,0],[-1,0],[0,1],[0,-1]]
function botTrapOnLine(q,goal,trap){
 if(!trap||botSq(q,trap)<30**2)return false
 const dx=goal.x-q.x,dy=goal.y-q.y,t=clamp(((trap.x-q.x)*dx+(trap.y-q.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return (q.x+t*dx-trap.x)**2+(q.y+t*dy-trap.y)**2<36**2
}
const trailQueue=new Int32Array(W*H+1)
const trailParent=new Int32Array(W*H)
const trailVisited=new Uint32Array(W*H)
let trailRun=0
function botTrail(q,goal,trap){
 const start=cell(q),inside=!goal,end=inside?-1:cell(goal)
 if(!inside&&!valid(end%W,Math.floor(end/W)))return []
 const closed=trap?cell(trap):-1
 if(trailRun===4294967295){trailVisited.fill(0);trailRun=0}
 const run=++trailRun
 let count=1
 trailQueue[0]=start
 trailVisited[start]=run
 for(let n=0;n<count&&n<240;n++){
  const at=trailQueue[n],x=at%W,y=Math.floor(at/W)
  if(inside?x>left&&x<W-left-1&&y>topRow&&y<H-topRow-1:at===end){
   const path=[]
   for(let k=at;k!==start;k=trailParent[k])path.push(center(k))
   path.push(center(start));return path.reverse()
  }
  for(let i=0;i<botEdges.length;i++){
   const edge=botEdges[i],xx=x+edge[0],yy=y+edge[1],k=yy*W+xx
   if(k===closed||trailVisited[k]===run||!valid(xx,yy))continue
   trailVisited[k]=run
   trailParent[k]=at
   trailQueue[count++]=k
  }
 }
 return []
}
function botWalk(q,b,goal,dt){
 if(!goal||time<q.rootUntil)return
 const dest=cell(goal),here=cell(q),trap=b.trap,blocked=trap?cell(trap):-1
 if(b.dest!==dest||b.blocked!==blocked||b.zoneX!==left||b.zoneY!==topRow||time>=b.routeAt){
  b.dest=dest;b.blocked=blocked;b.zoneX=left;b.zoneY=topRow;b.routeAt=time+.7+simulationRandom()*.28
  b.path=clearPath(q,goal)&&!botTrapOnLine(q,goal,trap)?null:botTrail(q,goal,trap)
 }
 let next=goal
 if(b.path){
  while(b.path.length&&botSq(q,b.path[0])<49)b.path.shift()
  while(b.path.length>1&&!wild.kingFits(q,b.path[0]))b.path.shift()
  if(b.path.length)next=b.path[0]
  else if(here!==dest&&(!clearPath(q,goal)||botTrapOnLine(q,goal,trap))){if(b.rejected!==dest||time>=b.rejectUntil){b.rejected=dest;b.rejectUntil=time+2;b.surveyAt=0}return}
 }
 next=wild.kingWaypoint(q,next,b)||next
 const d=dist(q,next)
 if(d<2)return
 q.a=aim(q,next);shift(q,q.a,Math.min(d,moveSpeed(q,q.profile.heroClass.speed,q.a,dt)*dt),true)
}
function botScout(q,b){
 const hp=q.hp/maxHp(q)
 let goal=null,best=0,aid=null,aidScore=0
 const consider=(m,value,actor=false)=>{
  const d2=botSq(q,m)
  const heal=m.kind===0||m.landed&&!m.taken||m.id==='fruit-tree'
  if(b.recover&&heal&&d2<=640**2&&!(b.rejected===cell(m)&&time<b.rejectUntil)&&safe(m)&&(actor||!wild.lootBlocker(m,q))){
   const score=(m.kind===0?2:actor ? .42:1)/(90+Math.sqrt(d2))*(clearPath(q,m)?1:.55)
   if(score>aidScore){aid=m;aidScore=score}
  }
  if(d2>445**2||value<=0||(b.rejected===cell(m)&&time<b.rejectUntil)||!safe(m))return
  const score=value*(b.style==='collector'&&m.kind!==0?1.4:1)/(55+Math.sqrt(d2))
  if(score>best&&(actor||!wild.lootBlocker(m,q))){best=score;goal=m}
 }
 for(const m of loot)if(Math.abs(m.x-q.x)<=445&&Math.abs(m.y-q.y)<=445&&canCollectMushroom(q.profile,m))consider(m,1+Math.min(2,(m.v-1)*.1))
 for(const m of items)if(!m.air){
  if(m.kind===0&&hp<.88)consider(m,1.3+(1-hp)*5)
  if(m.kind===1&&!(q.speedUntil>time+1))consider(m,.95)
 }
 wild.botGoal(q,consider)
 b.aid=aid
 if(aid)goal=aid
 b.foraging=!!goal
 if(!goal&&b.patrol&&safe(b.patrol)&&botSq(q,b.patrol)>38**2&&time<b.patrolUntil&&!(b.rejected===cell(b.patrol)&&time<b.rejectUntil))goal=b.patrol
 if(!goal){
  for(let i=0;i<12;i++){
   const angle=simulationRandom()*2*Math.PI,r=2+simulationRandom()*3
   const xx=clamp(Math.floor(q.x/T+Math.cos(angle)*r),left,W-left-1)
   const yy=clamp(Math.floor(q.y/T+Math.sin(angle)*r),topRow,H-topRow-1)
   if(!valid(xx,yy))continue
   const spot=center(yy*W+xx)
   if(botSq(q,spot)<T*T||b.rejected===cell(spot)&&time<b.rejectUntil)continue
   goal=b.patrol=spot;b.patrolUntil=time+5;break
  }
 }
 b.goal=goal;b.surveyAt=time+.50+simulationRandom()*.32
}
function botRetreat(q,rival,b){
 const away=aim(rival,q),offsets=[0,b.side*.55,-b.side*.55,b.side*1.1,-b.side*1.1,b.side*1.65,-b.side*1.65,Math.PI]
 let best=null,score=-Infinity
 for(const off of offsets){
  const a=away+off,dx=Math.cos(a),dy=Math.sin(a)
  for(const r of [105,38]){
   const pos={x:q.x+dx*r,y:q.y+dy*r}
   if(!safe(pos)||!clearPath(q,pos))continue
   let val=dist(pos,rival)-Math.abs(off)*6
   const edge=Math.min(pos.x-left*T,(W-left)*T-pos.x,pos.y-topRow*T,(H-topRow)*T-pos.y)
   val+=Math.min(edge,110)*.14
   if(botTrapOnLine(q,pos,b.trap))continue
   if(b.aid)val+=.55*(dist(q,b.aid)-dist(pos,b.aid))
   for(const v of b.closeFoes)if(v!==rival)val-=Math.max(0,155-dist(pos,v))*.85
   if(b.hazard&&botSq(b.hazard,pos)<50**2)val-=70
   if(quakeSlowAt(q,pos))val-=65
   if(val>score){best=pos;score=val}
   break
  }
 }
 return best
}
function botObserve(b,v){
 if(b.watched!==v){
  b.watched=v;b.history=[];b.lastSeenAction=null
 }
 b.history=b.history.filter(e=>time-e.at<4)
 if(v&&v.contacts!==b.lastSeenAction&&[2,3,4,5,8].includes(v.act)){
  b.lastSeenAction=v.contacts
  b.history.push({at:time,dodge:v.act===5})
  if(b.history.length>5)b.history.shift()
 }
 b.pressure=b.history.filter(e=>!e.dodge&&time-e.at<1.8).length>=3
 b.rolls=b.history.filter(e=>e.dodge).length>=2
}
function botLook(q,b){
 const hp=q.hp/maxHp(q),reach=basicKit(q)[0].projectileRange||0
 const close=b.closeFoes??=[]
 close.length=0
 let foe=null,threat=null,closest=Infinity,best=-Infinity,near=0
 for(const v of units){
  if(v===q||v.hp<=0||!visible(v,q))continue
  const d2=botSq(q,v)
  if(d2>390**2||!clearPath(q,v))continue
  const d=Math.sqrt(d2)
  if(d<closest){closest=d;threat=v}
  if(d<245)close.push(v)
  if(d<120)near++
  const risk=v.profile.level-q.profile.level
  if(v.hp/maxHp(v)>.38&&b.foraging&&b.goal&&d>Math.max(140,reach*.77)){
   const gather=dist(q,b.goal),heal=b.goal.kind===0&&hp<.7
   if(gather<(heal?200:b.style==='collector'?160:115)&&gather<d*(heal ? .9 : .55))continue
  }
  if((risk>=3&&v.hp/maxHp(v)>.55||hp<.29&&v.hp/maxHp(v)>.28)&&d>(reach?205:160))continue
  const finish=v.hp<=.28*maxHp(v)&&!v.inv
  const score=(finish?170:0)+(v===b.foe&&time<b.commitUntil?85:0)+280-d+(1-v.hp/maxHp(v))*(b.style==='hunter'?105:74)-Math.max(0,risk)*24+(v===b.foe?35:0)
  if(score>best){best=score;foe=v}
 }
 b.threat=threat;b.near=near;b.hazard=null;b.trap=null
 let hazardD=135**2,trapD=175**2
 for(const m of items)if(m.kind===2||m.air){
  const ds=botSq(q,m);if(m.kind===2&&ds<trapD){trapD=ds;b.trap=m}if(ds<hazardD){hazardD=ds;b.hazard=m}
 }
 for(const seed of poisonSeeds){
  const ds=botSq(q,seed)
  if((ds>=trapD&&ds>=hazardD)||seed.owner===q||time>=seed.expiresAt||!poisonSeedValid(seed)||!splashPath(q,seed))continue
  if(ds<trapD){trapD=ds;b.trap=seed}
  if(ds<hazardD){hazardD=ds;b.hazard=seed}
 }
 if(foe&&threat!==foe&&closest<120&&botSq(q,foe)>165**2&&threat.hp>maxHp(threat)*.28)foe=threat
 const target=foe||threat
 const enemyHp=target?target.hp/maxHp(target):1
 const advantage=target?hp-enemyHp
  +.055*(q.profile.level-target.profile.level)
  +.055*(Math.min(q.stamina,3)-Math.min(target.stamina,3))
  +(q.next<=time ? .06:0)-(target.next<=time ? .06:0)
  -.16*Math.max(0,close.length-1):0
 const exposed=close.length>1&&threat!==foe&&closest<135
 const finish=foe&&enemyHp<=.28&&!foe.inv&&!exposed&&close.length<3&&(hp>.32||hp>enemyHp+.06)
 const threshold=b.style==='hunter'?-.29:b.style==='cautious'?-.12:-.2
 const losing=advantage<threshold-(b.mode==='fight'&&target===b.foe&&time<b.commitUntil ? .09:0)
 const crisis=hp<=.27||near>=3&&hp<.55||exposed&&hp<.46
 const committed=target===b.foe&&time<b.commitUntil
 const threatened=closest<270||threat&&basicKit(threat)[0].projectileRange>=closest
 const needSpace=crisis||losing||b.recover&&hp<.48||b.flee&&committed&&advantage<.08
 const retreat=threat&&!finish&&needSpace&&(threatened||!b.aid||dist(b.aid,threat)<210||!clearPath(q,b.aid))
 if(!retreat&&!finish&&b.recover&&b.aid&&!threatened)foe=null
 const mode=retreat?'retreat':finish?'chase':foe?'fight':'scout'
 if(mode!==b.mode||(retreat?threat:foe)!==b.foe)b.commitUntil=time+.85
 b.finishChecked=!!foe&&enemyHp<=.28&&!foe.inv
 b.mode=mode
 b.flee=!!retreat
 b.foe=b.flee?threat:foe
 botObserve(b,b.foe)
 b.escape=threat&&(b.flee||reach&&closest<reach*.54)?botRetreat(q,threat,b):null
 if(b.flee&&b.aid&&!b.aid.r&&dist(b.aid,threat)>closest+16&&clearPath(q,b.aid)&&!botTrapOnLine(q,b.aid,b.trap)){
  const a=aim(q,b.aid)
  if(Math.cos(a-aim(threat,q))>.25)b.escape=b.aid
 }
 b.lookAt=time+.18+simulationRandom()*.14
}
function botDodge(q,b,angle,escape=false){
 if(!escape&&maxStamina(q)>=2&&q.stamina<2&&q.hp>.35*maxHp(q)&&b.near<2)return false
 if(q.stamina<1||time<q.rootUntil||time<q.paralyzeUntil||time<q.stunUntil||time<b.dodgeAt)return false
 for(const offset of [0,b.side*.65,-b.side*.65]){
  const a=angle+offset,pos={x:q.x+Math.cos(a)*82,y:q.y+Math.sin(a)*82}
  if(escape&&b.threat&&dist(pos,b.threat)<dist(q,b.threat)+24)continue
  if((escape||b.mode==='chase')&&b.closeFoes.some(v=>v!==b.foe&&botSq(v,pos)<95**2))continue
  if(!safe(pos)||!clearPath(q,pos)||botTrapOnLine(q,pos,b.trap)||b.hazard&&botSq(pos,b.hazard)<40**2)continue
  action(q,5,.27,a);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23)
  b.dodgeAt=time+1.6+simulationRandom()*.85;return true
 }
 return false
}
function botWallPull(q,b,goal){
 if(!goal||q.profile.activeForm!=='bear'||!has(q,'druid_bear_wall')||q.stamina>=1||!q.hp||q.profile.skillReady[0]>time||q.next>time||time<q.rootUntil||time<q.stunUntil||!clearPath(q,goal)||dist(q,goal)<70)return false
 const a=aim(q,goal),dx=Math.cos(a),dy=Math.sin(a),start=bowMuzzle(q,a),m=q.profile.heroClass.skills[0],ray={...start,dx,dy}
 const wall=arrowWallDistance(ray,m.projectileRange),anchor=stoneWallAt(ray,wall)
 if(!anchor||dist(q,anchor)<80)return false
 const distance=wallPullReach(q,a,dist(q,anchor),true)
 if(distance<65)return false
 if(!b.threat||!b.threat.hp||!visible(b.threat,q)||!clearPath(q,b.threat))return false
 const dest={x:q.x+dx*distance,y:q.y+dy*distance}
 if(dist(dest,b.threat)<dist(q,b.threat)+40||botTrapOnLine(q,dest,b.trap))return false
 if(!castHeroSkill(q,0,a))return false
 q.next=time+.6
 return true
}
function botHuntEscape(q,b,threat){
 if(!wolfHuntCharge(q)||q.next>time||!b.escape||!threat?.hp||!visible(threat,q)||!clearPath(q,threat))return false
 const a=aim(q,b.escape),range=wolfDashRange(q,q.profile.heroClass.skills[1]),dest={x:q.x+Math.cos(a)*range,y:q.y+Math.sin(a)*range}
 if(!safe(dest)||!clearPath(q,dest)||botTrapOnLine(q,dest,b.trap)||dist(dest,threat)<dist(q,threat)+60)return false
 for(const v of units){
  if(v===q||!v.hp||!visible(v,q))continue
  const r=29*(bodyScale(q)+bodyScale(v)),x=v.x-q.x,y=v.y-q.y,along=x*Math.cos(a)+y*Math.sin(a)
  if(along>0&&along<range+r&&Math.abs(x*Math.sin(a)-y*Math.cos(a))<r)return false
 }
 if(!castHeroSkill(q,1,a))return false
 q.next=time+.6
 return true
}
function botArrowDodge(q,b){
 for(const v of arrows){
  if(v.owner===q||v.hits.has(q))continue
  const dx=q.x-v.x,dy=q.y-v.y,along=dx*v.dx+dy*v.dy
  if(along<30||along>175||along>v.remaining+24||Math.abs(dx*v.dy-dy*v.dx)>30||!clearPath(v,q))continue
  if(b.checkedArrows.has(v))continue
  b.checkedArrows.add(v)
  return simulationRandom()<.4&&botDodge(q,b,v.angle+b.side*Math.PI/2)
 }
 return false
}
function botRidePath(q,a,d){
 const dx=Math.cos(a),dy=Math.sin(a)
 return lancerStraightPath(q,dx,dy,d,{x:q.x+dx*d,y:q.y+dy*d})
}
function botSteerLancer(q,dt){
 const m=q.activeMove,v=m.aiRideTarget
 if(!v?.hp||!visible(v,q)||dist(q,v)>390||!clearPath(q,v)){m.aiRideTarget=null;m.aiRideAim=null;return}
 if(time>=(m.aiRideLookAt||0)){
  m.aiRideLookAt=time+.18
  const desired=aim(q,v),turn=Math.atan2(Math.sin(desired-q.a),Math.cos(desired-q.a)),remaining=lancerRideDistance-lancerTravel(q.t)
  m.aiRideAim=null
  if(Math.abs(turn)<=Math.PI*.56&&lancerRideCanContact(m,q.contacts,v)&&remaining>1){
   const probe=Math.min(remaining,Math.max(24,Math.min(84,dist(q,v))))
   for(const off of [0,.5,-.5,1,-1]){
    const a=desired+off,delta=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a))
    if(Math.abs(delta)<=Math.PI*.56&&botRidePath(q,a,probe)){m.aiRideAim=a;break}
   }
  }
 }
 if(m.aiRideAim!==null&&m.aiRideAim!==undefined){
  const delta=Math.atan2(Math.sin(m.aiRideAim-q.a),Math.cos(m.aiRideAim-q.a))
  q.a+=clamp(delta,-Math.PI*4/3*dt,Math.PI*4/3*dt)
 }
}
function botCast(q,b,rival,d,angle,defensive=false){
 const hp=q.hp/maxHp(q),rhp=rival.hp/maxHp(rival),kit=q.profile.heroClass.skills
 if(q.profile.heroClass===pokerManHero){
  if(pokerSpadeImmune(q))return false
  const suit=pokerSuit(q),want=hp<.35?'club':d<110||b.style==='hunter'&&d<165?'spade':rhp<.45||b.style==='ambusher'?'heart':'diamond'
  if(q.pokerPick&&pokerPickCurrent(q)===want)return castHeroSkill(q,0,angle)
  if(skillAvailable(q,1)&&(suit==='club'?hp<.65||defensive:d<=(suit==='spade'?175:225)&&clearPath(q,rival)))return castHeroSkill(q,1,angle)
  if(!q.pokerPick&&want!==suit&&skillAvailable(q,0))return castHeroSkill(q,0,angle)
  return false
 }
 let choice=-1,best=0
 for(let i=0;i<kit.length;i++){
  const m=kit[i];if(m.passiveSlot||!skillAvailable(q,i))continue
  if(defensive&&!(m.wind==='Q'||m.healPct||m.missingHealPct||m.staminaGain||m.kick>180||m.status?.type==='root'||m.status?.type==='stun'))continue
  let s=0
  if(m.blade==='throw'&&swordTarget(q))s=clearPath(q,swordTarget(q))?8:0
  else if(m.blade==='q')s=d<230&&clearPath(q,rival)?3.4:0
  else if(m.ninja)s=d<=(m.ninja==="Q"?(q.stamina>=1&&b.style!=='cautious'?180:100):m.range*1.78)&&clearPath(q,rival)?(m.ninja==="Q"?3.8:3):0
  else if(m.lance==='e')s=d>112&&d<=Math.min(390,lancerRideDistance+29*(bodyScale(q)+bodyScale(rival))-30)&&visible(rival,q)&&clearPath(q,rival)&&botRidePath(q,angle,Math.max(0,d-29*(bodyScale(q)+bodyScale(rival))))?3:0
  else if(m.firearm)s=d<=m.projectileRange&&visible(rival,q)&&clearPath(q,rival)?(m.firearm==='Q'?3.5:d>100?(b.style==='hunter'||rhp<.3?4:3):1):0
  else if(m.wind)s=d<m.projectileRange&&clearPath(q,rival)?(m.wind==='Q'?(d<155?5:0):3):0
  else if(m.buffShots)s=!q.tripleShots&&d<345?2:0
  else if(m.staminaGain||m.healPct||m.missingHealPct)s=hp<.55||hp<.9&&q.stamina<1.5?4:0
  else if(m.dashRange){const range=wolfDashRange(q,m);s=d>60&&d<range+18&&(range===m.dashRange||visible(rival,q)&&clearPath(q,rival))?3:0}
  else if(m.act===8)s=d<90*bodyScale(q)?(b.near>=2?5:2.7):0
  else if(m.projectileRange&&d<m.projectileRange*.96+16){
   s=m.pullToDistance?(d>65?4:1):m.kick>180?(d<158?5:0):m.status?.type==='root'?(rival.rootUntil>time?0:3.7):3
  }else if(m===druidHero.skills[1]&&has(q,'druid_poison_seed')&&d>=m.projectileRange+.25*T&&d<=m.projectileRange+T&&visible(rival,q)&&rival.act===1&&!basicKit(rival)[0].projectileRange&&Math.cos(aim(rival,q)-rival.a)>.7&&!poisonSeeds.some(seed=>seed.owner===q)&&poisonSeedEnd(q,angle,m)){
   s=2.2
  }else if(m.range&&d<m.range*1.78*bodyScale(q)*.94){
   s=m.executeBonus?(rhp<.36?6:2.6):m.status?.type==='stun'?4:3
  }
  if(s>best){best=s;choice=i}
 }
 if(choice===-1||!castHeroSkill(q,choice,angle))return false
 if(q.activeMove?.lance==='e'){q.activeMove.aiRideTarget=rival;q.activeMove.aiRideLookAt=0}
 return true
}
function botGuard(q,dt){
 let b=botBrains.get(q)
 if(!b){b={};botBrains.set(q,b)}
 if(b.guardUse!==q.shield){
  b.guardUse=q.shield;b.guardLookAt=time+.18;b.guardAim=q.guardAngle;b.guardQuietAt=null
 }
 if(time>=b.guardLookAt){
  b.guardLookAt=time+.20
  const risk=wild.targets().find(o=>o.id==='wild-boar'&&['windup','charge'].includes(o.state)&&dist(q,o)<390&&clearPath(q,o)&&arenaBossTouches(o.id,o.x,o.y,o.a,q.x,q.y,32,340))
  let foe=null,best=Infinity
  for(const v of units){
   if(v===q||!v.hp||!visible(v,q)||botSq(q,v)>390**2||!clearPath(q,v))continue
   const value=dist(q,v)-([2,3,4,8].includes(v.act)?45:0)
   if(value<best){best=value;foe=v}
  }
  if(risk||foe){b.guardAim=risk?risk.a+Math.PI:aim(q,foe);b.guardQuietAt=null}
  else if(b.guardQuietAt===null)b.guardQuietAt=time
  else if(time-b.guardQuietAt>=.9&&q.shield-time<4)wild.lowerShield(q)
 }
 const delta=Math.atan2(Math.sin(b.guardAim-q.guardAngle),Math.cos(b.guardAim-q.guardAngle))
 q.guardAngle+=clamp(delta,-6.5*dt,6.5*dt)
}
function botMorph(q,b,rival,dt){
 const seen=v=>v?.hp&&visible(v,q)&&dist(q,v)<=390&&clearPath(q,v)
 const threat=seen(b.threat)?b.threat:null
 rival=seen(rival)?rival:null
 if(!q.disguise){
  if(q.held!=='morph-charm'||(!rival&&!threat))return false
  const retreat=b.flee||!rival, target=retreat?(threat||rival):rival, d=dist(q,target)
  if(d>(retreat?270:285)||!retreat&&d<52)return false
  wild.use(q,q.a)
  if(!q.disguise)return false
  b.shelter=null;b.shelterAt=0
  b.morphWatch=0
  b.morphEscape=retreat
  b.morphUntil=time+(retreat?1.25:b.style==='ambusher'?1.05:.8)
  return true
 }
 if(time>=120&&time<300&&Math.min(q.x-left*T,(W-left)*T-q.x,q.y-topRow*T,(H-topRow)*T-q.y)<T+20){
  if(b.shelterLeft!==left||b.shelterTop!==topRow||!b.shelter&&time>=(b.shelterAt||0)){
   b.shelter=botTrail(q,null,b.trap).at(-1)
   b.shelterLeft=left;b.shelterTop=topRow;b.shelterAt=time+.7
  }
  botWalk(q,b,b.shelter,dt)
  return true
 }
 b.shelter=null;b.shelterAt=0
 if(!rival&&!threat){
  if(!b.morphWatch)b.morphWatch=time+4
  if(time>=b.morphWatch&&b.goal&&safe(b.goal)&&dist(q,b.goal)>100){
   if(!botDodge(q,b,aim(q,b.goal)))b.morphWatch=time+.5
  }
  return true
 }
 b.morphWatch=0
 if(!(time<b.morphUntil))return false
 if(b.morphEscape){
  const from=threat||rival
  const goal=from?botRetreat(q,from,b):b.goal
  if(goal&&safe(goal))botWalk(q,b,goal,dt)
 }else if(rival){
  const kit=basicKit(q),m=kit[time>q.until?0:q.combo]||kit[0],reach=m.projectileRange||m.range*1.78*bodyScale(q)
  if(dist(q,rival)>reach*.80)botWalk(q,b,rival,dt)
  else q.a=aim(q,rival)
 }
 return true
}
function smartBot(q,o,dt){
 let b=botBrains.get(q)
 if(!b||b.profile!==q.profile||b.clock>time||Math.hypot(q.x-b.x,q.y-b.y)>220){
  const surveyOffset=time<.3?Math.max(0,units.indexOf(q)-1)*.008:0
  b={profile:q.profile,style:['hunter','cautious','collector','ambusher'][Math.floor(simulationRandom()*4)],
     history:[],tried:new WeakSet(),checkedArrows:new WeakSet(),lookAt:0,surveyAt:time+surveyOffset,routeAt:0,dodgeAt:0,nextReact:0,side:simulationRandom()<.5?-1:1}
  botBrains.set(q,b)
 }
 b.x=q.x;b.y=q.y;b.clock=time
 const fraction=q.hp/maxHp(q)
 const recover=fraction<.42||!!b.recover&&fraction<.65
 if(b.recover!==recover||b.aid&&(b.aid.taken||b.aid.kind===0&&!items.includes(b.aid)||b.aid.id==='fruit-tree'&&!b.aid.hp||b.aid.landed&&time-b.aid.start>=15)){
  if(b.recover!==undefined)b.surveyAt=b.lookAt=0
  b.recover=recover
 }
 if(time<b.surveyAt&&b.goal&&!safe(b.goal))b.surveyAt=0
 if(time>=b.surveyAt){const previous=b.aid;botScout(q,b);if(b.aid!==previous)b.lookAt=0}
 if(b.foe&&(!b.foe.hp||b.mode==='fight'&&visible(b.foe,q)&&b.foe.hp<=.28*maxHp(b.foe)&&!b.foe.inv&&b.near<=1&&fraction>.32&&!b.finishChecked))b.lookAt=0
 if(time>=b.lookAt)botLook(q,b)
 const seen=v=>v&&v.hp>0&&visible(v,q)&&clearPath(q,v)
 const rival=seen(b.foe)?b.foe:null
 const threat=b.threat===b.foe?rival:seen(b.threat)?b.threat:null
 if(rival){
  const mark=b.lastSeen||(b.lastSeen={})
  mark.x=rival.x;mark.y=rival.y;b.lastSeenUntil=b.lookAt
 }else if(b.foe&&(!b.foe.hp||!visible(b.foe,q)))b.lastSeenUntil=0
 if(wild.ai(q,b,rival,dt))return
 if(time>=b.nextReact){
  b.nextReact=time+.20+simulationRandom()*.14
  if(!b.flee&&botArrowDodge(q,b))return
  if(!b.flee&&threat&&threat.contacts&&!b.tried.has(threat.contacts)&&[2,3,4,8].includes(threat.act)&&dist(q,threat)<(threat.act===8?130:150)&&Math.cos(aim(threat,q)-threat.a)>.4){
   b.tried.add(threat.contacts)
   if(simulationRandom()<(b.pressure ? .62:.38)&&botDodge(q,b,aim(q,threat)+Math.PI*.55*b.side))return
  }
 }
 if(!rival){b.foe=null;b.flee=false;b.escape=null;botWalk(q,b,time<b.lastSeenUntil?b.lastSeen:b.goal,dt);return}
 const d=dist(q,rival),angle=aim(q,rival),kit=basicKit(q),move=kit[time>q.until?0:q.combo]||kit[0],range=move.projectileRange||move.range*1.78*bodyScale(q)
 if(!b.flee&&time<q.pokerSpadeAttackUntil&&time>=q.next&&d<=range*2&&clearPath(q,rival)){
  attack(q,angle);q.next=time+q.dur+.1;return
 }
 if(b.flee&&threat&&(!b.escape||botSq(q,b.escape)<18**2||!safe(b.escape)))b.escape=botRetreat(q,threat,b)
 if(b.flee&&threat&&b.escape){
  if(d<165&&botSq(q,b.escape)>65**2&&dist(b.escape,threat)>d+32&&botDodge(q,b,aim(q,b.escape),true))return
  if(time>=q.next&&d<135&&botCast(q,b,rival,d,angle,true)){q.next=time+.3;return}
  if(botHuntEscape(q,b,threat))return
  if(botWallPull(q,b,b.escape))return
  botWalk(q,b,b.escape,dt);return
 }
 const chase=b.mode==='chase'&&rival.hp<=.32*maxHp(rival)
 if(chase&&!move.projectileRange&&d>range+50&&d<310&&q.stamina>=2&&b.closeFoes.length<=1&&botDodge(q,b,angle))return
 if(!chase&&move.projectileRange&&threat&&b.escape&&rival.hp/maxHp(rival)>.24&&dist(q,threat)<range*.49){
  if(time>=(b.kiteAt||0)){b.kiteUntil=time+.40;b.kiteAt=time+.95}
  if(time<b.kiteUntil){
   if(time>=q.next&&d<155&&botCast(q,b,rival,d,angle,true)){q.next=time+.29;return}
   botWalk(q,b,b.escape,dt);return
  }
 }
 if(d>395){b.lookAt=0;botWalk(q,b,b.goal,dt);return}
 if(time>=q.next){
  if(botCast(q,b,rival,d,angle)){q.next=time+.29;return}
  if(d<range*(move.projectileRange ? .95 : .97)){
   const error=simulationRandom()<(b.rolls ? .08:.14) ? .38:.08
   attack(q,angle+(simulationRandom()*2-1)*error);q.next=time+q.dur+(b.style==='hunter' ? .06:.1)+simulationRandom()*.17;return
  }
 }
 if(!chase&&move.projectileRange&&threat&&b.escape&&dist(q,threat)<range*.54){botWalk(q,b,b.escape,dt);return}
 if(d>range*(move.projectileRange ? .76 : .8))botWalk(q,b,rival,dt)
 else if(time<q.next&&time>=q.rootUntil){
  const side=angle+b.side*Math.PI*.5,pos={x:q.x+Math.cos(side)*26,y:q.y+Math.sin(side)*26}
  if(safe(pos)&&clearPath(q,pos)&&!botTrapOnLine(q,pos,b.trap)&&!quakeSlowAt(q,pos))shift(q,side,moveSpeed(q,q.profile.heroClass.speed,side,dt)*dt,true)
  else b.side=-b.side
  q.a=angle
 }else q.a=angle
}
