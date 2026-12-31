const vfxParticles = [];
const vfxRings = [];
const vfxSlashes = [];
const vfxFloats = [];
const VFX_LIMITS = { particles: 320, rings: 80, slashes: 48, floats: 80 };
let shakeMag = 0;
let bladeKick=null
let shakeX = 0;
let shakeY = 0;
let damageVignette = 0;
let vfxReducedMotion = false;

if (typeof matchMedia === 'function') {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  vfxReducedMotion = Boolean(mq.matches);
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', e => {
      vfxReducedMotion = Boolean(e.matches);
      if (vfxReducedMotion) {
        shakeMag = 0;
        shakeX = 0;
        shakeY = 0;
      }
    });
  }
}

function pushCapped(pool, item, limit) {
  if (pool.length >= limit) pool.shift();
  pool.push(item);
}

function resetVfx() {
  vfxParticles.length = 0;
  vfxRings.length = 0;
  vfxSlashes.length = 0;
  vfxFloats.length = 0;
  bladeKick=null
  shakeMag = 0;
  shakeX = 0;
  shakeY = 0;
  damageVignette = 0;
}

function addShake(amount) {
  if (vfxReducedMotion) return;
  shakeMag = Math.min(12, Math.max(shakeMag, amount));
}

function nearPlayer(x, y, maxDist = 760) {
  return !p || dist(p, { x, y }) <= maxDist;
}

let particleStride=1,particleSerial=0
const freeParticles=[],freeFloats=[]
function acquireFx(pool,free,limit){
  const item=free.pop()||(pool.length>=limit?pool.shift():{})
  pool.push(item)
  return item
}
function spawnParticle(opts) {
  if(particleStride>1&&++particleSerial%particleStride)return
  const item=acquireFx(vfxParticles,freeParticles,VFX_LIMITS.particles)
  item.x = opts.x;
  item.y = opts.y;
  item.vx = opts.vx || 0;
  item.vy = opts.vy || 0;
  item.size = opts.size || 3;
  item.endSize = opts.endSize ?? 0.5;
  item.color = opts.color || '#fff3c4';
  item.alpha = opts.alpha ?? 1;
  item.life = opts.life || 0.35;
  item.age = 0;
  item.gravity = opts.gravity || 0;
  item.drag = opts.drag ?? 3.5;
  item.shape = opts.shape || 'circle';
  item.ground = Boolean(opts.ground);
  item.glow = Boolean(opts.glow);
  item.angle = opts.angle ?? Math.atan2(opts.vy || 0, opts.vx || 1);
  item.spin = opts.spin || 0;
  item.len = opts.len || 10;
}

function spawnRing(opts) {
  pushCapped(vfxRings, {
    x: opts.x,
    y: opts.y,
    hitAngle: opts.hitAngle,
    r0: opts.r0 ?? 8,
    r1: opts.r1 ?? 56,
    width: opts.width ?? 4,
    color: opts.color || '#ffe9a3',
    fill: opts.fill || null,
    life: opts.life || 0.32,
    age: 0,
    sy: opts.sy ?? 0.62,
    cracks: opts.cracks || 0,
    crackColor: opts.crackColor || '#3b2b1f',
    crackGlow: opts.crackGlow || null,
    seed: opts.seed ?? visualRandom() * Math.PI * 2,
    ground: opts.ground !== false,
    dash: opts.dash || null,
    arcStart: opts.arcStart ?? 0,
    arcEnd: opts.arcEnd ?? Math.PI * 2,
  }, VFX_LIMITS.rings);
}

function spawnFloat(x, y, text, color = '#ffef9d', size = 23, vy = 98, life = 0.65) {
  const item=acquireFx(vfxFloats,freeFloats,VFX_LIMITS.floats)
  item.x = x;
  item.y = y;
  item.text = String(text);
  item.color = color;
  item.size = size;
  item.vy = vy;
  item.life = life;
  item.age = 0;
}

function vfxSlash(q, move) {
  if(jackpot.active(q)||pirateArt.active(q))return
  if(move.ninja)return
  if(q.profile.heroClass===lancerHero||q.profile.heroClass===swordHero)return
  if(q.profile.heroClass===pokerManHero){sfxSlash(q,move);return}
  if (!globalThis.chiefCombo?.played.has(q.contacts) && (!q.windToken || q.windToken !== q.contacts)) sfxSlash(q, move);
  if(q.profile.heroClass===ninjaHero&&q.act>=2&&q.act<=4)return
  const heroId = q.profile.heroClass.id;
  const act = q.act;
  const scale = bodyScale(q);
  const radius = move.range * 1.78 * scale;
  const cy = q.y - 28 * scale;

  if (move.executeBonus) {
    for (let i = 0; i < 16; i++) {
      const a = q.a + (i % 2 === 0 ? 0.68 : -0.68) + (visualRandom() - 0.5) * 0.25;
      const spd = 120 + visualRandom() * 190;
      spawnParticle({
        x: q.x + Math.cos(q.a) * radius * 0.42,
        y: cy + Math.sin(q.a) * radius * 0.28,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.78 - 20,
        size: 3.4,
        len: 18,
        color: i % 3 === 0 ? '#fff2f7' : i % 3 === 1 ? '#ff295d' : '#6b1234',
        life: 0.28 + visualRandom() * 0.16,
        shape: 'spark',
        glow: i % 3 !== 2,
      });
    }
    if (nearPlayer(q.x, q.y, 440)) addShake(q === p ? 5.5 : 3);
    return;
  }

  if (move.status?.type === 'stun' && heroId === 'bear') {
    pushCapped(vfxRings, {
      x: q.x, y: q.y, r1: radius, ground: true, stomp: true,
      age: 0, life: 0.56, seed: q.a,
    }, VFX_LIMITS.rings);
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + (visualRandom() - 0.5) * 0.18;
      const spd = 85 + visualRandom() * 140;
      spawnParticle({
        x: q.x + Math.cos(a) * 18,
        y: q.y + Math.sin(a) * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.52 - 75 - visualRandom() * 65,
        size: 4.2 + visualRandom() * 3.5,
        endSize: 0.9,
        color: i % 3 === 0 ? '#ffd873' : i % 3 === 1 ? '#996c3e' : '#5e4329',
        life: 0.40 + visualRandom() * 0.22,
        gravity: 360,
        drag: 2.2,
        ground: i % 3 === 2,
      });
    }
    if (nearPlayer(q.x, q.y, 440)) addShake(q === p ? 8 : 4.5);
    return;
  }

  if (heroId === 'frontliner') {
    if(globalThis.chiefCombo?.loaded()&&!q.activeMove)return
    if (act === 4) {
      pushCapped(vfxSlashes, {
        style: 'club_upper',
        x: q.x + Math.cos(q.a) * 26 * scale,
        y: q.y + (Math.sin(q.a) * 40 - 12) * scale,
        angle: q.a,
        arc: move.arc,
        radius: radius * 0.92,
        color: '#f5b042',
        core: '#fff5c7',
        dir: 1,
        life: 0.30,
        age: 0,
        width: 22,
      }, VFX_LIMITS.slashes);
      spawnRing({ x: q.x + Math.cos(q.a) * 44 * scale, y: q.y + Math.sin(q.a) * 24 * scale, r0: 8, r1: 52 * scale, width: 5, color: '#e6b873', fill: 'rgba(205,152,78,0.22)', life: 0.34 });
      for (let i = 0; i < 12; i++) {
        const vx = Math.cos(q.a) * (40 + visualRandom() * 90) + (visualRandom() - 0.5) * 70;
        const vy = -150 - visualRandom() * 140;
        spawnParticle({
          x: q.x + Math.cos(q.a) * (28 + visualRandom() * 34) * scale,
          y: q.y - 10,
          vx,
          vy,
          size: i % 3 === 0 ? 4.5 : 3.2,
          color: i % 3 === 0 ? '#ffd56b' : i % 3 === 1 ? '#b8894c' : '#fff6d4',
          life: 0.30 + visualRandom() * 0.16,
          gravity: 340,
          shape: i % 2 === 0 ? 'diamond' : 'circle',
          glow: i % 3 === 0,
        });
      }
      return;
    }
    const dir = act === 3 ? -1 : 1;
    const rev = act === 3;
    pushCapped(vfxSlashes, {
      style: 'club_arc',
      x: q.x,
      y: cy + (rev ? 3 : 0),
      angle: q.a,
      arc: rev ? move.arc * 1.06 : move.arc,
      radius: rev ? radius * 1.04 : radius,
      color: rev ? '#d98734' : '#f5a642',
      core: rev ? '#ffe194' : '#fff2bd',
      dir,
      life: 0.25,
      age: 0,
      width: rev ? 26 : 22,
    }, VFX_LIMITS.slashes);
    for (let i = 0; i < 8; i++) {
      const a = q.a + (visualRandom() * 2 - 1) * move.arc * 0.85;
      const d = radius * (0.62 + visualRandom() * 0.3);
      spawnParticle({
        x: q.x + Math.cos(a) * d,
        y: cy + Math.sin(a) * d * 0.72,
        vx: Math.cos(a) * (50 + visualRandom() * 90),
        vy: Math.sin(a) * 50 - 30 - visualRandom() * 40,
        size: i % 2 === 0 ? 4.5 : 3,
        color: i % 3 === 0 ? '#ffe7a3' : i % 3 === 1 ? '#c7975c' : '#9c784c',
        life: 0.28 + visualRandom() * 0.16,
        gravity: 220,
        ground: i >= 5,
      });
    }
    return;
  }

  if (heroId === 'assassin') {
    if (act === 4) {
      pushCapped(vfxSlashes, {
        style: 'blade_fang',
        x: q.x + Math.cos(q.a) * radius * 0.35,
        y: cy + Math.sin(q.a) * radius * 0.24,
        angle: q.a,
        arc: move.arc,
        radius,
        color: '#ff3d68',
        core: '#eef6ff',
        dir: 1,
        life: 0.32,
        age: 0,
        width: 14,
      }, VFX_LIMITS.slashes);
      for (let i = 0; i < 11; i++) {
        const a = q.a + (visualRandom() - 0.5) * 1.1;
        const spd = 130 + visualRandom() * 190;
        spawnParticle({
          x: q.x + Math.cos(q.a) * radius * 0.55,
          y: cy - 10 + Math.sin(q.a) * radius * 0.35,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd * 0.7 - 55,
          size: i % 3 === 0 ? 3.5 : 2.6,
          len: 14,
          color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ff3d68' : '#782246',
          life: 0.20 + visualRandom() * 0.14,
          shape: i % 2 === 0 ? 'spark' : 'diamond',
          glow: i % 3 !== 2,
        });
      }
      return;
    }
    const isTwin = act === 3;
    pushCapped(vfxSlashes, {
      style: isTwin ? 'blade_twin' : 'blade_cut',
      x: q.x,
      y: cy,
      angle: q.a,
      arc: move.arc * (isTwin ? 1.05 : 1),
      radius,
      color: '#ff3d68',
      core: '#eef6ff',
      dir: isTwin ? -1 : 1,
      life: isTwin ? 0.30 : 0.24,
      age: 0,
      width: 11,
    }, VFX_LIMITS.slashes);
    for (let i = 0; i < (isTwin ? 10 : 6); i++) {
      const a = q.a + (visualRandom() * 2 - 1) * move.arc * 0.9;
      const d = radius * (0.72 + visualRandom() * 0.26);
      spawnParticle({
        x: q.x + Math.cos(a) * d,
        y: cy + Math.sin(a) * d * 0.72,
        vx: Math.cos(a) * (95 + visualRandom() * 140),
        vy: Math.sin(a) * 85 - 18,
        size: i % 3 === 0 ? 2.6 : 2.2,
        len: 13,
        color: i % 3 === 0 ? '#eef6ff' : i % 3 === 1 ? '#ff3d68' : '#3d1527',
        life: 0.18 + visualRandom() * 0.12,
        shape: i % 3 === 2 ? 'circle' : 'spark',
        glow: i % 3 !== 2,
      });
    }
    return;
  }

  if (heroId === 'bear') {
    const isMaul = Boolean(move.lungeToTargetInRange || act === 4);
    pushCapped(vfxSlashes, {
      style: isMaul ? 'bear_maul' : 'bear_claw',
      x: q.x + Math.cos(q.a) * (isMaul ? 48 : 42) * scale,
      y: cy + Math.sin(q.a) * 20 * scale,
      angle: q.a,
      arc: move.arc,
      radius: radius * (isMaul ? 0.88 : 0.84),
      color: isMaul ? '#ff7529' : '#f59726',
      core: '#fff0c4',
      dir: act === 3 ? -1 : 1,
      life: isMaul ? 0.28 : 0.23,
      age: 0,
      width: isMaul ? 14 : 12,
    }, VFX_LIMITS.slashes);
    return;
  }

  if(heroId==='wolf'){
    const bite=move.status?.type==='bleed'||act===4
    pushCapped(vfxSlashes,{
      style:bite?'wolf_bite':'wolf_claw',
      x:q.x+Math.cos(q.a)*(bite?52:44)*scale,
      y:cy+Math.sin(q.a)*(bite?24:20)*scale,
      angle:q.a,radius:bite?42*scale:radius*.88,
      dir:act===3?-1:1,life:bite?.28:move.rapid?.16:.20,age:0
    },VFX_LIMITS.slashes)
    return
  }

  pushCapped(vfxSlashes, {
    style: 'blade_razor',
    x: q.x,
    y: cy,
    angle: q.a,
    arc: move.arc,
    radius,
    color: q.profile.heroClass.color || '#ffe09b',
    core: '#fffbe6',
    dir: act === 3 ? -1 : 1,
    life: 0.20,
    age: 0,
    width: 14,
  }, VFX_LIMITS.slashes);
}

