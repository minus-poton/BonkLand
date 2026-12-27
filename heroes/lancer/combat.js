const lancerBeats=[.16,.32,.48,.64,.8,1]
function lancerBegin(q,skill){
 const ride=skill.lance==='e'
 q.activeMove={...skill,beat:0,carried:new Set(),get unstoppable(){return ride&&q.t+CONTACT_EPS>=.6&&q.t+CONTACT_EPS<2.1}}
 lancerArt.sound(q,ride?'cast':'q')
}
function lancerStep(q,enemies,dt){
 const m=q.activeMove
 if(m.lance==='q'){
  const beats=lancerBeats
  while(m.beat<beats.length&&q.t+CONTACT_EPS>=beats[m.beat]){
   const last=++m.beat===6
   const strike={...m,damage:last?(has(q,'lance_flurry')?20:12):6,kick:last?110:0}
   wild.melee(q,m.range*1.78*bodyScale(q),m.arc,q.a,m.beat-1)
   for(const o of enemies)if(inSwing(q,o,strike))hit(q,o,strike,false,!last)
  }
 }else{
  const progress=t=>{const u=clamp((t-.64)/1.46,0,1);return u*u*(2-u)}
  let left=320*(progress(q.t)-progress(q.t-dt))
  while(left>1e-6){
   const step=Math.min(6,left),x=q.x,y=q.y
   shift(q,q.a,step)
   bound(q)
   const moved=Math.hypot(q.x-x,q.y-y)
   if(moved<step-.1){q.t=2.1;break}
   left-=step
   wild.melee(q,54*bodyScale(q),1,q.a)
   for(const o of enemies){
    if(!o.hp||!clearPath(q,o))continue
    if(!q.contacts.has(o)){
     if(o.inv||dist(q,o)>58*bodyScale(q)||Math.cos(aim(q,o)-q.a)<.42)continue
     q.contacts.add(o)
     if(!hit(q,o,m))continue
     if(!m.sounded){lancerArt.sound(q,'contact');m.sounded=true}
     if(o.hp&&o.act===6)m.carried.add(o)
    }
    if(!m.carried.has(o)||o.act!==6||dist(q,o)>78*bodyScale(q))continue
    o.dur=Math.max(o.dur,o.t+.075)
    o.v=0
    shift(o,q.a,moved)
    bound(o)
   }
  }
 }
 if(q.t>=q.dur){
  action(q,1,0,q.a)
  if(q===p&&queue){queue--;attack(q,playerAim())}
 }
}
