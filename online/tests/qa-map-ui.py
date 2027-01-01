import json,os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
root=Path('.qa-build/worker-assets').resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/?crater=1&server=http://127.0.0.1:{http.server_port}'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=['--no-sandbox','--disable-gpu','--mute-audio'])
 for w,h in [(1440,900),(390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url,wait_until='domcontentloaded');page.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  m=page.locator('#onlineMap');assert m.is_visible();assert m.input_value()=='random';assert m.locator('option').all_text_contents()==['Ngẫu nhiên','Rừng','Miệng Núi Lửa'];m.select_option('crater');assert m.input_value()=='crater';m.select_option('classic');assert m.input_value()=='classic';
  assert page.locator('#onlineQa').is_visible();assert page.locator('#onlineQuick').is_visible();b=m.bounding_box();assert b and b['x']>=0 and b['x']+b['width']<=w+1 and b['width']>=70,b;print(json.dumps({'viewport':[w,h],'mapDropdown':b,'pageErrors':errors},ensure_ascii=False));assert not errors,errors;page.close()
 browser.close()
http.shutdown()
