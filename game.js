'use strict';

const c = document.querySelector('canvas');
const g = c.getContext('2d', { alpha: false });
const score = document.getElementById('score');
const ai = document.getElementById('ai');
const reset = document.getElementById('reset');
const arenaImage = document.getElementById('arena');
const pics = [null, document.getElementById('idle')];

const IDLE = 1, SWING = 2, UPPER = 4, DODGE = 5, HIT = 6, KNOCKDOWN = 7;
const DODGE_COOLDOWN = 1.3;
const att = [
  { duration: 0.34, impact: 0.13, damage: 18, range: 48, arc: 1.2, kick: 100 },
  { duration: 0.38, impact: 0.16, damage: 22, range: 50, arc: 1.4, kick: 125 },
  { duration: 0.48, impact: 0.21, damage: 30, range: 46, arc: 0.9, kick: 210 },
];
for (const move of att) {
  move.reach = move.range * 2.38;
  move.minCos = Math.cos(move.arc);
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const aim = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function distanceSquared(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return dx * dx + dy * dy;
}

let p = unit(434), b = unit(766);
let pause = false, bot = true, time = 0, queue = 0;
let ready = false, last = null, frameId = null;
const wins = [0, 0], fx = [];
const keys = new Set();
const mouse = { x: 800, y: 400 };

function unit(x) {
  return {
    pose: {}, x, y: 400, hp: 100, a: x < 600 ? 0 : Math.PI, act: IDLE, t: 0, dur: 0,
    cd: 0, combo: 0, until: 0, next: 0, planned: null, think: 0, move: null,
    side: 1, lastSwing: -10, v: 0, inv: 0, hit: false, dir: 0, dead: Infinity,
  };
}

function showScore() {
  score.textContent = 'Bạn   ' + wins[0] + '  :  ' + wins[1] + '   Bot';
}

function restart() {
  p = unit(434);
  b = unit(766);
  queue = 0;
  fx.length = 0;
  showScore();
  setPaused(false);
}

function resetGame() {
  wins[0] = wins[1] = 0;
  restart();
}

reset.onclick = resetGame;
ai.onclick = () => {
  bot = !bot;
  ai.textContent = bot ? 'Tắt bot' : 'Bật bot';
  restart();
};

function action(q, id, duration, angle) {
  q.act = id;
  q.t = 0;
  q.dur = duration;
  q.a = angle;
  q.hit = false;
}

function attack(q, angle) {
  q.lastSwing = time;
  if (time > q.until) q.combo = 0;
  const i = q.combo;
  action(q, i + SWING, att[i].duration, angle);
  q.combo = (i + 1) % att.length;
  q.until = time + 1.1;
}

function dash(q, angle) {
  action(q, DODGE, 0.27, angle);
  q.cd = DODGE_COOLDOWN;
  q.inv = 0.23;
}

function moveAngle() {
  const x = keys.has('KeyD') - keys.has('KeyA');
  const y = keys.has('KeyS') - keys.has('KeyW');
  return x || y ? Math.atan2(y, x) : null;
}

// Resolve the latest mouse position at most once per frame, or immediately on input.
let mouseX, mouseY, mouseMoved = false;
function trackMouse(event) {
  mouseX = event.clientX;
  mouseY = event.clientY;
  mouseMoved = true;
}

function updateAim() {
  if (!mouseMoved) return;
  const rect = c.getBoundingClientRect();
  mouse.x = (mouseX - rect.left) * c.width / rect.width;
  mouse.y = (mouseY - rect.top) * c.height / rect.height;
  mouseMoved = false;
}

window.onkeydown = event => {
  if (event.code === 'Space') event.preventDefault();
  if (!ready || event.repeat) return;
  keys.add(event.code);
  if (event.code === 'KeyR') resetGame();
  if (event.code === 'KeyP') setPaused(!pause);
  if (!pause && event.code === 'Space' && !p.cd && p.act === IDLE) {
    updateAim();
    dash(p, moveAngle() ?? aim(p, mouse));
    queue = 0;
  }
};
window.onkeyup = event => keys.delete(event.code);
function loseFocus() {
  keys.clear();
  setPaused(true);
}
window.onblur = loseFocus;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loseFocus();
});
c.onmousemove = trackMouse;
c.onmousedown = event => {
  if (event.button || !ready) return;
  trackMouse(event);
  if (pause) {
    setPaused(false);
    return;
  }
  if (p.act === IDLE) {
    updateAim();
    attack(p, aim(p, mouse));
  } else if (p.act <= UPPER) {
    queue = Math.min(2, queue + 1);
  }
};

