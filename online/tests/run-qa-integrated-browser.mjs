import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import path from 'node:path';import fs from 'node:fs';import http from 'node:http';import {spawn} from 'node:child_process';
const root=path.resolve('.qa-build/worker-assets'),mime={'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const raw=decodeURIComponent(new URL(req.url,'http://local').pathname),f=path.resolve(root,'.'+(raw==='/'?'/index.html':raw));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'qa-integrated',modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'test-only',QA_ACCESS:'test-only',REQUIRE_QA_ACCESS:'1',QA_MAP_CONTRACT:'1',QA_CRATER_ENGINE:'1'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
try{const worker=String(await mf.ready);const p=spawn(process.env.PYTHON||'python3',['tests/qa-integrated-browser.py',origin,worker],{stdio:'inherit'});const rc=await new Promise(r=>p.on('close',r));if(rc)process.exitCode=rc}finally{await mf.dispose();await new Promise(r=>server.close(r))}
