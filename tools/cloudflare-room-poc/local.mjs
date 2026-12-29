import { Miniflare,convertV4MiniflareOptions } from 'miniflare';
const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:8788,workers:[{name:'bonkland-room-poc',modules:true,scriptPath:'src/worker.js',compatibilityDate:'2026-12-29',durableObjects:{ROOMS:{className:'Room',useSQLite:true}},bindings:{PUBLIC_HOST:'127.0.0.1',ROOM_MS:'15000',TEST_TOKEN:'local_bonk_test_token_2026'}}]}));
console.log('ready',String(await mf.ready));
process.on('SIGTERM',async()=>{await mf.dispose();process.exit(0)});
process.on('SIGINT',async()=>{await mf.dispose();process.exit(0)});
