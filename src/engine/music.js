const MUSIC_STORAGE_KEY = 'bonkland.music';
const MUSIC_FILES = {lobby:'campfire-courtyard',match:'bouncewood'};
let musicVolume = 0.45, musicScene = 'lobby', musicPaused = false;
let musicUnlocked = false, musicTrack = null, musicGain = null;
let musicActive = null, musicSwitch = null, musicPending = false, musicAttempt = 0;

try {
  const stored = localStorage.getItem(MUSIC_STORAGE_KEY);
  if(stored !== null && Number.isFinite(Number(stored))) musicVolume = Math.max(0,Math.min(1,Number(stored)));
} catch (_) {}

function musicAllowed() {
  return musicUnlocked && Boolean(MUSIC_FILES[musicScene]) && !document.hidden && !sfxMuted && sfxVolume > 0.001 && musicVolume > 0.001;
}

function musicTargetGain() {
  return musicVolume * (musicScene === 'match' ? 0.82 : 1) * (musicPaused ? 0.3 : 1);
}

function musicFade(target, seconds=0.035) {
  if (!musicGain || !sfxCtx) return;
  const param = musicGain.gain, now = sfxCtx.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(target,now,seconds);
}

function musicCancelSwitch() {
  if (musicSwitch !== null) clearTimeout(musicSwitch);
  musicSwitch = null;
}

function musicStop() {
  musicCancelSwitch();
  musicFade(0,0.015);
  if(musicTrack) musicTrack.pause();
  ++musicAttempt;
  musicPending = false;
}

function musicEnsure() {
  if (musicTrack) return true;
  if (!sfxCtx || !sfxMaster || !sfxCtx.createMediaElementSource) return false;
  try {
    const track = new Audio();
    track.loop = true;
    track.preload = 'none';
    const gain = sfxCtx.createGain();
    gain.gain.value = 0;
    sfxCtx.createMediaElementSource(track).connect(gain);
    gain.connect(sfxMaster);
    musicTrack = track;
    musicGain = gain;
    return true;
  } catch (_) {return false;}
}

function musicPlay() {
  if (!musicAllowed() || !musicTrack || musicActive !== musicScene || musicPending || !musicTrack.paused) return;
  const attempt = ++musicAttempt;
  musicPending = true;
  try {
    Promise.resolve(musicTrack.play()).then(() => {
      if (attempt !== musicAttempt) return;
      musicPending = false;
      if (!musicAllowed()) musicStop();
    }).catch(() => {
      if (attempt === musicAttempt) musicPending = false;
    });
  } catch (_) {musicPending = false;}
}

function musicLoadDesired() {
  musicCancelSwitch();
  if (!musicAllowed() || !musicTrack) {musicStop();return;}
  if (musicActive !== musicScene) {
    musicStop();
    const format = musicTrack.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
    musicTrack.src = 'assets/music/' + MUSIC_FILES[musicScene] + '.' + format + '?v=dot-music01';
    musicActive = musicScene;
  }
  musicFade(musicTargetGain(),0.075);
  musicPlay();
}

function musicSync() {
  if (!musicAllowed()) {musicStop();return;}
  if (!musicEnsure()) return;
  if (musicActive === musicScene) {
    musicCancelSwitch();
    musicFade(musicTargetGain(),0.045);
    musicPlay();
  } else if (musicTrack.paused) {
    musicLoadDesired();
  } else if (musicSwitch === null) {
    musicFade(0,0.025);
    musicSwitch = setTimeout(musicLoadDesired,130);
  }
}

function musicSetScene(scene) {
  if (musicScene !== scene) {
    musicScene = scene;
    musicPaused = false;
  }
  if (!MUSIC_FILES[scene]) {
    musicStop();
    musicActive = null;
    return;
  }
  musicSync();
}

function musicSetPaused(value) {
  if (musicPaused === Boolean(value)) return;
  musicPaused = Boolean(value);
  musicSync();
}

function musicSetVolume(value) {
  if (!Number.isFinite(value)) return;
  musicVolume = Math.max(0,Math.min(1,value));
  try {localStorage.setItem(MUSIC_STORAGE_KEY,String(musicVolume));} catch (_) {}
  musicSync();
}

function musicUnlock(event) {
  if (event.isTrusted === false) return;
  if (musicUnlocked && musicTrack && (!musicTrack.paused || musicPending)) return;
  musicUnlocked = true;
  sfxUnlock();
  if(musicSwitch === null) musicSync();
}

for (const type of ['pointerdown','keydown','click','touchend']) {
  window.addEventListener(type,musicUnlock,{passive:true,capture:true});
}
document.addEventListener('visibilitychange',musicSync);
window.addEventListener('pagehide',musicStop);
window.addEventListener('pageshow',musicSync);
