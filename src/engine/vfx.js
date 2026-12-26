const vfxParticles = [];
const vfxRings = [];
const vfxSlashes = [];
const vfxFloats = [];
const VFX_LIMITS = { particles: 320, rings: 80, slashes: 40, floats: 80 };
let shakeMag = 0;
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

function spawnParticle(opts) {
  pushCapped(vfxParticles, {
    x: opts.x,
    y: opts.y,
    vx: opts.vx || 0,
    vy: opts.vy || 0,
    size: opts.size || 3,
    endSize: opts.endSize ?? 0.5,
    color: opts.color || '#fff3c4',
    alpha: opts.alpha ?? 1,
    life: opts.life || 0.35,
    age: 0,
    gravity: opts.gravity || 0,
    drag: opts.drag ?? 3.5,
    shape: opts.shape || 'circle',
    ground: Boolean(opts.ground),
    glow: Boolean(opts.glow),
    angle: opts.angle ?? Math.atan2(opts.vy || 0, opts.vx || 1),
    spin: opts.spin || 0,
    len: opts.len || 10,
  }, VFX_LIMITS.particles);
}

function spawnRing(opts) {
  pushCapped(vfxRings, {
    x: opts.x,
    y: opts.y,
    r0: opts.r0 ?? 8,
    r1: opts.r1 ?? 56,
    width: opts.width ?? 4,
    color: opts.color || '#ffe9a3',
    fill: opts.fill || null,
    life: opts.life || 0.32,
    age: 0,
    sy: opts.sy ?? 0.62,
    cracks: opts.cracks || 0,
    seed: opts.seed ?? Math.random() * Math.PI * 2,
    ground: opts.ground !== false,
    dash: opts.dash || null,
  }, VFX_LIMITS.rings);
}

function spawnFloat(x, y, text, color = '#ffef9d', size = 23, vy = 98, life = 0.65) {
  pushCapped(vfxFloats, {
    x,
    y,
    text: String(text),
    color,
    size,
    vy,
    life,
    age: 0,
  }, VFX_LIMITS.floats);
}

function vfxSlash(q, move) {
  const isExecute = Boolean(move.executeBonus);
  const act = q.act;
  const radius = move.range * 1.78 * bodyScale(q);
  const color = isExecute ? '#ff5f82' : q.profile.heroClass.color || '#ffe09b';
  const core = isExecute ? '#fff1f5' : '#fffbe6';
  const swingDir = act === 3 ? -1 : 1;
  pushCapped(vfxSlashes, {
    x: q.x,
    y: q.y - 28 * bodyScale(q),
    angle: q.a,
    arc: move.arc,
    radius,
    color,
    core,
    dir: swingDir,
    life: isExecute ? 0.28 : 0.20,
    age: 0,
    width: isExecute ? 24 : act === 4 ? 19 : 14,
    cross: isExecute,
  }, VFX_LIMITS.slashes);
  const count = isExecute ? 14 : 7;
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() * 2 - 1) * move.arc * 0.9;
    const a = q.a + spread;
    const d = radius * (0.55 + Math.random() * 0.4);
    const spd = 80 + Math.random() * 140;
    spawnParticle({
      x: q.x + Math.cos(a) * d,
      y: q.y - 28 * bodyScale(q) + Math.sin(a) * d * 0.72,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.7 - 25,
      size: isExecute ? 3.5 : 2.5,
      len: isExecute ? 15 : 10,
      color: i % 2 === 0 ? core : color,
      life: 0.20 + Math.random() * 0.14,
      shape: 'spark',
      glow: true,
    });
  }
}

function vfxSlam(q, move) {
  const reach = move.range * 1.32 * bodyScale(q);
  const cx = q.x + Math.cos(q.a) * 32 * bodyScale(q);
  const cy = q.y + Math.sin(q.a) * 20 * bodyScale(q);
  spawnRing({ x: cx, y: cy, r0: 14, r1: reach, width: 7, color: '#ffd98a', fill: 'rgba(255,196,92,0.22)', life: 0.42, cracks: 8 });
  spawnRing({ x: cx, y: cy, r0: 6, r1: reach * 0.72, width: 4, color: '#fff3cc', life: 0.30 });
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.2;
    const spd = 95 + Math.random() * 155;
    spawnParticle({
      x: cx + Math.cos(a) * 14,
      y: cy + Math.sin(a) * 8,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.55 - 80 - Math.random() * 70,
      size: 4 + Math.random() * 3.5,
      endSize: 0.8,
      color: i % 3 === 0 ? '#ffe194' : i % 3 === 1 ? '#b99d73' : '#7a6c56',
      life: 0.38 + Math.random() * 0.22,
      gravity: 340,
      drag: 2.2,
      ground: i % 4 === 0,
    });
  }
  if (nearPlayer(cx, cy, 420)) addShake(q === p ? 7.5 : 4.5);
}

