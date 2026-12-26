const arrows = [];
const arrowSpeed = 950;
let arrowVolleySeq = 0;

function bowMuzzle(owner, angle) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const scale = bodyScale(owner);
  const forward = (Math.abs(dx) > .35 ? 28 : 16) * scale;
  const height = (dy > .75 ? 20 : dy < -.75 ? 40 : dy > .35 ? 26 : dy < -.35 ? 36 : 32) * scale;
  const distToWall = arrowWallDistance({ x: owner.x, y: owner.y, dx, dy }, forward);
  const reach = Math.min(forward, Math.max(0, distToWall - 2));
  return {
    x: owner.x + dx * reach,
    y: owner.y + dy * reach,
    visualY: height,
  };
}

function fireArrow(owner, move) {
  const baseAngle = owner.a;
  const empowered = !move.cooldown && owner.tripleShots > 0;
  const speed = (has(owner, 'gale_arrow') ? 1150 : arrowSpeed) * (empowered ? (owner.tripleShotSpeedMult || 1.25) : 1);
  const range = move.projectileRange * (has(owner, 'gale_arrow') ? 1.15 : 1);
  const muzzle = bowMuzzle(owner, baseAngle);
  const dx = Math.cos(baseAngle), dy = Math.sin(baseAngle);
  const px = -dy, py = dx;
  const offsets = empowered && owner.tripleShotParallel
    ? [-owner.tripleShotParallel, owner.tripleShotParallel]
    : [0];
  const volley = offsets.length > 1 ? ++arrowVolleySeq : 0;

  for (const lateral of offsets) {
    const sx = muzzle.x + px * lateral;
    const sy = muzzle.y + py * lateral;
    arrows.push({
      owner, move, sx, sy, angle: baseAngle, x: sx, y: sy,
      dx, dy, visualY: muzzle.visualY,
      speed, remaining: range, hits: new Set(),
      sourceAct: owner.act, ambush: Boolean(owner.ambushArmed),
      empowered, volley, trail: [{ x: sx, y: sy }],
    });
  }

  const isDruidProj = Boolean(move.projectileKind || move.pullToDistance || move.status);
  if (!isDruidProj) {
    vfxMuzzle(muzzle.x, muzzle.y, baseAngle, move.kick ? '#7ce8ff' : empowered ? '#d4ff78' : '#e6f5b0', Boolean(move.kick || empowered));
  }

  if (empowered) {
    owner.tripleShots--;
    if (owner.tripleShots === 0) {
      const idx = owner.tripleShotSkillIndex;
      const skill = owner.profile.heroClass.skills[idx];
      if (skill) owner.profile.skillReady[idx] = time + skill.cooldown * (has(owner, 'haste') ? .82 : 1);
    }
    if (owner === p) refreshActiveHud();
  }
}

function arrowWallDistance(arrow, limit) {
  const { x, y, dx, dy } = arrow;
  let column = Math.floor(x / T), row = Math.floor(y / T);
  if (!valid(column, row)) return 0;

  const stepX = Math.sign(dx), stepY = Math.sign(dy);
  const strideX = dx === 0 ? Infinity : T / Math.abs(dx);
  const strideY = dy === 0 ? Infinity : T / Math.abs(dy);
  let edgeX = dx === 0 ? Infinity : ((column + (dx > 0 ? 1 : 0)) * T - x) / dx;
  let edgeY = dy === 0 ? Infinity : ((row + (dy > 0 ? 1 : 0)) * T - y) / dy;

  while (Math.min(edgeX, edgeY) <= limit) {
    const edge = Math.min(edgeX, edgeY);
    if (edgeX === edge) {
      column += stepX;
      edgeX += strideX;
    }
    if (edgeY === edge) {
      row += stepY;
      edgeY += strideY;
    }
    if (!valid(column, row)) return edge;
  }
  return Infinity;
}