function vfxSlam(q, move) {
  if(!globalThis.chiefCombo?.played.has(q.contacts))sfxSlam(q.x, q.y, q === p);
  const scale = bodyScale(q);
  const reach = move.range * 1.78 * scale * (has(q, 'jungle_quake_wide') ? 1.25 : 1);
  const cx = q.x + Math.cos(q.a) * 38 * scale;
  const cy = q.y + Math.sin(q.a) * 38 * scale;
  pushCapped(vfxRings, {
    quake: true, ground: true, x: q.x, y: q.y, angle: q.a,
    arc: move.arc, r1: reach, life: 0.64, age: 0,
  }, VFX_LIMITS.rings);
  spawnParticle({
    x: cx,
    y: cy,
    size: 28 * scale,
    endSize: 4,
    color: '#ffe594',
    alpha: 0.72,
    life: 0.28,
    shape: 'pillar',
    glow: true,
  });
  for (let i = 0; i < 20; i++) {
    const a = q.a + (i / 19 - 0.5) * move.arc * 1.85;
    const spd = 95 + visualRandom() * 165;
    const d = reach * (0.16 + visualRandom() * 0.48);
    spawnParticle({
      x: q.x + Math.cos(a) * d,
      y: q.y + Math.sin(a) * d,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 88 - visualRandom() * 75,
      size: 4 + visualRandom() * 3.8,
      endSize: 0.8,
      color: i % 3 === 0 ? '#ffe194' : i % 3 === 1 ? '#b98f5a' : '#6e573f',
      life: 0.38 + visualRandom() * 0.24,
      gravity: 360,
      drag: 2.2,
      ground: i % 4 === 0,
    });
  }
  if (nearPlayer(cx, cy, 440)) addShake(q === p ? 8.5 : 5);
}

function vfxSpinSpark(q) {
  const rad = spinMove.range * spinScale(q) * bodyScale(q);
  const ang = spinAngle(q, q.t);
  for (let k = 0; k < 2; k++) {
    const a = ang + k * Math.PI;
    const px = q.x + Math.cos(a) * rad * 0.86;
    const py = q.y - (q.profile.heroClass.id==="frontliner"?36:24) * bodyScale(q) + Math.sin(a) * rad * 0.67;
    const tx = -Math.sin(a);
    const ty = Math.cos(a) * 0.62;
    spawnParticle({
      x: px,
      y: py,
      vx: tx * 155 + (visualRandom() - 0.5) * 28,
      vy: ty * 155 - 18,
      size: 2.8,
      len: 14,
      color: k === 0 ? '#fff0bd' : '#e8a24a',
      life: 0.22,
      shape: 'spark',
      glow: true,
    });
  }
  if (visualRandom() < 0.32) {
    spawnRing({ x: q.x, y: q.y, r0: rad * 0.48, r1: rad * 1.04, width: 2.4, color: 'rgba(255,222,132,0.72)', life: 0.24 });
  }
}

function vfxHeal(q, healAmount, hasRush) {
  sfxHeal(q.x, q.y, hasRush, q === p);
  if (hasRush) {
    spawnRing({ x: q.x, y: q.y, r0: 12, r1: 62 * bodyScale(q), width: 4, color: '#ff4270', fill: 'rgba(180,20,62,0.22)', life: 0.48, dash: [9, 5] });
    spawnRing({ x: q.x, y: q.y, r0: 6, r1: 42 * bodyScale(q), width: 2.5, color: '#ffc2d4', life: 0.30 });
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      const d = 14 + visualRandom() * 14;
      spawnParticle({
        x: q.x + Math.cos(a) * d,
        y: q.y - 6 - visualRandom() * 16,
        vx: -Math.sin(a) * 55,
        vy: -72 - visualRandom() * 68,
        size: i % 3 === 0 ? 4.4 : 3.4,
        color: i % 3 === 0 ? '#ffd0df' : i % 3 === 1 ? '#ff3868' : '#b8143e',
        life: 0.46 + visualRandom() * 0.22,
        drag: 1.8,
        shape: i % 3 === 0 ? 'plus' : 'diamond',
        glow: true,
      });
    }
  } else {
    spawnRing({ x: q.x, y: q.y, r0: 10, r1: 56 * bodyScale(q), width: 3.5, color: '#6ef5a4', fill: 'rgba(104,245,160,0.14)', life: 0.44 });
    for (let i = 0; i < 10; i++) {
      const a = visualRandom() * Math.PI * 2;
      const d = 10 + visualRandom() * 18;
      spawnParticle({
        x: q.x + Math.cos(a) * d,
        y: q.y - 8 - visualRandom() * 14,
        vx: (visualRandom() - 0.5) * 26,
        vy: -65 - visualRandom() * 70,
        size: 4 + visualRandom() * 2,
        color: '#7bffb0',
        life: 0.44 + visualRandom() * 0.22,
        drag: 1.5,
        shape: 'plus',
        glow: true,
      });
    }
  }
  if (healAmount > 0) {
    spawnFloat(q.x, q.y - 108 * bodyScale(q), '+' + statText(healAmount), hasRush ? '#ff94b2' : '#7effb0', 22, 85, 0.72);
  }
  if (hasRush) {
    spawnFloat(q.x, q.y - 134 * bodyScale(q), 'TĂNG TỐC!', '#ff9ebe', 15, 70, 0.65);
  }
}

function vfxExecuteProc(o) {
  const cy = o.y - 36 * bodyScale(o);
  spawnRing({ x: o.x, y: cy, r0: 10, r1: 64 * bodyScale(o), width: 5, color: '#ff295d', sy: 1, life: 0.34, ground: false });
  pushCapped(vfxSlashes, {
    style: 'execute_seal',
    x: o.x,
    y: cy,
    angle: 0,
    arc: 0,
    radius: 36 * bodyScale(o),
    color: '#ff2158',
    core: '#fff5f8',
    dir: 1,
    life: 0.32,
    age: 0,
    width: 8,
  }, VFX_LIMITS.slashes);
}

function vfxLungeTrail(q, color) {
  const cy = q.y - 26 * bodyScale(q);
  for (let i = 0; i < 2; i++) {
    spawnParticle({
      x: q.x - Math.cos(q.a) * (10 + visualRandom() * 14) + (visualRandom() - 0.5) * 12,
      y: cy + (visualRandom() - 0.5) * 20,
      vx: -Math.cos(q.a) * (40 + visualRandom() * 45),
      vy: -Math.sin(q.a) * 20 + (visualRandom() - 0.5) * 20,
      size: 3.2,
      len: 18,
      color: i === 0 ? color : '#2d1020',
      alpha: i === 0 ? 0.85 : 0.55,
      life: 0.22,
      shape: 'spark',
      glow: i === 0,
    });
  }
}

function vfxLifesteal(victim,wolf,healed){
 sfxLifesteal(wolf.x,wolf.y,wolf===p)
 if(!healed||!inView(wolf,240))return
 pushCapped(vfxSlashes,{style:'wolf_drain',target:wolf,x:victim.x,y:victim.y-26*bodyScale(victim),age:0,life:.34},VFX_LIMITS.slashes)
}

const wolfSpirit={
 ear:new Path2D('M4 -22L16 -20L39 -43L35 -15L45 -6L36 -6L44 8L28 3L20 19L4 26L12 10L6 -4Z'),
 face:new Path2D('M14 -16L34 -33L29 -11L38 -6L22 -6L12 8L18 -7Z'),
 eye:new Path2D('M4 4L24 -4L17 5L8 7Z'),
 shard:new Path2D('M-31 0L-6 -5L8 -3L18 0L1 5Z'),
 rush:new Path2D('M-1 0Q-.41 -16 -.06 -10L-.16 -5L0 -6L0 7L-.36 9L-.27 4Z'),
 fang:new Path2D('M-27 -15Q-1 -35 28 -18L17 -17L16 8L8 -13L-3 -11L-7 -4L-12 -12Z')
}
function wolfRushStart(q){
 if(vfxReducedMotion)return
 const ambush=q.activeMove.dashRange>160
 if(ambush)coreBurst('leaves',q,q.x,q.y-12,q.a)
 pushCapped(vfxSlashes,{style:'wolf_rush',ambush,target:q,token:q.contacts,x:q.x,y:q.y,angle:q.a,life:q.activeMove.dashRange/(q.activeMove.dashSpeed??640)+.15,age:0},VFX_LIMITS.slashes)
}
function drawWolfWake(sl){
 const q=sl.target
 if(!inView(sl,460)||vfxReducedMotion||q!==p&&!visible(q,p))return
 const len=sl.length||0
 if(len<5)return
 const fade=Math.min(1,(sl.life-sl.age)/.15)
 g.save()
 g.translate(sl.x,sl.y-25*bodyScale(q))
 g.rotate(sl.angle)
 g.translate(len,0)
 g.globalAlpha=fade
 for(let i=-1;i<=1;i++){
  g.save()
  g.translate(-5,i*14*fade)
  g.scale(Math.min(len,sl.ambush?(i?152:221):(i?96:139))*fade,fade*(i?.52:1.15))
  g.fillStyle=i?'#073737':'#470d2e';g.fill(wolfSpirit.rush)
  g.scale(.92,.71)
  g.fillStyle=i?(sl.ambush?'#9ce639':'#00bf98'):'#f52654';g.fill(wolfSpirit.rush)
  g.scale(.75,.44)
  g.fillStyle=i?'#aeffdc':'#fff3b7';g.fill(wolfSpirit.rush)
  g.restore()
 }
 g.restore()
}
function drawWolfSpirit(sl){
 const q=sl.target,u=Math.min(1,sl.age/sl.life)
 if(q&&(!q.hp||q!==p&&!visible(q,p)||!inView(q,200)))return
 g.save()
 g.lineJoin='round'
 g.globalAlpha=Math.min(1,(1-u)*3)
 if(sl.style==='wolf_drain'){
  const x=q.x,y=q.y-24*bodyScale(q)
  if(!vfxReducedMotion)for(let i=0;i<3;i++){
   const t=Math.min(1,(u-i*.08)*1.42)
   if(t<=0||t>=1)continue
   const h=35+9*i,dx=x-sl.x,dy=y-sl.y
   g.save()
   g.translate(sl.x+t*dx,sl.y+t*dy+4*h*t*(t-1))
   g.rotate(Math.atan2(dy+4*h*(2*t-1),dx))
   const scale=(.55-i*.09)*Math.sin(Math.PI*t)**.45
   g.scale(scale,scale)
   bearPaint(wolfSpirit.shard,'#f82052','#520c2b',5)
   g.scale(.7,.44);bearPaint(wolfSpirit.shard,'#fff3cb')
   g.restore()
  }
  if(u>.61){
   g.translate(x,y-13*(u-.61))
   g.scale(.72,.72)
   g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.moveTo(0,-9);g.lineTo(0,9)
   g.strokeStyle='#094939';g.lineWidth=9;g.stroke()
   g.strokeStyle='#82ffae';g.lineWidth=5;g.stroke()
  }
 }else if(sl.style==='wolf_form'){
  const k=vfxReducedMotion?1:1-(1-u)**3
  g.translate(q.x,q.y-35)
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   if(!vfxReducedMotion)for(let i=0;i<4;i++){
    const a=i*.64+u*3
    groveLeaf(45*Math.sin(a)+26,42-92*k+i*9,a,.36,groveColors.leaf)
   }
   g.translate(17+32*(1-k),7-13*k)
   g.scale(.78,.78)
   bearPaint(wolfSpirit.ear,'#103538','#06222c',3)
   bearPaint(wolfSpirit.face,'#24cd9c')
   bearPaint(wolfSpirit.eye,'#ff3255','#500e31',3)
   g.scale(.8,.6);bearPaint(wolfSpirit.eye,'#fff5be')
   g.restore()
  }
 }else{
  g.translate(sl.x,sl.y);g.rotate(sl.angle)
  const gap=14*Math.max(0,1-u*6)**2
  for(const s of [-1,1]){
   g.save();g.scale(1,s);g.translate(0,-gap)
   g.scale(1-u*.55,1-u*.75)
   bearPaint(wolfSpirit.fang,'#ed2052','#470e30',3)
   g.scale(.86,.85);bearPaint(wolfSpirit.fang,'#fff4cd')
   g.restore()
  }
  g.scale(1-u,.6*(1-u));bearPaint(bearInk.flash,'#fffbd4')
 }
 g.restore()
}

function vfxMorph(q, formId) {
  sfxMorph(q.x, q.y, formId, q === p);
  if(formId==='bear'){
    pushCapped(vfxSlashes,{style:'bear_bloom',target:q,x:q.x,y:q.y,life:.61,age:0},VFX_LIMITS.slashes)
    if(nearPlayer(q.x,q.y,440))addShake(4)
    return
  }
  pushCapped(vfxSlashes,{style:'wolf_form',target:q,x:q.x,y:q.y,age:0,life:.55},VFX_LIMITS.slashes)
  if(nearPlayer(q.x,q.y,440))addShake(3)
}

