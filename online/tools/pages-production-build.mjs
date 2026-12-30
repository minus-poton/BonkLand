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
html=one(html,/<section id="pauseOverlay" hidden>[\s\S]*?(?=<div id="endActions")/,'<section id="pauseOverlay" hidden inert><span id="frameRate"></span></section>\n  ');
html=one(html,/<div id="endActions" hidden>[\s\S]*?<\/div>/,'<div id="endActions" hidden inert></div>');
html=one(html,/<nav id="practicePager"[^>]*>[\s\S]*?<\/nav>/,'<nav id="practicePager" hidden inert aria-hidden="true"><span id="practicePageLabel"></span><button id="practicePrev" type="button" tabindex="-1" disabled></button><button id="practiceNext" type="button" tabindex="-1" disabled></button></nav>');
html=one(html,/<script type="module" src="online\/client\/online-entry\.mjs\?[^"]+"><\/script>/,'<script type="module" src="online/client/production-entry.mjs?v=public-beta-2"></script>');
html=one(html,/<script src="online\/client\/online-render\.js\?[^"]+"><\/script>/,'<script src="online/client/online-render.js?v=public-beta-2"></script>');
// Only the generated public copy has no QA field or offline-control dependency. QA code stays byte-identical.
let renderer=read('online/client/online-render.js');
renderer=one(renderer,"qaCode:onlineEl('onlineQa').value,",'');
renderer=one(renderer,"onlineEl(id).hidden=true;","{const el=onlineEl(id);if(el)el.hidden=true;}");
// Public-mode error presentation; do not expose raw internal server error strings.
renderer=one(renderer,'function onlineProfile(){',`function onlinePublicError(code){
 const labels={public_capacity:'Máy chủ gần hết hạn mức hoặc phòng đang đông. Bạn thử lại sau.',public_unavailable:'Máy chủ tạm thời chưa sẵn sàng. Bạn thử lại sau.',public_paused:'Online đang tạm dừng. Bạn thử lại sau.',rate_limit:'Bạn thao tác quá nhanh. Chờ một chút rồi thử lại.',invalid_code:'Mã phòng không hợp lệ.',not_available:'Không tìm thấy phòng hoặc phòng đã hết hạn.',invalid_profile:'Tên hoặc tướng không hợp lệ.',busy:'Máy chủ đang đông. Thử lại sau.',build_mismatch:'Đã có phiên bản mới. Vui lòng tải lại trang.',prepare_failed:'Không thể chuẩn bị trận. Hãy thử lại.',reconnect_exhausted:'Mất kết nối quá lâu. Hãy thử lại.',socket_error:'Không kết nối được máy chủ.'};
 if(['public_capacity','public_unavailable','public_paused','prepare_failed'].includes(code)&&onlineTransport?.phase==='idle'&&(!onlineEl('onlineWaiting').hidden||!gameScreen.hidden))onlineReturn();
 const message=Object.hasOwn(labels,code)?labels[code]:'Không thể thực hiện lúc này. Bạn thử lại sau.';
 onlineEl('onlineStatus').textContent=message;ui.notice.textContent=message;
}
function onlineProfile(){`);
renderer=one(renderer,"onlineEl('onlineStatus').textContent=e.message","onlinePublicError(e.message)");
renderer=one(renderer,"const profile=onlineProfile();sessionStorage.setItem", "const profile=onlineProfile();if(method==='join'&&!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(profile.code.toUpperCase())){onlinePublicError('invalid_code');return}sessionStorage.setItem");
renderer=one(renderer,"error(code){onlineEl('onlineStatus').textContent=code;ui.notice.textContent=code}","error:onlinePublicError");
// Close before emitting prepare failure so idle status cannot erase the code; public artifact only.
let transport=read('online/client/bonk-online-client.mjs');
transport=one(transport,"this.emit('onError',m.code||'prepare_failed');this.close({forget:true});return","this.close({forget:true});this.emit('onError',m.code||'prepare_failed');return");
const mismatch="this.emit('onError','build_mismatch');this.close({forget:false});return";
if(transport.split(mismatch).length!==3)throw Error('Unexpected build mismatch anchors');
transport=transport.replaceAll(mismatch,"this.close({forget:false});this.emit('onError','build_mismatch');return");
const entryTemplate=read('online/tools/production-entry-template.mjs');
const files=new Map();
const add=(name,data)=>{if(!name||path.isAbsolute(name)||name.split('/').some(x=>x==='..'||x==='.'||!x))throw Error('Unsafe asset path '+name);if(files.has(name))throw Error('Duplicate output '+name);files.set(name,Buffer.isBuffer(data)?data:Buffer.from(data));};
const copy=name=>{if(!files.has(name)){const f=path.join(root,name);if(!fs.lstatSync(f).isFile())throw Error('Only regular asset files: '+name);add(name,fs.readFileSync(f))}};
add('index.html',html);
add('online/client/online-render.js',renderer);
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
