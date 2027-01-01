import functools,json,os,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(sys.argv[1]).resolve();srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)));srv.request_queue_size=128;threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1280,'height':800});errors=[];bad=[];modules=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def response(r):
  if r.status>=400:bad.append([r.status,r.url])
  if 'map-contract.mjs' in r.url:modules.append(r.status)
 p.on('response',response)
 p.route('https://bonkland-online.bonkland-network.workers.dev/**',lambda r:r.abort())
 p.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded');p.locator('#onlineQuick').wait_for(state='visible',timeout=60000)
 p.wait_for_function("document.querySelector('#onlineQuick')&&!document.querySelector('#onlineQuick').disabled",timeout=60000)
 assert modules==[200],modules
 assert not errors and not bad,(errors,bad)
 print(json.dumps({'rootVisible':True,'mapContractModuleStatus':modules,'pageerrors':errors,'httpErrors':bad,'noNetworkMatch':True}));b.close()
srv.shutdown()