const venomArt={
 blade:new Path2D('M0 7 Q24 3 28 -10 L26 -4 Q40 -6 50 -19 Q45 -5 34 2 L41 3 Q21 13 0 7Z'),
 vein:new Path2D('M5 7 Q29 6 46 -13 Q35 5 5 7'),
 splash:new Path2D('M0 -9 Q19 -4 24 -9 C32 -19 40 -13 33 -6 Q30 -2 46 -3 C58 -5 55 6 45 4 Q25 1 19 6 L0 10Z'),
 shard:new Path2D('M-6 -3L7 -1L2 4L-3 2Z'),
 bead:new Path2D('M-6 0C-6 -8 6 -8 6 0S-6 8 -6 0'),
 glint:new Path2D('M-4 0Q-3 -6 2 -4L-2 -1Z')
}
const venomPool=new Path2D()
for(let i=0;i<11;i++){
 const m=new DOMMatrix().rotate((i+1)*360/11).scale(i%2?.76:1,1)
 venomPool.addPath(venomArt.splash,m)
}
function venomFx(kind,x,y,r,target=null){
 if(!target&&!inView({x,y},160))return
 pushCapped(vfxSlashes,{style:'venom',kind,x,y,r,target,age:0,life:kind==='attune'?.68:kind==='sting'?.39:.53},VFX_LIMITS.slashes)
}
function venomInk(path,color,width=2,edge='#341146'){
 g.lineWidth=width;g.strokeStyle=edge;g.stroke(path);g.fillStyle=color;g.fill(path)
}
function venomBubble(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 venomInk(venomArt.bead,'#aaff09',3,'#354007')
 g.fillStyle='#ffffdf';g.fill(venomArt.glint);g.restore()
}
function drawVenomFx(v,ground=false){
 const q=v.target,t=Math.min(1,v.age/v.life),splash=v.kind==='spill',bud=v.kind==='attune'
 if(q&&(!q.hp||q!==p&&!visible(q,p)||!inView(q,160)))return
 const k=1-(1-Math.min(1,t*2.6))**3,fade=Math.min(1,(1-t)*2.4)
 g.save();g.translate(q?q.x:v.x,q?q.y:v.y)
 g.globalAlpha*=fade;g.lineJoin='round'
 if(ground){
  const size=v.r*(.21+.79*k)*(1-.23*t*t)
  g.scale(size/53,size/53)
  g.fillStyle='#621478';g.fill(venomPool)
  g.scale(.81,.81)
  g.fillStyle='#9bdf09';g.fill(venomPool)
  g.restore();return
 }
 if(!splash)g.translate(0,bud?-19:-26)
 const n=vfxReducedMotion?4:splash?10:bud?8:5
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n+.32,h=i%2?1:.72
  if(!splash){
   g.save();g.rotate(a+(bud?1:-.42)*(1-k))
   g.translate(k*v.r*(.19+.45*t),0)
   const size=v.r/50*h*k*fade
   g.scale(size,size*(1.4-t))
   venomInk(venomArt.blade,i%2?'#a82bdd':'#7211a6',3)
   g.fillStyle='#edff78';g.fill(venomArt.vein)
   g.restore()
  }
  const d=v.r*h*(.23+.79*(1-(1-t)**2))
  const x=Math.cos(a)*d,y=Math.sin(a)*d*.76-v.r*t*(1-t)*(splash?2.8:1)
  if(splash&&i%2){
   g.save();g.translate(x,y);g.rotate(a+t*6)
   venomInk(venomArt.shard,'#d9fcff',2,'#492164');g.restore()
  }else venomBubble(x,y,(splash?1.35:.94)*h*fade)
 }
 if(t<.19&&!vfxReducedMotion){
  g.scale(v.r/53*(1-t*4),.6)
  g.fillStyle='#ffffce'
  for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.fill(venomArt.vein)}
 }
 g.restore()
}

function vfxPoisonSplash(x,y,radius){
 venomFx('spill',x,y,radius)
 sfxPoisonSplash(x,y,nearPlayer(x,y,220))
}

function vfxThornCast(x, y, angle, kind, sound=kind, local=false) {
  sfxThornCast(x, y, sound, kind==='pull'?nearPlayer(x,y,60):local);
  const palette = kind === 'poison'
    ? ['#a8ff4f', '#c96eff']
    : kind === 'pull'
      ? ['#d49a4a', '#5d8a2d']
      : kind === 'leaf'
        ? ['#a8f564', '#55b84b']
        : ['#bbfa53', '#368029'];
  if (kind !== 'leaf') {
    spawnRing({ x, y, r0: 4, r1: 28, width: 3, color: palette[0], sy: 0.9, life: 0.22, ground: false });
  }
  const n = kind === 'leaf' ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = angle + (visualRandom() - 0.5) * 1.1;
    const spd = 65 + visualRandom() * 115;
    spawnParticle({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.85,
      size: kind === 'leaf' ? 3 : 3.4,
      color: i % 2 === 0 ? palette[0] : palette[1],
      life: 0.18 + visualRandom() * 0.14,
      shape: kind === 'leaf' ? 'diamond' : 'spark',
      len: 10,
      glow: i % 2 === 0,
    });
  }
}

function vfxPull(src, target) {
  sfxPull(target.x, target.y, src === p || target === p);
  pushCapped(vfxSlashes, {
    style: 'bear_bind', target, x: target.x, y: target.y - 26,
    age: 0, life: 0.25,
  }, VFX_LIMITS.slashes);
}

function vfxWindPush(x, y, angle) {
  sfxWindPush(x, y, nearPlayer(x, y, 160));
  pushCapped(vfxSlashes, {
    style: 'wind_push',
    x,
    y: y - 26,
    angle,
    arc: 0.95,
    radius: 56,
    color: '#7ce8ff',
    core: '#e8fbff',
    dir: 1,
    life: 0.26,
    age: 0,
    width: 10,
  }, VFX_LIMITS.slashes);
  for (let i = 0; i < 10; i++) {
    const a = angle + (visualRandom() - 0.5) * 0.9;
    const spd = 140 + visualRandom() * 140;
    spawnParticle({
      x,
      y: y - 26,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 2.6,
      len: 16,
      color: i % 2 === 0 ? '#e8fbff' : '#7ce8ff',
      life: 0.20 + visualRandom() * 0.10,
      shape: 'spark',
      glow: true,
    });
  }
}

function vfxArrowImpact(x, y, angle, kind) {
  sfxArrowImpact(x, y, kind, nearPlayer(x, y, 90));
  const cy = y - 28;
  if (kind === 'leaf') {
    for (let i = 0; i < 6; i++) {
      const a = angle + Math.PI + (visualRandom() - 0.5) * 2.0;
      const spd = 45 + visualRandom() * 75;
      spawnParticle({
        x,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * 45 - 35,
        size: 3.6,
        color: i % 2 === 0 ? '#9ef55e' : '#4fa844',
        life: 0.34 + visualRandom() * 0.18,
        gravity: 90,
        shape: 'diamond',
      });
    }
    return;
  }
  const color = kind === 'heavy' ? '#ffda59' : '#c7ff70';
  spawnRing({ x, y: cy, r0: 6, r1: kind === 'heavy' ? 40 : 30, width: 3.5, color, sy: 1, life: 0.22, ground: false });
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + (kind === 'twin' ? Math.PI / 8 : 0);
    const spd = 95 + visualRandom() * 90;
    spawnParticle({
      x,
      y: cy,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 3,
      len: 12,
      color: i % 2 === 0 ? '#ffffff' : color,
      life: 0.18,
      shape: 'spark',
      glow: true,
    });
  }
}

function vfxStatusTick(q, type) {
  const isPoison = type === 'venom';
  spawnParticle({
    x: q.x + (visualRandom() - 0.5) * 26,
    y: q.y - 14 - visualRandom() * 28,
    vx: (visualRandom() - 0.5) * 14,
    vy: isPoison ? -42 - visualRandom() * 24 : 38 + visualRandom() * 24,
    size: isPoison ? 4 : 3,
    endSize: 0.8,
    color: isPoison ? (visualRandom() < 0.5 ? '#a6ff5e' : '#cf70ff') : '#ff3c5d',
    alpha: 0.85,
    life: 0.42,
    drag: 1.4,
    gravity: isPoison ? -12 : 120,
    glow: isPoison,
  });
}

function vfxBuff(q, color) {
  if(q.tripleShots>0)sfxTwinBow(q.x,q.y,'ready',q===p);
  else sfxBuff(q.x, q.y, q === p);
  spawnRing({ x: q.x, y: q.y, r0: 12, r1: 68 * bodyScale(q), width: 4, color: color || '#b9ff78', fill: 'rgba(185,255,120,0.16)', life: 0.40 });
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14;
    spawnParticle({
      x: q.x + Math.cos(a) * 18,
      y: q.y - 24 * bodyScale(q) + Math.sin(a) * 10,
      vx: Math.cos(a) * 90,
      vy: Math.sin(a) * 45 - 55,
      size: 3.2,
      color: i % 2 === 0 ? '#f4ffbd' : (color || '#b9ff78'),
      life: 0.36 + visualRandom() * 0.14,
      shape: 'diamond',
      glow: true,
    });
  }
}

function vfxDash(q) {
  if(q.profile.heroClass===ninjaHero)return ninjaArt.sound(q,"Dash")
  if(q.profile.heroClass===lancerHero)return lancerArt.sound(q,'dash')
  sfxDash(q.x, q.y, q === p);
  const bx = q.x - Math.cos(q.a) * 14;
  const by = q.y - Math.sin(q.a) * 8;
  spawnRing({ x: bx, y: by, r0: 6, r1: 32, width: 2.5, color: 'rgba(240,248,230,0.65)', life: 0.24 });
  for (let i = 0; i < 9; i++) {
    const spread = (visualRandom() - 0.5) * 1.1;
    const a = q.a + Math.PI + spread;
    const spd = 65 + visualRandom() * 95;
    spawnParticle({
      x: bx + (visualRandom() - 0.5) * 10,
      y: by - 4 - visualRandom() * 16,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.65 - 10,
      size: i % 3 === 0 ? 3.2 : 5 + visualRandom() * 2.5,
      endSize: 0.6,
      color: i % 3 === 0 ? q.profile.heroClass.color : '#dfe7cf',
      alpha: i % 3 === 0 ? 0.9 : 0.65,
      life: 0.24 + visualRandom() * 0.14,
      shape: i % 3 === 0 ? 'spark' : 'circle',
      len: 12,
      ground: i % 3 !== 0,
      glow: i % 3 === 0,
    });
  }
}

function vfxStepDust(q, boosted) {
  const count = boosted ? 3 : 1;
  for (let i = 0; i < count; i++) {
    spawnParticle({
      x: q.x + (visualRandom() - 0.5) * 16,
      y: q.y + (visualRandom() - 0.5) * 4,
      vx: -Math.cos(q.a) * (20 + visualRandom() * 30) + (visualRandom() - 0.5) * 18,
      vy: -8 - visualRandom() * 18,
      size: boosted ? 4.5 : 3.2,
      endSize: 0.6,
      color: boosted ? '#aef7ff' : '#d5dec2',
      alpha: boosted ? 0.72 : 0.42,
      life: boosted ? 0.26 : 0.22,
      ground: true,
    });
  }
}

function vfxHit(q, o, dealt, opts = {}) {
  if(opts.twin)sfxTwinBow(o.x,o.y,opts.sameVolley?'follow':'hit',q===p||o===p);
  else if(opts.electricArrow)sfxElectricArrow(o.x,o.y,'hit',q===p||o===p);
  else if(opts.bowAct)sfxBowBasic(o.x,o.y,opts.bowAct-2,true,q===p||o===p);
  else sfxHit(q, o, dealt, opts);
  if (opts.isDot) {
    const isPoison = opts.isDot === 'venom';
    for (let i = 0; i < 4; i++) vfxStatusTick(o, opts.isDot);
    spawnFloat(
      o.x + (visualRandom() - 0.5) * 20,
      o.y - 96 * bodyScale(o),
      '−' + damageText(dealt),
      isPoison ? '#b5ff63' : '#ff5f78',
      16,
      62,
      0.52
    );
    return;
  }

  const angle = opts.angle ?? q.a ?? 0;
  const cx = o.x - 16 * Math.cos(angle);
  const cy = o.y - 34 * bodyScale(o) - 12 * Math.sin(angle);
  if(opts.bearAct&&dealt>0&&!vfxReducedMotion&&inView(o,160)){
    pushCapped(vfxSlashes,{style:'bear_crush',x:cx,y:cy,angle,life:.17,age:0,heavy:opts.bearAct===4},VFX_LIMITS.slashes)
  }
  if(opts.wolfAct&&!vfxReducedMotion&&dealt>0&&inView(o,160)){
    pushCapped(vfxSlashes,{style:opts.wolfRush?'wolf_snap':'wolf_hit',x:cx,y:cy,angle,dir:1,radius:(opts.wolfAct===4?42:26)*bodyScale(q),life:.18,age:0},VFX_LIMITS.slashes)
  }
  if((opts.bladeAct||opts.crimson)&&inView(o,160)){
    const heavy=opts.bladeAct===4||opts.crimson
    if(heavy&&!opts.crimson&&!vfxReducedMotion){q.bladeHoldToken=q.contacts;q.bladeHoldUntil=q.t+.044}
    pushCapped(vfxSlashes,{style:'impact',x:cx,y:cy,angle:angle+(opts.bladeAct===3?-.44:.44),radius:heavy?92:65,age:0,life:heavy?.19:.14},VFX_LIMITS.slashes)
  }
  const isSpecial = Boolean(opts.ambush || opts.execute);
  const wolf = q.profile?.heroClass?.id === 'wolf';
  const color = opts.isTrap ? '#ff7c63' : opts.crimson ? '#ff3868' : opts.ambush ? '#c7ff5e' : opts.bladeAct ? '#ff2861' : opts.bearAct ? '#ffad38' : wolf ? '#ff426a' : '#ffe89c';
  spawnRing({
    x: cx,
    y: cy,
    r0: 4,
    hitAngle: angle,
    r1: isSpecial ? 42 : opts.launch ? 34 : 27,
    width: isSpecial ? 3.8 : 2.6,
    color,
    sy: 1,
    life: 0.20,
    ground: false,
  });
  const count = isSpecial ? 14 : opts.launch ? 11 : 7;
  for (let i = 0; i < count; i++) {
    const a = angle + (visualRandom() - 0.5) * 1.9;
    const spd = 110 + visualRandom() * 190;
    spawnParticle({
      x: cx,
      y: cy,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 35,
      size: isSpecial ? 3.4 : 2.4,
      len: isSpecial ? 15 : 10,
      color: i % 3 === 0 ? '#ffffff' : color,
      life: 0.16 + visualRandom() * 0.16,
      shape: 'spark',
      glow: true,
      drag: 4.5,
    });
  }
  const offX = opts.sameVolley ? 22 : (visualRandom() - 0.5) * 14;
  const offY = opts.sameVolley ? -20 : 0;
  const txt = '−' + damageText(dealt) + (isSpecial ? '!' : '');
  const textColor = opts.execute ? '#ff6f94' : opts.ambush ? '#cbff66' : opts.isTrap ? '#ff9375' : '#ffef9d';
  const size = isSpecial ? 29 : opts.launch ? 26 : 22;
  spawnFloat(o.x + offX, o.y - 112 * bodyScale(o) + offY, txt, textColor, size, isSpecial ? 115 : 95, isSpecial ? 0.72 : 0.55);
  if (opts.execute) {
    vfxExecuteProc(o);
    spawnFloat(o.x, o.y - 142 * bodyScale(o), 'KẾT LIỄU!', '#ff7698', 15, 78, 0.70);
  }
  if (q === p || o === p) {
    if((opts.bladeAct||opts.crimson)&&!vfxReducedMotion){
      const heavy=opts.launch||opts.crimson||opts.bladeAct===4
      bladeKick={age:0,angle:angle-(opts.bladeAct===4 ? .75 : 0),power:heavy?5:2.8}
    }else addShake(opts.execute ? 8 : opts.launch ? 5.5 : opts.ambush ? 4.5 : 2.8);
    if (o === p) damageVignette = Math.min(1, damageVignette + (isSpecial ? 0.7 : 0.42));
  }
}

