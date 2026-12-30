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
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-public-beta',modules:true,scriptPath:bundle,compatibilityDate:'2026-12-29',bindings:{PUBLIC_HOST:'127.0.0.1',ALLOWED_ORIGIN:origin,RATE_PEPPER:'local-test-only'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}}}],host:'127.0.0.1',port:0}));
try{const worker=new URL(String(await mf.ready)).origin;
 const build=spawnSync(process.execPath,[path.join(pkg,'tools','pages-production-build.mjs'),'--local-test','--out',out],{env:{...process.env,BONK_ONLINE_API_URL:worker},stdio:'inherit'});if(build.status!==0)throw Error('Local public build failed');
 for(const line of fs.readFileSync(path.join(out,'_headers'),'utf8').split('\n')){if(!line.startsWith('  '))breakIfSpecific(line);else if(line.includes(': ')){const i=line.indexOf(': ');policy[line.slice(2,i)]=line.slice(i+2)}}
 function breakIfSpecific(line){if(line==='/*'||!line)return;/* Specific caching directives harmless in local smoke. */}
 // Use real CSP of generated output, not report-only; headers and public root match deployment shape.
 const test=process.argv.includes('--errors')?'production-errors-browser.py':'production-entry-browser.py';
 const p=spawn(process.env.PYTHON||'python3',[path.join(pkg,'tests',test),origin,worker],{stdio:'inherit'});
 const rc=await new Promise(r=>p.on('close',r));if(rc)process.exitCode=rc;
}finally{await mf.dispose();await new Promise(r=>server.close(r))}
