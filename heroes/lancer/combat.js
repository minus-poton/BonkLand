const lancerBeats=[.16,.32,.48,.64,.8]
const lancerRideArc=Math.acos(.42)
function lancerBombApproach(q,m,travel){
 const dx=Math.cos(q.a),dy=Math.sin(q.a),slope=Math.tan(m.arc)
 for(const bomb of items){
  if(bomb.kind!==3||!bomb.air||bomb.lastAction===q.contacts)continue
  const x=bomb.x-q.x,y=bomb.y-q.y,forward=x*dx+y*dy,lateral=Math.abs(y*dx-x*dy),room=forward-lateral/slope
  if(room< -CONTACT_EPS||room>travel+.1||Math.hypot(x,y)>m.range*1.78*bodyScale(q)||!clearPath(q,bomb))continue
  travel=Math.min(travel,Math.max(0,room-.1))
 }
 return travel
}
function lancerMountedAt(m,at){
 return at+CONTACT_EPS>=m.rideFrom&&at+CONTACT_EPS<m.rideUntil
}
function controlImmuneAt(q,at=time){
 const m=q.activeMove
 return q.act===8||pokerSpadeImmune(q,at)||(m?.lance==='e'?lancerMountedAt(m,at):Boolean(m?.unstoppable))
}
function lancerBegin(q,skill){
 const ride=skill.lance==='e'
 q.activeMove={...skill,beat:0,carried:new Set(),...(ride?{rideHits:new WeakMap(),rideFrom:time+lancerMountDelay,rideUntil:time+lancerRideEnd}:{}),get unstoppable(){return !ride||lancerMountedAt(this,time)}}
 lancerArt.sound(q,ride?'cast':'q')
}
function lancerStrike(q,m,beat){
 const last=beat===lancerBeats.length-1
 const flurry=beat===0&&has(q,'lance_flurry')
 return {...m,basicDamageMult:flurry?m.basicDamageMult*1.25:m.basicDamageMult,kick:last?110:0}
}
function lancerConsumeBeat(q,beat){
 const m=q.activeMove,reach=m.range*1.78*bodyScale(q)
 m.beat=beat+1
 wild.melee(q,reach,m.arc,q.a,beat)
 redirectBomb(q,reach,m.arc,q.a)
}
function lancerRideVisualTime(t){
 return t<lancerMountDelay?t*.6/lancerMountDelay:t+.6-lancerMountDelay
}
function lancerTravel(t){
 const u=clamp((t-lancerRideStart)/(lancerRideEnd-lancerRideStart),0,1)
 return lancerRideDistance*u*u*(2-u)
}
function lancerTravelAt(t,dt,d){
 if(d<=1e-9)return Math.max(0,lancerRideStart-t)
 const to=lancerTravel(t)+d
 let lo=0,hi=dt
 for(let i=0;i<32;i++){const u=(lo+hi)*.5;if(lancerTravel(t+u)<to)lo=u;else hi=u}
 return hi
}
function lancerStraightPath(q,dx,dy,travel,pos){
 for(let d=6;d<travel;d+=6){
  const test={x:q.x+dx*d,y:q.y+dy*d}
  if(!safe(test)||!wild.kingFits(q,test))return false
 }
 return safe(pos)&&wild.kingFits(q,pos)
}
function lancerJoustDue(q,o,dt,radius,travel,otherTravel){
 if(dist(q,o)>radius+travel+otherTravel+1e-7)return null
 const ax=Math.cos(q.a),ay=Math.sin(q.a),bx=Math.cos(o.a),by=Math.sin(o.a)
 const q0=lancerTravel(q.t),o0=lancerTravel(o.t),x=o.x-q.x,y=o.y-q.y
 const sep=t=>{
  const qa=lancerTravel(q.t+t)-q0,ob=lancerTravel(o.t+t)-o0
  return Math.hypot(x+bx*ob-ax*qa,y+by*ob-ay*qa)
 }
 let lo=Math.max(0,lancerRideStart-q.t,o.inv,meleeSliceClock?.expiring.get(o)||0),hi=dt
 if(lo>hi+CONTACT_EPS)return null
 if(sep(lo)>radius+1e-7){
  const count=Math.max(1,Math.ceil((travel+otherTravel)/6)),from=lo
  let found=false
  for(let j=1;j<=count;j++){
   hi=from+(dt-from)*j/count
   if(sep(hi)<=radius+1e-7){found=true;break}
   lo=hi
  }
  if(!found)return null
  for(let i=0;i<32;i++){const mid=(lo+hi)*.5;if(sep(mid)>radius)lo=mid;else hi=mid}
 }else hi=lo
 const qa=lancerTravel(q.t+hi)-q0,ob=lancerTravel(o.t+hi)-o0
 const a={x:q.x+ax*qa,y:q.y+ay*qa},b={x:o.x+bx*ob,y:o.y+by*ob}
 if(Math.cos(aim(a,b)-q.a)<.42-CONTACT_EPS||!lancerStraightPath(q,ax,ay,qa,a)||!lancerStraightPath(o,bx,by,ob,b)||!clearPath(a,b))return null
 return {at:hi,angle:aim(a,b)}
}
function lancerRideCanContact(m,token,o){
 return (m.rideHits.get(o)||0)<3
}
function lancerRideRepeatAllowed(q,o,at,angle,contact=null){
 const ward=contact??o
 return !(ward.shield>at&&Math.cos(angle+Math.PI-ward.guardAngle)>=.5)
}
function lancerRideDue(q,o,dt){
 if(q===o||!o.hp||!lancerRideCanContact(q.activeMove,q.contacts,o)||q.rootUntil>time||q.activeMove.rideStopped||q.activeMove.rideThrough>q.t+CONTACT_EPS)return null
 const travel=lancerTravel(q.t+dt)-lancerTravel(q.t),radius=29*(bodyScale(q)+bodyScale(o))
 if(travel<1e-6)return null
 if(o.activeMove?.lance==='e'&&!o.activeMove.rideStopped&&!(o.activeMove.rideThrough>o.t+CONTACT_EPS)&&!(o.rootUntil>time)){
  const otherTravel=lancerTravel(o.t+dt)-lancerTravel(o.t)
  if(otherTravel>1e-6)return lancerJoustDue(q,o,dt,radius,travel,otherTravel)
 }
 if(dist(q,o)>radius+travel+1e-7)return null
 const dx=Math.cos(q.a),dy=Math.sin(q.a),x=o.x-q.x,y=o.y-q.y
 const along=x*dx+y*dy,across=x*dy-y*dx
 if(along<=0||Math.abs(across)>radius)return null
 const reach=Math.max(0,along-Math.sqrt(Math.max(0,radius*radius-across*across)))
 const at=Math.max(lancerTravelAt(q.t,dt,reach),o.inv,meleeSliceClock?.expiring.get(o)||0)
 if(at>dt+CONTACT_EPS)return null
 const forward=lancerTravel(q.t+Math.min(dt,at))-lancerTravel(q.t)
 if(forward+1e-6<reach||along-forward<.42*Math.hypot(along-forward,across)-1e-7)return null
 const pos={x:q.x+dx*forward,y:q.y+dy*forward}
 if(!lancerStraightPath(q,dx,dy,forward,pos)||!clearPath(pos,o))return null
 const angle=aim(pos,o)
 if(q.contacts.has(o)&&!lancerRideRepeatAllowed(q,o,time+at,angle))return null
 return {at,angle}
}
function lancerRideHit(q,o,m,token,at,rewards=null,sourceAct=q.act,ambush=null,contact=null){
 if(!o.hp||!lancerRideCanContact(m,token,o))return false
 const a=contact?.angle??aim(q,o)
 if(token.has(o)&&!lancerRideRepeatAllowed(q,o,at,a,contact))return false
 const launch=!(contact?.immuneCc??controlImmuneAt(o,at)),before=o.hp
 const hitOk=hit(q,o,m,launch,false,rewards,sourceAct,null,ambush,0,contact,token,at)
 token.add(o)
 if(!hitOk)return false
 if(o.hp<before){
  m.rideHits.set(o,(m.rideHits.get(o)||0)+1)
  lancerArt.sound(q,'contact')
 }
 if(o.hp&&launch&&o.act===7){
  o.dur=Math.max(o.dur,1.14)
  const heading=m.rideHeading??q.a,side=Math.sin(a-heading)>=0?1:-1
  o.dir=heading+side*Math.PI/2;o.v=165*(has(o,'resolve')?.7:1)
 }
 return true
}
function advanceLancerRide(q,m,enemies,from,end,preparing=false){
  if(m.rideStopped)return
  const start=Math.max(from,m.rideThrough||0),dt=end-start,base=lancerTravel(start),total=lancerTravel(end)-base
  if(dt<0)return
  m.rideThrough=end
  m.rideHeading=q.a
  const startAt=m.rideFrom-lancerMountDelay+start
  let left=total
  while(left>1e-6){
   const step=Math.min(6,left),x=q.x,y=q.y
   shift(q,q.a,step)
   bound(q)
   const moved=Math.hypot(q.x-x,q.y-y)
   const stopped=moved<step-.1
   left-=step
   wild.melee(q,54*bodyScale(q),1,q.a)
   redirectBomb(q,58*bodyScale(q),lancerRideArc,q.a)
   for(const o of enemies){
    if(!o.hp||!clearPath(q,o))continue
    const contactRange=29*(bodyScale(q)+bodyScale(o))
    if(lancerRideCanContact(m,q.contacts,o)&&!preparing&&!o.inv&&dist(q,o)<=contactRange+1e-6&&Math.cos(aim(q,o)-q.a)>=.42){
     const dx=o.x-x,dy=o.y-y,along=dx*Math.cos(q.a)+dy*Math.sin(q.a),across=dx*Math.sin(q.a)-dy*Math.cos(q.a)
     const entry=clamp(along-Math.sqrt(Math.max(0,contactRange*contactRange-across*across)),0,moved)
     const at=lancerTravelAt(start,dt,total-left-step+entry)
     if((meleeSliceClock?.expiring.get(o)||0)<=at+start-from+CONTACT_EPS){
      const hitOk=lancerRideHit(q,o,m,q.contacts,startAt+at)
      if(hitOk)recordMeleeImmunity(o,at+start-from)
     }
    }
   }
   if(stopped){m.rideUntil=Math.min(m.rideUntil,startAt+lancerTravelAt(start,dt,total-left-step+moved));m.rideStopped=true;break}
  }
}
function prepareLancerContacts(plans){
 if(!plans.some(v=>v.r.rideTargets))return plans
 const done=new Set()
 for(const v of plans){
  const r=v.r,q=r.q
  if(!r.rideTargets||done.has(q))continue
  done.add(q)
  advanceLancerRide(q,r.m,units.filter(o=>o!==q&&o.hp),r.t,r.t+v.at,true)
 }
 return plans.filter(v=>{
  const r=v.r,q=r.q,o=v.o
  if(!r.rideTargets)return !done.has(o)||(r.id===8?spinTouches(q,o)&&clearPath(q,o):inSwing(q,o,v.m,v.at))
  return dist(q,o)<=29*(bodyScale(q)+bodyScale(o))+1e-6&&Math.cos(aim(q,o)-q.a)>=.42-CONTACT_EPS&&clearPath(q,o)
 })
}
function lancerStep(q,enemies,dt){
 const m=q.activeMove
 if(m.lance==='q'){
  const beats=lancerBeats
  while(m.beat<beats.length&&q.t+CONTACT_EPS>=beats[m.beat]){
   const beat=m.beat,strike=lancerStrike(q,m,beat),at=clamp(beats[beat]-(q.t-dt),0,dt)
   lancerConsumeBeat(q,beat)
   for(const o of enemies)if((meleeSliceClock?.expiring.get(o)||0)<=at+CONTACT_EPS&&inSwing(q,o,strike)&&hit(q,o,strike,false,beat!==lancerBeats.length-1,null,q.act,null,null,0,null,q.contacts,time-dt+at))recordMeleeImmunity(o,at)
  }
 }else{
  advanceLancerRide(q,m,enemies,q.t-dt,q.t)
  if(m.rideStopped&&q.t<lancerRideEnd)q.t=lancerRideEnd
 }
 if(q.t>=q.dur){
  action(q,1,0,q.a)
  if(q===p&&queue){queue--;attack(q,playerAimInputAngle(q.basicAimQueue?.shift()))}
 }
}
