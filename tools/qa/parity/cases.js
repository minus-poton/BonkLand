()=>{
 const out={},check=(ok,id)=>{if(!ok)throw Error(id)}
 const save=(id,value)=>out[id]=JSON.parse(JSON.stringify(value,(k,v)=>{
  if(typeof v!=='number')return v
  check(Number.isFinite(v),id+' '+k)
  return +v.toFixed(5)
 }))
 sfxSetMuted(true)
 const base=heroClasses.frontliner
 startMatch('ffa',{classId:base.id,name:'QA'})
 cancelAnimationFrame(matchFrame)
 function setup(hero=base,n=2){
  selectedHeroClass=hero
  resetGame(86)
  bot=false
  time=3
  units.splice(n)
  profiles.splice(n)
  tiles.fill(0)
  loot.length=items.length=0
  refill=itemRefill=100
  units.forEach((q,i)=>{
   if(i)q.profile=profiles[i]=makeProfile(base)
   Object.assign(q,{x:T*30.5+i*65,y:T*30.5,stamina:maxStamina(q),hp:maxHp(q),inv:0,shield:0,a:i?Math.PI:0})
  })
 }
 const tick=n=>{for(let i=0;i<n;i++)stepMatch(1/60)}
 const kda=({profile:f})=>[f.kills,f.deaths,f.assists]
 const state=q=>[q.hp,q.stamina,q.x,q.y,q.a,q.act,q.inv,...q.profile.skillReady,q.combo,q.tripleShots??0,q.pokerSuit,q.held,q.spin777?.id,q.win777,!!q.pokerPick,q.stealthUntil??0]
 check(new Set(HERO_LIST.map(h=>h.id)).size===11,'roster')
 for(const hero of HERO_LIST){
  for(const move of ['basic','Q','E','dash']){
   setup(hero)
   if(move==='basic')attack(p,0)
   else if(move==='dash'){keys[binds.right[0]]=true;requestPlayerDash();keys[binds.right[0]]=false}
   else requestSkill(p,move==='Q'?0:1,0)
   const trace=[]
   for(const frames of [0,15,30,45]){
    tick(frames)
    trace.push([state(p),state(b),arrows.length])
   }
   save(hero.id+'/'+move,trace)
  }
 }
 for(let n=2;n<=10;n++){
  setup(base,n)
  for(const q of units)attack(q,q===p?0:Math.PI)
  tick(18)
  save('simultaneous/'+n,units.map(q=>[q.hp,q.act,q.inv]))
  setup(base,n)
  for(const helper of units.slice(2)){itemDamage(b,2,helper);tick(10)}
  itemDamage(b,500,p)
  itemDamage(b,500,p)
  const scores=units.map(kda)
  save('KDA/'+n,scores)
  check(scores.every(([k,d,a],i)=>k===+(i===0)&&d===+(i===1)&&a===+(i>1)),'scores '+n)
  time=b.dead-.02
  tick(1)
  check(!b.hp,'early revive')
  tick(1)
  check(b.hp===maxHp(b)&&b.inv>0,'revive')
  itemDamage(b,500,p)
  check(b.hp===maxHp(b)&&JSON.stringify(scores)===JSON.stringify(units.map(kda)),'spawn protection')
  save('revive/'+n,state(b))
 }
 setup()
 const edge=moves.swing.range*1.78*bodyScale(p)
 save('hitbox',[edge-.001,edge+.001,-60].map(dx=>{
  b.x=p.x+dx
  return inSwing(p,b,moves.swing)
 }))
 for(const kind of [0,1,2,3]){
  setup()
  p.hp-=50
  items.push({kind,x:p.x,y:p.y})
  updateItems(1/60)
  if(kind===3)tick(60)
  save('item/'+kind,[p.hp,b.hp,p.speedUntil??0,items.length])
 }
 for(const id of ['guard','forager']){
  setup()
  p.profile.level=12
  check(chooseSkill(p,id)&&!chooseSkill(p,id)&&!chooseSkill(p,'invalid'),id)
  p.hp-=60
  items.push({kind:id==='guard'?2:0,x:p.x,y:p.y})
  updateItems(1/60)
  save('core/'+id,[p.profile.skills,p.hp])
 }
 setup()
 for(const id of ['mushroom-king','wild-boar']){
  const boss=wild.targets().find(o=>o.id===id)
  const hp=boss.hp
  for(let i=0;i<13;i++)wild.damage(boss,p)
  save(id,[boss.hp===hp,boss.state,boss.respawn??0])
 }
 for(const boost of [false,true]){
  setup(base,4)
  const r=boost?120:80
  units.forEach((q,i)=>q.x=p.x+[0,r-.01,r,r+.01][i])
  blast({x:p.x,y:p.y,boost,owner:p})
  save('blast/'+boost,units.map(q=>q.hp))
 }
 setup()
 requestSkill(p,0,0)
 tick(60)
 const before=state(p)
 for(let i=0;i<20;i++)requestSkill(p,0,0)
 check(JSON.stringify(before)===JSON.stringify(state(p))&&!p.pendingSkill,'cooldown replay')
 save('cooldown',before)
 setup()
 p.stamina=0
 requestPlayerDash()
 requestSkill(p,99,0)
 requestSkill(p,-1,0)
 check(p.act===1&&!p.pendingSkill,'invalid actions')
 save('rejected',state(p))
 setup()
 requestSkill(p,0,NaN)
 save('invalid/angle',String(p.a))
 for(const value of [-50,NaN,Infinity]){
  setup()
  itemDamage(p,value,null)
  save('invalid/'+String(value),[String(p.hp),...kda(p)])
 }
 return out
}
