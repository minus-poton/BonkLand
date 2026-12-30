from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading, json, os, sys
root=sys.argv[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root));threading.Thread(target=server.serve_forever,daemon=True).start()
cases=json.load(open(sys.argv[2]))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
 p=b.new_page(viewport={'width':1300,'height':960}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',wait_until='domcontentloaded');p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  result=p.evaluate('''async cases=>{
   const first=cases[0];await BonkOnlineRender.boot({map:first.map,roster:first.roster,self:'f0'});cancelAnimationFrame(onlineRenderId);
   const oldFrame=onlinePlaybackFrame,oldBlade=swordArt.projectile;let arrival=0,paintMs=0,drawn=[];
   onlinePlaybackFrame=(f,ignored,events)=>oldFrame(f,arrival,events);
   swordArt.projectile=(g,a)=>{if(a.move.blade==='throw')drawn.push({ms:paintMs,x:a.x,remaining:a.remaining});oldBlade(g,a)};
   const results=[];
   for(const c of cases){
    onlineActors.clear();onlineProjectiles.clear();onlineFrame=onlinePrevious=null;onlineEventSeq=0;onlineRenderError=null;onlinePlaybackReset();resetVfx();onlineLastRender=0;onlineRoster=new Map(c.roster.map(r=>[r.id,r]));drawn=[];
    let i=0;let peak=0;
    for(let ms=0;ms<700;ms+=1000/60){paintMs=ms;while(i<c.frames.length&&c.frames[i].arrival<=ms){const f=c.frames[i++];arrival=f.arrival;BonkOnlineRender.state(f.f,f.events)}if(!i)continue;const start=performance.now();onlinePaint(ms);cancelAnimationFrame(onlineRenderId);peak=Math.max(peak,performance.now()-start);if(onlineRenderError)throw onlineRenderError}
    results.push({phase:c.phase,drawn,peakSubmissionMs:peak,restored:arrows.every(a=>!a.kind||a.kind!=='shortFlight')});
   }
   onlinePlaybackFrame=oldFrame;swordArt.projectile=oldBlade;return results;
  }''',cases)
  print(json.dumps({'native':result,'errors':errors}))
  assert not errors and all(len(c['drawn'])>=2 and len({d['x'] for d in c['drawn']})>=2 and c['restored'] for c in result),result
 finally:b.close();server.shutdown()
