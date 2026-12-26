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

function bowLaneOffsets(owner, empowered) {
  const side = empowered && owner.tripleShotParallel;
  if (!side) return [0];
  return has(owner, 'penetrator_storm_volley') ? [-side, 0, side] : [-side, side];
}

function fireArrow(owner, move) {
  const baseAngle = owner.a;
  const comboStep = owner.act;
  const empowered = !move.cooldown && owner.tripleShots > 0;
  const bowBasic = owner.profile.heroClass.id === 'marksman' && !move.cooldown && !empowered && comboStep >= 2 && comboStep <= 4;
  const speed = move.crimsonSlash ? 720 : (has(owner, 'gale_arrow') ? 1150 : arrowSpeed) * (empowered ? (owner.tripleShotSpeedMult || 1.25) : 1);
  const range = move.projectileRange;
  const muzzle = move.crimsonSlash ? {x:owner.x,y:owner.y,visualY:24} : bowMuzzle(owner, baseAngle);
  const dx = Math.cos(baseAngle), dy = Math.sin(baseAngle);
  const px = -dy, py = dx;
  const offsets = bowLaneOffsets(owner, empowered);
  const volley = offsets.length > 1 ? ++arrowVolleySeq : 0;

  for (const lateral of offsets) {
    const sx = muzzle.x + px * lateral;
    const sy = muzzle.y + py * lateral;
    arrows.push({
      owner, move, comboStep, bowBasic, sx, sy, angle: baseAngle, x: sx, y: sy,
      dx, dy, visualY: muzzle.visualY,
      speed, remaining: range, hits: new Set(),
      sourceAct: owner.act, ambush: Boolean(owner.ambushArmed),
      vine: !move.electricArrow && !move.projectileKind && (move.pullToDistance || move.status?.type === 'root' || move.status?.type === 'poison') ? {
        sx, sy, x: sx, y: sy, visualY: muzzle.visualY, trail: move.pullToDistance ? 'bear-skill1' : 'thorn', poison: move.status?.type === 'poison',
      } : null,
      empowered, volley, lateral, trail: [{ x: sx, y: sy }], trailFxAt: 0,
    });
  }

  if (move.crimsonSlash) { sfxSlash(owner, move); return; }
  const isDruidProj = Boolean(move.projectileKind || move.pullToDistance || move.status);
  if (isDruidProj) {
    const castKind = move.pullToDistance
      ? 'pull'
      : move.projectileKind === 'poison_flask' || move.status?.type === 'poison'
        ? 'poison'
        : move.projectileKind === 'leaf'
          ? 'leaf'
          : 'root';
    vfxThornCast(muzzle.x, muzzle.y - muzzle.visualY, baseAngle, castKind);
  } else {
    if (move.electricArrow) {
      electricPulse(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,false);
      sfxElectricArrow(owner.x,owner.y,'release',owner===p);
      return;
    }
    if (bowBasic) {
      bowBurst(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,comboStep-2,false);
      sfxBowBasic(owner.x,owner.y,comboStep-2,false,owner===p);
      return;
    }
    if (!empowered) {
      const tier = move.kick ? 3 : comboStep === 4 ? 2 : comboStep === 3 ? 1 : 0;
      const color = move.kick ? '#7ce8ff' : comboStep === 4 ? '#ffda59' : comboStep === 3 ? '#c8ff6e' : '#e6f5b0';
      vfxMuzzle(muzzle.x, muzzle.y - muzzle.visualY + 28, baseAngle, color, tier);
    }
  }

  if (empowered) {
    sfxTwinBow(owner.x,owner.y,'release',owner===p);
    for(const offset of offsets) twinFlash(muzzle.x+px*offset,muzzle.y-muzzle.visualY+py*offset,baseAngle,offset,false);
    owner.tripleShots--;
    if (owner.tripleShots === 0) {
      owner.tripleShotsUntil = 0;
      const idx = owner.tripleShotSkillIndex;
      const skill = owner.profile.heroClass.skills[idx];
      if (skill) owner.profile.skillReady[idx] = time + skill.cooldown * (has(owner, 'haste') ? .82 : 1);
    }
    if (owner === p) refreshActiveHud();
  }
}

