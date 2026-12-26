const SFX_STORAGE_KEY = 'bonkland.audio';
let sfxCtx = null;
let sfxMaster = null;
let sfxNoiseBuf = null;
let sfxMuted = false;
let sfxVolume = 0.8;
const sfxCooldowns = new Map();

(function loadSfxPrefs() {
  try {
    const raw = localStorage.getItem(SFX_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.muted === 'boolean') sfxMuted = parsed.muted;
    if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
      sfxVolume = Math.max(0, Math.min(1, parsed.volume));
    }
  } catch (_) {}
})();

function saveSfxPrefs() {
  try {
    localStorage.setItem(SFX_STORAGE_KEY, JSON.stringify({ muted: sfxMuted, volume: sfxVolume }));
  } catch (_) {}
}

function sfxApplyGain() {
  if (sfxMaster && sfxCtx) {
    sfxMaster.gain.setTargetAtTime(sfxMuted ? 0 : sfxVolume * 0.9, sfxCtx.currentTime, 0.015);
  }
}

function sfxSyncUi() {
  const icon = sfxMuted || sfxVolume <= 0 ? '🔇' : sfxVolume < 0.45 ? '🔉' : '🔊';
  const pct = Math.round(sfxVolume * 100);
  for (const id of ['lobbyAudio', 'audioToggle']) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.textContent = icon;
    btn.dataset.muted = String(sfxMuted || sfxVolume <= 0);
    btn.setAttribute('aria-pressed', String(sfxMuted));
    btn.title = sfxMuted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)';
  }
  const pMute = document.getElementById('pauseMute');
  if (pMute) {
    pMute.textContent = icon + (sfxMuted ? ' Đã tắt' : ' Âm thanh');
    pMute.dataset.muted = String(sfxMuted || sfxVolume <= 0);
    pMute.setAttribute('aria-pressed', String(sfxMuted));
  }
  const pVol = document.getElementById('pauseVol');
  if (pVol && document.activeElement !== pVol) pVol.value = String(pct);
  const pVal = document.getElementById('pauseVolVal');
  if (pVal) pVal.textContent = pct + '%';
}

