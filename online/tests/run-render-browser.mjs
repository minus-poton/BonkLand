import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import path from 'node:path';import fs from 'node:fs';import http from 'node:http';import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const pkg=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),args=process.argv.slice(2);
const root=path.resolve(args.includes('--root')?args[args.indexOf('--root')+1]:path.dirname(pkg));
const fixtures=args.includes('--fixtures');
const fixture=path.join(pkg,'.qa-build','online-fixtures.json');
const mime={'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://local').pathname);
 // Serve only the isolated entry and art/code from exact local checkout.
 const f=pathname==='/online-fixtures.json'&&fixtures?fixture:pathname.startsWith('/online/')?path.resolve(pkg,'.'+pathname.slice(7)):path.resolve(root,'.'+pathname);
 if(!f.startsWith(root+path.sep)&&!f.startsWith(pkg+path.sep)){res.writeHead(403).end();return}
 // Never make local QA proof, server-side code, config or secrets web-accessible.
 if(pathname.startsWith('/online/')&&!pathname.startsWith('/online/client/')&&!pathname.startsWith('/online/shared/')){res.writeHead(404).end();return}
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-render-v2',modules:true,scriptPath:path.join(pkg,'.qa-build/room.js'),compatibilityDate:'2026-12-29',bindings:{ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
try{const worker=String(await mf.ready);let test=fixtures?'render-fixtures-browser.py':args.includes('--soak')?'online-render-soak.py':'online-render-browser.py';const p=spawn(process.env.PYTHON||'python3',[path.join(pkg,'tests',test),origin,worker],{stdio:'inherit'});const rc=await new Promise(r=>p.on('close',r));if(rc)process.exitCode=rc}finally{await mf.dispose();await new Promise(r=>server.close(r))}