function arrowContacts(arrow, limit) {
  const contacts = [];
  for (const target of units) {
    if (target === arrow.owner || !target.hp || arrow.hits.has(target)) continue;
    if (target.inv && !(arrow.volley && target.volleyInv === arrow.volley)) continue;
    const x = target.x - arrow.x, y = target.y - arrow.y;
    const along = x * arrow.dx + y * arrow.dy;
    const across = x * arrow.dy - y * arrow.dx;
    const radius = 29 * bodyScale(target);
    const reach = radius * radius - across * across;
    if (reach < 0) continue;
    const chord = Math.sqrt(reach);
    const entry = Math.max(0, along - chord);
    if (along + chord >= 0 && entry <= limit) contacts.push({ target, entry });
  }
  return contacts.sort((a, b) => a.entry - b.entry);
}

function druidStatus(src, target, move) {
  if (move.pullToDistance && target.hp && target.act !== 8) {
    const distance = Math.max(0, dist(src, target) - move.pullToDistance);
    shift(target, aim(src, target), -distance);
    target.v = 0;
  }
  const s = move.status;
  if (!s || !target.hp) return;
  if (s.type === 'root' && target.act !== 8) target.rootUntil = time + s.duration;
  if (s.type === 'poison') {
    const extra = [1, 2, 3].filter(i => has(src, 'druid_poison_' + i)).length;
    target.venom = { profile: src.profile, next: time + 1, left: s.duration + extra, status: s };
  }
}

