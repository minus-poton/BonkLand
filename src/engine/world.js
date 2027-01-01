function placeEntrants(){
 const pool=[],hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell));
 if(matchMode==='practice'&&units.length){
  const cx=Math.floor(W/2),cy=Math.floor(H/2);
  for(let y=Math.max(0,cy-3);y<=Math.min(H-1,cy+3);y++)for(let x=Math.max(0,cx-4);x<=Math.min(W-1,cx+4);x++)tiles[y*W+x]=0;
  mapTerrain();
  for(let i=items.length-1;i>=0;i--)if(Math.abs(items[i].x-(cx+.5)*T)<360&&Math.abs(items[i].y-(cy+.5)*T)<260)items.splice(i,1);
  const start=center(cy*W+cx);
  Object.assign(units[0],start,{a:0});
  const fixed=[[170,0],[235,-88],[235,88]];
  const placed=[units[0]];
  for(let idx=1;idx<units.length;idx++){
   const q=units[idx];
   if(idx<=fixed.length){
    Object.assign(q,{x:start.x+fixed[idx-1][0],y:start.y+fixed[idx-1][1],a:Math.PI});
    bound(q);placed.push(q);continue;
   }
   let pos=null;
   for(let tries=0;tries<80;tries++){
    const ang=simulationRandom()*Math.PI*2,rad=280+simulationRandom()*140;
    const cand={x:start.x+Math.cos(ang)*rad,y:start.y+Math.sin(ang)*rad};
    if(!safe(cand)||placed.some(o=>dist(o,cand)<72))continue;
    pos=cand;break;
   }
   if(!pos)for(let i=0;i<tiles.length;i++)if(tiles[i]<5&&valid(i%W,Math.floor(i/W))){const cand=center(i);if(safe(cand)&&placed.every(o=>dist(o,cand)>=72)){pos=cand;break}}
   if(pos){Object.assign(q,pos,{a:Math.PI});bound(q);placed.push(q)}
  }
  return;
 }
 for(let i=0;i<tiles.length;i++)if(tiles[i]<5&&!hazards.has(i)&&valid(i%W,Math.floor(i/W)))pool.push(i);
 for(let i=pool.length-1;i>0;i--){const j=rnd(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 const placed=[];
 for(let uIdx=0;uIdx<units.length;uIdx++){
  const q=units[uIdx];
  let pick=-1;
  if(uIdx>0){
   for(let k=0;k<pool.length;k++){
    const pos=center(pool[k]);
    if(!safe(pos))continue;
    if(placed.every(o=>dist(o,pos)>=(o===units[0]?440:220))){pick=k;break}
   }
  }
  if(pick<0){
   for(let k=0;k<pool.length;k++){
    const pos=center(pool[k]);
    if(!safe(pos))continue;
    if(placed.every(o=>dist(o,pos)>=29*(bodyScale(o)+bodyScale(q)))){pick=k;break}
   }
  }
  if(pick>=0){
   const pos=center(pool[pick]);
   pool.splice(pick,1);
   Object.assign(q,pos);
   placed.push(q);
  }
 }
}
const cell=q=>Math.floor(q.y/T)*W+Math.floor(q.x/T)
const center=i=>({x:(i%W+.5)*T,y:(Math.floor(i/W)+.5)*T})
const valid=(x,y)=>x>=left&&x<W-left&&y>=topRow&&y<H-topRow&&tiles[y*W+x]!==6
const visible=(q,other)=>!q.disguise&&!(time<(q.pokerStealthUntil||0))&&(tiles[cell(q)]!==5||cell(q)===cell(other))
const quakeZones=[]
function quakeZoneReach(z,angle){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 let r=z.radius
 for(const x of [-18,18])for(const y of [-18,18]){
  r=Math.min(r,arrowWallDistance({x:z.x+x,y:z.y+y,dx,dy},r,true))
 }
 return r
}
function quakeTerrainPath(q,o,r=dist(q,o)){
 return safe(q)&&safe(o)&&(r<=1e-9||r<=quakeZoneReach({x:q.x,y:q.y,radius:r},aim(q,o))+1e-7)
}
function quakeFootprint(q,move){
 return {x:q.x,y:q.y,angle:q.a,arc:move.arc,radius:move.range*1.78*bodyScale(q)*(has(q,'jungle_quake_wide')?1.25:1)}
}
function quakeZoneContains(z,point){
 const dx=point.x-z.x,dy=point.y-z.y,r=Math.hypot(dx,dy)
 if(r>=z.radius)return false
 if(r>1e-9&&(dx*Math.cos(z.angle)+dy*Math.sin(z.angle))/r<Math.cos(z.arc)-1e-9)return false
 return quakeTerrainPath(z,point,r)
}
function quakeZoneImpact(q,move,at=time){
 if(q.profile.heroClass===jungleFrontHero&&has(q,'jungle_quake_zone')&&safe(q)){
  const z={...quakeFootprint(q,move),owner:q.profile,at,expiresAt:at+2}
  const prior=quakeZones.findIndex(v=>v.owner===z.owner)
  if(prior>=0)quakeZones[prior]=z
  else quakeZones.push(z)
 }
 vfxSlam(q,move)
}
function quakeSlowAt(q,point=q){
 return quakeZones.some(z=>z.owner!==q.profile&&time>=z.at&&time<z.expiresAt&&quakeZoneContains(z,point))
}
function quakeWalkFactor(q,heading,dt=0){
 if(!q.hp||!Number.isFinite(heading)||!quakeZones.length)return 1
 if(!(dt>0))return quakeSlowAt(q)?(jackpot.active(q)?.85:.7):1
 const start=time-dt,intervals=[]
 for(const z of quakeZones){
  if(z.owner===q.profile||z.expiresAt<=start||z.at>=time||!quakeZoneContains(z,q))continue
  intervals.push([Math.max(start,z.at),Math.min(time,z.expiresAt)])
 }
 if(!intervals.length)return 1
 intervals.sort((a,b)=>a[0]-b[0])
 let covered=0,end=start
 for(const [a,b] of intervals){covered+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}
 return 1-(jackpot.active(q)?.15:.3)*Math.min(1,covered/dt)
}
function pruneQuakeZones(){
 if(quakeZones.length)for(const q of units)if(q.hp&&jackpot.active(q)&&quakeSlowAt(q))q.duelAt=time
 for(let i=quakeZones.length-1;i>=0;i--)if(time>=quakeZones[i].expiresAt||!safe(quakeZones[i]))quakeZones.splice(i,1)
}

function spawnItem(kind,near,initial=false){const neutrals=!initial&&crater.on?wild.targets():null;for(let j=0;j<30;j++){let x=near?Math.floor(near.x/T)+rnd(13)-6:left+rnd(W-2*left),y=near?Math.floor(near.y/T)+rnd(9)-4:topRow+rnd(H-2*topRow),m={...center(y*W+x),kind};if(valid(x,y)&&tiles[y*W+x]<5&&safe(m)&&!items.some(v=>cell(v)===cell(m))&&!loot.some(v=>cell(v)===cell(m))&&!neutrals?.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,m))){items.push(initial?m:wild.placeGround(m,true));return}}}
function itemDamage(q,n,owner,source="Bẫy gai"){if(!q.hp||q.inv||crater.held(q)&&source!=="T-Rex ngoạm")return;if(source!=="T-Rex ngoạm"&&jackpot.absorb(q))return
if(source==='Bẫy gai'||source==='Bom')n=Math.round(jackpot.resist(q,n,'item'))
if(owner&&owner!==q){hit(owner,q,{damage:n,kick:0,isItem:true},false,true);return}q.lastCombat=time;wild.reveal(q);const dealt=Math.min(q.hp,n);q.hp-=dealt;if(dealt>0&&q.pokerStealthUntil>time)q.pokerStealthUntil=0;recordDamage(q,null,dealt,source);q.hitFlash=time+.14;vfxHit(q,q,dealt,{angle:q.a,isTrap:true});if(!q.hp){q.assistHits.clear();q.profile.deaths++;action(q,7,.76,q.a);q.dir=q.a;q.v=0;q.dead=time+1.2;recordElimination(q,null);vfxKill(q,null);kda();syncFfaHeader(true);spill(q);loseLevel(q);if(q===p){queue=0;showChoices()}}}
function blast(m){const radius=m.boost?120:80;if(m.boost)jackpot.explode(m);for(const o of wild.targets())if(dist(o,m)<=radius+o.r&&clearPath(o,m))wild.damage(o,m.owner);bursts.push({x:m.x,y:m.y,t:time});vfxExplosion(m.x,m.y);for(const q of units)if(q.hp&&dist(q,m)<=radius&&!wild.block(q,aim(q,m),null,q,false,m.owner))itemDamage(q,m.boost?60:40,m.owner,m.fromSkill?"Bom từ E":"Bom")}
function strikeBomb(q,range,arc,angle,path=clearPath){if(q.act!==8)wild.melee(q,range,arc,angle,0,path);redirectBomb(q,range,arc,angle,path)}
function bombSweepTouches(q,m,range,arc,angle){
 const d=dist(q,m),radius=m.primed?48:15
 if(d>range+(m.primed?radius:0))return false
 if(d<=radius)return true
 const delta=Math.max(0,Math.acos(clamp(Math.cos(aim(q,m)-angle),-1,1))-arc)
 const projection=clamp(d*Math.cos(delta),0,range)
 return d*d+projection*projection-2*d*projection*Math.cos(delta)<=radius*radius+1e-6
}
function redirectBomb(q,range,arc,angle,path=clearPath){for(const m of items)if(m.kind===3&&m.air&&m.lastAction!==q.contacts&&bombSweepTouches(q,m,range,arc,angle)&&path(q,m)){m.lastAction=q.contacts;m.owner=q;m.angle=angle;m.speed=330;m.primed=false;m.age=0;m.flight=.65;vfxPickup(m.x,m.y,'#ffd56e',6,null,sfxWolfTear(q,m))}}
const area=()=>(W-2*left)*(H-2*topRow)
const groundCounts=()=>matchMode==="ffa"?[10,9,crater.on?0:6,5]:[16,14,crater.on?0:10,8]
function refillGround(){
 const missing=groundCounts().map((n,i)=>Math.ceil(n*area()/(W*H))-items.filter(m=>!m.air&&m.kind===i).length)
 const kind=missing.indexOf(Math.max(...missing))
 if(missing[kind]>0)spawnItem(kind)
}
function bombContact(m,dt){
 if(m.primed){m.age=Math.min(m.flight,m.age+dt);return m.age>=m.flight-1e-9}
 const end=Math.min(m.flight,m.age+dt)
 while(m.age<end){
  const next=Math.min(end,m.age<.1?.1:m.age+1/120)
  const x=m.x,y=m.y
  shift(m,m.angle,m.speed*(next-m.age))
  const armed=m.age>=.1
  m.age=next
  if(!armed)continue
  const dx=m.x-x,dy=m.y-y,len=dx*dx+dy*dy
  let first=Infinity
  for(const q of units){
   if(!q.hp||q===m.owner)continue
   const u=q.x-x,v=q.y-y,c=u*u+v*v-(25*bodyScale(q))**2
   if(c<=0){first=0;break}
   const dot=u*dx+v*dy,disc=dot*dot-len*c
   if(dot>0&&disc>=0)first=Math.min(first,(dot-Math.sqrt(disc))/len)
  }
  if(first<=1){
   m.x=x+first*dx;m.y=y+first*dy
   return true
  }
 }
 return m.age>=m.flight
}
function updateItems(dt){
 indexCollectors()
 if(time>=itemRefill){itemRefill=time+4;refillGround()}
 for(let i=items.length-1;i>=0;i--){let m=items[i];if(!safe(m)){items.splice(i,1);continue}
 if(m.air){if(bombContact(m,dt)){blast(m);indexCollectors();items.splice(i,1)}continue}
 const mask=collectorMask(m)
 if(!mask)continue
 const q=wild.collector(m,q=>29*bodyScale(q),dt,q=>(m.kind!==3||!pirateArt.active(q)||!q.held)&&(m.kind!==0||q.hp<maxHp(q))&&(m.kind!==2||!q.inv),mask,m.kind<2)
 if(!q&&m.kind===0&&p.hp>=maxHp(p)&&Math.hypot(p.x-m.x,p.y-m.y)<=29*bodyScale(p)+wild.directPickupBonus(p)&&clearPath(p,m))globalThis.bonkGuide?.contact(m,false)
 if(!q)continue
 if(m.kind===3&&pirateArt.active(q)&&!q.held){
  q.held='bomb'
  items.splice(i,1)
  vfxPickup(m.x,m.y,'#ffbe55',8)
  continue
 }
 if(m.kind===0){jackpot.buff(q,"chicken");const prevHp=q.hp;applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*(jackpot.active(q)?1.5:1)*(has(q,'forager')?.375:.3))));vfxHeal(q,q.hp-prevHp,false)}else if(m.kind===1){q.speedUntil=time+(jackpot.active(q)?1.5:1)*(has(q,'forager')?5:4);vfxPickup(q.x,q.y,'#7bf2ff',12)}else if(m.kind===2){vfxPickup(m.x,m.y,'#ff725e',10);itemDamage(q,has(q,'guard')?14:20,null)}else{wild.reveal(q);if(jackpot.active(q))wild.itemCue(q,'chip');Object.assign(m,{air:true,age:0,flight:.85,angle:q.a,primed:true,speed:0,boost:jackpot.active(q),owner:q});vfxPickup(m.x,m.y,'#ffbe55',8);continue}if(m.kind<2)wild.collected(q,m);runHeroHooks('onPickup',q,{kind:m.kind,item:m});items.splice(i,1)}
 bursts=bursts.filter(v=>time-v.t<.4)}
