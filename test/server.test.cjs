const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { once } = require('node:events');
const { WebSocket } = require('ws');
const { createServer } = require('../server.cjs');
const Combat = require('../shared/combat.js');

test('offline art metadata matches the editable JSON', () => {
  const html = readFileSync('index.html', 'utf8');
  const copy = html.match(/id="offline-art">(.+?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(copy), require('../art.json'));
});

test('simultaneous lethal swings draw and restart without awarding a win', () => {
  const match = Combat.createMatch();
  match.players[0].hp = match.players[1].hp = 18;
  match.players[1].x = match.players[0].x + 55;
  const first = { aim: 0, move: null, actions: ['attack'] };
  const second = { ...first, aim: Math.PI };
  Combat.advance(match, first, second);
  for (let i = 1; i < 8; i++) Combat.advance(match, null, null);
  assert.deepEqual(match.players.map(p => p.hp), [0, 0]);
  assert.equal(match.events.length, 2);
  for (let i = 0; i < 72; i++) Combat.advance(match, null, null);
  assert.deepEqual(match.players.map(p => p.hp), [100, 100]);
  assert.deepEqual(match.wins, [0, 0]);
  assert.equal(match.round, 2);
});

test('predicted attacks cannot damage or displace the other player', () => {
  const { players: [a, b] } = Combat.createMatch();
  b.x = a.x + 30;
  const before = { ...b };
  for (let i = 0; i < 120; i++) {
    Combat.predict(a, b, { aim: 0, move: 0, actions: ['attack'] }, i);
  }
  assert.deepEqual(b, before);
});

function receive(ws, type, condition = () => true) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Missing ' + type)), 5000);
    function listen(bytes) {
      const data = JSON.parse(bytes);
      if (data.type === type && condition(data)) {
        clearTimeout(timeout);
        ws.off('message', listen);
        resolve(data);
      }
    }
    ws.on('message', listen);
  });
}

test('server owns ticks, movement, HP, slots and score. Stale inputs expire', async t => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const host = '127.0.0.1:' + server.address().port;
  const sockets = [0, 1].map(() => new WebSocket('ws://' + host + '/play', { origin: 'http://' + host }));
  t.after(() => {
    for (const ws of sockets) ws.terminate();
    server.close();
  });
  await Promise.all(sockets.map(ws => once(ws, 'open')));
  const [first, second] = sockets;
  const waiting = receive(first, 'waiting');
  first.send(JSON.stringify({ type: 'quick' }));
  await waiting;
  const joined = receive(first, 'start');
  second.send(JSON.stringify({ type: 'quick' }));
  assert.equal((await joined).side, 0);

  const packet = { type: 'input', aim: 0, move: 0, actions: [], x: 910, hp: 1, wins: [9, 0], side: 1, tick: 900 };
  for (let seq = 1; seq <= 30; seq++) first.send(JSON.stringify({ ...packet, seq }));
  first.send(JSON.stringify({ ...packet, seq: 31, actions: ['invalid'] }));
  first.send(JSON.stringify({ ...packet, seq: 3, actions: ['dodge'] }));
  const state = await receive(second, 'state', s => s.ack[0] === 30);
  assert.ok(state.match.tick < 900);
  const end = await receive(second, 'state', s => s.match.tick >= state.match.tick + 21);
  assert.deepEqual(end.ack, [30, 0]);
  assert.deepEqual(end.match.wins, [0, 0]);
  assert.deepEqual(end.match.players.map(p => p.hp), [100, 100]);
  assert.equal(end.match.players[1].x, 766);
  assert.ok(end.match.players[0].x > 434 && end.match.players[0].x < 500);
  const next = await receive(first, 'state', s => s.match.tick > end.match.tick);
  assert.equal(next.match.players[0].x, end.match.players[0].x);
});
