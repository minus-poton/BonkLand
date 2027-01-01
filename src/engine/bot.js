const botBrains=new WeakMap()
const botSq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
const botEdges=[[1,0],[-1,0],[0,1],[0,-1]]
function botTrapOnLine(q,goal,trap){
 if(!trap)return false
 const groundBomb=trap.kind===3&&!trap.air
 const body=q.profile?bodyScale(q):1
 const radius=groundBomb?29*body+12:36
 if(botSq(q,trap)<(groundBomb?29*body:30)**2)return false
 const dx=goal.x-q.x,dy=goal.y-q.y,t=clamp(((trap.x-q.x)*dx+(trap.y-q.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return (q.x+t*dx-trap.x)**2+(q.y+t*dy-trap.y)**2<radius**2
}
const trailQueue=new Int32Array(W*H+1)
const trailParent=new Int32Array(W*H)
const trailVisited=new Uint32Array(W*H)
let trailRun=0
function botCraterLine(from,to,hazards){
 if(!hazards?.length)return true
 const dx=to.x-from.x,dy=to.y-from.y,length=dx*dx+dy*dy
 for(const o of hazards){
  const x=from.x-o.x,y=from.y-o.y,start=x*x+y*y,r=85
  if(start<r*r&&length>0&&x*dx+y*dy>=0)continue
  const t=clamp(-(x*dx+y*dy)/(length||1),0,1)
  if((x+t*dx)**2+(y+t*dy)**2<r*r)return false
 }
 return true
}
function botCraterPoint(point,hazards){
 return !hazards?.some(o=>botSq(point,o)<85**2)
}
function botTrail(q,goal,trap,hazards){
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
   if(!hazards?.length)path.push(center(start));return path.reverse()
  }
  for(let i=0;i<botEdges.length;i++){
   const edge=botEdges[i],xx=x+edge[0],yy=y+edge[1],k=yy*W+xx
   if(k===closed||trailVisited[k]===run||!valid(xx,yy))continue
   if(hazards?.length&&!botCraterLine(at===start?q:center(at),center(k),hazards))continue
   trailVisited[k]=run
   trailParent[k]=at
   trailQueue[count++]=k
  }
 }
 return []
}
function botWalk(q,b,goal,dt,keepAim=false){
 if(!goal||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil)return false
 const dest=cell(goal),here=cell(q),trap=b.brush&&time<b.brush.until&&!b.brush.probe?b.brush:b.trap,blocked=trap?cell(trap):-1
 if(b.dest!==dest||b.blocked!==blocked||b.zoneX!==left||b.zoneY!==topRow||time>=b.routeAt){
  b.dest=dest;b.blocked=blocked;b.zoneX=left;b.zoneY=topRow;b.routeAt=time+.7+simulationRandom()*.28
  b.path=clearPath(q,goal)&&!botTrapOnLine(q,goal,trap)&&botCraterLine(q,goal,b.lava)?null:botTrail(q,goal,trap,b.lava)
 }
 let next=goal
 if(b.path){
  while(b.path.length&&botSq(q,b.path[0])<49)b.path.shift()
  while(b.path.length>1&&!wild.kingFits(q,b.path[0]))b.path.shift()
  if(b.path.length)next=b.path[0]
  else if(here!==dest&&(!clearPath(q,goal)||botTrapOnLine(q,goal,trap)||!botCraterLine(q,goal,b.lava))){if(b.rejected!==dest||time>=b.rejectUntil){b.rejected=dest;b.rejectUntil=time+2;b.surveyAt=0}return}
 }
 next=wild.kingWaypoint(q,next,b)||next
 if(!botCraterLine(q,next,b.lava)){
  b.routeAt=0
  if(b.rejected!==dest||time>=b.rejectUntil){b.rejected=dest;b.rejectUntil=time+2;b.surveyAt=0}
  return false
 }
 if(trap?.kind===3&&!trap.air&&botTrapOnLine(q,next,trap)){
  let bypass=b.bombBypass?.trap===trap?b.bombBypass.goal:null
  if(!bypass||dist(q,bypass)<10||!safe(bypass)||!clearPath(q,bypass)||botTrapOnLine(q,bypass,trap)){
   bypass=null
   const away=aim(trap,q),toward=aim(q,goal)
   let best=Infinity
   for(const a of [away+b.side*.95,away-b.side*.95,toward+b.side*Math.PI*.5,toward-b.side*Math.PI*.5,away]){
    const pos={x:q.x+Math.cos(a)*70,y:q.y+Math.sin(a)*70}
    if(!safe(pos)||!clearPath(q,pos)||botTrapOnLine(q,pos,trap)||!wild.kingFits(q,pos)||!botCraterLine(q,pos,b.lava))continue
    const score=dist(pos,goal)
    if(score<best){best=score;bypass=pos}
   }
   b.bombBypass={trap,goal:bypass}
  }
  if(!bypass)return false
  next=bypass;b.routeAt=0
 }
 const d=dist(q,next)
 if(d<2)return false
 let heading=aim(q,next)
 if(!keepAim&&b.mode==='scout'&&(b.farmGoal===goal||b.farmThrough===goal)&&!b.path&&Number.isFinite(b.walkHeading)&&time-b.walkAt<.24){
  const diff=Math.atan2(Math.sin(heading-b.walkHeading),Math.cos(heading-b.walkHeading))
  if(Math.abs(diff)>8.5*dt){
   const turn=b.walkHeading+clamp(diff,-8.5*dt,8.5*dt)
   const probe={x:q.x+Math.cos(turn)*24,y:q.y+Math.sin(turn)*24}
   if(botLane(q,probe,b))heading=turn
  }
 }
 const x=q.x,y=q.y,travel=Math.min(d,moveSpeed(q,q.profile.heroClass.speed,heading,dt)*dt)
 if(!keepAim)q.a=heading
 shift(q,heading,travel,true)
 if(Math.hypot(q.x-x,q.y-y)>.001){
  q.lastMoveHeading=heading;b.walkHeading=heading;b.walkAt=time
  return true
 }
 return false
}
const botStyles=new WeakMap()
function botStyle(q){
 const pf=q.profile
 let style=botStyles.get(pf)
 if(!style){
  style={nerve:simulationRandom()-.5,greed:simulationRandom(),tempo:simulationRandom(),space:simulationRandom()}
  botStyles.set(pf,style)
 }
 return style
}
const botSynergies=[
 ['combo','basic_focus','stamina_break','plunder','shield_break','lance_point','wind_song','druid_bleed_1'],
 ['dodge','battle_momentum','ambush','swift','druid_wolf_ambush','wind_ngu','druid_wolf_hunt'],
 ['resupply','small_magnet','forager','plunder'],
 ['guard','ranged_mail','duel_mail','quick_recovery','vigor','resolve','cyclone_armor','druid_bear_hide','druid_bear_stun'],
 ['bloodlust','keen','phantom_reset','slasher_reaper_edge','slasher_blood_frenzy'],
 ['haste','spellcraft','jungle_quake_zone','jungle_quake_wide','druid_poison_seed','druid_poison_deep','wind_du','wind_nghich'],
 ['gale_arrow','penetrator_shock_arrow','penetrator_storm_volley','haste']
]
function botChooseCore(q,options){
 const pf=q.profile,style=botStyle(q),b=botBrains.get(q)
 const ranged=!!basicKit(q)[0].projectileRange
 const need=1-q.hp/maxHp(q)+Math.min(.55,.14*pf.deaths)
 const pace=1-q.stamina/maxStamina(q)
 let best=-Infinity,choice
 for(const s of options){
  const id=s.id
  let score=simulationRandom()*.9+(s.heroClass ? .42:0)
  for(const group of botSynergies)if(group.includes(id))for(const owned of pf.skills)if(group.includes(owned))score+=.48
  if(['guard','ranged_mail','duel_mail','quick_recovery','resolve','vigor','druid_bear_form'].includes(id))score+=need*.8-style.nerve*.55+(b?.pressure ? .35:0)
  if(['swift','dodge','battle_momentum','ambush'].includes(id))score+=.5*pace+.4*style.space
  if(['bloodlust','keen','basic_focus','druid_wolf_form'].includes(id))score+=style.nerve+.32+Math.min(.35,pf.kills*.05)
  if(['combo','haste','spellcraft','druid_poison_1'].includes(id))score+=.45*style.tempo
  if(['resupply','forager','small_magnet'].includes(id))score+=style.greed*.7-(pf.level===15&&id!=='resupply' ? .48:0)
  if(id==='resupply'&&q.held)score+=.38
  if(id==='haste'&&pf.heroClass.skills.some(m=>m.passiveSlot))score-=.25
  if(ranged&&(id==='swift'||id==='combo'))score+=.22
  if(b?.foe&&visible(b.foe,q)&&((id==='ranged_mail'&&basicKit(b.foe)[0].projectileRange)||(id==='duel_mail'&&!basicKit(b.foe)[0].projectileRange)))score+=.22
  if(b?.rolls&&id==='stamina_break')score+=.6
  if(score>best){best=score;choice=s}
 }
 return choice
}
function botStrikeEstimate(q,m,observable=false){
 const kit=basicKit(q)
 const base=m.basicDamageMult?(kit[0].damage||16)*m.basicDamageMult:m.damage??16
 const scale=!m.cooldown||m.scaleBasic||m.basicDamageMult||m.pokerScaleBasic?1+(q.profile.heroClass.dmgPerLevel||0)*(q.profile.level-1):1
 return base*scale*(!observable?offensiveSpecialization(q,m):1)*(q.large>time?1.15:1)*(!observable&&q.ambushUntil>time?1.25:1)
}
function botBasic(q){
 const kit=basicKit(q)
 return kit[time>q.until?0:q.combo]||kit[0]
}
function botReach(q,m){
 return m.projectileRange||m.range*1.78*bodyScale(q)
}
function botGuarded(q,v){
 return v.shield>time&&Math.cos(aim(v,q)-v.guardAngle)>=.5
}
function botHealthMargin(q){
 const hp=maxHp(q)
 const dot=q.venom||q.bleed?pendingDotHealth(q):null
 return Math.max(0,q.hp-(dot?dot.venom+dot.bleed:0)*.7)/hp
}
function botReadFight(q,b,v,d){
 const move=botBasic(q),other=v.activeMove||v.basicMove||botBasic(v)
 const reach=botReach(q,move),enemyReach=botReach(v,other)||110
 const hit=botStrikeEstimate(q,move),danger=botStrikeEstimate(v,other)*(has(q,'guard') ? .85:1)*armorSpecializationMult(q,!!other.projectileRange)
 const hp=b.margin,vhp=v.hp/maxHp(v),theirHits=v.hp/Math.max(1,hit)
 const exposed=b.closeFoes.length-(b.closeFoes.includes(v)?1:0)
 const crowded=(b.flankRisk||0)+exposed*.16+(b.threat!==v&&b.nearest<135 ? .32:0)
 const ready=!(v.inv>0)&&!botGuarded(q,v)
 const controlled=v.stunUntil>time||v.act===7||v.paralyzeUntil>time
 const first=controlled||d>enemyReach&&d<=reach||v.act===1&&(q.next<=time)&&(move.impact||.24)<=(other.impact||.24)
 const kill=ready&&theirHits<=1&&d<=reach*.96
 const dangerNow=d<enemyReach+55&&!controlled
 const fragile=dangerNow&&hp*maxHp(q)<=danger
 let options=0
 for(let i=0;i<q.profile.heroClass.skills.length;i++){
  const m=q.profile.heroClass.skills[i]
  if(m.passiveSlot||!skillAvailable(q,i))continue
  if(m.healPct||m.missingHealPct)options+=Math.min(.13,1-hp)
  else if(d<=(m.projectileRange||m.dashRange||m.range*1.78))options+=.055
 }
 const levelGap=v.profile.level-q.profile.level
 let mismatch=0,confidence=0
 if(levelGap>=3&&vhp>.50&&!kill){
  const ownHealth=Math.max(.10,Math.round(hp*10)/10)
  const seenHealth=Math.max(.10,Math.round(vhp*10)/10)
  const seenDanger=botStrikeEstimate(v,other,true)*(has(q,'guard')?.85:1)*armorSpecializationMult(q,!!other.projectileRange)
  const ownHits=Math.max(1,Math.round(ownHealth*maxHp(q)/Math.max(5,Math.round(seenDanger/5)*5)))
  const guessedHits=Math.max(1,Math.round(seenHealth*baseLevelHp(v.profile)/Math.max(5,Math.round(hit/5)*5)))
  const bravery=clamp(b.style.nerve+.5,0,1)
  mismatch=Math.min(.26,Math.max(0,guessedHits/ownHits-1.18)*.19)*Math.min(1,(levelGap-2)/3)*(1.2-.55*bravery)
  if(ownHealth>=.70&&q.stamina>=1.5&&!fragile&&crowded<.45)confidence=.20*clamp((bravery-.55)/.45,0,1)
 }
 const exposure=clamp((danger*2.4-q.hp)/Math.max(1,danger*2.4),0,1)
 b.escapePressure=clamp((.55-hp)*2.1+crowded+exposure*.45+(dangerNow?.18:0)+(b.pressure?.12:0),0,1)
 const strength=(b.stakes||0)+options+hp-vhp-.05*levelGap+.05*(q.stamina-v.stamina)-mismatch+confidence
 const edge=strength+(first ? .1:0)+(controlled ? .18:0)+(kill ? .43:0)-crowded-(fragile ? .36:0)
  +(b.style.nerve*.17)+(b.pressure?-.06:0)+(b.mode==='fight'&&b.foe===v&&time<b.commitUntil ? .09:0)
 const chase=ready&&edge>-.06&&(!fragile||kill&&first)&&crowded<.45&&
  (kill||theirHits<=1.9+b.style.nerve*.5||vhp<.23+.14*Math.max(0,edge))
 const risk=(fragile ? .43:0)+Math.max(0,.52-hp)*.85+(b.aid ? .06:0)+(b.mode==='retreat'&&time<b.commitUntil ? .14:0)
 const leave=!chase&&!(kill&&first&&crowded<.32)&&(edge<risk-.21||fragile||hp<.18&&dangerNow)
 b.finish=kill
 b.edge=edge
 b.chase=chase
 if(leave&&b.mode!=='retreat')b.escapeAt=time+botReaction(b)
 b.flee=leave
 b.reserve=clamp(.8+crowded+.5*(1-hp)-b.style.nerve*.45+(b.pressure ? .22:0),.55,2)
}
function botReaction(b){
 return .205+.065*(1-b.style.tempo)+simulationRandom()*.085
}
function botReadMotion(q,b,t,next){
 const old=t.point
 t.point=next
 if(!old)return
 const span=next.observed-old.observed
 if(!(span>0&&span<.32))return
 const dx=next.x-old.x,dy=next.y-old.y,speed=Math.hypot(dx,dy)/span
 if(speed>360||speed<15){t.vx=t.vy=0;return}
 t.vx=.38*(t.vx||0)+.62*dx/span
 t.vy=.38*(t.vy||0)+.62*dy/span
 const horizon=.16+.14*b.style.tempo
 const lead={x:next.x+t.vx*horizon,y:next.y+t.vy*horizon}
 if(safe(lead)&&clearPath(q,lead))next.lead=lead
}
function botTrack(q,b,v,key='track'){
 if(!v){
  b[key]=null
  return null
 }
 let t=b[key]
 if(!t||t.v!==v||time-t.at>.45){
  t=b[key]={v,at:time,next:time,a:q.a,samples:[],point:null}
 }
 const dt=Math.min(.08,time-t.at)
 t.at=time
 if(time>=t.next){
  t.next=time+.09+simulationRandom()*.05
  t.samples.push({observed:time,x:v.x,y:v.y,at:time+botReaction(b)+(b.distraction||0),error:(simulationRandom()-.5)*(.23+(b.distraction||0))})
 }
 while(t.samples.length&&t.samples[0].at<=time)botReadMotion(q,b,t,t.samples.shift())
 if(!t.point)return null
 const read=b.reads?.get(v)
 const trend=read&&time-read.at>=.32&&time-read.at<7&&read.count>=2?read.side*.09*b.style.space:0
 const goal=aim(q,t.point.lead||t.point)+t.point.error+trend
 const diff=Math.atan2(Math.sin(goal-t.a),Math.cos(goal-t.a))
 const turn=dt*(5.6+b.style.tempo*2.1)
 t.a+=clamp(diff,-turn,turn)
 t.ready=Math.abs(diff)<.24
 const d=dist(q,t.point)
 t.x=q.x+Math.cos(t.a)*d
 t.y=q.y+Math.sin(t.a)*d
 return t
}
function botNotice(b,token){
 if(!token)return false
 if(!b.cues.has(token))b.cues.set(token,time+botReaction(b))
 return time>=b.cues.get(token)
}
function botWarn(q,b,v){
 if(!v?.hp||!v.contacts||!visible(v,q)||!clearPath(q,v)||![2,3,4,8].includes(v.act)||v.hit){
  b.windup=null
  return
 }
 const m=v.activeMove||v.basicMove||botBasic(v)
 if(m.projectileRange){b.windup=null;return}
 const reach=v.act===8?spinMove.range*spinScale(v)*bodyScale(v):botReach(v,m)||110
 const left=v.act===8?Math.min(.48,v.dur-v.t):Math.min(.72,(Number.isFinite(m.impact)?m.impact:v.dur*.55)-v.t)
 if(left<=0||dist(q,v)>Math.min(390,reach+110))return
 const token=v.contacts
 if(b.windup?.token===token)return
 const arc=v.act===8?Math.PI:Math.max(.36,m.arc||.8)
 if(Math.cos(aim(v,q)-v.a)<Math.cos(Math.min(Math.PI,arc+.42)))return
 botNotice(b,token)
 b.windup={v,token,m,x:v.x,y:v.y,a:v.a,arc,reach,at:b.cues.get(token),until:time+left+.06,impactAt:time+left,mobile:!!(m.mobileCast||m.mobileStomp||m.ninja||m.lungeSpeed||v.act===8)}
}
function botWarningRisk(q,h,from,spot){
 const dx=spot.x-from.x,dy=spot.y-from.y,d=Math.hypot(dx,dy)
 const padding=h.mobile?33:19
 return d<h.reach+padding&&Math.cos(aim(from,spot)-h.a)>=Math.cos(Math.min(Math.PI,h.arc+.22))
}
function botCanAnswer(q,b,v,track,h){
 if(!track?.ready||time<q.next||v.inv>0||botGuarded(q,v)||!clearPath(q,track))return false
 const d=dist(q,v),left=Math.max(0,h.impactAt-time),kit=[botBasic(q),...q.profile.heroClass.skills]
 let fastest=Infinity,damage=0
 for(let i=0;i<kit.length;i++){
  const m=kit[i]
  if(i&&(!skillAvailable(q,i-1)||m.passiveSlot||m.healPct||m.missingHealPct||m.buffShots||m.staminaGain))continue
  if(d>botReach(q,m)*.94||!Number.isFinite(botReach(q,m)))continue
  const hitTime=(Number.isFinite(m.impact)?m.impact:.35)+(m.projectileRange?d/(950*(m.speedMult||1)):0)
  if(hitTime<fastest){fastest=hitTime;damage=botStrikeEstimate(q,m)}
 }
 if(fastest<=left+.035)return true
 const danger=botStrikeEstimate(v,h.m)
 return fastest<left+.24&&b.margin>.72&&b.style.nerve>.15&&(damage>=v.hp||damage>danger*1.12&&b.edge>.2)
}
function botAvoidWarning(q,b,v,track,dt){
 const h=b.windup
 if(!h||h.v!==v||h.token!==v.contacts||time<h.at||time>h.until||!v.hp||!visible(v,q)||!clearPath(q,v)||v.hit||time<q.rootUntil)return false
 if(botCanAnswer(q,b,v,track,h))return false
 const from=track?.point||h
 const toward=aim(q,from),probe={x:q.x+Math.cos(toward)*32,y:q.y+Math.sin(toward)*32}
 if(!botWarningRisk(q,h,from,q)&&!botWarningRisk(q,h,from,probe))return false
 if(b.warningToken!==h.token){
  b.warningToken=h.token;b.warningGoal=null
  b.warningSkip=simulationRandom()<.10+.10*(b.style.nerve+.5)
 }
 if(b.warningSkip)return false
 if(!b.warningGoal||dist(q,b.warningGoal)<8||time>=(b.warningAt||0)||!botLane(q,b.warningGoal,b)){
  b.warningAt=time+.18
  let best=-Infinity,goal=null
  for(const off of [Math.PI,Math.PI-b.side*.6,Math.PI+b.side*.6,b.side*Math.PI*.5,-b.side*Math.PI*.5]){
   const a=toward+off,spot={x:q.x+Math.cos(a)*64,y:q.y+Math.sin(a)*64}
   if(!botLane(q,spot,b))continue
   if(dist(spot,from)<dist(q,from)+8)continue
   const score=(botWarningRisk(q,h,from,spot)?-85:0)+dist(spot,from)-(Math.abs(Math.PI-Math.abs(off))*5)
   if(score>best){best=score;goal=spot}
  }
  b.warningGoal=goal
 }
 if(b.warningGoal){botWalk(q,b,b.warningGoal,dt);return true}
 q.a=track?.a??q.a
 return true
}
function botPosition(q,b,v,track,move,range,dt){
 if(!track?.point)return false
 const point=track.point.lead||track.point,d=dist(q,point),a=aim(q,point),enemy=botBasic(v),enemyRange=botReach(v,enemy)||110
 const ranged=!!move.projectileRange,foeRanged=!!enemy.projectileRange
 if(b.chase&&!ranged&&d>range&&botLane(q,point,b)){
  botWalk(q,b,point,dt)
  return true
 }
 if(ranged&&!foeRanged){
  const actual=dist(q,v)
  if(actual>range*(botMarksman(q)?.91:.76)){botWalk(q,b,v,dt);return true}
  const side=track.a+b.side*Math.PI*.5,pos={x:q.x+Math.cos(side)*26,y:q.y+Math.sin(side)*26}
  if(botLane(q,pos,b)){shift(q,side,moveSpeed(q,q.profile.heroClass.speed,side,dt)*dt,true);q.a=track.a;return true}
  b.side=-b.side
  return false
 }
 if(!ranged&&foeRanged){
  const actual=dist(q,v)
  if(actual>range*.8){botWalk(q,b,v,dt);return true}
  const side=track.a+b.side*Math.PI*.5,pos={x:q.x+Math.cos(side)*26,y:q.y+Math.sin(side)*26}
  if(botLane(q,pos,b)){shift(q,side,moveSpeed(q,q.profile.heroClass.speed,side,dt)*dt,true);q.a=track.a;return true}
  b.side=-b.side
  return false
 }
 const spacing=ranged?(foeRanged?range*(range>enemyRange+10?.85:.72):range*.80):range*.77
 let enemyThreat=enemyRange,ownThreat=range
 if(!ranged&&!foeRanged){
  for(const m of v.profile.heroClass.skills)if(!m.passiveSlot&&!m.healPct&&!m.missingHealPct&&!m.buffShots&&!m.staminaGain){
   const reach=botReach(v,m)
   if(Number.isFinite(reach))enemyThreat=Math.max(enemyThreat,Math.min(265,reach))
  }
  for(let i=0;i<q.profile.heroClass.skills.length;i++){
   const m=q.profile.heroClass.skills[i]
   if(m.passiveSlot||!skillAvailable(q,i)||m.healPct||m.missingHealPct||m.buffShots||m.staminaGain)continue
   const reach=botReach(q,m)
   if(Number.isFinite(reach))ownThreat=Math.max(ownThreat,Math.min(265,reach))
  }
 }
 const probeAngle=!ranged&&!foeRanged&&v.act!==6&&v.act!==7&&!b.chase&&!b.finish&&enemyThreat>ownThreat+10&&d>ownThreat+12&&d<enemyThreat+100?1.08+.25*b.style.space:0
 const recover=time+.10<q.next
 const pinned=v.act===6||v.act===7||v.stunUntil>time
 let style='side'
 if(ranged){
  if(d>spacing+16)style='advance'
  else if(!b.finish&&d<spacing-20)style='back'
 }else if(recover&&!pinned&&!b.finish&&d<enemyRange+26&&d<range+25)style='offset'
 else if(d>spacing+8)style='advance'
 if(b.posTarget!==v||b.posStyle!==style||b.posProbe!==!!probeAngle||time>=(b.posAt||0)||!b.posGoal||dist(q,b.posGoal)<10||!botLane(q,b.posGoal,b)){
  b.posAt=time+.19+.16*b.style.space;b.posTarget=v;b.posStyle=style;b.posProbe=!!probeAngle;b.posGoal=null
  let angles
  if(style==='advance'){
   const flank=probeAngle||(!ranged&&.27*(0.75+b.style.space*.6))
   angles=[a+b.side*flank,a-b.side*flank,a]
  }else if(style==='back')angles=[a+Math.PI-b.side*.48,a+Math.PI+b.side*.48,a+Math.PI]
  else if(style==='offset')angles=[a+Math.PI-b.side*1.03,a+Math.PI+b.side*1.03,a+b.side*Math.PI*.5]
  else angles=[a+b.side*Math.PI*.5,a-b.side*Math.PI*.5]
  for(const heading of angles){
   const step=style==='advance'?Math.min(72,Math.max(18,d-spacing)):style==='back'?60:style==='offset'?38:33
   const spot={x:q.x+Math.cos(heading)*step,y:q.y+Math.sin(heading)*step}
   if(!botLane(q,spot,b))continue
   b.posGoal=spot;break
  }
 }
 if(b.posGoal){
  botWalk(q,b,b.posGoal,dt)
  return true
 }
 if(style==='advance'){botWalk(q,b,v,dt);return true}
 b.side=-b.side
 return false
}
function botIncoming(q,b,v){
 b.incoming=null
 if(time<b.checkAt)return
 b.checkAt=time+.045
 botWarn(q,b,v)
 if(v&&v.contacts&&!v.hit&&[2,3,4,8].includes(v.act)&&!b.tried.has(v.contacts)&&
  botSq(q,v)<175**2&&Math.cos(aim(v,q)-v.a)>.4&&botNotice(b,v.contacts)){
  b.tried.add(v.contacts)
  b.incoming={a:aim(q,v),chance:b.pressure ? .52:.33}
 }
 for(const arrow of arrows){
  if(arrow.owner===q||arrow.hits.has(q)||b.tried.has(arrow))continue
  const ray=arrow.move?arrow:{...arrow,move:{}}
  const dx=q.x-ray.x,dy=q.y-ray.y,along=dx*ray.dx+dy*ray.dy,limit=Math.min(390,ray.remaining)
  if(along<=0||along>390+29*bodyScale(q)||(q.inv>0&&arrow.speed&&q.inv*arrow.speed>=limit))continue
  const entry=arrowEntry(ray,q)
  if(entry>limit||!clearPath(ray,q)||arrowWallDistance(ray,entry,true)<entry)continue
  if(!botNotice(b,arrow))continue
  b.tried.add(arrow)
  b.incoming={a:arrow.angle+Math.PI,chance:.36}
  break
 }
}
function botItem(q,b,v){
 const id=q.held
 if(!id||id==='bomb'||id==='morph-charm'||time<b.itemAt)return false
 let t=b.track
 if(id==='shield'&&b.threat&&b.threat!==v&&b.threat.hp&&visible(b.threat,q)&&clearPath(q,b.threat)){
  v=b.threat;t=b.threatTrack
 }
 const d=v?dist(q,v):Infinity
 let a=t?.a??q.a
 if(id==='shield'){
  if(b.incoming)a=b.incoming.a+(simulationRandom()-.5)*.25
  else{
   const pressured=b.flee&&b.margin<.60&&(b.pressure||time-(b.damagedAt??-Infinity)<1.3)
   if(!t?.ready||b.finish&&v===b.foe||b.flee&&q.stamina>=1&&!pressured||b.edge>.42&&v===b.foe)return false
   const strike=botBasic(v)
   if(d>Math.min(115,botReach(v,strike)+24)||v.stunUntil>time||v.act===7||botGuarded(q,v))return false
  }
 }else{
  if(!v||!t?.ready||v.inv>0)return false
  if(id==='sword'){
   const kill=v.hp<=Math.round(maxHp(v)*.15)
   if(d>wild.swordRange(q)-10||botGuarded(q,v)||!kill&&d<botReach(q,botBasic(q))&&b.near<2&&!b.flee)return false
   if(!kill&&b.flee&&d<130)return false
   if(!clearPath(q,t))return false
  }else if(id==='banana-peel'){
   if(d>108*bodyScale(v)&&!(b.flee&&d<145&&Math.cos(aim(v,q)-v.a)>.5))return false
   if(v.act===7||v.stunUntil>time)return false
  }else if(id==='giant-mushroom'){
   if(q.large>time||b.finish&&b.near<2)return false
   if(d>108){
    const strike=botBasic(q),enemy=botBasic(v),reach=botReach(q,strike)
    if(!strike.projectileRange||enemy.projectileRange||b.flee||b.recover||b.margin<.72||b.closeFoes?.length>1||d<Math.max(150,botReach(v,enemy)+55)||d>reach*.91||time+.14<q.next||!clearPath(q,t)||v.activeMove?.dashRange||v.activeMove?.lance==='e')return false
    if(time<(b.giantTryAt||0))return false
    b.giantTryAt=time+1.1
    if(simulationRandom()>.38+.22*(b.style.nerve+.5))return false
   }
  }else return false
 }
 const oldNext=q.heldNext
 wild.use(q,a)
 if(q.held===id&&q.heldNext===oldNext)return false
 if(id==='shield'&&b.flee){b.shieldRetreat=true;b.shieldMin=time+.85}
 b.itemAt=time+botReaction(b)
 return true
}
function botOwnBombEscape(q,b,rival,dt){
 const m=b.hazard
 if(!m?.air||m.kind!==3||m.owner!==q||!items.includes(m)||dist(q,m)>132)return false
 const move=botBasic(q)
 const redirectWindow=!move.projectileRange&&b.margin>.58&&rival&&dist(q,rival)<165&&dist(q,m)<botReach(q,move)+35&&time+.28>=q.next&&clearPath(q,rival)
 if(redirectWindow)return false
 if(b.bombToken!==m){b.bombToken=m;b.bombAt=time+botReaction(b);b.bombWary=simulationRandom()<.72+.18*(.5-b.style.nerve)}
 if(time<b.bombAt||!b.bombWary)return false
 const remaining=Math.max(0,m.flight-m.age)
 const danger={x:m.x+Math.cos(m.angle)*m.speed*remaining,y:m.y+Math.sin(m.angle)*m.speed*remaining}
 if(dist(q,danger)>(m.boost?135:95))return false
 const goal=botRetreat(q,danger,b)
 if(!goal||!botLane(q,goal,b)||dist(goal,danger)<dist(q,danger)+22)return false
 if(b.margin<.48&&remaining<.40&&time>=q.next&&botDodge(q,b,aim(q,goal),true))return true
 return botWalk(q,b,goal,dt)
}
function botLane(q,to,b){
 return safe(to)&&clearPath(q,to)&&!botTrapOnLine(q,to,b.trap)&&!quakeSlowAt(q,to)&&botCraterLine(q,to,b.lava)&&(!wild.kingFits||wild.kingFits(q,to))
}
function botCover(q,b,from){
 const k=cell(q),x=k%W,y=Math.floor(k/W)
 let best=null,score=-Infinity
 for(let j=Math.max(topRow,y-2);j<=Math.min(H-topRow-1,y+2);j++)for(let i=Math.max(left,x-2);i<=Math.min(W-left-1,x+2);i++){
  if(tiles[j*W+i]!==6)continue
  const ring=[{x:i*T-26,y:j*T-26},{x:(i+1)*T+26,y:j*T-26},{x:(i+1)*T+26,y:(j+1)*T+26},{x:i*T-26,y:(j+1)*T+26}]
  for(let n=0;n<4;n++){
   const turn=ring[n]
   if(dist(q,turn)>160||!botLane(q,turn,b)||dist(turn,from)<dist(q,from)-30)continue
   for(const step of [0,1,3]){
    const hide=ring[(n+step)%4]
    if(clearPath(from,hide)||step&&!botLane(turn,hide,b))continue
    const gain=dist(hide,from)-dist(q,from)
    const value=gain*.45-dist(q,turn)-(step?70:0)+(b.aid ? .35*(dist(q,b.aid)-dist(hide,b.aid)):0)
    if(value>score){score=value;best={turn,hide,until:time+2.3}}
   }
  }
 }
 return best
}
function botCoverStep(q,b){
 const route=b.cover
 if(!route)return null
 if(dist(q,route.turn)<11||route.turn!==route.hide&&botLane(q,route.hide,b))route.turn=route.hide
 if(time>=route.until||dist(q,route.hide)<10||!botLane(q,route.turn,b)){
  b.cover=null
  return null
 }
 return route.turn
}
function botLostSight(q,b){
 const mark=b.lastSeen
 if(!mark||time-mark.time>.7||!b.foe||!b.foe.hp||mark.v!==b.foe||!clearPath(q,mark))return
 const k=cell(mark)
 let bush=null,score=Infinity
 for(const off of [-1,1,W,-W,W-1,W+1,1-W,-1-W]){
  if(tiles[k+off]!==5)continue
  const c=center(k+off)
  if(cell(q)===k+off||Math.abs(c.x-mark.x)>58||Math.abs(c.y-mark.y)>58||!safe(c)||!clearPath(q,c))continue
  const weight=dist(mark,c)-.6*((c.x-mark.x)*mark.vx+(c.y-mark.y)*mark.vy)
  if(weight<score){score=weight;bush=c}
 }
 if(!bush)return
 const at=time+botReaction(b)
 b.brush={...bush,at,until:at+1.05+b.style.space,probe:!b.flee&&!b.recover&&b.margin>.5&&b.edge>-.05&&q.stamina>=1,turn:b.track?.a??q.a}
}
function botCheckBrush(q,b,dt){
 const bush=b.brush
 if(!bush||time>=bush.until||tiles[cell(bush)]!==5||!safe(bush)){b.brush=null;return false}
 const d=dist(q,bush)
 if(bush.probe&&(b.recover||b.margin<.4))bush.probe=false
 if(time<bush.at){
  if(!bush.probe&&b.escape&&dist(b.escape,bush)>d)botWalk(q,b,b.escape,dt)
  return true
 }
 if(bush.probe&&clearPath(q,bush)){
  const a=aim(q,bush),diff=Math.atan2(Math.sin(a-bush.turn),Math.cos(a-bush.turn))
  bush.turn+=clamp(diff,-6*dt,6*dt)
  const reach=botReach(q,botBasic(q))
  if(d<reach+22&&time>=q.next&&Math.abs(diff)<.32){
   attack(q,bush.turn+(simulationRandom()-.5)*.32);q.next=time+q.dur+.16
   bush.probe=false
   return true
  }
  if(d>reach+22&&d<reach+115&&d>75){botWalk(q,b,bush,dt);return true}
  if(d<=reach+22){q.a=bush.turn;return true}
 }
 if(d<180){
  if(!bush.exit||!botLane(q,bush.exit,b))bush.exit=botRetreat(q,bush,b)
  if(bush.exit){botWalk(q,b,bush.exit,dt);return true}
 }
 return false
}
function botLure(q,b,v,actors,dt){
 if(!v||!b.track?.ready||b.finish||b.near||b.closeFoes.length>1||q.disguise||b.margin<.36||q.stamina<1||q.large>time||time<b.lureCooldown)return false
 if(time>=(b.lureLook||0)){
  b.lureLook=time+.28;b.lure=null
  for(const o of actors){
   if(o.id!=='wild-boar'||o.remove||!o.hp||o.ready>time||!['idle','walk'].includes(o.state)||botSq(q,o)>350**2)continue
   const d=dist(o,b.track)
   if(d<315||d>505||!clearPath(o,b.track))continue
   const a=aim(o,b.track),pos={x:o.x+Math.cos(a)*224,y:o.y+Math.sin(a)*224}
   if(dist(q,pos)>135||tiles[cell(pos)]===5||!botLane(q,pos,b))continue
   const room=[1,-1].some(sign=>botLane(pos,{x:pos.x+sign*110*Math.sin(a),y:pos.y-sign*110*Math.cos(a)},b))
   if(room){b.lure={o,pos,target:v};break}
  }
 }
 if(!b.lure||b.lure.target!==v||!['idle','walk'].includes(b.lure.o.state)||!actors.includes(b.lure.o))return false
 if(!b.lureUntil)b.lureUntil=time+1.15
 if(time>b.lureUntil){b.lure=null;b.lureUntil=0;b.lureCooldown=time+3;return false}
 botWalk(q,b,b.lure.pos,dt)
 return true
}
function botSidestep(q,b,o,dt){
 if(b.boar!==o){
  b.plannedBait=b.lure?.o===o;b.boar=o;b.boarAt=time+botReaction(b)
  b.lure=null;b.lureUntil=0;b.lureCooldown=time+4
 }
 if(time<b.boarAt)return b.plannedBait
 const side=Math.cos(o.a)*(q.y-o.y)-Math.sin(o.a)*(q.x-o.x)
 const first=Math.abs(side)>10?Math.sign(side):b.side
 for(const sign of [first,-first]){
  const a=o.a+sign*Math.PI*.5
  const dest={x:q.x+100*Math.cos(a),y:q.y+100*Math.sin(a)}
  if(!botLane(q,dest,b))continue
  b.boarExit=dest;b.boarExitUntil=time+.6
  if(Math.abs(side)<46&&q.stamina>=1&&botDodge(q,b,a,true))return true
  botWalk(q,b,dest,dt)
  return true
 }
 if(q.held==='shield'){wild.use(q,aim(q,o));return true}
 return false
}
function botCraterBossValue(q,b,o){
 if(!o?.hp||o.remove||!['rex','turtle'].includes(o.id)||b.recover||b.closeFoes?.length||q.profile.level>=15&&q.profile.reserveXp>=150||
  time<(b.bossAvoidUntil||0)&&b.bossAvoid===o||dist(q,o)>445||!safe(o)||!clearPath(q,o))return 0
 const hp=q.hp/maxHp(q),range=botBasic(q).projectileRange||0
 if(o.id==='turtle'){
  if(hp<.64||q.stamina<1||o.state==='spin'&&(!range||dist(q,o)<140))return 0
  return (o.hp<=4?5.8:o.hp<=9?4.9:3.6)*(range?1.18:1)
 }
 if(hp<.78||q.stamina<2||!['idle','walk','cool'].includes(o.state))return 0
 return (o.hp<=3?4.8:2.6)*(range?1.15:1)
}
function botScout(q,b){
 const hp=q.hp/maxHp(q)
 let goal=null,best=0,aid=null,aidScore=0,chosenMushroom=null
 const walking=Number.isFinite(b.walkHeading)&&time-b.walkAt<.35
 const consider=(m,value,actor=false,mushroom=false)=>{
  const d2=botSq(q,m)
  if(!botCraterPoint(m,b.lava))return
  if(m.id==='mushroom-king'){
   const hits=(m.hp-1)%3+1
   if(b.recover||b.closeFoes?.length>1||time<b.gatherUntil)return
   value=(m.hp<=3?7:4.5)/Math.sqrt(hits)*(1+.4*b.style.greed)
  }
  const heal=m.kind===0||m.food||m.landed&&!m.taken||m.id==='fruit-tree'
  if(b.recover&&heal&&d2<=640**2&&!(b.rejected===cell(m)&&time<b.rejectUntil)&&safe(m)&&(actor||!wild.lootBlocker(m,q))){
   const score=(m.kind===0?2:actor ? .42:1)/(90+Math.sqrt(d2))*(clearPath(q,m)?1:.55)
   if(score>aidScore){aid=m;aidScore=score}
  }
  if(d2>(m.id==='mushroom-king'?560:445)**2||value<=0||(b.rejected===cell(m)&&time<b.rejectUntil)||!safe(m))return
  if(m.id==='shield'||m.id==='banana-peel')value*=1.5-hp*.65
  if(m.id==='sword'||m.id==='giant-mushroom')value*=1.25+b.style.nerve*.5
  if(m.id==='magnet'&&q.magnet>time+2)value*=.25
  let score=value*(m.kind===0?1:1+.4*b.style.greed)/(55+Math.sqrt(d2))
  if(mushroom){
   if(walking)score*=1+.20*Math.cos(aim(q,m)-b.walkHeading)
   if(m===b.farmGoal&&time<b.farmCommit)score*=1.32
  }
  if(score>best&&(actor||!wild.lootBlocker(m,q))){best=score;goal=m;chosenMushroom=mushroom?m:null}
 }
 for(const m of loot)if(Math.abs(m.x-q.x)<=445&&Math.abs(m.y-q.y)<=445&&canCollectMushroom(q.profile,m))consider(m,1+Math.min(2,(m.v-1)*.1),false,true)
 for(const m of items)if(!m.air){
  if(m.kind===0&&hp<.88)consider(m,1.3+(1-hp)*5)
  if(m.kind===1&&!(q.speedUntil>time+1))consider(m,.95)
  if(m.kind===3&&q.profile.heroClass===pirateHero&&!q.held&&!b.recover)consider(m,1.6)
 }
 wild.botGoal(q,consider)
 if(crater.on)for(const o of wild.targets()){const value=botCraterBossValue(q,b,o);if(value>0)consider(o,value,true)}
 b.aid=aid
 if(aid){goal=aid;chosenMushroom=null}
 b.foraging=!!goal
 if(!goal&&b.patrol&&safe(b.patrol)&&botCraterPoint(b.patrol,b.lava)&&botSq(q,b.patrol)>38**2&&time<b.patrolUntil&&!(b.rejected===cell(b.patrol)&&time<b.rejectUntil))goal=b.patrol
 if(!goal){
  for(let i=0;i<12;i++){
   const angle=simulationRandom()*2*Math.PI,r=2+simulationRandom()*3
   const xx=clamp(Math.floor(q.x/T+Math.cos(angle)*r),left,W-left-1)
   const yy=clamp(Math.floor(q.y/T+Math.sin(angle)*r),topRow,H-topRow-1)
   if(!valid(xx,yy))continue
   const spot=center(yy*W+xx)
   if(botSq(q,spot)<T*T||b.rejected===cell(spot)&&time<b.rejectUntil||!botCraterPoint(spot,b.lava))continue
   goal=b.patrol=spot;b.patrolUntil=time+5;break
  }
 }
 if(chosenMushroom!==b.farmGoal){
  b.farmGoal=chosenMushroom
  b.farmCommit=time+.45+.3*b.style.greed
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
   if(botTrapOnLine(q,pos,b.trap)||!botCraterLine(q,pos,b.lava))continue
   if(b.aid)val+=.55*(dist(q,b.aid)-dist(pos,b.aid))
   for(const v of b.closeFoes)if(v!==rival&&v.hp&&visible(v,q))val-=Math.max(0,155-dist(pos,v))*.85
   if(b.hazard&&botSq(b.hazard,pos)<50**2)val-=70
   if(quakeSlowAt(q,pos))val-=65
   if(val>score){best=pos;score=val}
   break
  }
 }
 return best
}
function botSkirmish(q,b,close){
 const old=b.scene
 b.scene=null
 b.flankRisk=b.nextRisk||0;b.nextRisk=0
 if(close.length<2){b.flankRisk=0;return}
 const focus=b.style.space>.6?4:3
 const seen=close.length>focus?close.slice().sort((a,c)=>botSq(q,a)-botSq(q,c)).slice(0,focus):close
 let best=0
 for(const v of seen){
  if(v.act<2||v.act>4||v.hit||v.inv)continue
  const reach=Math.min(250,botReach(v,v.activeMove||v.basicMove||botBasic(v))+30)
  if(Math.cos(aim(v,q)-v.a)>.62&&dist(v,q)<reach){
   if(v!==b.foe)b.nextRisk+=.1
   continue
  }
  for(const u of seen){
   if(u===v||u.inv||dist(v,u)>reach||Math.cos(aim(v,u)-v.a)<.72||!clearPath(v,u))continue
   const target=u.hp/maxHp(u)<v.hp/maxHp(v)?u:v
   const value=1-target.hp/maxHp(target)
   if(value<.25||value<=best)continue
   best=value
   b.scene={target,at:time+botReaction(b),until:time+.94}
  }
 }
 if(!b.scene&&old&&time<old.until&&seen.includes(old.target))b.scene=old
}
function botFeint(q,b,v,track,d,move,dt){
 const f=b.feint
 if(b.flee||b.chase||b.finish||b.recover||b.near>1||b.closeFoes.length!==1||b.hazard||q.disguise||q.stamina<1||move.projectileRange||botBasic(v).projectileRange||q.combo===2&&time<q.until){
  b.feint=null
  return false
 }
 if(f){
  if(f.v!==v||time>=f.until||!botLane(q,f.goal,b)){b.feint=null;return false}
  if(!f.notice&&v.contacts!==f.token&&v.act>=2&&v.act<=4){f.notice=time+botReaction(b);f.until=Math.max(f.until,f.notice+.04)}
  if(f.notice&&time>=f.notice||dist(q,f.goal)<6){
   b.feint=null
   if(f.notice&&time>=f.notice){
    b.counter=v;b.counterUntil=time+.72
    b.engageOfferAt=0
   }
   return false
  }
  botWalk(q,b,f.goal,dt,true)
  q.a=track.a
  return true
 }
 if(time<(b.feintAt||0)||!track.ready||v.act!==1||b.margin<.48||b.edge<-.05||v.hp/maxHp(v)<.4||d<50||d>botReach(v,botBasic(v))+32)return false
 const habit=b.habits?.get(v)
 if(!habit||habit.n<2&&b.style.space<.46||time-habit.at>6||time-habit.at<.36)return false
 b.feintAt=time+4+3*b.style.tempo
 if(simulationRandom()>.23+.41*b.style.space+.12*b.style.nerve)return false
 const a=track.a+Math.PI+b.side*(.84+.42*b.style.space)
 const goal={x:q.x+Math.cos(a)*96,y:q.y+Math.sin(a)*96}
 if(!botLane(q,goal,b)||Math.min(goal.x-left*T,(W-left)*T-goal.x,goal.y-topRow*T,(H-topRow)*T-goal.y)<65)return false
 b.feint={v,goal,token:v.contacts,until:time+.50+.15*b.style.space}
 botWalk(q,b,goal,dt,true)
 return true
}
function botObserve(b,v,q){
 if(b.watched!==v){
  b.watched=v;b.history=[];b.lastSeenAction=null
 }
 b.history=b.history.filter(e=>time-e.at<4)
 if(v&&v.contacts!==b.lastSeenAction&&[2,3,4,5,8].includes(v.act)){
  b.lastSeenAction=v.contacts
  b.history.push({at:time,dodge:v.act===5})
  if(v.act!==5&&dist(q,v)<165&&Math.cos(aim(v,q)-v.a)>.5){
   const habits=b.habits??=new WeakMap(),prior=habits.get(v)
   habits.set(v,{at:time,n:prior&&time-prior.at<4?prior.n+1:1})
  }
  if(v.act===5){
   const reads=b.reads??=new WeakMap()
   const old=reads.get(v),side=Math.sin(v.a-aim(q,v))
   const fresh=old&&time-old.at<7
   reads.set(v,{at:time,count:fresh?old.count+1:1,side:fresh?.55*old.side+.45*side:side})
  }
  if(b.history.length>5)b.history.shift()
 }
 b.pressure=b.history.filter(e=>!e.dodge&&time-e.at<1.8).length>=3
 b.rolls=b.history.filter(e=>e.dodge).length>=2
}
function botLook(q,b){
 const reach=basicKit(q)[0].projectileRange||0
 const late=time>300&&matchMode==='ffa'&&units.length>2?clamp((time-300)/50,0,1):0
 const rank=late?rankPlace(q):0
 b.stakes=late*(rank===1?-.13:rank<=3?.055:.12)
 b.nearest=Infinity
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
  const missing=1-v.hp/maxHp(v),distanceCost=d/(reach||150)
  const vulnerable=botStrikeEstimate(q,botBasic(q))/Math.max(1,v.hp)
  const interest=v===b.foe?(time<b.commitUntil ? .88:.31):0
  const opening=v.act>=2&&v.act<=4&&v.hit&&Math.cos(aim(v,q)-v.a)<.1
  const contest=late&&rank>1&&leads(v)?late*.38:0
  const opportunity=b.scene?.target===v&&time>=b.scene.at&&time<b.scene.until&&b.margin>.5&&q.stamina>=1&&!v.inv
  const score=(opportunity?.35+.52*b.style.greed:0)+contest+(opening?(.16+.26*b.style.nerve):0)+missing*(1.55+b.style.nerve)+Math.min(1,vulnerable)*1.35+interest-distanceCost
   -.16*Math.max(0,v.profile.level-q.profile.level)-(v.inv>0 ? .65:0)-(botGuarded(q,v) ? .75:0)
  if(score>best){best=score;foe=v}
 }
 b.distraction=Math.min(2,Math.max(0,close.length-1))*(.065-.035*b.style.tempo)
 botSkirmish(q,b,close)
 b.nearest=closest;b.threat=threat;b.near=near;b.hazard=null;b.trap=null
 let hazardD=135**2,trapD=175**2
 const move=botBasic(q)
 for(const m of items){
  const badBomb=m.kind===3&&!m.air&&q.profile.heroClass!==pirateHero&&!(threat&&dist(q,threat)<150&&dist(m,threat)<150&&q.next<=time+.25&&!move.projectileRange&&b.margin>.58)
  if(m.kind!==2&&!m.air&&!badBomb)continue
  const ds=botSq(q,m);if((m.kind===2||badBomb)&&ds<trapD){trapD=ds;b.trap=m}if(ds<hazardD){hazardD=ds;b.hazard=m}
 }
 for(const seed of poisonSeeds){
  const ds=botSq(q,seed)
  if((ds>=trapD&&ds>=hazardD)||seed.owner===q||time>=seed.expiresAt||!poisonSeedValid(seed)||!splashPath(q,seed))continue
  if(ds<trapD){trapD=ds;b.trap=seed}
  if(ds<hazardD){hazardD=ds;b.hazard=seed}
 }
 if(foe&&threat!==foe&&closest<120&&botSq(q,foe)>165**2)foe=threat
 const willing=foe&&!b.recover&&b.margin>=.72&&close.length<=1&&closest<235&&foe.profile.level<=q.profile.level+1&&foe.hp/maxHp(foe)<=b.margin+.15&&(b.style.nerve>-.20||b.mode==='fight'&&b.foe===foe&&time<b.commitUntil)
 if(foe&&b.stakes<=.04&&!willing&&b.foraging&&b.goal&&closest>Math.max(145,reach*.8)&&dist(q,b.goal)<closest*(.25+b.style.greed*.32)&&foe.hp>2*botStrikeEstimate(q,botBasic(q)))foe=null
 const target=foe||threat
 b.flee=b.finish=b.chase=false
 b.edge=0
 if(target)botReadFight(q,b,target,dist(q,target))
 if(!foe)b.chase=false
 const threatened=threat&&closest<Math.max(235,botReach(threat,botBasic(threat))+48)
 if(b.recover&&b.aid&&!threatened&&!b.chase&&(!threat||dist(b.aid,threat)>210&&clearPath(q,b.aid))){
  foe=null;b.flee=false
 }
 const safeFarm=b.farmGoal&&b.goal===b.farmGoal&&!b.recover&&threat&&dist(b.farmGoal,threat)>closest+16&&botLane(q,b.farmGoal,b)
 if(b.flee&&!threatened&&safeFarm){foe=null;b.flee=false}
 const mode=b.flee?'retreat':b.chase?'chase':foe?'fight':'scout'
 if(mode!==b.mode||(b.flee?threat:foe)!==b.foe)b.commitUntil=time+.58+.48*b.style.tempo
 b.mode=mode
 b.foe=b.flee?threat:foe
 botObserve(b,b.foe,q)
 b.escape=threat&&(b.flee||reach&&closest<reach*.54)?botRetreat(q,threat,b):null
 if(b.flee&&b.aid&&!b.aid.r&&dist(b.aid,threat)>closest+16&&clearPath(q,b.aid)&&!botTrapOnLine(q,b.aid,b.trap)){
  const a=aim(q,b.aid)
  if(Math.cos(a-aim(threat,q))>.25)b.escape=b.aid
 }else if(b.flee&&safeFarm&&dist(q,b.farmGoal)<150&&Math.cos(aim(q,b.farmGoal)-aim(threat,q))>.55){
  b.escape=b.farmGoal
 }
 if(!b.flee&&b.foe)b.cover=null
 if(b.flee&&time>=(b.coverAt||0)&&!b.cover){
  b.coverAt=time+.58
  b.cover=botCover(q,b,threat)
 }
 b.lookAt=time+.18+simulationRandom()*.14
}
function botDodge(q,b,angle,escape=false,commit=false,volcanic=false){
 if(!escape&&!commit&&q.stamina-1<Math.min(1,b.reserve??1)&&b.near<2)return false
 const urgent=escape&&(b.flee||botMarksman(q))&&b.threat?.hp&&visible(b.threat,q)&&clearPath(q,b.threat)&&dist(q,b.threat)<165
 const urgency=urgent?clamp((botMarksman(q)?.94:b.escapePressure||0)+(165-dist(q,b.threat))*.0015,0,1):0
 const readyAt=volcanic?Math.min(b.dodgeAt,b.urgentDodgeAt??b.dodgeAt):b.dodgeAt+urgency*((b.urgentDodgeAt??b.dodgeAt)-b.dodgeAt)
 if(q.stamina<1||time<q.rootUntil||time<q.paralyzeUntil||time<q.stunUntil||time<readyAt)return false
 for(const offset of volcanic?[0]:[0,b.side*.65,-b.side*.65]){
  const a=angle+offset,pos={x:q.x+Math.cos(a)*82,y:q.y+Math.sin(a)*82}
  if(escape&&b.flee&&b.threat&&dist(pos,b.threat)<dist(q,b.threat)+24)continue
  if((escape||b.mode==='chase')&&b.closeFoes.some(v=>v!==b.foe&&botSq(v,pos)<95**2&&v.hp&&visible(v,q)))continue
  if(!safe(pos)||!clearPath(q,pos)||botTrapOnLine(q,pos,b.trap)||!botCraterLine(q,pos,b.lava)||b.hazard&&botSq(pos,b.hazard)<40**2)continue
  action(q,5,.27,a);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23)
  const roll=simulationRandom();b.dodgeAt=time+1.6+roll*.85;b.urgentDodgeAt=time+.58+.18*(1-b.style.tempo)+roll*.16;return true
 }
 return false
}
function botEngage(q,b,v,track,move,range,d){
 if(b.engageTarget!==v){b.engageTarget=v;b.engageFailures=0;b.engage=null;b.engageOfferAt=0;b.engageRestUntil=0;b.engageBurst=0;b.engageBurstUntil=0}
 if(b.engage&&time>=b.engage.after){
  const progress=b.engage.distance-d
  if(progress<22){
   b.engageFailures++
   b.side=-b.side
   if(b.engageFailures>=2){b.engageRestUntil=time+3.5;b.engageFailures=0}
  }else b.engageFailures=0
  b.engage=null
 }
 const finishRun=b.chase&&b.engageBurst===2&&time<b.engageBurstUntil&&b.margin>.72&&b.edge>.32&&v.hp/maxHp(v)<.25&&b.closeFoes.length<=1&&d<range+135&&!b.hazard&&
  !units.some(u=>u!==q&&u!==v&&u.hp&&botSq(q,u)<345**2&&visible(u,q)&&clearPath(q,u))
 if(b.flee||move.projectileRange||d<=range+35||d>360||b.closeFoes.length>1||q.stamina<(finishRun?1:2)||time<b.dodgeAt||time<(b.engageRestUntil||0)||botGuarded(q,v)||v.inv>0||q.next>time+.44)return false
 const rangeAfter=Math.max(0,d-77)
 const fleeing=track.point.lead&&dist(q,track.point.lead)>dist(q,track.point)+8
 const pursuit=b.chase&&b.margin>.54&&b.edge>.12&&q.stamina>=2&&
  (d<range+125||fleeing&&d<355&&b.engageBurst<2)
 let follow=finishRun||pursuit||rangeAfter<=range+25
 for(let i=0;!follow&&i<q.profile.heroClass.skills.length;i++){
  const m=q.profile.heroClass.skills[i]
  if(m.passiveSlot||m.healPct||m.missingHealPct||m.buffShots||!skillAvailable(q,i))continue
  const reach=m.projectileRange||m.dashRange||(m.act===8?90:(m.range||0)*1.78*bodyScale(q))
  if(reach>=rangeAfter&&reach<d+12)follow=true
 }
 if(!follow)return false
 if(!b.chase&&!(b.counter===v&&time<b.counterUntil&&b.edge>.05)){
  const ranged=!!botBasic(v).projectileRange
  const opening=v.act===1||v.act===7||v.stunUntil>time||v.act>=2&&v.act<=4&&v.hit
  if(b.margin<(ranged?.60:.68)||b.edge<(ranged?-.10:.06)||!ranged&&!opening||d>range+125||time<(b.engageOfferAt||0))return false
  b.engageOfferAt=time+.75+.5*b.style.space
  const chance=ranged?.23+.15*(b.style.nerve+.5)+.12*b.style.tempo:.18+.16*(b.style.nerve+.5)+.10*b.style.tempo
  if(simulationRandom()>chance)return false
 }
 const a=track.a+(b.engageFailures?b.side*.23:0)
 const dest={x:q.x+Math.cos(a)*82,y:q.y+Math.sin(a)*82}
 if(finishRun&&!botLane(q,{x:q.x+Math.cos(a)*137,y:q.y+Math.sin(a)*137},b))return false
 if(!botLane(q,dest,b)||dist(dest,track.point)>dist(q,track.point)-38)return false
 if(!botDodge(q,b,a,false,finishRun))return false
 if(time>=b.engageBurstUntil){b.engageBurst=0;b.engageBurstUntil=time+1.8}
 b.engageBurst++
 if(b.chase&&v.hp/maxHp(v)<.32&&b.margin>.62&&b.engageBurst<=2&&q.stamina>=1)b.dodgeAt=time+.53+.18*b.style.space
 if(b.engageBurst>=3){b.engageRestUntil=Math.max(b.engageRestUntil||0,time+2.3);b.engageBurstUntil=0}
 b.engage={distance:d,after:time+.28}
 return true
}
function botMobileCastWalk(q,dt){
 const b=botBrains.get(q),m=q.activeMove
 if(!b||!m?.mobileCast||!q.hp||q.act===1||q.act>=5||q.stompDashDur>0||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil)return false
 const visibleNow=v=>v?.hp&&botSq(q,v)<=390**2&&visible(v,q)&&clearPath(q,v)
 const foe=visibleNow(b.foe)?b.foe:null,threat=visibleNow(b.threat)?b.threat:null
 const track=botTrack(q,b,foe),danger=threat===foe?track:botTrack(q,b,threat,'threatTrack')
 const point=danger?.point||track?.point
 if(!point){
  b.mobileGoal=null
  return b.mode==='scout'&&b.goal&&safe(b.goal)?botWalk(q,b,b.goal,dt,true):false
 }
 if(b.mobileToken!==q.contacts||time>=(b.mobileAt||0)||!b.mobileGoal||dist(q,b.mobileGoal)<10||!botLane(q,b.mobileGoal,b)){
  b.mobileToken=q.contacts;b.mobileAt=time+.24
  const reach=botReach(q,botBasic(q)),d=dist(q,point),a=aim(q,point)
  const retreat=b.flee||d<reach*(m.wind?.87:.66)
  const angles=retreat?[a+Math.PI,a+Math.PI-b.side*.65,a+Math.PI+b.side*.65,a+b.side*Math.PI*.5]:d>reach*.93?[a,a+b.side*.6,a-b.side*.6]:[a+b.side*Math.PI*.5,a-b.side*Math.PI*.5,a+Math.PI]
  b.mobileGoal=null
  for(const angle of angles){
   const pos={x:q.x+Math.cos(angle)*75,y:q.y+Math.sin(angle)*75}
   if(botLane(q,pos,b)){b.mobileGoal=pos;break}
  }
 }
 return !!b.mobileGoal&&botWalk(q,b,b.mobileGoal,dt,true)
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
function botRidePath(q,a,d){
 const dx=Math.cos(a),dy=Math.sin(a)
 return lancerStraightPath(q,dx,dy,d,{x:q.x+dx*d,y:q.y+dy*d})
}
function botSteerLancer(q,dt){
 const m=q.activeMove,v=m.aiRideTarget
 if(!v?.hp||!visible(v,q)||dist(q,v)>390||!clearPath(q,v)){m.aiRideTarget=null;m.aiRideAim=null;return}
 if(time>=(m.aiRideLookAt||0)){
  m.aiRideLookAt=time+.18
  const track=botTrack(q,botBrains.get(q),v)
  if(!track){m.aiRideAim=null;return}
  const desired=track.a,turn=Math.atan2(Math.sin(desired-q.a),Math.cos(desired-q.a)),remaining=lancerRideDistance-lancerTravel(q.t)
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
function botCoreAttack(q,v){
 return time<=q.until&&q.combo===2&&(
  has(q,'stamina_break')&&v.stamina>0&&time>=(q.profile.staminaBreakReady||0)||
  has(q,'plunder')&&time>=(q.profile.plunderReady||0)||
  has(q,'shield_break')&&botGuarded(q,v)&&time>=(q.profile.shieldBreakReady||0)||
  has(q,'druid_wolf_hunt')||has(q,'lance_point')||has(q,'wind_song'))
}
function botBasicScore(q,b,v,d){
 const move=botBasic(q)
 if(d>=botReach(q,move)*(move.projectileRange ? .95:.97))return 0
 if(botGuarded(q,v))return botCoreAttack(q,v)&&has(q,'shield_break')?10:0
 if(botStrikeEstimate(q,move)>=v.hp&&!v.inv)return 9
 let value=1.6+b.style.tempo*.5
 if(time<=q.until&&q.combo===2)value+=botCoreAttack(q,v)?3.8:1.35
 if(q.tripleShots>0||q.ambushUntil>time)value+=2.6
 if(q.profile.activeForm==='wolf'&&v.bleed&&b.margin<.72)value+=1.8
 if(b.follow===v&&time<b.followUntil)value+=1.4
 if(v.stunUntil>time||v.act===7)value+=.6
 return value
}
function botMarksman(q){
 return q.profile.heroClass.label==='Marksman'
}
function botRangeDanger(v){
 const basic=botBasic(v)
 let reach=botReach(v,basic)
 for(const m of v.profile.heroClass.skills){
  if(m.passiveSlot||m.healPct||m.buffShots||m.staminaGain)continue
  const r=m.projectileRange||m.dashRange||(m.range||0)*1.78*bodyScale(v)
  reach=Math.max(reach,Math.min(205,r))
 }
 return reach
}
function botShootBack(q,b,v,t,move,range,d){
 if(!t?.ready||!t.point||q.next>time||v.inv||b.near||b.closeFoes.length>1||botGuarded(q,v)||!clearPath(q,t))return false
 const seen=dist(q,t.point)
 const danger=botRangeDanger(v)
 const held=Math.max(0,(v.stunUntil||0)-time,(v.rootUntil||0)-time)
 const closing=Math.max(0,move.impact+.15-held)*v.profile.heroClass.speed
 const safeGap=Math.max(botReach(v,botBasic(v))+closing+15,Math.min(danger,205)*(q.stamina>=1?.78:.91)+10)
 if(Math.min(d,seen)<safeGap||d>range*.99||seen>range+14||b.margin<.18&&b.aid)return false
 if(b.windup?.v===v&&time>=b.windup.at&&time<b.windup.until)return false
 if(jackpot.active(q)&&botCast(q,b,v,d,t.a,true)){q.next=time+.15;return true}
 if(!attack(q,t.a+(simulationRandom()-.5)*.14))return false
 q.next=time+q.dur+.07+simulationRandom()*.11
 return true
}
function botRecoverShot(q,dt){
 const b=botBrains.get(q),v=b?.threat,t=v===b?.foe?b?.track:b?.threatTrack
 if(!t?.point||t.v!==v||!v?.hp||!visible(v,q)||!clearPath(q,v)||time<q.rootUntil||time<q.stunUntil)return
 if(dist(q,t.point)>238&&!b.pressure)return
 if(b.stepToken!==q.contacts){
  b.stepToken=q.contacts
  b.shotExit=botRetreat(q,t.point,b)
 }
 const goal=b.shotExit
 if(!goal||!botLane(q,goal,b)||dist(q,goal)<5)return
 const a=aim(q,goal)
 shift(q,a,moveSpeed(q,q.profile.heroClass.speed,a,dt)*dt,true)
}
function botBombSafe(q,t,a){
 if(!t?.point||!t.ready)return false
 const dx=Math.cos(a),dy=Math.sin(a)
 let reach=330*.85
 for(let r=12;r<=reach;r+=12){
  const pos={x:q.x+dx*r,y:q.y+dy*r}
  if(!safe(pos)){reach=r-12;break}
 }
 for(const u of units){
  if(u===q||!u.hp||botSq(q,u)>330**2||!visible(u,q)||!clearPath(q,u))continue
  const x=u.x-q.x,y=u.y-q.y,along=x*dx+y*dy,side=x*dy-y*dx,r=25*bodyScale(u)
  if(along>0&&Math.abs(side)<r)reach=Math.min(reach,Math.max(33,along-Math.sqrt(r*r-side*side)))
 }
 const end={x:q.x+reach*dx,y:q.y+reach*dy}
 const lead=t.point.lead||t.point
 return reach>145&&dist(end,lead)<105
}
function botCast(q,b,rival,d,angle,defensive=false){
 const hp=q.hp/maxHp(q),rhp=rival.hp/maxHp(rival),kit=q.profile.heroClass.skills
 if(jackpot.active(q)){
  if(!skillAvailable(q,1)||q.shield>time)return false
  const id=q.win777
  if(id==='bomb'&&!botBombSafe(q,rival===b.foe?b.track:b.threatTrack,angle))return false
  if(id==='shield'&&(b.finish||d>175&&!b.incoming)||id==='morph-charm'&&!b.flee&&hp>.55||id==='magnet'&&q.magnet>time+1)return false
  if(id==='chicken'&&hp>(b.flee?.78:.64)||['sword','bomb'].includes(id)&&(d>310||!clearPath(q,rival))||['giant-mushroom','banana-peel'].includes(id)&&d>135)return false
  return castHeroSkill(q,1,angle)
 }
 if(q.profile.heroClass===pokerManHero){
  if(pokerSpadeImmune(q))return false
  const suit=pokerSuit(q),want=hp<.35?'club':d<110||b.style.nerve>0.16&&d<165?'spade':rhp<.45||b.style.space>.72?'heart':'diamond'
  if(q.pokerPick&&pokerPickCurrent(q)===want)return castHeroSkill(q,0,angle)
  if(skillAvailable(q,1)&&(suit==='club'?hp<.65||defensive:d<=(suit==='spade'?175:225)&&clearPath(q,rival)))return castHeroSkill(q,1,angle)
  if(!q.pokerPick&&want!==suit&&skillAvailable(q,0))return castHeroSkill(q,0,angle)
  return false
 }
 let choice=-1,best=defensive?0:botBasicScore(q,b,rival,d)
 for(let i=0;i<kit.length;i++){
  const m=kit[i];if(m.passiveSlot||!skillAvailable(q,i))continue
  if(defensive&&!(m.wind==='Q'||m.healPct||m.missingHealPct||m.staminaGain||m.kick>180||m.status?.type==='root'||m.status?.type==='stun'))continue
  let s=0
  if(m.blade==='throw'&&swordTarget(q))s=clearPath(q,swordTarget(q))?8:0
  else if(m.blade==='q')s=d<230&&clearPath(q,rival)?3.4:0
  else if(m.ninja)s=d<=(m.ninja==="Q"?(q.stamina>=1&&b.style.nerve>-.24?180:100):m.range*1.78)&&clearPath(q,rival)?(m.ninja==="Q"?3.8:3):0
  else if(m.lance==='e')s=d>112&&d<=Math.min(390,lancerRideDistance+29*(bodyScale(q)+bodyScale(rival))-30)&&visible(rival,q)&&clearPath(q,rival)&&botRidePath(q,angle,Math.max(0,d-29*(bodyScale(q)+bodyScale(rival))))?3:0
  else if(m.firearm)s=d<=m.projectileRange&&visible(rival,q)&&clearPath(q,rival)?(m.firearm==='Q'?3.5:d>100?(b.style.nerve>0.16||rhp<.3?4:3):1):0
  else if(m.wind)s=d<m.projectileRange&&clearPath(q,rival)?(m.wind==='Q'?(d<228?5:0):3):0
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
  if(!s)continue
  if(m.quakeSkill&&b.chase&&b.track?.point?.lead){
   const speed=(dist(q,b.track.point.lead)-dist(q,b.track.point))/(.16+.14*b.style.tempo)
   if(d+speed*m.impact>quakeFootprint(q,m).radius-2)continue
  }
  const control=m.status?.type==='stun'||m.status?.type==='root'||m.kick>180
  const setup=control&&!m.pullToDistance
  const pinned=rival.stunUntil>time||rival.rootUntil>time||rival.act===7
  if(b.counter===rival&&time<b.counterUntil&&control&&!pinned)s+=1.5
  if(m.quakeSkill&&b.near>1&&has(q,'jungle_quake_wide'))s+=1.8
  if(m.act===8&&b.near>1&&has(q,'cyclone_armor'))s+=1.5
  if(m.buffShots&&has(q,'penetrator_storm_volley')&&d>145&&!b.flee)s+=1.3
  if(m.kick>180&&has(q,'penetrator_shock_arrow')&&d<125&&!pinned)s+=1.6
  if(m.status?.type==='root'&&has(q,'druid_poison_seed')&&!pinned)s+=1
  if(m.lance==='e'&&b.flankRisk>0&&hp<.68)s-=2
  if(control)s+=pinned?-2.4:defensive?2:1.15
  if(setup&&m.kick>180&&q.tripleShots&&d>155&&!defensive)s-=1.8
  if(!control&&pinned)s+=1.8
  if(m.pullToDistance&&d>155&&!defensive)s+=2
  if(m.act===8&&d<90&&b.near>1)s+=1.9
  if(m.buffShots&&d>125&&!q.tripleShots)s+=1.25
  if(m.executeBonus&&rhp<=(has(q,'slasher_reaper_edge') ? .5:.35))s+=3
  if(m.missingHealPct&&has(q,'phantom_reset')&&b.chase)s+=2.4
  if(m.firearm==='E'&&q.held==='bomb'&&d>270&&!pinned)s-=2
  if(m.dashRange&&botTrapOnLine(q,rival,b.trap))continue
  if(botGuarded(q,rival)&&!(m.healPct||m.missingHealPct||m.buffShots||m.staminaGain))continue
  if(s>best){best=s;choice=i}
 }
 if(choice===-1||!castHeroSkill(q,choice,angle))return false
 b.follow=rival;b.followUntil=time+(q.act===1?0:q.dur)+1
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
  if(b.shieldRetreat&&!risk&&time>=(b.shieldMin||0)){
   const distance=foe?dist(q,foe):Infinity,reach=foe?botReach(foe,botBasic(foe)):0
   const opening=foe&&distance>reach+10&&time-(q.blockedAt??-Infinity)<.40&&q.stamina>=1
   const route=opening?botRetreat(q,foe,b):null
   if(!foe||distance>Math.max(140,reach+55)||route&&botLane(q,route,b)&&dist(route,foe)>distance+30){
    b.shieldRetreat=false;wild.lowerShield(q);return
   }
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
  b.hideUntil=time+((b.foraging&&d>155&&b.goal&&dist(q,b.goal)<155)||tiles[cell(q)]===5||b.near>1?1.2+b.style.space*1.6:.65)
  b.morphUntil=time+(retreat?1.25:b.style.space>.72?1.05:.8)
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
  if(!b.morphWatch){
   const nearLoot=b.goal&&b.foraging&&dist(q,b.goal)<155
   b.morphWatch=time+(b.recover?5.5:nearLoot?4.4:2.85)+b.style.space*1.7
  }
  if(b.morphEscape&&b.recover&&b.aid&&time>=b.morphUntil&&botLane(q,b.aid,b))return false
  if(time>=b.morphWatch&&b.goal&&safe(b.goal)){
   if(dist(q,b.goal)>100&&botDodge(q,b,aim(q,b.goal)))return true
   if(b.foraging)return false
   b.morphWatch=time+.5
  }
  return true
 }
 b.morphWatch=0
 if(!b.morphEscape&&rival&&b.flee)b.morphEscape=true
 if(!b.morphEscape&&rival&&time<b.hideUntil&&dist(q,rival)>botReach(q,botBasic(q))*.86)return true
 if(!(time<b.morphUntil))return false
 if(b.morphEscape){
  const from=threat||rival
  const goal=from?botRetreat(q,from,b):b.goal
  if(goal&&safe(goal))botWalk(q,b,goal,dt)
 }else if(rival){
  const kit=basicKit(q),m=kit[time>q.until?0:q.combo]||kit[0],reach=m.projectileRange||m.range*1.78*bodyScale(q)
  if(dist(q,rival)>reach*.8&&time>b.hideUntil)botWalk(q,b,rival,dt)
 }
 return true
}
function botMeteorEscape(q,b,dt){
 const known=crater.botMeteors(q).filter(m=>botNotice(b,m.token)&&m.locked&&q.inv<m.left+.02)
 const danger=known.filter(m=>dist(q,m)<m.r+18).sort((a,c)=>a.left-c.left)
 if(!danger.length)return false
 const m=danger[0],left=m.left,base=aim(m,q),offsets=[0,b.side*.40,-b.side*.40,b.side*.8,-b.side*.8,b.side*1.25,-b.side*1.25,b.side*1.57,-b.side*1.57,Math.PI]
 let walk=null,dash=null
 const point=(a,r)=>({x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r})
 const clearance=(a,speed,dashing)=>Math.min(...known.map(h=>{
  const t=Math.max(0,h.left-.035)
  const travel=dashing?82*Math.min(1,t/.27)+speed*Math.max(0,t-.27):speed*t
  const pos=point(a,Math.min(travel,340))
  return dist(h,pos)-h.r
 }))
 for(const turn of offsets){
  const a=base+turn,speed=moveSpeed(q,q.profile.heroClass.speed,a,dt),w=Math.max(8,speed*(left-.035)),tip=point(a,w)
  if(botLane(q,tip,b)){
   const score=clearance(a,speed,false)-Math.abs(turn)*3
   if(!walk||score>walk.score)walk={tip,score}
  }
  if(q.stamina>=1&&time>=Math.min(b.dodgeAt,b.urgentDodgeAt??b.dodgeAt)){
   const end=point(a,Math.max(82,82+speed*Math.max(0,left-.305)))
   if(!botLane(q,end,b))continue
   const score=clearance(a,speed,true)-Math.abs(turn)*3
   if(!dash||score>dash.score)dash={a,score}
  }
 }
 if(dash&&(!walk||walk.score<9)&&(dash.score>(walk?.score??-Infinity)+9||left<=.215)&&botDodge(q,b,dash.a,true,false,true))return true
 if(walk&&time>=q.rootUntil&&time>=q.stunUntil&&time>=q.paralyzeUntil){
  const a=aim(q,walk.tip),x=q.x,y=q.y
  q.a=a
  shift(q,a,Math.min(dist(q,walk.tip),moveSpeed(q,q.profile.heroClass.speed,a,dt)*dt),true)
  if(botSq(q,{x,y})>1e-6){q.lastMoveHeading=b.walkHeading=a;b.walkAt=time;b.routeAt=0;return true}
 }
 return false
}
function botCraterEscape(q,b,rival,dt){
 if(botMeteorEscape(q,b,dt))return true
 if(!q.inv&&time>=(b.volcanoAt||0)){
  b.volcanoAt=time+.15
  const hazard=crater.danger(q,false)
  b.volcanoGoal=hazard?botRetreat(q,hazard,b):null
 }
 if(!q.inv&&b.volcanoGoal&&botLane(q,b.volcanoGoal,b)&&botWalk(q,b,b.volcanoGoal,dt))return true
 const boss=b.goal
 if(!rival&&boss?.hp&&['rex','turtle'].includes(boss.id)&&!botCraterBossValue(q,b,boss)){
  b.goal=null;b.surveyAt=0;b.bossAvoid=boss;b.bossAvoidUntil=time+1.6
  if(dist(q,boss)<(boss.id==='rex'?260:175)){
   const goal=botRetreat(q,boss,b)
   if(goal&&botLane(q,goal,b)&&botWalk(q,b,goal,dt))return true
  }
 }
 return false
}
function smartBot(q,o,dt){
 let b=botBrains.get(q)
 if(!b||b.profile!==q.profile||b.life!==q.profile.deaths||b.clock>time||Math.hypot(q.x-b.x,q.y-b.y)>220){
  const surveyOffset=time<.3?Math.max(0,units.indexOf(q)-1)*.008:0
  b={profile:q.profile,life:q.profile.deaths,style:botStyle(q),
     history:[],tried:new WeakSet(),cues:new WeakMap(),checkAt:0,itemAt:0,lookAt:0,surveyAt:time+surveyOffset,routeAt:0,dodgeAt:0,side:simulationRandom()<.5?-1:1}
  botBrains.set(q,b)
 }
 b.x=q.x;b.y=q.y;b.clock=time
 if(crater.on&&time>=(b.lavaAt||0)){b.lava=crater.botLava(q);b.lavaAt=time+.25}
 if(!b.marginAt||time>=b.marginAt||q.hp!==b.lastHp){
  if(Number.isFinite(b.lastHp)&&q.hp<b.lastHp)b.damagedAt=time
  b.margin=botHealthMargin(q);b.lastHp=q.hp;b.marginAt=time+.2
 }
 const healNeed=.44-b.style.nerve*.13+.13*(1-q.stamina/maxStamina(q))+(b.recover ? .17:0)
 const recover=b.margin<healNeed
 if(b.recover!==recover||b.aid&&(b.aid.taken||b.aid.kind===0&&!items.includes(b.aid)||b.aid.id==='fruit-tree'&&!b.aid.hp||b.aid.landed&&time-b.aid.start>=15)){
  if(b.recover!==undefined)b.surveyAt=b.lookAt=0
  b.recover=recover
 }
 if(b.farmGoal&&(botSq(q,b.farmGoal)<100**2||time>=b.surveyAt)&&!loot.includes(b.farmGoal)){
  if(b.goal===b.farmGoal&&b.mode==='scout'&&!b.recover&&Number.isFinite(b.walkHeading)&&time-b.walkAt<.24){
   const next={x:q.x+Math.cos(b.walkHeading)*46,y:q.y+Math.sin(b.walkHeading)*46}
   if(botLane(q,next,b)){b.farmThrough=next;b.farmThroughUntil=time+.16}
  }
  b.farmGoal=null;b.surveyAt=0
 }
 if(time<b.surveyAt&&b.goal&&!safe(b.goal))b.surveyAt=0
 if(time>=b.surveyAt){
  const previous=b.aid
  botScout(q,b)
  if(b.aid!==previous)b.lookAt=0
 }
 if(b.foe&&(!b.foe.hp||!visible(b.foe,q))){
  botLostSight(q,b)
  b.lastSeenUntil=0
  b.lookAt=0
 }
 if(time>=b.lookAt)botLook(q,b)
 const seen=v=>v&&v.hp>0&&botSq(q,v)<=390**2&&visible(v,q)&&clearPath(q,v)
 const rival=seen(b.foe)?b.foe:null
 const threat=b.threat===b.foe?rival:seen(b.threat)?b.threat:null
 if(rival){
  const mark=b.lastSeen||(b.lastSeen={})
  b.brush=null
  if(mark.v!==rival){mark.v=rival;mark.vx=0;mark.vy=0}
  else{
   const dx=rival.x-mark.x,dy=rival.y-mark.y,l=Math.hypot(dx,dy)
   if(l>.01){mark.vx=dx/l;mark.vy=dy/l}
  }
  mark.x=rival.x;mark.y=rival.y;mark.time=time;b.lastSeenUntil=b.lookAt
 }else if(b.foe&&(!b.foe.hp||!visible(b.foe,q)))b.lastSeenUntil=0
 const track=botTrack(q,b,rival)
 const defense=threat===rival?track:botTrack(q,b,threat,'threatTrack')
 if(threat===rival)b.threatTrack=null
 botIncoming(q,b,threat)
 if(crater.on&&botCraterEscape(q,b,rival,dt))return
 if(wild.ai(q,b,rival,dt))return
 if(botOwnBombEscape(q,b,rival,dt))return
 if(b.incoming){
  const cue=b.incoming;b.incoming=null
  if(simulationRandom()<cue.chance&&botDodge(q,b,cue.a+Math.PI*.5*b.side,true))return
 }
 if(jackpot.active(q)&&!q.win777&&track?.ready&&skillAvailable(q,1))castHeroSkill(q,1,track.a)
 if(jackpot.active(q)&&q.win777==='magnet'&&b.foraging&&!rival&&skillAvailable(q,1)&&q.magnet<=time)castHeroSkill(q,1,q.a)
 if(jackpot.active(q)&&q.win777==='chicken'&&q.hp/maxHp(q)<.62&&skillAvailable(q,1)&&castHeroSkill(q,1,q.a))return
 if(!rival){
  b.feint=null
  b.travel=time;b.foe=null;b.flee=false
  if(b.brush&&botCheckBrush(q,b,dt))return
  b.escape=null
  const cover=botCoverStep(q,b)
  let goal=cover||(time<b.lastSeenUntil?b.lastSeen:b.goal)
  if(!cover&&!b.recover&&b.farmThrough&&time<b.farmThroughUntil&&botLane(q,b.farmThrough,b)&&(!b.goal||b.goal===b.farmGoal||b.goal===b.patrol)){
   if(!b.farmGoal||Math.cos(aim(q,b.farmGoal)-b.walkHeading)<.75)goal=b.farmThrough
  }
  botWalk(q,b,goal,dt)
  return
 }
 if(!track){
  if(b.travel&&time-b.travel<.4&&b.goal&&b.goal!==rival)botWalk(q,b,b.goal,dt)
  return
 }
 const d=dist(q,rival),angle=track.a,move=botBasic(q),range=botReach(q,move)
 const lined=track.ready&&clearPath(q,track)
 if(!lined)q.a=angle
 if(lined&&!b.flee&&time<q.pokerSpadeAttackUntil&&time>=q.next&&d<=range*2&&clearPath(q,rival)){
  attack(q,angle);q.next=time+q.dur+.1;return
 }
 if(b.flee&&b.cover)b.escape=botCoverStep(q,b)
 if(b.flee&&threat&&(!b.escape||botSq(q,b.escape)<18**2||!safe(b.escape)))b.escape=botRetreat(q,threat,b)
 const dangerDist=threat?dist(q,threat):Infinity
 const defend=defense?.ready&&clearPath(q,defense)
 const marksman=botMarksman(q)&&move.projectileRange&&threat&&defense?.point
 if(marksman&&threat.act===5&&botNotice(b,threat.contacts))b.lastRush=time
 if(marksman&&!b.finish&&!botBasic(threat).projectileRange&&q.stamina>=1&&time>=(b.escapeAt||0)){
  const seen=dist(q,defense.point),risk=botRangeDanger(threat)
  if(seen<Math.min(196,risk+50)&&dangerDist<192&&(b.flee||seen<Math.max(115,risk*.74)||b.pressure||time-b.lastRush<.45)){
   const exit=botRetreat(q,defense.point,b)
   if(exit&&dist(exit,defense.point)>seen+50&&botLane(q,exit,b)&&botDodge(q,b,aim(q,exit),true))return
  }
 }
 if(marksman&&b.windup?.v===threat&&time>=b.windup.at&&time<b.windup.until&&dangerDist<b.windup.reach+35&&q.stamina>=1){
  const a=defense.a+Math.PI+b.side*(b.windup.arc<.9?1.05:.44)
  if(botDodge(q,b,a,true))return
 }
 if(marksman&&botAvoidWarning(q,b,threat,defense,dt))return
 if(b.flee&&threat&&b.escape){
  if(marksman&&defend&&time>=q.next&&dangerDist<(q.profile.heroClass===windHero?228:167)&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.25;return}
  if(marksman&&defend&&b.margin>.36&&!b.aid&&b.closeFoes.length<=1&&!botBasic(threat).projectileRange&&dangerDist>range*.96&&dangerDist<range+85){
   const a=defense.a+b.side*(dangerDist>range+20?.48:1.36)
   const pos={x:q.x+Math.cos(a)*55,y:q.y+Math.sin(a)*55}
   if(botLane(q,pos,b)&&botWalk(q,b,pos,dt,true))return
  }
  if(marksman&&botShootBack(q,b,threat,defense,move,range,dangerDist))return
  if(time>=b.escapeAt&&dangerDist<165&&botSq(q,b.escape)>65**2&&dist(b.escape,threat)>dangerDist+32&&botDodge(q,b,aim(q,b.escape),true))return
  if(!marksman&&defend&&time>=q.next&&dangerDist<135&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.3;return}
  if(time>=b.escapeAt&&botHuntEscape(q,b,threat))return
  if(botWallPull(q,b,b.escape))return
  botWalk(q,b,b.escape,dt);return
 }
 const chase=b.chase
 if(!marksman&&threat&&(!move.projectileRange||dangerDist>range*.76)&&botAvoidWarning(q,b,threat,defense,dt))return
 if(botFeint(q,b,rival,track,d,move,dt))return
 if(lined&&botEngage(q,b,rival,track,move,range,d))return
 if(marksman&&!b.finish&&!chase&&q.next>time&&dangerDist<range*.93){
  if(!b.rangeExit||time>=b.rangeAt){
   b.rangeExit=botRetreat(q,defense.point,b);b.rangeAt=time+.23
  }
  if(b.rangeExit&&botLane(q,b.rangeExit,b)&&botWalk(q,b,b.rangeExit,dt,true))return
 }
 if(marksman&&!chase&&!b.finish&&!botBasic(threat).projectileRange&&dangerDist<148&&time>=q.next&&defend){
  if(botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.29;return}
 }
 if(!chase&&!b.finish&&move.projectileRange&&threat){
  const enemy=botBasic(threat),enemyReach=botReach(threat,enemy)||110
  const advantage=enemy.projectileRange&&range>enemyReach+10
  if(!advantage&&b.escape&&dangerDist<range*.49){
   if(time>=(b.kiteAt||0)){b.kiteUntil=time+.40;b.kiteAt=time+.95}
   if(time<b.kiteUntil){
    if(defend&&time>=q.next&&dangerDist<155&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.29;return}
    botWalk(q,b,b.escape,dt);return
   }
  }
  if(advantage&&dangerDist<Math.min(range*.80,enemyReach+18)&&q.next>time+.08&&time>=(b.kiteAt||0)&&defense?.point){
   const goal=botRetreat(q,defense.point,b)
   b.kiteGoal=goal&&botLane(q,goal,b)?goal:null
   b.kiteAt=time+1.10;b.kiteUntil=b.kiteGoal?time+.25:time
  }
  if(advantage&&time<b.kiteUntil&&q.next>time+.03&&b.kiteGoal&&botLane(q,b.kiteGoal,b)&&botWalk(q,b,b.kiteGoal,dt))return
 }
 if(lined&&time>=q.next&&!(marksman&&rival.inv>0)){
  if(botCast(q,b,rival,d,angle)){q.next=time+(q.act===1 ? .20:.29);return}
  if(d<range*(move.projectileRange ? .95 : .97)&&(!botGuarded(q,rival)||botCoreAttack(q,rival)&&has(q,'shield_break'))){
   const error=simulationRandom()<(b.rolls ? .08:.14) ? .38:.08
   attack(q,angle+(simulationRandom()*2-1)*error);q.next=time+q.dur+.06+(1-b.style.tempo)*.10+simulationRandom()*.13;return
  }
 }
 if(!chase&&move.projectileRange&&threat&&b.escape&&dist(q,threat)<range*.54){botWalk(q,b,b.escape,dt);return}
 if(!botPosition(q,b,rival,track,move,range,dt))q.a=angle
}
