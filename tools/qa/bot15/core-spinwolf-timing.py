import json, os, sys
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
here = Path(__file__).resolve().parent
source = Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=source)) as s,sync_playwright() as p:
    Thread(target=s.serve_forever, daemon=True).start()
    browser=p.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{s.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('cancelAnimationFrame(matchFrame)')
    result=page.evaluate((here/'core-spinwolf-timing-probe.js').read_text())
    result['errors']=errors
    print(json.dumps(result,ensure_ascii=False))
    browser.close()
    s.shutdown()
    sys.exit(bool(result['fail'] or errors))
