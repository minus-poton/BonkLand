()=>{
 cancelAnimationFrame(matchFrame)
 const checks=[],observed={},physical=[],guideSample={},close=(a,b)=>Math.abs(a-b)<.001
 const verify=(name,pass,details)=>checks.push({name,pass:Boolean(pass),...(pass?{}:{details})})
 function scene(mode='basic1',angle=0,size=0,block=false){
  matchMode='practice';bot=false;pause=false;time=10;left=topRow=0;tiles.fill(0);fx=[];arrows.length=items.length=loot.length=0;bursts=[];keys={};queue=0;resetVfx()
  units=[unit(0,makeProfile(heroClasses.marksman)),unit(0,makeProfile(heroClasses.frontliner))]
  profiles=units.map(f=>f.profile);p=units[0];b=units[1]
  Object.assign(p,{x:1637,y:1640,a:angle,inv:0})
  Object.assign(b,{x:p.x+880,y:p.y+880,inv:0})
  if(size===1){p.profile.kills=5;p.profile.deaths=1}
  if(size===2){p.large=12;p.launched=new Set()}
  if(mode==='E3')p.profile.skills.push('penetrator_storm_volley')
  if(size!==0){p.profile.skills.push('gale_arrow');p.profile.level=15}
  if(mode.startsWith('E'))castHeroSkill(p,1,angle)
  if(mode==='Q')castHeroSkill(p,0,angle)
  else{const i=mode.startsWith('basic')?Number(mode.slice(-1))-1:0;p.until=15;p.combo=i;attack(p,angle)}
  p.t=currentStrike(p).impact*.65
  const dx=Math.cos(angle),dy=Math.sin(angle)
  if(block)tiles[Math.floor((p.y+dy*130)/T)*W+Math.floor((p.x+dx*130)/T)]=6
  return currentStrike(p)
 }
 function capture(draw){
  const old={},out=[];let pos,segments=[],circles=[]
  const pt=(x,y)=>new DOMPoint(x,y).matrixTransform(g.getTransform())
  const hook=(m,f)=>{old[m]=g[m];g[m]=function(...args){f(...args);return old[m].apply(g,args)}}
  hook('beginPath',()=>{segments=[];circles=[];pos=null});hook('moveTo',(x,y)=>{pos=pt(x,y)})
  hook('lineTo',(x,y)=>{const dest=pt(x,y);if(pos)segments.push([pos.x,pos.y,dest.x,dest.y]);pos=dest})
  hook('arc',(x,y,r,start,end)=>{const c=pt(x,y),e=pt(x+r,y),n=pt(x,y+r);circles.push([c.x,c.y,Math.hypot(e.x-c.x,e.y-c.y),Math.hypot(n.x-c.x,n.y-c.y),start,end])})
  hook('stroke',()=>{out.push({color:g.strokeStyle,dash:g.getLineDash().join(','),segments:[...segments],circles:[...circles]})})
  try{draw()}finally{for(const k of Object.keys(old))g[k]=old[k]}
  return out
 }
 const muzzleExpected=(owner,angle)=>{
  const dx=Math.cos(angle),dy=Math.sin(angle),s=bodyScale(owner),advance=(Math.abs(dx)>.35?28:16)*s
  return {dx,dy,x:owner.x+advance*dx,y:owner.y+advance*dy,visualY:(dy>.75?20:dy<-.75?40:dy>.35?26:dy<-.35?36:32)*s}
 }
 function boundary(origin,r){
  const {x,y,dx,dy}=origin
  const edges=[]
  for(let i=0;i<=W;i++)if(dx){const d=(i*T-x)/dx;if(d>=0&&d<=r)edges.push(d)}
  for(let j=0;j<=H;j++)if(dy){const d=(j*T-y)/dy;if(d>=0&&d<=r)edges.push(d)}
  const inside=d=>valid(Math.floor((x+dx*d)/T),Math.floor((y+dy*d)/T))
  if(!inside(0))return 0
  return edges.sort((a,b)=>a-b).find(d=>!inside(d+1e-6))??r
 }
 function expectedLines(move){
  const {dx,dy,x,y,visualY}=muzzleExpected(p,p.a)
  const offsets=move.cooldown||!p.tripleShots?[0]:p.profile.skills.includes('penetrator_storm_volley')?[-7,0,7]:[-7,7]
  return offsets.map(v=>{
   const sx=x-dy*v,sy=y+dx*v,l=boundary({x:sx,y:sy,dx,dy},move.projectileRange)
   return {sx,sy,visualY,l,dx,dy,ex:sx+dx*l,ey:sy+dy*l}
  })
 }
 const exact=(a,arr)=>a&&a.length===arr.length&&arr.every((n,i)=>close(a[i],n))
 const circle=()=>capture(drawRangedAttackRange).filter(t=>t.dash==='10,8')
 const expectedCircle=(r=285+28*bodyScale(p))=>[p.x,p.y,r,r,0,Math.PI*2]
 const confirmCircle=trace=>trace.length===2&&trace.every(t=>t.segments.length===0&&t.circles.length===1&&exact(t.circles[0],expectedCircle()))
 for(const mode of ['basic1','basic2','basic3','Q','E2','E3'])for(const degree of [0,45,90,135,180,225,270,315])for(const size of [0,1,2])for(const block of [false,true]){
  const move=scene(mode,degree*Math.PI/180,size,block),expected=expectedLines(move)
  g.save();g.resetTransform()
  const circles=circle(),traces=capture(()=>draw(p));g.restore()
  verify('round ground range '+[mode,degree,size,block],confirmCircle(circles),{circles,expected:expectedCircle()})
  verify('no directional cue '+[mode,degree,size,block],!traces.some(t=>t.dash==='7,6'||t.dash==='2,4'),{traces:traces.filter(t=>t.dash==='7,6'||t.dash==='2,4')})
  if(degree===0&&!size&&!block)guideSample[mode]={circles,expected}
  fireArrow(p,move)
  verify('fire origin '+[mode,degree,size,block],arrows.length===expected.length&&arrows.every((a,i)=>close(a.x,expected[i].sx)&&close(a.y,expected[i].sy)&&close(a.remaining,285)&&close(a.visualY,expected[i].visualY)))
  const speed=arrows[0].speed,etime=Math.max(...expected.map(e=>e.l))/speed
  advanceArrows(etime-1e-5)
  const prev=arrows.map(a=>[a.x,a.y,a.remaining])
  advanceArrows(2e-5)
  verify('actual flight end '+[mode,degree,size,block],prev.length>0&&arrows.length===0&&prev.every(a=>expected.some(e=>Math.hypot(e.ex-a[0],e.ey-a[1])<speed*.000011)))
  physical.push([mode,degree,size,block,prev.map(v=>v.map(n=>+n.toFixed(5))),arrows.length])
  if(!block){
   const spent=vfxSlashes.filter(f=>f.style==='spentArrow')
   verify('visible final tip '+[mode,degree,size],spent.length===expected.length&&expected.every(e=>spent.some(f=>close(e.ex,f.x)&&close(e.ey-e.visualY,f.y))))
  }
 }
 for(const mode of ['basic1','basic2','basic3','Q','E2','E3'])for(const ts of [1,1.6])for(const which of ['in','out','sideIn','sideOut']){
  const move=scene(mode),e=expectedLines(move).at(-1),r=29*ts,w=move.hitboxHalfWidth||0
  if(ts>1)b.large=20
  const edge=which==='in'?-0.01:which==='out'?0.01:0
  b.x=which.startsWith('side')?e.sx+140:e.ex+r+edge
  b.y=which.startsWith('side')?e.sy+r+w+(which==='sideIn'?-.01:.01):e.sy
  const hp=b.hp;fireArrow(p,move);advanceArrows(.50)
  const dmg=hp-b.hp
  const hit=which==='in'||which==='sideIn'
  verify('damage edge '+[mode,ts,which],(dmg>0)===hit,{dmg})
  physical.push([mode,ts,which,dmg])
  if(!hit)continue
  const sparks=vfxSlashes.filter(f=>f.contact||f.hit)
  verify('spark on touched surface '+[mode,ts,which],sparks.length>0&&sparks.every(f=>Math.abs(Math.hypot(f.x-b.x,f.y+e.visualY-b.y)-r)<.03),{sparks})
  if(ts===1&&which==='sideIn')observed[mode]={dmg,spark:sparks.map(f=>[f.x,f.y])}
 }
 scene('E3',0);p.y=1602;tiles[19*W+22]=6
 const m=currentStrike(p),ee=expectedLines(m)
 fireArrow(p,m);advanceArrows(.50)
 const ended=vfxSlashes.filter(f=>f.style==='spentArrow').map(f=>f.x).sort((a,b)=>a-b)
 const wallSparks=vfxParticles.filter(f=>close(f.x,1760)&&f.alpha>0)
 verify('split lanes clip independently',ee[0].ex===1760&&ee[1].ex>1760&&ee[2].ex>1760&&ended.length===2&&ended.every(v=>close(v,ee[1].ex))&&wallSparks.length===6,{ended,wallSparks:wallSparks.length})
 scene('basic1',Math.PI);left=20;p.x=1640
 const qe=expectedLines(currentStrike(p))[0],roundAtBo=circle()
 verify('cloud does not cut nominal circle',qe.ex===1600&&confirmCircle(roundAtBo))
 fireArrow(p,currentStrike(p));advanceArrows(.40)
 verify('cloud clips actual shot',arrows.length===0&&vfxParticles.filter(f=>close(f.x,1600)&&f.alpha>0).length===6)
 scene('basic1');action(p,1,0,0);mouse={x:p.x+400-camX,y:p.y-camY}
 const open=circle();b.x=p.x+120;b.y=p.y;tiles[cell(b)]=5
 mouse={x:p.x-camX,y:p.y-400-camY}
 const hidden=circle()
 verify('idle ring independent of aim and hidden bodies',confirmCircle(open)&&JSON.stringify(open)===JSON.stringify(hidden))
 for(const [label,act] of [['dash',5],['hit',6],['air',7]]){action(p,act,.4,0);verify('ring persists '+label,confirmCircle(circle()))}
 p.hp=0;verify('dead fighter no ring',circle().length===0)
 p.hp=82;p.profile.heroClass=heroClasses.frontliner
 verify('melee no ranged ring',circle().length===0)
 for(const hero of [druidHero]){
  p.profile.heroClass=hero;const r=basicKit(p)[0].projectileRange;
  const ring=circle()
  verify('other ranged hero keeps existing circle '+hero.id,ring.length===2&&ring.every(t=>exact(t.circles[0],expectedCircle(r))))
 }
 scene('Q');const pristine=g.getTransform().toString();const scaleBefore=bodyScale(p),hp=p.hp,active=p.activeMove
 drawRangedAttackRange();draw(p)
 verify('canvas and combat state unchanged',g.getTransform().toString()===pristine&&bodyScale(p)===scaleBefore&&p.hp===hp&&p.activeMove===active&&!arrows.length)
 function pixelBox(paint){
  g.save();g.resetTransform();g.clearRect(0,0,400,400);g.translate(220,220);paint();g.restore()
  const pixels=g.getImageData(0,0,400,400).data
  let l=400,t=400,r=-1,b=-1
  for(let y=0;y<400;y++)for(let x=0;x<400;x++)if(pixels[4*(y*400+x)+3]>32){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
  return [l-220,t-220,r-220,b-220]
 }
 const boxes=[]
 for(const mode of ['basic1','basic2','basic3','Q','E2','E3']){
  const move=scene(mode);fireArrow(p,move)
  const a=arrows[0],oldS=a.sx
  a.x=0;a.y=a.visualY;a.sx=-130;a.sy=a.y
  const box=pixelBox(()=>{g.lineCap='round';if(a.bowBasic)drawBowBasic(a);else if(a.move.electricArrow)drawElectricArrow(a);else drawTwinArrow(a)})
  boxes.push([mode,box])
  verify('visible shaft head matches collision pivot '+mode,box[0]<-15&&box[2]>=-2&&box[2]<=1,{box})
  if(mode==='Q')verify('electric flight core stays inside hit strip',box[1]>=-15&&box[3]<=14,{box})
 }
 for(const phase of [.02,.2,.4,.7,.90]){
  const box=pixelBox(()=>drawElectricPulse({age:phase*.32,life:.32,contact:true,x:0,y:0,angle:0}))
  boxes.push(['Qimpact '+phase,box])
  verify('electric contact spark does not depict AoE '+phase,box[0]>=-30&&box[2]<=8&&box[1]>=-14&&box[3]<=14,{box})
 }
 for(const stop of ['shield','wall','pierced']){
  const move=scene(stop==='pierced'?'E3':'basic1')
  tiles[20*W+22]=6
  if(stop==='wall')b.x=p.x+500;else{b.x=1729;b.y=p.y}
  if(stop==='shield'){b.shield=time+2;b.guardAngle=Math.PI}
  fireArrow(p,move)
  const oldRand=Math.random;let count=0
  Math.random=()=>{count++;return .51}
  try{advanceArrows(.4)}finally{Math.random=oldRand}
  const sparks=vfxParticles.filter(f=>close(f.x,1760)&&f.alpha>0)
  const tips=vfxSlashes.filter(f=>f.style==='spentArrow'&&close(f.x,1760))
  const ok=stop==='wall'?sparks.length===6&&sparks.every(f=>close(f.y,p.y-32)):stop==='shield'?!sparks.length&&!tips.length:b.hp<maxHp(b)&&tips.length===3
  verify('faithful wall visual '+stop,ok,{sparks:sparks.length,tips:tips.length})
  physical.push(['stop',stop,b.hp,count])
 }
 return {total:checks.length,passed:checks.filter(t=>t.pass).length,failureCount:checks.filter(t=>!t.pass).length,fail:checks.filter(t=>!t.pass).slice(0,20),observed,guideSample,boxes,physical}
}