function arrowWallDistance(arrow, limit, closeCorners = false) {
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
    if (closeCorners && Math.abs(edgeX - edgeY) < 1e-7 && !valid(column + stepX, row) && !valid(column, row + stepY)) return edge;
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

function splashPath(origin, target) {
  const dx = target.x - origin.x, dy = target.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (!distance) return valid(Math.floor(origin.x / T), Math.floor(origin.y / T));
  return arrowWallDistance({ x: origin.x, y: origin.y, dx: dx / distance, dy: dy / distance }, distance, true) > distance;
}

function arrowEntry(arrow, zone) {
  const x = zone.x - arrow.x, y = zone.y - arrow.y;
  const along = x * arrow.dx + y * arrow.dy;
  const across = x * arrow.dy - y * arrow.dx;
  const radius = zone.r || 29 * bodyScale(zone);
  if (arrow.move.crimsonSlash) {
    const side = Math.max(0, Math.abs(across) - arrow.move.waveWidth);
    if (side > radius || along < -36 || (zone.x-arrow.sx)*arrow.dx+(zone.y-arrow.sy)*arrow.dy < 0 || !clearPath({x:arrow.sx,y:arrow.sy}, zone)) return Infinity;
    const bend = 36 * Math.min(1, Math.abs(across) / arrow.move.waveWidth) ** 2;
    const entry = Math.max(0, along + bend - Math.sqrt(radius * radius - side * side));
    return entry;
  }
  const halfW = arrow.move.hitboxHalfWidth || 0;
  const side = Math.max(0, Math.abs(across) - halfW);
  const reach = radius * radius - side * side;
  if (reach < 0) return Infinity;
  const chord = Math.sqrt(reach);
  const entry = Math.max(0, along - chord);
  return along + chord >= 0 ? entry : Infinity;
}

function arrowContacts(arrow, limit, before = null) {
  const contacts = [];
  for (const target of [...units,...wild.targets()]) {
    const state = before?.get(target) || target;
    if (target === arrow.owner || !state.hp || arrow.hits.has(target)) continue;
    if (state.inv && !(arrow.volley && state.volleyInv === arrow.volley)) continue;
    let entry = arrowEntry(arrow, target);
    if (target.id === 'mushroom-king') {
      const cap = wild.hitZones(target)[1];
      const capEntry = arrowEntry(arrow, cap);
      if (capEntry < entry && capEntry <= limit && safe(cap) && clearPath(arrow,target)) entry = capEntry;
    }
    if (entry <= limit) contacts.push({ target, entry });
  }
  return contacts.sort((a, b) => a.entry - b.entry);
}

function druidStatus(src, target, move) {
  const immuneCc = target.act === 8 || Boolean(target.activeMove?.unstoppable);
  if (move.pullToDistance && target.hp && !immuneCc) {
    vfxPull(src, target);
    const distance = Math.max(0, dist(src, target) - move.pullToDistance);
    target.bearPull = distance ? {src, stop:move.pullToDistance, left:.25, distance} : null;
    target.v = 0;
  }
  const s = move.status;
  if (!s || !target.hp) return;
  if (s.type === 'root' && !immuneCc) target.rootUntil = time + s.duration;
  if (s.type === 'poison') {
    const extra = [1, 2, 3].filter(i => has(src, 'druid_poison_' + i)).length;
    target.venom = { profile: src.profile, next: time + 1, left: s.duration + extra, status: s };
  }
}

function advanceBearPull(target,dt) {
  const pull=target.bearPull;
  if (!pull) return;
  const {src,stop,left,distance}=pull;
  if (!target.hp || !src.hp || target.act===8 || target.activeMove?.unstoppable || !clearPath(src,target)) {
    target.bearPull=null;
    return;
  }
  const gap=dist(src,target)-stop;
  const fraction=Math.min(1,dt/left);
  const step=Math.min(gap,distance*(1-(1-fraction)**1.5));
  if (step>0) shift(target,aim(src,target),-step);
  pull.distance-=step;
  pull.left-=dt;
  if (step>=gap || pull.left<1e-6) target.bearPull=null;
}

function arrowEventTimes(dt) {
  const times = [];
  for (const target of units) {
    if (!target.hp) continue;
    for (const key of ['venom', 'bleed']) {
      const v = target[key];
      if (v && v.next <= time + dt) times.push(Math.max(0, v.next - time));
    }
  }
  for (const arrow of arrows) {
    const travel = Math.min(arrow.speed * dt, arrow.remaining);
    const wall = arrowWallDistance(arrow, travel);
    const limit = Math.min(travel, wall);
    const contacts = arrowContacts(arrow, limit);
    if (arrow.move.projectileKind === 'poison_flask') {
      if (contacts.length || wall <= travel || arrow.remaining <= travel) {
        times.push((contacts[0]?.entry ?? limit) / arrow.speed);
      }
      continue;
    }
    const pierce = arrow.move.pierce || arrow.move.crimsonSlash || (arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'));
    for (const { entry } of contacts) {
      if (entry >= wall) break;
      times.push(entry / arrow.speed);
      if (!pierce) break;
    }
  }
  return times;
}

function advanceArrows(dt, batch = null) {
  for (const target of units) advanceBearPull(target,dt);
  const exact = at => batch && Math.abs(at - batch.at) <= CONTACT_EPS;
  const contactState = (target, at, angle) => {
    const prior = exact(at) && batch.before.get(target);
    return prior ? {...prior, angle} : null;
  };
  const preContacts = batch ? new Map(arrows.map(a => {
    const travel = Math.min(a.speed * dt, a.remaining);
    return [a, arrowContacts(a, Math.min(travel, arrowWallDistance(a, travel)), batch.before)];
  })) : null;
  const contactsFor = (arrow, limit) => {
    const live = arrowContacts(arrow, limit);
    if (!preContacts?.has(arrow)) return live;
    const saved = preContacts.get(arrow).filter(v => v.entry <= limit && exact(v.entry / arrow.speed) && batch.before.has(v.target));
    return saved.concat(live.filter(v => !exact(v.entry / arrow.speed) || !batch.before.has(v.target))).sort((a,b)=>a.entry-b.entry);
  };
  for (const target of units) for (const key of ['venom', 'bleed']) {
    const v = target[key];
    if (!v || time < v.next) continue;
    const contact = contactState(target, Math.max(0, v.next - (batch?.start ?? time - dt)), 0);
    if (!(contact ? contact.hp : target.hp)) continue;
    const owner = units.find(u => u.profile === v.profile);
    if (owner && hit(owner, target, { tick: true, dotKind: key, kick: 0, damage: v.status.flatPerSec + maxHp(target) * (v.status.maxHpPctPerSec || 0) }, false, true, contact ? batch.rewards : null, 2, 0, false, 0, contact) && contact) batch.affected.add(target);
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
      const contact = contactsFor(arrow, limit)[0];
      if (contact || stopped || limit >= arrow.remaining) {
        const impact = (contact?.entry ?? limit) / arrow.speed;
        const d = Math.max(0, (contact?.entry ?? limit) - .01);
        const origin = { x: arrow.x + d * arrow.dx, y: arrow.y + d * arrow.dy };
        for (const o of units) {
          const prior = contactState(o, impact, arrow.angle);
          if (o === arrow.owner || !(prior ? prior.hp && !prior.inv : o.hp) || dist(origin, o) > arrow.move.splashRadius || !splashPath(origin, o)) continue;
          if (hit(arrow.owner, o, arrow.move, false, true, prior ? batch.rewards : null, 4, arrow.angle, arrow.ambush, 0, prior)) {
            if (prior) batch.affected.add(o);
            druidStatus(arrow.owner, o, arrow.move);
          }
        }
        for(const o of wild.targets())if(wild.hitZones(o).some(z=>dist(origin,z)<=z.r+arrow.move.splashRadius)&&splashPath(origin,o))wild.damage(o,arrow.owner)
        vfxPoisonSplash(origin.x, origin.y, arrow.move.splashRadius);
        arrows.splice(i, 1);
        continue;
      }
    }
    let endDistance = limit;
    if (limit > 0) {
      for (const { target, entry } of contactsFor(arrow, limit)) {
        if (entry >= wall) break;
        if(target.r){
          wild.damage(target,arrow.owner);arrow.hits.add(target)
          if(arrow.move.pierce||arrow.move.crimsonSlash||arrow.empowered&&has(arrow.owner,'penetrator_storm_volley'))continue
          endDistance=entry;stopped=true;break
        }
        const prior = contactState(target, entry / arrow.speed, arrow.angle);
        if(wild.block(target,arrow.angle+Math.PI)){endDistance=entry;stopped=true;break}
        if (prior && !target.hp) {
          arrow.hits.add(target);
          if (arrow.move.pierce || arrow.move.crimsonSlash || (arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'))) continue;
          endDistance=entry;stopped=true;break;
        }
        if (!hit(arrow.owner, target, arrow.move, Boolean(arrow.move.crimsonSlash), !arrow.move.kick, prior ? batch.rewards : null, arrow.sourceAct ?? arrow.move.act ?? 2, arrow.angle, arrow.ambush, arrow.volley, prior)) continue;
        if (prior) batch.affected.add(target);
        if (arrow.move.crimsonSlash) { arrow.hits.add(target); continue; }
        if (arrow.bowBasic || arrow.move.electricArrow || arrow.empowered) {
          const lateral = clamp((target.y-arrow.y)*arrow.dx-(target.x-arrow.x)*arrow.dy, -(arrow.move.hitboxHalfWidth||0), arrow.move.hitboxHalfWidth||0);
          const x = arrow.x + arrow.dx*entry - arrow.dy*lateral;
          const y = arrow.y + arrow.dy*entry + arrow.dx*lateral - arrow.visualY;
          if (arrow.bowBasic) bowBurst(x,y,arrow.angle,arrow.comboStep-2,true);
          else if (arrow.move.electricArrow) electricPulse(x,y,arrow.angle,true);
          else twinFlash(x,y,arrow.angle,arrow.lateral,true);
        } else if (arrow.move.kick) vfxWindPush(target.x, target.y, arrow.angle);
        else if (arrow.comboStep === 4 && !arrow.move.projectileKind) vfxArrowImpact(target.x, target.y, arrow.angle, 'heavy');
        else if (arrow.move.projectileKind === 'leaf') vfxArrowImpact(target.x, target.y, arrow.angle, 'leaf');
        druidStatus(arrow.owner, target, arrow.move);
        arrow.hits.add(target);
        if (!arrow.move.pierce && !(arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'))) {
          endDistance = entry;
          stopped = true;
          break;
        }
      }
    }

    const isBow = arrow.bowBasic || arrow.move.electricArrow || arrow.empowered;
    const bowWall = isBow && wall <= travel && endDistance === wall;
    if (wall <= travel && (!stopped || arrow.hits.size === 0)) {
      vfxArrowWall(arrow.x + arrow.dx * wall, arrow.y + arrow.dy * wall, arrow.angle, arrow.move.crimsonSlash ? '#ff2358' : arrow.move.kick ? '#7ce8ff' : '#d5eeae', isBow ? arrow.visualY : undefined, !isBow || bowWall);
    }

    arrow.remaining -= limit;
    if (isBow && ((!stopped && arrow.remaining <= 0) || (bowWall && arrow.hits.size))) {
      const color = arrow.move.electricArrow ? '#9af7ff' : arrow.empowered ? twinColor(arrow.lateral) : ['#6bffcf','#caff55','#ffab31'][arrow.comboStep-2];
      pushCapped(vfxSlashes,{style:'spentArrow',x:arrow.x+arrow.dx*limit,y:arrow.y+arrow.dy*limit-arrow.visualY,angle:arrow.angle,color,age:0,life:.085},VFX_LIMITS.slashes);
    }
    if (stopped || arrow.remaining <= 0) {
      if (arrow.vine && !(arrow.move.pullToDistance && arrow.hits.size)) bursts.push({ ...arrow.vine, x: arrow.x + endDistance * arrow.dx, y: arrow.y + endDistance * arrow.dy, t: time });
      arrows.splice(i, 1);
    } else {
      arrow.x += arrow.dx * limit;
      arrow.y += arrow.dy * limit;
      arrow.trail.push({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 7) arrow.trail.shift();
      arrow.trailFxAt -= dt;
      if (arrow.trailFxAt <= 0 && arrow.move.projectileKind) {
        if (arrow.move.projectileKind === 'poison_flask') {
          spawnParticle({
            x: arrow.x + (Math.random() - 0.5) * 8,
            y: arrow.y - (arrow.visualY ?? 28),
            vx: -arrow.dx * 25,
            vy: -25 - Math.random() * 20,
            size: 5,
            endSize: 1,
            color: Math.random() < 0.5 ? '#a8ff4f' : '#cc75ff',
            alpha: 0.72,
            life: 0.28,
            glow: true,
          });
          arrow.trailFxAt = 0.04;
        } else if (arrow.move.projectileKind === 'leaf') {
          spawnParticle({
            x: arrow.x,
            y: arrow.y - (arrow.visualY ?? 28),
            vx: -arrow.dx * 20 + (Math.random() - 0.5) * 28,
            vy: 15 + (Math.random() - 0.5) * 24,
            size: 2.6,
            color: arrow.comboStep === 3 ? '#d8ff70' : '#7ef058',
            alpha: 0.75,
            life: 0.22,
            shape: 'diamond',
          });
          arrow.trailFxAt = 0.05;
        }
      }
      i++;
    }
  }
}

function drawArrows() {
  g.save();
  g.lineCap = 'round';
  for (const target of units) {
    if (!target.bearPull) continue;
    const {src}=target.bearPull;
    const start=bowMuzzle(src,aim(src,target));
    drawBearHook({sx:start.x,sy:start.y,visualY:start.visualY,x:target.x,y:target.y-26+start.visualY},1);
  }
  for (const v of bursts) if (v.trail && time - v.t < .26) drawThornTrail(v, 1 - (time - v.t) / .26);
  for (const arrow of arrows) {
    if (arrow.empowered) { drawTwinArrow(arrow); continue; }
    if (arrow.bowBasic) { drawBowBasic(arrow); continue; }
    if (arrow.move.crimsonSlash) { drawCrimsonWave(arrow); continue; }
    if (arrow.vine) {
      arrow.vine.x = arrow.x;
      arrow.vine.y = arrow.y;
      drawThornTrail(arrow.vine);
      if (arrow.move.pullToDistance) continue;
    }
    const vy = arrow.visualY ?? 28;
    const px = -arrow.dy;
    const py = arrow.dx;
    if (!arrow.move.electricArrow && (arrow.move.projectileKind || arrow.move.pullToDistance || arrow.move.status)) {
      const m = arrow.move;
      const key = m.projectileKind === 'leaf' ? 'leaf' : m.projectileKind === 'poison_flask' ? 'flask' : m.status.type === 'root' ? 'skill1' : 'skill2';
      if (m.projectileKind === 'leaf' && arrow.trail && arrow.trail.length > 1) {
        const isHit2 = arrow.comboStep === 3;
        g.save();
        g.strokeStyle = isHit2 ? '#2c6b1c' : '#1b4f26';
        for (let t = 1; t < arrow.trail.length; t++) {
          const a0 = arrow.trail[t - 1];
          const a1 = arrow.trail[t];
          const u = t / arrow.trail.length;
          const wave = Math.sin(t * 1.4 + time * 18) * (isHit2 ? 4 : 2);
          g.globalAlpha = u * 0.55;
          g.lineWidth = (isHit2 ? 7 : 5) * u;
          g.beginPath();
          g.moveTo(a0.x + px * wave, a0.y - vy + py * wave);
          g.lineTo(a1.x + px * wave, a1.y - vy + py * wave);
          g.stroke();
          g.strokeStyle = isHit2 ? '#e1ff57' : '#7df268';
          g.globalAlpha = u * 0.88;
          g.lineWidth = (isHit2 ? 4 : 2.6) * u;
          g.stroke();
          g.strokeStyle = isHit2 ? '#2c6b1c' : '#1b4f26';
        }
        g.restore();
      } else if (m.projectileKind === 'poison_flask') {
        g.save();
        g.fillStyle = 'rgba(130,38,186,0.34)';
        g.beginPath();
        g.arc(arrow.x, arrow.y - vy, 20, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#c45cff';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(arrow.x, arrow.y - vy, 17, time * 8, time * 8 + Math.PI * 1.4);
        g.stroke();
        g.restore();
      } else if (!m.projectileKind) {
        const ringOuter = key === 'skill2' ? '#2e0a42' : '#152e10';
        const ringCore = key === 'skill2' ? '#e078ff' : '#e8ff7a';
        const ringFill = key === 'skill2' ? 'rgba(92,20,136,0.42)' : 'rgba(22,52,18,0.42)';
        g.save();
        g.fillStyle = ringFill;
        g.beginPath();
        g.arc(arrow.x, arrow.y - vy, 24, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = ringOuter;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(arrow.x, arrow.y - vy, 23, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = ringCore;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(arrow.x, arrow.y - vy, 23, time * 7, time * 7 + Math.PI * 1.45);
        g.stroke();
        g.restore();
      }
      g.save();
      g.translate(arrow.x, arrow.y - vy);
      if (key === 'leaf') g.rotate(arrow.angle + Math.PI / 4);
      const size = m.projectileKind ? 30 : 42;
      g.drawImage(druidArt['icon-' + key], -size / 2, -size / 2, size, size);
      g.restore();
      continue;
    }

    if (arrow.move.electricArrow) { drawElectricArrow(arrow); continue; }
    const isKnock = Boolean(arrow.move.kick);
    const isEmp = Boolean(arrow.empowered || arrow.move.pierce);
    const isHeavy = !isKnock && !isEmp && arrow.comboStep === 4;
    const isHelix = !isKnock && !isEmp && arrow.comboStep === 3;
    const glowColor = isKnock ? '#4ad4ff' : isEmp ? '#95ff3d' : isHeavy ? '#ffb72b' : isHelix ? '#75d63c' : '#3eb55e';
    const rimColor = isKnock ? '#0a526b' : isEmp ? '#1f5e24' : isHeavy ? '#8c3d08' : isHelix ? '#20521c' : '#15472a';
    const shaftColor = isKnock ? '#e8fbff' : isEmp ? '#f7ffe0' : isHeavy ? '#fff8d4' : '#f3eed1';
    const hx = arrow.x;
    const hy = arrow.y - vy;
    const tx = arrow.x - arrow.dx * (isHeavy ? 30 : isEmp ? 28 : 24);
    const ty = arrow.y - arrow.dy * (isHeavy ? 30 : isEmp ? 28 : 24) - vy;

    if (arrow.trail && arrow.trail.length > 1) {
      g.save();
      for (let t = 1; t < arrow.trail.length; t++) {
        const a0 = arrow.trail[t - 1];
        const a1 = arrow.trail[t];
        const u = t / arrow.trail.length;
        if (isHelix) {
          const w0 = Math.sin((t - 1) * 1.9 + time * 22) * 5.5;
          const w1 = Math.sin(t * 1.9 + time * 22) * 5.5;
          g.beginPath();
          g.moveTo(a0.x + px * w0, a0.y - vy + py * w0);
          g.lineTo(a1.x + px * w1, a1.y - vy + py * w1);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * 0.68;
          g.lineWidth = 6 * u;
          g.stroke();
          g.strokeStyle = '#e7ff6e';
          g.globalAlpha = u * 0.92;
          g.lineWidth = 3 * u;
          g.stroke();
        } else if (isHeavy) {
          g.beginPath();
          g.moveTo(a0.x, a0.y - vy);
          g.lineTo(a1.x, a1.y - vy);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * 0.56;
          g.lineWidth = 11 * u;
          g.stroke();
          g.strokeStyle = '#ff961f';
          g.globalAlpha = u * 0.85;
          g.lineWidth = 7 * u;
          g.stroke();
          g.strokeStyle = '#fff5b8';
          g.globalAlpha = u * 0.95;
          g.lineWidth = 3.2 * u;
          g.stroke();
        } else {
          g.beginPath();
          g.moveTo(a0.x, a0.y - vy);
          g.lineTo(a1.x, a1.y - vy);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * (isKnock ? 0.72 : isEmp ? 0.68 : 0.52);
          g.lineWidth = (isKnock ? 9 : isEmp ? 8 : 5) * u;
          g.stroke();
          g.strokeStyle = glowColor;
          g.globalAlpha = u * (isKnock ? 0.94 : isEmp ? 0.92 : 0.78);
          g.lineWidth = (isKnock ? 5 : isEmp ? 4.4 : 2.6) * u;
          g.stroke();
        }
      }
      g.restore();
    }

    if (isKnock) {
      g.save();
      for (let c = 0; c < 3; c++) {
        const back = (6 + c * 9);
        const spread = (9.5 - c * 1.4);
        g.globalAlpha = 0.92 - c * 0.22;
        g.beginPath();
        g.moveTo(hx - arrow.dx * (back + 6) + px * spread, hy - arrow.dy * (back + 6) + py * spread);
        g.quadraticCurveTo(hx - arrow.dx * (back - 2), hy - arrow.dy * (back - 2), hx - arrow.dx * (back + 6) - px * spread, hy - arrow.dy * (back + 6) - py * spread);
        g.strokeStyle = rimColor;
        g.lineWidth = 4.5;
        g.stroke();
        g.strokeStyle = c === 0 ? '#e8fbff' : '#5de2ff';
        g.lineWidth = 2.4;
        g.stroke();
      }
      g.restore();
    }

    g.strokeStyle = '#293822';
    g.lineWidth = isHeavy ? 6 : isKnock || isEmp ? 5 : 4;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();
    g.strokeStyle = shaftColor;
    g.lineWidth = isHeavy ? 3.2 : isKnock || isEmp ? 2.6 : 2;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();

    const headLen = isHeavy ? 8 : isEmp ? 6 : 4;
    const headBack = isHeavy ? 10 : 7;
    const headW = isHeavy ? 6.5 : 4.5;
    g.fillStyle = glowColor;
    g.beginPath();
    g.moveTo(hx + arrow.dx * headLen, hy + arrow.dy * headLen);
    g.lineTo(hx - arrow.dx * headBack + px * headW, hy - arrow.dy * headBack + py * headW);
    g.lineTo(hx - arrow.dx * 4, hy - arrow.dy * 4);
    g.lineTo(hx - arrow.dx * headBack - px * headW, hy - arrow.dy * headBack - py * headW);
    g.closePath();
    g.fill();

    if (isEmp) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(hx + arrow.dx * 3, hy + arrow.dy * 3, 3.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    g.strokeStyle = isKnock ? '#b5f6ff' : isHeavy ? '#ffe794' : isEmp ? '#efff9e' : '#dfe7b2';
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

function drawBowBasic(a){
  const tier=a.comboStep-2,heavy=tier===2
  const color=['#49ffcf','#b7ff38','#ffa126'][tier]
  const length=Math.min(Math.hypot(a.x-a.sx,a.y-a.sy),72+tier*23)
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  g.scale(1,.62)
  const path=(d,fill,edge)=>{
    const p=new Path2D(d)
    if(edge){g.strokeStyle=edge;g.lineWidth=2.5;g.lineJoin='round';g.stroke(p)}
    g.fillStyle=fill;g.fill(p)
  }
  if(length>1){
    const glow=g.createLinearGradient(-length,0,-8,0)
    glow.addColorStop(0,color+'00');glow.addColorStop(1,color)
    const w=heavy?10:5
    path('M0 0 L-15 '+w+' L-'+length+' 0 L-15 '+(-w)+'Z',glow)
    for(const side of [-1,1]){
      g.beginPath()
      for(let i=0;i<=24;i++){
        const f=i/24
        const y=tier===1?Math.sin(f*10-time*32)*7:heavy?11*Math.sin(Math.PI*f):1
        g.lineTo(-f*length,side*y*Math.min(1,f*5))
      }
      g.strokeStyle=glow;g.lineWidth=heavy?3:2;g.stroke()
    }
  }
  if(heavy)g.scale(1.18,1.18)
  g.translate(-2.25,0)
  path('M-7 -1.4H-31V1.4H-7Z','#fff9df','#24312c')
  path('M-22 0L-29 -5H-37L-33 0L-37 5H-29Z',color,'#1b322b')
  path('M1 0L-16 -7L-12 0L-16 7Z',color,heavy?'#873809':'#133e33')
  path('M1 0L-15 -6L-10 0Z','#ffffeb')
  if(heavy)path('M-14 0L-21 -8L-18 0L-21 8Z','#ffe989')
  g.restore()
}

function drawElectricArrow(a){
  const length=Math.min(145,Math.hypot(a.x-a.sx,a.y-a.sy))
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  const side=a.move.hitboxHalfWidth;
  g.beginPath();g.rect(-Math.max(length+5,54),-side,Math.max(length+5,54)+1,2*side);g.clip();
  if(length>1){
    const beam=g.createLinearGradient(-length,0,0,0)
    beam.addColorStop(0,'#154aff00')
    beam.addColorStop(.74,'#008fffaa')
    beam.addColorStop(1,'#92ffff')
    g.fillStyle=beam
    g.beginPath()
    g.moveTo(-length,0)
    g.lineTo(-13,-11)
    g.lineTo(0,0)
    g.lineTo(-13,11)
    g.fill()
    for(const side of [-1,1]){
      g.save()
      g.rotate(side*.085)
      electricArc(-length*(side===1?1:.8),9,side*5+Math.floor(time*32),1.2)
      g.restore()
    }
  }
  g.lineJoin='round'
  g.translate(-4.5,0)
  const tip=new Path2D('M3 0L-24 -9 -17 -2 -37 -2 -49 -7 -42 0 -49 7 -37 2 -17 2 -24 9Z')
  g.strokeStyle='#072451'
  g.lineWidth=3
  g.stroke(tip)
  g.fillStyle='#2de6ff'
  g.fill(tip)
  g.fillStyle='#fff'
  g.fill(new Path2D('M2 0L-21 -7 -13 -1 -41 0 -13 1Z'))
  g.restore()
}

function twinColor(offset){
  return offset<0?'#57ffc2':offset>0?'#ffe766':'#d1ff89'
}

function drawTwinArrow(a){
  const len=Math.min(134,Math.hypot(a.x-a.sx,a.y-a.sy))
  const color=twinColor(a.lateral)
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  if(len>2){
    const trail=g.createLinearGradient(-len,0,0,0)
    trail.addColorStop(0,color+'00')
    trail.addColorStop(.7,color+'bb')
    trail.addColorStop(1,'#ffffff')
    g.fillStyle=trail
    g.beginPath()
    g.moveTo(-len,0)
    g.lineTo(-13,-3)
    g.lineTo(0,0)
    g.lineTo(-13,3)
    g.fill()
    if(a.lateral){
      const side=Math.sign(a.lateral)
      g.beginPath()
      g.moveTo(-9,side*3)
      g.quadraticCurveTo(-len*.45,side*13,-len,side*4)
      g.strokeStyle=trail
      g.lineWidth=1.7
      g.stroke()
    }
  }
  g.translate(-3,0)
  const arrow=new Path2D('M2 0L-16 -5 -12 -1 -28 -1 -36 -4 -43 -4 -38 0 -43 4 -36 4 -28 1 -12 1 -16 5Z')
  g.strokeStyle='#122a29'
  g.lineWidth=2
  g.lineJoin='round'
  g.stroke(arrow)
  g.fillStyle=color
  g.fill(arrow)
  g.fillStyle='#ffffed'
  g.fill(new Path2D('M1 0L-15 -4 -10 -.7 -33 0Z'))
  g.restore()
}
