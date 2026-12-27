'use strict';

// Only the local fighter is needed. A drag is relative to the first contact.
function createTouchControls(player, canPlay, enqueue, togglePause) {
  const root = document.documentElement;
  const stick = byId('stick'), attack = byId('attack'), dodge = byId('dodge');
  const guide = byId('aimGuide'), pause = byId('pause'), fullscreen = byId('fullscreen');
  let active = matchMedia('(pointer: coarse)').matches;
  let move = null, aim = player().a, drag = null, stickRect;
  let lastCooldown = 0;
  const held = new Map();

  function enable() {
    root.classList.add('touch');
    if (!active) aim = player().a;
    active = true;
  }
  if (active) enable();
  // A laptop can have a fine primary pointer and a secondary touchscreen.
  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') enable();
  }, true);

  function clear() {
    for (const [button, id] of held) {
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
      button.classList.remove('held');
    }
    held.clear();
    stick.firstElementChild.style.transform = '';
    move = drag = null;
    guide.hidden = true;
    aim = player().a;
  }

  // Rotation relocates both controls while fingers may still be down.
  matchMedia('(orientation: portrait)').addEventListener('change', clear);

  function useMouse() {
    if (held.size) return;
    active = false;
    root.classList.remove('touch');
  }

  function showDirection() {
    const p = player();
    guide.style.left = (100 * p.x / canvas.width) + '%';
    guide.style.top = (100 * p.y / canvas.height) + '%';
    guide.style.transform = 'rotate(' + drag.angle + 'rad)';
    guide.hidden = false;
  }

  function steer(event) {
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) < 9) {
      drag.angle = null;
      guide.hidden = true;
    } else {
      drag.angle = Math.atan2(dy, dx);
      showDirection();
    }
  }

  function walk(event) {
    const rect = stickRect;
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(dx, dy);
    const scale = Math.min(1, rect.width * 0.31 / (distance || 1));
    stick.firstElementChild.style.transform = 'translate(' + dx * scale + 'px,' + dy * scale + 'px)';
    move = distance < rect.width * 0.1 ? null : Math.atan2(dy, dx);
  }

  function release(event) {
    const button = event.currentTarget;
    if (held.get(button) !== event.pointerId) return;
    held.delete(button);
    button.classList.remove('held');
    if (button === stick) {
      move = null;
      stick.firstElementChild.style.transform = '';
    } else if (button === attack) {
      if (event.type === 'pointerup' && canPlay()) {
        steer(event);
        if (enqueue('attack')) aim = drag.angle ?? player().a;
      }
      drag = null;
      guide.hidden = true;
    }
  }

  for (const button of [stick, attack, dodge]) {
    button.onpointerdown = event => {
      event.preventDefault();
      if (!canPlay() || held.has(button) || event.button !== 0) return;
      enable();
      held.set(button, event.pointerId);
      button.setPointerCapture(event.pointerId);
      button.classList.add('held');
      if (button === stick) {
        stickRect = stick.getBoundingClientRect();
        walk(event);
      }
      if (button === attack) drag = { x: event.clientX, y: event.clientY, angle: null };
      if (button === dodge && enqueue('dodge')) aim = move ?? player().a;
    };
    button.onpointermove = event => {
      if (held.get(button) !== event.pointerId) return;
      if (button === stick) walk(event);
      if (button === attack) steer(event);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = release;
  }

  pause.onclick = togglePause;
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await root.requestFullscreen();
        await screen.orientation?.lock?.('landscape');
      }
    } catch {
      // Some mobile browsers allow fullscreen but require manual rotation.
    }
  };
  document.addEventListener('fullscreenchange', () => {
    fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình');
  });

  function update() {
    if (!active) return;
    const p = player();
    if (drag && drag.angle !== null) showDirection();
    const cooldown = Math.ceil(p.cd * 100 / Combat.DODGE_COOLDOWN);
    if (cooldown !== lastCooldown) {
      dodge.style.setProperty('--cooldown', cooldown + '%');
      lastCooldown = cooldown;
    }
  }

  return {
    clear, update, useMouse,
    get active() { return active; },
    get move() { return move; },
    // Hold the submitted direction through the swing and its buffered follow-up.
    readAim(pending) {
      if (!pending && player().act === Combat.IDLE) aim = move ?? player().a;
      return aim;
    },
  };
}