function createNoiseBuffer(ctx) {
  const len = Math.floor(ctx.sampleRate * 0.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function sfxUnlock() {
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    if (!sfxCtx) {
      sfxCtx = new Ctor();
      const comp = sfxCtx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.12;
      sfxMaster = sfxCtx.createGain();
      sfxMaster.gain.value = sfxMuted ? 0 : sfxVolume * 0.9;
      sfxMaster.connect(comp);
      comp.connect(sfxCtx.destination);
      sfxNoiseBuf = createNoiseBuffer(sfxCtx);
    }
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    return true;
  } catch (_) {
    return false;
  }
}

function sfxRunUi(fn) {
  if (sfxMuted || sfxVolume <= 0.001) return;
  if (!sfxUnlock() || !sfxCtx) return;
  if (sfxCtx.state === 'running') {
    fn();
  } else if (sfxCtx.state === 'suspended') {
    sfxCtx.resume().then(() => {
      if (sfxReady()) fn();
    }).catch(() => {});
  }
}

for (const ev of ['pointerdown', 'keydown', 'click', 'touchend']) {
  window.addEventListener(ev, () => { sfxUnlock(); }, { passive: true });
}

function sfxReady() {
  return Boolean(sfxCtx && sfxCtx.state === 'running' && !sfxMuted && sfxVolume > 0.001);
}

function sfxSetMuted(flag) {
  sfxMuted = Boolean(flag);
  saveSfxPrefs();
  sfxApplyGain();
  sfxSyncUi();
}

function sfxToggleMute() {
  sfxUnlock();
  sfxSetMuted(!sfxMuted);
  if (!sfxMuted) sfxUiClick();
  return sfxMuted;
}

function sfxSetVolume(v) {
  const num = Number(v);
  if (!Number.isFinite(num)) return;
  sfxVolume = Math.max(0, Math.min(1, num));
  if (sfxVolume > 0 && sfxMuted) sfxMuted = false;
  saveSfxPrefs();
  sfxApplyGain();
  sfxSyncUi();
}

function sfxState() {
  return {
    ready: Boolean(sfxCtx && sfxCtx.state === 'running'),
    muted: sfxMuted,
    volume: sfxVolume,
    state: sfxCtx ? sfxCtx.state : 'idle',
  };
}

function sfxThrottle(key, ms) {
  const now = performance.now();
  const prev = sfxCooldowns.get(key) || 0;
  if (now - prev < ms) return false;
  sfxCooldowns.set(key, now);
  return true;
}

function sfxSpatial(x, y, maxDist = 520, isPlayer = false) {
  if (isPlayer) return 1;
  if (typeof p === 'undefined' || !p) return 0.55;
  const d = Math.hypot(x - p.x, y - p.y);
  if (d >= maxDist) return 0;
  const u = 1 - d / maxDist;
  return u * u * 0.45;
}

function sfxTone(type, f0, f1, dur, vol, delay = 0) {
  if (!sfxReady() || vol <= 0.002) return;
  const t = sfxCtx.currentTime + delay;
  const osc = sfxCtx.createOscillator();
  const gain = sfxCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(24, f0), t);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(sfxMaster);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function sfxNoise(dur, filterType, f0, f1, q, vol, delay = 0, pan = 0, rise = Math.min(0.01, dur * 0.18)) {
  if (!sfxReady() || !sfxNoiseBuf || vol <= 0.002) return;
  const t = sfxCtx.currentTime + delay;
  const src = sfxCtx.createBufferSource();
  src.buffer = sfxNoiseBuf;
  const flt = sfxCtx.createBiquadFilter();
  flt.type = filterType;
  flt.frequency.setValueAtTime(Math.max(60, f0), t);
  if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t + dur);
  flt.Q.value = q;
  const gain = sfxCtx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + Math.min(rise, dur * 0.65));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt);
  flt.connect(gain);
  if (pan && sfxCtx.createStereoPanner) {
    const stereo = sfxCtx.createStereoPanner();
    stereo.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    gain.connect(stereo);
    stereo.connect(sfxMaster);
  } else {
    gain.connect(sfxMaster);
  }
  src.start(t, Math.random() * Math.max(0.05, 0.55 - dur), dur + 0.02);
  src.stop(t + dur + 0.03);
}

function sfxUiClick() {
  sfxRunUi(() => {
    sfxTone('triangle', 520, 680, 0.065, 0.24);
  });
}

function sfxUiSelect() {
  sfxRunUi(() => {
    sfxTone('triangle', 420, 560, 0.07, 0.22);
    sfxTone('sine', 780, 880, 0.06, 0.14, 0.025);
  });
}

function sfxUiStart() {
  sfxRunUi(() => {
    sfxTone('triangle', 392, 392, 0.1, 0.26, 0);
    sfxTone('triangle', 523, 523, 0.11, 0.28, 0.06);
    sfxTone('triangle', 659, 784, 0.24, 0.3, 0.12);
  });
}

function sfxUiConfirm() {
  sfxRunUi(() => {
    sfxTone('triangle', 560, 440, 0.085, 0.24);
    sfxTone('sine', 420, 360, 0.095, 0.18, 0.07);
  });
}

function sfxUiPause(isPaused) {
  sfxRunUi(() => {
    if (isPaused) {
      sfxTone('sine', 520, 340, 0.11, 0.22);
    } else {
      sfxTone('sine', 360, 540, 0.11, 0.22);
    }
  });
}

function sfxPassivePick() {
  sfxRunUi(() => {
    sfxTone('triangle', 523, 523, 0.12, 0.26, 0);
    sfxTone('triangle', 659, 659, 0.12, 0.26, 0.06);
    sfxTone('sine', 1046, 1175, 0.26, 0.28, 0.12);
  });
}

