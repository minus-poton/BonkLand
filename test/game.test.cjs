const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { chromium } = require('playwright');
const { createServer } = require('../server.cjs');

let browser, server, url;
before(async () => {
  const system = existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || system });
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  await browser?.close();
  server?.close();
});

async function openGame(t, { realtime = false, missing = false, custom = false, mobile = false } = {}) {
  const page = await browser.newPage(mobile ? {
    viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
  } : { viewport: { width: 1250, height: 920 } });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  if (missing) await page.route('**/assets/hit.webp', route => route.abort());
  if (custom) {
    await page.route('**/art.json', async route => {
      const config = await (await route.fetch()).json();
      delete config.cuts;
      Object.assign(config.sprites.idle, {
        frames: 4, rows: [0, 2, 1, 3], cellWidth: 200, cellHeight: 200,
        drawWidth: 175, drawHeight: 150, anchorX: 60, anchorY: 115,
      });
      Object.assign(config.effects.hit, {
        src: 'assets/hit.webp', drawWidth: 230, drawHeight: 145, anchorX: 115, anchorY: 76,
      });
      Object.assign(config.effects.dodge, {
        src: 'assets/dodge.webp', drawWidth: 185, drawHeight: 190, anchorX: 70, anchorY: 125,
      });
      await route.fulfill({ json: config });
    });
  }
  if (!realtime) await page.addInitScript(() => {
    let now = 0, id = 0;
    const pending = new Map();
    window.requestAnimationFrame = fn => {
      pending.set(++id, fn);
      return id;
    };
    window.cancelAnimationFrame = key => pending.delete(key);
    window.tick = (ms = 1000 / 60) => {
      now += ms;
      const callbacks = [...pending.values()];
      pending.clear();
      for (const fn of callbacks) fn(now);
      return callbacks.length;
    };
  });
  await page.goto(url);
  await page.waitForFunction(() => ready || score.textContent.includes('Lỗi'), null, { polling: 20 });
  if (!missing) assert.equal(await page.evaluate(() => ready), true);
  return page;
}

test('idle frames, pause, focus loss and restart avoid extra repaints and duplicate loops', async t => {
  const page = await openGame(t);
  const stats = await page.evaluate(() => {
    ai.click();
    tick();
    let draws = 0, restored = 0;
    const g = canvas.getContext('2d'), drawImage = g.drawImage.bind(g);
    g.drawImage = (image, ...args) => {
      draws++;
      if (image instanceof HTMLCanvasElement) restored += args.length === 2 ? canvas.width * canvas.height : args[6] * args[7];
      drawImage(image, ...args);
    };
    tick();
    const idleDraws = draws;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
    tick();
    return { idleDraws, restored, x: match.players[0].x };
  });
  assert.equal(stats.idleDraws, 0);
  assert.ok(stats.restored > 0 && stats.restored < 0.03 * 1200 * 800);
  assert.ok(stats.x > 434);
  await page.keyboard.press('p');
  const pausedAt = await page.evaluate(() => match.tick);
  assert.equal(await page.evaluate(() => tick(5000)), 0);
  await page.mouse.click(610, 480);
  assert.equal(await page.evaluate(() => tick()), 1);
  assert.equal(await page.evaluate(() => match.tick), pausedAt);
  assert.equal(await page.evaluate(() => {
    dispatchEvent(new Event('blur'));
    return tick();
  }), 0);
  await page.keyboard.press('r');
  assert.deepEqual(await page.evaluate(() => [tick(), tick(), match.players[0].x]), [1, 1, 434]);
});