function newWorld(){
 time=left=topRow=refill=0;loot.length=0;items=[];bursts=[];quakeZones.length=0;itemRefill=0;target=-1;route=[]
 for(let i=0;i<tiles.length;i++)tiles[i]=simulationRandom()<(crater.on ? .95 : .89)?0:1+rnd(4)
 const paint=(x,y,id)=>{if(x<W&&y<H)tiles[y*W+x]=id}
 for(let y=1;y<H;y+=8)for(let x=1;x<W;x+=10){
  const by=y+rnd(3),bx=x+rnd(3),flip=rnd(2),wallX=bx+(flip?5:0),grassX=bx+(flip?0:5),grassY=by+rnd(3)
  paint(wallX,by,6)
  if(rnd(4)){const dx=rnd(2);paint(wallX+dx,by+1-dx,6)}
  paint(grassX,grassY,5);paint(grassX+1,grassY,5)
  if(rnd(2))paint(grassX+rnd(2),grassY+1,5)
 }
 const cx=Math.floor(W/2),cy=Math.floor(H/2)
 for(let y=cy-1;y<=cy+1;y++)for(let x=cx-3;x<cx+3;x++)tiles[y*W+x]=0
 mapTerrain()
 const occupied=new Set()
 for(let i=0;i<Math.round(area()/(crater.on?12:15));i++)spawn(occupied)
 groundCounts().forEach((n,kind)=>{for(let i=0;i<n;i++)spawnItem(kind,i<2?{x:cx*T,y:(cy+.5)*T}:null,true)})
}
function spawnRayNear(ray,point,radius,travel){
 const dx=point.x-ray.x,dy=point.y-ray.y,along=clamp(dx*ray.dx+dy*ray.dy,0,Math.max(0,travel))
 return (dx-along*ray.dx)**2+(dy-along*ray.dy)**2<radius*radius&&clearPath(ray,point)
}
function spawnDanger(point,radius=29,q=null){
 let danger=wild.spawnHazard(point,radius,q)+(crater.on?crater.spawnHazard(point,radius):0)
 for(const m of items){
  if(m.kind===2&&dist(m,point)<radius+42)danger++
  if(m.air&&spawnRayNear({x:m.x,y:m.y,dx:Math.cos(m.angle),dy:Math.sin(m.angle)},point,radius+80,(m.flight-m.age)*m.speed))danger++
 }
 for(const z of quakeZones)if(z.owner!==q?.profile&&time>=z.at&&time<z.expiresAt&&dist(z,point)<z.radius+radius&&quakeZoneContains(z,point))danger++
 for(const seed of poisonSeeds)if(seed.owner!==q&&time<seed.expiresAt&&poisonSeedValid(seed)&&dist(seed,point)<poisonSeedRadius+radius&&splashPath(seed,point))danger++
 for(const a of arrows){
  if(a.owner===q||a.remaining<=0||!a.move)continue
  const travel=Math.min(a.remaining,a.speed*.5),zone={x:point.x,y:point.y,r:radius};
  if(dist(a,point)>travel+radius+(a.move.waveWidth||a.move.hitboxHalfWidth||0)+36)continue
  const entry=arrowEntry(a,zone)
  if(entry<=travel&&arrowWallDistance(a,travel)>=entry)danger++
 }
 return danger
}
function nearestEntrant(point,q=null){
 let nearest=Infinity
 for(const v of units)if(v!==q&&v.hp)nearest=Math.min(nearest,dist(v,point))
 return nearest
}
function craterCrystalOverlap(o,m){
 const r=(o.id==='pool'||o.id==='vent'?53:o.r)+18
 return (o.x-m.x)**2+(o.y-m.y)**2<r*r
}
function craterEggFits(point,r){
 if(!safe(point)||tiles[cell(point)]>=5)return false
 const limit=r+18*Math.SQRT2
 for(let y=Math.floor((point.y-limit)/T);y<=Math.floor((point.y+limit)/T);y++)for(let x=Math.floor((point.x-limit)/T);x<=Math.floor((point.x+limit)/T);x++){
  if(valid(x,y))continue
  const dx=point.x-clamp(point.x,x*T,(x+1)*T),dy=point.y-clamp(point.y,y*T,(y+1)*T)
  if(dx*dx+dy*dy<limit*limit)return false
 }
 return true
}
function placeCraterDrop(m){
 if(!crater.on){loot.push(wild.placeGround(m));return true}
 if(!Number.isFinite(m.x)||!Number.isFinite(m.y))return false
 const actors=wild.targets().filter(o=>o.volcanic&&!o.remove)
 const fits=v=>safe(v)&&!actors.some(o=>craterCrystalOverlap(o,v))
 if(fits(m)){loot.push(m);return true}
 const occupied=new Set(loot.map(cell))
 for(const item of items)if(!item.air)occupied.add(cell(item))
 const cx=clamp(Math.floor(m.x/T),left,W-left-1),cy=clamp(Math.floor(m.y/T),topRow,H-topRow-1),originSafe=safe(m)
 let fallback=null,stack=null
 const land=v=>{Object.assign(m,v);loot.push(m);return true}
 for(let n=0;n<Math.max(W,H);n++){
  let best=null
  for(let y=Math.max(topRow,cy-n);y<=Math.min(H-topRow-1,cy+n);y++)for(let x=Math.max(left,cx-n);x<=Math.min(W-left-1,cx+n);x++){
   if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==n)continue
   const v=center(y*W+x)
   if(!fits(v))continue
   if(!fallback||dist(m,v)<dist(m,fallback))fallback=v
   if(originSafe&&!clearPath(m,v))continue
   if(occupied.has(cell(v))){
    if(!stack||dist(m,v)<dist(m,stack))stack=v
    continue
   }
   if(!best||dist(m,v)<dist(m,best))best=v
  }
  if(best)return land(best)
  if(stack&&n>=2)return land(stack)
 }
 if(stack||fallback)return land(stack||fallback)
 return false
}
function spawn(occupied){
 const neutral=!occupied&&crater.on?wild.targets():null
 const prefer=!occupied&&matchMode==='ffa'
 let best=null,score=-Infinity,accepted=0
 for(let j=0;j<20;j++){
  const x=left+rnd(W-left*2),y=topRow+rnd(H-2*topRow),i=y*W+x
  if(tiles[i]>=5||(occupied?occupied.has(i):loot.some(m=>cell(m)===i)||items.some(m=>!m.air&&cell(m)===i)))continue
  const point=center(i)
  if(neutral?.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,point)))continue
  if(!prefer){best={i,point};break}
  const danger=spawnDanger(point,18),distance=nearestEntrant(point)
  let nearby=0
  for(const m of loot)if(Math.abs(m.x-point.x)<240&&Math.abs(m.y-point.y)<240&&dist(m,point)<240)nearby++
  const value=Math.min(640,distance)-nearby*52
  if(!best||danger<best.danger||danger===best.danger&&value>score){score=value;best={i,point,danger}}
  if(++accepted>=8)break
 }
 if(!best)return
 occupied?.add(best.i)
 const r=simulationRandom(),m={...best.point,v:r<.67?1:r<.89?5:r<.98?10:20,t:time}
 loot.push(occupied?m:wild.placeGround(m,true))
}
function safeXY(x,y){
 const x0=Math.floor((x-18)/T),y0=Math.floor((y-18)/T)
 if(!valid(x0,y0))return false
 const x1=Math.floor((x+18)/T),y1=Math.floor((y+18)/T)
 if(y1!==y0&&!valid(x0,y1))return false
 return x1===x0||valid(x1,y0)&&(y1===y0||valid(x1,y1))
}
function safe(q){
 return safeXY(q.x,q.y)
}
function bound(q){
 if(safe(q))return
 let x=clamp(Math.floor(q.x/T),left,W-left-1),y=clamp(Math.floor(q.y/T),topRow,H-topRow-1)
 for(let r=0;r<W;r++)for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)if(valid(i,j)){const m=center(j*W+i);if(q.profile&&q.hp&&!wild.kingFits(q,m))continue;Object.assign(q,m);return}
}
function shift(q,a,v,walking=false){
 if(time<q.rootUntil&&q.act<6&&v>0)return
 const canSlide=(q.activeMove?.mobileStomp||q.activeMove?.mobileCast||q.act===1||q.act===5||q.act===8)&&v>0
 let n=Math.max(1,Math.ceil(Math.abs(v)/10))
 const stepX=v*Math.cos(a)/n,stepY=v*Math.sin(a)/n
 for(let i=0;i<n;i++){
  let x=q.x,y=q.y
  q.x+=stepX;if(!safe(q))q.x=x
  q.y+=stepY;if(!safe(q))q.y=y
  if(canSlide){
   if(q.y===y&&Math.abs(stepY)>1e-4&&Math.abs(stepX)<Math.abs(stepY)*.6){
    const ny=y+stepY+Math.sign(stepY)*18
    const lBlock=!valid(Math.floor((q.x-18)/T),Math.floor(ny/T))
    const rBlock=!valid(Math.floor((q.x+18)/T),Math.floor(ny/T))
    if(lBlock!==rBlock){
     const ox=q.x
     q.x+=(lBlock?1:-1)*Math.abs(stepY)*.85
     if(!safe(q))q.x=ox
     q.y=y+stepY
     if(!safe(q))q.y=y
    }
   }else if(q.x===x&&Math.abs(stepX)>1e-4&&Math.abs(stepY)<Math.abs(stepX)*.6){
    const nx=x+stepX+Math.sign(stepX)*18
    const tBlock=!valid(Math.floor(nx/T),Math.floor((q.y-18)/T))
    const bBlock=!valid(Math.floor(nx/T),Math.floor((q.y+18)/T))
    if(tBlock!==bBlock){
     const oy=q.y
     q.y+=(tBlock?1:-1)*Math.abs(stepX)*.85
     if(!safe(q))q.y=oy
     q.x=x+stepX
     if(!safe(q))q.x=x
    }
   }
  }
  if(walking)wild.slidePastBoar(q,x,y)
  if(q.profile&&q.hp)wild.stopAtKing(q,x,y,canSlide,walking)
  if(poisonSeedPlayback)recordPoisonSeedMotion(q,x,y)
 }
}
function shrink(){
 const u=clamp((time-120)/180,0,1),x=Math.floor((W-24)*.5*u),y=Math.floor((H-16)*.5*u)
 if(x===left&&y===topRow)return
 left=x;topRow=y;target=-1;route=[]
 for(let q of units)bound(q)
 for(let i=loot.length-1;i>=0;i--)if(!safe(loot[i]))loot.splice(i,1)
 wild.keepGroundReachable(true)
}
function respawnResource(point,q){
 let nearest=400
 const consider=m=>{
  const d=dist(m,point)
  if(d<nearest&&nearestEntrant(m,q)>=300&&clearPath(m,point)&&!spawnDanger(m,18,q))nearest=d
 }
 for(const m of items)if(!m.air&&m.kind===0)consider(m)
 for(const m of loot)consider(m)
 return nearest
}
function revive(q){
 q.bearPull=null;q.comboPull=null
 let pos,best=null
 const hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell))
 const fits=m=>!hazards.has(cell(m))&&wild.kingFits(q,m)&&units.every(v=>v===q||!v.hp||dist(v,m)>=29*(bodyScale(v)+bodyScale(q)))
 const consider=m=>{
  if(!fits(m))return false
  const danger=spawnDanger(m,29*bodyScale(q),q),distance=nearestEntrant(m,q)
  const tier=danger?0:distance>=450?3:distance>=400?2:1
  const base=Math.min(850,distance)-danger*900
  if(best&&(tier<best.tier||tier===best.tier&&base+(tier>=2?144:0)<=best.value))return tier>=2
  const value=base+(tier>=2?(400-respawnResource(m,q))*.36:0)
  if(!best||tier>best.tier||tier===best.tier&&value>best.value)best={pos:m,tier,value}
  return tier>=2
 }
 for(let i=0;i<(matchMode==='ffa'?64:100);i++){
  const x=left+rnd(W-2*left),y=topRow+rnd(H-2*topRow)
  if(tiles[y*W+x]>=5)continue
  const m=center(y*W+x)
  if(matchMode==='ffa'){consider(m);continue}
  if(!fits(m))continue
  if(i<60&&units.some(v=>v!==q&&v.hp&&dist(v,m)<300))continue
  pos=m;break
 }
 if(matchMode==='ffa')pos=best?.pos
 if(!pos||matchMode==='ffa'&&best?.tier===0){
  const n=area(),offset=rnd(n),cols=W-2*left
  for(let i=0;i<n;i++){
   const k=(offset+i)%n,cellId=(topRow+Math.floor(k/cols))*W+left+k%cols,m=center(cellId)
   if(tiles[cellId]>=5)continue
   if(matchMode==='ffa'){if(consider(m)||best?.tier===1)break}
   else if(fits(m)){pos=m;break}
  }
  if(matchMode==='ffa')pos=best?.pos
 }
 if(!pos)return
 Object.assign(q,unit(pos.x,q.profile),pos,{lastCombat:time,dead:Infinity,inv:1.2,lock:null,food:null,speedUntil:0});bound(q);vfxRespawn(q);target=-1
}
function spill(o){
 const lost=deathXpLoss(o.profile)
 let n=Math.ceil(lost/8)
 while(n){
  let v=values.filter(x=>x<=n).pop(),m={x:o.x,y:o.y,v,t:time}
  shift(m,simulationRandom()*Math.PI*2,50+rnd(45));placeCraterDrop(m);n-=v
 }
}
const pickupSize=T*4,pickupCols=Math.ceil(W*T/pickupSize)
const pickupCells=new Uint32Array(pickupCols*Math.ceil(H*T/pickupSize))
const pickupRadii=new Float64Array(32)
function indexCollectors(){
 pickupCells.fill(0)
 for(let i=0;i<units.length;i++){
  const q=units[i]
  if(!q.hp)continue
  const r=pickupRadii[i]=38*Math.max(1,bodyScale(q)*.9)
  const reach=r+(q.magnet>time?(jackpot.active(q)?240:160):wild.directPickupBonus(q))
  const x0=Math.max(0,Math.floor((q.x-reach)/pickupSize)),x1=Math.min(pickupCols-1,Math.floor((q.x+reach)/pickupSize))
  const y0=Math.max(0,Math.floor((q.y-reach)/pickupSize)),y1=Math.min(pickupCells.length/pickupCols-1,Math.floor((q.y+reach)/pickupSize))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)pickupCells[y*pickupCols+x]|=1<<i
 }
}
function collectorMask(m){
 return pickupCells[Math.floor(m.y/pickupSize)*pickupCols+Math.floor(m.x/pickupSize)]||0
}
function farmXpValue(q,m){
 const pf=q.profile,banking=pf.level===15,base=m.v*(banking?1:2)
 let catchup=false
 if(!banking&&matchMode==='ffa'){
  const levels=units.map(u=>u.profile.level).sort((a,b)=>a-b),n=levels.length
  if(n)catchup=(levels[Math.floor((n-1)/2)]+levels[Math.floor(n/2)])/2-pf.level>=2
 }
 const f=has(q,'forager')?base+(pf.foragerQuarters||0):0
 const c=catchup?base+(pf.catchupQuarters||0):0
 const carry=(f+c)%4
 pf.foragerQuarters=Math.min(carry,f%4)
 pf.catchupQuarters=carry-pf.foragerQuarters
 return base+Math.floor((f+c)/4)
}
function forage(dt){
 if(time>=refill){
  refill=time+.7
  for(let i=0;i<(matchMode==="ffa"?2:3)&&loot.length<area()/(crater.on?12:15);i++)spawn()
 }
 const tiers=['#a8e85e','#6ae3ff','#ffcf61','#ff7af0'];
 indexCollectors()
 for(let i=loot.length-1;i>=0;i--){
  const m=loot[i];if(time-m.t<.35)continue
  const mask=collectorMask(m)
  if(!mask)continue
  const q=wild.collector(m,(_,idx)=>pickupRadii[idx],dt,q=>canCollectMushroom(q.profile,m),mask)
  if(q){
   wild.collected(q,m)
   const pf=q.profile,banking=pf.level===15;
   const value=farmXpValue(q,m)
   const xpGain=banking?Math.min(value,reserveCap-pf.reserveXp):value;
   const tier=Math.max(0,values.indexOf(m.v));
   vfxPickup(m.x,m.y,tiers[tier]||'#a8e85e',6+tier*2);
   loot.splice(i,1)
   if(banking){
    pf.reserveXp+=xpGain
    if(q===p){refreshXpBar(pf);notify('+'+xpGain+' XP dự phòng')}
   }else{
    gainXP(q,xpGain)
    if(q===p&&pf.xp>=xpGain)notify('+'+xpGain+' XP')
   }
   runHeroHooks('onPickup',q,{kind:'mushroom',xpGain,mushroom:m})
  }
 }
}
function clearPath(q,o){
 const n=Math.ceil(dist(q,o)/12),dx=o.x-q.x,dy=o.y-q.y
 for(let j=1;j<n;j++)if(!safeXY(q.x+dx*j/n,q.y+dy*j/n))return false
 return true
}
function camera(){
 camX=Math.round(clamp(p.x-600,-80,W*T-1120));camY=Math.round(clamp(p.y-400,-80,H*T-720))
}
function worldScreenOffset(){
 return {x:Math.round(-camX+shakeX),y:Math.round(-camY+shakeY)}
}
function pointerWorldPoint(x=mouse.x,y=mouse.y){
 const offset=worldScreenOffset()
 return {x:x-offset.x,y:y-offset.y}
}
function mapTerrain(){
 floorLeft=-1
 const ctx=radar.getContext('2d')
 const frame=ctx.createImageData(W,H)
 const wall=crater.on?[166,121,186,255]:[166,157,139,255],bush=crater.on?[211,104,64,255]:[48,87,50,255],grass=crater.on?[77,63,68,255]:[96,129,60,255]
 for(let i=0;i<tiles.length;i++)frame.data.set(tiles[i]===6?wall:tiles[i]===5?bush:grass,i*4)
 ctx.putImageData(frame,0,0)
}