function sfxWolfSnarl(level, pan) {
  const t = sfxCtx.currentTime + 0.012;
  const throat = sfxCtx.createGain();
  const voice = sfxCtx.createGain();
  const pitch = 0.96 + Math.random() * 0.08;
  for (const ratio of [1, 0.51]) {
    const cord = sfxCtx.createOscillator();
    cord.type = 'sawtooth';
    cord.frequency.setValueCurveAtTime([110, 213, 192, 164, 171, 130, 138, 102, 85].map(hz => hz * pitch * ratio), t, 0.34);
    cord.connect(throat);
    cord.start(t);
    cord.stop(t + 0.35);
  }
  const rasp = sfxCtx.createBufferSource();
  rasp.buffer = sfxNoiseBuf;
  rasp.connect(throat);
  rasp.start(t, 0, 0.35);
  throat.gain.value = 0.6;
  const flutter = sfxCtx.createOscillator();
  const depth = sfxCtx.createGain();
  flutter.frequency.setValueAtTime(48, t);
  flutter.frequency.linearRampToValueAtTime(26, t + 0.32);
  depth.gain.value = 0.29;
  flutter.connect(depth).connect(throat.gain);
  flutter.start(t);
  flutter.stop(t + 0.35);
  for (const [open, close, q] of [[740, 355, 3], [1210, 710, 4], [2550, 1650, 8]]) {
    const formant = sfxCtx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = q;
    formant.frequency.setValueAtTime(open * 0.7, t);
    formant.frequency.linearRampToValueAtTime(open, t + 0.055);
    formant.frequency.exponentialRampToValueAtTime(close, t + 0.28);
    throat.connect(formant).connect(voice);
  }
  voice.gain.setValueAtTime(0, t);
  voice.gain.linearRampToValueAtTime(level * 0.62, t + 0.045);
  voice.gain.linearRampToValueAtTime(level * 0.39, t + 0.15);
  voice.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
  if (sfxCtx.createStereoPanner) {
    const stereo = sfxCtx.createStereoPanner();
    stereo.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    voice.connect(stereo).connect(sfxMaster);
  } else {
    voice.connect(sfxMaster);
  }
}

