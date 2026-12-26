({mode, seed})=>{
 const originalRandom=Math.random
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 cancelAnimationFrame(matchFrame); resetGame(); bot=true;keys={}
 const heroNames=units.map(v=>v.profile.heroClass.name)
 const counters={attacks:0,dashes:0,castAttempts:0,itemAttempts:0,pBossSeconds:0,pNearAllySeconds:0,bShieldSeconds:0,bDisguiseSeconds:0,maxLiveIdleSeconds:0}
 const trace=units.map(v=>({x:v.x,y:v.y,age:0}))
 let worst=null
 const violations=new Set(),nearest=(q,list)=>list.reduce((a,c)=>!a||dist(q,c)<dist(q,a)?c:a,null)
 const press=code=>{gameKeyDown({code,repeat:false});keys[code]=false}
 const ally=units[1],dt=1/30
 try{
  for(let i=0;i<10800;i++){
   const rival=nearest(p,units.slice(1).filter(v=>v.hp&&visible(v,p)&&clearPath(p,v)&&(mode!=='ally'||v!==ally)))
   const boss=nearest(p,wild.targets().filter(o=>o.hp&&o.id==='wild-boar'))
   if(i%6===0&&p.hp){
    const focus=mode==='ally'?(ally.hp&&visible(ally,p)?ally:rival):boss
    if(focus){
     const rad=mode==='ally'?70:120,a=i/30*(mode==='ally'?.45:1.3)
     let goal={x:focus.x+rad*Math.cos(a),y:focus.y+rad*Math.sin(a)}
     if(!safe(goal))goal=focus
     const x=goal.x-p.x,y=goal.y-p.y
     keys={KeyD:x>12,KeyA:x< -12,KeyS:y>12,KeyW:y< -12}
    }
    const aimAt=rival&&dist(p,rival)<340?rival:(mode==='ally'?null:boss)
    if(aimAt){
     mouse={x:aimAt.x-camX,y:aimAt.y-camY}
     if(dist(p,aimAt)<260){press('KeyJ');counters.attacks++}
     if(i%36===0){press('KeyQ');counters.castAttempts++}
     if(i%54===0){press('KeyE');counters.castAttempts++}
    }
    if(i%84===0){press('Space');counters.dashes++}
    if(p.held&&i%42===0){press('KeyK');counters.itemAttempts++}
    if(choosing)press('Digit1')
   }
   const delta=Math.min(dt,360-time);matchWall=Math.min(360,time+delta);stepMatch(delta)
   if(i%30===29){
    if(p.hp&&boss&&dist(p,boss)<190)counters.pBossSeconds++
    if(ally.hp&&p.hp&&dist(p,ally)<150)counters.pNearAllySeconds++
    fx=fx.filter(v=>time-v.t<.5)
    for(let j=0;j<units.length;j++){
     const u=units[j],state=trace[j]
     if(!Number.isFinite(u.hp+u.x+u.y+u.profile.xp)||u.hp<0||!safe(u))violations.add('invalid-unit-'+j)
     if(!j)continue
     if(u.hp&&u.shield>time)counters.bShieldSeconds++
     if(u.hp&&u.disguise)counters.bDisguiseSeconds++
     if(u.hp&&u.act===1&&!u.disguise&&!(u.shield>time)&&!(u.rootUntil>time)&&Math.hypot(u.x-state.x,u.y-state.y)<2.5)state.age++
     else state.age=0
     if(state.age>counters.maxLiveIdleSeconds){counters.maxLiveIdleSeconds=state.age;worst={sec:Math.round(time),unit:j,distGoal:botBrains.get(u)?.goal?Math.round(dist(u,botBrains.get(u).goal)):null}}
     state.x=u.x;state.y=u.y
    }
   }
  }
  return {mode,heroNames,clock:time,counters,worst,kills:units.reduce((n,u)=>n+u.profile.kills,0),humanKills:p.profile.kills,humanDeaths:p.profile.deaths,violations:[...violations],pass:time===360&&units.length===16&&!violations.size}
 }finally{Math.random=originalRandom}
}
