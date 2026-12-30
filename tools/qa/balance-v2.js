()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 for(const [hero,hp] of [[penetratorHero,88],[windHero,86],[jackpotHero,85]])check(hero.hp===hp&&hero.speed===155&&hero.stamina===2,hero.name)
 const e=ninjaHero.skills[1]
 check(e.basicDamageMult===1.8&&e.cooldown===12,'Hoành Đao')
 check(Math.abs(pokerHeartMove(p).damage-11.9)<1e-6,'Liên Hoàn Cơ')
 const saved=simulationRandom
 const roster=units
 const terrain=tiles.slice()
 try{
  tiles.fill(0)
  const q=unit(0,makeProfile(jackpotHero))
  Object.assign(q,{x:1200,y:1200})
  const a={x:1300,y:1200,hp:1,profile:{}},b={x:1200,y:1520,hp:1,profile:{}}
  for(const [ratio,band] of [[.51,'healthy'],[.5,'low'],[.25,'low'],[.24,'critical']]){
   q.hp=maxHp(q)*ratio
   for(const mode of ['idle','combat','crowded']){
    units=mode==='crowded'?[q,a,b]:[q,a]
    q.duelAt=time-(mode==='idle'?4.01:4)
    const expected=jackpotOdds[band][mode]
    check(same(jackpotWeights(q),expected)&&expected.reduce((a,b)=>a+b,0)===100,band+mode)
    const counts=expected.map(()=>0)
    for(let i=0;i<100;i++){
     simulationRandom=()=>(i+.5)/100
     counts[jackpotOdds.items.indexOf(rollJackpot(q))]++
    }
    check(same(counts,expected),'roll '+band+mode)
   }
  }
  q.hp=maxHp(q)
  q.duelAt=-Infinity
  check(same(jackpotWeights(q),jackpotOdds.healthy.crowded),'crowd at full hp')
  tiles[cell(b)]=5
  const full=jackpotWeights(q)
  check(same(full,[10,10,0,20,10,10,15,25]),'hidden')
  tiles[cell(b)]=0
  tiles[cell({x:1200,y:1360})]=6
  check(same(jackpotWeights(q),full),'wall')
  units=[q]
  q.large=time+2.1;q.shield=time+2.6;q.magnet=time+5.1
  check(jackpotWeights(q).every((v,i)=>v===full[i]*([3,4,7].includes(i)?.2:1)),'active buffs')
  q.large=q.shield=q.magnet=0
  recordDamage(q,null,4,'trap')
  check(same(jackpotWeights(q),full),'environment')
  recordDamage(a,q,4,'hero')
  check(same(jackpotWeights(q),jackpotOdds.healthy.combat),'dealt')
  q.duelAt=-Infinity
  recordDamage(q,a,4,'hero')
  check(q.duelAt===time,'received')
  q.duelAt=-Infinity;q.shield=time+5;q.guardAngle=0
  check(wild.block(q,0,null,q,false,a)&&q.duelAt===time,'shield')
  q.shield=0
  const speed=moveSpeed(q,100,0,0)
  q.ninjaSlowUntil=time+1
  check(Math.abs(moveSpeed(q,100,0,0)-speed*.8)<1e-6,'slow')
  q.ninjaSlowUntil=0;q.pokerHeartSpeedUntil=time+1
  check(Math.abs(moveSpeed(q,100,0,0)-speed*1.2)<1e-6,'speed')
 }finally{
  simulationRandom=saved
  units=roster
  tiles.set(terrain)
 }
}
