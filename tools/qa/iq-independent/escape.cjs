// Run from repo root. Reuse the same world reset and native 60 Hz step as focused.cjs.
const fs=require('node:fs')
const fixture=fs.readFileSync(__dirname+'/focused.cjs','utf8')
// Columns: hero, scenario, deaths, mean minimum gap, frames within 100 of any
// enemy, frames within 100 of second enemy, stationary idle frames, basic starts.
const validation=process.argv.includes('--validation')
const tests=`
for(const hero of [penetratorHero,windHero,jackpotHero]){
 for(const mode of ['open','wall','flank','corner']){
  let danger=0,minGap=0,stuck=0,shots=0,deaths=0,secondNear=0
  for(let seed=${validation?51:11};seed<=${validation?62:22};seed++){
   const q=fix(hero,jungleFrontHero,${validation?"105+seed%5*13":"115+seed%4*10"},seed)
   q.hp=Math.round(maxHp(q)*.32)
   const side=seed%2?1:-1
   if(mode==='wall'||mode==='corner'){
    for(let i=-4;i<=4;i++)tiles[cell({x:q.x-1.5*T,y:q.y+i*T})]=6
   }
   let other=null
   if(mode==='flank'||mode==='corner'){
    other=units[2]=unit(0,profiles[2]=makeProfile(jungleFrontHero))
    Object.assign(other,{x:q.x-(mode==='corner'?20:${validation?"135+seed%4*17":"165"}),y:q.y+side*(mode==='corner'?155:${validation?"45+seed%5*16":"65"}),inv:0,next:0})
   }
   vector=()=>[Math.cos(aim(p,q)),Math.sin(aim(p,q))]
   playerAim=()=>aim(p,q)
   let min=Infinity
   for(let frame=0;frame<180;frame++){
    const old={x:q.x,y:q.y},prev=q.contacts
    if(p.act===1&&time>=p.basicWalkReadyAt&&dist(p,q)<botReach(p,botBasic(p)))attack(p,aim(p,q))
    stepMatch(1/60)
    if(!q.hp){deaths++;break}
    if(prev!==q.contacts&&[2,3,4].includes(q.act))shots++
    const gap=Math.min(dist(q,p),other?.hp?dist(q,other):Infinity)
    if(other?.hp&&dist(q,other)<100)secondNear++
    if(gap<100)danger++
    if(dist(q,old)<.05&&q.act===1)stuck++
    min=Math.min(min,gap)
   }
   minGap+=min
  }
  rows.push([hero.id,mode,deaths,Math.round(minGap/12),danger,secondNear,stuck,shots])
 }
}
`
eval(fixture.slice(0,fixture.indexOf('function sword'))+tests+fixture.slice(fixture.indexOf('console.log(JSON.stringify(rows))')))
