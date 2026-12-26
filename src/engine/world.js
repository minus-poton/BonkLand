function placeEntrants(){
 const pool=[],hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell));
 for(let i=0;i<tiles.length;i++)if(tiles[i]<5&&!hazards.has(i)&&valid(i%W,Math.floor(i/W)))pool.push(i);
 const placed=[];
 for(const q of units){
  while(pool.length){
   const j=rnd(pool.length),i=pool[j];pool[j]=pool[pool.length-1];pool.pop();
   const pos=center(i);
   if(!safe(pos)||placed.some(o=>dist(o,pos)<29*(bodyScale(o)+bodyScale(q))))continue;
   Object.assign(q,pos);placed.push(q);break;
  }
 }
}
const cell=q=>Math.floor(q.y/T)*W+Math.floor(q.x/T)
const center=i=>({x:(i%W+.5)*T,y:(Math.floor(i/W)+.5)*T})
const valid=(x,y)=>x>=left&&x<W-left&&y>=topRow&&y<H-topRow&&tiles[y*W+x]!==6
const visible=(q,other)=>tiles[cell(q)]!==5||cell(q)===cell(other)
function spawnItem(kind,near){for(let j=0;j<30;j++){let x=near?Math.floor(near.x/T)+rnd(13)-6:left+rnd(W-2*left),y=near?Math.floor(near.y/T)+rnd(9)-4:topRow+rnd(H-2*topRow),m={...center(y*W+x),kind};if(valid(x,y)&&tiles[y*W+x]<5&&safe(m)&&!items.some(v=>cell(v)===cell(m))&&!loot.some(v=>cell(v)===cell(m))){items.push(m);return}}}
function itemDamage(q,n,owner){if(!q.hp||q.inv)return;if(owner&&owner!==q){hit(owner,q,{damage:n,kick:0,isItem:true},false,true);return}q.hp=Math.max(0,q.hp-n);q.hitFlash=time+.14;vfxHit(q,q,n,{angle:q.a,isTrap:true});if(!q.hp){q.assistHits.clear();q.profile.deaths++;action(q,7,.76,q.a);q.dir=q.a;q.v=0;q.dead=time+1.2;vfxKill(q,null);kda();syncFfaHeader(true);spill(q);loseLevel(q);if(q===p){queue=0;showChoices()}}}
function blast(m){bursts.push({x:m.x,y:m.y,t:time});vfxExplosion(m.x,m.y);for(const q of units)if(q.hp&&dist(q,m)<=80)itemDamage(q,40,m.owner)}
function strikeBomb(q,range,arc,angle){for(const m of items)if(m.kind===3&&m.air&&m.lastAction!==q.contacts&&dist(q,m)<=range&&Math.cos(aim(q,m)-angle)>=Math.cos(arc)){m.lastAction=q.contacts;m.owner=q;m.angle=angle;m.speed=330;m.age=0;m.flight=.65;vfxPickup(m.x,m.y,'#ffd56e',6)}}
const area=()=>(W-2*left)*(H-2*topRow)
const groundItemCap=()=>Math.max(8,Math.round(W*H/120))
function updateItems(dt){if(time>=itemRefill){itemRefill=time+4;if(items.length<groundItemCap())spawnItem(rnd(4))}
 for(let i=items.length-1;i>=0;i--){let m=items[i];if(!safe(m)){items.splice(i,1);continue}
 if(m.air){m.age+=dt;shift(m,m.angle,m.speed*dt);if(m.age>=m.flight||units.some(q=>q.hp&&q!==m.owner&&dist(q,m)<25&&m.age>.10)){blast(m);items.splice(i,1)}continue}
 for(const q of units){if(!q.hp||dist(q,m)>29*bodyScale(q))continue;if(m.kind===0){if(q.hp>=maxHp(q))continue;const prevHp=q.hp;q.hp=Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*(has(q,'forager')?.375:.3)));vfxHeal(q,q.hp-prevHp,false)}else if(m.kind===1){q.speedUntil=time+(has(q,'forager')?6.25:5);vfxPickup(q.x,q.y,'#7bf2ff',12,'TĂNG TỐC!')}else if(m.kind===2){if(q.inv)continue;vfxPickup(m.x,m.y,'#ff725e',10);itemDamage(q,has(q,'guard')?14:20,null)}else{Object.assign(m,{air:true,age:0,flight:.85,angle:q.a,speed:45,owner:q});vfxPickup(m.x,m.y,'#ffbe55',8);break}runHeroHooks('onPickup',q,{kind:m.kind,item:m});items.splice(i,1);break}}
 bursts=bursts.filter(v=>time-v.t<.4)}