test('three queued swings, knockdown, dodge cooldown and a scored win', async t => {
  const page = await openGame(t);
  await page.evaluate(() => {
    ai.click();
    match.players[1].x = match.players[0].x + 55;
    tick();
  });
  for (let i = 0; i < 3; i++) await page.mouse.click(650, 463);
  const combat = await page.evaluate(() => {
    for (let i = 0; i < 65; i++) tick();
    const [p, b] = match.players;
    return [b.hp, b.act, p.queue, match.events.length];
  });
  assert.deepEqual(combat, [30, 7, 0, 1]);
  await page.evaluate(() => {
    for (let i = 0; i < 60; i++) tick();
  });
  await page.keyboard.press('Space');
  const [act, cd, inv, fx] = await page.evaluate(() => {
    tick();
    const [p] = match.players;
    return [p.act, p.cd, p.inv, match.events[0].type];
  });
  assert.deepEqual([act, cd, inv, fx], [5, 1.3 - 1/60, 0.23 - 1/60, 'dodge']);
  await page.evaluate(() => {
    for (let i = 0; i < 20; i++) tick();
  });
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(() => { tick(); return match.players[0].act; }), 1);
  await page.evaluate(() => {
    const [p, b] = match.players;
    b.x = p.x + 55;
    b.hp = 18;
  });
  await page.mouse.click(850, 463);
  assert.deepEqual(await page.evaluate(() => {
    for (let i = 0; i < 100; i++) tick();
    return [...match.wins, ...match.players.map(p => p.hp), match.events.length];
  }), [1, 0, 100, 100, 0]);
});

for (const custom of [false, true]) {
  test('partial redraw matches full pixels at edges, overlaps and expired VFX · ' + (custom ? 'custom art' : 'original'), async t => {
    const page = await openGame(t, { custom });
    const mismatch = await page.evaluate(() => {
      ai.click();
      tick();
      const g = canvas.getContext('2d');
      const pixels = () => new Uint32Array(g.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
      const [p, b] = match.players;
      for (const [x, y] of [[36, 86], [1164, 764], [525.7, 405.3]]) {
        p.x = x;
        p.y = y;
        b.x = x + (x > 600 ? -46 : 46);
        b.y = y;
        p.act = Combat.KNOCKDOWN;
        p.dur = 0.76;
        match.events.push({ type: 'hit', x, y, tick: match.tick, damage: 30, angle: 1 });
        match.events.push({ type: 'dodge', x: b.x, y, tick: match.tick, angle: 0.45 });
        for (let i = 0; i < 12; i++) {
          p.t = i * 0.065;
          match.tick += 4;
          if (i === 7) match.events.length = 0;
          b.y += i % 2 ? 1 : -1;
          renderer.render(match, 0);
          const actual = pixels();
          renderer.render(match, 0, false, true);
          const expected = pixels();
          for (let k = 0; k < actual.length; k++) {
            if (actual[k] !== expected[k]) return { x, y, i, pixel: k };
          }
        }
      }
      return null;
    });
    assert.equal(mismatch, null);
  });
}

test('a failed sprite load leaves a visible error and no running game', async t => {
  const page = await openGame(t, { missing: true });
  assert.deepEqual(await page.evaluate(() => [ready, tick(), ai.disabled, reset.disabled]), [false, 0, true, true]);
  assert.match(await page.textContent('#score'), /Lỗi tải ảnh/);
});

test('60 Hz simulation is independent of display rate, bounds stalls and avoids rocks', async t => {
  const page = await openGame(t);
  const result = await page.evaluate(() => {
    ai.click();
    tick();
    const distances = [30, 60, 90, 120, 144].map(fps => {
      reset.click();
      keys.add('KeyD');
      for (let i = 0; i < fps; i++) tick(1000 / fps);
      return match.players[0].x;
    });
    tick(2000);
    const [p, b] = match.players;
    b.x = 410;
    b.y = 454;
    const dir = Bot.openDirection(b, Math.PI, 45);
    Combat.shift(b, dir, 45);
    return { distances, afterStall: p.x, dir, distance: Math.hypot(b.x - 339, b.y - 454) };
  });
  for (const x of result.distances) assert.ok(Math.abs(x - 639) < 1e-7);
  assert.ok(Math.abs(result.afterStall - 659.5) < 1e-7);
  assert.ok(result.dir !== null && result.dir !== Math.PI);
  assert.ok(result.distance >= 44 + 19);
});

async function center(page, selector, id) {
  const rect = await page.locator(selector).boundingBox();
  return { id, x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) };
}

