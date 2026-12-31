()=>{
 cancelAnimationFrame(matchFrame)
 if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 let checks=0
 const check=(ok,name)=>{if(!ok)throw Error(name);checks++}
 const results=[],waves=[]
 function fixture(t=10,x=3420,y=2320){
  resetGame(10991);cancelAnimationFrame(matchFrame);bot=false;pause=false;choosing=false
  left=topRow=0;tiles.fill(0);time=t;loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity
  units.forEach((q,i)=>Object.assign(q,{x:5500+i*40,y:4000,hp:0,inv:0,act:1,dead:Infinity,disguise:false,shield:0,lastCombat:time}))
  Object.assign(p,{x,y,hp:maxHp(p),inv:999,act:1,dead:Infinity});camera()
  wild.reset()
  wild.targets().forEach((q,i)=>Object.assign(q,{x:5500+i*50,y:4100,ready:999,until:999,state:'idle'}))
 }
 for(const hz of [30,60,120])for(const kind of ['open','wall','corner']){
  fixture()
  p.hp=0
  const o=wild.targets().find(o=>o.id==='wild-boar')
  check(!!o,'boar exists')
  const dt=1/hz
  const pos=kind==='corner'?[1560,1600,5.6450493]:kind==='wall'?[1450,1640,0]:[1500,1000,0]
  if(kind!=='open')tiles[20*W+20]=6
  else{
   const king=wild.targets().find(q=>q.id==='mushroom-king')
   Object.assign(king,{x:1500,y:1300})
  }
  Object.assign(o,{x:pos[0],y:pos[1],a:pos[2],state:'charge',until:time+720/875,t:time,ready:999,travel:0,seen:new Set()})
  check(safe(o),'start safe')
  for(let i=0;i<Math.ceil(hz*1.05);i++){
   time+=dt;wild.tick(dt)
   check(wild.targets().includes(o)&&safe(o),'boar remains in legal terrain '+kind+' '+hz+' '+i)
  }
  check(kind==='open'?o.state==='idle'&&Math.abs(o.travel-720)<1e-6:o.state==='stun'&&o.travel>0&&o.travel<720,'correct terminal '+kind+' '+hz)
  results.push({hz,kind,travel:o.travel,state:o.state})
 }
 function inspect(){
  const bands=[],labels=[],fill=g.fillRect,stroke=g.strokeText
  try{
   g.fillRect=function(x,y,w,h){if(g.fillStyle==='#bb091c')bands.push({x,y,w,h,alpha:g.globalAlpha});return fill.apply(this,arguments)}
   g.strokeText=function(t){if(String(t).includes('Đàn lợn rừng'))labels.push(t);return stroke.apply(this,arguments)}
   wild.ground();wild.guidance()
  }finally{g.fillRect=fill;g.strokeText=stroke}
  return {bands,labels}
 }
 for(const pt of [[3420,2320],[40,40],[W*T-40,H*T-40]]){
  fixture(34.95,...pt)
  time=35;wild.tick(.05)
  const a=inspect(),b=a.bands[0]
  check(a.bands.length===1&&a.labels.length===1,'initial warning and label')
  check(Math.min(b.x,b.x+b.w)<=camX&&Math.max(b.x,b.x+b.w)>=camX+1200,'route covers initial viewport')
  check(b.y>=-29&&b.y+b.h<=H*T+29,'lane within map')
  const oldX=b.x,oldY=b.y
  Object.assign(p,{x:3420,y:2320});camera()
  time=35.9;wild.tick(.05)
  const locked=inspect().bands[0]
  check(locked.x===oldX&&locked.y===oldY,'world lane stays fixed')
  time=37.4;wild.tick(.05)
  const active=inspect()
  check(active.bands.length===1&&active.labels.length===1&&active.bands[0].alpha===.15,'warning continues through runners')
  time=39.8;wild.tick(.05)
  check(!inspect().bands.length&&!inspect().labels.length,'wave cleared')
 }
 fixture(34.95)
 for(const due of [35,70,105,140,175,210,245]){
  time=due;wild.tick(.05)
  const a=inspect()
  check(a.bands.length===(due<240?1:0),'scheduled wave '+due)
  if(due<240){
   waves.push({due,direction:Math.sign(a.bands[0].w)})
   check(Math.sign(a.bands[0].w)===(due/35%2?1:-1),'alternating direction')
  }
  time=due+4.8;wild.tick(.05)
  check(!inspect().bands.length,'wave ends '+due)
 }
 fixture(34.95)
 p.hp=0
 for(const due of [35,70]){time=due;wild.tick(.05);check(!inspect().bands.length,'dead slot skipped '+due)}
 p.hp=maxHp(p);time=100;wild.tick(.05);check(!inspect().bands.length,'no catch-up on revival')
 time=105;wild.tick(.05);check(inspect().bands.length===1,'next scheduled wave')
 time=109.8;wild.tick(.05);check(!inspect().bands.length,'next wave ends')
 fixture(10)
 time=100;wild.tick(.05);check(!inspect().bands.length,'large time jump produces no late wave')
 time=105;wild.tick(.05);check(inspect().bands.length===1,'schedule recovers on next due')
 fixture(34.95);matchMode='practice';wild.reset();time=35;wild.tick(.05);check(!inspect().bands.length,'practice has no herd');matchMode='ffa'
 return {checks,results,waves}
}
