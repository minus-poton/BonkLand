import json,time,subprocess,os,tempfile,shutil,sys
from playwright.sync_api import sync_playwright
from pathlib import Path
base,candidate=map(lambda p:Path(p).resolve(),sys.argv[1:3])
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading,functools
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
work=tempfile.TemporaryDirectory();root=Path(work.name)
(root/'assets').symlink_to(candidate/'assets',target_is_directory=True)
shutil.copyfile(base/'online/client/crater-painter.mjs',root/'before.mjs')
shutil.copyfile(candidate/'online/client/crater-painter.mjs',root/'after.mjs')
(root/'index.html').write_text('<!doctype html><meta charset=utf-8><canvas width=1200 height=800></canvas>')
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));thread=threading.Thread(target=srv.serve_forever,daemon=True);thread.start()
try:
 time.sleep(.3)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1220,'height':820});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda e:print(e.text,flush=True));page.goto(f'http://127.0.0.1:{srv.server_port}/')
  result=page.evaluate("""async () => {
   const canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),a=await(await import('/before.mjs')).makePainter(g),b=await(await import('/after.mjs')).makePainter(g),tiles=new Uint8Array(4988),p={x:600,y:400};
   const cases={},summary=arr=>{let x=[...arr].sort((a,b)=>a-b);return {n:x.length,p50:x[Math.floor(x.length*.5)],p95:x[Math.min(x.length-1,Math.floor(x.length*.95))],max:x.at(-1)}};
   for(const [label,painter] of [['before',a],['after',b]]){
     for(const kind of ['fire','both']){
       const intervals=[],costs=[];let prev;for(let i=0;i<14;i++){
         let now=await new Promise(requestAnimationFrame),t=10+i/60;const o={id:'rex',hp:10,r:66,x:600,y:400,state:'fire',t:t-2.1-i%4/60,a:(i%4)*Math.PI/4,flash:t+.1,tail:kind==='both'?t-.4:-10,rear:0};
         if(i>=2)intervals.push(now-prev);prev=now;const start=performance.now();painter.prepare({tiles,time:t,camX:0,camY:0,left:0,topRow:0,list:[o],storms:[],p});g.clearRect(0,0,1200,800);painter.draw(o);if(i>=2)costs.push(performance.now()-start);}
       const c={raf:summary(intervals),drawSubmit:summary(costs)};cases[label+kind]=c;console.log(label+kind+': '+JSON.stringify(c))
     }
   }
   a.dispose();b.dispose();return cases;
  }""")
  print(json.dumps({'cases':result,'errors':errors}),flush=True);b.close()
finally:srv.shutdown();srv.server_close();work.cleanup()
