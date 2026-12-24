const arrows = [];
const arrowSpeed = 950;

function fireArrow(owner, move) {
  const angle = owner.a;
  const speed = has(owner, 'gale_arrow') ? 1150 : arrowSpeed;
  const range = move.projectileRange * (has(owner, 'gale_arrow') ? 1.15 : 1);
  arrows.push({
    owner, move, angle, x: owner.x, y: owner.y,
    dx: Math.cos(angle), dy: Math.sin(angle),
    speed, remaining: range, hits: new Set(),
    sourceAct: owner.act, ambush: Boolean(owner.ambushArmed),
  });
}

function arrowWallDistance(arrow, limit) {
  const {x, y, dx, dy} = arrow;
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
    if (target === arrow.owner || !target.hp || target.inv || arrow.hits.has(target)) continue;
    const x = target.x - arrow.x, y = target.y - arrow.y;
    const along = x * arrow.dx + y * arrow.dy;
    const across = x * arrow.dy - y * arrow.dx;
    const radius = 29 * bodyScale(target);
    const reach = radius * radius - across * across;
    if (reach < 0) continue;
    const chord = Math.sqrt(reach);
    const entry = Math.max(0, along - chord);
    if (along + chord >= 0 && entry <= limit) contacts.push({target, entry});
  }
  return contacts.sort((a, b) => a.entry - b.entry);
}

function advanceArrows(dt) {
  for (let i = 0; i < arrows.length;) {
    const arrow = arrows[i];
    const travel = Math.min(arrow.speed * dt, arrow.remaining);
    const wall = arrowWallDistance(arrow, travel);
    let stopped = wall <= travel;
    const limit = Math.min(travel, wall);

    if (limit > 0) {
      for (const {target, entry} of arrowContacts(arrow, limit)) {
        if (entry >= wall) break;
        if (!hit(arrow.owner, target, arrow.move, false, !arrow.move.kick, null, arrow.sourceAct ?? arrow.move.act ?? 2, arrow.angle, arrow.ambush)) continue;
        arrow.hits.add(target);
        if (!arrow.move.pierce) {
          stopped = true;
          break;
        }
      }
    }

    arrow.remaining -= limit;
    if (stopped || arrow.remaining <= 0) {
      arrows.splice(i, 1);
    } else {
      arrow.x += arrow.dx * limit;
      arrow.y += arrow.dy * limit;
      i++;
    }
  }
}

function drawArrows() {
  g.save();
  g.lineCap = 'round';
  for (const arrow of arrows) {
    g.strokeStyle = arrow.move.pierce ? '#e3ff9e' : '#d5eeae';
    g.lineWidth = arrow.move.pierce ? 4 : 2.5;
    g.beginPath();
    g.moveTo(arrow.x - arrow.dx * 21, arrow.y - arrow.dy * 21 - 20);
    g.lineTo(arrow.x, arrow.y - 20);
    g.stroke();
  }
  g.restore();
}
