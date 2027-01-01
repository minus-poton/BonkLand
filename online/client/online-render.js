/* Native BONKLAND art and HUD, driven exclusively by an authoritative public frame.
 * No offline match loop, bot, local hit, pickup, XP, fog, RNG or cooldown simulation.
 */
'use strict';
let matchMode='ffa',touchActive=false,touchRanksHeld=false,touchMoveVector=[0,0],touchAimAngle=null;
let effectsMode=1,resolutionDirty=true,frameSeconds=0,frameCount=0,slowSeconds=0,fastSeconds=0;
const defaultBindings={up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],attack:['KeyJ','Numpad1'],item:['KeyK','Numpad2'],dash:['ShiftLeft','Space','KeyL','Numpad3'],standings:['Tab'],skill1:['KeyQ'],skill2:['KeyE'],pick1:['Digit1'],pick2:['Digit2'],pick3:['Digit3']};
let binds=structuredClone(defaultBindings);
try{const saved=JSON.parse(localStorage.getItem('bonkland.keys')||'null');if(saved&&Object.keys(binds).every(k=>Array.isArray(saved[k])&&saved[k].every(v=>typeof v==='string')))binds=saved}catch{}
const held=id=>binds[id]?.some(k=>keys[k])||false;
const keyName=k=>String(k||'').replace(/^Key|^Digit/,'');
const onlineActors=new Map(), onlineProjectiles=new Map();
const onlineRankCache=[null,null];
let onlineFrame=null,onlinePrevious=null,onlineArrival=0,onlineLoadGen=0,onlineArtReady=false,onlineRenderId=0,onlineLastRender=0,onlineHudKey='',onlineOfferKey='',onlineSkillKey='',onlineRenderError=null,onlineRoster=new Map();
let onlineCraterAbort=null;
let onlineCraterLayer=null,onlineCraterMap=null,onlineCraterFrame=null,onlineCraterAudio=null;
let onlineTransport=null,onlineAttack=false,onlinePointer=false,onlineLastIntent=null,onlineEventSeq=0;
const onlinePlayback={tracks:new Map(),shots:new Map(),bombs:new Map(),blades:new Map(),neutral:new Map(),craterActors:new Map(),craterMeteors:new Map(),ropes:new Map(),completed:new Map(),lastShot:new Map(),actionCues:[],latest:null,arrival:0,cursor:null,lastPaint:null,period:1/15,jitter:0,intervals:[],renderIntervals:[],underruns:0};
function onlinePlaybackReset(){
 onlinePlayback.tracks.clear();onlinePlayback.shots.clear();onlinePlayback.bombs.clear();onlinePlayback.blades.clear();onlinePlayback.neutral.clear();onlinePlayback.craterActors.clear();onlinePlayback.craterMeteors.clear();onlinePlayback.ropes.clear();onlinePlayback.completed.clear();onlinePlayback.lastShot.clear();onlinePlayback.actionCues.length=0;onlinePlayback.latest=onlinePlayback.cursor=onlinePlayback.lastPaint=null;onlinePlayback.arrival=0;onlinePlayback.period=1/15;onlinePlayback.jitter=0;onlinePlayback.intervals=[];onlinePlayback.renderIntervals=[];onlinePlayback.underruns=0;
}
function onlineAppendTracks(tracks,values,t,actor){
 const ids=new Set();
 for(const v of values){
  ids.add(v.id);let samples=tracks.get(v.id);const prev=samples?.at(-1);
  const broken=!prev||Math.hypot(v.x-prev.v.x,v.y-prev.v.y)>(actor?170:350)||actor&&(prev.v.life!==v.life||prev.v.form!==v.form||Boolean(prev.v.hp)!==Boolean(v.hp)||v.visual?.blinkAt!=null&&prev.v.visual?.blinkAt!==v.visual.blinkAt);
  if(broken){samples=[];tracks.set(v.id,samples)}
  else if(prev.t===t)samples.pop();
  samples.push({t,v});while(samples.length>8)samples.shift();
 }
 for(const id of tracks.keys())if(!ids.has(id))tracks.delete(id);
}
function onlinePlaybackFrame(frame,arrival,events=[]){
 const t=frame.time,b=onlinePlayback,previous=b.latest;
 if(previous!==null&&t<previous){onlinePlaybackReset()}
 if(b.latest!==null&&t>b.latest){
  const gap=t-b.latest,network=Math.max(0,(arrival-b.arrival)/1000);
  if(gap<=.25){b.period=clamp(b.period*.9+gap*.1,.035,.13);b.jitter=clamp(b.jitter*.85+Math.abs(network-gap)*.15,0,.10)}
  b.intervals.push(network*1000);if(b.intervals.length>240)b.intervals.shift();
 }
 b.latest=t;b.arrival=arrival;
 if(b.cursor===null)b.cursor=t;
 onlineAppendTracks(b.tracks,[frame.self,...frame.actors],t,true);
 onlineAppendTracks(b.shots,frame.projectiles,t,false);
 onlineAppendTracks(b.bombs,(frame.items||[]).filter(v=>v.kind===3),t,false);
 onlineAppendTracks(b.blades,frame.blades||[],t,false);
 onlineAppendTracks(b.neutral,(frame.neutral||[]).filter(v=>v.kind!=='fruit-tree'),t,false);
 onlineAppendTracks(b.craterActors,frame.craterActors||[],t,false);
 onlineAppendTracks(b.craterMeteors,frame.craterMeteors||[],t,false);
 onlineAppendTracks(b.ropes,frame.ropes||[],t,false);
 for(const e of events)if(e.kind==='shortFlight'&&typeof e.oid==='string'&&e.move&&[e.start,e.at,e.sx,e.sy,e.x,e.y,e.initial,e.remaining,e.angle].every(Number.isFinite)&&e.at>=e.start&&e.at-e.start<=.161&&e.at<=t+.001&&t-e.at<=.22&&b.cursor-e.at<=.12&&!b.shots.has(e.oid)){
  const last=b.lastShot.get(e.oid),distance=Math.hypot(e.x-e.sx,e.y-e.sy);
  const observed=last?clamp(((last.x-e.sx)*(e.x-e.sx)+(last.y-e.sy)*(e.y-e.sy))/Math.max(.0001,distance*distance),0,1):0;
  const start=Math.max(e.start,b.cursor),from=Math.max(observed,clamp((start-e.start)/Math.max(.0001,e.at-e.start),0,1));
  // Late arrivals replay only the unshown, confirmed segment, for at most 50ms.
  // Do not move backwards through earlier observed positions or invent a hit path.
  const late=e.at-start<.034;
  const u=late?observed:from;
  if(u<.999)b.completed.set(e.oid,{...e,deadline:arrival+180,drawStart:start,drawEnd:late?start+clamp((e.at-e.start)*(1-u),.034,.05):e.at,from:u});
 }
 for(const [id,e] of b.completed)if(e.drawEnd<b.cursor-.001||b.shots.has(id))b.completed.delete(id);
 for(const id of b.lastShot.keys())if(!b.shots.has(id))b.lastShot.delete(id);
 while(b.completed.size>64)b.completed.delete(b.completed.keys().next().value);
}
function onlinePlaybackStep(ms){
 const b=onlinePlayback;if(b.latest===null)return 0;
 const raw=b.lastPaint===null?0:Math.max(0,(ms-b.lastPaint)/1000);b.lastPaint=ms;
 if(raw>0&&raw<1){b.renderIntervals.push(raw*1000);if(b.renderIntervals.length>240)b.renderIntervals.shift()}
 const delay=clamp(b.period+Math.max(.012,b.jitter*1.5),.065,.125);
 const age=Math.max(0,(ms-b.arrival)/1000),target=Math.min(b.latest,b.latest+Math.min(age,delay)-delay);
 if(raw>.5||b.latest-b.cursor>.20)b.cursor=Math.min(b.latest,Math.max(b.cursor,target));
 else if(raw>0){const pace=clamp(1+(target-b.cursor)*5,.88,1.15),next=b.cursor+raw*pace;if(next>b.latest&&b.cursor>=b.latest-.0001)b.underruns++;b.cursor=Math.min(b.latest,next)}
 return b.cursor;
}
function onlineTrackPair(samples,t){
 if(!samples?.length)return null;
 let a=samples[0],z=samples.at(-1);
 if(t<=a.t)return {a:a.v,z:a.v,f:0,at:a.t,zt:a.t};
 for(let i=1;i<samples.length;i++)if(samples[i].t>=t){a=samples[i-1];z=samples[i];return {a:a.v,z:z.v,f:clamp((t-a.t)/Math.max(.001,z.t-a.t),0,1),at:a.t,zt:z.t}}
 return {a:z.v,z:z.v,f:0,at:z.t,zt:z.t};
}
// Render an action on the same delayed, confirmed clock as its body and projectiles.
// For a snapshot transition use the server's action start, not packet arrival.
function onlinePoseMove(q,v){
 const key=v.move?.key||'',index=key==='Q'?0:key==='E'?1:-1;
 const base=v.move&&(index>=0?q.profile.heroClass.skills[index]:basicKit(q)[Math.max(0,v.act-2)]);
 const m=v.move?{duration:.5,impact:.2,range:0,arc:0,...base,...v.move}:null;
 q.basicMove=m&&/^A[123]$/.test(key)?m:null;q.activeMove=m&&!q.basicMove?m:null;
 if(q.activeMove?.lance)q.activeMove.carried=new Set((v.visual?.carriedVisible||[]).map(id=>onlineActors.get(id)).filter(Boolean));
 q.hit=!!v.move?.hit;
}
function onlinePresentActor(q,v,t){
 const pair=onlineTrackPair(onlinePlayback.tracks.get(v.id),t);if(!pair)return;
 const {a,z,f}=pair,lerp=(x,y)=>x+(y-x)*f;
 q.x=lerp(a.x,z.x);q.y=lerp(a.y,z.y);
 const same=a.actionId===z.actionId&&a.act===z.act;
 // If a new action began between two packets, retain the preceding action up to
 // its actual transition time. The first visible sample never predicts an action.
 const transition=Number.isFinite(z.since)?z.since:Infinity;
 const pose=same?(f<1?a:z):t>=transition?z:a;
 q.a=same?a.a+Math.atan2(Math.sin(z.a-a.a),Math.cos(z.a-a.a))*f:pose.a;
 const elapsed=same?lerp(a.t,z.t):Number.isFinite(pose.since)?Math.max(0,t-pose.since):pose.t;
 q.t=pose.act===1||pose.act===7?elapsed:Math.min(Math.max(0,Number.isFinite(pose.dur)?pose.dur:elapsed),elapsed);
 if(Number.isFinite(a.stride)&&Number.isFinite(z.stride))q.stride=lerp(a.stride,z.stride);
 if(Number.isFinite(a.walkBlend)&&Number.isFinite(z.walkBlend))q.walkBlend=lerp(a.walkBlend,z.walkBlend);
 if(Number.isFinite(pose.act)){
  q.act=pose.act;q.dur=pose.dur;q.moving=pose.moving;
  for(const field of ['dir','dashDistance','stompDashT','stompDashDur','stompDashA']){
   const x=a[field],y=z[field];q[field]=same&&Number.isFinite(x)&&Number.isFinite(y)?lerp(x,y):pose[field]??0;
  }
  // Only presentation fields are selected; HP, status, privacy, input, actionId
  // and HUD remain latest-authoritative. Rebuild the move only on pose changes.
  if(q.profile&&(q.onlinePose!==pose||q.onlinePoseHit!==!!pose.move?.hit)){
   onlinePoseMove(q,pose);q.onlinePose=pose;q.onlinePoseHit=!!pose.move?.hit;
  }
 }
}
function onlineCompletedFlights(t,ms){
 const out=[];
 for(const [id,e] of onlinePlayback.completed){
  if(t>e.drawEnd||Number.isFinite(ms)&&ms>e.deadline){onlinePlayback.completed.delete(id);continue}
  if(t<e.drawStart||onlinePlayback.shots.has(id))continue;
  const u=e.from+(1-e.from)*clamp((t-e.drawStart)/Math.max(.0001,e.drawEnd-e.drawStart),0,1),x=e.sx+(e.x-e.sx)*u,y=e.sy+(e.y-e.sy)*u;
  out.push({...e,id,x,y,remaining:e.initial+(e.remaining-e.initial)*u,trail:[{x:e.sx,y:e.sy},{x,y}]});
 }
 return out;
}
function onlineProjectilePose(x,z,f,at,zt,t){
 let px=x.x+(z.x-x.x)*f,py=x.y+(z.y-x.y)*f,angle=x.angle+Math.atan2(Math.sin(z.angle-x.angle),Math.cos(z.angle-x.angle))*f,remaining=x.remaining+(z.remaining-x.remaining)*f,returning=!!(f<1?x.returning:z.returning);
 if(!x.returning&&z.returning&&zt>at&&[x.speed,z.speed,x.remaining,z.remaining,z.move?.projectileRange].every(Number.isFinite)&&Math.min(x.speed,z.speed)>0){
  // A confirmed returning wave resets remaining range and flips phase. Public
  // range/remaining gives distance traveled backwards since the actual turn.
  const initial=z.move.projectileRange*(z.move.wind?2:1),back=initial-z.remaining,span=zt-at;
  if(back>=-.001&&back<=z.speed*span+.001){
   const turn=clamp(zt-back/z.speed,at,zt),before=t<turn,out=Math.min(x.remaining,x.speed*(turn-at));
   const tx=x.x+Math.cos(x.angle)*out,ty=x.y+Math.sin(x.angle)*out,bx=z.x-Math.cos(z.angle)*back,by=z.y-Math.sin(z.angle)*back;
   const u=before?clamp((t-at)/Math.max(.0001,turn-at),0,1):clamp((t-turn)/Math.max(.0001,zt-turn),0,1);
   // Only reconstruct the turnaround when both received trajectories agree.
   // For curved/ambiguous return paths, stay on the confirmed endpoint chord.
   if(Math.hypot(tx-bx,ty-by)<.1){px=before?x.x+(tx-x.x)*u:tx+(z.x-tx)*u;py=before?x.y+(ty-x.y)*u:ty+(z.y-ty)*u}
   returning=!before;angle=before?x.angle:z.angle;remaining=before?Math.max(0,x.remaining-out*u):initial-back*u;
  }
 }
 return {x:px,y:py,angle,remaining,returning};
}
function onlinePresentProjectiles(t){
 const visible=[];
 for(const a of arrows){const samples=onlinePlayback.shots.get(a.id),pair=onlineTrackPair(samples,t);if(!pair||t<samples[0].t||samples.length===1&&t-samples[0].t>.020)continue;visible.push(a);const {a:x,z,f,at,zt}=pair,pose=onlineProjectilePose(x,z,f,at,zt,t);a.x=pose.x;a.y=pose.y;a.returning=pose.returning;if(Number.isFinite(pose.remaining))a.remaining=pose.remaining;if(Number.isFinite(pose.angle)){a.angle=pose.angle;a.dx=Math.cos(a.angle);a.dy=Math.sin(a.angle)}if(Number.isFinite(x.visualY)&&Number.isFinite(z.visualY))a.visualY=x.visualY+(z.visualY-x.visualY)*f;if(a.vine){a.vine.x=a.x;a.vine.y=a.y;a.vine.visualY=a.visualY}if(a.trail){a.trail.length=0;for(const sample of samples)if(sample.t<t&&!!sample.v.returning===pose.returning)a.trail.push(sample.v);a.trail.push({x:a.x,y:a.y})}onlinePlayback.lastShot.set(a.id,{x:a.x,y:a.y})}
 return visible;
}
function onlinePresentBombs(values,t){
 if(!values.some(v=>v.kind===3&&v.air))return values;
 return values.map(v=>{
  if(v.kind!==3||!v.air)return v;
  const pair=onlineTrackPair(onlinePlayback.bombs.get(v.id),t);
  if(!pair)return v;
  const {a,z,f,at,zt}=pair;
  if(a===z||!z.air)return a;
  // Air phases are discrete: pickup/priming/redirect restarts the flight clock.
  // Never blend age across a reset, as that creates a false mid-flight jump.
  const changed=!a.air||a.primed!==z.primed||a.speed!==z.speed||a.angle!==z.angle||a.flight!==z.flight||a.age+(zt-at)>z.age+.001;
  if(changed){
   const turn=clamp(zt-z.age,at,zt),after=t>=turn;
   const phase=after?z:a;
   if(t>=zt)return z;
   const u=!a.air||a.primed||a.speed===0?(after?clamp((t-turn)/Math.max(.0001,zt-turn),0,1):0):f;
   const m={...phase,x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u};
   if(a.air&&!a.primed&&a.speed>0&&turn>at&&turn<zt){
    const px=a.x+Math.cos(a.angle)*a.speed*(turn-at),py=a.y+Math.sin(a.angle)*a.speed*(turn-at);
    const qx=z.x-Math.cos(z.angle)*z.speed*(zt-turn),qy=z.y-Math.sin(z.angle)*z.speed*(zt-turn);
    // A turn point is usable only when both public trajectories agree.
    // Against a wall or an ambiguous gap, retain the observed endpoint chord.
    if(Math.hypot(px-qx,py-qy)<=.25){
     const x=(px+qx)/2,y=(py+qy)/2,k=after?clamp((t-turn)/(zt-turn),0,1):clamp((t-at)/(turn-at),0,1);
     m.x=after?x+(z.x-x)*k:a.x+(x-a.x)*k;m.y=after?y+(z.y-y)*k:a.y+(y-a.y)*k;
    }
   }
   if(phase.air)m.age=after?Math.max(0,z.age-(zt-t)):Math.min(a.flight,a.age+Math.max(0,t-at));
   return m;
  }
  return {...z,x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f,age:a.age+(z.age-a.age)*f};
 });
}
function onlinePresentBlades(values,t){
 return values.map(v=>{
  const pair=onlineTrackPair(onlinePlayback.blades.get(v.id),t);
  if(!pair)return v;
  const {a,z,f}=pair;
  return {...z,x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f,travel:a.travel+(z.travel-a.travel)*f};
 });
}
// Bosses and rope endpoints are world entities too. Keep only today's visible
// IDs, and sample confirmed points on the same clock as actors.
function onlinePresentNeutral(values,t){
 return values.map(v=>{
  const pair=onlineTrackPair(onlinePlayback.neutral.get(v.id),t);
  const fruits=v.fruit?.filter(f=>f.start<=t);
  if(!pair)return fruits&&fruits.length!==v.fruit.length?{...v,fruit:fruits}:v;
  const {a,z,f}=pair,pose=a.state===z.state||t>=z.t?z:a;
  return {...v,x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f,a:a.a+Math.atan2(Math.sin(z.a-a.a),Math.cos(z.a-a.a))*f,state:pose.state,t:pose.t,until:pose.until,fruit:fruits||[]};
 });
}
function onlinePresentRopes(values,t){
 return values.map(v=>{
  const pair=onlineTrackPair(onlinePlayback.ropes.get(v.id),t);if(!pair)return v;
  const {a,z,f}=pair,m={...v};
  for(const k of ['x','y','sx','sy','visualY'])if(Number.isFinite(a[k])&&Number.isFinite(z[k]))m[k]=a[k]+(z[k]-a[k])*f;
  return m;
 });
}
function onlineMotionStats(){
 const percentile=(v,q)=>v.length?v.slice().sort((a,b)=>a-b)[Math.floor((v.length-1)*q)]:null,b=onlinePlayback;
 return {renderSamples:b.renderIntervals.length,renderMedianMs:percentile(b.renderIntervals,.5),renderP95Ms:percentile(b.renderIntervals,.95),snapshotSamples:b.intervals.length,snapshotMedianMs:percentile(b.intervals,.5),snapshotP95Ms:percentile(b.intervals,.95),visualDelayMs:b.latest===null||b.cursor===null?null:Math.round((b.latest-b.cursor)*1000),jitterMs:Math.round(b.jitter*1000),underruns:b.underruns};
}
const onlineEl=id=>document.getElementById(id);
function onlineLabels(){const labels={move:'WASD',attack:keyName(binds.attack[0]),dash:keyName(binds.dash[0]),item:'Chuột phải',standings:keyName(binds.standings[0]),skills:'Q E'};for(const el of document.querySelectorAll('[data-hint]'))el.textContent=labels[el.dataset.hint]||''}
const onlineForms=Object.fromEntries(Object.entries(druidHero.forms).map(([id,form])=>[id,{...druidHero,...form}]));
const onlineClass=id=>heroClasses[id]||onlineForms[id]||heroClasses.frontliner;
function setEffects(mode){effectsMode=mode;particleStride=mode===2?3:1;resolutionDirty=true;frameSeconds=frameCount=slowSeconds=fastSeconds=0}
function fitArenaResolution(){const displayWidth=c.clientWidth*(devicePixelRatio||1),width=particleStride===3&&displayWidth>0?clamp(Math.ceil(displayWidth/60)*60,900,1200):1200;if(c.width!==width){c.width=width;c.height=width*2/3}resolutionDirty=false}
window.addEventListener('resize',()=>resolutionDirty=true);
function onlineResetCanvas(){if(resolutionDirty)fitArenaResolution();if(typeof g.reset==='function')g.reset();else{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.setLineDash([]);g.clearRect(0,0,c.width,c.height)}g.fillStyle='#83bd38';g.fillRect(0,0,c.width,c.height);if(c.width!==1200)g.scale(c.width/1200,c.height/800)}
function onlineResetView(){
 onlineForestVisual.reset();
 onlineChatReset();
 onlineCraterAbort?.abort();onlineCraterAbort=null;onlineCraterLayer?.dispose();
 onlineCraterAudio?.stop();onlineCraterLayer=onlineCraterMap=onlineCraterFrame=onlineCraterAudio=null;
 ++onlineLoadGen;cancelAnimationFrame(onlineRenderId);onlineRenderId=0;onlineArtReady=false;ready=false;onlineFrame=onlinePrevious=null;onlinePlaybackReset();onlineRankCache.fill(null);onlineRenderError=null;onlineActors.clear();onlineProjectiles.clear();onlineRoster.clear();keys={};onlineAttack=false;onlinePointer=false;onlineLastIntent=null;onlineEventSeq=0;
 units=[];p=b=null;profiles=[];loot.length=0;items=[];arrows.length=0;poisonSeeds.length=0;quakeZones.length=0;bursts=[];fx=[];resetVfx();windArt.reset();pirateArt.reset();jackpot.reset();wild.silence();onlineHudKey=onlineOfferKey=onlineSkillKey='';if(typeof announcerReset==='function')announcerReset();ui.choose.hidden=true;ui.notice.textContent='';ui.endActions.hidden=true;onlineEl('onlineResult')?.remove();onlineLastRender=0;
}
async function onlineBoot(msg){
 onlineResetView();const gen=onlineLoadGen;
 if(msg.map?.version!==2||msg.map.w!==W||msg.map.h!==H||msg.map.tile!==T||msg.map.terrain?.length!==tiles.length)throw Error('map/build mismatch');
 onlineRoster=new Map(msg.roster.map(r=>[r.id,r]));tiles.set(msg.map.terrain);left=topRow=0;time=0;matchWall=0;floorLeft=-1;
 onlineEl('onlineLobby').hidden=true;gameScreen.hidden=false;gameScreen.focus();
 score.textContent='Đang tải hình và đấu trường…';onlineEl('matchHero').textContent=onlineClass(onlineRoster.get(msg.self)?.hero).name;
 for(const id of ['practiceLvl','practiceCd','practiceSetup','ai','reset','changeHero','touchPause','touchRanks','touchFullscreen','pauseOverlay','endReplay','endHero'])onlineEl(id).hidden=true;
 resolutionDirty=true;
 const roster=[...new Set(msg.roster.map(r=>onlineClass(r.hero)))];
 // Prepare the original sprite and arena assets once, including Druid forms.
 await Promise.all([prepareArena('ffa',roster,n=>{if(gen===onlineLoadGen)score.textContent='Đang tải tướng '+n+'%'},()=>gen!==onlineLoadGen),msg.map.mapId==='crater'?null:onlineForestVisual.prepare()]);
 if(gen!==onlineLoadGen)return;
 if(msg.map.mapId==='crater'){
  const [{createCraterLayer},{createCraterFrameAdapter}]=await Promise.all([import('./crater-layer.mjs'),import('../shared/crater-projection.mjs')]);
  if(gen!==onlineLoadGen)return;
  onlineCraterAbort=new AbortController();
  const layer=await createCraterLayer(g,msg.map,onlineCraterAbort.signal);
  if(gen!==onlineLoadGen||!layer){layer?.dispose();return;}
  onlineCraterMap=msg.map;onlineCraterLayer=layer;onlineCraterFrame=createCraterFrameAdapter(msg.map);
 }
 const {craterOnlineAudio}=await import('./crater-audio.mjs');
 if(gen!==onlineLoadGen)return;
 onlineCraterAudio=craterOnlineAudio;onlineCraterAudio.load();musicSetArena(msg.map.mapId);
 mapTerrain();
 if(onlineCraterLayer){const ctx=radar.getContext('2d'),im=ctx.createImageData(W,H),wall=[166,121,186,255],bush=[211,104,64,255],ground=[77,63,68,255];for(let i=0;i<tiles.length;i++)im.data.set(tiles[i]===6?wall:tiles[i]===5?bush:ground,i*4);ctx.putImageData(im,0,0)}
 onlineArtReady=true;ready=true;if(onlineTransport?.phase==='playing')onlineChatStatus('playing');matchEndSfxPlayed=false;warmMatchAudio(roster);if(typeof musicSetScene==='function')musicSetScene('match');
 if(onlineEl('onlineLobby').dataset.phase==='preparing'){score.textContent='Sẵn sàng · Chờ các đấu sĩ khác';onlineEl('olSignal').textContent='Đã tải xong'}
 if(onlineFrame)onlineApplyFrame(onlineFrame,[]);
 onlineRenderId=requestAnimationFrame(onlinePaint);
}
function onlineCloneActor(v,row){
 const prev=onlineActors.get(v.id);
 const pf=makeProfile(onlineClass(v.hero));
 Object.assign(pf,{level:v.level,activeForm:v.form||null,xp:v.xp||0,reserveXp:v.reserveXp||0,kills:row?.kills||0,deaths:row?.deaths||0,assists:row?.assists||0,skills:v.skills?.slice()||[],skillReady:v.ready?.slice()||[0,0]});
 if(v.status?.cycloneArmor&&!pf.skills.includes('cyclone_armor'))pf.skills.push('cyclone_armor');
 if(v.status?.spinPull&&!pf.skills.includes('jungle_spin_pull'))pf.skills.push('jungle_spin_pull');
 const q=unit(v.x,pf);
 Object.assign(q,v,v.status||{},v.visual||{},{profile:pf,netId:v.id,netName:row?.name||onlineRoster.get(v.id)?.name||'Đấu sĩ',netVisible:true,netScale:v.scale,netMaxHp:v.maxHp,netStamina:v.maxStamina,netLead:v.lead,netStatus:v.status||{},dead:v.respawnAt??Infinity,held:v.held??null,heldNext:v.heldNext??null});
 q.venom=v.venom?[]:null;q.bleed=v.bleed?[]:null;
 if(v.move){const key=v.move.key||'',index=key==='Q'?0:key==='E'?1:-1;
  const base=index>=0?pf.heroClass.skills[index]:basicKit(q)[Math.max(0,q.act-2)];
  const m={duration:.5,impact:.2,range:0,arc:0,...base,...v.move};
  if(/^A[123]$/.test(key))q.basicMove=m;else q.activeMove=m;q.hit=!!v.move.hit;
 }
 if(v.visual?.markX!=null)q.ninjaMark={x:v.visual.markX,y:v.visual.markY,start:v.visual.markStart,angle:v.visual.markAngle,landed:v.visual.landed,token:q.contacts};
 if(v.visual?.blinkAt!=null)q.pokerBlinkFrom={at:v.visual.blinkAt,x:v.visual.blinkX,y:v.visual.blinkY};
 if(v.visual?.lastShotAt!=null)q.pokerHeartVolley={start:Number.isFinite(v.visual.pokerHeartSpeedUntil)?v.visual.pokerHeartSpeedUntil-.75:Math.max(0,v.visual.lastShotAt),lastShotAt:v.visual.lastShotAt,shotAngle:v.visual.shotAngle};
 if(v.visual?.shownSuit)q.pokerPick={until:v.visual.pickingUntil,start:v.visual.pickingUntil-9,pool:[v.visual.shownSuit]};
 if(v.visual?.leapStart!=null)q.pokerLeap={start:v.visual.leapStart,dur:v.visual.leapDur};
 if(v.visual?.guardAt!=null)q.guard777={at:v.visual.guardAt,kind:v.visual.guardKind};
 if(v.visual?.buffAt!=null)q.buff777={at:v.visual.buffAt,id:v.visual.buffKind,a:v.visual.buffAngle||q.a};
 q.win777=v.reward777??v.special?.win777??null;
 if(v.rollAt!=null){q.show777={at:v.rollAt,id:null};q.spin777=v.rolling777?{at:v.rollAt}:null}
 if(q.win777&&prev?.show777){q.show777={at:prev.show777.at,id:q.win777}}
 if(v.special){Object.assign(q,{changed:v.special.changed??0,pokerStealthUntil:v.special.pokerStealthUntil||0});if(v.special.pickSuit)q.pokerPick={until:v.special.pickUntil,start:v.special.pickUntil-9,pool:[v.special.pickSuit]};if(v.special.spadePending)q.pokerSpadeCdPending=1}
 // Preserve only local visual continuity for the identical public life/action; never cache hidden actors.
 if(prev&&prev.life===v.life&&prev.actionId===v.actionId){q.contacts=prev.contacts;q.animSeed=prev.animSeed;if(q.ninjaMark)q.ninjaMark.token=q.contacts;}
 if(prev?.swordFlash&&prev.life===v.life&&time-prev.swordFlash.at<.35)q.swordFlash=prev.swordFlash;
 if(v.visual?.swordFlashAt!=null)q.swordFlash={at:v.visual.swordFlashAt,angle:v.visual.swordFlashAngle,gold:v.visual.swordFlashGold};
 const stable=prev&&prev.life===v.life?prev:q;if(stable!==q){for(const k of Object.keys(stable))if(!(k in q))delete stable[k];Object.assign(stable,q)}
 const br=battleRecord(stable);br.banner=v.banner||null;br.recap=v.recap||null;
 return stable;
}
function onlineSyncProjectiles(projectiles){
 const projectileIds=new Set(projectiles.map(o=>o.id));
 for(const id of onlineProjectiles.keys())if(!projectileIds.has(id))onlineProjectiles.delete(id);
 return projectiles.map(o=>{
  const prev=onlineProjectiles.get(o.id);const m={...o.move};if(!m.projectileRange)m.projectileRange=Math.max(1,o.remaining??250);if(!m.waveWidth)m.waveWidth=72;
  const a={...o,move:m,dx:Math.cos(o.angle),dy:Math.sin(o.angle),sx:prev?.sx??o.x,sy:prev?.sy??o.y,trail:[...(prev?.trail||[]),{x:o.x,y:o.y}].slice(-9),visualY:o.visualY??28};
  if(Number.isInteger(o.jadeId)&&o.jadeId>=0&&o.jadeId<=4)a.jade=prev?.jade??{id:o.jadeId,x:o.x,y:o.y-a.visualY,range:Math.max(1,o.remaining??m.projectileRange)};
  if(!m.electricArrow&&!m.projectileKind&&(m.pullToDistance||m.status?.type==='root'||m.status?.type==='poison'))a.vine={sx:a.sx,sy:a.sy,x:a.x,y:a.y,visualY:a.visualY,trail:m.pullToDistance?'bear-skill1':'thorn',poison:m.status?.type==='poison'};
  onlineProjectiles.set(o.id,a);return a;
 });
}
function onlineDrawHookTips(){
 // A first-public-point hook has no observed trail. Draw just its native tip until another point is visible.
 for(const a of arrows)if(a.move.pullToDistance&&a.vine&&Math.hypot(a.x-a.sx,a.y-a.sy)<2){
  g.save();g.translate(a.x,a.y-a.visualY);g.rotate(a.angle);g.scale(.65,.73);g.translate(-23,0);
  for(const side of [-1,1]){g.save();g.scale(1,side);bearPaint(bearInk.fang,'#e49531','#442512',3.8);g.scale(.95,.78);bearPaint(bearInk.fang,'#fff4b8');g.restore()}
  groveLeaf(-10,0,0,.84,groveColors.root);g.restore();
 }
}
function onlinePublicHit(q,e){
 if(!sfxReady())return;
 const x=Number.isFinite(e.x)?e.x:q.x,y=Number.isFinite(e.y)?e.y:q.y,local=q===p;
 if(e.cue!=='damage'){
  if(e.isDot){if(local&&sfxThrottle('onlineDot',260))sfxTone('sine',e.isDot==='venom'?190:150,95,.07,.08);return}
  if(e.twin){sfxTwinBow(x,y,'hit',local);return}
  if(e.electricArrow){sfxElectricArrow(x,y,'hit',local);return}
  if(e.bowAct){sfxBowBasic(x,y,e.bowAct-2,true,local);return}
 }
 const gain=sfxSpatial(x,y,500,local);
 if(gain<=.01||!local&&!sfxThrottle('onlinePublicHit',50))return;
 const power=Math.max(.6,Math.min(1.4,(e.amount||12)/22)),heavy=e.cue!=='damage'&&e.launch||power>1.15,pan=(x-p.x)/270;
 sfxNoise(.055,'bandpass',1850,420,.85,.31*gain,0,pan,.002);
 sfxTone('triangle',heavy?148:202,heavy?42:67,heavy?.18:.11,.23*gain*Math.min(1.2,power),.007);
 if(heavy)sfxNoise(.13,'lowpass',940,160,.9,.24*gain,.021,pan);
}
function onlinePrivateHit(e){
 if(!sfxReady()||!Number.isFinite(e.amount)||e.amount<=0)return;
 sfxTone('triangle',440,260,.07,.16);
}
function onlineApplyFrame(frame,events){
 const prev=onlineFrame;
 onlinePrevious=prev&&prev!==frame?prev:null;onlineFrame=frame;onlineArrival=performance.now();
 if(!prev)onlinePlaybackReset();onlinePlaybackFrame(frame,onlineArrival,events);
 if(!onlineArtReady)return;
 time=frame.time;matchWall=frame.wall??frame.time;left=frame.zone.left;topRow=frame.zone.topRow;
 const rowMap=new Map(frame.scoreboard.map(v=>[v.id,v])),newActors=[frame.self,...frame.actors],ids=new Set(newActors.map(v=>v.id));
 for(const id of onlineActors.keys())if(!ids.has(id))onlineActors.delete(id);
 units=newActors.map(v=>{const q=onlineCloneActor(v,rowMap.get(v.id));onlineActors.set(v.id,q);return q});
 p=units[0];b=units[1];profiles=units.map(q=>q.profile);
 // Only references to other currently visible actors may reach renderer.
 for(const q of units)if(q.activeMove?.lance)q.activeMove.carried=new Set((q.visual?.carriedVisible||[]).map(id=>onlineActors.get(id)).filter(Boolean));
 if(frame.self.special?.markedPid&&onlineActors.has(frame.self.special.markedPid))p.swordMark={target:onlineActors.get(frame.self.special.markedPid),until:frame.self.special.markUntil,deaths:onlineActors.get(frame.self.special.markedPid).profile.deaths,ownerDeaths:p.profile.deaths};
 loot.splice(0,loot.length,...frame.mushrooms.map(o=>({...o})));items=frame.items.map(o=>({...o}));
 quakeZones.splice(0,quakeZones.length,...frame.zones.map(o=>({...o})));
 poisonSeeds.splice(0,poisonSeeds.length,...frame.seeds.map(o=>({...o,plantedAt:o.armedAt-.35})));
 windArt.netLoad(frame.winds.map(o=>({...o})));wild.netLoad(frame);
 arrows.splice(0,arrows.length,...onlineSyncProjectiles(frame.projectiles));
 for(const e of events)onlineReceiveEvent(e);
 pirateArt.netUpdate(arrows);
 camera();onlineUpdateHud(frame);
 // No local gameplay loop; repeated identical inputs are not polled on animation frames.
 if(onlineTransport?.phase==='playing'&&!onlineLastIntent)onlineSendInput(false,true);
}
// Action-bound cues travel with the visual clock, rather than disappearing
// when the server has already advanced to the next action in the same packet.
const onlineActionCueKinds=new Set(['slash','slam','dash','spinSpark','lungeTrail','heroSound']);
function onlineReceiveEvent(e){
 if(!e.actor||!onlineActionCueKinds.has(e.kind))return onlineEvent(e);
 if(!Number.isSafeInteger(e.seq)||e.seq<=onlineEventSeq)return;
 onlineEventSeq=e.seq;
 const q=onlineActors.get(e.actor),b=onlinePlayback;
 if(!q||q.life!==e.life||!Number.isFinite(e.at)||onlineFrame.time-e.at>.25||b.cursor-e.at>.12)return;
 b.actionCues.push(e);if(b.actionCues.length>64)b.actionCues.shift();
}
function onlinePlayActionCues(t){
 const b=onlinePlayback,keep=[];
 for(const e of b.actionCues){
  const q=onlineActors.get(e.actor),samples=b.tracks.get(e.actor);
  // Never retain an actor-bound cue when it is no longer visibly present.
  if(!q||q.life!==e.life||!samples?.length||t-e.at>.12)continue;
  const known=samples.filter(s=>s.v.actionId===e.actionId&&s.v.life===e.life);
  if(!known.length)continue;
  if(t<e.at){keep.push(e);continue}
  const v=known.reduce((x,z)=>Math.abs(z.t-e.at)<Math.abs(x.t-e.at)?z:x).v;
  if(v.form!==q.profile.activeForm||v.hero!==q.profile.heroClass.id)continue;
  const saved={x:q.x,y:q.y,a:q.a,act:q.act,t:q.t,dur:q.dur,basicMove:q.basicMove,activeMove:q.activeMove,hit:q.hit};
  try{
   q.x=e.x??v.x;q.y=e.y??v.y;q.a=e.angle??v.a;q.act=v.act;q.dur=v.dur;q.t=Math.max(0,e.at-v.since);
   onlinePoseMove(q,v);if(e.move){if(q.basicMove)q.basicMove={...q.basicMove,...e.move};else if(q.activeMove)q.activeMove={...q.activeMove,...e.move}}
   onlineDispatchEvent(e,q);
  }finally{Object.assign(q,saved)}
 }
 b.actionCues=keep;
}
function onlineEvent(e){
 if(!Number.isSafeInteger(e.seq)||e.seq<=onlineEventSeq)return;
 onlineEventSeq=e.seq;
 const q=e.actor?onlineActors.get(e.actor):null;
 if(e.actor&&(!q||q.life!==e.life||e.actionId!=null&&q.actionId!==e.actionId))return;
 onlineDispatchEvent(e,q);
}
function onlineDispatchEvent(e,q){
 const x=e.x??q?.x,y=e.y??q?.y,a=e.angle??q?.a??0,at=Number.isFinite(x)&&Number.isFinite(y);
 // Native VFX helpers are presentation-only; call no hit resolver or engine step.
 if(e.kind==='slash'&&q&&currentStrike(q))vfxSlash(q,currentStrike(q));
 else if(e.kind==='slam'&&q&&currentStrike(q))vfxSlam(q,currentStrike(q));
 else if(e.kind==='dash'&&q)vfxDash(q);
 else if(e.kind==='spinSpark'&&q)vfxSpinSpark(q);
 else if(e.kind==='lungeTrail'&&q)vfxLungeTrail(q,e.color||'#fff4bb');
 else if(e.kind==='heal'&&q)vfxHeal(q,e.amount||0,!!e.rush);
 else if(e.kind==='hit'&&q&&Number.isFinite(e.amount)){spawnFloat(q.x,q.y-65,'−'+damageText(e.amount),'#ffeaaf',21,65,.55);onlinePublicHit(q,e)}
 else if(e.kind==='hitConfirm'&&!e.actor)onlinePrivateHit(e);
 else if(e.kind==='swordFlash'&&q)q.swordFlash={at:e.at,angle:a,gold:!!e.gold};
 else if(e.kind==='kill'&&q)vfxKill(q,null);
 else if(e.kind==='killConfirm'&&p&&e.banner){const r=battleRecord(p),latest=r.banner;r.banner=e.banner;try{sfxKill(null,p)}finally{r.banner=latest}}
 else if(e.kind==='heroSound'){
  if(!e.actor&&e.key==='E-slot'&&p?.profile.heroClass===jackpotHero)jackpot.play(p,e.key);
  else if(q?.profile.heroClass===swordHero)swordArt.sound(q,e.key);
  else if(q?.profile.heroClass===windHero)windArt.sound(q,e.key);
  else if(q?.profile.heroClass===jackpotHero&&/^(throw|impact)[123]$/.test(e.key))jackpot.play(q,e.key);
  else if(q?.profile.heroClass===pirateHero&&/^hook[123]$/.test(e.key))pirateArt.swing(q,Number(e.key.at(-1))-1);
  else if(q?.profile.heroClass===lancerHero)lancerArt.sound(q,e.key);
  else if(q?.profile.heroClass===ninjaHero)ninjaArt.sound(q,e.key);
 }
 else if(e.kind==='firearm'&&at)pirateArt.netFire(e);
 else if(e.kind==='firearmStop'&&at)pirateArt.netStop(e);
 else if(e.kind==='jackpotExplosion'&&at)jackpot.explode(e);
 else if(e.kind==='craterSound'&&at&&onlineCraterAudio)onlineCraterAudio.play(e.type,{x,y},e.level,e.ms,e.range);
 else if(e.kind==='cardImpact'&&at&&onlineCraterAudio)onlineCraterAudio.play('cardHit',{x,y},.5,65);
 else if(['bossSound','fruitSound','itemCue'].includes(e.kind)&&at)wild.netAudio(e);
 else if(e.kind==='levelUp'&&q)vfxLevelUp(q);
 else if(e.kind==='land'&&q)vfxLand(q);
 else if(e.kind==='respawn'&&q)vfxRespawn(q);
 else if(e.kind==='statusTick'&&q)vfxStatusTick(q,e.type||'venom');
 else if(e.kind==='morph'&&q)vfxMorph(q,e.form||q.profile.activeForm);
 else if(e.kind==='buff'&&q)vfxBuff(q,e.color||'#a8ff84');
 else if(e.kind==='explosion'&&at)vfxExplosion(x,y);
 else if(e.kind==='muzzle'&&at)vfxMuzzle(x,y,a,e.color||'#fff1ad',e.tier||0);
 else if(e.kind==='arrowImpact'&&at)vfxArrowImpact(x,y,a,e.type||'leaf');
 else if(e.kind==='bowBurst'&&at)bowBurst(x,y,a,e.tier||0,!!e.contact);
 else if(e.kind==='electricPulse'&&at)electricPulse(x,y,a,!!e.contact);
 else if(e.kind==='twinFlash'&&at)twinFlash(x,y,a,e.offset||0,!!e.hit);
 else if(e.kind==='arrowWall'&&at)vfxArrowWall(x,y,a,e.color||'#fffabc',e.height||26,true);
 else if(e.kind==='windPush'&&at)vfxWindPush(x,y,a);
 else if(e.kind==='jadeImpact'&&at&&Number.isInteger(e.jadeId)&&e.jadeId>=0&&e.jadeId<=4)jadeArt.impact(e.jadeId,x,y,a);
 else if(e.kind==='poisonSplash'&&at)vfxPoisonSplash(x,y,e.radius||80);
 else if(e.kind==='pickup'&&at)vfxPickup(x,y,e.color||'#91ff85',e.count||8,null,!!e.silent);
}
function onlineUpdateHud(frame){
 const s=frame.self,row=frame.scoreboard.find(r=>r.id===s.id);
 const hk=JSON.stringify([s.level,s.xp,s.reserveXp,s.skills,row?.kills,row?.deaths,row?.assists]);
 if(hk!==onlineHudKey){onlineHudKey=hk;refreshHud()}
 // Use server slot metadata rather than evaluate local skill readiness or random card picks.
 const skillKey=JSON.stringify(s.slots.map(v=>[v.name,v.icon]));if(skillKey!==onlineSkillKey){
  onlineSkillKey=skillKey;ui.active.replaceChildren(...s.slots.map(v=>{const el=document.createElement('div');el.className='active-skill'+(v.icon?' has-icon':'');
   const label=document.createElement('kbd');label.textContent=v.key;const name=document.createElement('strong');name.textContent=v.name;
   const status=document.createElement('small');if(v.icon){const icon=skillImage(v.icon);icon.className='active-skill-icon';el.append(label,icon,name,status)}else el.append(label,name,status);
   return el;}));
 }
 s.slots.forEach((v,i)=>{const el=ui.active.children[i];if(!el)return;const remaining=Math.max(0,v.readyAt-frame.time);
  el.dataset.state=v.state;el.lastElementChild.textContent=v.queued?'Đã nhận lệnh':v.hintKey==='passive'?'Nội tại':v.state==='active'?'Đang dùng':v.available?'Sẵn sàng':remaining>0?Math.ceil(remaining)+' giây':'Chưa sẵn sàng';
  el.style.setProperty('--cd-pct',(100*clamp(remaining/Math.max(.01,v.cooldown),0,1))+'%');
 });
 // Reuse the native vitals renderer only, by detaching the skill children during its local readiness pass.
 onlineRefreshVitals(s);
 const offerKey=JSON.stringify([s.offerId,s.offer]);if(offerKey!==onlineOfferKey){onlineOfferKey=offerKey;choosing=!!s.offerId&&s.hp>0;ui.choose.hidden=!choosing;ui.choices.replaceChildren();
  if(choosing){ui.hint.textContent='Cấp '+s.level+' · Chọn nâng cấp '+(s.offerSlot+1)+'/5';
   s.offer.forEach((v,i)=>{const btn=document.createElement('button'),label=document.createElement('strong'),d=document.createElement('span');btn.className='pick';btn.dataset.passive=v.id;label.textContent=(i+1)+'. '+v.name;d.textContent=passiveMap[v.id]?.cardDesc||passiveMap[v.id]?.desc||'';btn.append(label);btn.insertAdjacentHTML('beforeend',skillIcon(v.id));btn.append(d);btn.disabled=v.minLevel>s.level;btn.onclick=()=>onlineTransport.pick(i);ui.choices.append(btn)});
  }
 }
 score.textContent='Hạng '+(row?.rank??'—')+'/'+frame.scoreboard.length+' · '+(row?.kills??0)+' mạng';
 if(s.capture?.kind==='rex'){if(ui.notice.dataset.capture!=='rex'){onlineAttack=false;onlineLastIntent=null;ui.notice.dataset.capture='rex'}ui.notice.textContent='T-Rex ngoạm! Bấm chuột trái liên tục để thoát.'}
 else if(ui.notice.dataset.capture==='rex'){delete ui.notice.dataset.capture;ui.notice.textContent='';onlineLastIntent=null}

 if(frame.phase==='ended')onlineShowResult(frame.result);
}
function onlineRefreshVitals(s){
 const hp=Math.max(s.hp>0?1:0,Math.ceil(s.hp-1e-9)),full=Math.max(1,s.maxHp),pct=clamp(hp/full,0,1);
 ui.hpFill.style.width=(Math.round(pct*1000)/10)+'%';ui.hpFill.dataset.hp=pct<=.28?'low':pct<=.55?'mid':'high';ui.hpText.textContent=hp+' / '+full;ui.vitals.textContent='HP '+hp+'/'+full+' · TL '+Math.floor(s.stamina)+'/'+s.maxStamina;
 const bleed=s.status.bleedHp||0,venom=s.status.venomHp||0,safe=s.hp>0?clamp(100*(s.hp-bleed-venom)/s.hp,0,100):100,poison=s.hp>0?clamp(100*(s.hp-bleed)/s.hp,safe,100):100;
 ui.hpFill.style.setProperty('--dot-safe-stop',safe+'%');ui.hpFill.style.setProperty('--dot-poison-stop',poison+'%');
 if(ui.staminaPips.children.length!==s.maxStamina){ui.staminaPips.replaceChildren(...Array.from({length:s.maxStamina},()=>{const pip=document.createElement('span');pip.className='sta-pip';pip.append(document.createElement('i'));return pip}))}
 for(let j=0;j<s.maxStamina;j++){const amt=clamp(s.stamina-j,0,1),pip=ui.staminaPips.children[j];pip.firstElementChild.style.width=Math.round(amt*100)+'%';pip.dataset.full=String(amt>=.999)}
}
function onlineDrawRadar(frame){g.save();g.translate(16,54);const s=Math.min(180/W,120/H);g.fillStyle='#132d22';g.beginPath();g.roundRect(-5,-5,190,130,7);g.fill();g.strokeStyle='#c6a76d';g.stroke();g.imageSmoothingEnabled=false;g.drawImage(radar,0,0,W*s,H*s);g.fillStyle='#25352fbc';g.beginPath();g.rect(0,0,W*s,H*s);g.rect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s);g.fill('evenodd');g.strokeStyle='#f4d08e';g.strokeRect(left*s,topRow*s,(W-2*left)*s,(H-2*topRow)*s);
 for(const v of frame.radar){g.fillStyle=v.lead?'#ffcf61':'#ff8265';g.beginPath();g.arc(v.x*s/T,v.y*s/T,v.lead?3:2.5,0,7);g.fill()}
 for(const v of frame.neutral||[])if(v.kind==='wild-boar'&&(v.invulnerable||v.hp>0)){const x=v.x*s/T,y=v.y*s/T;g.fillStyle='#422718';g.fillRect(x-3,y-3,6,6);g.fillStyle='#ffd568';g.fillRect(x-2,y-2,4,4)}
 for(const v of frame.kingRadar){g.fillStyle='#ff6842';g.beginPath();g.arc(v.x*s/T,v.y*s/T,3,0,7);g.fill()}
 g.strokeStyle='#fff1da';g.strokeRect(camX*s/T,camY*s/T,1200*s/T,800*s/T);g.fillStyle='#36f693';g.beginPath();g.arc(p.x*s/T,p.y*s/T,4,0,7);g.fill();g.restore()
}
function onlinePaintRanks(ctx,frame,full){
 const rows=frame.scoreboard.slice().sort((a,b)=>a.rank-b.rank);if(!full)rows.length=Math.min(rows.length,5);
 ctx.fillStyle='#132d23ee';ctx.beginPath();ctx.roundRect(.5,.5,231,59+rows.length*20,8);ctx.fill();ctx.strokeStyle='#987e50';ctx.stroke();ctx.fillStyle='#f3c678';ctx.fillRect(14,8,27,2);ctx.font='bold 14px system-ui';ctx.textAlign='left';ctx.fillText('XẾP HẠNG · '+frame.aliveCount+'/'+frame.scoreboard.length,14,25);ctx.fillStyle='#d1dac5';ctx.font='12px system-ui';ctx.textAlign='left';ctx.fillText('Đấu sĩ',14,42);ctx.textAlign='right';ctx.fillText('K/D/A',218,42);ctx.fillStyle='#6a83675c';ctx.fillRect(12,48,208,1);
 for(const [i,r] of rows.entries()){const y=60+i*20;if(r.id===frame.self.id){ctx.fillStyle='#71613a77';ctx.fillRect(6,y-13,220,19);ctx.fillStyle='#e9bc70';ctx.fillRect(6,y-13,2,19)}else if(i%2){ctx.fillStyle='#57775c26';ctx.fillRect(6,y-13,220,19)}ctx.textAlign='left';ctx.fillStyle=r.id===frame.self.id?'#ffdc8e':r.rank===1?'#ffcf61':'#fff4dd';ctx.fillText(r.rank+'. '+r.name+' · '+r.level,14,y,145);ctx.textAlign='right';ctx.fillText(r.kills+'/'+r.deaths+'/'+r.assists,218,y)}
}
function onlineDrawRanks(frame){
 const full=held('standings'),slot=+full;
 if(c.width!==1200){g.save();g.translate(956,12);onlinePaintRanks(g,frame,full);g.restore();return}
 let cache=onlineRankCache[slot];
 const key=frame.scoreboard;
 if(!cache||cache.key!==key||cache.alive!==frame.aliveCount||cache.self!==frame.self.id){
  const canvas=cache?.canvas||document.createElement('canvas'),height=60+(full?key.length:Math.min(key.length,5))*20;
  if(canvas.width!==232||canvas.height!==height){canvas.width=232;canvas.height=height}
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,232,height);onlinePaintRanks(ctx,frame,full);
  cache=onlineRankCache[slot]={key,alive:frame.aliveCount,self:frame.self.id,canvas};
 }
 g.drawImage(cache.canvas,956,12);
}
function onlineClock(frame){onlineDrawRadar(frame);onlineDrawRanks(frame);if(frame.phase!=='ended')drawBattleNotices();g.save();g.fillStyle='#132d23ee';g.beginPath();g.roundRect(488,12,224,39,7);g.fill();g.strokeStyle=time<120?'#8fa57a':time<300?'#e9bb71':'#d98a6b';g.stroke();g.fillStyle='#fff1d1';g.font='bold 18px system-ui';g.textAlign='center';const n=Math.max(0,Math.ceil(360-(frame.wall??frame.time)));g.fillText(Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+' · '+(time<120?'Bo mở':time<300?'Bo đang thu':'Bo cuối'),600,38);g.restore()}
function onlineShowResult(result){if(!result||onlineEl('onlineResult'))return;const el=document.createElement('section');el.id='onlineResult';el.className='online-result';onlinePresentation.result(el,result,onlineRoster,onlineFrame?.self?.id,onlineReturn);gameScreen.append(el);sfxMatchEnd(result.won);musicSetScene('lobby')}
function onlineCraterVisual(frame,t){
 // Only interpolate currently visible entities between confirmed snapshots;
 // removal is immediate and no future movement/meteor target is predicted.
 t=Math.max(0,Math.min(frame.time,t));
 const actors=(frame.craterActors||[]).map(v=>{
  const pair=onlineTrackPair(onlinePlayback.craterActors.get(v.id),t);if(!pair)return v;
  const {a,z,f}=pair,pose=a.state===z.state||t>=z.t?z:a;
  return {...pose,x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f,a:a.a+Math.atan2(Math.sin(z.a-a.a),Math.cos(z.a-a.a))*f,...(v.ownEscape?{ownEscape:v.ownEscape}:{ownEscape:undefined})}
 });
 const meteors=(frame.craterMeteors||[]).map(v=>{
  const pair=onlineTrackPair(onlinePlayback.craterMeteors.get(v.id),t);if(!pair)return v;
  const {a,z,f}=pair;
  return {...v,x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f,locked:v.locked&&t-v.t>=.65,hit:v.hit&&t-v.t>=1.65}
 });
 return {...frame,time:t,craterActors:actors,craterMeteors:meteors}
}
function onlineCraterWorld(frame){
 const received=onlineCraterFrame(onlineCraterVisual(frame,time),{x:camX,y:camY});
 const neutrals=onlineCraterLayer.prepareView(received,frame.self);
 if(!neutrals)throw Error('Crater snapshot/map mismatch');
 const offset=worldScreenOffset();g.save();g.imageSmoothingEnabled=false;g.translate(offset.x,offset.y);
 onlineCraterLayer.ground();
 drawQuakeZones();
 for(const m of loot)if(Math.abs(m.x-camX-600)<640&&Math.abs(m.y-camY-400)<450){
  const tier=Math.max(0,values.indexOf(m.v)),bob=2.4*Math.sin(time*3.6+m.x*.08+m.y*.04);
  onlineCraterLayer.gem(m,tier,bob);
 }
 drawItems();wild.ground();drawPoisonSeeds();drawGroundVfx();
 if(!frame.self.capture)drawRangedAttackRange();
 const drawables=units.filter(q=>q===p?!frame.self.capture:inView(q,520)).map(q=>({q,y:q.y}));
 drawables.push(...neutrals.map(o=>({o,y:o.y})));
 for(const v of drawables.sort((a,b)=>a.y-b.y)){
  if(v.o){onlineCraterLayer.draw(v.o,v.o.ownEscape&&frame.self.capture?()=>{const x=p.x,y=p.y,old=p.craterSprite;try{p.x=p.y=0;p.craterSprite=true;draw(p)}finally{p.x=x;p.y=y;if(old===undefined)delete p.craterSprite;else p.craterSprite=old}}:null);continue;}
  const q=v.q;if(q.profile.heroClass===pokerManHero)pokerManArt.veil(g,q);
  if(q!==p&&!visible(q,p)&&!(q.disguise&&tiles[cell(q)]!==5))continue;
  draw(q)
 }
 onlineCraterLayer.cues()
}
function onlinePaint(ms){
 onlineRenderId=requestAnimationFrame(onlinePaint);
 if(!onlineArtReady||!onlineFrame||!p||onlineRenderError)return;
 try{
  const frame=onlineFrame,rawDt=Math.max(0,(ms-(onlineLastRender||ms))/1000),dt=Math.min(.05,rawDt);onlineLastRender=ms;
 if(rawDt>0&&rawDt<1&&!document.hidden){frameSeconds+=rawDt;frameCount++;if(frameSeconds>=1){const fps=frameCount/frameSeconds;if(effectsMode===1){slowSeconds=fps<43?slowSeconds+frameSeconds:0;fastSeconds=fps>55?fastSeconds+frameSeconds:0;const old=particleStride;if(slowSeconds>=1){particleStride=Math.min(3,particleStride+1);slowSeconds=0}if(fastSeconds>=5){particleStride=Math.max(1,particleStride-1);fastSeconds=0}if(old!==particleStride)resolutionDirty=true}onlineEl('frameRate').textContent=Math.round(fps)+' FPS';frameSeconds=frameCount=0}}
  const visualTime=onlinePlaybackStep(ms);
  for(const v of [frame.self,...frame.actors]){const q=onlineActors.get(v.id);if(q)onlinePresentActor(q,v,visualTime)}
  const liveShots=arrows.slice(),visibleShots=onlinePresentProjectiles(visualTime);
  arrows.splice(0,arrows.length,...visibleShots);
  for(const o of onlineCompletedFlights(visualTime,ms)){const m={...o.move};const a={...o,move:m,dx:Math.cos(o.angle),dy:Math.sin(o.angle),visualY:o.visualY??28};if(Number.isInteger(o.jadeId)&&o.jadeId>=0&&o.jadeId<=4)a.jade={id:o.jadeId,x:o.sx,y:o.sy-a.visualY,range:Math.max(1,o.initial??m.projectileRange)};if(!m.electricArrow&&!m.projectileKind&&(m.status?.type==='root'||m.status?.type==='poison'))a.vine={sx:a.sx,sy:a.sy,x:a.x,y:a.y,visualY:a.visualY,trail:'thorn',poison:m.status?.type==='poison'};arrows.push(a);}
  const liveItems=items,liveBlades=frame.blades||[],liveNeutral=frame.neutral||[];let priorNeutral=null;
  try{
  time=visualTime;matchWall=frame.wall??frame.time;
  items=onlinePresentBombs(liveItems,visualTime);wild.netPresentBlades(onlinePresentBlades(liveBlades,visualTime));priorNeutral=wild.netPresentNeutral(onlinePresentNeutral(liveNeutral,visualTime));
  onlinePlayActionCues(visualTime);camera();updateVfx(dt);onlineResetCanvas();onlineForestVisual.begin();if(onlineCraterLayer)onlineCraterWorld(frame);else world();drawArrows();onlineDrawHookTips();
  for(const r of onlinePresentRopes(frame.ropes,visualTime))drawBearHook(r,1);
  // Original firearm effects use only visible projectile/event geometry, without a hidden actor.
  pirateArt.paint();
  drawAirVfx();wild.overlay();g.restore();drawVignette();onlineForestVisual.draw(frame,!onlineCraterLayer);onlineClock(frame);drawReticle();jackpot.hud();
  }finally{items=liveItems;wild.netPresentBlades(liveBlades);if(priorNeutral)wild.netRestoreNeutral(priorNeutral);arrows.splice(0,arrows.length,...liveShots)}
  time=frame.time;if(typeof updateBattleMusic==='function')updateBattleMusic();
 }catch(err){time=onlineFrame?.time??time;onlineRenderError=err;console.error('Online render',err);score.textContent='Lỗi hiển thị: '+err.message;cancelAnimationFrame(onlineRenderId)}
}
function onlineStatusLabel(status){onlineChatStatus(status);onlinePresentation.status(status);const signal=onlineEl('olSignal');delete signal.dataset.quality;signal.removeAttribute('title');const labels={idle:'Sẵn sàng',allocating:'Đang tạo/kết nối phòng…',connecting:'Đang kết nối…',authenticating:'Xác thực…',waiting:'Đang chờ người chơi',preparing:'Đang tải tài nguyên, chờ mọi người…',playing:'Đang chơi',reconnecting:'Mất mạng · Bot thay tạm, đang kết nối lại…',offline:'Mất kết nối',ended:'Kết thúc',closed:'Đã rời phòng'};onlineEl('onlineStatus').textContent=labels[status]||status;
 if(['reconnecting','offline'].includes(status)&&!gameScreen.hidden){ui.notice.textContent=labels[status];onlineLastIntent=null;keys={};onlineAttack=false}
 if(status==='playing'){ui.notice.textContent='';onlineLastIntent=null}
}
function onlineProfile(){return {name:onlineEl('onlineName').value.trim(),hero:onlineEl('onlineHero').value,qaCode:onlineEl('onlineQa').value,code:onlineEl('onlineCode').value.trim(),mapPreference:document.querySelector('input[name="onlineMap"]:checked')?.value||'random'}}
function onlineLobbyState(room){
 onlineEl('onlineWaiting').hidden=false;onlineEl('onlineProfile').hidden=true;
 onlinePresentation.room(room)
 onlineEl('onlineStart').disabled=room.mode!=='private'||room.humans<2||!room.youHost;onlineEl('onlineCopy').hidden=!room.code;onlineEl('onlineCopy').onclick=()=>navigator.clipboard?.writeText(room.code).catch(()=>{});onlineEl('onlineRoomLabel').dataset.code=room.code||'';
}
function onlineReturn(){onlineTransport?.close({forget:true});onlineResetView();gameScreen.hidden=true;onlineEl('onlineLobby').hidden=false;onlineEl('onlineWaiting').hidden=true;onlineEl('onlineProfile').hidden=false;musicSetScene('lobby')}
function onlinePointerData(){if(!p)return null;const pt=onlinePointer?pointerWorldPoint(mouse.x,mouse.y):{x:p.x+Math.cos(p.a)*60,y:p.y+Math.sin(p.a)*60};pt.x=clamp(pt.x,-80,W*T+80);pt.y=clamp(pt.y,-80,H*T+80);const target=onlinePointer?bowPointedEnemy(pt)?.netId:null;return {point:pt,...(target?{target}:{})}}
function onlineSendInput(newPointer=false,immediate=false){
 if(onlineChatTyping()||!onlineArtReady||!p||onlineTransport?.phase!=='playing'||onlineFrame?.self?.capture)return;
 const pt=onlinePointerData();if(!pt)return;
 const intent={x:+held('right')-held('left'),y:+held('down')-held('up'),attack:onlineAttack||held('attack'),...pt};
 const prev=onlineLastIntent,edge=!prev||prev.x!==intent.x||prev.y!==intent.y||prev.attack!==intent.attack;
 if(!newPointer&&!edge)return;
 onlineLastIntent=intent;onlineTransport.input(intent,{newPointer,immediate:immediate||edge});
}
function onlineCommand(kind){if(onlineChatTyping()||!onlineArtReady||!p||onlineTransport?.phase!=='playing'||onlineFrame?.self?.capture)return;const pt=onlinePointerData();if(pt)onlineTransport.command(kind,pt)}
function onlineNeutral(){keys={};onlineAttack=false;onlineLastIntent=null;onlineTransport?.neutralize()}
let onlineChatBox=null,onlineChatForm=null,onlineChatInput=null,onlineChatOpenButton=null,onlineChatRecent=null,onlineChatHint=null,onlineChatSeq=0,onlineChatComposing=false,onlineChatCommitAt=-Infinity;
const onlineChatTimers=new Map();
function onlineChatTyping(){return !!onlineChatForm&&!onlineChatForm.hidden}
function onlineChatClose(focus=true){
 if(!onlineChatForm)return;
 onlineChatForm.hidden=true;onlineChatOpenButton.hidden=false;onlineChatInput.value='';onlineChatHint.textContent='';onlineChatComposing=false;onlineChatCommitAt=-Infinity;
 if(focus&&!gameScreen.hidden)gameScreen.focus({preventScroll:true})
}
function onlineChatReset(){
 onlineChatClose(false);onlineChatSeq=0;
 for(const timer of onlineChatTimers.values())clearTimeout(timer);onlineChatTimers.clear();
 onlineChatRecent?.replaceChildren();
 if(onlineChatBox)onlineChatBox.hidden=true
}
function onlineChatStatus(status){
 if(!onlineChatBox)return;
 if(['idle','allocating','closed','ended'].includes(status)){onlineChatReset();return}
 if(status!=='playing')onlineChatClose(false);
 onlineChatBox.hidden=status!=='playing'
}
function onlineChatOpen(){
 if(!onlineChatBox||onlineChatBox.hidden||!onlineArtReady||onlineTransport?.phase!=='playing'||onlineEl('settings').open)return;
 onlineNeutral();onlineChatForm.hidden=false;onlineChatOpenButton.hidden=true;onlineChatHint.textContent='';onlineChatInput.focus({preventScroll:true})
}
function onlineChatAdd(name,text){
 if(!onlineChatRecent||onlineChatBox.hidden)return;
 const row=document.createElement('div');row.className='ol-chat-row';
 if(name){const who=document.createElement('bdi');who.textContent=name;row.append(who,document.createTextNode(': '))}else row.dataset.system='true';
 const msg=document.createElement('span');msg.textContent=text;row.append(msg);onlineChatRecent.append(row);
 while(onlineChatRecent.children.length>4){const first=onlineChatRecent.firstElementChild;clearTimeout(onlineChatTimers.get(first));onlineChatTimers.delete(first);first.remove()}
 onlineChatTimers.set(row,setTimeout(()=>{row.remove();onlineChatTimers.delete(row)},8000));
}
function onlineChatReceive(m){
 if(!Number.isSafeInteger(m?.seq)||m.seq<=onlineChatSeq||typeof m.name!=='string'||m.name.length<1||m.name.length>24||typeof m.text!=='string'||!m.text||m.text.length>200)return;
 onlineChatSeq=m.seq;onlineChatAdd(m.name,m.text)
}
function onlineChatRejected(code){
 if(!['chat_rate','invalid_chat'].includes(code))return;
 onlineChatAdd(null,code==='chat_rate'?'Gửi chậm lại một chút (2 giây/tin).':'Tin nhắn không hợp lệ.')
}
function onlineChatSubmit(){
 if(!onlineChatTyping()||onlineChatComposing||performance.now()-onlineChatCommitAt<100)return;
 const value=onlineChatInput.value;if(!value.trim()){onlineChatClose();return}
 if(onlineTransport?.chat(value)){onlineChatClose();return}
 onlineChatHint.textContent='Không thể gửi. Tối đa 100 ký tự, không ký tự điều khiển.'
}
function onlineChatInit(){
 if(onlineChatBox)return;
 const make=(tag,id)=>{const el=document.createElement(tag);el.id=id;return el};
 onlineChatBox=make('section','olMatchChat');onlineChatBox.hidden=true;onlineChatBox.setAttribute('aria-label','Trò chuyện trong trận');
 onlineChatRecent=make('div','olChatRecent');onlineChatRecent.setAttribute('role','log');onlineChatRecent.setAttribute('aria-live','polite');onlineChatRecent.setAttribute('aria-relevant','additions');
 onlineChatForm=make('form','olChatForm');onlineChatForm.hidden=true;onlineChatForm.autocomplete='off';
 onlineChatInput=make('input','olChatInput');onlineChatInput.type='text';onlineChatInput.maxLength=200;onlineChatInput.placeholder='Nhập tin nhắn…';onlineChatInput.setAttribute('aria-label','Tin nhắn');onlineChatInput.enterKeyHint='send';onlineChatInput.autocomplete='off';
 const send=document.createElement('button');send.type='submit';send.textContent='Gửi';send.setAttribute('aria-label','Gửi tin nhắn');
 onlineChatHint=make('small','olChatHint');onlineChatHint.setAttribute('role','status');
 onlineChatForm.append(onlineChatInput,send,onlineChatHint);
 onlineChatOpenButton=make('button','olChatOpen');onlineChatOpenButton.type='button';onlineChatOpenButton.textContent='Chat · Enter';onlineChatOpenButton.setAttribute('aria-label','Mở trò chuyện (Enter)');onlineChatOpenButton.onclick=onlineChatOpen;
 onlineChatBox.append(onlineChatRecent,onlineChatForm,onlineChatOpenButton);gameScreen.querySelector('.arena').append(onlineChatBox);
 onlineChatInput.addEventListener('compositionstart',()=>{onlineChatComposing=true});
 onlineChatInput.addEventListener('compositionend',()=>{onlineChatComposing=false;onlineChatCommitAt=performance.now()});
 onlineChatInput.addEventListener('keydown',e=>{
  if(e.isComposing||onlineChatComposing||e.keyCode===229)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onlineChatClose();return}
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)onlineChatSubmit()}
 });
 onlineChatForm.addEventListener('submit',e=>{e.preventDefault();onlineChatSubmit()})
}
function onlineControls(){
 onlineChatInit();
 const settings=onlineEl('settings'),volume=onlineEl('volume'),music=onlineEl('musicVolume'),feedback=onlineEl('bindStatus'),lobbyAudio=onlineEl('onlineLobbyAudio');let capture=null,settingsSource=null;
 const syncSound=()=>{
  const state=sfxState(),silent=state.muted||state.volume<=0;
  volume.value=Math.round(state.volume*100);onlineEl('levelText').textContent=volume.value+'%';music.value=Math.round(musicVolume*100);onlineEl('musicLevelText').textContent=music.value+'%';onlineEl('muteSound').checked=state.muted;
  if(lobbyAudio){lobbyAudio.dataset.muted=String(silent);lobbyAudio.setAttribute('aria-pressed',String(state.muted));lobbyAudio.title=state.muted?'Bật âm thanh (M)':'Tắt âm thanh (M)';onlineEl('onlineLobbyAudioIcon').textContent=silent?'🔇':state.volume<.45?'🔉':'🔊';onlineEl('onlineLobbyAudioLabel').textContent=silent?'Đã tắt':'Âm thanh'}
  sfxSyncUi();
 };
 const toggleSound=()=>{sfxToggleMute();syncSound()};
 volume.oninput=()=>{sfxSetVolume(Number(volume.value)/100);syncSound()};music.oninput=()=>{musicSetVolume(Number(music.value)/100);syncSound()};onlineEl('muteSound').onchange=e=>{sfxSetMuted(e.target.checked);syncSound()};
 try{const mode=localStorage.getItem('bonkland.fx');if(/^[012]$/.test(mode??''))setEffects(Number(mode))}catch{}
 onlineEl('graphics').onchange=e=>{setEffects(Number(e.target.value));try{localStorage.setItem('bonkland.fx',effectsMode)}catch{}};onlineEl('closeSettings').onclick=()=>settings.close();
 const renderKeys=()=>{onlineEl('bindings').replaceChildren(...Object.entries(binds).map(([id,codes])=>{const row=document.createElement('div'),name=document.createElement('b');name.textContent=id;row.append(name);for(let i=0;i<Math.min(5,codes.length+1);i++){const button=document.createElement('button');button.textContent=keyName(codes[i])||'+';button.onclick=()=>{capture={id,i};feedback.textContent='Nhấn phím mới hoặc Esc hủy'};row.append(button)}return row}))};
 const saveKeys=()=>{capture=null;renderKeys();onlineLabels();try{localStorage.setItem('bonkland.keys',JSON.stringify(binds));feedback.textContent='Đã lưu'}catch{}};
 settings.onkeydown=e=>{if(!capture)return;e.preventDefault();e.stopPropagation();if(e.repeat)return;const {id,i}=capture,k=e.code;if(k==='Escape'){capture=null;feedback.textContent='Đã hủy';return}if(k==='Delete'&&binds[id].length>1&&binds[id][i])binds[id].splice(i,1);else{if(['KeyM','KeyP','KeyR','Enter','NumpadEnter','Escape','Delete','MetaLeft','MetaRight','ControlLeft','ControlRight','AltLeft','AltRight'].includes(k)||e.metaKey||e.ctrlKey||e.altKey||Object.entries(binds).some(([key,values])=>values.includes(k)&&!(key===id&&values[i]===k))){feedback.textContent='Phím đã dùng hoặc không hợp lệ';return}binds[id][i]=k}saveKeys()};
 onlineEl('resetKeys').onclick=()=>{binds=structuredClone(defaultBindings);saveKeys()};settings.onclose=()=>{capture=null;if(gameScreen.hidden){if(settingsSource&&settingsSource.getClientRects().length)settingsSource.focus({preventScroll:true})}else gameScreen.focus();settingsSource=null};for(const el of document.querySelectorAll('[data-settings]'))el.onclick=()=>{settingsSource=el;onlineChatClose(false);onlineNeutral();capture=null;onlineEl('graphics').value=effectsMode;syncSound();renderKeys();settings.showModal()};
 
 if(lobbyAudio)lobbyAudio.onclick=toggleSound;onlineEl('audioToggle').onclick=toggleSound;syncSound();onlineEl('matchMenu').onclick=()=>{if(confirm('Rời phòng? Bot sẽ thay tạm nhân vật.'))onlineReturn()};
 c.oncontextmenu=e=>e.preventDefault();
 const coords=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*1200/r.width,y=(e.clientY-r.top)*800/r.height,changed=!onlinePointer||mouse.x!==x||mouse.y!==y;mouse.x=x;mouse.y=y;onlinePointer=true;return changed};
 c.addEventListener('pointermove',e=>{if(coords(e))onlineSendInput(true)});
 c.addEventListener('pointerdown',e=>{if(settings.open||onlineChatTyping()){if(onlineChatTyping())e.preventDefault();return}coords(e);sfxUnlock();onlineCraterAudio?.load();if(onlineFrame?.self?.capture){if(e.button===0)onlineTransport.escape();return;}if(e.button===0){onlineAttack=true;onlineSendInput(true,true)}else if(e.button===2)onlineCommand('item')});
 window.addEventListener('pointerup',e=>{if(e.button===0&&onlineAttack){onlineAttack=false;onlineSendInput(false,true)}});
 window.addEventListener('keydown',e=>{
  if(settings.open||onlineChatTyping()||e.isComposing||e.keyCode===229||e.defaultPrevented||e.target.closest?.('input,select,textarea,button,[contenteditable],dialog'))return;
  if(!gameScreen.hidden&&e.key==='Enter'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&onlineTransport?.phase==='playing'){e.preventDefault();onlineChatOpen();return}
  if(e.code==='KeyM'){if(!e.repeat){e.preventDefault();toggleSound()}return}
  if(gameScreen.hidden)return;
  const id=Object.keys(binds).find(k=>binds[k].includes(e.code));if(!id)return
  e.preventDefault();if(e.repeat)return;keys[e.code]=true;
  if(['up','down','left','right','attack'].includes(id))onlineSendInput(false,true);
  else if(id==='skill1')onlineCommand('Q');else if(id==='skill2')onlineCommand('E');else if(id==='dash')onlineCommand('dash');else if(id==='item')onlineCommand('item');else if(id.startsWith('pick'))onlineTransport.pick(Number(id.slice(-1))-1);
 });
 window.addEventListener('keyup',e=>{if(keys[e.code]){delete keys[e.code];onlineSendInput(false,true)}});
 window.addEventListener('blur',onlineNeutral);document.addEventListener('visibilitychange',()=>{if(document.hidden)onlineNeutral()});
}
window.BonkOnlineRender={attach(client){onlineTransport=client;onlineControls();onlineEl('lobby').hidden=true;const select=onlineEl('onlineHero');for(const h of HERO_LIST){const opt=document.createElement('option');opt.value=h.id;opt.textContent=h.name;select.append(opt)}
  for(const [id,method] of [['onlineCreate','create'],['onlineQuick','quick'],['onlineJoin','join']])onlineEl(id).onclick=async()=>{if(!onlineEl('onlineProfile').reportValidity())return;try{sfxUnlock();const profile=onlineProfile();sessionStorage.setItem('bonkland-online-profile',JSON.stringify({name:profile.name,hero:profile.hero}));await client[method](profile)}catch(e){onlineEl('onlineStatus').textContent=e.message}};
  try{const saved=JSON.parse(sessionStorage.getItem('bonkland-online-profile')||'null');if(saved){onlineEl('onlineName').value=saved.name;onlineEl('onlineHero').value=saved.hero}}catch{}
 const nameField=onlineEl('onlineName');
 if(!nameField.value.trim())nameField.value='NPC'+Math.floor(1000+Math.random()*9000);
 nameField.onfocus=()=>nameField.select();
 onlineEl('onlineCode').closest('details').ontoggle=e=>{if(e.target.open)onlineEl('onlineCode').focus()};
 onlinePresentation.picker();onlineLabels();onlineEl('onlineLeave').onclick=onlineReturn;onlineEl('onlineStart').onclick=()=>client.start();
 },boot:onlineBoot,state:onlineApplyFrame,status:onlineStatusLabel,chat:onlineChatReceive,chatRejected:onlineChatRejected,lobby:onlineLobbyState,end:onlineShowResult,ping(ms,net={}){onlinePresentation.ping(ms);const el=onlineEl('olSignal'),motion=onlineMotionStats(),fmt=v=>Number.isFinite(v)?Math.round(v)+' ms':'—';el.dataset.quality=ms>=250?'bad':ms>=150?'poor':'good';const detail=['Ping hiện tại: '+fmt(ms),'Ping P95 · tối đa (20 mẫu): '+fmt(net.rttP95)+' / '+fmt(net.rttMax),'Khoảng cách gói trạng thái P95 · tối đa: '+fmt(net.gapP95)+' / '+fmt(net.gapMax),'Gói trạng thái gần nhất cách: '+fmt(net.snapshotAge),'Khung hình P95: '+fmt(motion.renderP95Ms),'Hàng gửi tối đa: '+(Number.isFinite(net.sendQueuePeak)?Math.round(net.sendQueuePeak)+' B':'—'),'Số lần đồng bộ lại: '+(net.resyncs??0)].join('\n');el.title=detail;onlineEl('matchHero').title=detail},error(code){onlineEl('onlineStatus').textContent=code;ui.notice.textContent=code},inspect(){return {mapId:onlineCraterMap?.mapId??'classic',mapEpoch:onlineCraterMap?.mapEpoch??null,craterActors:onlineFrame?.craterActors?.length??0,craterMeteors:onlineFrame?.craterMeteors?.length??0,capture:onlineFrame?.self?.capture?.kind??null,craterAudio:onlineCraterAudio?.inspect()??null,x:onlineFrame?.self?.x??null,y:onlineFrame?.self?.y??null,hp:onlineFrame?.self?.hp??null,ready:onlineArtReady,time:onlineFrame?.time,error:onlineRenderError?.message||null,actors:units.map(q=>q.netId),self:p?.netId,phase:onlineFrame?.phase,received:onlineFrame?.self?.lastSeq,pointerRev:onlineFrame?.self?.pointerRev,screen:!gameScreen.hidden,online:true,motion:onlineMotionStats()}}};
