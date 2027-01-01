import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const cfg=JSON.parse(fs.readFileSync('wrangler.jsonc','utf8'));
const base='https://'+cfg.vars.PUBLIC_HOST;
assert.equal(cfg.name,'bonkland-online-qa');assert.equal(cfg.vars.REQUIRE_QA_ACCESS,'1');assert.equal(cfg.vars.PUBLIC_BETA,undefined);assert.equal(cfg.vars.QA_MAP_CONTRACT,'1');assert.equal(cfg.vars.QA_CRATER_ENGINE,'1');assert.equal(cfg.vars.QA_FORCE_CRATER,undefined);assert.equal(cfg.vars.ALLOWED_ORIGIN,base);
const assets=path.resolve(cfg.assets.directory),mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:cfg.name,modules:true,scriptPath:path.resolve('.qa-build/room.js'),compatibilityDate:cfg.compatibility_date,bindings:{...cfg.vars,QA_ACCESS:'test-only',RATE_PEPPER:'test-only'},durableObjects:{ROOM:{className:'MatchRoom',useSQLite:true},DIRECTORY:{className:'Directory',useSQLite:true}},assets:{directory:assets,routerConfig:{has_user_worker:true},run_worker_first:cfg.assets.run_worker_first}}],host:'127.0.0.1',port:0}));
try{
 await mf.ready;
 let res=await mf.dispatchFetch(base+'/');assert.equal(res.status,200);const html=await res.text();assert(html.includes('id="onlineQa"'));assert(html.includes('online/client/online-entry.mjs'));
 for(const p of ['online/client/online-entry.mjs','online/client/crater-audio.mjs','online/client/crater-layer.mjs','online/client/crater-painter.mjs','online/shared/crater-projection.mjs','assets/arena/encounters.wav']){res=await mf.dispatchFetch(base+'/'+p);assert.equal(res.status,200,p)}
 for(const p of ['online/server/room.mjs','online/tests/crater-realclock-traffic.mjs','online/tools/build-qa-worker-assets.mjs','index.html/../../online/server/server-runtime.mjs']){res=await mf.dispatchFetch(base+'/'+p);assert.equal(res.status,404,p)}
 const req=(origin,qaCode)=>mf.dispatchFetch(base+'/api/create',{method:'POST',headers:{origin,'content-type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify({name:'QA fixture',hero:'frontliner',qaCode})});
 res=await req('https://not-the-qa-origin.invalid','test-only');if(res.status!==403)console.error(res.status,await res.clone().text());assert.equal(res.status,403);assert.equal((await res.json()).code,'origin');
 res=await req(base,'wrong');assert.equal(res.status,403);assert.equal((await res.json()).code,'qa_access');
 res=await req(base,'test-only');assert.equal(res.status,200);const s=await res.json();assert.match(s.code,/^[A-Z2-9]{6}$/);
 console.log('QA host config + asset routing + QA access code + CORS + no server/test source exposure: PASS (local only)');
}finally{await mf.dispose()}
