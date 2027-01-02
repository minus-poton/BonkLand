import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import path from 'node:path';import fs from 'node:fs';import http from 'node:http';import {spawn,spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const pkg=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=path.dirname(pkg);
const out=path.join(pkg,'.qa-build','public-native-'+process.pid+'-'+Date.now());
const mime={'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.svg':'image/svg+xml','.md':'text/plain;charset=utf-8'};
let policy={};
const server=http.createServer((req,res)=>{
 let name=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(name==='/online-play'||name==='/online-play.html'){res.writeHead(302,{location:'/'}).end();return}
 if(name==='/')name='/index.html';
 const f=path.resolve(out,'.'+name);
 if(!f.startsWith(out+path.sep)||name.startsWith('/_')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404,{'Content-Type':'text/html;charset=utf-8',...policy});res.end(fs.readFileSync(path.join(out,'404.html')));return}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream',...policy});fs.createReadStream(f).pipe(res)
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const bundle=path.join(pkg,'.qa-build','room.js');
const esbuild=spawnSync(path.join(pkg,'node_modules','.bin','esbuild'),[path.join(pkg,'server','room.mjs'),'--bundle','--format=esm','--platform=browser','--external:cloudflare:*','--outfile='+bundle],{stdio:'inherit'});if(esbuild.status!==0)throw Error('Local bundle failed');
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-public-beta',modules:true,scriptPath:bundle,compatibilityDate:'2026-12-29',bindings:{PUBLIC_HOST:'127.0.0.1',ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test-only',PUBLIC_BETA:'1',REQUIRE_QA_ACCESS:'0',ROOM_LOCATION_HINT:'apac-se',PUBLIC_MAP_CONTRACT:'1',PUBLIC_CRATER_ENGINE:'1'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
let proxy;
try{const upstream=new URL(String(await mf.ready));
 // Local-only trusted edge stand-in: inject one documentation-range CF IP on both HTTP and WS.
 // No public network traffic and no modification to Worker/budget code.
 const headers=req=>({...req.headers,host:upstream.host,'cf-connecting-ip':'203.0.113.50'});
 proxy=http.createServer((req,res)=>{const q=http.request({hostname:upstream.hostname,port:upstream.port,path:req.url,method:req.method,headers:headers(req)},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});q.on('error',()=>res.writeHead(502).end());req.pipe(q)});
 proxy.on('upgrade',(req,client,head)=>{const q=http.request({hostname:upstream.hostname,port:upstream.port,path:req.url,method:req.method,headers:headers(req)});
  q.on('upgrade',(r,socket,first)=>{client.write('HTTP/1.1 '+r.statusCode+' '+r.statusMessage+'\r\n'+r.rawHeaders.reduce((a,v,i)=>a+(i%2?v+'\r\n':v+': '),'')+'\r\n');if(first.length)client.write(first);if(head.length)socket.write(head);client.pipe(socket);socket.pipe(client);client.on('close',()=>socket.destroy());socket.on('close',()=>client.destroy());client.on('error',()=>socket.destroy());socket.on('error',()=>client.destroy())});
  q.on('response',r=>{client.write('HTTP/1.1 '+r.statusCode+' '+r.statusMessage+'\r\n'+r.rawHeaders.reduce((a,v,i)=>a+(i%2?v+'\r\n':v+': '),'')+'\r\n');r.pipe(client)});q.on('error',()=>client.destroy());q.end()});
 await new Promise(r=>proxy.listen(0,'127.0.0.1',r));const worker='http://127.0.0.1:'+proxy.address().port;
 console.log(JSON.stringify({event:'local-public-edge',qa:'off',publicBeta:true,origin,endpoint:worker,simulation:'exact Worker; local edge injects synthetic trusted CF IP'}));
 const build=spawnSync(process.execPath,[path.join(pkg,'tools','pages-production-build.mjs'),'--local-test','--out',out],{env:{...process.env,BONK_ONLINE_API_URL:worker},stdio:'inherit'});if(build.status!==0)throw Error('Local public build failed');
 for(const line of fs.readFileSync(path.join(out,'_headers'),'utf8').split('\n')){if(!line.startsWith('  '))breakIfSpecific(line);else if(line.includes(': ')){const i=line.indexOf(': ');policy[line.slice(2,i)]=line.slice(i+2)}}
 function breakIfSpecific(line){if(line==='/*'||!line)return;/* Specific caching directives harmless in local smoke. */}
 // Use real CSP of generated output, not report-only; headers and public root match deployment shape.
 const test=process.argv.includes('--map-smoke')?'production-map-smoke.py':process.argv.includes('--loading-ui')?'production-loading-browser.py':process.argv.includes('--quick-ui')?'public-quick-ui-browser.py':process.argv.includes('--smoke')?'production-entry-browser.py':'public-full-soak.py';
 const p=spawn(process.env.PYTHON||'python3',[path.join(path.dirname(fileURLToPath(import.meta.url)),test),origin,worker],{stdio:'inherit'});
 const rc=await new Promise(r=>p.on('close',r));if(rc)process.exitCode=rc;
}finally{await mf.dispose();if(proxy){proxy.closeAllConnections?.();await new Promise(r=>proxy.close(r))}await new Promise(r=>server.close(r))}
