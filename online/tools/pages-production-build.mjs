import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
// Dedicated Online-only public Pages artifact. Existing QA build is intentionally unchanged.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const args=process.argv.slice(2), localTest=args.includes('--local-test');
const outArg=args.indexOf('--out');
const out=path.resolve(root,outArg<0?'dist':args[outArg+1]||'');
const expectedRoot=path.join(root,'online','.qa-build');
if(outArg>=0&&!args[outArg+1])throw Error('Missing --out path');
if(localTest&&(!out.startsWith(expectedRoot+path.sep)||out===expectedRoot))throw Error('Local test output must be under online/.qa-build');
if(!localTest&&out!==path.join(root,'dist'))throw Error('Production output must be root dist');
if(fs.existsSync(out))throw Error('Output must not exist; start with a clean build directory: '+out);
const raw=process.env.BONK_ONLINE_API_URL;
if(!raw)throw Error('BONK_ONLINE_API_URL is required; no default QA or localhost endpoint');
let endpoint;try{endpoint=new URL(raw)}catch{throw Error('Invalid BONK_ONLINE_API_URL')}
const isLoopback=endpoint.hostname==='127.0.0.1'||endpoint.hostname==='localhost';
if(endpoint.username||endpoint.password||endpoint.search||endpoint.hash||endpoint.pathname!=='/'||
   (localTest?!(isLoopback&&endpoint.protocol==='http:'&&endpoint.port):endpoint.protocol!=='https:'||isLoopback||endpoint.hostname==='bonkland-online-qa.bonkland-network.workers.dev'))throw Error('Invalid public endpoint origin');