function vfxKill(o, killer) {
  sfxKill(o, killer);
  const tone = o.profile.heroClass.color || '#ffbe6b';
  spawnRing({ x: o.x, y: o.y, r0: 10, r1: 86 * bodyScale(o), width: 6, color: '#ffcf6e', fill: 'rgba(255,140,80,0.22)', life: 0.48 });
  spawnRing({ x: o.x, y: o.y, r0: 4, r1: 58 * bodyScale(o), width: 3.5, color: tone, life: 0.36 });
  for (let i = 0; i < 22; i++) {
    const a = (Math.PI * 2 * i) / 22 + visualRandom() * 0.15;
    const spd = 85 + visualRandom() * 210;
    spawnParticle({
      x: o.x,
      y: o.y - 26 * bodyScale(o),
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.65 - 65 - visualRandom() * 90,
      size: 3.8 + visualRandom() * 3,
      color: i % 3 === 0 ? '#fff5cf' : i % 3 === 1 ? '#ff7d63' : tone,
      life: 0.42 + visualRandom() * 0.28,
      gravity: 240,
      drag: 2.0,
      shape: i % 2 === 0 ? 'diamond' : 'circle',
      glow: true,
    });
  }
  if (killer === p || o === p) {
    addShake(killer === p ? 9 : 7);
    if(killer===p)pushCapped(vfxSlashes,{style:'knockout',x:o.x,y:o.y-30*bodyScale(o),life:.49,age:0},VFX_LIMITS.slashes);
  }
}

function vfxLevelUp(q) {
  if(q.profile.level===15){
    q.ascendUntil=time+1.45;
  }
  sfxLevelUp(q);
  spawnRing({ x: q.x, y: q.y, r0: 12, r1: 82 * bodyScale(q), width: 5, color: '#ffe169', fill: 'rgba(255,220,90,0.22)', life: 0.58 });
  spawnRing({ x: q.x, y: q.y, r0: 8, r1: 56 * bodyScale(q), width: 3, color: '#fff8cf', life: 0.42 });
  spawnParticle({
    x: q.x,
    y: q.y - 6,
    vx: 0,
    vy: 0,
    size: 46 * bodyScale(q),
    endSize: 6,
    color: '#ffe57a',
    alpha: 0.55,
    life: 0.55,
    shape: 'pillar',
    glow: true,
  });
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 * i) / 18;
    const rad = 18 + visualRandom() * 18;
    spawnParticle({
      x: q.x + Math.cos(a) * rad,
      y: q.y - visualRandom() * 24,
      vx: Math.cos(a) * 38,
      vy: -95 - visualRandom() * 105,
      size: 3.5 + visualRandom() * 2.5,
      color: i % 2 === 0 ? '#fff6bd' : '#ffcf48',
      life: 0.52 + visualRandom() * 0.25,
      shape: 'diamond',
      glow: true,
      drag: 1.4,
    });
  }
  spawnFloat(q.x, q.y - 126 * bodyScale(q), q.profile.level===15?'CẤP TỐI ĐA':'CẤP ' + q.profile.level + '!', '#ffe678', 24, 68, 0.95);
}

function vfxPickup(x, y, color, count = 8, label = null, silent = false) {
  if (!silent) sfxPickup(x, y, color, nearPlayer(x, y, 56));
  spawnRing({ x, y, r0: 6, r1: 30, width: 2.5, color, life: 0.28 });
  for (let i = 0; i < count; i++) {
    const a = visualRandom() * Math.PI * 2;
    const spd = 40 + visualRandom() * 90;
    spawnParticle({
      x,
      y: y - 14,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.55 - 45 - visualRandom() * 45,
      size: 2.8 + visualRandom() * 2,
      color: i % 2 === 0 ? '#ffffff' : color,
      life: 0.30 + visualRandom() * 0.18,
      shape: 'diamond',
      glow: true,
    });
  }
  if (label) spawnFloat(x, y - 92, label, color, 16, 75, 0.7);
}

function vfxExplosion(x, y) {
  sfxExplosion(x, y);
  spawnRing({ x, y, r0: 12, r1: 92, width: 9, color: '#ff962e', fill: 'rgba(255,155,40,0.36)', life: 0.44, cracks: 7 });
  spawnRing({ x, y, r0: 8, r1: 68, width: 5, color: '#fff3a8', fill: 'rgba(255,244,155,0.45)', life: 0.26 });
  for (let i = 0; i < 24; i++) {
    const a = visualRandom() * Math.PI * 2;
    const spd = 85 + visualRandom() * 235;
    const isSmoke = i >= 16;
    spawnParticle({
      x: x + Math.cos(a) * 8,
      y: y - 12 + Math.sin(a) * 6,
      vx: Math.cos(a) * (isSmoke ? spd * 0.45 : spd),
      vy: Math.sin(a) * (isSmoke ? spd * 0.35 : spd * 0.65) - (isSmoke ? 75 : 55),
      size: isSmoke ? 12 + visualRandom() * 8 : 4 + visualRandom() * 4,
      endSize: isSmoke ? 24 : 0.8,
      color: isSmoke ? '#3a3430' : i % 2 === 0 ? '#ffe873' : '#ff6f28',
      alpha: isSmoke ? 0.52 : 1,
      life: isSmoke ? 0.56 + visualRandom() * 0.22 : 0.30 + visualRandom() * 0.20,
      gravity: isSmoke ? -20 : 280,
      drag: isSmoke ? 2.4 : 3.2,
      glow: !isSmoke,
    });
  }
  if (nearPlayer(x, y, 520)) {
    const falloff = 1 - dist(p, { x, y }) / 520;
    addShake(3 + 8 * falloff);
  }
}

function vfxMuzzle(x, y, angle, color, tier = 0, playSound = true) {
  const numericTier = typeof tier === 'boolean' ? (tier ? 2 : 0) : tier;
  if(playSound)sfxMuzzle(x, y, numericTier, nearPlayer(x, y, 60));
  if (numericTier >= 1) {
    spawnRing({ x, y: y - 28, r0: 4, r1: numericTier >= 3 ? 34 : numericTier === 2 ? 28 : 20, width: numericTier >= 3 ? 4 : 3, color, sy: 0.9, life: 0.22, ground: false });
  }
  if (numericTier === 2) {
    spawnRing({ x, y: y - 28, r0: 2, r1: 18, width: 2.5, color: '#fff8c4', sy: 0.9, life: 0.16, ground: false });
  }
  if (numericTier >= 3) {
    pushCapped(vfxSlashes, {
      style: 'wind_push',
      x,
      y: y - 28,
      angle,
      arc: 0.72,
      radius: 36,
      color: '#7ce8ff',
      core: '#e8fbff',
      dir: 1,
      life: 0.20,
      age: 0,
      width: 7,
    }, VFX_LIMITS.slashes);
  }
  const n = numericTier >= 3 ? 11 : numericTier === 2 ? 8 : numericTier === 1 ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const a = angle + (visualRandom() - 0.5) * (numericTier >= 2 ? 0.95 : 0.6);
    const spd = 75 + visualRandom() * (numericTier >= 2 ? 150 : 110);
    spawnParticle({
      x,
      y: y - 28,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: numericTier >= 2 ? 2.8 : 2,
      len: numericTier >= 3 ? 14 : 9,
      color: i % 2 === 0 ? '#ffffff' : color,
      life: 0.14 + visualRandom() * 0.10,
      shape: 'spark',
      glow: true,
    });
  }
}

function vfxArrowWall(x, y, angle, color, height = 26, visible = true) {
  sfxArrowWall(x, y);
  for (let i = 0; i < 6; i++) {
    const a = angle + Math.PI + (visualRandom() - 0.5) * 1.4;
    const spd = 60 + visualRandom() * 110;
    spawnParticle({
      x,
      y: y - height,
      alpha: visible ? 1 : 0,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 20,
      size: 2.5,
      color: i % 2 === 0 ? '#c9bfab' : color,
      life: 0.20 + visualRandom() * 0.12,
      gravity: 220,
    });
  }
}

function vfxRespawn(q) {
  q.arrivedAt=time;q.ascendUntil=0;
  sfxRespawn(q);
  spawnRing({ x: q.x, y: q.y, r0: 10, r1: 68, width: 4, color: '#79f2ff', fill: 'rgba(121,242,255,0.18)', life: 0.48 });
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    spawnParticle({
      x: q.x + Math.cos(a) * 20,
      y: q.y - 6,
      vx: Math.cos(a) * 28,
      vy: -70 - visualRandom() * 65,
      size: 3.2,
      color: i % 2 === 0 ? '#e3fdff' : '#6ae3ff',
      life: 0.44 + visualRandom() * 0.16,
      shape: 'diamond',
      glow: true,
    });
  }
}

function vfxLand(q) {
  sfxLand(q);
  spawnRing({ x: q.x, y: q.y, r0: 6, r1: 36 * bodyScale(q), width: 3, color: 'rgba(220,210,185,0.75)', life: 0.28 });
  for (let i = 0; i < 8; i++) {
    const a = visualRandom() * Math.PI * 2;
    const spd = 45 + visualRandom() * 65;
    spawnParticle({
      x: q.x + Math.cos(a) * 10,
      y: q.y,
      vx: Math.cos(a) * spd,
      vy: -25 - visualRandom() * 25,
      size: 4 + visualRandom() * 2,
      endSize: 0.8,
      color: '#c7bd9d',
      alpha: 0.65,
      life: 0.28 + visualRandom() * 0.12,
      ground: true,
    });
  }
}

function updateVfx(dt) {
  const stepDt = Math.max(0, dt);
  let live=0
  for (let i = 0; i < vfxParticles.length; i++) {
    const pt = vfxParticles[i];
    pt.age += stepDt;
    if (pt.age >= pt.life) {
      freeParticles.push(pt);
      continue;
    }
    vfxParticles[live++]=pt
    const damp = Math.exp(-pt.drag * stepDt);
    pt.vx *= damp;
    pt.vy = pt.vy * damp + pt.gravity * stepDt;
    pt.x += pt.vx * stepDt;
    pt.y += pt.vy * stepDt;
    if (pt.shape === 'spark') pt.angle = Math.atan2(pt.vy, pt.vx);
    else pt.angle += pt.spin * stepDt;
  }
  vfxParticles.length=live
  for (let i = vfxRings.length - 1; i >= 0; i--) {
    vfxRings[i].age += stepDt;
    if (vfxRings[i].age >= vfxRings[i].life) vfxRings.splice(i, 1);
  }
  for (let i = vfxSlashes.length - 1; i >= 0; i--) {
    const sl=vfxSlashes[i]
    if(sl.style==='wolf_rush'&&sl.token){
      if(sl.target.contacts===sl.token)sl.length=Math.hypot(sl.target.x-sl.x,sl.target.y-sl.y)
      else{sl.life=Math.min(sl.life,sl.age+.15);sl.token=null}
    }
    vfxSlashes[i].age += stepDt;
    if (vfxSlashes[i].age >= vfxSlashes[i].life) vfxSlashes.splice(i, 1);
  }
  live=0
  for (let i = 0; i < vfxFloats.length; i++) {
    const fl = vfxFloats[i];
    fl.age += stepDt;
    if (fl.age >= fl.life) {
      freeFloats.push(fl);
      continue;
    }
    vfxFloats[live++]=fl
    fl.y -= fl.vy * stepDt;
    fl.vy *= Math.exp(-2.8 * stepDt);
  }
  vfxFloats.length=live
  shakeMag = Math.max(0, shakeMag - stepDt * 28);
  damageVignette = Math.max(0, damageVignette - stepDt * 2.2);
  if (!vfxReducedMotion && shakeMag > 0.15) {
    shakeX = (visualRandom() * 2 - 1) * shakeMag;
    shakeY = (visualRandom() * 2 - 1) * shakeMag;
  } else {
    shakeX = 0;
    shakeY = 0;
  }
  if(bladeKick){
    const k=bladeKick
    k.age+=stepDt
    const u=k.age/.19
    if(u>=1||vfxReducedMotion)bladeKick=null
    else{
      const d=-k.power*Math.sin(u*8)*(1-u)**2*1.5
      shakeX+=d*Math.cos(k.angle)
      shakeY+=d*Math.sin(k.angle)
    }
  }
}

