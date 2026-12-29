const ninjaHero=registerHero({
 id:'ninja',name:'Kawakami',label:'Đấu sĩ',tone:'#ad97ff',color:'#ac89ff',
 ...classStats('frontliner',[
  {duration:29/60,impact:12/60,arc:1.2,kick:100},
  {duration:33/60,impact:13/60,arc:1.4,kick:125},
  {duration:46/60,impact:22/60,arc:1,kick:210}
 ],{hp:105,hpPerLevel:.08,dmgPerLevel:.05,speed:160,combo:[18,21,27]}),
 skills:[
  {name:'Tam Liên Trảm',hint:'Không bị ngắt, có thể lướt một lần tốn 1 thể lực. Di chuyển và đổi hướng giữa 3 nhát: 2 nhát đầu tầm 100 gây 80% sát thương đòn đánh cơ bản; nhát bổ cuối dài 250, rộng 44, gây 90% sát thương đòn đánh cơ bản và choáng 0,75 giây.',icon:'heroes/ninja/q.png',act:2,ninja:'Q',unstoppable:true,beat:0,duration:1.11,impact:.125,damage:14.4,basicDamageMult:.8,range:100/1.78,arc:50*Math.PI/180,kick:0,cooldown:7},
  {name:'Hoành Đao',hint:'Có thể di chuyển khi quét 145° tầm 210 đv gây 180% sát thương đòn đánh cơ bản, giảm 25% tốc chạy trong 1 giây.',icon:'heroes/ninja/e.png',act:2,ninja:'E',duration:.735,impact:.35,damage:32.4,basicDamageMult:1.8,range:210/1.78,arc:72.5*Math.PI/180,kick:0,cooldown:11}
 ],
 passives:[],sprites:{actions:{0:'heroes/ninja/idle.webp',1:'heroes/ninja/run.webp'}}
})
const ninjaBeat = .36 / 1.4
function ninjaDash(q,heading) {
    if (q.activeMove?.ninja !== 'Q' || q.ninjaDashed || q.stamina < 1 || time < q.rootUntil || time < q.paralyzeUntil || time < q.stunUntil) return false
    q.ninjaDashed = true
    q.stompDashT = 0
    q.stompDashDur = .27
    q.stompDashA = heading
    q.stamina--
    q.regen = time + (has(q,'dodge') ? 1.1 : 1.3)
    q.inv = Math.max(q.inv,.23)
    vfxDash(q)
    return true
}
function ninjaStep(q, dt, enemies) {
    const m = q.activeMove
    if (m.ninja === 'Q') {
        if (m.beat < 2 && q.t >= (m.beat + 1) * ninjaBeat) {
            const target = q === p ? null : skillSteeringTarget(q, enemies)
            if (q === p) { q.a = playerAimInputAngle(playerActionAimInputs.get(q.contacts)); rememberPlayerActionAim(q,q.a) }
            else if (target) q.a = aim(q, target)
            q.hit = false
            q.activeMove = m.beat === 0 ? { ...m, beat: 1, impact: ninjaBeat + .125, basicDamageMult: .8 } : { ...m, beat: 2, impact: 2 * ninjaBeat + .435, damage: 16.2, basicDamageMult: .9, range: 250 / 1.78, arc: Math.atan2(22, 250), status: { type: 'stun', duration: .75 } }
        }
    }
    const rival = q !== p && bot && skillSteeringTarget(q,enemies)
    if (rival && q.t<.8 && dist(q,rival)>124 && dist(q,rival)<215) ninjaDash(q,aim(q,rival))
    if (q.stompDashDur>0) advanceCastDash(q,dt)
    else {
        const [dx,dy] = q === p ? vector() : [0,0]
        const heading = rival ? aim(q,rival) : Math.atan2(dy,dx)
        if (dx || dy || rival && dist(q,rival) > (m.ninja==='Q'?58:105)) shift(q,heading,dt*moveSpeed(q,q.profile.heroClass.speed,heading,dt),true)
    }
    bound(q)
    if (m.ninja === 'Q' && q.ninjaMark && !q.ninjaMark.landed) {
        const mark = q.ninjaMark
        mark.x = q.x
        mark.y = q.y
        mark.angle = q.a
        mark.landed = q.t >= 2*ninjaBeat+.435
    }
    const a = q.activeMove
    if (q.t >= a.impact - (a.beat === 2 ? .315 : .1) && q.ninjaCue !== a) {
        q.ninjaCue = a
        ninjaArt.sound(q, a.ninja === 'E' ? 'E-shadow' : 'Q' + (a.beat + 1))
    }
}