const base=endpoint.origin, ws=base.replace(/^http/,'ws');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const one=(s,a,b)=>{if(typeof a==='string'){if(s.split(a).length!==2)throw Error('Production anchor changed: '+a.slice(0,110));return s.replace(a,b)}const matches=s.match(new RegExp(a.source,a.flags.includes('g')?a.flags:a.flags+'g'));if(matches?.length!==1)throw Error('Production anchor count: '+a);return s.replace(a,b)};
let html=read('online-play.html');
html=one(html,'<title>BONKLAND · Online QA</title>','<title>BONKLAND · Online Beta</title>');
html=one(html,/<div class="ol-fields">\s*<label>Mã truy cập QA<input id="onlineQa"[^>]*><\/label>\s*<\/div>/,'');
html=one(html,'MÁY CHỦ THỬ NGHIỆM','ONLINE BETA');
html=one(html,'Mỗi trận cần 2–10 người chơi. Bot sẽ vào các chỗ còn trống.','Mỗi trận cần 2–10 người chơi. Bot sẽ vào các chỗ còn trống. Chỉ tính lượt khi bắt đầu trận; nếu phòng chờ hết hạn, hãy tạo lại.');
html=one(html,/<div class="lobby" id="lobby" hidden>[\s\S]*?(?=<main id="matchScreen")/,'<div id="lobby" hidden inert></div>\n');
html=one(html,/<script src="src\/ui\/lobby\.js\?[^"]+"><\/script>/,'');
// Offline-only controls have no public entry. The few native HUD compatibility nodes remain hidden/inert.
for(const id of ['practiceLvl','practiceCd','practiceSetup','ai','reset','changeHero','touchPause','touchRanks','touchFullscreen']){
 const re=new RegExp('<button id="'+id+'"[^>]*>[\\s\\S]*?<\\/button>');
 html=one(html,re,'');
}
html=one(html,/<section id="pauseOverlay" hidden>[\s\S]*?(?=<div id="endActions")/,'<section id="pauseOverlay" hidden inert></section>\n  ');
html=one(html,/<div id="endActions" hidden>[\s\S]*?<\/div>/,'<div id="endActions" hidden inert></div>');
html=one(html,/<nav id="practicePager"[^>]*>[\s\S]*?<\/nav>/,'<nav id="practicePager" hidden inert aria-hidden="true"><span id="practicePageLabel"></span><button id="practicePrev" type="button" tabindex="-1" disabled></button><button id="practiceNext" type="button" tabindex="-1" disabled></button></nav>');
html=one(html,/<script type="module" src="online\/client\/online-entry\.mjs\?[^"]+"><\/script>/,'<script type="module" src="online/client/production-entry.mjs?v=public-beta-4"></script>');
html=one(html,/<script src="online\/client\/online-render\.js\?[^"]+"><\/script>/,'<script src="online/client/online-render.js?v=public-beta-7-combat-cadence"></script>');
html=one(html,/<script src="online\/client\/presentation\.js\?[^"]+"><\/script>/,'<script src="online/client/portrait-preview.js?v=portrait-lazy-2"></script><script src="online/client/presentation.js?v=portrait-lazy-2"></script>');
html=one(html,/online\/client\/online-play\.css\?[^"]+/,'online/client/online-play.css?v=portrait-lazy-2');
html=one(html,'<span id="olSignal" role="status"></span>','<span id="olSignal" role="status"></span><span id="frameRate" title="FPS hiển thị trên máy bạn, khác ping"></span>');
html=one(html,'<details class="ol-find">','<details class="ol-find" open>');
html=one(html,'<main id="matchScreen"',`<section id="onlineLoading" hidden tabindex="-1" aria-labelledby="onlineLoadingTitle">
 <div class="ol-load-card"><h1>BONKLAND</h1><h2 id="onlineLoadingTitle">Đang chuẩn bị đấu trường</h2>
 <p id="onlineLoadingHero"></p><progress id="onlineLoadingProgress" max="100" aria-label="Tiến độ tải tướng"></progress>
 <p id="onlineLoadingText" role="status" aria-live="polite">Đang tải bản đồ và tài nguyên…</p>
 <button id="onlineLoadingBack" type="button">Về sảnh</button></div>
</section><main id="matchScreen"`);

html=one(html,'<ol id="onlineSeats"></ol>','<p id="olQueueTime" hidden><strong>Đã chờ: 00:00</strong></p><ol id="onlineSeats"></ol>');
// Quick queue is a distinct experience; no simulated private room/bot rows while waiting.
let presentation=read('online/client/presentation.js');
presentation=one(presentation,/ function portrait\(canvas,id\)\{[\s\S]*?\n \}\n const thumbs=new Map\(\)/,` function portrait(canvas,id){
  if(canvas.id==='olScene')onlinePortraits.select(canvas,id);else onlinePortraits.drawStatic(canvas,id)
 }
 const thumbs=new Map()`);
presentation=one(presentation,"Promise.allSettled([pics[1].decode(),...Array.from(portraits,requestSprite)]).then", "onlinePortraits.readyStatic().then");


presentation=one(presentation,' function room(r){',` let queueSince=null,queueTimer=null,queueRoom=null;
 function stopQueue(){clearInterval(queueTimer);queueTimer=null;queueSince=null;queueRoom=null;el('olQueueTime').hidden=true}
 function queueTick(){
  if(!queueRoom||queueSince===null)return;
  const elapsed=Math.max(0,Math.floor((performance.now()-queueSince)/1000));
  const clock=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0');
  const countdown=queueRoom.humans>=2&&Number.isFinite(queueRoom.startAt)?Math.max(0,Math.min(5,Math.ceil((queueRoom.startAt-Date.now())/1000))):null;
  el('olQueueTime').firstElementChild.textContent='Đã chờ: '+clock+(countdown!==null?' · Bắt đầu sau '+countdown+'s':'');
 }
 function room(r){`);
presentation=one(presentation,"  const privateRoom=r.mode==='private'",`  const privateRoom=r.mode==='private'
  el('onlineLeave').textContent=privateRoom?'Rời phòng':'Hủy tìm trận';
  el('onlineSeats').hidden=!privateRoom;
  el('olCount').hidden=false;el('olCount').parentElement.hidden=false;
  if(!privateRoom){
   el('onlineRoomLabel').textContent='Đang tìm trận';
   el('onlineStart').hidden=true;
   el('onlineCopy').hidden=true;
   el('olCount').textContent=r.humans+' / 10 người chơi';
   el('olHint').textContent=r.humans<2?'Đang tìm đối thủ. Cần ít nhất 2 người để bắt đầu.':'Đã đủ người. Đang gom thêm người chơi trước khi vào trận.';
   el('onlineSeats').replaceChildren();
   queueRoom=r;
   if(queueSince===null)queueSince=performance.now();
   el('olQueueTime').hidden=false;
   queueTick();
   if(queueTimer===null)queueTimer=setInterval(queueTick,250);
   return;
  }
  stopQueue();
  if(r.humans<2){
   el('onlineRoomLabel').textContent=r.code?'Mã mời · '+r.code:'Đang lấy mã phòng…';
   el('onlineCopy').hidden=!r.code;
   el('onlineStart').hidden=true;
   el('onlineSeats').hidden=true;el('onlineSeats').replaceChildren();
   el('olCount').hidden=true;el('olCount').parentElement.hidden=true;
   el('olHint').textContent=r.code?'Gửi mã này cho bạn bè. Khi có người tham gia, phòng sẽ hiện danh sách.':'Đang nhận mã mời từ máy chủ…';
   el('onlineLeave').textContent=r.code?'Rời phòng':'Hủy tạo phòng';
   return;
  }`);
presentation=one(presentation,' function status(s){',` function status(s){
  if(['idle','closed','playing','ended','offline'].includes(s))stopQueue();
  else if(s==='preparing'&&queueRoom){clearInterval(queueTimer);queueTimer=null;el('olQueueTime').hidden=true;el('olHint').textContent='Đã tìm thấy trận; đang tải tài nguyên…'}
 `);

// Only the generated public copy has no QA field or offline-control dependency. QA code stays byte-identical.
let renderer=read('online/client/online-render.js');
renderer=one(renderer,'function onlineResetView(){',`function onlineLoadingHide(focus=false){
 const box=onlineEl('onlineLoading');if(box.hidden)return;box.hidden=true;gameScreen.inert=false;if(focus&&!gameScreen.hidden)gameScreen.focus()
}
function onlineLoadingShow(hero){
 const box=onlineEl('onlineLoading');onlineEl('onlineLoadingTitle').textContent='Đang chuẩn bị đấu trường';
 onlineEl('onlineLoadingHero').textContent='Tướng: '+hero;onlineEl('onlineLoadingText').textContent='Đang tải bản đồ và tài nguyên…';
 onlineEl('onlineLoadingProgress').removeAttribute('value');onlineEl('onlineLoadingBack').onclick=onlineReturn;
 gameScreen.inert=true;box.hidden=false;box.focus()
}
function onlineLoadingProgress(n){
 const bar=onlineEl('onlineLoadingProgress');bar.value=n;
 onlineEl('onlineLoadingText').textContent=n<100?'Đang tải hình tướng · '+n+'%':'Đang hoàn tất tải đấu trường…'
}
function onlineLoadingReady(){
 onlineEl('onlineLoadingProgress').value=100;onlineEl('onlineLoadingTitle').textContent='Sẵn sàng!';
 onlineEl('onlineLoadingText').textContent='Đã tải xong. Chờ các đấu sĩ khác sẵn sàng…'
}
function onlineResetView(){onlineLoadingHide();`);
renderer=one(renderer,"onlineEl('onlineLobby').hidden=true;gameScreen.hidden=false;gameScreen.focus();","onlineEl('onlineLobby').hidden=true;gameScreen.hidden=false;onlineLoadingShow(onlineClass(onlineRoster.get(msg.self)?.hero).name);");
renderer=one(renderer,"if(gen===onlineLoadGen)score.textContent='Đang tải tướng '+n+'%'","if(gen===onlineLoadGen){score.textContent='Đang tải tướng '+n+'%';onlineLoadingProgress(n)}");
renderer=one(renderer,"if(gen!==onlineLoadGen)return;mapTerrain();","if(gen!==onlineLoadGen)return;mapTerrain();onlineLoadingReady();");
renderer=one(renderer,"if(typeof updateBattleMusic==='function')updateBattleMusic();","if(typeof updateBattleMusic==='function')updateBattleMusic();onlineLoadingHide(true);");

renderer=one(renderer,"qaCode:onlineEl('onlineQa').value,",'');
renderer=one(renderer,"onlineEl(id).hidden=true;","{const el=onlineEl(id);if(el)el.hidden=true;}");
// Public-mode error presentation; do not expose raw internal server error strings.
renderer=one(renderer,'function onlineProfile(){',`let onlineRateWait=null,onlineRateTimer=null;
function onlineRateMessage(){
 if(!onlineRateWait)return '';
 const seconds=Math.ceil((onlineRateWait.until-Date.now())/1000);
 if(seconds<=0){onlineRateWait=null;clearInterval(onlineRateTimer);onlineRateTimer=null;return 'Bạn có thể thử lại.'}
 return 'Bạn thao tác quá nhanh. Thử lại sau '+seconds+' giây.'+(onlineRateWait.scope==='invalid'?' Bạn vẫn có thể nhập mã đúng.':'');
}
function onlineRateTick(){const el=onlineEl('onlineStatus');if(onlineTransport?.phase==='idle'&&el.textContent.startsWith('Bạn thao tác quá nhanh'))el.textContent=onlineRateMessage();else if(!onlineRateWait||Date.now()>=onlineRateWait.until){onlineRateWait=null;clearInterval(onlineRateTimer);onlineRateTimer=null}}
function onlineRateBlocked(method,profile){
 const w=onlineRateWait;if(!w||Date.now()>=w.until)return false;
 const blocked=w.scope==='all'||w.scope==='join'&&method==='join'||w.scope==='allocate'&&method!=='join'||w.scope==='invalid'&&method==='join'&&profile.code.trim().toUpperCase()===w.code;
 if(blocked)onlineEl('onlineStatus').textContent=onlineRateMessage();return blocked;
}
function onlinePublicError(code,detail){
 if(code==='rate_limit'&&Number.isInteger(detail?.retryAfter)&&detail.retryAfter>=1&&detail.retryAfter<=60&&['all','join','allocate','invalid'].includes(detail.rateScope)){
  onlineRateWait={until:Date.now()+detail.retryAfter*1000,scope:detail.rateScope,code:detail.attemptCode||''};
  if(onlineRateTimer===null)onlineRateTimer=setInterval(onlineRateTick,250);
  const message=onlineRateMessage();onlineEl('onlineStatus').textContent=message;ui.notice.textContent=message;return;
 }
 const labels={network_room_requests_daily:'Mạng của bạn đã dùng hết lượt tạo/vào/tìm phòng hôm nay. Hạn mức mở lại lúc 07:00.',network_create_daily:'Mạng của bạn đã dùng hết lượt tạo phòng hôm nay. Bạn vẫn có thể vào phòng nếu còn lượt.',server_room_requests_daily:'Máy chủ đã hết lượt yêu cầu vào phòng hôm nay. Hạn mức mở lại lúc 07:00.',server_create_daily:'Máy chủ đã hết lượt tạo phòng hôm nay. Hạn mức mở lại lúc 07:00.',server_network_daily:'Máy chủ đã hết hạn mức mạng mới hôm nay. Hạn mức mở lại lúc 07:00.',network_socket_daily:'Mạng của bạn đã hết lượt kết nối hôm nay. Hạn mức mở lại lúc 07:00.',server_socket_daily:'Máy chủ đã hết lượt kết nối hôm nay. Hạn mức mở lại lúc 07:00.',room_socket_rate:'Phòng nhận quá nhiều kết nối trong thời gian ngắn. Hãy thử lại sau 1 phút.',server_match_daily:'Máy chủ đã hết hạn mức trận hôm nay. Hạn mức mở lại lúc 07:00.',waiting_full:'Hiện có quá nhiều phòng chờ. Hãy thử lại sau.',active_full:'Đang có 3 trận chạy. Hãy thử lại sau khi có trận kết thúc.',public_capacity:'Máy chủ gần hết hạn mức hoặc phòng đang đông. Bạn thử lại sau.',public_unavailable:'Máy chủ tạm thời chưa sẵn sàng. Bạn thử lại sau.',public_paused:'Online đang tạm dừng. Bạn thử lại sau.',room_expired:'Hết thời gian chờ. Hãy bấm Chơi ngay để tìm lại hoặc tạo phòng.',rate_limit:'Bạn thao tác quá nhanh. Chờ một chút rồi thử lại.',invalid_code:'Mã phòng không hợp lệ.',name_used:'Tên đã được dùng trong phòng. Hãy chọn tên khác.',not_available:'Không tìm thấy phòng hoặc phòng đã hết hạn.',invalid_profile:'Tên hoặc tướng không hợp lệ.',busy:'Máy chủ đang đông. Thử lại sau.',build_mismatch:'Đã có phiên bản mới. Vui lòng tải lại trang.',prepare_failed:'Không thể chuẩn bị trận. Hãy thử lại.',asset_load_failed:'Không tải được tài nguyên trận. Vui lòng về sảnh và thử lại.',reconnect_exhausted:'Mất kết nối quá lâu. Hãy thử lại.',socket_error:'Không kết nối được máy chủ.'};
 if((['public_capacity','public_unavailable','public_paused','prepare_failed','room_expired','server_match_daily','active_full','waiting_full','network_room_requests_daily','network_create_daily','server_create_daily','server_room_requests_daily','server_network_daily','network_socket_daily','server_socket_daily','room_socket_rate'].includes(code)&&onlineTransport?.phase==='idle'&&(!onlineEl('onlineWaiting').hidden||!gameScreen.hidden))||(code==='reconnect_exhausted'&&gameScreen.hidden&&!onlineEl('onlineWaiting').hidden))onlineReturn();
 const message=Object.hasOwn(labels,code)?labels[code]:'Không thể thực hiện lúc này. Bạn thử lại sau.';
 onlineEl('onlineStatus').textContent=message;ui.notice.textContent=message;if(!onlineEl('onlineLoading').hidden)onlineEl('onlineLoadingText').textContent=message;
}
function onlinePrivateInvite(code){
 onlineEl('onlineWaiting').hidden=false;onlineEl('onlineProfile').hidden=true;
 onlinePresentation.room({mode:'private',code,humans:1,slots:10,youHost:true,players:[]});
 onlineEl('onlineCopy').hidden=!code;onlineEl('onlineCopy').onclick=()=>navigator.clipboard?.writeText(code).catch(()=>{});
 onlineEl('onlineRoomLabel').dataset.code=code||'';
}
function onlineProfile(){`);
renderer=one(renderer,"onlineEl('onlineStatus').textContent=e.message","if(method==='create'&&client.phase==='idle'&&!onlineEl('onlineWaiting').hidden)onlineReturn();onlinePublicError(e.message,e)");
renderer=one(renderer,"await client[method](profile)","if(method==='create')onlinePrivateInvite('');const allocated=await client[method](profile);if(method==='create'&&allocated?.code&&['allocating','connecting','authenticating','reconnecting'].includes(client.phase))onlinePrivateInvite(allocated.code)");
renderer=one(renderer,"const profile=onlineProfile();sessionStorage.setItem", "const profile=onlineProfile();if(onlineRateBlocked(method,profile))return;if(method==='join'&&!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(profile.code.toUpperCase())){onlinePublicError('invalid_code');return}sessionStorage.setItem");
renderer=one(renderer,"error(code){onlineEl('onlineStatus').textContent=code;ui.notice.textContent=code}","error:onlinePublicError");
// Close before emitting prepare failure so idle status cannot erase the code; public artifact only.
let transport=read('online/client/bonk-online-client.mjs');
transport=one(transport,"this.emit('onError',errorCode(m,'prepare_failed'));this.close({forget:true});return","this.close({forget:true});this.emit('onError',errorCode(m,'prepare_failed'));return");
const mismatch="this.emit('onError','build_mismatch');this.close({forget:false});return";
if(transport.split(mismatch).length!==3)throw Error('Unexpected build mismatch anchors');
transport=transport.replaceAll(mismatch,"this.close({forget:false});this.emit('onError','build_mismatch');return");
transport=one(transport,"if(this.closed||this.phase==='ended'){this.stopTimers();return}if(e.code===1008", "if(this.closed||this.phase==='ended'){this.stopTimers();return}if(e.reason==='room_expired'){this.close({forget:true});this.emit('onError','room_expired');return}if(e.code===1008");
// Canceling an in-flight create must not reopen a stale room after the HTTP response.
transport=one(transport,"this.closed=false;this.status('allocating');","this.closed=false;const allocationGen=this.generation;this.status('allocating');");
transport=one(transport,"const out=await res.json();if(!res.ok","const out=await res.json();if(this.closed||allocationGen!==this.generation)return null;if(!res.ok");
transport=one(transport,"}catch(err){this.status('idle');","}catch(err){if(this.closed||allocationGen!==this.generation)return null;this.status('idle');");
const entryTemplate=one(read('online/tools/production-entry-template.mjs'),/bonk-online-client\.mjs\?v=[^']+/, 'bonk-online-client.mjs?v='+crypto.createHash('sha256').update(transport).digest('hex').slice(0,12));
const files=new Map();
const add=(name,data)=>{if(!name||path.isAbsolute(name)||name.split('/').some(x=>x==='..'||x==='.'||!x))throw Error('Unsafe asset path '+name);if(files.has(name))throw Error('Duplicate output '+name);files.set(name,Buffer.isBuffer(data)?data:Buffer.from(data));};
const copy=name=>{if(!files.has(name)){const f=path.join(root,name);if(!fs.lstatSync(f).isFile())throw Error('Only regular asset files: '+name);add(name,fs.readFileSync(f))}};
const onlineCss=read('online/client/online-play.css')+'\n'+read('online/tools/portrait-preview-style.css')+'\n'+read('online/tools/production-loading-style.css');
const clientStamp=(body)=>crypto.createHash('sha256').update(body).digest('hex').slice(0,12);
for(const [name,body] of [['online-render.js',renderer],['presentation.js',presentation],['online-play.css',onlineCss]]){
 const re=new RegExp('online/client/'+name.replace('.','\\.')+'\\?v=[^"]+');
 html=one(html,re,'online/client/'+name+'?v='+clientStamp(body));
}
html=one(html,/online\/client\/production-entry\.mjs\?v=[^"]+/, 'online/client/production-entry.mjs?v='+clientStamp(entryTemplate));
add('index.html',html);
add('online/client/online-render.js',renderer);
add('online/client/presentation.js',presentation);
add('online/client/portrait-preview.js',read('online/tools/portrait-preview-template.js'));
const atlasManifest=JSON.parse(read('online/tools/portrait-atlas-manifest.json'));
for(const [file,hash] of Object.entries(atlasManifest.sources))if(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')!==hash)throw Error('Portrait atlas source changed; run online/tools/make-portrait-atlas.py: '+file);
const atlasBytes=fs.readFileSync(path.join(root,'online/tools/portrait-atlas.png'));
if(crypto.createHash('sha256').update(atlasBytes).digest('hex')!==atlasManifest.atlasSha256)throw Error('Portrait atlas hash mismatch');
add('online/client/portrait-atlas.png',atlasBytes);

add('online/client/online-play.css',onlineCss);
add('online/client/bonk-online-client.mjs',transport);
add('online/client/production-entry.mjs',entryTemplate);
add('online/client/production-config.mjs','// Public endpoint only; generated at build time. No secrets.\nexport const baseUrl='+JSON.stringify(base)+';\n');
for(const ref of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const p=ref[1].split('?')[0];if(!p||p.startsWith('data:'))continue;if(p.includes(':')||p.startsWith('/'))throw Error('Unexpected remote resource '+p);copy(p)}
// Dynamically requested art/audio and original sheet fallbacks. Do not copy HTML, source docs, QA files or unrelated JS.
const media=new Set(['.png','.webp','.svg','.wav','.mp3','.ogg']);
function assets(dir){for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const p=dir+'/'+item.name;if(item.isDirectory()){if(!item.name.startsWith('_'))assets(p)}else if(item.isFile()&&media.has(path.extname(item.name).toLowerCase()))copy(p)}}
assets('assets');assets('heroes');
copy('assets/announcer/ATTRIBUTION.md'); // Preserve explicit CC BY-SA attribution as well as in-game credits.
for(const name of ['pose2.js','combo4.js','combo8.js','pose6.js','pose7.js','spin-v1.js','online/client/bonk-online-client.mjs','online/shared/view-delta.mjs'])copy(name);
const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'");
if(!inline.length)throw Error('Expected hashed inline initialization');
const csp=["default-src 'self'","script-src 'self' "+inline.join(' '),"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","media-src 'self' data: blob:","font-src 'self'","connect-src 'self' "+base+" "+ws,"object-src 'none'","frame-ancestors 'none'","base-uri 'none'","form-action 'none'","worker-src 'self' blob:"].join('; ');
add('_headers',`/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Content-Security-Policy: ${csp}\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/online/client/production-config.mjs\n  Cache-Control: no-store\n`);
add('_redirects','/online-play / 302\n/online-play.html / 302\n');
add('404.html','<!doctype html><html lang="vi"><meta charset="utf-8"><title>Không tìm thấy · BONKLAND</title><p>Không tìm thấy trang.</p><a href="/">Về sảnh Online</a></html>\n');
const forbidden=['online-play.html','src/engine/bot.js','src/engine/match.js','src/ui/touch.js','src/ui/lobby.js','online/client/lobby.html','online/client/online-entry.mjs','online/server/server-runtime.mjs','assets/arena/items/preview.html'];
for(const p of forbidden)if(files.has(p))throw Error('Offline/QA artifact leaked: '+p);
if(/id="onlineQa"|data-mode=|id="practiceConfig"|id="heroConfirm"|id="modeScreen"/.test(html))throw Error('Offline/QA entry UI leaked');
if([...files.keys()].some(p=>/^online\/(?:server|tests|proof|tools|docs)\//.test(p)||(/\.(?:jsonc|map|md|env)$/.test(p)&&p!=='assets/announcer/ATTRIBUTION.md')))throw Error('Forbidden release artifact');
fs.mkdirSync(out,{recursive:true});
for(const [name,data] of files){let f=path.join(out,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,data)}
console.log(JSON.stringify({output:path.relative(root,out),mode:localTest?'LOCAL_TEST_ONLY':'PUBLIC_ONLINE_ONLY',endpoint:base,files:files.size,bytes:[...files.values()].reduce((a,b)=>a+b.length,0),indexSha256:crypto.createHash('sha256').update(files.get('index.html')).digest('hex')}));
