'use strict';

// Pure simulation shared by Node, local training and client prediction.
const Combat = (() => {
  const HZ = 60, DT = 1 / HZ;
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

  function unit(x) {
    return {
      queue: 0, x, y: 400, hp: 100, a: x < 600 ? 0 : Math.PI, act: IDLE, t: 0, dur: 0,
      cd: 0, combo: 0, until: 0, lastSwing: -10, v: 0, inv: 0, hit: false, dir: 0,
    };
  }

  function action(q, id, duration, angle) {
    q.act = id;
    q.t = 0;
    q.dur = duration;
    q.a = angle;
    q.hit = false;
  }

  function attack(q, angle, time) {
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

  function createMatch() {
    return {
      tick: 0, round: 1, wins: [0, 0], restartAt: 0,
      players: [unit(434), unit(766)], events: [],
    };
  }

  function startRound(match) {
    match.players[0] = unit(434);
    match.players[1] = unit(766);
    match.round++;
    match.restartAt = 0;
    match.events.length = 0;
  }

  // Both controllers request actions. Only the simulation can admit them.
  function commands(q, input, time, match) {
    if (!input?.actions?.length) return;
    for (const action of input.actions) {
      if (action === 'attack') {
        if (q.act === IDLE) attack(q, input.aim, time);
        else if (q.act <= UPPER) q.queue = Math.min(2, q.queue + 1);
      } else if (action === 'dodge' && !q.cd && q.act === IDLE) {
        dash(q, input.move ?? input.aim);
        q.queue = 0;
        if (match) match.events.push({ type: 'dodge', tick: match.tick, x: q.x, y: q.y, angle: q.a });
      }
    }
  }

  function step(q, other, controller, tick, match) {
    const time = tick / HZ;
    const bot = controller?.decide !== undefined;
    if (!bot) commands(q, controller, time, match);
    q.t += DT;
    q.cd = Math.max(0, q.cd - DT);
    q.inv = Math.max(0, q.inv - DT);
    if (q.act !== IDLE && q.t >= q.dur) {
      if (!q.hp) return;
      action(q, IDLE, 0, q.a);
      if (q.queue && controller && !bot) {
        q.queue--;
        attack(q, controller.aim, time);
      }
    }
    if (q.act === IDLE) {
      const input = bot ? (other.hp && controller.decide(q, other, time)) : controller;
      if (input) {
        if (bot) commands(q, input, time, match);
        if (q.act === IDLE) {
          q.a = bot ? input.aim : input.move ?? input.aim;
          if (input.move !== null) shift(q, input.move, (bot ? 180 : 205) * DT);
        }
      }
    } else if (q.act === DODGE) {
      shift(q, q.a, 530 * DT);
    } else if (q.act >= HIT) {
      shift(q, q.dir, q.v * DT);
      q.v *= Math.exp(-5 * DT);
    } else {
      const move = att[q.act - SWING];
      if (q.t < move.impact) {
        if (distanceSquared(q, other) > 60 * 60) shift(q, q.a, 90 * DT);
      } else if (!q.hit) {
        q.hit = true;
        return move;
      }
    }
    bound(q);
  }

  function contact(q, other, move) {
    if (!move || !other.hp || other.inv || distanceSquared(q, other) >= move.reach * move.reach) return;
    const angle = aim(q, other);
    if (Math.cos(angle - q.a) >= move.minCos) return { move, angle };
  }

  function strike(match, target, hit, controller) {
    const { move, angle } = hit;
    const q = match.players[target];
    q.hp = Math.max(0, q.hp - move.damage);
    const up = move === att[UPPER - SWING] || !q.hp;
    action(q, up ? KNOCKDOWN : HIT, up ? 0.76 : 0.21, angle + Math.PI);
    q.v = move.kick * (up ? 3 : 1);
    q.dir = angle;
    q.inv = up ? 0.68 : 0.14;
    q.queue = 0;
    controller?.onHit?.(q, match.tick / HZ);
    match.events.push({
      type: 'hit', tick: match.tick, x: q.x, y: q.y, angle, damage: move.damage,
    });
    if (!q.hp) match.restartAt = match.tick + Math.round(1.2 * HZ);
  }

  function separate(a, b, localOnly = false) {
    const squared = distanceSquared(a, b);
    if (squared >= 47 * 47) return;
    const angle = aim(a, b), push = (47 - Math.sqrt(squared)) / 2;
    shift(a, angle, -push);
    bound(a);
    if (!localOnly) {
      shift(b, angle, push);
      bound(b);
    }
  }

  function advance(match, first, second) {
    match.tick++;
    if (match.restartAt && match.tick >= match.restartAt) startRound(match);
    const [a, b] = match.players;
    const moveA = step(a, b, first, match.tick, match);
    const moveB = step(b, a, second, match.tick, match);
    // Resolve contacts together so a simultaneous strike never favors player one.
    const hitA = contact(a, b, moveA);
    const hitB = contact(b, a, moveB);
    if (hitA) strike(match, 1, hitA, second);
    if (hitB) strike(match, 0, hitB, first);
    if ((hitA || hitB) && (!a.hp || !b.hp) && a.hp !== b.hp) match.wins[a.hp ? 0 : 1]++;
    separate(a, b);
    const events = match.events;
    while (events.length && match.tick - events[0].tick >= HZ / 2) events.shift();
  }

  // Local prediction cannot award damage, points or events, or move the opponent.
  function predict(q, other, input, tick) {
    step(q, other, input, tick, null);
    separate(q, other, true);
  }

  return {
    HZ, DT, IDLE, SWING, UPPER, DODGE, HIT, KNOCKDOWN, DODGE_COOLDOWN,
    aim, att, distanceSquared, bound, shift, createMatch, startRound, advance, predict,
  };
})();
if (typeof module !== 'undefined') module.exports = Combat;
