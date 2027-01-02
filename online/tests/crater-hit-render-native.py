import json,time,sys,subprocess,os,tempfile,shutil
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
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1200,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{srv.server_port}/'); print('PAGE_READY',flush=True); page.on('console',lambda c: print(c.text,flush=True))
  result=page.evaluate("""async () => {
  const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');const a=await (await import('/before.mjs')).makePainter(g),b=await (await import('/after.mjs')).makePainter(g);
  console.log('PAINTERS_READY');const tiles=new Uint8Array(4988), p={x:600,y:400}, stats=arr=>{arr.sort((a,b)=>a-b);return {p50:arr[Math.floor(arr.length*.5)],p95:arr[Math.floor(arr.length*.95)],max:arr.at(-1),mean:arr.reduce((x,y)=>x+y,0)/arr.length}}
  const scene=(kind,i,hit)=>{let t=10+i/60;let age=kind==='fire'||kind==='both'?2.05+i%48/60:kind==='tail'?.37+i%25/60:.2+i%20/60;
     return {id:'rex',hp:10,r:66,x:600,y:400,state:kind==='fire'||kind==='both'?'fire':'idle',t:t-age,a:(i%4)*Math.PI/4,flash:hit?t+.10:t-2,tail:kind==='tail'||kind==='both'?t-.4:-10,rear:0}}
  function draw(painter,kind,i,hit){let o=scene(kind,i,hit);let frame={tiles,time:10+i/60,camX:0,camY:0,left:0,topRow:0,list:[o],storms:[],p};painter.prepare(frame);g.clearRect(0,0,1200,800);painter.draw(o);}
  const cases={};for(const kind of ['idle','tail','fire','both']){
    const samples={before:[],after:[]};for(let warm=0;warm<2;warm++){draw(a,kind,warm,true);draw(b,kind,warm,true);}
    for(let round=0;round<2;round++)for(let [label,painter] of round===0?[['before',a],['after',b]]:[['after',b],['before',a]])for(let i=0;i<5;i++){
      let start=performance.now();draw(painter,kind,i,true);g.getImageData(0,0,1,1);samples[label].push(performance.now()-start);
    }
    let normalEqual=0;for(let i=0;i<2;i++){draw(a,kind,i,false);let prev=g.getImageData(0,0,1200,800).data;draw(b,kind,i,false);let next=g.getImageData(0,0,1200,800).data;if(prev.every((v,k)=>v===next[k]))normalEqual++;}
    cases[kind]={before:stats(samples.before),after:stats(samples.after),normalEqual};console.log(kind+': '+JSON.stringify(cases[kind]));
  }
  a.dispose();b.dispose();return cases;
  }""")
  print(json.dumps({'cases':result,'errors':errors},ensure_ascii=False))
  b.close()
finally:
 srv.shutdown();srv.server_close();work.cleanup()