function vfxSpinSpark(q) {
  const rad = spinMove.range * spinScale(q) * bodyScale(q);
  const ang = spinAngle(q, q.t);
  for (let k = 0; k < 2; k++) {
    const a = ang + k * Math.PI;
    const px = q.x + Math.cos(a) * rad * 0.86;
    const py = q.y - 24 * bodyScale(q) + Math.sin(a) * rad * 0.54;
    const tx = -Math.sin(a);
    const ty = Math.cos(a) * 0.62;
    spawnParticle({
      x: px,
      y: py,
      vx: tx * 150 + (Math.random() - 0.5) * 30,
      vy: ty * 150 - 20,
      size: 2.6,
      len: 14,
      color: k === 0 ? '#ffe9a8' : q.profile.heroClass.color,
      life: 0.22,
      shape: 'spark',
      glow: true,
    });
  }
  if (Math.random() < 0.35) {
    spawnRing({ x: q.x, y: q.y, r0: rad * 0.45, r1: rad * 0.98, width: 2.2, color: 'rgba(255,228,150,0.65)', life: 0.24 });
  }
}

function vfxHeal(q, healAmount, hasRush) {
  spawnRing({ x: q.x, y: q.y, r0: 10, r1: 58 * bodyScale(q), width: 3.5, color: hasRush ? '#ff84a5' : '#6ef5a4', fill: hasRush ? 'rgba(255,102,140,0.16)' : 'rgba(104,245,160,0.14)', life: 0.44 });
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 10 + Math.random() * 20;
    spawnParticle({
      x: q.x + Math.cos(a) * d,
      y: q.y - 8 - Math.random() * 14,
      vx: (Math.random() - 0.5) * 28,
      vy: -65 - Math.random() * 75,
      size: 4 + Math.random() * 2.5,
      color: hasRush && i % 2 === 0 ? '#ff7da4' : '#7bffb0',
      life: 0.46 + Math.random() * 0.24,
      drag: 1.5,
      shape: 'plus',
      glow: true,
    });
  }
  if (healAmount > 0) {
    spawnFloat(q.x, q.y - 108 * bodyScale(q), '+' + healAmount, '#7effb0', 22, 85, 0.72);
  }
  if (hasRush) {
    spawnFloat(q.x, q.y - 134 * bodyScale(q), 'TĂNG TỐC!', '#ff9ebe', 15, 70, 0.65);
  }
}

function vfxBuff(q, color) {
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
      life: 0.36 + Math.random() * 0.14,
      shape: 'diamond',
      glow: true,
    });
  }
}

