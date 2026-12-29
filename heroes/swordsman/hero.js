const swordHero=registerHero({
 id:'swordsman',name:'Lệnh Hồ Xung',label:'Assassin',tone:'#18ab94',color:'#73ffdb',
 ...classStats('assassin',[
  {duration:21/48,impact:12/48,arc:1.24,kick:68},
  {duration:13/48,impact:6/48,arc:1.39,kick:82},
  {duration:.90,impact:10/48,arc:.7,kick:0,blade:'wave',projectileRange:240,hitboxHalfWidth:22,pierce:true}
 ],{combo:[19,24,26]}),
 skills:[
  {name:'Lưu Ảnh Trảm',hint:'Lướt xuyên 220 đơn vị, gây 100% sát thương đòn đánh cơ bản thứ nhất cho mỗi địch trên đường đi. Hồi 8 giây.',icon:'heroes/swordsman/q.svg',act:2,blade:'q',duration:.72,impact:Infinity,damage:19,basicDamageMult:1,range:220/1.78,arc:.38,kick:0,cooldown:8},
  {name:'Truy Phong Kiếm',hint:'Ném kiếm gây 50% sát thương đòn đánh cơ bản thứ nhất, đánh dấu 3 giây. Nhấn E lần nữa để lao tới, chạm đích gây 21,33 sát thương gốc, tăng theo cấp và hồi ngay Q. Hồi 11 giây.',icon:'heroes/swordsman/e.svg',act:3,blade:'throw',duration:.6,impact:.3,damage:9.5,basicDamageMult:.5,projectileRange:360,speedMult:1.48,hitboxHalfWidth:6,kick:0,cooldown:11}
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
function swordStep(q,enemies,dt){
 const m=q.activeMove,rush=m.blade==='rush',o=m.target
 if(q.t>=q.dur){action(q,1,0,q.a);return}
 if(q.hit)return
 if(rush&&(!o.hp||o.profile.deaths!==m.deaths||!units.includes(o))){q.hit=true;return}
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
 return q.activeMove?.blade==='q'&&q.t>=10/60&&q.t<25/60
}