const rocks = [
  [250, 94, 42], [185, 230, 47], [339, 454, 44], [96, 590, 65],
  [686, 97, 30], [985, 98, 72], [972, 372, 42], [860, 623, 54],
  [450, 717, 42], [1090, 714, 44], [105, 731, 42], [1164, 117, 42],
].map(([x, y, radius]) => {
  const clearance = radius + 19;
  return { x, y, clearance, squared: clearance * clearance };
});

function shift(q, angle, distance) {
  q.x += distance * Math.cos(angle);
  q.y += distance * Math.sin(angle);
}

function bound(q) {
  for (const rock of rocks) {
    const squared = distanceSquared(q, rock);
    if (squared < rock.squared) {
      shift(q, aim(rock, q), rock.clearance - Math.sqrt(squared));
    }
  }
  q.x = clamp(q.x, 36, 1164);
  q.y = clamp(q.y, 86, 764);
}

const offsets = [0, 0.65, -0.65, 1.2, -1.2, 1.7, -1.7];
const probe = { x: 0, y: 0 };
function openDirection(q, angle, length) {
  for (const offset of offsets) {
    const dir = angle + offset * q.side;
    const dx = length / 5 * Math.cos(dir), dy = length / 5 * Math.sin(dir);
    probe.x = q.x;
    probe.y = q.y;
    let clear = true;
    for (let i = 0; i < 5; i++) {
      probe.x += dx;
      probe.y += dy;
      const { x, y } = probe;
      bound(probe);
      if ((probe.x - x) ** 2 + (probe.y - y) ** 2 > 0.0001) {
        clear = false;
        break;
      }
    }
    if (clear) return dir;
  }
  return null;
}

function botStep(q, o, dt) {
  // Commit to a direction between decisions. Only use visible combat history.
  if (q.planned && time >= q.planned.at) {
    const plan = q.planned;
    q.planned = null;
    if (time >= q.next) {
      attack(q, plan.angle);
      q.next = time + q.dur + (q.combo ? Math.random() * 0.065 : 0.32 + Math.random() * 0.23);
      return;
    }
  }
  if (!q.planned && time >= q.think) {
    const a = aim(q, o), d = Math.sqrt(distanceSquared(q, o)), age = time - o.lastSwing;
    const delay = 0.18 + Math.random() * 0.11;
    q.think = time + delay;
    if (Math.random() < 0.25) q.side *= -1;
    const recent = age >= 0.18 && age < 0.65;
    const reach = att[time > q.until ? 0 : q.combo].reach;
    // Anticipate a follow-up after a swing, even if the opponent stops.
    if (recent && d < 165 && !q.cd && Math.random() < 0.3) {
      const escape = openDirection(q, a + q.side * (d > 115 ? 0.72 : 1.35), 145);
      if (escape !== null) {
        dash(q, escape);
        q.next = time + 0.32;
        return;
      }
    }
    // Sometimes back off after connecting instead of trading every combo.
    if (q.combo && time < q.until && d > 95 && d < 135 && Math.random() < 0.35) {
      q.move = openDirection(q, a + Math.PI, 180 * delay);
      q.think = time + 0.13;
      q.a = a;
      return;
    }
    const wait = Math.max(0, q.next - time, (d - reach - 13 + Math.random() * 10) / 180);
    if (wait < delay && Math.random() < (recent ? 0.92 : 0.8)) {
      q.planned = { at: time + wait, angle: a + (Math.random() - 0.5) * 0.55 };
      q.move = d > 95 ? openDirection(q, a, 180 * wait) : null;
      q.a = a;
      return;
    }
    let dir = a;
    if (d < 90) dir += q.side * 2.15;
    else if (d < 150 && Math.random() < 0.32) dir += q.side * 1.1;
    q.move = openDirection(q, dir, Math.min(d, 180 * delay));
    q.a = q.move ?? a;
  }
  if (q.move !== null) shift(q, q.move, 180 * dt);
}

