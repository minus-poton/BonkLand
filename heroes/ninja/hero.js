const ninjaHero=registerHero({
 id:'ninja',name:'Kawakami',label:'Đấu sĩ',tone:'#ad97ff',color:'#ac89ff',
 ...classStats('frontliner',[
  {duration:29/60,impact:12/60,arc:1.2,kick:100},
  {duration:33/60,impact:13/60,arc:1.4,kick:125},
  {duration:46/60,impact:22/60,arc:1,kick:210}
 ],{hp:105,hpPerLevel:.08,dmgPerLevel:.05,speed:155,combo:[18,21,27]}),
 skills:[
  {name:'Tam Liên Trảm',hint:'Di chuyển và đổi hướng giữa 3 nhát: 2 nhát đầu tầm 100 gây 80% sát thương đòn đánh cơ bản; nhát bổ cuối dài 250, rộng 44, gây 90% sát thương đòn đánh cơ bản và choáng 0,75 giây.',icon:'heroes/ninja/q.png',act:2,ninja:'Q',beat:0,duration:1.11,impact:.125,damage:14.4,basicDamageMult:.8,range:100/1.78,arc:50*Math.PI/180,kick:0,cooldown:7},
  {name:'Nguyệt Ảnh Trảm',hint:'Chém một sóng kiếm xuyên mục tiêu và nhảy lùi 104 đv. Sóng kiếm gây 200% sát thương đòn đánh cơ bản, giảm 25% tốc chạy trong 1 giây.',icon:'heroes/ninja/e.png',act:2,ninja:'E',duration:44/60,impact:14/60,damage:36,basicDamageMult:2,projectileRange:280,pierce:true,range:280/1.78,arc:.14,recoil:104,recoilTime:23/60,kick:0,cooldown:11}
 ],
 passives:[],sprites:{actions:{0:'heroes/ninja/idle.webp',1:'heroes/ninja/run.webp'}}
})
const ninjaBeat = .36 / 1.4
function ninjaStep(q, dt, enemies) {
    const m = q.activeMove
    if (m.ninja === 'Q') {
        if (m.beat < 2 && q.t >= (m.beat + 1) * ninjaBeat) {
            const target = q === p ? null : skillSteeringTarget(q, enemies)
            if (q === p) q.a = playerAim()
            else if (target) q.a = aim(q, target)
            q.hit = false
            q.activeMove = m.beat === 0 ? { ...m, beat: 1, impact: ninjaBeat + .125, basicDamageMult: .8 } : { ...m, beat: 2, impact: 2 * ninjaBeat + .435, damage: 16.2, basicDamageMult: .9, range: 250 / 1.78, arc: Math.atan2(22, 250), status: { type: 'stun', duration: .75 } }
        }
        if (q === p) {
            const [dx, dy] = vector()
            if (dx || dy) {
                const heading = Math.atan2(dy, dx)
                shift(q, heading, dt * moveSpeed(q, q.profile.heroClass.speed, heading, dt))
                bound(q)
            }
        }
    }
    if (m.ninja === 'Q' && q.ninjaMark && !q.ninjaMark.landed) {
        const mark = q.ninjaMark
        mark.x = q.x
        mark.y = q.y
        mark.angle = q.a
        mark.landed = q.t >= 2*ninjaBeat+.435
    }
    if (m.ninja === 'E' && q.t >= m.impact) {
        if (!q.hit) {
            q.hit = true
            fireArrow(q,m)
            ninjaArt.sound(q,'E-dash')
        }
        const travel = t => {
            const u = clamp((t-m.impact)/m.recoilTime,0,1)
            return u+.12*Math.sin(Math.PI*u)
        }
        const distance = m.recoil*(travel(q.t)-travel(q.t-dt))
        if (distance>0) shift(q,q.a+Math.PI,distance)
    }
    const a = q.activeMove
    if (q.t >= a.impact - (a.beat === 2 ? .315 : .1) && q.ninjaCue !== a) {
        q.ninjaCue = a
        ninjaArt.sound(q, a.ninja === 'E' ? 'E-shadow' : 'Q' + (a.beat + 1))
    }
}