function advanceArrows(dt) {
  for (const target of units) for (const key of ['venom', 'bleed']) {
    const v = target[key];
    if (!v || !target.hp || time < v.next) continue;
    const owner = units.find(u => u.profile === v.profile);
    if (owner) hit(owner, target, { tick: true, kick: 0, damage: v.status.flatPerSec + maxHp(target) * (v.status.maxHpPctPerSec || 0) }, false, true, null, 2, 0, false);
    v.next++;
    if (--v.left <= 0) target[key] = null;
  }
  for (let i = 0; i < arrows.length;) {
    const arrow = arrows[i];
    const travel = Math.min(arrow.speed * dt, arrow.remaining);
    const wall = arrowWallDistance(arrow, travel);
    let stopped = wall <= travel;
    const limit = Math.min(travel, wall);

    if (arrow.move.projectileKind === 'poison_flask') {
      const contact = arrowContacts(arrow, limit)[0];
      if (contact || stopped || limit >= arrow.remaining) {
        const d = Math.max(0, (contact?.entry ?? limit) - .01);
        const origin = { x: arrow.x + d * arrow.dx, y: arrow.y + d * arrow.dy };
        for (const o of units) {
          if (o !== arrow.owner && o.hp && dist(origin, o) <= arrow.move.splashRadius && clearPath(origin, o) && hit(arrow.owner, o, arrow.move, false, true, null, 4, arrow.angle, arrow.ambush)) druidStatus(arrow.owner, o, arrow.move);
        }
        bursts.push({ ...origin, t: time, druid: true });
        arrows.splice(i, 1);
        continue;
      }
    }
    if (limit > 0) {
      for (const { target, entry } of arrowContacts(arrow, limit)) {
        if (entry >= wall) break;
        if (!hit(arrow.owner, target, arrow.move, false, !arrow.move.kick, null, arrow.sourceAct ?? arrow.move.act ?? 2, arrow.angle, arrow.ambush, arrow.volley)) continue;
        if (arrow.move.pullToDistance || arrow.move.status) {
          const poison = arrow.move.status?.type === 'poison';
          bursts.push({ trail: arrow.move.pullToDistance ? 'bear-skill1' : poison ? 'skill2' : 'skill1', poison, sx: arrow.sx, sy: arrow.sy, x: target.x, y: target.y, t: time });
        }
        druidStatus(arrow.owner, target, arrow.move);
        arrow.hits.add(target);
        if (!arrow.move.pierce) {
          stopped = true;
          break;
        }
      }
    }

    if (wall <= travel && (!stopped || arrow.hits.size === 0)) {
      vfxArrowWall(arrow.x + arrow.dx * wall, arrow.y + arrow.dy * wall, arrow.angle, arrow.move.kick ? '#7ce8ff' : '#d5eeae');
    }

    arrow.remaining -= limit;
    if (stopped || arrow.remaining <= 0) {
      if (!arrow.hits.size && (arrow.move.pullToDistance || arrow.move.status)) {
        const poison = arrow.move.status?.type === 'poison';
        bursts.push({ trail: arrow.move.pullToDistance ? 'bear-skill1' : poison ? 'skill2' : 'skill1', poison, sx: arrow.sx, sy: arrow.sy, x: arrow.x + limit * arrow.dx, y: arrow.y + limit * arrow.dy, t: time });
      }
      arrows.splice(i, 1);
    } else {
      arrow.x += arrow.dx * limit;
      arrow.y += arrow.dy * limit;
      arrow.trail.push({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 6) arrow.trail.shift();
      i++;
    }
  }
}

function drawArrows() {
  g.save();
  g.lineCap = 'round';
  for (const arrow of arrows) {
    const vy = arrow.visualY ?? 28;
    if (arrow.move.projectileKind || arrow.move.pullToDistance || arrow.move.status) {
      const m = arrow.move;
      const key = m.projectileKind === 'leaf' ? 'leaf' : m.projectileKind === 'poison_flask' ? 'flask' : m.pullToDistance ? 'bear-skill1' : m.status.type === 'root' ? 'skill1' : 'skill2';
      g.save();
      g.translate(arrow.x, arrow.y - vy);
      if (key === 'leaf') g.rotate(arrow.angle + Math.PI / 4);
      const size = m.projectileKind ? 30 : 42;
      g.drawImage(druidArt['icon-' + key], -size / 2, -size / 2, size, size);
      g.restore();
      continue;
    }
    const isKnock = Boolean(arrow.move.kick);
    const isEmp = Boolean(arrow.empowered || arrow.move.pierce);
    const glowColor = isKnock ? '#7ce8ff' : isEmp ? '#d4ff78' : '#c8f09c';
    const shaftColor = isKnock ? '#e8fbff' : isEmp ? '#f7ffe0' : '#f3eed1';
    if (arrow.trail && arrow.trail.length > 1) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let t = 1; t < arrow.trail.length; t++) {
        const a0 = arrow.trail[t - 1];
        const a1 = arrow.trail[t];
        const u = t / arrow.trail.length;
        g.strokeStyle = glowColor;
        g.globalAlpha = u * (isKnock || isEmp ? 0.62 : 0.36);
        g.lineWidth = (isKnock || isEmp ? 5 : 3) * u;
        g.beginPath();
        g.moveTo(a0.x, a0.y - vy);
        g.lineTo(a1.x, a1.y - vy);
        g.stroke();
      }
      g.restore();
    }
    const tx = arrow.x - arrow.dx * 24;
    const ty = arrow.y - arrow.dy * 24 - vy;
    const hx = arrow.x;
    const hy = arrow.y - vy;
    const px = -arrow.dy;
    const py = arrow.dx;
    if (isKnock) {
      g.save();
      g.strokeStyle = '#7ce8ff';
      g.globalAlpha = 0.72;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(hx - arrow.dx * 8 + px * 7, hy - arrow.dy * 8 + py * 7);
      g.quadraticCurveTo(hx - arrow.dx * 2, hy - arrow.dy * 2, hx - arrow.dx * 8 - px * 7, hy - arrow.dy * 8 - py * 7);
      g.stroke();
      g.restore();
    }
    g.strokeStyle = '#293822';
    g.lineWidth = isKnock || isEmp ? 5 : 4;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();
    g.strokeStyle = shaftColor;
    g.lineWidth = isKnock || isEmp ? 2.6 : 2;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();
    g.fillStyle = glowColor;
    g.beginPath();
    g.moveTo(hx + arrow.dx * 4, hy + arrow.dy * 4);
    g.lineTo(hx - arrow.dx * 7 + px * 4.5, hy - arrow.dy * 7 + py * 4.5);
    g.lineTo(hx - arrow.dx * 4, hy - arrow.dy * 4);
    g.lineTo(hx - arrow.dx * 7 - px * 4.5, hy - arrow.dy * 7 - py * 4.5);
    g.closePath();
    g.fill();
    g.strokeStyle = isKnock ? '#b5f6ff' : isEmp ? '#efff9e' : '#dfe7b2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(tx + arrow.dx * 5, ty + arrow.dy * 5);
    g.lineTo(tx + px * 4, ty + py * 4);
    g.moveTo(tx + arrow.dx * 5, ty + arrow.dy * 5);
    g.lineTo(tx - px * 4, ty - py * 4);
    g.stroke();
  }
  g.restore();
}