function strike(q, o, move) {
  q.hit = true;
  if (!o.hp || o.inv || distanceSquared(q, o) >= move.reach * move.reach) return;
  const angle = aim(q, o);
  if (Math.cos(angle - q.a) < move.minCos) return;

  o.hp = Math.max(0, o.hp - move.damage);
  const up = q.act === UPPER || !o.hp;
  action(o, up ? KNOCKDOWN : HIT, up ? 0.76 : 0.21, angle + Math.PI);
  o.v = move.kick * (up ? 3 : 1);
  o.dir = angle;
  o.inv = up ? 0.68 : 0.14;
  if (o === p) queue = 0;
  else {
    o.planned = null;
    o.next = time + 0.21 + Math.random() * 0.12;
  }
  fx.push({ x: o.x, y: o.y - 74, t: time, text: '−' + move.damage });
  if (!o.hp) {
    wins[Number(q === b)]++;
    o.dead = time + 1.2;
  }
}

function step(q, o, dt) {
  q.t += dt;
  q.cd = Math.max(0, q.cd - dt);
  q.inv = Math.max(0, q.inv - dt);
  if (q.act !== IDLE && q.t >= q.dur) {
    if (!q.hp) return;
    action(q, IDLE, 0, q.a);
    if (q === p && queue) {
      queue--;
      attack(q, aim(p, mouse));
    }
  }
  if (q.act === IDLE) {
    if (q === p) {
      const angle = moveAngle();
      q.a = angle ?? aim(p, mouse);
      if (angle !== null) shift(q, angle, 205 * dt);
    } else if (bot && p.hp) botStep(q, p, dt);
  } else if (q.act === DODGE) {
    shift(q, q.a, 530 * dt);
  } else if (q.act >= HIT) {
    shift(q, q.dir, q.v * dt);
    q.v *= Math.exp(-5 * dt);
  } else {
    const move = att[q.act - SWING];
    if (q.t < move.impact) {
      if (distanceSquared(q, o) > 60 * 60) shift(q, q.a, 90 * dt);
    } else if (!q.hit) strike(q, o, move);
  }
  bound(q);
}

function simulate(dt) {
  time += dt;
  if (time >= p.dead || time >= b.dead) restart();
  step(p, b, dt);
  step(b, p, dt);
  const squared = distanceSquared(p, b);
  if (squared < 47 * 47) {
    const angle = aim(p, b), push = (47 - Math.sqrt(squared)) / 2;
    shift(p, angle, -push);
    shift(b, angle, push);
    bound(p);
    bound(b);
  }
  while (fx.length && time - fx[0].t >= 0.5) fx.shift();
}

// Scale the arena once. Restore only the previous bounds of moving objects.
const arena = document.createElement('canvas');
arena.width = c.width;
arena.height = c.height;
const dirty = [];
let dirtyCount = 0, redrawAll = true, hadEffects = false;

function remember(x, y, width, height) {
  dirty[dirtyCount++] = x;
  dirty[dirtyCount++] = y;
  dirty[dirtyCount++] = width;
  dirty[dirtyCount++] = height;
}

function restoreArena() {
  if (redrawAll) {
    g.drawImage(arena, 0, 0);
    redrawAll = false;
  } else {
    for (let i = 0; i < dirtyCount; i += 4) {
      const x = dirty[i], y = dirty[i + 1], w = dirty[i + 2], h = dirty[i + 3];
      g.drawImage(arena, x, y, w, h, x, y, w, h);
    }
  }
  dirtyCount = 0;
}

function updatePose(q) {
  const direction = Math.round(q.a * 4 / Math.PI);
  const row = (direction + (q.act === DODGE ? 2 : 6)) & 7;
  let frame, lift = 0;
  if (q.act === IDLE) {
    frame = Math.floor(time * 7) % 8;
  } else if (q.act <= UPPER) {
    const move = att[q.act - SWING];
    frame = q.t < move.impact ? Math.floor(4 * q.t / move.impact)
      : Math.min(7, 4 + Math.floor(4 * (q.t - move.impact) / (move.duration - move.impact)));
  } else {
    const progress = Math.min(0.999, q.t / q.dur);
    frame = Math.floor(progress * 8);
    if (q.act === KNOCKDOWN) lift = Math.sin(Math.min(1, progress / 0.84) * Math.PI) * 80;
  }

  const pose = q.pose;
  const cd = q === p ? q.cd : 0;
  if (pose.x === q.x && pose.y === q.y && pose.hp === q.hp && pose.cd === cd &&
      pose.act === q.act && pose.row === row && pose.frame === frame && pose.lift === lift) return false;
  pose.x = q.x;
  pose.y = q.y;
  pose.hp = q.hp;
  pose.cd = cd;
  pose.act = q.act;
  pose.row = row;
  pose.frame = frame;
  pose.lift = lift;
  return true;
}

