import functools,json,threading,sys,os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
probe=r"""()=>{
 cancelAnimationFrame(matchFrame)
 if(!ready||!crater.on||pause)throw Error('actual entry')
 const o=wild.targets().find(o=>o.id==='turtle'&&o.hp);if(!o)throw Error('missing turtle')
 tiles.fill(0);left=topRow=0;time=10;loot.length=0;items=[]
 const other=units[1];
 for(const q of units)Object.assign(q,{hp:0,x:800,y:800,rexHold:null,inv:0,act:1})
 Object.assign(p,{x:2300,y:2400,hp:maxHp(p),act:1,inv:0})
 Object.assign(other,{x:2440,y:2400,hp:maxHp(other),act:1,inv:0})
 const actors=wild.targets();actors.splice(0,actors.length,o)
 Object.assign(o,{x:2400,y:2400,a:0,hp:15,r:100,state:'idle',t:10,turn:99,remove:false})
 wild.damage(o,p);const spinStart=o.t,firstHeading=o.a,initialSeen=o.seen
 time=10.2;wild.damage(o,other);const windup={start:o.t,heading:o.a,hp:o.hp,seenSame:o.seen===initialSeen}
 time=10.7;wild.tick(.01);const activeSeen=o.seen,launched=activeSeen.has(other)
 time=10.8;wild.damage(o,p);const active={start:o.t,heading:o.a,hp:o.hp,seenSame:o.seen===activeSeen,previousContact:o.seen.has(other),launched}
 time=12.26;wild.tick(.01);const completed=o.state
 time=13;wild.damage(o,p);const next={state:o.state,start:o.t,hp:o.hp}
 loot.length=0;o.hp=1;wild.damage(o,p);const death={state:o.state,hp:o.hp,loot:loot.length};wild.damage(o,p);death.repeat=loot.length
 return {spinStart,firstHeading,windup,active,completed,next,death}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=["--no-sandbox","--disable-dev-shm-usage"])
 for label,root in [('baseline',sys.argv[1]),('fixed',sys.argv[2])]:
  srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(Path(root).resolve())));srv.request_queue_size=128;threading.Thread(target=srv.serve_forever,daemon=True).start()
  try:
   page=b.new_page(viewport={"width":1280,"height":800});errors=[];page.on("pageerror",lambda e:errors.append(str(e)));page.set_default_timeout(90000)
   page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded');page.click('[data-mode="ffa"]');page.locator(".hero-card").first.click();page.locator('label:has(input[name="arenaMap"][value="crater"])').click();page.click('#heroConfirm');page.wait_for_function('ready&&time>.2')
   r=page.evaluate(probe);assert not errors,errors
   assert r['windup']['hp']==13 and r['active']['hp']==12 and r['next']['hp']==11 and r['death']['loot']==26 and r['death']['repeat']==26 and r['death']['hp']==0
   if label=='baseline':assert r['windup']['start']==10.2 and r['active']['start']==10.8 and r['completed']=='spin'
   else:assert r['windup']['start']==10 and r['windup']['seenSame'] and r['active']['start']==10 and r['active']['seenSame'] and r['active']['previousContact'] and r['active']['launched'] and r['completed']=='idle' and r['next']['start']==13
   print(json.dumps({'label':label,**r,'pageErrors':errors}),flush=True);page.close()
  finally:srv.shutdown();srv.server_close()
 b.close()
