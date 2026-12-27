'use strict';

const Bot = (() => {
  const { aim, att, distanceSquared, bound } = Combat;
  const ATTACK = ['attack'], DODGE = ['dodge'];
  const plans = new WeakMap();
  function planFor(actor) {
    if (!plans.has(actor)) {
      plans.set(actor, { planned: null, next: 0, think: 0, move: null, side: 1 });
    }
    return plans.get(actor);
  }

  function onHit(actor, time) {
    const state = planFor(actor);
    state.planned = null;
    state.next = time + 0.21 + Math.random() * 0.12;
  }

  const input = {};
  function command(move, angle, actions = null) {
    input.move = move;
    input.aim = angle;
    input.actions = actions;
    return input;
  }

  const offsets = [0, 0.65, -0.65, 1.2, -1.2, 1.7, -1.7];
  const probe = { x: 0, y: 0 };
  function openDirection(q, angle, length) {
    const state = planFor(q);
    for (const offset of offsets) {
      const dir = angle + offset * state.side;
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

  function decide(q, o, time) {
    const state = planFor(q);
    // Commit to a direction between decisions. Only use visible combat history.
    if (state.planned && time >= state.planned.at) {
      const plan = state.planned;
      state.planned = null;
      if (time >= state.next) {
        const index = time > q.until ? 0 : q.combo;
        state.next = time + att[index].duration + (index < att.length - 1 ? Math.random() * 0.065 : 0.32 + Math.random() * 0.23);
        return command(null, plan.angle, ATTACK);
      }
    }
    if (!state.planned && time >= state.think) {
      const a = aim(q, o), d = Math.sqrt(distanceSquared(q, o)), age = time - o.lastSwing;
      const delay = 0.18 + Math.random() * 0.11;
      state.think = time + delay;
      if (Math.random() < 0.25) state.side *= -1;
      const recent = age >= 0.18 && age < 0.65;
      const reach = att[time > q.until ? 0 : q.combo].reach;
      // Anticipate a follow-up after a swing, even if the opponent stops.
      if (recent && d < 165 && !q.cd && Math.random() < 0.3) {
        const escape = openDirection(q, a + state.side * (d > 115 ? 0.72 : 1.35), 145);
        if (escape !== null) {
          state.next = time + 0.32;
          return command(escape, escape, DODGE);
        }
      }
      // Sometimes back off after connecting instead of trading every combo.
      if (q.combo && time < q.until && d > 95 && d < 135 && Math.random() < 0.35) {
        state.move = openDirection(q, a + Math.PI, 180 * delay);
        state.think = time + 0.13;
        return command(state.move, a);
      }
      const wait = Math.max(0, state.next - time, (d - reach - 13 + Math.random() * 10) / 180);
      if (wait < delay && Math.random() < (recent ? 0.92 : 0.8)) {
        state.planned = { at: time + wait, angle: a + (Math.random() - 0.5) * 0.55 };
        state.move = d > 95 ? openDirection(q, a, 180 * wait) : null;
        return command(state.move, a);
      }
      let dir = a;
      if (d < 90) dir += state.side * 2.15;
      else if (d < 150 && Math.random() < 0.32) dir += state.side * 1.1;
      state.move = openDirection(q, dir, Math.min(d, 180 * delay));
      return command(state.move, state.move ?? a);
    }
    return command(state.move, q.a);
  }

  return { decide, openDirection, onHit };
})();
