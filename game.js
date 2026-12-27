'use strict';

const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const score = byId('score'), ai = byId('ai'), reset = byId('reset'), online = byId('online');
const lobby = byId('lobby'), statusText = byId('status');
const keys = new Set(), actions = [];
const control = { move: null, aim: 0, actions };
const mouse = { x: 800, y: 400 };
let pointer = null, ready = false, bot = true, paused = false, failed = false;
let match = Combat.createMatch(), renderer, connection = null, playingOnline = false, side = 0;
let last = null, frameId = null, accumulated = 0, resumeAfterLobby = false;

const touch = createTouchControls(
  () => match.players[side],
  () => ready && !paused && !lobby.open,
  enqueue,
  () => setPaused(!paused),
);

function enqueue(action) {
  if (actions.length >= 3) return false;
  actions.push(action);
  return true;
}

let shownFirst, shownSecond, shownMode;
function showScore() {
  if (shownFirst === match.wins[0] && shownSecond === match.wins[1] && shownMode === playingOnline) return;
  shownFirst = match.wins[0];
  shownSecond = match.wins[1];
  shownMode = playingOnline;
  const other = playingOnline ? 'Đối thủ' : 'Bot';
  const text = 'Bạn   ' + match.wins[side] + '  :  ' + match.wins[1 - side] + '   ' + other;
  score.textContent = text;
}

function clearControls() {
  touch.clear();
  keys.clear();
  actions.length = 0;
  pointer = null;
}

function readInput() {
  if (pointer) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (pointer.clientX - rect.left) * canvas.width / rect.width;
    mouse.y = (pointer.clientY - rect.top) * canvas.height / rect.height;
    pointer = null;
  }
  const x = keys.has('KeyD') - keys.has('KeyA');
  const y = keys.has('KeyS') - keys.has('KeyW');
  control.move = x || y ? Math.atan2(y, x) : touch.move;
  if (touch.active) {
    control.aim = touch.readAim(actions.length);
    return control;
  }
  control.aim = Combat.aim(match.players[side], mouse);
  return control;
}

function resetClock() {
  last = null;
  accumulated = 0;
}

function setPaused(value) {
  if (playingOnline || paused === value) return;
  paused = value;
  byId('pause').setAttribute('aria-label', paused ? 'Tiếp tục' : 'Tạm dừng');
  byId('pause').setAttribute('aria-pressed', String(paused));
  clearControls();
  resetClock();
  if (!ready) return;
  if (paused) {
    cancelAnimationFrame(frameId);
    frameId = null;
    renderer.render(match, side, true);
  } else frameId = requestAnimationFrame(loop);
}

function resetTraining(resetScore) {
  if (playingOnline) return;
  if (resetScore) match = Combat.createMatch();
  else Combat.startRound(match);
  clearControls();
  setPaused(false);
  showScore();
}

reset.onclick = () => resetTraining(true);
ai.onclick = () => {
  bot = !bot;
  ai.textContent = bot ? 'Tắt bot' : 'Bật bot';
  resetTraining(false);
};

window.onkeydown = event => {
  if (!ready || lobby.open) return;
  if (event.code === 'Space') event.preventDefault();
  if (event.repeat) return;
  if (event.code === 'KeyP') setPaused(!paused);
  if (event.code === 'KeyR') resetTraining(true);
  if (paused) return;
  keys.add(event.code);
  if (event.code === 'Space') enqueue('dodge');
};
window.onkeyup = event => keys.delete(event.code);

function loseFocus() {
  clearControls();
  if (playingOnline) connection.send(readInput());
  else setPaused(true);
}
window.onblur = loseFocus;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loseFocus();
});
canvas.onpointermove = event => {
  if (event.pointerType === 'touch') return;
  if (touch.active) touch.useMouse();
  pointer = event;
};
canvas.onpointerdown = event => {
  if (!ready || event.button || lobby.open) return;
  if (paused) {
    setPaused(false);
    return;
  }
  if (event.pointerType === 'touch') return;
  if (touch.active) touch.useMouse();
  pointer = event;
  enqueue('attack');
};

