import functools,json,os,sys,threading,time
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Slow(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/assets/crater/') and ('List' in self.path or self.path.endswith('.webp')):time.sleep(.25)
  try:super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage'])
 for label,root in [('baseline',sys.argv[1]),('fixed',sys.argv[2])]:
  srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Slow,directory=str(Path(root).resolve())))
  srv.request_queue_size=128
  threading.Thread(target=srv.serve_forever,daemon=True).start()
  page=b.new_page(viewport={'width':1280,'height':800})
  page.set_default_timeout(120000);req=[];errors=[]
  page.on('request',lambda r:req.append(r.url) if '/assets/crater/' in r.url else None)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded')
  page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
  page.locator('label:has(input[name="arenaMap"][value="crater"])').click()
  page.click('#heroConfirm');page.locator('#mapLoading').wait_for(state='visible')
  page.wait_for_timeout(90)
  page.click('#mapLoading button');page.locator('#mapLoading').wait_for(state='hidden')
  count=len(req)
  page.wait_for_timeout(3000)
  after=len(req)-count
  assert (after>=3 if label=='baseline' else after==0),(label,count,after,req)
  assert page.evaluate('!ready&&!document.querySelector("#heroConfirm").disabled')
  print(json.dumps({'label':label,'requests_before_cancel':count,'started_after_cancel':after,'js_errors':errors}),flush=True)
  if label=='fixed':
   page.click('#heroConfirm');page.wait_for_function('ready&&crater.on&&time>.2')
   assert page.evaluate('wild.targets().filter(o=>o.id==="rex").length===6')
   page.click('#matchMenu')
   if not page.locator('#modeScreen').is_visible():page.click('#matchMenu')
   page.locator('#modeScreen').wait_for(state='visible')
   page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
   page.locator('label:has(input[name="arenaMap"][value="classic"])').click()
   page.click('#heroConfirm');page.wait_for_function('ready&&!crater.on&&time>.2')
   print('PASS cancelled Crater retry -> Crater -> Classic',flush=True)
  assert not errors,errors
  page.close();srv.shutdown();srv.server_close()
 b.close()
