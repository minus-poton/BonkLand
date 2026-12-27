'use strict';

const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const { randomInt } = require('node:crypto');
const { WebSocketServer, WebSocket } = require('ws');
const Combat = require('./shared/combat.js');

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
};

async function serve(req, res) {
  const file = req.url.split('?')[0].slice(1) || 'index.html';
  const allowed = /^(index\.html|art\.json|game\.js|(?:client|shared)\/[\w-]+\.js|assets\/[\w.-]+\.(?:webp|png|jpg))$/;
  if (!['GET', 'HEAD'].includes(req.method) || !allowed.test(file)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const fullPath = path.join(__dirname, file);
    const { size, mtimeMs } = await fs.stat(fullPath);
    const tag = 'W/"' + size + '-' + Math.floor(mtimeMs) + '"';
    res.setHeader('ETag', tag);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.headers['if-none-match'] === tag) return res.writeHead(304).end();
    const body = req.method === 'GET' ? await fs.readFile(fullPath) : null;
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)], 'Content-Length': size });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
}

function send(peer, packet) {
  if (peer.ws.readyState === WebSocket.OPEN) peer.ws.send(JSON.stringify(packet));
}

function fail(peer, message) {
  send(peer, { type: 'error', message });
  peer.ws.close(1000);
}

function acceptInput(peer, packet) {
  const { seq, aim, move, actions } = packet;
  const angle = n => Number.isFinite(n) && Math.abs(n) <= Math.PI;
  if (!Number.isSafeInteger(seq) || seq <= peer.seq ||
      !angle(aim) || !(move === null || angle(move)) ||
      !Array.isArray(actions) || actions.length > 3 ||
      !actions.every(a => a === 'attack' || a === 'dodge')) return;
  // Never import client positions, HP, damage, clocks, or a claimed player ID.
  peer.seq = seq;
  peer.input.aim = aim;
  peer.input.move = move;
  for (const action of actions) {
    if (peer.input.actions.length < 3) peer.input.actions.push(action);
  }
  peer.lastInput = peer.room.match.tick;
}

function update(room) {
  const { match, peers } = room;
  for (const peer of peers) {
    if (match.tick - peer.lastInput >= 15) peer.input.move = null;
  }
  Combat.advance(match, peers[0].input, peers[1].input);
  for (const peer of peers) peer.input.actions.length = 0;
  if (match.tick % 3) return;
  // Send twenty snapshots per second. Skip obsolete snapshots for slow sockets.
  const packet = JSON.stringify({ type: 'state', match, ack: peers.map(p => p.seq) });
  for (const { ws } of peers) {
    if (ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 16384) ws.send(packet);
  }
}

function createServer({ origin = process.env.PUBLIC_ORIGIN } = {}) {
  const server = http.createServer(serve);
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 1024 });
  const privateRooms = new Map(), games = new Set();
  let waiting = null, clock = null;
  function runClock() {
    if (clock) return;
    let last = performance.now(), elapsed = 0;
    clock = setInterval(() => {
      const now = performance.now();
      elapsed += Math.min(100, now - last);
      last = now;
      while (elapsed >= 1000 / Combat.HZ) {
        for (const game of games) update(game);
        elapsed -= 1000 / Combat.HZ;
      }
    }, 1000 / Combat.HZ);
  }

  function pair(a, b) {
    const room = { match: Combat.createMatch(), peers: [a, b] };
    games.add(room);
    room.peers.forEach((peer, side) => {
      peer.room = room;
      peer.input = { move: null, aim: side ? Math.PI : 0, actions: [] };
      send(peer, { type: 'start', side, match: room.match });
    });
    runClock();
  }

  function enter(peer, packet) {
    if (packet.type === 'quick') {
      if (waiting && waiting.ws.readyState === WebSocket.OPEN) {
        pair(waiting, peer);
        waiting = null;
      } else {
        waiting = peer;
        send(peer, { type: 'waiting' });
      }
    } else if (packet.type === 'create') {
      let code;
      do { code = String(randomInt(100000, 1000000)); } while (privateRooms.has(code));
      privateRooms.set(code, peer);
      peer.code = code;
      send(peer, { type: 'waiting', code });
    } else if (packet.type === 'join') {
      const host = privateRooms.get(packet.code);
      if (!host || host.ws.readyState !== WebSocket.OPEN) {
        return fail(peer, 'Phòng không tồn tại hoặc đã đủ người.');
      }
      privateRooms.delete(packet.code);
      host.code = null;
      pair(host, peer);
    } else fail(peer, 'Yêu cầu vào trận không hợp lệ.');
  }

  function leave(peer) {
    if (waiting === peer) waiting = null;
    if (peer.code) privateRooms.delete(peer.code);
    const room = peer.room;
    if (!room || !games.delete(room)) return;
    for (const other of room.peers) {
      other.room = null;
      if (peer !== other) fail(other, 'Đối thủ đã rời trận.');
    }
    if (!games.size) {
      clearInterval(clock);
      clock = null;
    }
  }

  server.on('upgrade', (req, socket, head) => {
    const from = req.headers.origin;
    const sameOrigin = origin ? from === origin :
      from === 'http://' + req.headers.host || from === 'https://' + req.headers.host;
    if (req.url !== '/play' || !sameOrigin || sockets.clients.size >= 256) return socket.destroy();
    sockets.handleUpgrade(req, socket, head, ws => sockets.emit('connection', ws));
  });

  sockets.on('connection', ws => {
    const peer = { ws, room: null, seq: 0, lastInput: 0 };
    let entered = false, tokens = 120, previous = performance.now();
    const deadline = setTimeout(() => ws.terminate(), 10000);
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => ws.terminate());
    ws.on('close', () => {
      clearTimeout(deadline);
      leave(peer);
    });
    ws.on('message', (bytes, binary) => {
      const now = performance.now();
      tokens = Math.min(120, tokens + (now - previous) * 0.09);
      previous = now;
      if (binary || --tokens < 0) return ws.close(1008);
      let packet;
      try { packet = JSON.parse(bytes); } catch { return ws.close(1007); }
      if (!packet || typeof packet !== 'object') return ws.close(1007);
      if (!entered) {
        entered = true;
        clearTimeout(deadline);
        enter(peer, packet);
      } else if (peer.room && packet.type === 'input') acceptInput(peer, packet);
    });
  });

  const heartbeat = setInterval(() => {
    for (const ws of sockets.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, 15000);
  heartbeat.unref();
  server.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(clock);
    for (const ws of sockets.clients) ws.terminate();
    sockets.close();
  });
  return server;
}

module.exports = { createServer };
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port, '0.0.0.0', () => console.log('BonkLand · http://localhost:' + port));
}