function chiefTrail(radius,angle,dir,span,width,hot){
  g.save();
  g.rotate(angle);
  g.scale(1,dir);
  for(const [offset,weight,color] of [[0,1,'#541f20'],[2,.86,'#e44115'],[3,.58,hot?'#ff8920':'#ffb619'],[4,.25,'#fffbd2'],[width+4,.1,'#ffdf63']]){
    const r=radius-offset;
    g.fillStyle=color;
    g.beginPath();
    g.arc(0,0,r,-span,0);
    g.lineTo(r-width*weight*.62,4);
    for(let i=0;i<=16;i++){
      const t=i/16,a=-span*t;
      const d=r-width*weight*(1-t)*(.82+Math.sin(t*Math.PI)*.55+(i%4===1?.25:0));
      g.lineTo(d*Math.cos(a),d*Math.sin(a));
    }
    g.fill();
  }
  for(let i=0;i<5;i++){
    g.rotate(-span*.17);
    const x=radius+4+i%2*4;
    g.fillStyle=i%2?'#ff8420':'#fffbc3';
    g.beginPath();g.moveTo(x,-10);g.lineTo(x+3,0);g.lineTo(x,6);g.lineTo(x-2,1);g.fill();
  }
  g.restore();
}

function chiefRock(x,y,size,angle){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  g.beginPath();g.moveTo(-.6,0);g.lineTo(-.42,-.72);g.lineTo(.22,-1.4);g.lineTo(.62,-.54);g.lineTo(.48,.1);g.closePath();
  g.fillStyle='#54252a';g.fill();g.strokeStyle='#351722';g.lineWidth=.09;g.stroke();
  g.beginPath();g.moveTo(-.56,-.05);g.lineTo(-.4,-.72);g.lineTo(.22,-1.4);g.lineTo(.04,-.54);g.fillStyle='#bf5321';g.fill();
  g.beginPath();g.moveTo(-.4,-.72);g.lineTo(.22,-1.4);g.lineTo(.11,-.94);g.lineTo(-.28,-.54);g.fillStyle='#ffeb83';g.fill();
  g.restore();
}

function drawQuake(r) {
  const u = r.age / r.life;
  const wave = 1 - Math.max(0, 1 - u * 4) ** 3;
  const reach = r.r1 * wave;
  const fade = Math.min(1, (1 - u) * 2);
  g.save();
  g.translate(r.x, r.y);
  g.rotate(r.angle);
  g.globalAlpha *= fade;
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r.r1, -r.arc, r.arc);
  g.closePath();
  g.clip();
  const heat = g.createRadialGradient(0, 0, 0, 0, 0, r.r1);
  heat.addColorStop(0, '#ffb82b88');
  heat.addColorStop(0.57, '#71300e99');
  heat.addColorStop(1, '#36150822');
  g.fillStyle = heat;
  g.fill();
  g.lineJoin = 'round';
  for (let i = -3; i <= 3; i++) {
    g.save();
    g.rotate(i * r.arc / 3.5);
    const d = reach * (1 - Math.abs(i % 2) * 0.13);
    const y = Math.cos(i * 4) * 8;
    const crack = new Path2D();
    crack.moveTo(10, 0);
    crack.lineTo(d * 0.38, y - 4);
    crack.lineTo(d * 0.52, -y - 4);
    crack.lineTo(d * 0.69, y - 4);
    crack.lineTo(d * 0.83, -y);
    crack.lineTo(d, y);
    crack.lineTo(d * 0.83, 4 - y);
    crack.lineTo(d * 0.69, y + 3);
    crack.lineTo(d * 0.52, 6 - y);
    crack.lineTo(d * 0.37, y + 2);
    crack.closePath();
    g.strokeStyle = '#361907';
    g.lineWidth = 5;
    g.stroke(crack);
    g.fillStyle = u < 0.25 ? '#fff6a2' : u < 0.55 ? '#ff941b' : '#703517';
    g.fill(crack);
    g.translate(d * 0.79, y);
    g.rotate(i * 0.27);
    const h = Math.sin(Math.PI * Math.min(1, u * 1.7)) * (i % 2 ? 16 : 28);
    g.beginPath();
    g.moveTo(-8, -9);
    g.lineTo(h, -6);
    g.lineTo(h + 9, 3);
    g.lineTo(0, 12);
    g.lineTo(-12, 3);
    g.closePath();
    g.strokeStyle = '#45250e';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#955023';
    g.fill();
    g.beginPath();
    g.moveTo(-8, -9);
    g.lineTo(h, -6);
    g.lineTo(1, 2);
    g.lineTo(-12, 3);
    g.fillStyle = '#ee9f43';
    g.fill();
    g.restore();
  }
  for(let i=-4;i<=4;i++){
    const a=i*r.arc*.21;
    const t=clamp((u-.025*Math.abs(i))*2,0,1);
    const d=r.r1*(.58+.23*(i%2===0)+.09*t);
    const size=(i%2===0?24:16)*Math.sin(Math.PI*Math.sqrt(t));
    if(size>0)chiefRock(d*Math.cos(a),d*Math.sin(a),size,a+Math.PI/2);
  }
  g.globalAlpha *= Math.max(0, 1 - u * 2.6);
  for (const [width, color] of [[15, '#ff8019'], [6, '#fff9be']]) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.beginPath();
    g.arc(0, 0, reach * 0.96, -r.arc, r.arc);
    g.stroke();
  }
  g.restore();
}

function drawRingItem(r) {
  if(!inView(r,Math.max(300,r.r1||0)+80))return
  if (r.quake) return drawQuake(r);
  if (r.stomp) return drawBearStomp(r);
  const u = Math.min(1, r.age / r.life);
  const ease = 1 - (1 - u) * (1 - u);
  const rad = r.r0 + (r.r1 - r.r0) * ease;
  const alpha = 1 - u;
  g.save();
  g.translate(r.x, r.y);
  g.scale(1, r.sy);
  g.globalAlpha = alpha;
  if (r.hitAngle != null && u < 0.52) {
    const fade = 1 - u / 0.52;
    const reach = r.r1 * (1.25 - 0.45 * fade);
    g.save();
    g.rotate(r.hitAngle);
    g.globalAlpha = fade;
    for (let i = 0; i < 2; i++) {
      g.fillStyle = i ? '#fffdf2' : r.color;
      g.beginPath();
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6;
        const d = j % 2 ? reach * 0.23 : j % 6 ? reach * 0.65 : reach;
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      g.closePath();
      g.fill();
      g.scale(0.69, 0.69);
    }
    g.restore();
  }
  if (r.fill) {
    g.fillStyle = r.fill;
    g.beginPath();
    g.arc(0, 0, rad, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = r.color;
  g.lineWidth = Math.max(1, r.width * (1 - u * 0.6));
  if (r.dash) g.setLineDash(r.dash);
  g.beginPath();
  g.arc(0, 0, rad, r.arcStart, r.arcEnd);
  g.stroke();
  if (r.cracks) {
    g.setLineDash([]);
    for (let i = 0; i < r.cracks; i++) {
      const a = r.seed + (Math.PI * 2 * i) / r.cracks;
      const x1 = Math.cos(a) * rad * 0.22;
      const y1 = Math.sin(a) * rad * 0.22;
      const x2 = Math.cos(a + 0.09) * rad * 0.64;
      const y2 = Math.sin(a + 0.09) * rad * 0.64;
      const x3 = Math.cos(a - 0.03) * rad * 0.98;
      const y3 = Math.sin(a - 0.03) * rad * 0.98;
      g.lineWidth = 4.2 * (1 - u * 0.45);
      g.strokeStyle = r.crackColor;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.lineTo(x3, y3);
      g.stroke();
      if (r.crackGlow) {
        g.lineWidth = 1.6 * (1 - u * 0.5);
        g.strokeStyle = r.crackGlow;
        g.stroke();
      }
    }
  }
  g.restore();
}

function drawParticleItem(pt){
 drawParticleLayer(pt.ground,[pt])
}
function drawParticleLayer(ground,particles=vfxParticles){
 if(!particles.length)return
 g.save()
 let glow=false
 g.lineCap='round'
 for(const pt of particles){
  if(pt.ground!==ground||!inView(pt,pt.shape==='pillar'?232:90))continue
  const u=pt.age/pt.life,alpha=pt.alpha*(1-u)
  if(alpha<=.01)continue
  if(glow!==pt.glow){
   glow=pt.glow
   g.globalCompositeOperation=glow?'lighter':'source-over'
  }
  const {x,y}=pt,size=pt.size+(pt.endSize-pt.size)*u
  g.globalAlpha=alpha
  if(pt.shape==='spark'){
   const dx=pt.len*Math.cos(pt.angle),dy=pt.len*Math.sin(pt.angle),trail=1-u*.35
   g.strokeStyle=pt.color;g.lineWidth=Math.max(1,size*.85)
   g.beginPath();g.moveTo(x-dx*trail,y-dy*trail);g.lineTo(x+dx*.35,y+dy*.35);g.stroke()
  }else if(pt.shape==='pillar'){
   const w=Math.max(4,size),grad=g.createLinearGradient(x,y,x,y-220)
   grad.addColorStop(0,pt.color);grad.addColorStop(1,'rgba(255,230,120,0)')
   g.fillStyle=grad;g.fillRect(x-w,y-220,w*2,220)
  }else{
   g.fillStyle=pt.color
   if(pt.shape==='diamond'){
    g.save();g.translate(x,y);g.rotate(pt.angle+Math.PI/4)
    g.fillRect(-size,-size,size*2,size*2);g.restore()
   }else if(pt.shape==='plus'){
    g.fillRect(x-size*.9,y-size*.32,size*1.8,size*.64)
    g.fillRect(x-size*.32,y-size*.9,size*.64,size*1.8)
   }else{
    g.beginPath();g.arc(x,y,Math.max(.5,size),0,Math.PI*2);g.fill()
   }
  }
 }
 g.restore()
}

const bearInk={
 claw:new Path2D('M-54 12 Q-10 -32 49 -7 L34 -6 L51 0 Q21 -8 7 -2 L16 -9 Q-9 -8 -54 12Z'),
 ridge:new Path2D('M-43 6 Q2 -27 46 -7 L26 -9 L31 -6 Q1 -14 -43 6Z'),
 ivory:new Path2D('M-28 -2 Q-2 -18 25 -12 L8 -12 L12 -11 Q-3 -13 -28 -2Z'),
 slab:new Path2D('M22 3L48 5L69 16L94 8L85 29L56 37L41 23L29 22Z'),
 bevel:new Path2D('M22 3L48 5L69 16L94 8L71 21L45 10L29 22Z'),
 fissure:new Path2D('M6 -4 L38 -9 L53 2 L86 -6 L92 -2 L126 -12 L93 5 L85 1 L60 10 L66 26 L48 9 L37 1 L9 6Z'),
 ember:new Path2D('M10 -1 L38 -6 L54 6 L85 -4 L91 1 L117 -9 L91 3 L85 -1 L53 9 L37 -2Z'),
 flash:new Path2D('M-46 1 L-9 -5 L-18 -31 L-2 -10 L15 -42 L9 -7 L38 -15 L15 0 L49 6 L10 8 L20 31 L0 12 L-22 37 L-10 9Z'),
 fang:new Path2D('M-14 -4 Q-13 -22 8 -18 L3 -14 Q20 -15 26 1 Q13 -10 1 -5 L6 -1 L-11 5Z'),
 antler:new Path2D('M0 0 Q35 -6 46 -47 L47 -22 L63 -37 Q57 -10 34 -4 L40 -17 L19 2Z')
}
function bearPaint(path,fill,line,width=2){
 if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(path)}
 g.fillStyle=fill;g.fill(path)
}
function drawBearStomp(r){
 const u=Math.min(1,r.age/r.life),wave=1-Math.max(0,1-u*3.6)**3
 if(!wave)return
 g.save()
 g.translate(r.x,r.y)
 g.scale(r.r1/134,r.r1/134)
 g.rotate(r.seed)
 g.lineJoin='round'
 const fade=Math.min(1,(1-u)*2.8)
 g.globalAlpha=fade
 g.save()
 g.scale(wave,wave)
 for(let k=0;k<10;k++){
  g.rotate(Math.PI/5)
  g.save()
  g.scale(k%2?.81:1,k%2?-1:1)
  bearPaint(bearInk.slab,u<.32?'#ba6226':'#96572b','#562d21',2.3)
  bearPaint(bearInk.bevel,u<.32?'#ffc04d':'#dd9448')
  bearPaint(bearInk.fissure,'#823c20','#482321',3)
  if(u<.72)bearPaint(bearInk.ember,u<.31?'#fffbc0':'#ff9a27')
  g.restore()
 }
 g.restore()
 if(u<.57){
  g.globalAlpha=1-u/.57
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3)
   traceCrescent(133*wave,119*wave,-.74,.11,false)
   g.strokeStyle='#79321c';g.lineWidth=2;g.stroke();g.fillStyle='#ff8c15';g.fill()
   traceCrescent(131*wave,125*wave,-.69,.04,false)
   g.fillStyle='#fff9b9';g.fill()
  }
 }
 if(!vfxReducedMotion){
  g.globalAlpha=fade
  for(let i=0;i<12;i++){
   const a=i*2.4,d=(52+i%4*17)*wave
   chiefRock(Math.cos(a)*d,Math.sin(a)*d-4*u*(1-u)*(26+i%3*17), (8+i%4*2)*fade,a+u*4)
  }
 }
 g.restore()
}

