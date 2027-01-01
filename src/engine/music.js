const MUSIC_STORAGE_KEY = 'bonkland.music';
let musicArena='classic';
const MUSIC_FILES = {lobby:'campfire-courtyard',get match(){return musicArena==='crater'?'ember-hop':'bouncewood'}};
function musicSetArena(id){musicArena=id==='crater'?'crater':'classic';}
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
  return musicVolume * (musicScene === 'match' ? [0.76,0.91,1][battleMix] : 1) * (musicPaused ? 0.3 : 1);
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
    battleFilter=sfxCtx.createBiquadFilter();
    battleFilter.type='lowpass';
    battleFilter.frequency.value=musicScene==='match'?6300:20000;
    battleFilter.Q.value=.45;
    track.preservesPitch=true;
    sfxCtx.createMediaElementSource(track).connect(battleFilter).connect(gain);
    gain.connect(sfxMaster);
    musicTrack = track;
    musicGain = gain;
    return true;
  } catch (_) {return false;}
}

function musicPlay() {
  if (!musicAllowed() || !musicTrack || musicActive !== MUSIC_FILES[musicScene] || musicPending || !musicTrack.paused) return;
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
  if (musicActive !== MUSIC_FILES[musicScene]) {
    musicStop();
    const format = musicTrack.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
    musicTrack.src = 'assets/music/' + MUSIC_FILES[musicScene] + '.' + format + '?v=dot-music01';
    musicActive = MUSIC_FILES[musicScene];
  }
  musicFade(musicTargetGain(),0.075);
  musicPlay();
}

function musicSync() {
  if (!musicAllowed()) {musicStop();return;}
  if (!musicEnsure()) return;
  if (musicActive === MUSIC_FILES[musicScene]) {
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
  battleMix=0;
  battleUpdate=-Infinity;
  if(musicTrack)musicTrack.playbackRate=1;
  if(battleFilter)battleFilter.frequency.setTargetAtTime(scene==='match'?6300:20000,sfxCtx.currentTime,.12);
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

let battleMix=0,battleUpdate=-Infinity,battleFilter=null
function updateBattleMusic(){
  if(!musicTrack||musicScene!=='match'||musicPaused||!musicAllowed())return
  const now=sfxCtx.currentTime
  if(now-battleUpdate<.12)return
  battleUpdate=now
  const ended=matchMode==='ffa'&&time>=360
  const intensity=!ended&&p.hp&&time-(battleRecord(p).combatAt??-Infinity)<4?(p.hp<maxHp(p)*.35?2:1):0
  if(battleMix!==intensity){
    battleMix=intensity
    battleFilter?.frequency.setTargetAtTime([6300,15500,19500][intensity],now,.38)
    musicFade(musicTargetGain(),.35)
  }
  const target=[1,1.055,1.1][intensity],delta=target-musicTrack.playbackRate
  if(Math.abs(delta)>.0001)musicTrack.playbackRate=Math.abs(delta)<.003?target:musicTrack.playbackRate+delta*.18
}
