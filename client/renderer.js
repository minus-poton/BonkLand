'use strict';

function createRenderer(canvas, art) {
  const g = canvas.getContext('2d', { alpha: false });
  const arena = document.createElement('canvas');
  const { width, height } = canvas;
  arena.width = width;
  arena.height = height;
  const poses = [{}, {}], dirty = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let count = 0, full = true, hadEffects = false;

  function cacheArena() {
    arena.getContext('2d', { alpha: false }).drawImage(art.background, 0, 0, width, height);
    full = true;
  }
  function configure() {
    g.textAlign = 'center';
    g.font = 'bold 24px system-ui';
    g.lineWidth = 4;
    g.strokeStyle = '#502515';
    full = true;
  }
  cacheArena();
  configure();
  arena.addEventListener('contextrestored', cacheArena);
  canvas.addEventListener('contextrestored', configure);

  // Round outward to cover subpixel edges and antialiasing. Restore all old
  // rectangles before drawing any new layer, including when fighters cross.
  function mark(left, top, right, bottom) {
    const x = Math.floor(left) - 1, y = Math.floor(top) - 1;
    dirty[count++] = x;
    dirty[count++] = y;
    dirty[count++] = Math.ceil(right) + 1 - x;
    dirty[count++] = Math.ceil(bottom) + 1 - y;
  }

  function restore() {
    if (full) g.drawImage(arena, 0, 0);
    else {
      for (let i = 0; i < count; i += 4) {
        const x = dirty[i], y = dirty[i + 1], w = dirty[i + 2], h = dirty[i + 3];
        g.drawImage(arena, x, y, w, h, x, y, w, h);
      }
    }
    count = 0;
    full = false;
  }

  function update(pose, actor, tick, local) {
    const { x, y, hp, act } = actor;
    const spec = art.sprites[act];
    const n = spec.rows.length;
    const direction = Math.round(actor.a * n / (2 * Math.PI));
    const row = spec.rows[((direction % n) + n) % n];
    const frame = Art.frame(spec, actor, tick);
    const lift = act === Combat.KNOCKDOWN ?
      Math.sin(Math.min(1, actor.t / (actor.dur * 0.84)) * Math.PI) * 80 : 0;
    const cd = local ? actor.cd : 0;
    if (pose.x === x && pose.y === y && pose.hp === hp && pose.cd === cd && pose.local === local &&
        pose.spec === spec && pose.row === row && pose.frame === frame && pose.lift === lift) return false;
    pose.x = x;
    pose.y = y;
    pose.hp = hp;
    pose.cd = cd;
    pose.local = local;
    pose.spec = spec;
    pose.row = row;
    pose.frame = frame;
    pose.lift = lift;
    pose.barY = Math.max(8, y - spec.barHeight - lift);
    return true;
  }

  function body(pose) {
    const { spec, row, frame, x, y, lift, barY } = pose;
    const { img, drawWidth, drawHeight } = spec;
    const xs = spec.columns[row], ys = spec.lines[frame];
    const left = Math.round(x - spec.anchorX), top = Math.round(y - lift - spec.anchorY);
    g.fillStyle = '#162d2455';
    g.beginPath();
    g.ellipse(x, y, 26 - lift * 0.12, 8, 0, 0, 2 * Math.PI);
    g.fill();
    g.drawImage(img, xs[frame], ys[row], xs[frame + 1] - xs[frame], ys[row + 1] - ys[row],
      left, top, drawWidth, drawHeight);
    mark(Math.min(left, x - 32), Math.min(top, barY, y - 8),
      Math.max(left + drawWidth, x + 32), Math.max(top + drawHeight, barY + 15, y + 8));
  }

  function bars(pose) {
    const x = pose.x - 32, y = pose.barY;
    g.fillStyle = '#20251f';
    g.fillRect(x, y, 64, 10);
    g.fillStyle = pose.local ? '#75ffad' : '#ff6353';
    g.fillRect(x + 2, y + 2, pose.hp * 0.6, 6);
    if (pose.cd) {
      g.fillStyle = '#fff';
      g.fillRect(x, y + 12, 64 * (1 - pose.cd / Combat.DODGE_COOLDOWN), 3);
    }
  }

  function render(match, side, paused = false, force = false) {
    const { players, events, tick } = match;
    const first = update(poses[0], players[0], tick, side === 0);
    const second = update(poses[1], players[1], tick, side === 1);
    if (force || paused) full = true;
    if (!full && !first && !second && !events.length && !hadEffects) return;
    hadEffects = events.length > 0;
    restore();
    const particles = events.length && !reducedMotion.matches;
    if (particles) Vfx.ground(g, events, tick, mark, art.effects.dodge);
    const front = poses[0].y > poses[1].y ? 0 : 1;
    body(poses[1 - front]);
    body(poses[front]);
    if (particles) Vfx.foreground(g, events, tick, mark, art.effects.hit);
    bars(poses[0]);
    bars(poses[1]);
    if (events.length) Vfx.labels(g, events, tick, mark, art.effects.damage);
    if (paused) {
      g.fillStyle = '#0c251ca8';
      g.fillRect(0, 0, width, height);
      g.fillStyle = 'white';
      g.fillText('Tạm dừng · Nhấp để tiếp tục', width / 2, height / 2);
      full = true;
    }
  }
  return { render };
}
