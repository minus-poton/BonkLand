import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
// Run from the repository root; only online-play.html and online/client/generated are written.
const root=path.resolve(process.argv[2]||'.'), out=path.resolve(process.argv[3]||root);
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const stamp=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').slice(0,12);
const write=(p,s)=>{const d=path.join(out,p);fs.mkdirSync(path.dirname(d),{recursive:true});fs.writeFileSync(d,s)};
const manifest=JSON.parse(fs.readFileSync(new URL('./ui-source-manifest.json',import.meta.url),'utf8'));
for(const [p,h] of Object.entries(manifest)){const b=fs.readFileSync(path.join(root,p));const actual=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(actual!==h)throw Error('Pinned render source drift: '+p)}
function one(s,a,b){if(s.split(a).length!==2)throw Error('Render anchor changed '+a.slice(0,75));return s.replace(a,b)}
let html=read('index.html');
html=one(html,'<title>BONKLAND · Đấu trường kỹ năng</title>','<title>BONKLAND · Online QA</title>');
html=one(html,'<div class="lobby" id="lobby">','<div class="lobby" id="lobby" hidden>');
html=one(html,'<body>','<body>\n'+['online/client/online-play.css','online/client/visual-polish-lobby.css','online/client/visual-polish-match.css'].map(p=>'<link rel="stylesheet" href="'+p+'?v='+stamp(p)+'">').join('\n')+'\n'+read('online/client/lobby.html').trimEnd());
html=one(html,'<span id="score">','<span id="olSignal" role="status"></span><span id="score">');
html=html.replace('P tạm dừng, M bật/tắt tiếng và R chơi lại','M bật/tắt tiếng');
const patches={
 'src/engine/state.js':s=>{
  s=s.replace('const bodyScale=q=>','const bodyScale=q=>q.netScale??');
  s=s.replace('const maxHp=q=>','const maxHp=q=>q.netMaxHp??(').replace('vigorBonus(q.profile.heroClass):0)','vigorBonus(q.profile.heroClass):0))');
  s=s.replace('const maxStamina=q=>','const maxStamina=q=>q.netStamina??(').replace(':q.profile.heroClass.stamina\n',':q.profile.heroClass.stamina)\n');
  s=one(s,'function pendingDotHealth(q){','function pendingDotHealth(q){\n if(q.netStatus)return {bleed:q.netStatus.bleedHp||0,venom:q.netStatus.venomHp||0};');
  s=one(s,"const fighterName=q=>q===p?'Bạn':'Bot '+units.indexOf(q);","const fighterName=q=>q.netName??(q===p?'Bạn':'Bot '+units.indexOf(q));");
  s=one(s,'const leads=q=>','const leads=q=>q.netLead??(').replace('compareFighters(q,v)<0)\n','compareFighters(q,v)<0))\n');
  return s;
 },
 'src/engine/world.js':s=>one(s,"const visible=(q,other)=>!q.disguise&&!(time<(q.pokerStealthUntil||0))&&(tiles[cell(q)]!==5||cell(q)===cell(other))","const visible=(q,other)=>q===other||q.netVisible===true; // already filtered by the authoritative server"),
 'src/engine/arena.js':s=>{
  s=one(s,'let icons,actors=[],drops=[],effects=[],blades=[],traps=[],next=0,owner,loaded=false,itemSound,fruitSound','let icons,actors=[],drops=[],effects=[],blades=[],traps=[],netProps=[],next=0,owner,loaded=false,itemSound,fruitSound');
  s=one(s,'function ground(){','function ground(){\n  for(const m of netProps){if(m.kind==="tree-disguise")jackpot.disguise(m);else if(icons)art(morph,"active",m,time-m.since,{foliage});}');
  s=one(s,'scale:jackpot.active(s.owner)?1.6:1','scale:s.boost?1.6:1');
  s=one(s,"  g.fillStyle='#f3463444';g.fill()\n  g.strokeStyle='#ff5234';g.lineWidth=3;g.setLineDash([12,9]);g.stroke()","  const pulse=vfxReducedMotion?.55:.49+.21*Math.cos(5*Math.PI*(time-o.t))\n  g.globalAlpha*=pulse\n  g.fillStyle='#bb091c';g.fill()\n  onlineForestVisual.warning(o,reach,start,end)");
  s=one(s,"t/(o.state==='idle'?1.2:.72)%1","t/(o.state==='idle'?1.2:o.state==='charge'?.32:.72)%1");
  s=one(s,'return {takeHeld,itemCue,audio,prepareArt,reset,','function netAudio(e){if(!sfxReady()||!Number.isFinite(e.x)||!Number.isFinite(e.y))return;if(e.kind==="bossSound"&&["snort","charge","ram","wall","mushroom-hit-1","mushroom-hit-2","mushroom-hit-3"].includes(e.type))sound(e,e.type);else if(e.kind==="fruitSound"&&["hit-1","hit-2","break","land","heal"].includes(e.type))fruitAudio(e)(e.type);else if(e.kind==="itemCue"&&["chip","magnet","shield","banana-peel","giant-mushroom","sword","morph-charm"].includes(e.type))itemSound?.(e.type,"active",volume(e));}\n return {netAudio,takeHeld,itemCue,audio,prepareArt,reset,');
  s=one(s,'return {netAudio,takeHeld,itemCue,audio,prepareArt,reset,','function netPresentNeutral(v){const prev=actors;actors=v.map(o=>({...o,id:o.kind,hp:o.invulnerable?Infinity:o.hp??0,fruit:o.fruit||[],last:o.last??-Infinity,t:o.t??0,until:o.until??time+1,flash:o.flash??0}));return prev;}\n function netRestoreNeutral(v){actors=v}\n function netLoad(v){netPresentNeutral(v.neutral);drops=v.drops.map(o=>({...o,id:o.key}));effects=v.effects.map(o=>({...o,id:o.key}));blades=v.blades;traps=v.traps;netProps=v.props;}\n function netPresentBlades(v){blades=v}\n return {netAudio,netLoad,netPresentBlades,netPresentNeutral,netRestoreNeutral,takeHeld,itemCue,audio,prepareArt,reset,');
  return s;
 },
 'heroes/pirate/art.js':s=>{
  s=one(s,'burst(s.x,s.y,age,b,s.a,false)','if(s.publicMuzzle!==false)burst(s.x,s.y,age,b,s.a,false)');
  s=one(s,'return {active,portrait,reset,fire,stop,tick,body,paint,swing}',`function netPlay(point,key){
  if(!sfxReady()||!["Q","E"].includes(key)||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
  const at=time,volume=.64*clamp(1-dist(point,p)/780,0,1);
  if(volume<=.01)return;
  if(!buffers.has(key))buffers.set(key,fetch('heroes/pirate/'+key+'.wav').then(r=>r.arrayBuffer()).then(raw=>sfxCtx.decodeAudioData(raw)).catch(()=>null));
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||time-at>.15||!ready||pause)return;
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain();
   src.buffer=buf;gain.gain.value=volume;src.connect(gain).connect(sfxMaster);src.start();
  });
 }
 function netFire(e){
  if(!["Q","E"].includes(e.type)||typeof e.oid!=="string"||![e.x,e.y,e.angle,e.scale,e.range,e.speed].every(Number.isFinite))return;
  const a=e.angle,k=e.type==="E",dx=Math.cos(a),dy=Math.sin(a);
  const [mx,my]=muzzle(facing(a),k,a),x=e.x+mx*.51*e.scale,y=e.y+(-2+my*.51)*e.scale;
  const offset=Math.max(0,(x-e.x)*dx+(y-e.y+26)*dy);
  const shot={id:e.oid,x,y,k,a,dx,dy,fire:e.at,offset,limit:e.range,speed:e.speed,arrow:{sx:e.x,sy:e.y},d:0,publicMuzzle:true};
  const i=shots.findIndex(s=>s.id===e.oid);if(i>=0)shots[i]=shot;else shots.push(shot);
  netPlay(e,e.type);
 }
 function netStop(e){
  if(typeof e.oid!=="string"||![e.x,e.y].every(Number.isFinite))return;
  const s=shots.find(s=>s.id===e.oid);
  if(!s)return;
  s.d=Math.hypot(e.x-s.arrow.sx,e.y-s.arrow.sy);s.hit=e.hit;s.stop=Math.max(.001,e.at-s.fire);
 }
 function netUpdate(arrows){
  const visibleShots=new Set();
  for(const arrow of arrows){
   const type=arrow.move?.firearm;if(!["Q","E"].includes(type))continue;
   visibleShots.add(arrow.id);let s=shots.find(s=>s.id===arrow.id);
   if(!s){s={id:arrow.id,x:arrow.x,y:arrow.y-26,k:type==="E",a:arrow.angle,dx:arrow.dx,dy:arrow.dy,fire:time,offset:0,limit:Math.max(1,arrow.remaining),speed:arrow.speed,arrow:{sx:arrow.x,sy:arrow.y},d:0,publicMuzzle:false};shots.push(s)}
   if(s.stop==null)s.d=Math.hypot(arrow.x-s.arrow.sx,arrow.y-s.arrow.sy);
  }
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(s.stop==null?!visibleShots.has(s.id):time-s.fire>s.stop+.58)shots.splice(i,1)}
 }
 return {active,portrait,reset,fire,stop,tick,body,paint,swing,netFire,netStop,netUpdate}`);
  return s;
 },
 'heroes/windwalker/art.js':s=>one(s,'return {portrait,unit,projectile,path,ground,tick,impact,sound,reset(){paths.length=0}}','return {portrait,unit,projectile,path,ground,tick,impact,sound,netLoad(v){paths.splice(0,paths.length,...v)},reset(){paths.length=0}}'),
 'heroes/jackpot/art.js':s=>one(s,'g.drawImage(icons[(key+m*(j===1?-1:1)+icons.length*3)%icons.length],x-16,y-16,32,32)','const publicKey=key<0?Math.floor(t*17+j*3)%icons.length:key;g.drawImage(icons[(publicKey+m*(j===1?-1:1)+icons.length*3)%icons.length],x-16,y-16,32,32)').replace('if(t<1.4||t>=2.2||reduced.matches)return','if(key<0||t<1.4||t>=2.2||reduced.matches)return'),
};
for(const [p,fn] of Object.entries(patches)){
 const name='online/client/generated/'+p.replaceAll('/','_');
 write(name,'// GENERATED render-only adaptation from pinned Balance V2 + IQ bot 4b408fb-0cc826e; do not edit.\n'+fn(read(p)));
 const re=new RegExp('src="'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\?[^"]+"');
 if(!re.test(html))throw Error('script missing '+p);
 const version=p==='src/engine/arena.js'?crypto.createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex').slice(0,12):p==='heroes/jackpot/art.js'?'3029dd1-tree':p==='src/engine/state.js'?'common-cores-1':'4b408fb-0cc826e-render-1';
 html=html.replace(re,'src="'+name+'?v='+version+'"');
}
// Retain native art/combat helpers needed for rendering and pixel hit tests. Never load offline bot or match bootstrap.
for(const p of ['src/engine/bot.js','src/ui/touch.js','src/engine/match.js']){
 const re=new RegExp('<script src="'+p.replaceAll('.','\\.')+'\\?[^"]+"></script>');if(!re.test(html))throw Error('script missing '+p);html=html.replace(re,'');
}
for(const p of ['assets/arena/bosses/art.js','assets/arena/bosses/effects.js','assets/arena/items/effects.js','src/engine/render.js']){
 const pattern=new RegExp('(src="'+p.replaceAll('.','\\.')+'\\?v=)[^"]+');
 if(!pattern.test(html))throw Error('Missing forest visual asset '+p);
 html=html.replace(pattern,'$1'+stamp(p));
}
html=html.replace(/<script src="assets\/arena\/items\/effects\.js\?v=[^"]+"><\/script>/,m=>m+'\n<script src="online/client/forest-visual.js?v='+stamp('online/client/forest-visual.js')+'"></script>');
html=html.replace('<span><strong>P</strong> Tạm dừng</span>','<span>Trận Online không tạm dừng</span>');
html=one(html,'</body>',['online/client/visual-polish-arena.js','online/client/online-render.js','online/client/visual-polish-feedback.js','online/client/presentation.js'].map(p=>'<script src="'+p+'?v='+stamp(p)+'"></script>').join('\n')+'\n<script type="module" src="online/client/online-entry.mjs?v='+stamp('online/client/online-entry.mjs')+'"></script></body>');
write('online-play.html',html);
console.log('Generated isolated Online page; original index and engine unchanged.');