function sfxSlash(q, move) {
  if (!sfxReady()) return;
  const isP = typeof p !== 'undefined' && q === p;
  const g = sfxSpatial(q.x, q.y, 520, isP);
  if (g <= 0.01) return;
  if (!isP && !sfxThrottle('slash', 65)) return;
  const heroId = q.profile?.heroClass?.id || '';
  const act = q.act;

  if (move?.executeBonus) {
    sfxTone('sawtooth', 190, 62, 0.24, 0.34 * g);
    sfxTone('triangle', 980, 380, 0.18, 0.22 * g, 0.01);
    sfxNoise(0.22, 'bandpass', 1800, 420, 1.4, 0.3 * g);
    return;
  }
  if (move?.status?.type === 'stun' && heroId === 'bear') {
    sfxTone('triangle', 120, 38, 0.28, 0.42 * g);
    sfxNoise(0.24, 'lowpass', 620, 120, 1.2, 0.32 * g);
    sfxTone('sine', 820, 620, 0.16, 0.12 * g, 0.06);
    return;
  }
  if (heroId === 'frontliner') {
    if (act === 4) {
      sfxNoise(0.18, 'bandpass', 280, 900, 0.9, 0.32 * g);
      sfxTone('triangle', 140, 260, 0.14, 0.28 * g);
      sfxTone('sine', 110, 48, 0.18, 0.3 * g, 0.04);
    } else {
      const f = act === 3 ? 210 : 175;
      sfxNoise(0.15, 'bandpass', 580, 220, 1.1, 0.26 * g);
      sfxTone('triangle', f, 75, 0.13, 0.26 * g);
    }
    return;
  }
  if (heroId === 'assassin') {
    if (act === 3) {
      sfxNoise(0.09, 'highpass', 2600, 5200, 1.2, 0.18 * g);
      sfxTone('sawtooth', 1280, 640, 0.08, 0.12 * g);
      sfxNoise(0.09, 'highpass', 3000, 5800, 1.2, 0.18 * g, 0.055);
      sfxTone('sawtooth', 1480, 740, 0.08, 0.12 * g, 0.055);
    } else if (act === 4) {
      sfxNoise(0.15, 'bandpass', 1800, 5200, 1.6, 0.22 * g);
      sfxTone('sawtooth', 980, 1780, 0.12, 0.14 * g);
      sfxTone('sine', 1600, 620, 0.16, 0.12 * g, 0.05);
    } else {
      sfxNoise(0.1, 'highpass', 2400, 4800, 1.3, 0.2 * g);
      sfxTone('sawtooth', 1180, 540, 0.09, 0.14 * g);
    }
    return;
  }
  if (heroId === 'bear') {
    const heavy = Boolean(move?.lungeToTargetInRange || act === 4);
    sfxNoise(heavy ? 0.2 : 0.14, 'bandpass', heavy ? 340 : 480, 140, 1.1, (heavy ? 0.34 : 0.25) * g);
    sfxTone('sawtooth', heavy ? 135 : 165, 58, heavy ? 0.2 : 0.14, (heavy ? 0.28 : 0.2) * g);
    return;
  }
  if (heroId === 'wolf') {
    const pan = isP ? Math.cos(q.a) * 0.28 : (q.x - p.x) / 380;
    if (move?.status?.type === 'bleed' || act === 4) {
      sfxWolfSnarl(g, pan);
      sfxNoise(0.15, 'bandpass', 520, 1850, 0.85, 0.32 * g, 0, pan);
      sfxNoise(0.065, 'highpass', 3100, 1300, 0.7, 0.17 * g, 0.052, pan);
      sfxTone('triangle', 198, 51, 0.19, 0.26 * g, 0.052);
    } else {
      const back = act === 3;
      const pitch = back ? 1.16 : 0.94;
      const sweep = back ? -0.17 : 0.17;
      sfxNoise(0.16, 'bandpass', 320, 2100 * pitch, 0.82, 0.32 * g, 0, pan - sweep, 0.055);
      sfxNoise(0.18, 'bandpass', 1560 * pitch, 240, 0.86, 0.29 * g, 0.046, pan + sweep, 0.019);
      for (let i = 0; i < 3; i++) {
        sfxNoise(0.12, 'bandpass', (3400 - 380 * i) * pitch, 610, 3.4, 0.19 * g, 0.014 * i, pan + (i - 1) * sweep, 0.035);
      }
    }
    return;
  }
  sfxNoise(0.12, 'bandpass', 900, 320, 1, 0.2 * g);
}

function sfxSlam(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 560, isPlayer);
  if (g <= 0.01) return;
  sfxTone('sine', 135, 32, 0.34, 0.48 * g);
  sfxTone('triangle', 180, 48, 0.26, 0.3 * g);
  sfxNoise(0.32, 'lowpass', 920, 110, 0.9, 0.38 * g);
  sfxNoise(0.08, 'highpass', 1200, 450, 1, 0.18 * g);
}

function sfxSpin(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  if (!sfxThrottle(isPlayer ? 'spinP' : 'spinB', 165)) return;
  sfxNoise(0.16, 'bandpass', 360, 1150, 1.4, 0.24 * g);
  sfxTone('triangle', 220, 360, 0.12, 0.1 * g);
}

function sfxMuzzle(x, y, tier = 0, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  if (!isPOrThrottle(isPlayer, 'muzzle', 55)) return;
  if (tier >= 3) {
    sfxTone('sawtooth', 920, 180, 0.16, 0.22 * g);
    sfxTone('square', 1480, 420, 0.11, 0.14 * g, 0.01);
    sfxNoise(0.14, 'highpass', 2200, 650, 2.2, 0.24 * g);
  } else if (tier === 2) {
    sfxTone('triangle', 320, 140, 0.14, 0.26 * g);
    sfxNoise(0.13, 'bandpass', 1200, 3200, 1.1, 0.22 * g);
  } else if (tier === 1) {
    sfxTone('triangle', 390, 190, 0.1, 0.2 * g);
    sfxNoise(0.1, 'bandpass', 1600, 2900, 1.3, 0.16 * g);
  } else {
    sfxTone('triangle', 420, 220, 0.085, 0.18 * g);
    sfxNoise(0.06, 'highpass', 1800, 2600, 1, 0.1 * g);
  }
}

