import json,sys,os,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
fixture=json.loads((root/'jackpot-tree-fixture.json').read_text())
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
  p=b.new_page(viewport={'width':1300,'height':960});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'http://127.0.0.1:{server.server_port}/online-play.html?server=http://127.0.0.1:1',wait_until='domcontentloaded')
  p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  result=p.evaluate('''async d=>{await BonkOnlineRender.boot({map:d.map,roster:d.roster,self:d.viewer.self.id});cancelAnimationFrame(onlineRenderId);BonkOnlineRender.state(d.viewer,d.viewer.events||[]);onlinePaint(performance.now()+80);cancelAnimationFrame(onlineRenderId);if(onlineRenderError)throw onlineRenderError;const wire=JSON.stringify(d.viewer),rows=[];c.width=1200;c.height=800;const cx=600,cy=500;camX=d.prop.x-cx;camY=d.prop.y-cy;const frame={...d.viewer,neutral:[],drops:[],traps:[],effects:[],blades:[],props:[]};function shot(f){wild.netLoad(f);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.translate(-camX,-camY);wild.ground();g.setTransform(1,0,0,1,0,0);return {pixels:g.getImageData(400,200,400,340).data,segments:[-32,1,34].map(x=>Array.from(g.getImageData(cx+x,cy-223,1,1).data))}}for(const t of [0,.37,2.19]){time=t;const a=shot({...frame,neutral:[d.neutral]}),z=shot({...frame,props:[d.prop]});let delta=0,alpha=0;for(let i=0;i<a.pixels.length;i+=4){if(a.pixels[i+3])alpha++;if(a.pixels.slice(i,i+4).some((v,j)=>v!==z.pixels[i+j]))delta++}rows.push({t,delta,alpha,segments:z.segments});}return {rows,noActor:!onlineActors.has('f1'),wireUnchanged:wire===JSON.stringify(d.viewer),renderError:onlineRenderError}}''',fixture)
  print(json.dumps({'browser':b.version,'result':result,'pageErrors':errors}));b.close()
  assert not errors and result['noActor'] and result['wireUnchanged'] and not result['renderError'];assert all(r['delta']==0 and r['alpha']>10000 and r['segments']==[[255,98,80,255]]*3 for r in result['rows'])
finally:server.shutdown()
