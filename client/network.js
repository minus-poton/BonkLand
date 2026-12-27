'use strict';

function createPrediction(initial, side) {
  const opponent = 1 - side;
  const view = {
    round: initial.round, tick: initial.tick, wins: initial.wins,
    players: initial.players.map(player => ({ ...player })), events: initial.events,
  };
  const local = view.players[side], remote = view.players[opponent];
  const pending = [], history = [];
  let latestTick = initial.tick, latestAt = performance.now(), cursor = initial.tick;
  let sequence = 0;
  history.push({ tick: initial.tick, actor: initial.players[opponent] });

  function input(control) {
    const packet = { type: 'input', seq: ++sequence, ...control, actions: control.actions.slice() };
    if (pending.length < 120) {
      pending.push(packet);
      Combat.predict(local, remote, packet, latestTick + pending.length);
    }
    return packet;
  }

  function reconcile(match, ack, now) {
    if (match.tick <= latestTick) return;
    if (match.round !== view.round) {
      pending.length = history.length = 0;
      cursor = match.tick;
      view.round = match.round;
    }
    latestTick = match.tick;
    latestAt = now;
    view.wins = match.wins;
    view.events = match.events;
    Object.assign(local, match.players[side]);
    while (pending.length && pending[0].seq <= ack) pending.shift();
    // Correct from the server before replaying only unacknowledged local commands.
    for (let i = 0; i < pending.length; i++) {
      Combat.predict(local, match.players[opponent], pending[i], match.tick + i + 1);
    }
    history.push({ tick: match.tick, actor: match.players[opponent] });
    if (history.length > 8) history.shift();
  }

  function sample(now) {
    const elapsed = Math.max(0, now - latestAt) * Combat.HZ / 1000;
    view.tick = Math.max(view.tick, latestTick + Math.min(3, Math.floor(elapsed)));
    // Delay only the remote pose by four ticks. Never extrapolate through walls.
    cursor = Math.max(cursor, Math.min(latestTick, latestTick - 4 + elapsed));
    while (history.length > 1 && history[1].tick <= cursor) history.shift();
    const [a, b] = history;
    Object.assign(remote, a.actor);
    if (b) {
      const t = Math.max(0, (cursor - a.tick) / (b.tick - a.tick));
      remote.x += (b.actor.x - remote.x) * t;
      remote.y += (b.actor.y - remote.y) * t;
      if (remote.act === b.actor.act) remote.t += (b.actor.t - remote.t) * t;
    }
    return view;
  }

  return { input, reconcile, sample, view };
}

function connectDuel(request, handlers) {
  const url = new URL('/play', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(url);
  let prediction = null, side = 0, closed = false;
  let lastMessage = performance.now();
  const watchdog = setInterval(() => {
    if (prediction && performance.now() - lastMessage > 5000) finish('Máy chủ ngừng phản hồi.');
  }, 1000);
  const deadline = setTimeout(() => finish('Không thể kết nối tới máy chủ.'), 10000);

  function finish(reason) {
    if (closed) return;
    closed = true;
    clearInterval(watchdog);
    clearTimeout(deadline);
    ws.close();
    if (reason) handlers.end(reason);
  }

  ws.onopen = () => ws.send(JSON.stringify(request));
  ws.onmessage = event => {
    if (closed) return;
    clearTimeout(deadline);
    lastMessage = performance.now();
    const packet = JSON.parse(event.data);
    if (packet.type === 'waiting') handlers.wait(packet.code);
    if (packet.type === 'error') finish(packet.message);
    if (packet.type === 'start') {
      side = packet.side;
      prediction = createPrediction(packet.match, side);
      handlers.start(prediction.view, side);
    }
    if (packet.type === 'state' && prediction) {
      prediction.reconcile(packet.match, packet.ack[side], lastMessage);
    }
  };
  ws.onclose = () => finish('Đã mất kết nối. Hãy kiểm tra máy chủ và thử lại.');

  return {
    close: () => finish(),
    send(control) {
      if (prediction && ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 8192) {
        ws.send(JSON.stringify(prediction.input(control)));
      }
    },
    sample: now => prediction.sample(now),
  };
}