function drawGroundVfx() {
  for(const a of arrows)if(a.jade?.id===4&&inView(a,380))jadeArt.shot(a)
  for(const sl of vfxSlashes)if(sl.style==='jade'&&(sl.id===2||sl.id===4)&&inView(sl,160))jadeArt.burst(sl,true)
  ninjaArt.ground(g)
  for(const sl of vfxSlashes)if(sl.style==='venom'&&sl.kind==='spill'&&inView(sl,160))drawVenomFx(sl,true)
  for(const sl of vfxSlashes)if(sl.style==='wolf_rush')drawWolfWake(sl)
  if(!vfxReducedMotion)for(const sl of vfxSlashes){
    if(sl.style!=='impact'||!inView(sl,170))continue
    const u=sl.age/sl.life
    g.save()
    g.translate(sl.x,sl.y)
    g.globalAlpha=(1-u)**2*.58
    const shade=g.createRadialGradient(0,0,22,0,0,148)
    shade.addColorStop(0,'#1a0634')
    shade.addColorStop(.5,'#300938be')
    shade.addColorStop(1,'#1e003000')
    g.fillStyle=shade
    g.fillRect(-148,-148,296,296)
    g.restore()
  }
  for (const r of vfxRings) if (r.ground) drawRingItem(r);
  drawParticleLayer(true)
}

function traceCrescent(rOuter, rInner, startA, endA, ccw, tipBias = 0) {
  const steps = 14;
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const x = Math.cos(a) * rOuter;
    const y = Math.sin(a) * rOuter;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const belly = Math.pow(Math.sin(t * Math.PI), 0.72 + tipBias);
    const ri = rOuter - (rOuter - rInner) * belly;
    g.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
  }
  g.closePath();
}

function drawDiamondBlade(len, thickness, rot, outerColor, coreColor, shadowColor) {
  g.save();
  g.rotate(rot);
  if (shadowColor) {
    g.fillStyle = shadowColor;
    g.beginPath();
    g.moveTo(-len, 0);
    g.lineTo(0, -thickness * 1.35);
    g.lineTo(len, 0);
    g.lineTo(0, thickness * 1.35);
    g.closePath();
    g.fill();
  }
  g.fillStyle = outerColor;
  g.beginPath();
  g.moveTo(-len, 0);
  g.lineTo(0, -thickness);
  g.lineTo(len, 0);
  g.lineTo(0, thickness);
  g.closePath();
  g.fill();
  g.fillStyle = coreColor;
  g.beginPath();
  g.moveTo(-len * 0.85, 0);
  g.lineTo(0, -thickness * 0.38);
  g.lineTo(len * 0.85, 0);
  g.lineTo(0, thickness * 0.38);
  g.closePath();
  g.fill();
  g.restore();
}

function drawStar4(rad, color, strokeColor) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rad : rad * 0.22;
    const a = (i * Math.PI) / 4;
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  if (strokeColor) {
    g.strokeStyle = strokeColor;
    g.lineWidth = 2.6;
    g.stroke();
  }
  g.fill();
}

function makeWolfFrames(sheet=document.createElement('canvas')){
 sheet.width=128*12
 sheet.height=96*4
 const c=sheet.getContext('2d')
 function shard(x,y,a,w,h,color){
  c.save()
  c.translate(x,y)
  c.rotate(a)
  c.fillStyle=color
  c.beginPath()
  c.moveTo(-w,0)
  c.lineTo(0,-h)
  c.lineTo(w*.6,0)
  c.lineTo(0,h)
  c.fill()
  c.restore()
 }
 const jade=['#093634','#00b68a','#80ffcd','#ffffc1']
 const blood=['#480f2d','#d81745','#ff7961','#fffad7']
 function claw(x,y,length,bend,width,palette){
  c.save()
  c.translate(x,y)
  c.scale(length/60,width)
  for(let layer=0;layer<4;layer++){
   const start=[0,4,12,26][layer],end=[60,57,55,49][layer]
   c.beginPath()
   for(let j=0;j<=40;j++){
    const x=start+(end-start)*(1-Math.abs(20-j)/20)
    const t=x/60
    const edge=Math.sin(Math.PI*t)*(.38+t)*[5,3.6,2.1,1][layer]
    const notch=j===30?2.4:0
    const y=-bend*t*(1-t)*4/width+Math.sin(Math.PI*t)*[0,-.2,-1.1,-1.6][layer]
    c.lineTo(x,y+(j<=20?-edge:edge-notch))
   }
   c.fillStyle=palette[layer]
   c.fill()
  }
  c.restore()
 }
 for(let row=0;row<4;row++)for(let i=0;i<12;i++){
  c.save()
  c.translate(128*i+64,96*row+48)
  const t=i/12
  const power=Math.min(1,(i+1)/3,(12-i)/6)
  if(row===0||row===3){
   const back=row===3
   c.rotate(back?.83-.38*t:.21+.34*t)
   for(let k=-1;k<=1;k++){
    const phase=Math.max(0,i-(back?1-k:k+1)*.65)
    const reach=1-(1-Math.min(1,(phase+1)/5))**3
    const tail=Math.max(0,(phase-3)/9)**1.4
    const x=-25+tail*62+Math.abs(k)*6
    const end=-18+(k===0?65:k<0?55:48)*reach
    const y=k*(back?14:11)+10*t
    if(end>x+4)claw(x,y,end-x,(back?21:12)*(1-tail),power*(k===0?1.12:.69),jade)
    if(i>3)shard(end+5*t,y+10*t,.6,6*(1-t),1.8*(1-t),k?jade[2]:jade[3])
   }
  }else if(row===1){
   for(const side of [-1,1]){
    c.save()
    c.scale(1,side)
    c.translate(-21+12*t,24*Math.max(0,1-i/2)**2+14)
    c.rotate(-.54)
    claw(0,0,48*power,-12*power,1.25*power,blood)
    claw(10,4,21*power,-6*power,.65*power,blood)
    c.restore()
   }
  }else{
   for(let k=0;k<8;k++){
    const a=(k-3.5)*.41
    const d=(6+40*t)*(.6+.19*(k%3))
    shard(Math.cos(a)*d,Math.sin(a)*d,a,10*(1-t),2*(1-t),k%2?jade[2]:jade[3])
   }
   const f=Math.max(0,1-i/4)
   shard(0,0,-.98,26*f,4*f,jade[3])
   shard(0,0,.59,19*f,2*f,'#ffffff')
  }
  c.restore()
 }
 return sheet
}
const wolfFrames=makeWolfFrames()
wolfFrames.addEventListener('contextrestored',()=>makeWolfFrames(wolfFrames))
function drawWolfRake(sl,u){
 const row=sl.style==='wolf_claw'?(sl.dir<0?3:0):sl.style==='wolf_bite'?1:2
 const frame=row===1&&u>=.17&&u<.34?2:Math.min(11,Math.floor(12*u))
 const size=sl.radius/(row===0||row===3?76:42)
 g.rotate(sl.angle)
 g.scale(size,size*sl.dir)
 g.imageSmoothingEnabled=false
 g.drawImage(wolfFrames,frame*128,row*96,128,96,-96,-72,192,144)
}

function drawBearSwipe(sl,u,side,maul){
 const sweep=1-(1-Math.min(1,u*1.65))**3
 const size=sl.radius/77
 g.save()
 g.rotate(sl.angle)
 g.scale(size,size*side)
 g.lineJoin='round'
 if(maul){
  g.translate(6,58*sweep-36)
  g.rotate(1.34)
 }else{
  g.translate(17*sweep-8,30*sweep-18)
  g.rotate((side<0?.92:.64)*sweep-.23)
 }
 for(let i=-1;i<=1;i++){
  const stretch=Math.min(1,.34+u*4)*(1-u*u)
  g.save()
  g.translate(i===0?0:-9,i*14)
  g.scale(stretch*(i===0?1:.76), (1-u*.65)*(maul?1.2:.85))
  bearPaint(bearInk.claw,'#d64b13','#51231c',3)
  bearPaint(bearInk.ridge,'#ffb314')
  bearPaint(bearInk.ivory,'#fffdd1')
  g.restore()
 }
 g.restore()
}

function drawBearBloom(sl,u){
 const q=sl.target,k=1-(1-u)**3
 g.translate(q.x-sl.x,q.y-sl.y-32)
 g.lineJoin='round'
 for(const side of [-1,1]){
  g.save()
  g.scale(side,1)
  g.translate(26,-29*k)
  g.scale(.44+.45*k,.25+.56*k)
  bearPaint(bearInk.antler,'#ffc536','#63310f',3)
  g.scale(.94,.83)
  bearPaint(bearInk.antler,'#fff4a1')
  g.restore()
 }
 if(!vfxReducedMotion)for(let i=0;i<9;i++){
  const a=i*2.4+k*1.5
  groveLeaf(Math.cos(a)*(35+39*k),34-k*(63+i*8)+Math.sin(a)*16,a,.35+.22*(i%2),groveColors.root)
 }
}

const bladeFrames=new Map()
function bladeFrame(kind,t){
 const count=kind==='dash'?1:24
 const frame=clamp(Math.floor(t*count),0,count-1)
 const key=kind+frame
 if(bladeFrames.has(key))return bladeFrames.get(key)
 const sheet=document.createElement('canvas')
 sheet.width=kind==='blade_cut'?168:kind==='blade_twin'?132:128
 sheet.height=kind==='blade_fang'?160:128
 sheet.addEventListener('contextrestored',()=>{if(bladeFrames.get(key)===sheet)bladeFrames.delete(key)})
 const ctx=sheet.getContext('2d')
 ctx.translate(sheet.width/2,sheet.height/2)
 ctx.scale(.5,.5)
 const u=frame/count
 function paint(path,color){
  ctx.fillStyle=color
  ctx.fill(new Path2D(path))
 }
 function glow(x,y,r){
  const light=ctx.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,'#ffb69add')
  light.addColorStop(.36,'#ff154b85')
  light.addColorStop(1,'#ec004800')
  ctx.fillStyle=light
  ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function shard(x,y,a,len,w,color){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(a)
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(-len*.18,0)
  ctx.lineTo(0,-w)
  ctx.lineTo(len,0)
  ctx.lineTo(0,w*.65)
  ctx.fill()
  ctx.restore()
 }
 const ink='#170d36',violet='#5b21ac',pink='#fa147b',ice='#66fff6',white='#fffde9'
 function cut(x,y,a,length,width,reverse=false){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(a)
  ctx.scale(length/100,width/20)
  paint('M-98 1L-43 -6L-60 -12L-8 -9L-16 -20L38 -9L23 -14L100 0L30 8L52 12L-13 11L-46 19L-33 9L-77 10L-51 4Z',ink)
  paint('M-80 2L-17 -7L-22 -13L33 -6L18 -9L96 0L16 5L22 8L-41 7L-29 3Z',reverse?violet:pink)
  paint('M-83 0L-7 -4L-16 -7L92 0L-21 4Z',reverse?ice:'#ffb0ce')
  paint('M-77 0L9 -2L101 0L-24 2Z',white)
  shard(-19,-15,-.09,78,1.5,reverse?pink:ice)
  shard(-45,13,.02,48,1.6,white)
  ctx.restore()
 }
 const bloom=1-(1-Math.min(1,(u+.10)*2.4))**3
 const fade=Math.min(1,(1-u)**1.5*1.8)
 if(kind==='impact'){
  for(let i=0;i<14;i++){
   const a=i*2.4,d=7+Math.sqrt(u)*(21+i*19%47)
   const x=Math.cos(a)*d,y=Math.sin(a)*d
   shard(x,y,a,29*fade,6*fade,ink)
   shard(x,y,a,23*fade,3*fade,i%2?ice:pink)
   ctx.fillStyle=i%2?white:ink
   ctx.fillRect(x*1.19,y*1.19,4,4)
  }
  ctx.scale(1-u,1-u)
  paint('M0 -51L6 -10L25 -26L12 -5L50 0L9 6L20 23L5 10L0 51L-6 9L-23 22L-10 4L-50 0L-8 -5L-19 -20L-4 -9Z',ice)
  paint('M0 -40L5 -5L41 0L4 6L0 40L-5 4L-41 0L-4 -4Z',white)
 }else if(kind==='dash'){
  cut(-40,3,0,84,23,true)
  for(let i=0;i<16;i++)shard(-i*47%90,i*17%59-30,Math.PI,17+i%4*7,2,i%3?pink:ink)
 }else if(kind==='wave'){
  glow(-15,0,64)
  for(const side of [-1,1]){
   ctx.save()
   ctx.scale(1,side)
   ctx.translate(0,Math.sin(u*6)*3)
   paint('M12 0L-8 39L-65 78L-40 43L-98 58L-59 28L-108 25L-53 8L-87 0Z',ink)
   paint('M9 0L-13 35L-55 68L-21 27L-82 52L-44 23L-86 22L-26 8Z',violet)
   paint('M8 0L-9 33L-56 70L-16 26L-63 44L-21 16Z',pink)
   paint('M12 0L-8 36L-65 78L-12 31L-4 0Z',ice)
   paint('M11 0L-8 33L-47 64L-11 31L2 0Z',white)
   for(let i=0;i<8;i++)shard(-35-(i*19+u*63)%63,8+i*17%59,2.98,27,2,i%2?pink:ice)
   ctx.restore()
  }
  cut(-32,0,0,61,15,true)
 }else if(kind==='blade_cut'){
  cut(10+43*bloom+u*27,8-19*u,-.14-.22*u,91*bloom,22*fade)
  shard(40,16,.05,79*fade,3,ice)
 }else if(kind==='blade_twin'){
  cut(45+22*u,-6+20*u,.77,88*bloom,20*fade*fade,true)
  if(u>.14)cut(39+24*bloom,9-21*u,-.77,92*(1-(1-Math.min(1,(u-.14)*4))**2),22*fade)
 }else{
  const dy=62-63*bloom-u*52
  for(let i=-1;i<=1;i++){
   cut(28+i*25,dy+Math.abs(i)*24,-1.21+i*.21,(i?67:103)*bloom,(i?16:26)*fade,i!==0)
  }
  for(let i=0;i<12;i++)shard(i*31%103-23,33-u*(i*13%76),-1.2,29*fade,3,i%3?ink:pink)
 }
 bladeFrames.set(key,sheet)
 return sheet
}
function bladeWindup(q,m){
 const t=1-(m.impact-q.t)/.115
 if(t<=0||t>=1||vfxReducedMotion)return
 const upper=q.act===4&&!m.crimsonSlash
 const direction=q.act===3?1:-1
 const speed=t*t
 g.save()
 g.translate(q.x,q.y-32)
 g.rotate(q.a)
 g.rotate(upper?-1.22:direction*(q.act===3 ? .77 : .14))
 g.translate(9+speed*38,upper?14:6)
 g.globalAlpha=Math.min(1,t*1.7)
 for(const [w,color] of [[5,'#350f52'],[3,'#f62287'],[1,'#fffaec']]){
  g.fillStyle=color
  g.beginPath()
  g.moveTo(-58*speed,7)
  g.quadraticCurveTo(-19,-w,9,0)
  g.quadraticCurveTo(-16,w,-58*speed,7)
  g.fill()
 }
 drawStar4(3+7*Math.sin(t*Math.PI),'#fffbe7','#fc1580')
 g.restore()
}
function paintBlade(kind,t,size){
 g.imageSmoothingEnabled=false
 const frame=bladeFrame(kind,t),w=size*frame.width/128,h=size*frame.height/128
 g.drawImage(frame,-w/2,-h/2,w,h)
}