function isPOrThrottle(isPlayer, key, ms) {
  return isPlayer || sfxThrottle(key, ms);
}

function sfxWindPush(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  sfxNoise(0.2, 'bandpass', 2400, 480, 1.2, 0.28 * g);
  sfxTone('sawtooth', 640, 160, 0.16, 0.2 * g);
}

function sfxThornCast(x, y, kind, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  if (!isPOrThrottle(isPlayer, 'thorn', 65)) return;
  if (kind === 'leaf') {
    sfxNoise(0.09, 'bandpass', 1900, 3400, 1.5, 0.14 * g);
    sfxTone('sine', 520, 760, 0.07, 0.12 * g);
  } else if (kind === 'poison') {
    sfxNoise(0.16, 'bandpass', 820, 2100, 2, 0.2 * g);
    sfxTone('triangle', 340, 560, 0.12, 0.15 * g);
  } else {
    sfxNoise(0.15, 'bandpass', 620, 1800, 1.3, 0.22 * g);
    sfxTone('sawtooth', 260, 460, 0.11, 0.14 * g);
  }
}

function sfxPull(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  sfxTone('sawtooth', 240, 620, 0.18, 0.22 * g);
  sfxNoise(0.14, 'bandpass', 520, 1600, 1.5, 0.18 * g);
}

function sfxPoisonSplash(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  sfxNoise(0.07, 'highpass', 3200, 5400, 2, 0.24 * g);
  sfxNoise(0.28, 'bandpass', 900, 1900, 2.2, 0.24 * g, 0.03);
  sfxTone('sine', 420, 680, 0.08, 0.12 * g, 0.06);
  sfxTone('sine', 510, 820, 0.08, 0.1 * g, 0.14);
}

function sfxArrowImpact(x, y, kind, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  if (!isPOrThrottle(isPlayer, 'arrHit', 55)) return;
  if (kind === 'leaf') {
    sfxNoise(0.06, 'bandpass', 1800, 900, 1.2, 0.14 * g);
  } else if (kind === 'heavy') {
    sfxTone('triangle', 260, 90, 0.11, 0.26 * g);
    sfxNoise(0.08, 'bandpass', 1400, 420, 1, 0.18 * g);
  } else {
    sfxTone('triangle', 480, 220, 0.075, 0.18 * g);
  }
}

function sfxArrowWall(x, y) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 420, false);
  if (g <= 0.01 || !sfxThrottle('wallHit', 70)) return;
  sfxTone('triangle', 190, 95, 0.06, 0.2 * g);
  sfxNoise(0.05, 'lowpass', 650, 200, 1, 0.16 * g);
}

function sfxHeal(x, y, hasRush, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  if (hasRush) {
    sfxTone('sawtooth', 260, 520, 0.18, 0.18 * g);
    sfxTone('triangle', 523, 784, 0.22, 0.22 * g, 0.04);
    sfxNoise(0.2, 'bandpass', 800, 2600, 1.2, 0.16 * g);
  } else {
    sfxTone('sine', 523, 659, 0.14, 0.2 * g);
    sfxTone('sine', 659, 988, 0.2, 0.18 * g, 0.07);
  }
}

function sfxBuff(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 520, isPlayer);
  if (g <= 0.01) return;
  sfxTone('triangle', 440, 659, 0.12, 0.18 * g);
  sfxTone('sine', 659, 1046, 0.18, 0.2 * g, 0.06);
  sfxTone('sine', 880, 1318, 0.2, 0.14 * g, 0.12);
}