function newWorld(){
 time=left=topRow=refill=0;loot.length=0;items=[];bursts=[];itemRefill=0;target=-1;route=[]
 for(let i=0;i<tiles.length;i++)tiles[i]=Math.random()<.89?0:1+rnd(4)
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
 mapTerrain();for(let i=0;i<Math.round(area()/15);i++)spawn()
 for(let i=0;i<Math.round(groundItemCap()*.8);i++)spawnItem(i%4)
 for(let i=0;i<Math.round(groundItemCap()*.15);i++)spawnItem(i%4,{x:cx*T,y:(cy+.5)*T})
}
function spawn(){
 for(let j=0;j<20;j++){
  let x=left+rnd(W-left*2),y=topRow+rnd(H-2*topRow),i=y*W+x
  if(tiles[i]>=5||loot.some(m=>cell(m)===i)||items.some(m=>!m.air&&cell(m)===i))continue
  let r=Math.random()
  loot.push({...center(i),v:r<.67?1:r<.89?5:r<.98?10:20,t:time});return
 }
}
function safe(q){
 for(let x of [q.x-18,q.x+18])for(let y of [q.y-18,q.y+18])if(!valid(Math.floor(x/T),Math.floor(y/T)))return false
 return true
}
function bound(q){
 if(safe(q))return
 let x=clamp(Math.floor(q.x/T),left,W-left-1),y=clamp(Math.floor(q.y/T),topRow,H-topRow-1)
 for(let r=0;r<W;r++)for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)if(valid(i,j)){Object.assign(q,center(j*W+i));return}
}
function shift(q,a,v){
 if(time<q.rootUntil&&q.act<6&&v>0)return
 let n=Math.max(1,Math.ceil(Math.abs(v)/10))
 for(let i=0;i<n;i++){
  let x=q.x,y=q.y
  q.x+=v*Math.cos(a)/n;if(!safe(q))q.x=x
  q.y+=v*Math.sin(a)/n;if(!safe(q))q.y=y
 }
}
function shrink(){
 const u=clamp((time-120)/180,0,1),x=Math.floor((W-30)*.5*u),y=Math.floor((H-20)*.5*u)
 if(x===left&&y===topRow)return
 left=x;topRow=y;target=-1;route=[]
 for(let q of units)bound(q)
 for(let i=loot.length-1;i>=0;i--)if(!safe(loot[i]))loot.splice(i,1)
}
function revive(q){
 let pos
 const hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell))
 const fits=m=>!hazards.has(cell(m))&&units.every(v=>v===q||!v.hp||dist(v,m)>=29*(bodyScale(v)+bodyScale(q)))
 for(let i=0;i<100;i++){
  const x=left+rnd(W-2*left),y=topRow+rnd(H-2*topRow)
  if(tiles[y*W+x]>=5)continue
  const m=center(y*W+x)
  if(!fits(m))continue
  pos=m;break
 }
 if(!pos){
  const n=area(),offset=rnd(n),cols=W-2*left
  for(let i=0;i<n;i++){const k=(offset+i)%n,cellId=(topRow+Math.floor(k/cols))*W+left+k%cols,m=center(cellId);if(tiles[cellId]<5&&fits(m)){pos=m;break}}
 }
 if(!pos)return
 Object.assign(q,unit(pos.x,q.profile),pos,{dead:Infinity,inv:1.2,lock:null,food:null,speedUntil:0});bound(q);vfxRespawn(q);target=-1
}
function spill(o){
 const pf=o.profile
 let lost=pf.xp
 for(let level=Math.max(1,pf.level-3);level<pf.level;level++)lost+=needed({level})
 let n=Math.ceil(lost/4)
 while(n){
  let v=values.filter(x=>x<=n).pop(),m={x:o.x,y:o.y,v,t:time}
  shift(m,Math.random()*Math.PI*2,50+rnd(45));loot.push(m);n-=v
 }
}
function forage(){
 if(time>=refill){
  refill=time+.7
  for(let i=0;i<3&&loot.length<area()/15;i++)spawn()
 }
 const tiers=['#a8e85e','#6ae3ff','#ffcf61','#ff7af0'];
 for(let i=loot.length-1;i>=0;i--){
  const m=loot[i];if(time-m.t<.35)continue
  for(let q of units)if(q.hp&&q.profile.level<15&&(q.x-m.x)**2+(q.y-m.y)**2<(38*Math.max(1,bodyScale(q)*.9))**2){
   const xpGain=has(q,'forager')?Math.max(1,Math.round(m.v*1.25)):m.v;
   const tier=Math.max(0,values.indexOf(m.v));
   vfxPickup(m.x,m.y,tiers[tier]||'#a8e85e',6+tier*2);
   loot.splice(i,1);gainXP(q,xpGain);runHeroHooks('onPickup',q,{kind:'mushroom',xpGain,mushroom:m})
   if(q===p&&q.profile.xp>=xpGain)notify('+'+xpGain+' XP')
   break
  }
 }
}
function clearPath(q,o){
 const n=Math.ceil(dist(q,o)/12)
 for(let j=1;j<n;j++)if(!safe({x:q.x+(o.x-q.x)*j/n,y:q.y+(o.y-q.y)*j/n}))return false
 return true
}
function camera(){
 camX=Math.round(clamp(p.x-600,-80,W*T-1120));camY=Math.round(clamp(p.y-400,-80,H*T-720))
}
function mapTerrain(){
 const ctx=radar.getContext('2d')
 for(let i=0;i<tiles.length;i++){
  ctx.fillStyle=tiles[i]===6?'#a69d8b':tiles[i]===5?'#305732':'#60813c'
  ctx.fillRect(i%W,Math.floor(i/W),1,1)
 }
}