const coreInk={
 shard:new Path2D('M-6 -3L5 -9L3 4L-2 8Z'),
 plate:new Path2D('M0 -20L-22 -13Q-22 13 -4 23L-8 7L0 2L-7 -6Z'),
 bar:new Path2D('M-25 -7H0L-6 0L-1 7H-25Z'),
 bag:new Path2D('M-6 -9L-11 -18L-2 -16L5 -20L11 -17L6 -9C25 8 13 17 0 16C-18 16 -20 4 -6 -9Z'),
 arrow:new Path2D('M-9 -10L0 -10L10 0L0 10L-9 10L0 0Z'),
 drop:new Path2D('M0 -12Q14 6 0 8Q-14 6 0 -12Z'),
 wing:new Path2D('M-20 0Q0 -14 20 -4L12 -1L24 2Q6 0 -20 0'),
 bud:new Path2D('M0 9Q-17 5 -13 -9L-6 -5L0 -19L6 -6L14 -11Q13 6 0 9Z'),
 pocket:new Path2D('M-14 -12H14V9L10 13H-10L-14 9Z'),
 glint:new Path2D('M-9 0L-2 -2L0 -12L2 -2L9 0L2 2L0 12L-2 2Z')
}
function coreBurst(kind,q,x=q.x,y=q.y-29,angle=0){
 if(!inView(q,360)||q!==p&&!visible(q,p)||vfxReducedMotion&&kind==='leaves')return
 pushCapped(vfxSlashes,{style:'core',kind,target:q,x,y,angle,age:0,life:kind==='magnet'?.24:kind==='leaves'?.36:.46},VFX_LIMITS.slashes)
}
function coreShape(shape,color,edge,light){
 const path=coreInk[shape]
 bearPaint(path,color,edge,3)
 g.save();g.translate(0,-1);g.scale(.75,.56);bearPaint(path,light);g.restore()
}
function drawCoreBurst(s){
 const q=s.target
 if(!inView(s,380)||q!==p&&!visible(q,p))return
 const t=s.age/s.life,k=vfxReducedMotion?.55:1-(1-t)**3
 g.save();g.translate(s.x,s.y);g.lineJoin='round';g.globalAlpha=Math.min(1,(1-t)*3)
 if(s.kind==='magnet'){
  const dx=q.x-s.x,dy=q.y-25-s.y
  g.translate(k*dx,k*dy);g.rotate(Math.atan2(dy,dx))
  for(let i=-1;i<=1;i++){
   g.save();g.translate(-Math.abs(i)*9,i*11*(1-k));g.scale(.66,.7)
   bearPaint(coreInk.wing,'#6effff','#134e72',2)
   g.restore()
  }
  drawStar4(10,'#fffbc2','#1d99bc')
 }else if(s.kind==='bag'){
  g.translate(27*k*Math.cos(s.angle),vfxReducedMotion?-31:-51*Math.sin(Math.PI*t)+21*t)
  g.rotate(k*1.6-.6)
  coreShape('bag','#9b4418','#421d15','#e98c28')
  g.fillStyle='#ffdb53';g.fillRect(-9,-11,18,4)
  drawStar4(7,'#ffef94','#875120')
 }else if(s.kind==='stock'){
  g.translate(q.x-s.x,q.y-s.y-56-9*k)
  for(let i=-1;i<=1;i+=2){
   g.save();g.translate(i*16*k,0)
   coreShape('pocket','#9a4518','#351f12','#d88b38')
   g.fillStyle='#ffe168';g.fillRect(-3,-4,6,8)
   g.restore()
  }
  g.translate(23*k,-11);g.fillStyle='#123729';g.fillRect(-10,-4,20,8);g.fillRect(-4,-10,8,20)
  g.fillStyle='#b2ff70';g.fillRect(-8,-2,16,4);g.fillRect(-2,-8,4,16)
 }else if(s.kind==='guard'||s.kind==='energy'){
  const shield=s.kind==='guard'
  if(!shield)g.translate(0,-22)
  for(let i=-1;i<=1;i+=2){
   g.save();g.scale(i,1);g.translate(-k*(shield?22:13),t*t*20-11*k)
   g.rotate(-k*(shield?.75:.4))
   if(shield)coreShape('plate','#2488ce','#102e52','#9af0ff')
   else coreShape('bar','#f18e0c','#52250f','#fff15a')
   g.restore()
  }
  for(let i=0;i<(vfxReducedMotion?0:6);i++){
   g.save();g.rotate(i*2.4);g.translate(k*(22+i*5),0);g.scale(.6,.6)
   bearPaint(coreInk.shard,shield?'#adf5ff':'#fff498',shield?'#173775':'#9d4406',2);g.restore()
  }
  drawStar4(27*(1-t)**3,'#fffde5',shield?'#76dbff':'#ffbe19')
 }else if(s.kind==='leaves'){
  g.rotate(s.angle)
  for(let i=0;i<7;i++)groveLeaf(-k*(14+i*6),k*(i-3)*15,i*2.4+k,.33+.13*(i%2),groveColors.root)
 }else if(s.kind==='hook'){
  for(let i=0;i<5;i++)chiefRock(Math.cos(i*2.4)*k*26,Math.sin(i*2.4)*k*24+22*t*t,7*(1-t),i+k)
  drawStar4(19*(1-t),'#ffffb0','#6d9e13')
 }
 g.restore()
}
function drawCoreMarks(q){
 const bleed=q.bleed?.some(dot=>dot.profile?.skills.includes('druid_bleed_1'))
 const toxic=q.venom?.some(dot=>dot.profile?.skills.includes('druid_poison_deep'))
 const hunt=q===p&&wolfHuntCharge(q)
 const scent=q===p&&q.moving&&wolfScent(q,q.a)
 if(!bleed&&!toxic&&!hunt&&!scent)return
 const phase=vfxReducedMotion?.5:time*2%1
 g.save();g.translate(q.x,q.y);g.lineJoin='round'
 if(bleed){
  g.save();g.translate(32,-39+phase*13);g.scale(.7,.7)
  coreShape('drop','#e61432','#660c29','#ff8790')
  g.translate(11,-10);g.scale(.65,.65);bearPaint(coreInk.drop,'#ff203b','#681327',2);g.restore()
 }
 if(toxic){
  for(let i=0;i<3;i++){
   const t=(phase+i*.33)%1
   g.beginPath();g.arc(-30+7*Math.sin(i*4),-5-36*t,6-3*t,0,7)
   g.strokeStyle='#451362';g.lineWidth=3;g.stroke();g.fillStyle='#aeec27';g.fill()
   g.fillStyle='#fffcb0';g.fillRect(-32+7*Math.sin(i*4),-8-36*t,3,2)
  }
 }
 if(hunt){
  g.save();g.translate(0,13);g.scale(.76,.76)
  for(let i=0;i<2;i++){g.translate(i?13:-7,0);coreShape('arrow','#ff8a14','#572122','#fff691')}
  g.restore()
 }
 if(scent){
  g.translate(0,-22);g.rotate(q.a)
  for(let i=-1;i<=1;i+=2){
   g.save();g.translate(-45-phase*19,i*12);g.scale(.7+.5*phase,.78)
   bearPaint(coreInk.wing,'#ff294b','#600d31',2);g.restore()
  }
 }
 g.restore()
}
function drawCoreVortex(q,radius,a){
 const t=(q.t-spinMove.windup)*3/spinMove.sweep
 if(t<0||t>=1||!q.activeMove||!has(q,'jungle_spin_pull'))return
 g.save();g.rotate(vfxReducedMotion?0:a*.7)
 g.globalAlpha=Math.min(1,5*(1-t))
 for(let i=0;i<3;i++){
  g.rotate(Math.PI*2/3)
  const r=radius*(1.04-.28*t)
  g.beginPath();g.moveTo(-r,0);g.bezierCurveTo(-r,-r*.83,r*.42,-r*.97,r*.41,-r*.16)
  g.lineTo(r*.53,-r*.28);g.lineTo(r*.32,0);g.lineTo(r*.21,-r*.31);g.lineTo(r*.31,-r*.24)
  g.quadraticCurveTo(0,-r*.97,-r,0)
  g.lineWidth=2;g.strokeStyle='#09453b';g.stroke();g.fillStyle='#96ffe2';g.fill()
 }
 g.restore()
}