function sfxMorph(x, y, formId, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 580, isPlayer);
  if (g <= 0.01) return;
  if (formId === 'bear') {
    sfxTone('sawtooth', 140, 52, 0.42, 0.34 * g);
    sfxTone('triangle', 95, 36, 0.48, 0.36 * g);
    sfxNoise(0.38, 'lowpass', 580, 140, 1.2, 0.3 * g);
  } else {
    sfxTone('triangle', 235, 555, 0.18, 0.17 * g);
    sfxTone('sine', 555, 310, 0.42, 0.19 * g, 0.15);
    sfxTone('sine', 1110, 620, 0.35, 0.065 * g, 0.15);
    sfxNoise(0.28, 'bandpass', 720, 2100, 1.8, 0.24 * g);
  }
}

function sfxLifesteal(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 420, isPlayer);
  if (g <= 0.01 || !sfxThrottle('ls', 120)) return;
  sfxTone('sine', 540, 880, 0.11, 0.12 * g);
}

function sfxDash(x, y, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 420, isPlayer);
  if (g <= 0.01 || !isPOrThrottle(isPlayer, 'dash', 80)) return;
  sfxNoise(0.14, 'bandpass', 620, 1900, 1.1, 0.22 * g);
  sfxNoise(0.18, 'bandpass', 1700, 230, 0.8, 0.21 * g, 0.045);
  sfxTone('sine', 175, 61, 0.13, 0.14 * g);
}

function sfxWolfTear(q, o) {
  if (!sfxReady() || q.profile?.heroClass?.id !== 'wolf' || (q.act !== 2 && q.act !== 3)) return false;
  const local = q === p || o === p;
  const level = sfxSpatial(o.x, o.y, 500, local);
  if (level <= 0.01 || !sfxThrottle(local ? 'wolfTearLocal' : 'wolfTearBot', 55)) return true;
  const pan = p ? (o.x - p.x) / 270 : 0;
  const pitch = q.act === 3 ? 1.08 : 0.95;
  sfxTone('triangle', 225 * pitch, 62, 0.115, 0.34 * level);
  sfxNoise(0.098, 'highpass', 5400, 1700, 0.7, 0.34 * level, 0, pan, 0.004);
  sfxNoise(0.125, 'bandpass', 5600 * pitch, 430, 1.15, 0.87 * level, 0.005, pan, 0.012);
  sfxNoise(0.075, 'bandpass', 2400 * pitch, 350, 0.75, 0.62 * level, 0.041, pan);
  sfxNoise(0.033, 'highpass', 2900, 1200, 0.8, 0.25 * level, 0.087, pan, 0.002);
  return true;
}

function sfxHit(q, o, dealt, opts = {}) {
  if (!sfxReady()) return;
  const isP = typeof p !== 'undefined' && (q === p || o === p);
  if (opts.isDot) {
    if (typeof p !== 'undefined' && o === p && sfxThrottle('dotP', 260)) {
      sfxTone('sine', opts.isDot === 'venom' ? 190 : 150, 95, 0.07, 0.08);
    }
    return;
  }
  if (!opts.isTrap && dealt > 0 && sfxWolfTear(q, o)) return;
  const g = sfxSpatial(o.x, o.y, 500, isP);
  if (g <= 0.01) return;
  if (!isP && !sfxThrottle('hit', 50)) return;
  const power = Math.max(0.6, Math.min(1.4, (dealt || 12) / 22));
  if (opts.execute) {
    sfxTone('sawtooth', 320, 72, 0.28, 0.34 * g);
    sfxTone('triangle', 1046, 523, 0.26, 0.24 * g, 0.02);
    sfxNoise(0.2, 'bandpass', 1400, 320, 1.2, 0.28 * g);
  } else if (opts.ambush) {
    sfxTone('triangle', 240, 78, 0.12, 0.28 * g);
    sfxTone('sine', 1240, 880, 0.12, 0.2 * g);
  } else {
    const wolf = !opts.isTrap && q.profile?.heroClass?.id === 'wolf';
    const pan = typeof p !== 'undefined' && p ? (o.x - p.x) / 270 : 0;
    const heavy = opts.launch || power > 1.15;
    sfxNoise(0.055, 'bandpass', wolf ? 3600 : 1850, 420, 0.85, 0.31 * g, 0, pan);
    sfxTone('triangle', heavy ? 148 : 202, heavy ? 42 : 67, heavy ? 0.18 : 0.105, 0.23 * g * Math.min(1.2, power), 0.007);
    if (heavy || wolf) sfxNoise(0.13, 'lowpass', wolf ? 1900 : 940, 160, 0.9, 0.24 * g, 0.021, pan);
  }
}

