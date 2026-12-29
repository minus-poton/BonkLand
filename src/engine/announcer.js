const announcerPaths = {
  'DOUBLE KILL': 'double-kill.wav',
  'TRIPLE KILL': 'triple-kill.wav',
  'RAMPAGE': 'rampage.wav'
};
const announcerBuffers = new Map(), announcerLoads = new Map();
let announcerContext = null;
let announcerSource = null;
let announcerGain = null;
let announcerLastBanner = null;
let announcerRampagePlayed = false;

function announcerWarm() {
  if (!sfxCtx || sfxMuted || sfxVolume <= .001 || !sfxCtx.decodeAudioData) return;
  const context = sfxCtx;
  if(announcerContext!==context){
    announcerContext=context;
    announcerBuffers.clear();
    announcerLoads.clear();
  }
  for (const [key,file] of Object.entries(announcerPaths)) {
    let job=announcerLoads.get(key);
    if(!job){job={attempts:0,pending:false,retryAt:0};announcerLoads.set(key,job);}
    if(announcerBuffers.has(key)||job.pending||job.attempts>=2||performance.now()<job.retryAt)continue;
    job.pending=true;job.attempts++;
    Promise.resolve().then(()=>fetch('assets/announcer/' + file + '?v=voicebosch01'))
    .then(response => {
      if(!response.ok)throw Error(file);
      return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).then(buffer=>{
      if(!buffer)throw Error(file);
      if(announcerContext===context)announcerBuffers.set(key,buffer);
    }).catch(()=>{job.retryAt=performance.now()+1000;}).finally(()=>{job.pending=false;});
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
  const cue = announcerCue(call);
  if(!cue||!sfxReady()||document.hidden)return false;
  if(announcerContext!==sfxCtx||!announcerBuffers.has(cue))announcerWarm();
  const buffer=announcerBuffers.get(cue);
  if(!buffer)return false;
  announcerStop();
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