function loop(ms) {
  // Run at 60 Hz independently of the display. Limit recovery to six ticks.
  if (last !== null) accumulated += Math.min(0.1, (ms - last) / 1000);
  last = ms;
  while (accumulated + 1e-10 >= Combat.DT) {
    const input = readInput();
    if (playingOnline) connection.send(input);
    else Combat.advance(match, input, bot ? Bot : null);
    actions.length = 0;
    accumulated -= Combat.DT;
  }
  if (playingOnline) match = connection.sample(performance.now());
  showScore();
  renderer.render(match, side);
  touch.update();
  frameId = requestAnimationFrame(loop);
}

function menu(message) {
  const offline = location.protocol === 'file:';
  statusText.textContent = offline
    ? 'Để đấu online, chạy npm ci rồi npm start trong thư mục game rồi mở http://localhost:3000.'
    : message || 'Ghép với người đang chờ hoặc mời bạn bè bằng mã phòng.';
  byId('room').hidden = true;
  byId('cancel').hidden = true;
  byId('choices').hidden = offline;
}

function openLobby(message) {
  resumeAfterLobby = !paused;
  setPaused(true);
  menu(message);
  lobby.showModal();
}

function disconnect() {
  connection?.close();
  connection = null;
}

function closeLobby() {
  disconnect();
  lobby.close();
  if (resumeAfterLobby) setPaused(false);
}

function training(message) {
  disconnect();
  playingOnline = false;
  side = 0;
  reset.hidden = ai.hidden = byId('pause').hidden = byId('pauseHint').hidden = false;
  byId('playerHint').hidden = true;
  online.textContent = 'Đấu online';
  mouse.x = 800;
  mouse.y = 400;
  resetTraining(true);
  resetClock();
  if (message) openLobby(message);
}

function enter(request) {
  if (connection) return;
  statusText.textContent = 'Đang kết nối…';
  byId('choices').hidden = true;
  byId('cancel').hidden = false;
  byId('cancel').textContent = 'Hủy';
  connection = connectDuel(request, {
    wait(code) {
      statusText.textContent = code ? 'Gửi mã này cho bạn và chờ họ vào phòng.' : 'Đang tìm đối thủ…';
      byId('room').hidden = !code;
      byId('roomCode').textContent = code || '';
      byId('copy').textContent = 'Sao chép mã';
      byId('cancel').textContent = code ? 'Hủy phòng' : 'Hủy tìm trận';
    },
    start(view, player) {
      lobby.close();
      match = view;
      side = player;
      mouse.x = side ? 400 : 800;
      mouse.y = 400;
      clearControls();
      reset.hidden = ai.hidden = byId('pause').hidden = byId('pauseHint').hidden = true;
      byId('playerHint').hidden = false;
      online.textContent = 'Rời trận';
      setPaused(false);
      playingOnline = true;
      showScore();
    },
    end(message) {
      connection = null;
      if (playingOnline) training(message);
      else menu(message);
    },
  });
}

online.onclick = () => playingOnline ? training() : openLobby();
byId('closeLobby').onclick = closeLobby;
lobby.oncancel = event => {
  event.preventDefault();
  closeLobby();
};
byId('quick').onclick = () => enter({ type: 'quick' });
byId('create').onclick = () => enter({ type: 'create' });
byId('join').onsubmit = event => {
  event.preventDefault();
  enter({ type: 'join', code: byId('code').value });
};
byId('cancel').onclick = () => {
  disconnect();
  menu();
};
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('roomCode').textContent);
    byId('copy').textContent = 'Đã sao chép';
  } catch {
    statusText.textContent = 'Hãy chọn và sao chép mã bên dưới.';
  }
};

async function start() {
  await Art.load(art => {
    if (failed) return;
    renderer = createRenderer(canvas, art);
    renderer.render(match, side);
    score.textContent = 'Đang tải chiêu thức…';
  });
  ready = true;
  ai.disabled = reset.disabled = byId('pause').disabled = online.disabled = false;
  showScore();
  if (paused) renderer.render(match, side, true);
  else frameId = requestAnimationFrame(loop);
}

start().catch(error => {
  failed = true;
  console.error(error);
  score.textContent = 'Lỗi tải ảnh · Kiểm tra art.json và thư mục assets';
});