function drawSlashItem(sl) {
  if(sl.style==='venom')return drawVenomFx(sl)
  if(sl.style==='core')return drawCoreBurst(sl)
  if(sl.style==='knockout'){
    const t=sl.age/sl.life,k=1-(1-t)**3;
    g.save();g.translate(sl.x,sl.y);g.globalAlpha=1-t*t;
    if(!vfxReducedMotion)for(let i=0;i<10;i++){
      g.rotate(Math.PI/5);
      const d=20+42*k;
      g.beginPath();g.moveTo(d-17*(1-t),0);g.lineTo(d,5*(1-t));g.lineTo(d+(i%2?13:32),0);g.lineTo(d,-5*(1-t));
      g.fillStyle=i%2?'#ff952e':'#fff6a8';g.fill();
    }
    reportCrown(0,vfxReducedMotion?0:-48*k,1.35-.5*t);g.restore();return;
  }
  if(sl.style==='wolf_rush')return
  if(sl.style==='wolf_form'||sl.style==='wolf_drain'||sl.style==='wolf_snap')return drawWolfSpirit(sl)
  if(sl.style==='jade')return jadeArt.burst(sl)
  if(sl.style==='grove')return drawGroveBurst(sl)
  if(sl.style==='spentArrow'){
    const k=1-sl.age/sl.life;
    g.save();g.translate(sl.x,sl.y);g.rotate(sl.angle);
    g.globalAlpha*=k;g.fillStyle=sl.color;
    g.beginPath();g.moveTo(0,0);g.lineTo(-8,-2*k);g.lineTo(-24*k,0);g.lineTo(-8,2*k);g.fill();g.restore();
    return;
  }
  if(sl.style==='twin')return drawTwinFlash(sl);
  if(sl.style==='electric')return drawElectricPulse(sl);
  if(sl.style==='bow')return drawBowBurst(sl);
  const u = Math.min(1, sl.age / sl.life);
  const alpha = 1 - u * u;
  g.save();
  g.translate(sl.x, sl.y);
  g.globalAlpha = alpha;

  if(sl.style==='bear_bloom'){
    drawBearBloom(sl,u)
    g.restore()
    return
  }
  if(sl.style==='bear_crush'){
    const k=(sl.heavy?1:.7)*(1-u)
    g.rotate(sl.angle+u*.42)
    g.scale(k,k)
    bearPaint(bearInk.flash,'#ff9c17','#973416',2)
    g.scale(.74,.74)
    bearPaint(bearInk.flash,'#fffcc0')
    g.restore()
    return
  }
  if (sl.style === 'bear_bind') {
    g.translate(sl.target.x - sl.x, sl.target.y - sl.y - 26);
    g.rotate(-0.28);
    g.scale(1, 0.55);
    const r = 20 + 17 * (1 - u) ** 3;
    for (const [w, color] of [[9, '#243211'], [6, '#80b927'], [2, '#ffed79']]) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, r, u * 4, u * 4 + 5.9);
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = '#e1fe74';
      g.beginPath();
      g.moveTo(r, -5);
      g.lineTo(r + 10, -8);
      g.lineTo(r, 5);
      g.fill();
    }
    g.restore();
    return;
  }

  if (sl.style === 'club_arc') {
    const travel=1-(1-u)**3;
    const end=sl.angle+sl.dir*sl.arc*(.15+.85*travel);
    chiefTrail(sl.radius*(.92+.11*travel),end,sl.dir,sl.arc*(1.2+.74*travel)*(1-u*u),sl.width*(1.22-.68*u),sl.dir<0);
    g.restore();
    return;
  }

  if (sl.style === 'club_upper') {
    const rise=1-(1-u)**3;
    g.scale(Math.cos(sl.angle)<0?-1:1,1);
    g.scale(sl.radius/75,sl.radius/75);
    for(let i=-2;i<=2;i++){
      chiefRock(14+i*17+9*rise,-(1-u)*rise*(84-16*Math.abs(i)),(9-i%2*3)*(1-u),i*.35+u);
    }
    g.translate(-30,-51);
    chiefTrail(76,-1.14*rise,-1,1.18+rise,34-16*u,true);
    chiefTrail(87,-.84*rise,-1,1.13+rise,6,false);
    g.restore();
    return;
  }

  if (sl.style === 'blade_razor') {
    const r = sl.radius * (0.92 + 0.14 * u);
    const s = sl.angle - sl.arc * sl.dir;
    const e = sl.angle + sl.arc * sl.dir;
    traceCrescent(r + 2.5, r - sl.width * (1 - u * 0.5) - 2, s, e, sl.dir < 0, 0.35);
    g.fillStyle = 'rgba(34,6,18,0.82)';
    g.fill();
    traceCrescent(r, r - sl.width * (1 - u * 0.55), s, e, sl.dir < 0, 0.35);
    g.fillStyle = '#ff2158';
    g.fill();
    traceCrescent(r * 1.01, r - sl.width * 0.42 * (1 - u * 0.6), s + (e - s) * 0.08, e, sl.dir < 0, 0.5);
    g.fillStyle = sl.core;
    g.fill();
    g.restore();
    return;
  }

  if (['blade_cut','blade_twin','blade_fang','impact'].includes(sl.style)) {
    g.rotate(sl.angle)
    if(sl.style!=='impact'){
      const advance=1-(1-u)**3
      g.translate(advance*13-6,sl.style==='blade_fang'?-16*advance:0)
      g.globalAlpha*=1-u*u
    }
    paintBlade(sl.style,u,256*sl.radius/85)
    g.restore()
    return
  }

  if (sl.style === 'execute_seal') {
    const reach = sl.radius * (1.2 + 0.85 * Math.min(1, u * 4));
    const width = 10 * (1 - u) + 1;
    drawDiamondBlade(reach, width, -0.77, sl.color, sl.core, '#38081e');
    if (sl.age >= 0.055) {
      drawDiamondBlade(reach, width, 0.77, sl.color, sl.core, '#38081e');
      drawStar4(24 * (1 - u), '#fffdfb', '#f81251');
    }
    g.restore();
    return;
  }

  if (sl.style === 'bear_claw' || sl.style === 'bear_maul') {
    const maul = sl.style === 'bear_maul';
    drawBearSwipe(sl, u, sl.dir, maul);

    g.restore();
    return;
  }

  if(sl.style==='wolf_claw'||sl.style==='wolf_bite'||sl.style==='wolf_hit'){
    drawWolfRake(sl,u)
    g.restore()
    return
  }

  if (sl.style === 'wind_push') {
    const push = u * 26;
    const r = sl.radius * (0.7 + 0.45 * u);
    g.translate(Math.cos(sl.angle) * push, Math.sin(sl.angle) * push);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 0, r, sl.angle - sl.arc, sl.angle + sl.arc);
    g.strokeStyle = '#0a526b';
    g.lineWidth = Math.max(4, sl.width * (1 - u * 0.55) + 4);
    g.stroke();
    g.strokeStyle = '#4ad4ff';
    g.lineWidth = Math.max(2, sl.width * (1 - u * 0.65));
    g.stroke();
    g.beginPath();
    g.arc(0, 0, r * 0.72, sl.angle - sl.arc * 0.85, sl.angle + sl.arc * 0.85);
    g.strokeStyle = '#0a526b';
    g.lineWidth = Math.max(3, sl.width * 0.42 * (1 - u * 0.6) + 3);
    g.stroke();
    g.strokeStyle = sl.core;
    g.lineWidth = Math.max(1.5, sl.width * 0.4 * (1 - u * 0.7));
    g.stroke();
    g.restore();
    return;
  }

  g.restore();
}

const floatLabels=new Map()
function floatLabel(fl){
 const key=fl.text+'|'+fl.color+'|'+fl.size
 let label=floatLabels.get(key)
 if(label)return label
 if(floatLabels.size>=64){
  const oldest=floatLabels.keys().next().value
  label=floatLabels.get(oldest)
  floatLabels.delete(oldest)
 }else{
  const canvas=document.createElement('canvas')
  label={canvas,ctx:canvas.getContext('2d')}
  canvas.addEventListener('contextrestored',()=>floatLabels.delete(label.key))
 }
 const {canvas,ctx}=label,size=Math.ceil(fl.size*1.2),font='800 '+size+'px system-ui'
 ctx.font=font
 const center=Math.ceil(ctx.measureText(fl.text).width/2)+6,baseline=Math.ceil(size*1.3)+4
 canvas.width=center*2;canvas.height=baseline+Math.ceil(size*.5)+4
 ctx.font=font;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#2c1712'
 ctx.strokeText(fl.text,center,baseline);ctx.fillStyle=fl.color;ctx.fillText(fl.text,center,baseline)
 label.key=key;label.size=size;label.center=center;label.baseline=baseline
 floatLabels.set(key,label)
 return label
}
function drawAirVfx() {
  ninjaArt.trails(g)
  for (const sl of vfxSlashes) if(sl.target||inView(sl,480))drawSlashItem(sl);
  for (const r of vfxRings) if (!r.ground) drawRingItem(r);
  drawParticleLayer(false)
  g.save();
  g.textAlign = 'center';
  for (const fl of vfxFloats) {
    if(!inView(fl,260))continue
    const u = Math.min(1, fl.age / fl.life);
    const pop = u < 0.16 ? 0.85 + (u / 0.16) * 0.35 : 1.2 - (u - 0.16) * 0.25;
    g.globalAlpha = u > 0.65 ? (1 - u) / 0.35 : 1;
    const label=floatLabel(fl)
    const scale=Math.round(fl.size*pop)/label.size
    g.drawImage(label.canvas,fl.x-label.center*scale,fl.y-label.baseline*scale,label.canvas.width*scale,label.canvas.height*scale)
  }
  g.restore();
}

const tintedEdges=new Map()
function paintEdge(color,inner,outer,alpha){
 let layer=tintedEdges.get(color)
 if(!layer){
  layer=document.createElement('canvas')
  layer.width=300;layer.height=200
  const ctx=layer.getContext('2d')
  const shade=ctx.createRadialGradient(150,100,inner/4,150,100,outer/4)
  shade.addColorStop(0,color+'00');shade.addColorStop(1,color+'ff')
  ctx.fillStyle=shade;ctx.fillRect(0,0,300,200)
  layer.addEventListener('contextrestored',()=>tintedEdges.delete(color))
  tintedEdges.set(color,layer)
 }
 g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=true
 g.drawImage(layer,0,0,1200,800);g.restore()
}
function drawVignette() {
  if (!p) return;
  const lowHp = p.hp > 0 && p.hp / maxHp(p) < 0.28 ? 0.24 + 0.12 * Math.sin(time * 7) : 0;
  const red = Math.min(0.65, Math.max(lowHp, damageVignette * 0.45));
  if(red>.01)paintEdge('#d72030',260,720,red)
  if (left > 0 || topRow > 0) {
    const tx = Math.floor(p.x / T);
    const ty = Math.floor(p.y / T);
    const edgeDist = Math.min(tx - left, W - left - 1 - tx, ty - topRow, H - topRow - 1 - ty);
    if (edgeDist <= 2) {
      const pulse = (0.14 + 0.08 * Math.sin(time * 5)) * (edgeDist <= 0 ? 1.5 : edgeDist === 1 ? 1.0 : 0.6);
      paintEdge('#825ad2',320,720,Math.min(.45,pulse))
    }
  }
}

function bowBurst(x,y,angle,tier,contact){
  pushCapped(vfxSlashes,{style:'bow',x,y,angle,tier,contact,age:0,life:contact?.22:.15},VFX_LIMITS.slashes)
}

function drawBowBurst(sl){
  const u=sl.age/sl.life,n=sl.tier,k=1+.24*n
  g.save()
  g.translate(sl.x,sl.y)
  g.rotate(sl.angle)
  g.scale(k,k)
  g.globalAlpha*=1-u*u
  const color=['#6bffcf','#caff55','#ffab31'][n]
  if(!sl.contact){
    g.strokeStyle=color
    g.lineWidth=2.8*(1-u)
    g.beginPath()
    g.ellipse(17*u,0,3+6*u,6+18*u,0,0,Math.PI*2)
    g.stroke()
  }
  const count=sl.contact?8+2*n:5
  for(let j=0;j<count;j++){
    g.save()
    g.rotate(sl.contact?j*Math.PI*2/count+.22:(j-2)*.29)
    const d=(j%2?22:32)*Math.sqrt(u)
    g.fillStyle=j%2?color:'#fffde2'
    g.beginPath()
    g.moveTo(d,0)
    g.lineTo(d*.57,2*(1-u))
    g.lineTo(d*u,0)
    g.lineTo(d*.57,-2*(1-u))
    g.fill()
    g.restore()
  }
  g.restore()
}

function electricPulse(x,y,angle,contact){
  pushCapped(vfxSlashes,{style:'electric',x,y,angle,contact,age:0,life:contact?.32:.18},VFX_LIMITS.slashes)
}

function electricArc(length,spread,seed,width){
  g.beginPath()
  g.moveTo(0,0)
  for(let i=1;i<9;i++){
    const offset=spread*Math.sin(seed+i*17.3)*Math.sin(i*Math.PI/9)
    g.lineTo(length*(i+(i%2?.65:-.65))/9,offset)
  }
  g.lineTo(length,0)
  g.lineJoin='round'
  for(const [w,color] of [[6,'#226dff44'],[2.8,'#00caff'],[1,'#ebffff']]){
    g.strokeStyle=color
    g.lineWidth=w*width
    g.stroke()
  }
}

function drawElectricPulse(sl){
  const u=sl.age/sl.life,hit=sl.contact,r=Math.sqrt(u)*32
  g.save()
  g.translate(sl.x,sl.y)
  g.rotate(sl.angle)
  g.globalAlpha*=1-u
  if(hit){
    const spread=5+5*u,k=1-u;
    for(const side of [-1,1]){
      g.save();g.rotate(side*(.24+u*.28));
      electricArc(-(8+13*u),spread*.48,side*7+Math.floor(u*9),.65*k);
      g.restore();
    }
    g.fillStyle='#f2ffff';
    g.scale(k,k);
    g.fill(new Path2D('M6 0L1 -2 0 -7 -1 -2 -8 0 -1 2 0 7 1 2Z'));
    g.restore();return;
  }
  g.translate(r*.36,0)
  g.beginPath()
  g.ellipse(0,0,2+r*.43,r+2,0,0,Math.PI*2)
  g.lineWidth=4*(1-u)
  g.strokeStyle='#91faff'
  g.stroke()
  for(let i=0;i<5;i++){
    g.save()
    g.rotate((i-2)*.66)
    g.translate(r*u*.75,0)
    electricArc((r+12)*(1-u*.72)*(i%2?.75:1),r*.18,i+Math.floor(u*9),1.4-u)
    g.restore()
  }
  if(u<.42){
    const k=(1-u/.42)*.8
    g.scale(k,k)
    g.fillStyle='#f5ffff'
    g.fill(new Path2D('M-48 0L-6 -5 0 -33 5 -5 48 0 5 5 0 33 -6 5Z'))
  }
  g.restore()
}

function twinFlash(x,y,angle,offset,hit){
  pushCapped(vfxSlashes,{style:'twin',x,y,angle,offset,hit,age:0,life:hit?.24:.16},VFX_LIMITS.slashes)
}

function drawTwinFlash(s){
  const u=s.age/s.life,side=Math.sign(s.offset)
  g.save()
  g.translate(s.x,s.y)
  g.rotate(s.angle)
  g.globalAlpha*=1-u
  g.fillStyle=twinColor(s.offset)
  if(s.hit){
    for(let i=-2;i<=2;i++){
      g.save()
      g.rotate((side||1)*(.5+i*.69))
      g.translate((34+9*(i%2))*Math.sqrt(u),0)
      g.scale(1-u,1-u)
      g.fill(new Path2D('M-19 0L0 -2.7 11 0 0 2.7Z'))
      g.restore()
    }
    g.scale(1-u,1-u)
    g.fillStyle='#fffde0'
    g.fill(new Path2D('M-31 0L-3 -2 0 -13 3 -2 22 0 3 2 0 13 -3 2Z'))
  }else{
    g.translate(32*u,side*5*u)
    g.fill(new Path2D('M5 0L-11 -7 -5 0 -11 7Z'))
  }
  g.restore()
}
