const announcerPaths = {
  'DOUBLE KILL': 'double-kill.wav',
  'TRIPLE KILL': 'triple-kill.wav',
  'RAMPAGE': 'rampage.wav'
};
const announcerBytes = new Map(Object.entries(announcerPaths).map(([key,file]) => [key,
  fetch('assets/announcer/' + file + '?v=voicebosch01').then(response => {
    if (!response.ok) throw new Error('Voice load failed');
    return response.arrayBuffer();
  }).catch(() => null)
]));
const announcerBuffers = new Map();
let announcerContext = null;
let announcerSource = null;
let announcerGain = null;
let announcerLastBanner = null;
let announcerRampagePlayed = false;

function announcerWarm() {
  if (!sfxCtx || announcerContext === sfxCtx || !sfxCtx.decodeAudioData) return;
  const context = sfxCtx;
  announcerContext = context;
  announcerBuffers.clear();
  for (const [key,bytes] of announcerBytes) {
    bytes.then(data => data && context.decodeAudioData(data.slice(0))).then(buffer => {
      if (buffer && announcerContext === context) announcerBuffers.set(key, buffer);
    }).catch(() => {});
  }
}

function announcerStop() {
  if (announcerSource) {
    try { announcerSource.stop(); } catch (_) {}
    announcerSource = null;
  }
  if (announcerGain) {
    try { announcerGain.disconnect(); } catch (_) {}
    announcerGain = null;
  }
}

function announcerReset() {
  announcerStop();
  announcerLastBanner = null;
  announcerRampagePlayed = false;
}

function announcerCue(call) {
  if (!call) return null;
  if (call.title === 'DOUBLE KILL' && call.multi === 2) return call.title;
  if (call.title === 'TRIPLE KILL' && call.multi === 3) return call.title;
  if (call.title === 'RAMPAGE' && call.multi === 1 && call.streak >= 5 && !call.shutdown && !announcerRampagePlayed) return call.title;
  return null;
}

function announcerPlay(call) {
  if (!call || call === announcerLastBanner) return false;
  announcerLastBanner = call;
  announcerStop();
  const cue = announcerCue(call), buffer = announcerBuffers.get(cue);
  if (!buffer || !sfxReady() || document.hidden) return false;
  try {
    const source = sfxCtx.createBufferSource(), gain = sfxCtx.createGain();
    source.buffer = buffer;
    gain.gain.value = .85;
    source.connect(gain).connect(sfxMaster);
    announcerSource = source;
    announcerGain = gain;
    source.onended = () => {
      if (announcerSource === source) {
        announcerSource = null;
        announcerGain = null;
      }
      try { gain.disconnect(); } catch (_) {}
    };
    source.start(sfxCtx.currentTime);
    if (cue === 'RAMPAGE') announcerRampagePlayed = true;
    return true;
  } catch (_) {
    announcerStop();
    return false;
  }
}

document.addEventListener('visibilitychange', () => { if (document.hidden) announcerStop(); });
window.addEventListener('pagehide', announcerStop);
