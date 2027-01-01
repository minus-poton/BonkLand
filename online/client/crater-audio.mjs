const craterOnlineAudio=(()=>{
 const cues={
 "rage": [0.0,1.6],
 "step": [1.96,0.28],
 "run": [2.6,0.44],
 "bite": [3.4,0.4],
 "chew": [4.16,0.19],
 "struggle": [4.71,0.125],
 "release": [5.195,0.52],
 "tail": [6.075,0.41],
 "inhale": [6.845,1.48],
 "flame": [8.685,2.7],
 "rexHit": [11.745,0.28],
 "rexDeath": [12.385,1.679167],
 "warn": [14.424167,0.49],
 "fall": [15.274167,1.0],
 "meteor": [16.634167,0.96],
 "pool": [17.954167,1.84],
 "vent": [20.154167,1.45],
 "burn": [21.964167,0.29],
 "rockHit": [22.614167,0.28],
 "rock": [23.254167,0.56],
 "rumble": [24.174167,3.4],
 "shell": [27.934167,0.36],
 "spin": [28.654167,1.62],
 "bash": [30.634167,0.28],
 "turtleDeath": [31.274167,0.62],
 "eggHit": [32.254167,0.09],
 "egg": [32.704167,0.28],
 "eat": [33.344167,0.57],
 "deal": [34.274167,0.22],
 "cardHit": [34.854167,0.28],
 "shuffle": [35.494167,0.396],
 "choose": [36.250167,0.315],
 "heart": [36.925167,0.62],
 "diamond": [37.905167,0.45],
 "spade": [38.715167,0.5],
 "club": [39.575167,0.63],
 "appear": [40.565167,0.38],
 "king": [41.305167,0.62],
 "drop": [42.285167,0.299],
 "kingDeath": [42.944167,0.625],
 "boarHit": [43.929167,0.28],
 "boarDeath": [44.569167,0.9875],
 "hooves": [45.916667,2.33],
 "zone": [48.606667,0.81]
}
 let buffer,loading,retryAt=0,played=0
 const sources=new Set()
 function load(){
  if(!sfxCtx||buffer||loading||performance.now()<retryAt)return
  loading=fetch('assets/arena/encounters.wav?v=93299b5d313d').then(r=>{
   if(!r.ok)throw Error(r.status)
   return r.arrayBuffer()
  }).then(b=>sfxCtx.decodeAudioData(b)).then(b=>buffer=b).catch(e=>{
   retryAt=performance.now()+10000
   console.warn('Encounter SFX',e)
  }).finally(()=>loading=null)
 }
 function play(key,o,level=.56,ms=110,range=840){
  if(!sfxReady()||!p||!o||!cues[key]||pause)return
  if(!buffer){load();return}
  const dx=o.x-p.x,volume=level*Math.max(0,1-Math.hypot(dx,o.y-p.y)/range)
  if(!(volume>.015)||!sfxThrottle('arena-'+key+(o===p?'-local':''),ms))return
  const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
  src.buffer=buffer;gain.gain.value=volume
  src.connect(gain)
  if(sfxCtx.createStereoPanner){
   const pan=sfxCtx.createStereoPanner()
   pan.pan.value=clamp(dx/850,-.8,.8)
   gain.connect(pan).connect(sfxMaster)
  }else gain.connect(sfxMaster)
  sources.add(src)
  src.onended=()=>sources.delete(src)
  src.start(0,...cues[key]);played++
 }
 function stop(){for(const s of sources)try{s.stop()}catch{}sources.clear();played=0}
 return {load,play,stop,inspect:()=>({decoded:!!buffer,played,active:sources.size,muted:!sfxReady()})}
})()
export {craterOnlineAudio};