function draw(q) {
  const { row, frame, lift } = q.pose;
  const left = Math.round(q.x) - 46, top = Math.round(q.y - lift) - 82;
  g.fillStyle = '#162d2455';
  g.beginPath();
  g.ellipse(q.x, q.y, 26 - lift * 0.12, 8, 0, 0, 7);
  g.fill();
  g.drawImage(pics[q.act], frame * 100, row * 100, 100, 100, left, top, 92, 92);

  const x = q.x - 32, y = Math.max(8, q.y - 95 - lift);
  g.fillStyle = '#20251f';
  g.fillRect(x, y, 64, 10);
  g.fillStyle = q === p ? '#75ffad' : '#ff6353';
  g.fillRect(x + 2, y + 2, q.hp * 0.60, 6);
  if (q === p && p.cd) {
    g.fillStyle = '#fff';
    g.fillRect(x, y + 12, 64 * (1 - p.cd / DODGE_COOLDOWN), 3);
  }
  // Include the health bar above the sprite and the ground shadow during knockdown.
  remember(left - 1, top - 15, 94, 109 + Math.ceil(lift));
}

function render() {
  const playerChanged = updatePose(p);
  const botChanged = updatePose(b);
  // A final repaint clears expired damage labels.
  if (!redrawAll && !playerChanged && !botChanged && !fx.length && !hadEffects) return;
  hadEffects = fx.length > 0;
  restoreArena();
  // Restore both old positions before drawing either sprite, even when they overlap.
  if (p.y <= b.y) {
    draw(p);
    draw(b);
  } else {
    draw(b);
    draw(p);
  }
  for (const effect of fx) {
    const y = effect.y - 100 * (time - effect.t);
    g.fillStyle = '#ffef9d';
    g.strokeText(effect.text, effect.x, y);
    g.fillText(effect.text, effect.x, y);
    remember(Math.floor(effect.x) - 60, Math.floor(y) - 32, 120, 48);
  }
  if (pause) {
    g.fillStyle = '#0c251ca8';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = 'white';
    g.fillText('Tạm dừng · Nhấp để tiếp tục', 600, 400);
    redrawAll = true;
  }
}

function setPaused(value) {
  if (pause === value) return;
  pause = value;
  last = null;
  if (!ready) return;
  if (pause) {
    cancelAnimationFrame(frameId);
    frameId = null;
    redrawAll = true;
    render();
  } else {
    frameId = requestAnimationFrame(loop);
  }
}

function loop(ms) {
  // Split slow frames so a short stall cannot skip an entire impact or dash.
  const elapsed = last === null ? 0 : Math.min(0.1, (ms - last) / 1000);
  last = ms;
  updateAim();
  const steps = Math.ceil(elapsed / 0.034);
  for (let i = 0; i < steps; i++) simulate(elapsed / steps);
  render();
  frameId = requestAnimationFrame(loop);
}

function cacheArena() {
  arena.getContext('2d', { alpha: false }).drawImage(arenaImage, 0, 0, c.width, c.height);
}

function initCanvas() {
  g.textAlign = 'center';
  g.font = 'bold 24px system-ui';
  g.lineWidth = 4;
  g.strokeStyle = '#502515';
  redrawAll = true;
  render();
}

async function start() {
  // Let the arena and idle sheet get a head start on slow connections.
  await arenaImage.decode();
  const actions = ['swing', 'backhand', 'upper', 'dodge', 'hit', 'knockdown'];
  const sheets = actions.map(name => {
    const image = new Image();
    image.src = 'assets/' + name + '.webp';
    pics.push(image);
    return image.decode();
  });
  cacheArena();
  score.textContent = 'Đang tải chiêu thức…';
  await Promise.all([pics[IDLE].decode().then(initCanvas), ...sheets]);
  ready = true;
  ai.disabled = reset.disabled = false;
  showScore();
  arena.addEventListener('contextrestored', () => {
    cacheArena();
    initCanvas();
  });
  c.addEventListener('contextrestored', initCanvas);
  if (pause) initCanvas();
  else frameId = requestAnimationFrame(loop);
}

start().catch(() => {
  score.textContent = 'Lỗi tải ảnh · Tải lại trang';
});