function vfxDash(q) {
  const bx = q.x - Math.cos(q.a) * 14;
  const by = q.y - Math.sin(q.a) * 8;
  spawnRing({ x: bx, y: by, r0: 6, r1: 32, width: 2.5, color: 'rgba(240,248,230,0.65)', life: 0.24 });
  for (let i = 0; i < 9; i++) {
    const spread = (Math.random() - 0.5) * 1.1;
    const a = q.a + Math.PI + spread;
    const spd = 65 + Math.random() * 95;
    spawnParticle({
      x: bx + (Math.random() - 0.5) * 10,
      y: by - 4 - Math.random() * 16,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.65 - 10,
      size: i % 3 === 0 ? 3.2 : 5 + Math.random() * 2.5,
      endSize: 0.6,
      color: i % 3 === 0 ? q.profile.heroClass.color : '#dfe7cf',
      alpha: i % 3 === 0 ? 0.9 : 0.65,
      life: 0.24 + Math.random() * 0.14,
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
      x: q.x + (Math.random() - 0.5) * 16,
      y: q.y + (Math.random() - 0.5) * 4,
      vx: -Math.cos(q.a) * (20 + Math.random() * 30) + (Math.random() - 0.5) * 18,
      vy: -8 - Math.random() * 18,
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
  const angle = opts.angle ?? q.a ?? 0;
  const cx = o.x - 16 * Math.cos(angle);
  const cy = o.y - 34 * bodyScale(o) - 12 * Math.sin(angle);
  const isSpecial = Boolean(opts.ambush || opts.execute);
  const color = opts.isTrap ? '#ff7c63' : opts.execute ? '#ff4f78' : opts.ambush ? '#c7ff5e' : '#ffe89c';
  spawnRing({
    x: cx,
    y: cy,
    r0: 4,
    r1: isSpecial ? 42 : 27,
    width: isSpecial ? 3.8 : 2.6,
    color,
    sy: 1,
    life: 0.20,
    ground: false,
  });
  const count = isSpecial ? 14 : opts.launch ? 11 : 7;
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * 1.9;
    const spd = 110 + Math.random() * 190;
    spawnParticle({
      x: cx,
      y: cy,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 35,
      size: isSpecial ? 3.4 : 2.4,
      len: isSpecial ? 15 : 10,
      color: i % 3 === 0 ? '#ffffff' : color,
      life: 0.16 + Math.random() * 0.16,
      shape: 'spark',
      glow: true,
      drag: 4.5,
    });
  }
  const offX = opts.sameVolley ? 22 : (Math.random() - 0.5) * 14;
  const offY = opts.sameVolley ? -20 : 0;
  const txt = '−' + dealt + (isSpecial ? '!' : '');
  const textColor = opts.execute ? '#ff6f94' : opts.ambush ? '#cbff66' : opts.isTrap ? '#ff9375' : '#ffef9d';
  const size = isSpecial ? 29 : opts.launch ? 26 : 22;
  spawnFloat(o.x + offX, o.y - 112 * bodyScale(o) + offY, txt, textColor, size, isSpecial ? 115 : 95, isSpecial ? 0.72 : 0.55);
  if (opts.execute) {
    spawnFloat(o.x, o.y - 142 * bodyScale(o), 'KẾT LIỄU!', '#ff7698', 15, 78, 0.70);
  }
  if (q === p || o === p) {
    addShake(opts.execute ? 8 : opts.launch ? 5.5 : opts.ambush ? 4.5 : 2.8);
    if (o === p) damageVignette = Math.min(1, damageVignette + (isSpecial ? 0.7 : 0.42));
  }
}

function vfxKill(o, killer) {
  const tone = o.profile.heroClass.color || '#ffbe6b';
  spawnRing({ x: o.x, y: o.y, r0: 10, r1: 86 * bodyScale(o), width: 6, color: '#ffcf6e', fill: 'rgba(255,140,80,0.22)', life: 0.48 });
  spawnRing({ x: o.x, y: o.y, r0: 4, r1: 58 * bodyScale(o), width: 3.5, color: tone, life: 0.36 });
  for (let i = 0; i < 22; i++) {
    const a = (Math.PI * 2 * i) / 22 + Math.random() * 0.15;
    const spd = 85 + Math.random() * 210;
    spawnParticle({
      x: o.x,
      y: o.y - 26 * bodyScale(o),
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.65 - 65 - Math.random() * 90,
      size: 3.8 + Math.random() * 3,
      color: i % 3 === 0 ? '#fff5cf' : i % 3 === 1 ? '#ff7d63' : tone,
      life: 0.42 + Math.random() * 0.28,
      gravity: 240,
      drag: 2.0,
      shape: i % 2 === 0 ? 'diamond' : 'circle',
      glow: true,
    });
  }
  if (killer === p || o === p) {
    addShake(killer === p ? 9 : 7);
    if (killer === p) spawnFloat(o.x, o.y - 146 * bodyScale(o), 'HẠ GỤC!', '#ffd666', 20, 72, 0.85);
  }
}

function vfxLevelUp(q) {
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
    const rad = 18 + Math.random() * 18;
    spawnParticle({
      x: q.x + Math.cos(a) * rad,
      y: q.y - Math.random() * 24,
      vx: Math.cos(a) * 38,
      vy: -95 - Math.random() * 105,
      size: 3.5 + Math.random() * 2.5,
      color: i % 2 === 0 ? '#fff6bd' : '#ffcf48',
      life: 0.52 + Math.random() * 0.25,
      shape: 'diamond',
      glow: true,
      drag: 1.4,
    });
  }
  spawnFloat(q.x, q.y - 126 * bodyScale(q), 'CẤP ' + q.profile.level + '!', '#ffe678', 24, 68, 0.95);
}

function vfxPickup(x, y, color, count = 8, label = null) {
  spawnRing({ x, y, r0: 6, r1: 30, width: 2.5, color, life: 0.28 });
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 90;
    spawnParticle({
      x,
      y: y - 14,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.55 - 45 - Math.random() * 45,
      size: 2.8 + Math.random() * 2,
      color: i % 2 === 0 ? '#ffffff' : color,
      life: 0.30 + Math.random() * 0.18,
      shape: 'diamond',
      glow: true,
    });
  }
  if (label) spawnFloat(x, y - 92, label, color, 16, 75, 0.7);
}

