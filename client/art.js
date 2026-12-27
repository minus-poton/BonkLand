'use strict';

const Art = (() => {
  const names = ['idle', 'swing', 'backhand', 'upper', 'dodge', 'hit', 'knockdown'];

  async function image(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }

  function intervals(edges, count, size, limit) {
    const steps = edges ?? Array.from({ length: count + 1 }, (_, i) => i * size);
    if (!Array.isArray(steps) || steps.length < count + 1 ||
        steps.some((v, i) => !Number.isInteger(v) || v < 0 || v > limit || (i && v <= steps[i - 1]))) {
      throw new Error('Vùng cắt vượt kích thước sprite');
    }
    return steps;
  }

  async function sprite(config, name, overrides = config.sprites[name]) {
    const spec = { ...config.defaults, ...overrides };
    const img = await image(spec.src);
    const { cellWidth, cellHeight, frames, rows, drawWidth, drawHeight, anchorX, anchorY, barHeight } = spec;
    if (![cellWidth, cellHeight, frames, drawWidth, drawHeight].every(v => Number.isInteger(v) && v > 0)
        || ![anchorX, anchorY, barHeight].every(Number.isFinite)
        || !Array.isArray(rows) || !rows.length
        || frames > img.naturalWidth
        || rows.some(row => !Number.isInteger(row) || row < 0 || row >= img.naturalHeight)
        || (name === 'idle' && !(Number.isFinite(spec.fps) && spec.fps > 0))
        || (spec.impactFrame !== undefined && !(Number.isInteger(spec.impactFrame)
          && spec.impactFrame >= 0 && spec.impactFrame < frames))) {
      throw new Error('Cấu hình sprite không hợp lệ · ' + name);
    }
    // Optional per-file cuts for irregular sheets. A new filename uses a plain grid.
    const cuts = config.cuts?.[spec.src];
    const height = Math.max(...rows) + 1;
    const xs = intervals(cuts?.xEdges, frames, cellWidth, img.naturalWidth);
    const ys = intervals(cuts?.yEdges, height, cellHeight, img.naturalHeight);
    const columns = Array.from({ length: height }, (_, row) =>
      intervals(cuts?.xByRow?.[row] ?? xs, frames, cellWidth, img.naturalWidth));
    const lines = Array.from({ length: frames }, (_, frame) =>
      intervals(cuts?.yByFrame?.[frame] ?? ys, height, cellHeight, img.naturalHeight));
    return { ...spec, img, columns, lines };
  }

  async function effect(config, name, defaults) {
    const spec = { ...defaults, ...config.effects?.[name] };
    if (!(spec.duration > 0 && spec.duration <= 0.5 && Number.isFinite(spec.duration)) ||
        !Number.isFinite(spec.offsetY)) throw new Error('Cấu hình hiệu ứng không hợp lệ · ' + name);
    if (!spec.src) return spec;
    return sprite(config, name, { rows: [0], ...spec });
  }

  async function load(preview) {
    const config = location.protocol === 'file:'
      ? JSON.parse(document.getElementById('offline-art').textContent)
      : await (await fetch('art.json')).json();
    const arena = image(config.arena);
    const idle = sprite(config, 'idle');
    // Give the first two images priority while overlapping the remaining downloads.
    const sheets = arena.then(() => Promise.all([
      effect(config, 'hit', { duration: 0.16, offsetY: -39 }),
      effect(config, 'dodge', { duration: 0.25, offsetY: 0 }),
      ...names.slice(1).map(name => sprite(config, name)),
    ]));
    const initial = Promise.all([arena, idle]).then(([background, first]) => {
      const art = { background, sprites: [null, first] };
      preview(art);
      return art;
    });
    const [art, [hit, dodge, ...rest]] = await Promise.all([initial, sheets]);
    art.effects = { hit, dodge, damage: config.effects?.damage };
    art.sprites.push(...rest);
    return art;
  }

  function frame(spec, actor, tick) {
    const { frames } = spec;
    if (actor.act === Combat.IDLE) return Math.floor(tick * spec.fps / Combat.HZ) % frames;
    const move = Combat.att[actor.act - Combat.SWING];
    if (move) {
      const impact = spec.impactFrame ?? Math.floor(frames / 2);
      if (actor.t < move.impact) return Math.floor(impact * actor.t / move.impact);
      const progress = (actor.t - move.impact) / (move.duration - move.impact);
      return Math.min(frames - 1, impact + Math.floor((frames - impact) * progress));
    }
    return Math.min(frames - 1, Math.floor(frames * actor.t / actor.dur));
  }
  return { load, frame };
})();