async function gestures(page) {
  const cdp = await page.context().newCDPSession(page);
  return (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
}

test('two thumbs can run and aim independently, with a fixed swing and no target tracking', async t => {
  const page = await openGame(t, { mobile: true });
  const send = await gestures(page);
  const stick = await center(page, '#stick', 1);
  const attack = await center(page, '#attack', 2);
  await page.tap('#ai');
  await page.evaluate(() => {
    tick();
    match.players[1].x = match.players[0].x + 70;
  });
  await send('touchStart', stick);
  const right = { ...stick, x: stick.x + 40 };
  await send('touchMove', right);
  await send('touchStart', right, attack);
  await send('touchMove', right, { ...attack, y: attack.y - 85 });
  // Chromium can deliver pointermove on the next display frame.
  await page.waitForFunction(() => !byId('aimGuide').hidden, null, { polling: 15 });
  const [x, act] = await page.evaluate(() => {
    tick();
    return [match.players[0].x, match.players[0].act];
  });
  assert.ok(x > 434);
  assert.equal(act, 1);
  assert.equal(await page.isVisible('#aimGuide svg'), true);
  await send('touchEnd', { ...attack, y: attack.y - 85 });
  await page.waitForFunction(() => byId('aimGuide').hidden, null, { polling: 15 });
  await send('touchMove', { ...stick, x: stick.x - 45 });
  await page.waitForFunction(() => Math.cos(touch.move) < -0.99, null, { polling: 15 });
  assert.deepEqual(await page.evaluate(() => {
    for (let i = 0; i < 12; i++) tick();
    const [p, target] = match.players;
    return [p.act, p.a, target.hp];
  }), [2, -Math.PI / 2, 100]);
  await send('touchEnd');
  assert.equal(await page.evaluate(() => touch.move), null);
  await page.evaluate(() => { for (let i = 0; i < 20; i++) tick(); });
  await page.tap('#attack');
  assert.deepEqual(await page.evaluate(() => {
    tick();
    return [match.players[0].act, match.players[0].a];
  }), [3, -Math.PI / 2]);
});

test('touch cancellation, pause, portrait controls, tap combo and dodge cooldown', async t => {
  const page = await openGame(t, { mobile: true });
  const send = await gestures(page);
  await page.tap('#ai');
  await page.tap('canvas');
  await send('touchStart', await center(page, '#attack', 1));
  await send('touchCancel');
  assert.equal(await page.evaluate(() => actions.length), 0);
  await page.tap('#pause');
  assert.equal(await page.evaluate(() => paused), true);
  await page.tap('canvas');
  assert.equal(await page.evaluate(() => paused), false);
  await page.setViewportSize({ width: 360, height: 740 });
  assert.equal(await page.evaluate(() => document.body.scrollHeight <= innerHeight), true);
  await page.evaluate(() => {
    tick();
    match.players[1].x = match.players[0].x + 55;
  });
  for (let i = 0; i < 3; i++) await page.tap('#attack');
  assert.equal(await page.evaluate(() => {
    for (let i = 0; i < 85; i++) tick();
    return match.players[1].hp;
  }), 30);
  await page.tap('#dodge');
  assert.equal(await page.evaluate(() => { tick(); return match.players[0].act; }), 5);
  await page.evaluate(() => { for (let i = 0; i < 18; i++) tick(); });
  await page.tap('#dodge');
  assert.equal(await page.evaluate(() => { tick(); return match.players[0].act; }), 1);
});

test('touch layout keeps the arena clear and releases the stick on rotation', async t => {
  const page = await openGame(t, { mobile: true });
  await page.setViewportSize({ width: 568, height: 320 });
  const send = await gestures(page);
  const stick = await center(page, '#stick', 1);
  await send('touchStart', { ...stick, x: stick.x + 30 });
  assert.ok(await page.evaluate(() => touch.move !== null));
  for (const [width, height] of [[320, 568], [844, 390], [768, 1024], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => touch.move === null, null, { polling: 20 });
    assert.ok(await page.evaluate(() => {
      const arena = canvas.getBoundingClientRect();
      return [...document.querySelectorAll('#controls button')].every(button => {
        const b = button.getBoundingClientRect();
        return b.bottom <= innerHeight && b.right <= innerWidth && b.left >= 0 &&
          (b.top >= arena.bottom || b.right <= arena.left || b.left >= arena.right);
      });
    }), width + ' × ' + height);
  }
  await send('touchEnd');
});

test('desktop and touch browsers duel in a private room, synchronize hits, exit and match again', async t => {
  const [host, guest] = await Promise.all([openGame(t, { realtime: true }), openGame(t, { realtime: true, mobile: true })]);
  await host.click('#online');
  await host.click('#create');
  await host.waitForSelector('#roomCode');
  const code = await host.innerText('#roomCode');
  assert.match(code, /^[0-9]{6}$/);
  await guest.tap('#online');
  await guest.fill('#code', '000000');
  await guest.tap('#join button');
  await guest.waitForSelector('#choices');
  assert.match(await guest.innerText('#status'), /không tồn tại/);
  await guest.fill('#code', code);
  await guest.tap('#join button');
  for (const page of [host, guest]) await page.waitForFunction(() => playingOnline);
  assert.equal(await host.evaluate(() => side), 0);
  assert.equal(await guest.evaluate(() => side), 1);
  await host.keyboard.down('d');
  await guest.waitForFunction(() => match.players[0].x > 680);
  await host.keyboard.up('d');
  await host.mouse.click(940, 463, { clickCount: 3 });
  for (const page of [host, guest]) await page.waitForFunction(() => match.players[1].hp === 30);
  await guest.keyboard.press('r');
  await guest.keyboard.press('p');
  assert.deepEqual(await guest.evaluate(() => [match.players[1].hp, paused]), [30, false]);
  await host.click('#online');
  await guest.waitForSelector('#lobby[open]');
  assert.match(await guest.innerText('#status'), /rời trận/);
  await guest.tap('#quick');
  await host.click('#online');
  await host.click('#quick');
  for (const page of [host, guest]) await page.waitForFunction(() => playingOnline && match.tick > 2);
  assert.equal(await host.evaluate(() => match.players[1].hp), 100);
  assert.equal(await guest.isVisible('#pause'), false);
  await guest.tap('#dodge');
  await host.waitForFunction(() => Math.abs(match.players[1 - side].x - 600) < 75);
  await guest.waitForFunction(() => match.players[side].act === Combat.IDLE);
  const send = await gestures(guest);
  const attack = await center(guest, '#attack', 1);
  await send('touchStart', attack);
  await send('touchMove', { ...attack, y: attack.y - 55 });
  await send('touchEnd');
  await host.waitForFunction(() => match.players[1 - side].lastSwing > 0);
  assert.equal(await host.evaluate(() => match.players[1 - side].a), -Math.PI / 2);
});

test('training bot pursues, hits and scores against a stationary player', async t => {
  const page = await openGame(t);
  const result = await page.evaluate(() => {
    Math.random = () => 0.5;
    reset.click();
    tick();
    for (let i = 0; i < 1200 && !match.wins[1]; i++) tick();
    return [...match.wins, match.players[0].hp];
  });
  assert.deepEqual(result, [0, 1, 0]);
});

test('prediction replays unacknowledged inputs, interpolates and resets on new rounds', async t => {
  const page = await openGame(t);
  const result = await page.evaluate(() => {
    const match = Combat.createMatch();
    const client = createPrediction(match, 0);
    const input = { aim: 0, move: 0, actions: [] };
    for (let i = 0; i < 3; i++) client.input(input);
    const snapshot = Combat.createMatch();
    snapshot.tick = 3;
    snapshot.players[0].x = 432;
    snapshot.players[1].x = 757;
    client.reconcile(snapshot, 2, 500);
    const [a, b] = client.sample(500 + 2 * 1000 / 60).players;
    const before = [a.x, b.x];
    const next = Combat.createMatch();
    next.round++;
    next.tick = 6;
    client.reconcile(next, 3, 555);
    return [...before, ...client.sample(555).players.map(p => p.x)];
  });
  assert.ok(Math.abs(result[0] - (432 + 205 / 60)) < 1e-7);
  assert.ok(Math.abs(result[1] - 763) < 1e-7);
  assert.deepEqual(result.slice(2), [434, 766]);
});
