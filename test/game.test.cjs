const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(async () => browser?.close());

async function openGame(t, missingAsset) {
  const page = await browser.newPage({ viewport: { width: 1250, height: 920 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });

  // Serve only the game files, without an external web server or network access.
  await page.route('**/*', route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (file === missingAsset || !/^(index\.html|game\.js|assets\/[a-z]+\.webp)$/.test(file)) {
      return route.fulfill({ status: 404 });
    }
    return route.fulfill({ path: path.join(__dirname, '..', file) });
  });
  await page.addInitScript(() => {
    let now = 0, id = 0;
    const pending = new Map();
    window.requestAnimationFrame = fn => {
      pending.set(++id, fn);
      return id;
    };
    window.cancelAnimationFrame = key => pending.delete(key);
    window.tick = (ms = 16) => {
      now += ms;
      const callbacks = [...pending.values()];
      pending.clear();
      for (const fn of callbacks) fn(now);
      return callbacks.length;
    };
  });
  await page.goto('http://bonkland.test/index.html');
  await page.waitForFunction(() => ready || score.textContent.includes('Lỗi'), null, { polling: 20 });
  return page;
}

test('idle frames, pause, focus loss and restart do not keep repainting or duplicate the loop', async t => {
  const page = await openGame(t);
  const stats = await page.evaluate(() => {
    ai.click();
    tick();
    let draws = 0, restored = 0;
    const drawImage = g.drawImage.bind(g);
    g.drawImage = (image, ...args) => {
      draws++;
      if (image === arena) restored += args.length === 2 ? c.width * c.height : args[6] * args[7];
      drawImage(image, ...args);
    };
    tick();
    const idleDraws = draws;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
    tick();
    return { idleDraws, restored, x: p.x };
  });
  assert.equal(stats.idleDraws, 0);
  assert.ok(stats.restored > 0 && stats.restored < 0.03 * 1200 * 800);
  assert.ok(stats.x > 434);
  await page.keyboard.press('p');
  const pausedAt = await page.evaluate(() => time);
  assert.equal(await page.evaluate(() => tick(5000)), 0);
  await page.mouse.click(610, 480);
  assert.equal(await page.evaluate(() => tick()), 1);
  assert.equal(await page.evaluate(() => time), pausedAt);
  assert.equal(await page.evaluate(() => {
    dispatchEvent(new Event('blur'));
    return tick();
  }), 0);
  await page.keyboard.press('r');
  assert.deepEqual(await page.evaluate(() => [tick(), tick(), p.x]), [1, 1, 434]);
});

test('three queued swings, knockdown, dodge cooldown and a scored win', async t => {
  const page = await openGame(t);
  await page.evaluate(() => {
    ai.click();
    b.x = p.x + 55;
    tick();
  });
  for (let i = 0; i < 3; i++) await page.mouse.click(650, 459);
  const combat = await page.evaluate(() => {
    for (let i = 0; i < 65; i++) tick();
    return [b.hp, b.act, queue, fx.length];
  });
  assert.deepEqual(combat, [30, 7, 0, 1]);
  await page.evaluate(() => {
    for (let i = 0; i < 60; i++) tick();
  });
  await page.keyboard.press('Space');
  assert.deepEqual(await page.evaluate(() => [p.act, p.cd, p.inv, fx.length]), [5, 1.3, 0.23, 0]);
  await page.evaluate(() => {
    for (let i = 0; i < 20; i++) tick();
  });
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(() => p.act), 1);
  await page.evaluate(() => {
    b.x = p.x + 55;
    b.hp = 18;
  });
  await page.mouse.click(850, 459);
  assert.deepEqual(await page.evaluate(() => {
    for (let i = 0; i < 100; i++) tick();
    return [...wins, b.hp, p.hp, fx.length];
  }), [1, 0, 100, 100, 0]);
});

test('partial repaints match complete frames at edges, during overlap and after effects expire', async t => {
  const page = await openGame(t);
  const mismatch = await page.evaluate(() => {
    ai.click();
    tick();
    const pixels = () => new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer);
    for (const [x, y] of [[36, 86], [1164, 764], [525.7, 405.3]]) {
      p.x = x;
      p.y = y;
      b.x = x + (x > 600 ? -46 : 46);
      b.y = y;
      action(p, KNOCKDOWN, 0.76, Math.PI);
      fx.push({ x, y: y - 74, t: time, text: '−30' });
      for (let i = 0; i < 12; i++) {
        p.t = i * 0.065;
        time += 0.065;
        if (i === 7) fx.length = 0;
        b.y += i % 2 ? 1 : -1;
        render();
        const actual = pixels();
        redrawAll = true;
        render();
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

test('a failed sprite load leaves a visible error and no running game', async t => {
  const page = await openGame(t, 'assets/hit.webp');
  assert.deepEqual(await page.evaluate(() => [ready, tick(), ai.disabled, reset.disabled]), [false, 0, true, true]);
  assert.match(await page.textContent('#score'), /Lỗi tải ảnh/);
});

test('slow frames advance movement in bounded steps and the bot avoids blocked directions', async t => {
  const page = await openGame(t);
  const result = await page.evaluate(() => {
    ai.click();
    tick();
    keys.add('KeyD');
    tick(80);
    const x = p.x;
    tick(2000);
    const afterStall = p.x;
    // Travel straight toward the rock at (339, 454) from just outside its clearance.
    b.x = 410;
    b.y = 454;
    const dir = openDirection(b, Math.PI, 45);
    shift(b, dir, 45);
    return { x, afterStall, dir, distance: Math.hypot(b.x - 339, b.y - 454) };
  });
  assert.ok(Math.abs(result.x - (434 + 205 * 0.08)) < 1e-7);
  assert.ok(Math.abs(result.afterStall - (result.x + 205 * 0.1)) < 1e-7);
  assert.ok(result.dir !== null && result.dir !== Math.PI);
  assert.ok(result.distance >= 44 + 19);
});
