import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const out=path.join(root,'online','.qa-build','worker-assets');
if(fs.existsSync(out))throw Error('QA assets already exist; use a fresh build checkout');
const files=new Map(),read=p=>fs.readFileSync(path.join(root,p));
function add(name,data){if(path.isAbsolute(name)||name.split('/').some(x=>!x||x==='..'||x==='.'))throw Error('Unsafe asset path '+name);if(!files.has(name))files.set(name,Buffer.isBuffer(data)?data:Buffer.from(data));}
function copy(name){const f=path.join(root,name);if(!fs.lstatSync(f).isFile())throw Error('Not a regular asset '+name);add(name,read(name));}
let html=read('online-play.html').toString('utf8');
const entry='online/client/online-entry.mjs',stamp=crypto.createHash('sha256').update(read(entry)).digest('hex').slice(0,12);
const entryRef=/online\/client\/online-entry\.mjs\?v=[^" ]+/g;
if([...html.matchAll(entryRef)].length!==1||!html.includes('id="onlineQa"'))throw Error('QA entry changed: expected invite gate');
html=html.replace(entryRef,entry+'?v='+stamp);
const qaField='<label>Mã truy cập QA';if(html.split(qaField).length!==2)throw Error('QA lobby map anchor changed');
html=html.replace(qaField,'<fieldset id="onlineMapChoices"><legend>Chọn bản đồ</legend><div class="ol-map-list"><label><input type="radio" name="onlineMap" value="classic"><img src="assets/arena/forest-card.webp" alt=""><span>Đấu trường gốc</span></label><label><input type="radio" name="onlineMap" value="crater"><img src="assets/crater/card.webp" alt=""><span>Miệng Núi Lửa</span></label><label><input type="radio" name="onlineMap" value="random" checked><b aria-hidden="true">?</b><span>Ngẫu nhiên</span></label></div></fieldset>'+qaField);
const roomHead='<span>FFA · 6 phút</span>';if(html.split(roomHead).length!==2)throw Error('QA room map anchor changed');
html=html.replace(roomHead,'<span id="onlineRoomMap">Bản đồ: Ngẫu nhiên</span>'+roomHead);
for(const p of ['online/client/online-render.js','online/client/presentation.js','online/client/visual-polish-lobby.css']){const pattern=new RegExp(p.replaceAll('.','\\.')+'\\?v=[^" ]+');if(!pattern.test(html))throw Error('QA client asset anchor '+p);html=html.replace(pattern,p+'?v='+crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12));}
html=html.replace(/(src|href)="([^"#]+)"/g,(ref,kind,url)=>{const file=url.split('?')[0];if(!/\.(?:m?js|css)$/.test(file)||file.includes(':')||!fs.existsSync(path.join(root,file)))return ref;return kind+'="'+file+'?v='+crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,12)+'"';});
add('index.html',html);
for(const ref of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const p=ref[1].split('?')[0];if(!p||p.startsWith('data:')||p.includes(':'))continue;copy(p);}
const media=new Set(['.png','.webp','.svg','.wav','.mp3','.ogg']);
function assets(dir){for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const p=dir+'/'+item.name;if(item.isDirectory()&&!item.name.startsWith('_'))assets(p);else if(item.isFile()&&media.has(path.extname(item.name).toLowerCase()))copy(p);}}
assets('assets');assets('heroes');copy('assets/announcer/ATTRIBUTION.md');
for(const p of ['online/client/bonk-online-client.mjs','online/client/crater-layer.mjs','online/client/crater-painter.mjs','online/client/crater-audio.mjs','online/shared/crater-projection.mjs','online/shared/map-contract.mjs','online/shared/view-delta.mjs'])copy(p);
const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'");
if(!inline.length)throw Error('Expected inline script hashes');
const csp=["default-src 'self'","script-src 'self' "+inline.join(' '),"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","media-src 'self' data: blob:","font-src 'self'","connect-src 'self' wss://bonkland-online-qa.bonkland-network.workers.dev","object-src 'none'","frame-ancestors 'none'","base-uri 'none'","form-action 'none'","worker-src 'self' blob:"].join('; ');
add('_headers',`/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Content-Security-Policy: ${csp}\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/*.mjs\n  Cache-Control: no-cache\n`);
for(const [name,data] of files){if(/^online\/(server|tests|proof|tools|docs)\//.test(name)||/^src\/engine\/(?:match|bot)\.js$/.test(name)||data.length>25*1024*1024)throw Error('Forbidden/oversize QA asset: '+name)}
if(files.size>20000)throw Error('Free static asset count exceeded');
fs.mkdirSync(out,{recursive:true});for(const [name,data] of files){const f=path.join(out,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,data)}
console.log(JSON.stringify({mode:'QA_WORKER_ASSETS_ONLY',files:files.size,bytes:[...files.values()].reduce((a,b)=>a+b.length,0)}));
