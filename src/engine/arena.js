const wild=(()=>{
 const king='mushroom-king',boar='wild-boar',tree='fruit-tree',giant='giant-mushroom',morph='morph-charm',banana='banana-peel',boarTravel=720,boarSpeed=875,boarHp=6,boarRecovery=.6
 const names={magnet:'Nam châm',shield:'Khiên',[banana]:'Vỏ chuối',[giant]:'Nấm khổng lồ',sword:'Kiếm',[morph]:'Bùa biến hình'}
 const swordBaseRange=480,swordRange=q=>swordBaseRange*(jackpot.active(q)?1.5:1)
 const bananaRadius=110,itemDetails={[banana]:'Tầm kích hoạt 110 đv × kích thước địch · Hất tung 0,8s · Tồn tại 25s',sword:()=> 'Tầm ném '+swordRange(p)+' đv · '+(jackpot.active(p)?'22,5':'15')+'% máu tối đa · Dừng ở mục tiêu đầu hoặc tường'}
 const itemTitle=id=>(id==='bomb'?'Bom đại bác':names[id]||'Trống')+(itemDetails[id]?' · '+(typeof itemDetails[id]==='function'?itemDetails[id]():itemDetails[id]):'')
 const ids=Object.keys(names),slot=document.getElementById('pocket'),crown=new Image()
 const primarySlot=document.createElement('span'),reserveSlot=document.createElement('span')
 primarySlot.className='pocket-primary';reserveSlot.className='pocket-reserve'
 crown.src='assets/arena/crown.png'
 let icons,actors=[],drops=[],effects=[],blades=[],traps=[],next=0,owner,loaded=false,itemSound,fruitSound
 let artJob
 function prepareArt(){
  if(icons)return Promise.resolve(icons)
  artJob??=ArenaItems.load().then(data=>icons=data).catch(error=>{artJob=null;throw error})
  return artJob
 }
 prepareArt().catch(()=>{})
 const buffers={}
 function audio(){
  if(loaded||!sfxMaster||sfxMuted||sfxVolume<=.001)return
  loaded=true
  loadArenaItemSounds(sfxCtx,sfxMaster).then(fn=>itemSound=fn).catch(console.warn)
  loadFruitSounds(sfxCtx,sfxMaster).then(fn=>fruitSound=fn).catch(console.warn)
  for(const id of ['snort','charge','gallop','ram','wall','mushroom-hit-1','mushroom-hit-2','mushroom-hit-3'])
   fetch('assets/arena/bosses/sfx/'+id+'.wav').then(r=>r.arrayBuffer()).then(b=>sfxCtx.decodeAudioData(b)).then(b=>buffers[id]=b).catch(console.warn)
 }
 const volume=o=>clamp(1-dist(o,p)/780,0,1)
 function sound(o,id,walking=false,loop=id==='gallop'&&!walking){
  if(!buffers[id]||!volume(o))return
  const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
  src.buffer=buffers[id];gain.gain.value=volume(o)*(walking?.55:o.id===boar?.85:.65)
  if(walking)src.playbackRate.value=.68
  src.connect(gain).connect(sfxMaster);src.loop=loop;src.start()
  return src
 }
 const fruitAudio=o=>id=>{if(volume(o)>.15)fruitSound?.(id)}
 function effect(o,id,event,angle=0){
  effects.push({x:o.x,y:o.y,id,event,angle,t:time})
  if(id===king&&!o.hp)encounterSfx.play('kingDeath',o)
  else if(id===boar||id===king)sound(o,event==='mushroom'?'mushroom-hit-'+(1+Math.floor(audioRandom()*3)):event)
  else itemSound?.(id,event,volume(o))
 }
 const offset=(o,a,d)=>({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d})
 const nearby=(o,a,d)=>{
  for(let i=0;i<12;i++){
   const v=offset(o,a+i*2.4,d*(1-i/15))
   if(safe(v)&&clearPath(o,v))return v
  }
  return {x:o.x,y:o.y}
 }
 function bossNearby(v,self){
  return actors.some(o=>o!==self&&o.hp>0&&!o.remove&&(o.id===king||o.id===boar)&&Math.abs(o.x-v.x)<1200&&Math.abs(o.y-v.y)<800)
 }
 function spot(r,id,nearPlayer=false){
  const candidates=[]
  if(nearPlayer){
   const cx=Math.floor(p.x/T),cy=Math.floor(p.y/T),min=id?Math.max(2,Math.ceil((r+100)/T)):1
   for(let y=cy-7;y<=cy+7;y++)for(let x=cx-7;x<=cx+7;x++){
    if(!valid(x,y)||Math.hypot(x-cx,y-cy)<min||Math.hypot(x-cx,y-cy)>7)continue
    candidates.push(center(y*W+x))
   }
   candidates.sort((a,b)=>dist(a,p)-dist(b,p))
  }
  for(let i=0;i<(nearPlayer?candidates.length:90);i++){
   let v=candidates[i]
   if(!nearPlayer){const x=left+rnd(W-2*left),y=topRow+rnd(H-2*topRow);v=center(y*W+x)}
   if(nearPlayer&&(!clearPath(p,v)||loot.some(m=>cell(m)===cell(v))||crater.on&&actors.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,v))))continue
   if(id==='rex'&&(units.some(q=>q.hp&&dist(q,v)<290)||actors.some(o=>o.id==='rex'&&!o.remove&&dist(o,v)<Math.min(1100,(W-2*left)*T*.28))))continue
   if((id===king||id===boar)&&bossNearby(v))continue
   if(id===king&&units.some(u=>u.hp&&dist(u,v)<arenaBossSize[king].radius+29*bodyScale(u)))continue
   if(tiles[cell(v)]>=5||units.some(u=>dist(u,v)<r+60)||actors.some(u=>dist(u,v)<r+u.r+50)||drops.some(u=>dist(u,v)<55)||items.some(u=>cell(u)===cell(v)))continue
   if(r>30&&Array.from({length:8},(_,k)=>offset(v,k*Math.PI/4,r)).some(z=>!safe(z)))continue
   if(crater.on&&id){
    if(id==='egg'&&!craterEggFits(v,r))continue
    const neutral={...v,id,r}
    if(loot.some(m=>craterCrystalOverlap(neutral,m))||items.some(m=>!m.air&&craterCrystalOverlap(neutral,m)))continue
   }
   return v
  }
 }
 function spawn(id,find=spot){
  const r=id===king?87:id===tree?46:44,v=find(r,id)
  if(!v)return false
  actors.push({...FruitTree.create(v.x,v.y),id,r,hp:id===king?12:id===tree?3:id===boar?boarHp:Infinity,state:'idle',a:0,t:time,until:time+simulationRandom(),ready:time,seen:new Set(),keys:Array.from({length:6},()=>({}))})
  if(id===king){keepGroundReachable();encounterSfx.play('king',v,.58,600,1350)}
  return true
 }
 const lootScales=[1,1/.9,1.6*1.6],buriedPulls=new Map()
 function lootBlocker(m,q){
  if(owner!==units)return null
  const R=arenaBossSize[king].radius
  for(const o of actors){
   if(o.id!==king||!o.hp||o.remove||Math.abs(o.x-m.x)>R+29*lootScales[2]+1||Math.abs(o.y-m.y)>R+29*lootScales[2]+1||!safe(o))continue
   const d=dist(o,m),a=d?aim(o,m):q?aim(o,q):0
   const blocked=s=>{
    const edge=R+29*s+.001
    if(d>=edge)return false
    const base=m.v!==undefined?38*Math.max(1,s*.9):m.duration!==undefined?34:(m.id?32:29)*s
    const extra=q&&supportPickup(m)?q.magnet>time?(jackpot.active(q)?240:160):directPickupBonus(q):0
    if(d+base+extra<edge)return true
    const stand=offset(o,a,edge)
    return !safe(stand)||!clearPath(stand,m)
   }
   if(q?blocked(bodyScale(q)):lootScales.some(blocked))return o
  }
  return null
 }
 function placeGround(m,unique=false){
  const o=lootBlocker(m)
  if(!o)return m
  const fits=v=>safe(v)&&(!unique||tiles[cell(v)]<5&&!items.some(u=>u!==m&&!u.air&&cell(u)===cell(v))&&!loot.some(u=>u!==m&&cell(u)===cell(v))&&!drops.some(u=>u!==m&&cell(u)===cell(v)))&&!lootBlocker({...m,...v})
  const dir=aim(o,m),r=arenaBossSize[king].radius+29*lootScales[2]+1
  for(let i=0;i<32;i++){
   const v=offset(o,dir+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,r)
   if(fits(v)&&clearPath(o,v))return Object.assign(m,v)
  }
  const cx=Math.floor(m.x/T),cy=Math.floor(m.y/T)
  for(let n=0;n<Math.max(W,H);n++)for(let y=Math.max(topRow,cy-n);y<=Math.min(H-topRow-1,cy+n);y++)for(let x=Math.max(left,cx-n);x<=Math.min(W-left-1,cx+n);x++){
   if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==n)continue
   const v=center(y*W+x)
   if(fits(v))return Object.assign(m,v)
  }
  return m
 }
 function keepGroundReachable(zoneChange=false){
  if(owner!==units)return
  const keep=(m,unique)=>{
   if(!safe(m))return
   if(zoneChange){
    if(buriedPulls.has(m))return
    if(m.pulledBy?.hp&&m.pulledBy.magnet>time&&m.pulledAt>=time-.04&&lootBlocker(m)){
     buriedPulls.set(m,{x:m.x,y:m.y});return
    }
   }
   placeGround(m,unique)
  }
  for(const m of loot)keep(m,true)
  for(const m of items)if(!m.air)keep(m,true)
  for(const m of drops)keep(m,true)
  for(const a of actors)if(a.id===tree)for(const f of a.fruit)if(!f.taken)keep(f,false)
 }
 function supply(id){
  const v=spot(18)
  if(v)drops.push(placeGround({...v,id,t:time},true))
 }
 function silence(){
  encounterSfx.stop()
  for(const o of actors)if(o.loop){o.loop.stop();o.loop=null}
 }
 const supplyCounts=[6,5,6,4,5,4],neutralCounts={[king]:4,[boar]:4,[tree]:6}
 function reset(){
  silence()
  herd=null;lastLane=null;nextHerd=herdInterval
  buriedPulls.clear();owner=units;actors=[];drops=[];effects=[];traps=[];blades=[];next=0
  if(matchMode!=='ffa'){if(crater.on)crater.reset(actors,spot,false);return}
  if(crater.on)crater.reset(actors,spot);else for(const [id,n] of Object.entries(neutralCounts))for(let i=0;i<n;i++)spawn(id)
  ids.forEach((id,i)=>{for(let k=0;k<supplyCounts[i];k++)supply(id)})
 }
 function practiceSpawn(id){
  if(matchMode!=='practice'||owner!==units||!p?.hp||crater.held(p))return false
  if(id==='meteor')return crater.practiceMeteor()
  const ground={chicken:0,wine:1,spike:2,bomb:3}
  if(Object.hasOwn(ground,id)||ids.includes(id)){
   if(id==='spike'&&crater.on||drops.length>=24||items.filter(m=>m.practice).length>=24)return false
   const v=spot(18,null,true)
   if(!v||crater.on&&actors.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,v)))return false
   if(Object.hasOwn(ground,id))items.push({...v,kind:ground[id],practice:true})
   else drops.push({...v,id,t:time})
   return true
  }
  if(actors.length>=12)return false
  const find=(r,key)=>spot(r,key,true)
  if(crater.on)return crater.practiceAdd(id,actors,find)
  return [king,boar,tree].includes(id)&&spawn(id,find)
 }
 function state(o,s,d){
  o.loop?.stop();o.loop=null;o.state=s;o.until=time+d;o.t=time
 }
 function damage(o,q){
  if(o.volcanic)return crater.hit(o,q,nearby)
  if(!o.hp)return
  if(q)q.lastCombat=time
  const before=o.hp
  if(o.id===boar){
   encounterSfx.play(o.hp===1?'boarDeath':'boarHit',o,.52)
   o.flash=time+.12
   o.hp--
   if(q)wolfDrain(q,1)
   if(!o.hp){
    state(o,'death',1);o.respawn=time+45
    effects.push({x:o.x,y:o.y,id:boar,event:'defeat',angle:0,t:time})
    const start=o.a+Math.PI/2
    for(const angle of [start,start+Math.PI])items.push(placeGround({...nearby(o,angle,84),kind:0},true))
    const tiers=[0,1,2,1,0]
    tiers.forEach((tier,i)=>{
     const v=nearby(o,start+(i+.5)*2*Math.PI/tiers.length,130)
     loot.push(placeGround({...v,t:time,v:values[tier]}))
    })
   }
   return
  }
  if(o.id===tree){
   FruitTree.hit(o,time,fruitAudio(o),[0,2.1,4.2].map(a=>{const v=nearby(o,a,104);return [v.x-o.x,v.y-o.y]}))
   if(q&&Number.isFinite(before)&&o.hp<before)wolfDrain(q,before-o.hp)
   if(!o.hp){o.respawn=time+35;for(const f of o.fruit)placeGround(f)}
   return
  }
  o.hp--
  if(q&&Number.isFinite(before)&&o.hp<before)wolfDrain(q,before-o.hp)
  effect(o,king,'mushroom')
  state(o,!o.hp?'death':o.hp%3?'hit':'drop',!o.hp?1:o.hp%3?.32:.72)
  if(!o.hp)o.respawn=time+60
  if(o.hp%3===0){
   encounterSfx.play('drop',o,.42)
   const n=o.hp?3+rnd(3):12+rnd(7)
   for(let i=0;i<n;i++)loot.push(placeGround({...nearby(o,i*2*Math.PI/n,85+rnd(116)),t:time,v:values[rnd(o.hp?3:4)]}))
  }
 }
 function targets(){return owner===units?actors:[]}
 const capHeight=106
 function hitZones(o){
  return o.id===king?[o,{x:o.x,y:o.y-capHeight,r:o.r}]:o.id===tree?[o,{x:o.x-40,y:o.y-92,r:55},{x:o.x+41,y:o.y-92,r:53},{x:o.x,y:o.y-130,r:56}]:[o]
 }
 function melee(q,range,arc,a,lap=0,path=clearPath){
  for(const o of targets()){
   const key=o.keys[lap]
   if(!o.hp||q.contacts.has(key)||dist(q,o)>range+(o.id===tree?186:o.r+(o.id===king?capHeight:0)))continue
   if(!hitZones(o).some(z=>{
    const d=dist(q,z)
    if(d>range+z.r)return false
    if(o.id!==king&&z===o)return Math.cos(aim(q,o)-a)>=Math.cos(arc)&&path(q,o)
    if(z!==o&&!safe(z))return false
    const delta=Math.max(0,Math.acos(clamp(Math.cos(aim(q,z)-a),-1,1))-arc)
    const projection=clamp(d*Math.cos(delta),0,range)
    return d*d+projection*projection-2*d*projection*Math.cos(delta)<=z.r*z.r+1e-6&&path(q,z)&&path(q,o)
   }))continue
   q.contacts.add(key);damage(o,q)
  }
 }
 function reveal(q){
  if(q.disguise){q.disguise=false;effect(q,morph,'end')}
 }
 function heal(q,ratio){
  if(!q.hp)return
  const amount=Math.min(maxHp(q)-q.hp,Math.round(maxHp(q)*ratio))
  if(amount>0){applyRecovery(q,q.hp+amount);vfxHeal(q,amount,false)}
 }
 function reward(q,gap,top){
  if(!q.hp)return
  heal(q,(gap>3?.18:gap< -3?.10:.12)+(top?.05:0))
  if(top)q.stamina=Math.min(maxStamina(q),q.stamina+1)
 }
 const canStore=q=>!q.held||(has(q,'resupply')&&!q.heldNext)
 function takeHeld(q){
  const id=q.held
  q.held=q.heldNext||null;q.heldNext=null
  return id
 }
 function dropHeld(q){
  if(owner!==units||!['ffa','practice'].includes(matchMode)||!q.hp||!['shield',banana,'sword',morph].includes(q.held)||!safe(q))return false
  drops.push(placeGround({x:q.x,y:q.y,id:takeHeld(q),t:time+.4}))
  return true
 }
 function clear(q){
  for(const id of [q.held,q.heldNext])if(id&&id!=='bomb')drops.push(placeGround({x:q.x,y:q.y,id,t:time+.4}))
  Object.assign(q,{held:null,heldNext:null,shield:0,large:0,magnet:0,disguise:false,lastCombat:time,landSound:0})
 }
 function block(q,angle,src,ward=q,quiet=false,attacker=src){
  if(crater.held(q)||!(ward.shield>time)||Math.cos(angle-ward.guardAngle)<.5)return false
  if(quiet)return true
  if(attacker?.profile&&attacker!==q)q.duelAt=time
  q.blockedAt=time;effect(offset(q,angle,55),'shield','hit',angle)
  if(src?.hp&&!controlImmuneAt(src))shift(src,aim(q,src),65)
  return true
 }
 function launch(q,a,push,d){
  if(!q.hp||crater.held(q)||q.inv>0||controlImmuneAt(q))return false
  reveal(q);action(q,7,d,a+Math.PI);q.v=push;q.dir=a;q.pendingSkill=null;q.inv=Math.max(q.inv,.3)
  if(q===p)queue=0
  return true
 }
 function lowerShield(q){
  if(!(q.shield>time))return
  q.shield=0
  effect(q,'shield','end',q.guardAngle)
 }
 function itemCue(q,id){itemSound?.(id,'active',volume(q))}
 function use(q,a,reward=null){
  if(crater.held(q))return false
  if(q===p&&q.shield>time){lowerShield(q);return}
  if(q===p&&q.hp&&q.held&&!reward&&q.held!=='bomb'&&q.act>=2&&q.act<=4&&time>=q.stunUntil)globalThis.bonkGuide?.hint('Chờ hết đòn')
  if(!q.hp||(!q.held&&!reward)||q.act!==1||q.shield>time||time<q.stunUntil)return
  if(!reward&&q.held==='bomb')return
  const id=reward||takeHeld(q);reveal(q);jackpot.buff(q,id)
  itemCue(q,id)
  if(id==='shield'){q.shield=time+5;q.guardAngle=a;q.pendingSkill=null;if(q===p)queue=0}
  if(id===morph){q.disguise=true;q.changed=time}
  if(id===giant){q.largeFromE=!!reward;q.large=time+(jackpot.active(q)?4:3);q.launched=new Set()}
  if(id===banana)traps.push({x:q.x,y:q.y,t:time,owner:q,fromSkill:!!reward})
  if(id==='sword')blades.push({x:q.x,y:q.y,owner:q,a,dx:Math.cos(a),dy:Math.sin(a),travel:0,t:time})
 }
 const directPickupBonus=q=>q.magnet>time?0:(has(q,'small_magnet')?20:0)
 const supportPickup=m=>m.kind===undefined||m.kind<2
 function reach(q,m,r){
  const dx=q.x-m.x,dy=q.y-m.y,d2=dx*dx+dy*dy
  const extra=q.magnet>time?(jackpot.active(q)?240:160):(supportPickup(m)?directPickupBonus(q):0)
  return d2<=(r+extra)**2&&clearPath(q,m)
 }
 const accepts=(q,m)=>canStore(q)||m.id==='magnet'
 function collectable(q,m,r,dt){
  if(m.id&&ids.includes(m.id)&&!accepts(q,m))return false
  if(!reach(q,m,r))return false
  const distance=dist(q,m)
  if(distance<=r+(supportPickup(m)?directPickupBonus(q):0))return true
  if(q.magnet<=time)return false
  if(m.pulledAt===time)return false
  const step=Math.min(distance,(420+260*(1-distance/(r+(jackpot.active(q)?240:160))))*dt)
  if(distance){
   const next={x:m.x+(q.x-m.x)*step/distance,y:m.y+(q.y-m.y)*step/distance}
   if(!safe(next))return false
   if(lootBlocker({...m,...next})){
    if(!buriedPulls.has(m))buriedPulls.set(m,{x:m.x,y:m.y})
   }else buriedPulls.delete(m)
   m.x=next.x;m.y=next.y
  }
  m.pulledAt=time;m.pulledBy=q
  return distance-step<=Math.min(12,r)
 }
 function collector(m,radius,dt,eligible,mask=(2**units.length-1)>>>0,attract=true){
  const pocketItem=m.id&&ids.includes(m.id)
  let nearest=null,nearestDist=Infinity,nearestR=0
  for(;mask;mask&=mask-1){
   const i=31-Math.clz32(mask&-mask),q=units[i]
   if(!q?.hp||crater.held(q)||(pocketItem&&!accepts(q,m)))continue
   const r=radius(q,i),dx=q.x-m.x,dy=q.y-m.y,d2=dx*dx+dy*dy
   const direct=r+(attract&&supportPickup(m)?directPickupBonus(q):0)
   if(d2<=direct*direct){if(eligible(q)&&clearPath(q,m))return q;continue}
   if(attract&&q.magnet>time&&d2<nearestDist&&d2<=(r+(jackpot.active(q)?240:160))**2&&eligible(q)&&clearPath(q,m)){
    nearest=q;nearestR=r;nearestDist=d2
   }
  }
  return nearest&&collectable(nearest,m,nearestR,dt)?nearest:null
 }
 function collected(q,m){
  buriedPulls.delete(m)
  if(supportPickup(m)&&directPickupBonus(q))coreBurst('magnet',q,m.x,m.y-8)
  if(q===p&&m.pulledBy===q&&q.magnet>time&&m.pulledAt>=time-.1)itemSound?.('magnet','pull',.65)
 }
 function pickup(q,m){
  if(m.id==='magnet'){q.magnet=time+10;jackpot.buff(q,m.id)}
  else if(!canStore(q))return false
  else if(!q.held)q.held=m.id
  else {q.heldNext=m.id;if(q===p)coreBurst('stock',q)}
  collected(q,m)
  effect(q,m.id,'pickup')
  if(m.id==='magnet')itemCue(q,m.id)
  return true
 }
 function fighter(q,dt){
  if(!q.hp)return
  if(time-(q.lastCombat??0)>=5&&q.hp<maxHp(q)*7/10){
   q.recovery=(q.recovery||0)+maxHp(q)*(has(q,'quick_recovery')?.045:.03)*dt
   const points=Math.floor(q.recovery+1e-9)
   if(points){applyRecovery(q,Math.min(maxHp(q)*7/10,q.hp+points));q.recovery-=points}
  }else q.recovery=0
  if(q.landSound&&time>=q.landSound){itemSound?.(banana,'land',volume(q));q.landSound=0}
  if(q.shield>time)q.guardAngle=q===p?aim(q,touchActive?{x:mouse.x+camX,y:mouse.y+camY}:pointerWorldPoint()):q.guardAngle
  if(q.shield&&time>=q.shield){
   if(q.shieldEndedAt!==q.shield){q.shieldEndedAt=q.shield;effect(q,'shield','end',q.guardAngle)}
   if(time-dt>=q.shield)q.shield=0
  }
  if(q.large&&time>=q.large){q.large=0;effect(q,giant,'end')}
  if(q.large>time)for(const u of units)if(u!==q&&u.hp&&!q.launched.has(u)&&dist(u,q)<=110&&clearPath(q,u)&&launch(u,aim(q,u),145,q.largeFromE?.76:jackpot.resist(u,.76,'item'))){
   markDuel(q,u);reveal(q);q.launched.add(u)
  }
 }
 function blade(s,dt){
  const step=Math.min(swordRange(s.owner)-s.travel,680*dt),wall=arrowWallDistance(s,step)
  let d=Math.min(wall,step),victim
  for(const u of [...units,...actors]){
   if(u===s.owner||!u.hp||u.inv)continue
   const dx=u.x-s.x,dy=u.y-s.y,r=(u.r||29*bodyScale(u))+(jackpot.active(s.owner)?12:0),along=dx*s.dx+dy*s.dy,side=dx*s.dy-dy*s.dx
   if(Math.abs(side)>r)continue
   const chord=Math.sqrt(Math.max(0,r*r-side*side))
   if(along+chord<0)continue
   const entry=Math.max(0,along-chord)
   if(entry<=d){d=entry;victim=u}
  }
  Object.assign(s,offset(s,s.a,d));s.travel+=d
  if(victim?.r)damage(victim,s.owner)
  else if(victim)hit(s.owner,victim,{isItem:true,exact:true,damage:maxHp(victim)*(jackpot.active(s.owner)?.225:.15),kick:0},false,true,null,1,s.a)
  if(victim||wall<=step||s.travel>=swordRange(s.owner)){effect(s,'sword',victim?'hit':'end',s.a);return false}
  return true
 }
 function boarWall(o,limit){
  const dx=Math.cos(o.a),dy=Math.sin(o.a),nose=offset(o,o.a,55)
  let edge=Infinity
  for(const x of [o.x-18,o.x+18])for(const y of [o.y-18,o.y+18]){
   edge=Math.min(edge,arrowWallDistance({x,y,dx,dy},Math.min(limit,edge),true))
   if(!edge)return 0
  }
  for(const side of [0,1,-1]){
   const tip=offset(nose,o.a+side*1.15,side?26:40)
   for(const x of [tip.x-18,tip.x+18])for(const y of [tip.y-18,tip.y+18]){
    edge=Math.min(edge,arrowWallDistance({x,y,dx,dy},Math.min(limit,edge),true))
    if(!edge)return 0
   }
  }
  return edge
 }
 function charge(o,dt){
  if(o.state==='windup'){
   if(time<o.until)return
   state(o,'charge',boarTravel/boarSpeed);o.seen.clear();o.travel=0;sound(o,'charge');o.loop=sound(o,'gallop')
  }
  if(o.state==='charge'){
   const step=Math.min(boarTravel-o.travel,boarSpeed*dt)
   const wall=boarWall(o,step),d=Math.min(step,Number.isFinite(wall)?Math.max(0,wall-1e-5):wall)
   if(wall!==0)for(const u of [...units,...actors,...traps]){
    if(u===o||o.seen.has(u)||u.id===boar||u.hp===0||u.inv||!arenaBossTouches(boar,o.x,o.y,o.a,u.x,u.y,u.r||(u.profile?29*bodyScale(u):15),d)||!splashPath(o,u))continue
    o.seen.add(u)
    if(!u.profile&&!u.r){u.gone=true;state(o,'stun',2);o.ready=o.until+boarRecovery;effect(u,banana,'hit');return}
    if(u.r)damage(u)
    else if(!block(u,o.a+Math.PI)){
     itemDamage(u,Math.round(maxHp(u)*.15),null,"Lợn rừng");launch(u,o.a,310,.7)
    }
    effect(u,boar,'ram',o.a)
   }
   Object.assign(o,offset(o,o.a,d));o.travel+=d
   if(wall<=step){state(o,'stun',2);o.ready=o.until+boarRecovery;effect(offset(o,o.a,55),boar,'wall',o.a);return}
   if(o.travel>=boarTravel||time>=o.until){state(o,'idle',.4);o.ready=time+boarRecovery}
   return
  }
  if(o.state==='stun'&&time<o.until)return
  if(time>=o.ready){
   let best=241,v
   for(const u of units)if(u.hp&&!u.disguise&&tiles[cell(u)]!==5&&dist(o,u)<best&&dist(o,u)<=240&&clearPath(o,u)){v=u;best=dist(o,u)}
   if(v){o.a=aim(o,v);state(o,'windup',.8);sound(o,'snort');return}
  }
  if(time>=o.until){state(o,'walk',1+simulationRandom()*2);o.a=simulationRandom()*6.283}
  if(o.state==='walk'){
   const v=offset(o,o.a,65*dt)
   if(!bossNearby(v,o)&&safe(v)&&safe(offset(v,o.a,85))){
    Object.assign(o,v)
    if(time>=(o.stepAt||0)&&dist(o,p)<560){
     sound(o,'gallop',true)
     o.stepAt=time+2.1
    }
   }
   else o.until=0
  }
 }
 const herdSpeed=800,herdSpan=800,herdInterval=35
 let herd=null,lastLane=null,nextHerd=herdInterval
 function tickHerd(dt){
  if(time>=nextHerd){
   const wave=Math.floor(time/herdInterval),due=wave*herdInterval
   nextHerd=(wave+1)*herdInterval
   if(!herd&&time<240&&p.hp&&time-due<=dt+1e-7){
    const sign=wave%2?1:-1
    const lanes=[-120,0,120].filter(v=>v!==lastLane)
    lastLane=lanes[rnd(lanes.length)]
    const offset=lastLane+rnd(41)-20
    const flank=rnd(2)?1:-1,width=96+rnd(21)
    const viewX=Math.round(clamp(p.x-600,-80,W*T-1120)),viewY=Math.round(clamp(p.y-400,-80,H*T-720))
    const margin=width+arenaBossSize[boar].radius
    const low=Math.max(viewY+margin,topRow*T+margin),high=Math.min(viewY+800-margin,(H-topRow)*T-margin)
    const x=viewX+600-sign*herdSpan,y=low<=high?clamp(p.y+offset,low,high):viewY+400
    const rows=[0,flank*width,-flank*width,rnd(31)-15,flank*(width-rnd(16)),flank*(rnd(16)-width)]
    const delays=[0,.18+simulationRandom()*.1,.39+simulationRandom()*.1,.78+simulationRandom()*.08,1+simulationRandom()*.1,1.25+simulationRandom()*.1]
    herd={x,y,sign,width,start:time+1.3,runners:rows.map((dy,i)=>({
     id:boar,x,y:y+dy,a:sign>0?0:Math.PI,delay:delays[i],seen:new Set()
    }))}
    sound({id:boar,x:p.x,y},'snort')
   }
  }
  if(!herd)return
  const {start,sign,x,runners}=herd
  let active=false
  for(const o of runners){
   const t=time-start-o.delay
   if(t<0){active=true;continue}
   if(o.done)continue
   const travel=Math.min(2*herdSpan,t*herdSpeed),from=o.x
   o.x=x+sign*travel
   o.done=travel>=2*herdSpan
   active||=!o.done
   if(o.delay===0&&t<dt)sound({id:boar,x:herd.x+sign*herdSpan,y:o.y},'charge')
   if(!o.sounded&&dist(o,p)<520){
    o.sounded=true
    if(!herd.hooves){herd.hooves=true;encounterSfx.play('hooves',o,.84,1200,1600)}
   }
   for(const q of units){
    if(!q.hp||q.inv>0||q.act===7||o.seen.has(q))continue
    if(!arenaBossTouches(boar,from,o.y,o.a,q.x,q.y,29*bodyScale(q),Math.abs(o.x-from)))continue
    o.seen.add(q)
    if(block(q,o.a+Math.PI))continue
    const before=q.hp,side=Math.sin(aim(o,q)-o.a)>=0?1:-1
    itemDamage(q,Math.round(maxHp(q)*.1),null,'Đàn lợn rừng')
    if(q.hp>=before)continue
    launch(q,o.a+side*Math.PI/2,165*(has(q,'resolve')?.7:1),.7)
    effect(q,boar,'ram',o.a)
   }
  }
  if(!active)herd=null
 }
 function drawHerd(){
  if(!herd)return
  const t=time-herd.start
  const tail=t<0?0:herd.runners.reduce((min,o)=>o.done?min:Math.min(min,herd.sign*(o.x-herd.x)),2*herdSpan)
  g.save()
  g.globalAlpha=t<0?(vfxReducedMotion?.5:.45+.17*Math.cos(4*Math.PI*t)):.15
  g.fillStyle='#bb091c'
  const size=arenaBossSize[boar],r=size.radius+29*bodyScale(p),pad=size.halfSegment+r
  g.fillRect(herd.x+herd.sign*(tail-pad),herd.y-herd.width-r,herd.sign*(2*herdSpan-tail+2*pad),2*(herd.width+r))
  g.restore()
  if(t<0)return
  for(const o of herd.runners){
   const age=t-o.delay
   if(age<0||o.done||Math.abs(o.x-camX-600)>850||Math.abs(o.y-camY-400)>620)continue
   drawSizedBoss(g,boar,'charge',age/.32%1,o.x,o.y,o.a,age)
  }
 }
 function tick(dt){
  if(owner!==units)return
  audio()
  for(const [m,last] of buriedPulls)if(!m.pulledBy?.hp||!(m.pulledBy.magnet>time)||m.pulledAt<time-dt-1e-7){
   if(safe(m)&&lootBlocker(m)){if(safe(last)&&!lootBlocker({...m,...last}))Object.assign(m,last);else placeGround(m)}
   buriedPulls.delete(m)
  }
  for(const q of units)fighter(q,dt)
  effects=effects.filter(e=>time-e.t<.5)
  blades=blades.filter(s=>blade(s,dt))
  traps=traps.filter(m=>{
   if(m.gone||time-m.t>25||!safe(m))return false
   const u=units.find(q=>q!==m.owner&&q.hp&&!q.inv&&dist(q,m)<bananaRadius*bodyScale(q)&&clearPath(q,m))
   if(!u)return true
   const base=jackpot.active(m.owner)?1.2:.8,d=m.fromSkill?base:jackpot.resist(u,base,'item');effect(m,banana,'hit');if(launch(u,u.a,0,d)){markDuel(m.owner,u);u.landSound=time+d};return false
  })
  if(matchMode!=='ffa'&&matchMode!=='practice')return
  if(crater.on)crater.tick(dt,actors,spot,launch,matchMode==='ffa');else if(matchMode==='ffa')tickHerd(dt)
  for(const o of actors){
   if(o.volcanic)continue
   if(matchMode==='ffa'&&o.id===boar&&time>=240){o.loop?.stop();o.remove=true;continue}
   if(o.id===king&&!o.hp&&time<o.respawn)continue
   if(!safe(o)){o.loop?.stop();o.remove=true;continue}
   if(o.id===boar&&o.hp)charge(o,dt)
   else if(o.id===tree){
    FruitTree.update(o,time,fruitAudio(o))
    for(const f of o.fruit)if(f.landed&&!f.taken&&time-f.start<15){
     const q=collector(f,()=>34,dt,q=>q.hp<maxHp(q))
     if(q){const before=q.hp;if(FruitTree.collect(f,q,maxHp(q),time,fruitAudio(o))){battleRecord(q).healing+=q.hp-before;collected(q,f)}}
    }
    o.fruit=o.fruit.filter(f=>time-f.start<15)
   }else if(o.hp&&o.state!=='idle'&&time>=o.until)state(o,'idle',Infinity)
   if(!o.hp&&time>=o.respawn)o.remove=true
  }
  actors=actors.filter(o=>!o.remove)
  if(matchMode==='ffa'&&time>=next){
   next=time+1
   for(const [id,n] of [[king,Math.ceil(neutralCounts[king]*area()/(W*H))],[tree,Math.max(1,Math.ceil(neutralCounts[tree]*area()/(W*H)))],[boar,time<240?neutralCounts[boar]:0]]){
    const list=actors.filter(o=>o.id===id)
    if(!crater.on&&list.length<n)spawn(id)
   }
   const missing=ids.filter((id,i)=>drops.filter(m=>m.id===id).length<Math.ceil(supplyCounts[i]*area()/(W*H)))
   if(missing.length)supply(missing[rnd(missing.length)])
  }
  drops=drops.filter(m=>{
   if(!safe(m))return false
   if(time<m.t)return true
   const q=collector(m,q=>32*bodyScale(q),dt,()=>true)
   if(!q&&p.hp&&!accepts(p,m)&&Math.hypot(p.x-m.x,p.y-m.y)<=32*bodyScale(p)+directPickupBonus(p)&&clearPath(p,m))globalThis.bonkGuide?.contact(m,true)
   return !q||!pickup(q,m)
  })
 }
 function spawnHazard(point,radius=29,q=null){
  if(owner!==units)return 0
  let danger=0
  for(const t of traps)if(t.owner!==q&&!t.gone&&time-t.t<25&&dist(t,point)<bananaRadius*Math.max(1,radius/29)+18&&clearPath(t,point))danger++
  for(const o of actors){
   if(o.volcanic&&!o.remove&&['rex','vent','pool','rock'].includes(o.id)&&dist(o,point)<radius+o.r+60)danger++
   if(!o.hp||o.remove||!safe(o))continue
   if(o.id===king&&dist(o,point)<arenaBossSize[king].radius+radius+42)danger++
   if(o.id!==boar)continue
   const travel=o.state==='windup'?boarTravel:o.state==='charge'?Math.max(0,boarTravel-o.travel):0
   if(dist(o,point)<arenaBossSize[boar].detect+radius||arenaBossTouches(boar,o.x,o.y,o.a,point.x,point.y,radius,travel)&&clearPath(o,point))danger++
  }
  for(const s of blades)if(s.owner!==q&&spawnRayNear(s,point,radius,Math.min(swordRange(s.owner)-s.travel,340)))danger++
  return danger
 }
 function activeKing(o){return o.id===king&&o.hp>0&&!o.remove&&safe(o)}
 function kingFits(q,point=q){
  if(owner!==units||!q.profile)return true
  const r=arenaBossSize[king].radius+29*bodyScale(q)
  return !actors.some(o=>activeKing(o)&&Math.hypot(point.x-o.x,point.y-o.y)<r-1e-7)
 }
 function kingContact(q,from,to){
  if(owner!==units||!q.profile)return null
  const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)
  if(d<=1e-9)return null
  const ux=dx/d,uy=dy/d,r=arenaBossSize[king].radius+29*bodyScale(q)
  let nearest=null,limit=d
  for(const o of actors){
   if(o.id!==king||!o.hp||o.remove||Math.abs(o.x-from.x)>r+d||Math.abs(o.y-from.y)>r+d||!safe(o))continue
   const x=o.x-from.x,y=o.y-from.y,along=x*ux+y*uy,cross=x*uy-y*ux
   if(along<=1e-9)continue
   const disc=r*r-cross*cross
   if(disc<=1e-8)continue
   const entry=Math.max(0,along-Math.sqrt(disc))
   if(entry<limit-1e-9){nearest=o;limit=entry}
  }
  return nearest?{o:nearest,distance:limit}:null
 }
 function stopAtKing(q,x,y,slide,walking){
  if(owner!==units||!q.profile||!q.hp||!units.includes(q))return
  const from={x,y},dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy)
  const hit=kingContact(q,from,q)
  if(!hit)return
  const t=Math.max(0,hit.distance-1e-4)/d
  q.x=x+dx*t;q.y=y+dy*t
  if(!safe(q)){q.x=x;q.y=y;return}
  if(!slide)return
  const sx=q.x,sy=q.y,nx=sx-hit.o.x,ny=sy-hit.o.y,r=Math.hypot(nx,ny)
  if(r<=1e-8)return
  const ux=nx/r,uy=ny/r,vx=dx*(1-t),vy=dy*(1-t),inward=Math.min(0,vx*ux+vy*uy)
  const tx=vx-inward*ux,ty=vy-inward*uy,length=Math.hypot(tx,ty)
  if(length<=1e-8)return
  const candidate={x:sx+tx,y:sy+ty},next=kingContact(q,{x:sx,y:sy},candidate),u=next?Math.max(0,next.distance-1e-4)/length:1
  q.x=sx+tx*u;q.y=sy+ty*u
  if(!safe(q)||!safe({x:(q.x+sx)/2,y:(q.y+sy)/2})){q.x=sx;q.y=sy;return}
  if(walking){
   slidePastBoar(q,sx,sy)
   if(!safe(q)||kingContact(q,{x:sx,y:sy},q)){q.x=sx;q.y=sy}
  }
 }
 function kingWaypoint(q,goal,b){
  if(owner!==units||!q.profile||!q.hp||!goal)return null
  const hit=kingContact(q,q,goal)
  if(!hit){b.kingBypass=null;return null}
  const o=hit.o,r=arenaBossSize[king].radius+29*bodyScale(q)
  if(dist(o,goal)<=r+1)return null
  const a=aim(o,q),target=aim(o,goal),between=Math.atan2(Math.sin(target-a),Math.cos(target-a))
  const preferred=b.kingBypass?.o===o?b.kingBypass.side:(Math.abs(Math.sin(target-a))<1e-7?(b.side||1):Math.sign(between)||1)
  for(const side of [preferred,-preferred])for(const turn of [.40,.25,.65,.90]){
   const angle=a+side*turn,point={x:o.x+Math.cos(angle)*(r+28),y:o.y+Math.sin(angle)*(r+28)}
   if(!safe(point)||!clearPath(q,point)||kingContact(q,q,point))continue
   b.kingBypass={o,side}
   return point
  }
  return null
 }
 function slidePastBoar(q,x,y){
  if(owner!==units||!['ffa','practice'].includes(matchMode)||!q.hp||q.act!==1||q.shield>time)return
  const {halfSegment,radius}=arenaBossSize[boar]
  for(const o of actors){
   if(o.id!==boar||!o.hp||o.state==='charge'||Math.abs(q.x-o.x)>200||Math.abs(q.y-o.y)>200)continue
   const limit=radius+29*bodyScale(q)
   const ux=Math.cos(o.a),uy=Math.sin(o.a)
   const along=clamp((x-o.x)*ux+(y-o.y)*uy,-halfSegment,halfSegment)
   const dx=x-o.x-along*ux,dy=y-o.y-along*uy,d=Math.hypot(dx,dy)
   if(d<1e-6||d>=limit+Math.hypot(q.x-x,q.y-y))continue
   const inward=((x-q.x)*dx+(y-q.y)*dy)/d-Math.max(0,d-limit)
   if(inward<=0)continue
   q.x+=dx*inward/d;q.y+=dy*inward/d
   if(!safe(q)){q.x=x;q.y=y}
  }
 }
 function botGoal(q,consider){
  if(owner!==units)return
  for(const m of drops)if(accepts(q,m))consider(m,1.8)
  for(const o of actors){
   if(o.id==='egg'&&q.hp<maxHp(q)*.85){
    if(o.food)consider(o,3)
    else if(o.hp&&dist(q,o)<445&&!actors.some(r=>r.id==='rex'&&r.hp&&dist(r,o)<650))consider(o,2,true)
   }
   if(o.id===king&&o.hp&&(q.profile.level<15||q.profile.reserveXp<150))consider(o,2.5,true)
   if(o.id===tree&&q.hp<maxHp(q)*.8){
    if(o.hp)consider(o,2,true)
    for(const f of o.fruit)if(f.landed&&!f.taken)consider(f,4)
   }
  }
 }
 function ai(q,b,rival,dt){
  if(owner!==units)return false
  const risk=actors.find(o=>o.id===boar&&o.hp&&['windup','charge'].includes(o.state)&&arenaBossTouches(boar,o.x,o.y,o.a,q.x,q.y,32,340)&&clearPath(o,q))
  if(risk&&botSidestep(q,b,risk,dt))return true
  if(!risk){
   b.boar=null
   if(time<b.boarExitUntil&&b.boarExit&&botLane(q,b.boarExit,b)){botWalk(q,b,b.boarExit,dt);return true}
  }
  if(botMorph(q,b,rival,dt))return true
  if(botItem(q,b,rival))return true
  if(!risk&&botLure(q,b,rival,actors,dt))return true
  if(!rival&&(b.cover||b.brush))return false
  const o=b.goal
  if(o?.id===king&&(!o.hp||o.hp!==b.kingHp&&b.king===o&&o.hp%3===0)){
   b.gatherUntil=time+1.4;b.goal=null;b.surveyAt=0;b.king=null
   return false
  }
  if(!rival&&o?.r&&o.hp&&clearPath(q,o)){
   if(o.id===king){b.king=o;b.kingHp=o.hp}
   const move=basicKit(q)[time>q.until?0:q.combo]
   const reach=move.projectileRange ? .9*move.projectileRange : move.range*1.78*bodyScale(q)*.9
   const point=hitZones(o).find(z=>dist(q,z)<=z.r+reach&&safe(z)&&clearPath(q,z))
   if(!point)return false
   if(time>=q.next){attack(q,aim(q,point));q.next=time+q.dur+.06}
   return true
  }
  return false
 }
 function art(id,event,o,t,opt={}){
  if(icons)ArenaItems.draw(g,icons,id,event,o.x,o.y,t,opt)
 }
 const boarLightLayers=new Map()
 function boarLight(o,progress,t){
  const size=o.state==='charge'?768:320
  if(!boarLightLayers.has(size)){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=size
   boarLightLayers.set(size,canvas.getContext('2d'))
  }
  const ctx=boarLightLayers.get(size),x=Math.floor(o.x)-size/2,y=Math.floor(o.y)-size/2
  ctx.clearRect(0,0,size,size)
  drawSizedBoss(ctx,boar,o.state,progress,o.x-x,o.y-y,o.a,t)
  g.filter='brightness(1.7)'
  g.drawImage(ctx.canvas,x,y)
 }
 function ground(){
  drawHerd()
  for(const o of actors)if(o.id===boar&&o.hp&&!o.remove&&o.state==='windup')globalThis.bonkGuide?.windup(o,boarTravel,boarWall)
  const onscreen=o=>Math.abs(o.x-camX-600)<835&&Math.abs(o.y-camY-400)<700
  for(const m of drops)if(onscreen(m))art(m.id,'idle',m,Math.max(0,time-m.t))
  for(const m of traps)if(onscreen(m))art(banana,'active',m,time-m.t)
  for(const o of actors){
   if(o.volcanic){crater.draw(o);continue}
   if(!onscreen(o))continue
   if(o.id===tree){FruitTree.draw(g,o,time);continue}
   const t=time-o.t
   if(!o.hp&&(o.id===boar||t>1))continue
   const progress=['idle','walk','charge','stun'].includes(o.state)?t/(o.state==='idle'?1.2:o.state==='charge'?.32:.72)%1:Math.min(1,t/(o.until-o.t))
   g.save()
   if(o.id===boar&&o.flash>time)boarLight(o,progress,t)
   else drawSizedBoss(g,o.id,o.state,progress,o.x,o.y,o.a,t)
   g.restore()
   if(o.id===boar)for(let i=0;i<boarHp;i++){
    const x=Math.round(o.x)+(i-boarHp/2)*16,y=Math.round(o.y)-147
    g.fillStyle='#342537';g.fillRect(x,y,16,12)
    g.fillStyle=i<o.hp?'#ff7652':'#615164';g.fillRect(x+1,y+2,14,8)
   }
   if(o.id===king&&o.hp)healthSegments(o.x,o.y-255,o.hp,12)
  }
 }
 function overlay(){
  for(const q of units)jackpot.overlay(q)
  jackpot.paint()
  for(const s of blades)if(inView(s,220))art('sword','active',{x:s.x,y:s.y-30},time-s.t,{angle:s.a,travel:s.travel,scale:jackpot.active(s.owner)?1.6:1})
  for(const u of units)if(u.hp&&(u===p||visible(u,p))){
   if(u.shield>time&&inView(u,200))art('shield','active',u,time-u.shield+5,{angle:u.guardAngle,sinceBlock:time-(u.blockedAt??-10)})
  }
  for(const e of effects){
   if(!inView(e,380))continue
   if(e.id===king||e.id===boar){
    if(time-e.t<(e.event==='wall'||e.event==='defeat'?.48:.28))drawSizedBossImpact(g,e.id,e.event,e.x,e.y,time-e.t,e.angle)
   }else if(time-e.t<.42)art(e.id,e.event,e,time-e.t,{angle:e.angle})
  }
  const dual=has(p,'resupply'),guarding=p.shield>time,control=p.held==='bomb'?skillHotkeys[1]:touchActive?'Đồ':'Chuột phải'
  const hasPocket=matchMode==='ffa'||matchMode==='practice'&&!previewRank
  if(slot.hidden===hasPocket)slot.hidden=!hasPocket
  if(slot.classList.contains('two-slots')!==dual){
   slot.classList.toggle('two-slots',dual)
   slot.replaceChildren(...(dual?[primarySlot,reserveSlot]:[]))
   delete slot.dataset.id;slot.style.backgroundImage='none';slot.title=''
  }
  if(dual){
   const first=p.held||'',second=p.heldNext||''
   pocketSlot(primarySlot,first,first==='bomb'?control:guarding?'Hủy '+Math.ceil(p.shield-time)+'s':'Dùng',guarding?'Khiên đang giơ · Hạ khiên trước · Ô đầu: '+(first==='bomb'?'Bom đại bác':names[first]||'Trống'):'Ô dùng: '+itemTitle(first)+' · '+control)
   pocketSlot(reserveSlot,second,'Kế tiếp','Ô dự trữ: '+itemTitle(second)+' · Chờ đến lượt')
   return
  }
  const id=guarding?'shield':p.held||(p.disguise?morph:'')
  const swordBoost=id==='sword'&&jackpot.active(p)?'boosted':'normal'
  if(slot.dataset.id!==id||slot.dataset.swordBoost!==swordBoost){
   slot.dataset.id=id;slot.dataset.swordBoost=swordBoost;slot.style.backgroundImage=id?'url(assets/arena/'+id+'.png)':'none'
   slot.title=(id?itemTitle(id):'Ô vật phẩm')+' · '+control
  }
  const label=guarding?'Hủy · '+Math.ceil(p.shield-time)+'s':control
  if(slot.textContent!==label)slot.textContent=label

 }
 function pocketSlot(el,id,label,title){
  if(el.dataset.id!==id){el.dataset.id=id;el.style.backgroundImage=id?'url(assets/arena/'+id+'.png)':'none'}
  if(el.textContent!==label)el.textContent=label
  if(el.title!==title){el.title=title;el.setAttribute('aria-label',title)}
 }
 function body(q){
  if(!q.hp)return false
  if(q.disguise&&jackpot.active(q)){jackpot.disguise(q);return true}
  if(q.disguise&&icons){art(morph,'active',q,time-q.changed,{foliage});return true}
  if(q.large>time)art(giant,'active',q,time-q.large+(jackpot.active(q)?4:3),{radius:110})
  if(q.magnet>time)art('magnet','active',q,time-q.magnet+10,{radius:(jackpot.active(q)?240:160)+38*Math.max(1,bodyScale(q)*.9)})
  return false
 }
 function guidance(){globalThis.bonkGuide?.draw(actors,boarTravel,boarWall,activeKing,herd)}
 function healthSegments(x,y,hp,count,width=12){
  const left=Math.round(x-count*width/2)
  y=Math.round(y)
  g.fillStyle='#342537';g.fillRect(left,y,width*count,12)
  for(let i=0;i<count;i++){
   g.fillStyle=i<hp?'#ffc548':'#615164'
   g.fillRect(left+i*width+1,y+2,width-2,8)
  }
 }
 function radarMarks(s){
  for(const o of actors)if(o.hp&&o.id===boar){
   const x=o.x*s/T,y=o.y*s/T
   g.fillStyle='#422718';g.fillRect(x-3,y-3,6,6)
   g.fillStyle='#ffd568';g.fillRect(x-2,y-2,4,4)
  }
  if(crater.on)crater.radar(s)
  for(const o of actors)if(o.hp&&o.id===king){
   g.fillStyle='#ff6842';g.beginPath();g.arc(o.x*s/T,o.y*s/T,3,0,7);g.fill()
  }
  for(const q of units)if(q.hp&&leads(q)&&(q===p||visible(q,p))&&crown.naturalWidth)g.drawImage(crown,q.x*s/T-9,q.y*s/T-18,18,18)
 }
 return {healthSegments,guidance,swordRange,takeHeld,itemCue,audio,prepareArt,reset,practiceSpawn,silence,pickup,tick,melee,targets,hitZones,damage,heal,reward,clear,dropHeld,block,lowerShield,reveal,reach,directPickupBonus,collectable,collector,collected,slidePastBoar,stopAtKing,kingFits,kingWaypoint,spawnHazard,placeGround,lootBlocker,keepGroundReachable,use,ground,overlay,body,radarMarks,botGoal,ai}
})()
