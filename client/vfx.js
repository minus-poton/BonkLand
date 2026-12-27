'use strict';

// All effects are sampled from combat events, so replaying a snapshot doesn't
// spawn particles twice. Cover the entire drawing with mark(left, top, right, bottom).
const Vfx = (() => {
  function sheet(g, spec, event, progress, mark) {
    const n = spec.rows.length;
    const index = Math.round(event.angle * n / (2 * Math.PI));
    const row = spec.rows[((index % n) + n) % n];
    const frame = Math.min(spec.frames - 1, Math.floor(progress * spec.frames));
    const xs = spec.columns[row], ys = spec.lines[frame];
    const x = Math.round(event.x - spec.anchorX);
    const y = Math.round(event.y + spec.offsetY - spec.anchorY);
    g.drawImage(spec.img, xs[frame], ys[row], xs[frame + 1] - xs[frame], ys[row + 1] - ys[row],
      x, y, spec.drawWidth, spec.drawHeight);
    mark(x, y, x + spec.drawWidth, y + spec.drawHeight);
  }

  function ground(g, events, tick, mark, spec) {
    for (const event of events) {
      const age = (tick - event.tick) / Combat.HZ;
      if (event.type !== 'dodge' || age < 0 || age >= spec.duration) continue;
      if (spec.img) {
        sheet(g, spec, event, age / spec.duration, mark);
        continue;
      }
      const y = event.y + spec.offsetY;
      const progress = age / spec.duration;
      g.save();
      g.translate(event.x, y);
      g.rotate(event.angle);
      g.globalAlpha = 0.55 * (1 - progress);
      g.fillStyle = spec.color ?? '#fff3c1';
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.ellipse(-10 - progress * 16, i * (8 + progress * 7), 7 + progress * 5.5, 4 + progress * 3, 0, 0, 2 * Math.PI);
        g.fill();
      }
      g.restore();
      mark(event.x - 50, y - 50, event.x + 50, y + 50);
    }
  }

  function foreground(g, events, tick, mark, spec) {
    for (const event of events) {
      const age = (tick - event.tick) / Combat.HZ;
      if (event.type !== 'hit' || age < 0 || age >= spec.duration) continue;
      if (spec.img) {
        sheet(g, spec, event, age / spec.duration, mark);
        continue;
      }
      const x = event.x, y = event.y + spec.offsetY;
      g.save();
      g.translate(x, y);
      g.rotate(event.angle);
      g.globalAlpha = 1 - age / spec.duration;
      const radius = 15 + 32 * age / spec.duration;
      for (let i = 0; i < 7; i++) {
        g.rotate(2 * Math.PI / 7);
        g.fillStyle = i % 2 ? spec.color ?? '#ffae39' : spec.highlight ?? '#fffada';
        g.beginPath();
        g.moveTo(radius - 10, 0);
        g.lineTo(radius, -3);
        g.lineTo(radius + 10, 0);
        g.lineTo(radius, 3);
        g.fill();
      }
      g.restore();
      mark(x - 60, y - 60, x + 60, y + 60);
    }
  }

  function labels(g, events, tick, mark, spec) {
    for (const event of events) {
      const age = (tick - event.tick) / Combat.HZ;
      if (event.type !== 'hit' || age < 0 || age >= 0.5) continue;
      const x = event.x, y = event.y - 74 - 100 * age;
      const text = '−' + event.damage;
      g.fillStyle = spec?.color ?? '#ffef9d';
      g.strokeText(text, x, y);
      g.fillText(text, x, y);
      mark(x - 60, y - 32, x + 60, y + 16);
    }
  }

  return { ground, foreground, labels };
})();