function sfxKill(o, killer) {
  if (!sfxReady()) return;
  const kp = typeof p !== 'undefined' && killer === p;
  const vp = typeof p !== 'undefined' && o === p;
  if (kp) {
    sfxTone('triangle', 440, 440, 0.09, 0.26, 0);
    sfxTone('triangle', 554, 554, 0.1, 0.26, 0.055);
    sfxTone('triangle', 659, 880, 0.26, 0.28, 0.11);
    sfxNoise(0.18, 'lowpass', 720, 160, 1, 0.24);
  } else if (vp) {
    sfxTone('sawtooth', 240, 72, 0.42, 0.34);
    sfxTone('triangle', 180, 52, 0.48, 0.3, 0.08);
  } else {
    const g = sfxSpatial(o.x, o.y, 520, false);
    if (g > 0.01 && sfxThrottle('botKill', 150)) {
      sfxTone('triangle', 190, 68, 0.2, 0.26 * g);
    }
  }
}

function sfxLevelUp(q) {
  if (!sfxReady()) return;
  const isP = typeof p !== 'undefined' && q === p;
  const g = sfxSpatial(q.x, q.y, 480, isP);
  if (g <= 0.01) return;
  const notes = isP ? [523, 659, 784, 1046] : [587, 880];
  notes.forEach((f, idx) => sfxTone('triangle', f, f, idx === notes.length - 1 ? 0.26 : 0.1, (isP ? 0.22 : 0.14) * g, idx * 0.055));
}

function sfxPickup(x, y, color, isPlayer = false) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 420, isPlayer);
  if (g <= 0.01) return;
  if (!isPOrThrottle(isPlayer, 'pickup', 65)) return;
  if (color === '#ff725e') {
    sfxTone('square', 220, 95, 0.11, 0.22 * g);
    sfxNoise(0.09, 'bandpass', 900, 260, 1.4, 0.22 * g);
    return;
  }
  const base = color === '#ff7af0' ? 980 : color === '#ffcf61' ? 840 : color === '#6ae3ff' || color === '#7bf2ff' ? 740 : 620;
  sfxTone('sine', base, base * 1.25, 0.09, 0.16 * g);
}

function sfxExplosion(x, y) {
  if (!sfxReady()) return;
  const g = sfxSpatial(x, y, 600, false);
  if (g <= 0.01) return;
  const boost = Math.min(1, g * 2.1);
  sfxTone('sine', 120, 28, 0.42, 0.44 * boost);
  sfxNoise(0.42, 'lowpass', 1100, 100, 0.8, 0.4 * boost);
}

function sfxRespawn(q) {
  if (!sfxReady()) return;
  const isP = typeof p !== 'undefined' && q === p;
  if (!isP) return;
  sfxTone('sine', 330, 660, 0.22, 0.2);
  sfxTone('triangle', 495, 990, 0.24, 0.16, 0.05);
}

function sfxLand(q) {
  if (!sfxReady()) return;
  const isP = typeof p !== 'undefined' && q === p;
  const g = sfxSpatial(q.x, q.y, 420, isP);
  if (g <= 0.01) return;
  sfxTone('triangle', 120, 48, 0.09, 0.16 * g);
  sfxNoise(0.07, 'lowpass', 420, 140, 1, 0.14 * g);
}

function sfxMatchEnd(won) {
  if (!sfxReady()) return;
  if (won) {
    [523, 659, 784, 1046].forEach((f, i) => sfxTone('triangle', f, f, i === 3 ? 0.5 : 0.16, 0.24, i * 0.09));
  } else {
    [392, 349, 311, 261].forEach((f, i) => sfxTone('triangle', f, f, i === 3 ? 0.45 : 0.16, 0.2, i * 0.11));
  }
}

document.addEventListener('DOMContentLoaded', sfxSyncUi);
