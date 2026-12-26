(seed)=>{
 const native=Math.random,seed0=seed
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 cancelAnimationFrame(matchFrame)
 const assertions=[]
 const require=(test,pass,actual=null)=>assertions.push({test,pass:!!pass,actual})
 const tick=(n=1)=>{for(let i=0;i<n;i++)stepMatch(1/60)}
 const angleDiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
 try{
  function setup(d=100){
   resetGame();bot=true;keys={}
   const q=units[1]
   for(const z of units.slice(2)){z.hp=0;z.dead=Infinity}
   for(let j=5;j<H-5;j++)for(let i=5;i<W-5;i++){
    const a=center(j*W+i),l={x:a.x+d,y:a.y},r={x:a.x-d,y:a.y},away={x:a.x-230,y:a.y}
    if([a,l,r,away].some(v=>!safe(v)||tiles[cell(v)]===5)||!clearPath(a,l)||!clearPath(a,away)||wild.targets().some(o=>dist(o,a)<550))continue
    Object.assign(q,a,{inv:0,next:0,act:1,dead:Infinity})
    Object.assign(p,l,{inv:0,act:1,dead:Infinity})
    return {q,l,r}
   }
   throw Error('no flat')
  }
  function guard(){
   const {q,r}=setup(90)
   q.held='shield'
   for(let i=0;i<45&&!(q.shield>time);i++)tick()
   require('raised shield on visible foe',q.shield>time)
   require('facing initially blocks',wild.block(q,aim(q,p)))
   return {q,r,first:q.guardAngle}
  }
  {
   const {q,r,first}=guard()
   const pos={x:q.x,y:q.y},until=q.shield
   Object.assign(p,r)
   let maxTurn=0,prev=q.guardAngle
   tick(7);require('guard reaction delay',angleDiff(first,q.guardAngle)<1e-6)
   for(let i=0;i<83;i++){tick();maxTurn=Math.max(maxTurn,angleDiff(prev,q.guardAngle));prev=q.guardAngle}
   require('guard finite turn speed',maxTurn<=6.5/60+1e-6,maxTurn)
   require('shield adapts and still guards',q.shield===until&&wild.block(q,aim(q,p)),q.guardAngle)
   require('shield does not walk or attack while raised',dist(q,pos)<1e-9&&q.act===1)
  }
  {
   const {q,r,first}=guard()
   p.held='morph-charm';wild.use(p,p.a);Object.assign(p,r)
   require('hidden target fixture',p.disguise&&!visible(p,q))
   tick(40);require('shield does not track hidden foe',angleDiff(q.guardAngle,first)<1e-6&&q.shield>time)
   tick(75);require('shield voluntarily lowers after danger gone',!q.shield)
  }
  {
   const {q}=setup(110);q.held='morph-charm'
   let use=null,broken=null
   for(let i=0;i<120;i++){
    tick()
    if(q.disguise&&use===null)use=i
    if(use!==null&&!q.disguise&&broken===null)broken=i
   }
   require('ambush planned',use!==null)
   require('ambush not cancelled instantly; bounded follow up',use!==null&&broken!==null&&broken-use>=44&&broken-use<=80,{use,broken})
  }
  {
   const {q}=setup(110)
   p.hp=0;p.dead=Infinity;q.held='morph-charm'
   let disguised=0
   for(let i=0;i<240;i++){tick();disguised+=+!!q.disguise}
   require('no waste of charm when no foe',disguised===0&&q.held==='morph-charm',{disguised,held:q.held})
  }
  {
   const {q}=setup(110)
   q.hp=Math.round(maxHp(q)*.20);q.held='morph-charm'
   const d=dist(q,p);let hold=0
   for(let i=0;i<60;i++){tick();hold+=+!!q.disguise}
   require('retreat under disguise',hold>=45&&dist(q,p)>d+40,{hold,from:d,to:dist(q,p)})
   if(q.disguise){itemDamage(q,1,null);require('damage reveals retreat',!q.disguise)}
   else require('damage reveals retreat',false)
  }
  {
   const {q}=setup(110)
   q.held='morph-charm'
   tick(4)
   const hidden=q.disguise,x=q.x,y=q.y
   p.hp=0;p.dead=Infinity
   tick(150)
   require('lost target holds cover',hidden&&q.disguise&&Math.hypot(q.x-x,q.y-y)<.01,{x,y,endX:q.x,endY:q.y})
   Object.assign(p,{hp:maxHp(p),x:q.x+45,y:q.y,inv:0})
   tick(80)
   require('foe returns and ambush ends',!q.disguise)
  }
  return {seed:seed0,assertions}
 }finally{Math.random=native}
}
