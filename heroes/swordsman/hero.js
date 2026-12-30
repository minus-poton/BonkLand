const swordHero=registerHero({
 id:'swordsman',name:'Lệnh Hồ Xung',label:'Assassin',tone:'#18ab94',color:'#73ffdb',
 ...classStats('assassin',[
  {duration:21/48,impact:12/48,arc:1.24,kick:68},
  {duration:13/48,impact:6/48,arc:1.39,kick:82},
  {duration:.90,impact:10/48,arc:.7,kick:0,blade:'wave',projectileRange:240,hitboxHalfWidth:22,pierce:true}
 ],{combo:[19,24,26]}),
 skills:[
  {name:'Lưu Ảnh Trảm',hint:'Lướt xuyên 220 đơn vị, gây 100% sát thương đòn đánh cơ bản thứ nhất cho mỗi địch trên đường đi. Nếu trúng khiên chính diện, dừng lướt ngay và bị đẩy lùi. Hồi 8 giây.',icon:'heroes/swordsman/icon-q.webp',act:2,blade:'q',duration:.72,impact:Infinity,damage:19,basicDamageMult:1,range:220/1.78,arc:.38,kick:0,cooldown:8},
  {name:'Truy Phong Kiếm',hint:'Ném kiếm gây 50% sát thương đòn đánh cơ bản thứ nhất, đánh dấu 3 giây. Nhấn E lần nữa để lao tới, chạm đích gây 21,33 sát thương gốc, tăng theo cấp và hồi ngay Q. Hồi 11 giây.',icon:'heroes/swordsman/icon-e.webp',act:3,blade:'throw',duration:.6,impact:.3,damage:9.5,basicDamageMult:.5,projectileRange:360,speedMult:1.48,hitboxHalfWidth:6,kick:0,cooldown:11}
 ],
 hooks:{onHit:swordContact},
 sprites:{actions:{0:'heroes/swordsman/idle.webp?pose=4',1:'heroes/swordsman/walk.webp?pose=4'}}
})
function swordTarget(q){
 const m=q.swordMark
 return m&&m.until>time&&q.hp&&m.target.hp&&m.target.profile.deaths===m.deaths&&q.profile.deaths===m.ownerDeaths&&units.includes(m.target)?m.target:null
}
function swordContact(q,{target,move}){
 const k=move.blade
 if(!k||move.ownerDeaths!==undefined&&move.ownerDeaths!==q.profile.deaths)return
 if(k==='throw'&&target.hp&&q.hp){
  q.swordMark={target,until:time+3,deaths:target.profile.deaths,ownerDeaths:q.profile.deaths}
 }
 if(k==='rush'){
  q.profile.skillReady[0]=time
  swordArt.sound(q,'q-ready')
 }
 if(k==='q'||k==='rush'||k==='throw'){
  target.swordFlash={at:time,gold:k!=='q',angle:q.a}
  swordArt.sound(q,{q:'q-cut',rush:'e-stab',throw:'e-mark'}[k])
  if(q===p)refreshActiveHud()
 }
}
function swordBegin(q,m,target){
 const rush=Boolean(target)
 q.activeMove=rush?{...m,blade:'rush',target,deaths:target.profile.deaths,damage:CLASS_BASE_STATS.assassin.combo[2]*2/3,basicDamageMult:0,scaleBasic:true,impact:Infinity,projectileRange:0,duration:.66}:{...m,ownerDeaths:q.profile.deaths}
 if(rush){q.swordMark=null;q.dur=.66;q.a=aim(q,target)}
 swordArt.sound(q,rush?'e-rush':m.blade==='q'?'q-dash':'e-throw')
}
function swordQTravel(t){
 const u=clamp((t-10/60)/.25,0,1)
 return 220*u*u*(3-2*u)
}
function swordQActive(q){
 return q.hp&&!q.hit&&q.activeMove?.blade==='q'
}
function swordQTouches(q,o){
 return dist(q,o)<=42*bodyScale(o)+1e-6&&clearPath(q,o)
}
function swordQDue(q,o,dt,frameStart=time){
 if(q===o||!o.hp||!swordQActive(q)||q.contacts.has(o))return null
 const from=q.t,total=swordQTravel(from+dt)-swordQTravel(from)
 if(total<=1e-6)return null
 const moving=swordQActive(o),otherFrom=o.t,otherTotal=moving?swordQTravel(otherFrom+dt)-swordQTravel(otherFrom):0
 const reach=42*bodyScale(o),rooted=q.rootUntil>frameStart,otherRooted=moving&&o.rootUntil>frameStart
 if(dist(q,o)>reach+total+otherTotal+1e-6)return null
 const ax=Math.cos(q.a),ay=Math.sin(q.a),bx=Math.cos(o.a),by=Math.sin(o.a)
 const travel=t=>rooted?0:swordQTravel(from+t)-swordQTravel(from)
 const other=t=>moving&&!otherRooted?swordQTravel(otherFrom+t)-swordQTravel(otherFrom):0
 const pos=(v,x,y,d)=>({x:v.x+x*d,y:v.y+y*d})
 const sep=t=>Math.hypot(o.x+bx*other(t)-q.x-ax*travel(t),o.y+by*other(t)-q.y-ay*travel(t))
 let lo=Math.max(0,10/60-from,o.inv,meleeSliceClock?.expiring.get(o)||0),hi=Math.min(dt,25/60-from)
 if(lo>hi+CONTACT_EPS)return null
 if(sep(lo)>reach+1e-6){
  const n=Math.max(1,Math.ceil((total+otherTotal)/3)),start=lo,end=hi
  let found=false
  for(let i=1;i<=n;i++){
   hi=start+(end-start)*i/n
   if(sep(hi)<=reach+1e-6){found=true;break}
   lo=hi
  }
  if(!found)return null
  for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(sep(mid)>reach)lo=mid;else hi=mid}
 }else hi=lo
 const a=pos(q,ax,ay,travel(hi)),b=pos(o,bx,by,other(hi))
 if(!lancerStraightPath(q,ax,ay,travel(hi),a)||moving&&!lancerStraightPath(o,bx,by,other(hi),b)||!clearPath(a,b))return null
 return hi
}
function advanceSwordQ(q,m,from,to,enemies=null,frameStart=time){
 const start=Math.max(from,m.qThrough||0),total=swordQTravel(to)-swordQTravel(start)
 if(m.qShieldStopped||to<start||total<=1e-7)return
 m.qThrough=to
 let left=total
 while(left>1e-6){
  const d=Math.min(6,left),x=q.x,y=q.y
  shift(q,q.a,d)
  const moved=Math.hypot(q.x-x,q.y-y)
  q.dashDistance+=moved
  left-=d
  strikeBomb(q,38,Math.PI,q.a,clearPath)
  if(enemies)for(const v of enemies){
   if(!v.hp||q.contacts.has(v)||!swordQTouches(q,v))continue
   let lo=start,hi=to
   const distance=total-left-d+moved
   for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(swordQTravel(mid)-swordQTravel(start)<distance)lo=mid;else hi=mid}
   const at=hi-from
   if((meleeSliceClock?.expiring.get(v)||0)>at+CONTACT_EPS)continue
   if(hit(q,v,m,false,true,null,q.act,null,null,0,null,q.contacts,frameStart+at)){
    q.contacts.add(v)
    recordMeleeImmunity(v,at)
   }
   if(m.qShieldStopped)return
  }
  if(moved<d-.01)break
 }
}
function swordShieldContactOrder(plans){
 if(!plans.some(v=>v.swordContact))return plans
 const groups=new Map()
 for(let i=0;i<plans.length;i++){
  const v=plans[i]
  if(!v.swordContact)continue
  let group=groups.get(v.r.token)
  if(!group){group=[];groups.set(v.r.token,group)}
  group.push({v,i,shield:v.contact.shield>time&&Math.cos(v.contact.angle+Math.PI-v.contact.guardAngle)>=.5})
 }
 if(![...groups.values()].some(group=>group.length>1&&group.some(x=>x.shield)))return plans
 const ordered=plans.slice()
 for(const group of groups.values()){
  if(group.length<2||!group.some(x=>x.shield))continue
  const contacts=group.slice().sort((a,b)=>Number(b.shield)-Number(a.shield))
  group.forEach((entry,i)=>ordered[entry.i]=contacts[i].v)
 }
 return ordered
}
function prepareSwordContacts(plans,at){
 const moved=new Set()
 for(const v of plans){
  if(!v.swordContact)continue
  for(const q of [v.r.q,v.o]){
   if(moved.has(q)||!swordQActive(q))continue
   advanceSwordQ(q,q.activeMove,q.t,q.t+at)
   moved.add(q)
  }
 }
 return moved
}
function swordStep(q,enemies,dt){
 const m=q.activeMove,rush=m.blade==='rush',o=m.target
 if(q.t>=q.dur){action(q,1,0,q.a);return}
 if(q.hit)return
 if(rush&&(!o.hp||o.profile.deaths!==m.deaths||!units.includes(o))){q.hit=true;return}
 if(!rush){
  advanceSwordQ(q,m,q.t-dt,q.t,enemies,time-dt)
  if(swordQTravel(q.t)>=220)q.hit=true
  return
 }
 const start=rush?5/60:10/60,span=rush?14/60:.25
 const progress=t=>{const u=clamp((t-start)/span,0,1);return u*u*(3-2*u)}
 let left=(rush?480:220)*(progress(q.t)-progress(q.t-dt))
 while(left>1e-6){
  if(rush)q.a=aim(q,o)
  const d=Math.min(6,left,rush?Math.max(0,dist(q,o)-32):left),x=q.x,y=q.y
  shift(q,q.a,d)
  q.dashDistance+=Math.hypot(q.x-x,q.y-y)
  left-=d
  if(!rush)strikeBomb(q,38,Math.PI,q.a,clearPath)
  for(const v of enemies){
   if((rush&&v!==o)||q.contacts.has(v)||dist(q,v)>(rush?60:42)*bodyScale(v)||!clearPath(q,v))continue
   if(hit(q,v,m,false,true))q.contacts.add(v)
  }
  if(d<1e-6||Math.hypot(q.x-x,q.y-y)<d-.01||rush&&q.contacts.has(o))break
 }
 if(progress(q.t)>=1||rush&&q.contacts.has(o)){
  q.hit=true
  if(rush)swordArt.sound(q,'e-catch')
 }
}
function swordPassing(q){
 return q.activeMove?.blade==='q'&&!q.activeMove.qShieldStopped&&q.t>=10/60&&q.t<25/60
}
