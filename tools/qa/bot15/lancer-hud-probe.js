()=>{
 cancelAnimationFrame(matchFrame)
 const rows=[],check=(id,ok,actual)=>rows.push({id,ok:!!ok,actual})
 const start=hero=>{startMatch('practice',{name:hero.name,classId:hero.id});cancelAnimationFrame(matchFrame);bot=false}
 const titles=()=>Array.from(ui.active.children,el=>el.title)
 const expect=(name,finish,qcd,ecd)=>{
  const [q,e]=titles()
  check(name+' Q combo',q.includes('5 nhát đầu mỗi nhát 6')&&q.includes('nhát cuối '+finish+' sát thương gốc')&&q.includes('Tầm cơ bản 110 đv'),q)
  check(name+' Q cooldown',q.includes('Hồi chiêu '+qcd+' giây'),q)
  check(name+' E distance',e.includes('320 đv')&&e.includes('vướng địa hình')&&!e.includes('68 đv'),e)
  check(name+' E cooldown',e.includes('Hồi chiêu '+ecd+' giây'),e)
 }
 for(const order of [['lance_flurry','lance_horse','haste'],['haste','lance_horse','lance_flurry']]){
  start(lancerHero)
  expect('base',12,'8','14')
  p.profile.level=15
  for(const core of order){
   check('learn '+core,chooseSkill(p,core),p.profile.skills.slice())
   expect('after '+p.profile.skills.join('+'),has(p,'lance_flurry')?20:12,has(p,'haste')?'6,56':'8',has(p,'haste')?(has(p,'lance_horse')?'9,02':'11,48'):(has(p,'lance_horse')?'11':'14'))
  }
  const cd=effectiveSkillCooldown(p,lancerHero.skills[1])
  const at=time;check('actual E cooldown after all cores',castHeroSkill(p,1,0)&&Math.abs(p.profile.skillReady[1]-at-cd)<1e-8,cd)
  resetGame();expect('reset',12,'8','14')
 }
 for(const h of HERO_LIST.filter(h=>h!==lancerHero)){
  start(h)
  const before=titles();check('other hero '+h.id,before.length===2&&before.every((title,i)=>title.startsWith(h.skills[i].hint)),before)
 }
 return {rows,fail:rows.filter(x=>!x.ok)}
}
