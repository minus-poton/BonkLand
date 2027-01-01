import contextlib, functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2]
data=json.loads(pathlib.Path(sys.argv[1]).read_text())
chrome=str(pathlib.Path(sys.argv[2]).resolve())
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path=='/qa-capture':
   body=b'<!doctype html><canvas width="1200" height="800"></canvas>'
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(body);return
  super().do_GET()
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root)) as server:
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 try:
  with sync_playwright() as p:
   browser=p.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage'])
   page=browser.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:'+str(server.server_port)+'/qa-capture')
   result=page.evaluate("""async ({map,frames})=>{
    const {createCraterLayer}=await import('/online/client/crater-layer.mjs');
    const g=document.querySelector('canvas').getContext('2d'),layer=await createCraterLayer(g,map);
    let own=0,other=0;
    for(const v of frames){
     const list=layer.prepareView(v.frame,v.self);
     if(!list)throw Error('invalid real capture frame');
     g.save();g.translate(-v.frame.camX,-v.frame.camY);layer.ground();
     for(const o of list)layer.draw(o,()=>{if(v.own)own++;else other++;g.fillStyle='#ff44ff';g.fillRect(-10,-20,20,20)});
     layer.cues();g.restore();
    }
    return {own,other,frames:frames.length};
   }""",data)
   assert result['own']>=2 and result['other']==0 and not errors,(result,errors)
   print(json.dumps({'controlledNativeActualProjection':result,'pageErrors':errors,'noLiveCaptureClaim':True}))
   browser.close()
 finally:server.shutdown()