function vfxExplosion(x, y) {
  spawnRing({ x, y, r0: 12, r1: 92, width: 9, color: '#ff962e', fill: 'rgba(255,155,40,0.36)', life: 0.44, cracks: 7 });
  spawnRing({ x, y, r0: 8, r1: 68, width: 5, color: '#fff3a8', fill: 'rgba(255,244,155,0.45)', life: 0.26 });
  for (let i = 0; i < 24; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 85 + Math.random() * 235;
    const isSmoke = i >= 16;
    spawnParticle({
      x: x + Math.cos(a) * 8,
      y: y - 12 + Math.sin(a) * 6,
      vx: Math.cos(a) * (isSmoke ? spd * 0.45 : spd),
      vy: Math.sin(a) * (isSmoke ? spd * 0.35 : spd * 0.65) - (isSmoke ? 75 : 55),
      size: isSmoke ? 12 + Math.random() * 8 : 4 + Math.random() * 4,
      endSize: isSmoke ? 24 : 0.8,
      color: isSmoke ? '#3a3430' : i % 2 === 0 ? '#ffe873' : '#ff6f28',
      alpha: isSmoke ? 0.52 : 1,
      life: isSmoke ? 0.56 + Math.random() * 0.22 : 0.30 + Math.random() * 0.20,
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

function vfxMuzzle(x, y, angle, color, isSkill) {
  if (isSkill) {
    spawnRing({ x, y: y - 28, r0: 4, r1: 28, width: 3, color, sy: 0.9, life: 0.22, ground: false });
  }
  const n = isSkill ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * (isSkill ? 0.9 : 0.6);
    const spd = 75 + Math.random() * 130;
    spawnParticle({
      x,
      y: y - 28,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: isSkill ? 2.8 : 2,
      len: isSkill ? 11 : 7,
      color: i % 2 === 0 ? '#ffffff' : color,
      life: 0.14 + Math.random() * 0.10,
      shape: 'spark',
      glow: true,
    });
  }
}

function vfxArrowWall(x, y, angle, color) {
  for (let i = 0; i < 6; i++) {
    const a = angle + Math.PI + (Math.random() - 0.5) * 1.4;
    const spd = 60 + Math.random() * 110;
    spawnParticle({
      x,
      y: y - 26,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 20,
      size: 2.5,
      color: i % 2 === 0 ? '#c9bfab' : color,
      life: 0.20 + Math.random() * 0.12,
      gravity: 220,
    });
  }
}

function vfxRespawn(q) {
  spawnRing({ x: q.x, y: q.y, r0: 10, r1: 68, width: 4, color: '#79f2ff', fill: 'rgba(121,242,255,0.18)', life: 0.48 });
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    spawnParticle({
      x: q.x + Math.cos(a) * 20,
      y: q.y - 6,
      vx: Math.cos(a) * 28,
      vy: -70 - Math.random() * 65,
      size: 3.2,
      color: i % 2 === 0 ? '#e3fdff' : '#6ae3ff',
      life: 0.44 + Math.random() * 0.16,
      shape: 'diamond',
      glow: true,
    });
  }
}

function vfxLand(q) {
  spawnRing({ x: q.x, y: q.y, r0: 6, r1: 36 * bodyScale(q), width: 3, color: 'rgba(220,210,185,0.75)', life: 0.28 });
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 65;
    spawnParticle({
      x: q.x + Math.cos(a) * 10,
      y: q.y,
      vx: Math.cos(a) * spd,
      vy: -25 - Math.random() * 25,
      size: 4 + Math.random() * 2,
      endSize: 0.8,
      color: '#c7bd9d',
      alpha: 0.65,
      life: 0.28 + Math.random() * 0.12,
      ground: true,
    });
  }
}

function updateVfx(dt) {
  const stepDt = Math.max(0, dt);
  for (let i = vfxParticles.length - 1; i >= 0; i--) {
    const pt = vfxParticles[i];
    pt.age += stepDt;
    if (pt.age >= pt.life) {
      vfxParticles.splice(i, 1);
      continue;
    }
    const damp = Math.exp(-pt.drag * stepDt);
    pt.vx *= damp;
    pt.vy = pt.vy * damp + pt.gravity * stepDt;
    pt.x += pt.vx * stepDt;
    pt.y += pt.vy * stepDt;
    if (pt.shape === 'spark') pt.angle = Math.atan2(pt.vy, pt.vx);
    else pt.angle += pt.spin * stepDt;
  }
  for (let i = vfxRings.length - 1; i >= 0; i--) {
    vfxRings[i].age += stepDt;
    if (vfxRings[i].age >= vfxRings[i].life) vfxRings.splice(i, 1);
  }
  for (let i = vfxSlashes.length - 1; i >= 0; i--) {
    vfxSlashes[i].age += stepDt;
    if (vfxSlashes[i].age >= vfxSlashes[i].life) vfxSlashes.splice(i, 1);
  }
  for (let i = vfxFloats.length - 1; i >= 0; i--) {
    const fl = vfxFloats[i];
    fl.age += stepDt;
    if (fl.age >= fl.life) {
      vfxFloats.splice(i, 1);
      continue;
    }
    fl.y -= fl.vy * stepDt;
    fl.vy *= Math.exp(-2.8 * stepDt);
  }
  shakeMag = Math.max(0, shakeMag - stepDt * 28);
  damageVignette = Math.max(0, damageVignette - stepDt * 2.2);
  if (!vfxReducedMotion && shakeMag > 0.15) {
    shakeX = (Math.random() * 2 - 1) * shakeMag;
    shakeY = (Math.random() * 2 - 1) * shakeMag;
  } else {
    shakeX = 0;
    shakeY = 0;
  }
}

function drawRingItem(r) {
  const u = Math.min(1, r.age / r.life);
  const ease = 1 - (1 - u) * (1 - u);
  const rad = r.r0 + (r.r1 - r.r0) * ease;
  const alpha = 1 - u;
  g.save();
  g.translate(r.x, r.y);
  g.scale(1, r.sy);
  g.globalAlpha = alpha;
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
  g.arc(0, 0, rad, 0, Math.PI * 2);
  g.stroke();
  if (r.cracks) {
    g.setLineDash([]);
    g.lineWidth = 2.5 * (1 - u * 0.5);
    g.strokeStyle = '#3b2b1f';
    for (let i = 0; i < r.cracks; i++) {
      const a = r.seed + (Math.PI * 2 * i) / r.cracks;
      g.beginPath();
      g.moveTo(Math.cos(a) * rad * 0.25, Math.sin(a) * rad * 0.25);
      g.lineTo(Math.cos(a + 0.08) * rad * 0.68, Math.sin(a + 0.08) * rad * 0.68);
      g.lineTo(Math.cos(a) * rad * 0.96, Math.sin(a) * rad * 0.96);
      g.stroke();
    }
  }
  g.restore();
}

function drawParticleItem(pt) {
  const u = Math.min(1, pt.age / pt.life);
  const size = pt.size + (pt.endSize - pt.size) * u;
  const alpha = pt.alpha * (1 - u);
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha = alpha;
  if (pt.glow) g.globalCompositeOperation = 'lighter';
  if (pt.shape === 'pillar') {
    const w = Math.max(4, size);
    const grad = g.createLinearGradient(pt.x, pt.y, pt.x, pt.y - 220);
    grad.addColorStop(0, pt.color);
    grad.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = grad;
    g.fillRect(pt.x - w, pt.y - 220, w * 2, 220);
    g.restore();
    return;
  }
  g.translate(pt.x, pt.y);
  if (pt.shape === 'spark') {
    g.rotate(pt.angle);
    g.strokeStyle = pt.color;
    g.lineWidth = Math.max(1, size * 0.85);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-pt.len * (1 - u * 0.35), 0);
    g.lineTo(pt.len * 0.35, 0);
    g.stroke();
  } else if (pt.shape === 'diamond') {
    g.rotate(pt.angle + Math.PI / 4);
    g.fillStyle = pt.color;
    g.fillRect(-size, -size, size * 2, size * 2);
  } else if (pt.shape === 'plus') {
    g.fillStyle = pt.color;
    g.fillRect(-size * 0.9, -size * 0.32, size * 1.8, size * 0.64);
    g.fillRect(-size * 0.32, -size * 0.9, size * 0.64, size * 1.8);
  } else {
    g.fillStyle = pt.color;
    g.beginPath();
    g.arc(0, 0, Math.max(0.5, size), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawGroundVfx() {
  for (const r of vfxRings) if (r.ground) drawRingItem(r);
  for (const pt of vfxParticles) if (pt.ground) drawParticleItem(pt);
}

function drawSlashItem(sl) {
  const u = Math.min(1, sl.age / sl.life);
  const alpha = 1 - u * u;
  const start = sl.angle - sl.arc * sl.dir;
  const end = sl.angle + sl.arc * sl.dir;
  const ccw = sl.dir < 0;
  const r = sl.radius * (0.90 + 0.14 * u);
  g.save();
  g.translate(sl.x, sl.y);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = alpha * 0.92;
  g.lineCap = 'round';
  g.strokeStyle = sl.color;
  g.lineWidth = Math.max(2, sl.width * (1 - u * 0.72));
  g.beginPath();
  g.arc(0, 0, r * 0.88, start, end, ccw);
  g.stroke();
  g.strokeStyle = sl.core;
  g.lineWidth = Math.max(1, sl.width * 0.38 * (1 - u * 0.78));
  g.beginPath();
  g.arc(0, 0, r * 0.92, start + (end - start) * 0.12, end, ccw);
  g.stroke();
  if (sl.cross) {
    g.strokeStyle = sl.core;
    g.lineWidth = Math.max(2, 10 * (1 - u));
    const reach = r * 1.05;
    g.beginPath();
    g.moveTo(Math.cos(sl.angle - 0.55) * reach * 0.25, Math.sin(sl.angle - 0.55) * reach * 0.25);
    g.lineTo(Math.cos(sl.angle + 0.2) * reach, Math.sin(sl.angle + 0.2) * reach);
    g.moveTo(Math.cos(sl.angle + 0.55) * reach * 0.25, Math.sin(sl.angle + 0.55) * reach * 0.25);
    g.lineTo(Math.cos(sl.angle - 0.2) * reach, Math.sin(sl.angle - 0.2) * reach);
    g.stroke();
  }
  g.restore();
}

function drawAirVfx() {
  for (const sl of vfxSlashes) drawSlashItem(sl);
  for (const r of vfxRings) if (!r.ground) drawRingItem(r);
  for (const pt of vfxParticles) if (!pt.ground) drawParticleItem(pt);
  g.save();
  g.textAlign = 'center';
  for (const fl of vfxFloats) {
    const u = Math.min(1, fl.age / fl.life);
    const pop = u < 0.16 ? 0.85 + (u / 0.16) * 0.35 : 1.2 - (u - 0.16) * 0.25;
    g.globalAlpha = u > 0.65 ? (1 - u) / 0.35 : 1;
    g.font = '800 ' + Math.round(fl.size * pop) + 'px system-ui';
    g.lineWidth = 4;
    g.strokeStyle = '#2c1712';
    g.strokeText(fl.text, fl.x, fl.y);
    g.fillStyle = fl.color;
    g.fillText(fl.text, fl.x, fl.y);
  }
  g.restore();
}

function drawVignette() {
  if (!p) return;
  const lowHp = p.hp > 0 && p.hp / maxHp(p) < 0.28 ? 0.24 + 0.12 * Math.sin(time * 7) : 0;
  const red = Math.min(0.65, Math.max(lowHp, damageVignette * 0.45));
  if (red > 0.01) {
    const grad = g.createRadialGradient(600, 400, 260, 600, 400, 720);
    grad.addColorStop(0, 'rgba(255,40,50,0)');
    grad.addColorStop(1, 'rgba(215,32,48,' + red.toFixed(3) + ')');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1200, 800);
  }
  if (left > 0 || topRow > 0) {
    const tx = Math.floor(p.x / T);
    const ty = Math.floor(p.y / T);
    const edgeDist = Math.min(tx - left, W - left - 1 - tx, ty - topRow, H - topRow - 1 - ty);
    if (edgeDist <= 2) {
      const pulse = (0.14 + 0.08 * Math.sin(time * 5)) * (edgeDist <= 0 ? 1.5 : edgeDist === 1 ? 1.0 : 0.6);
      const grad = g.createRadialGradient(600, 400, 320, 600, 400, 720);
      grad.addColorStop(0, 'rgba(130,90,210,0)');
      grad.addColorStop(1, 'rgba(110,60,190,' + Math.min(0.45, pulse).toFixed(3) + ')');
      g.fillStyle = grad;
      g.fillRect(0, 0, 1200, 800);
    }
  }
}
