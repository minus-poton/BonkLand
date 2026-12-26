from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os

ROOT=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
HERE=Path(__file__).parent
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as play:
    args={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.environ.get('BONK_CHROMIUM'):args['executable_path']=os.environ['BONK_CHROMIUM']
    browser=play.chromium.launch(**args)
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    page.locator('[data-mode="ffa"]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    rows=page.evaluate((HERE/'c15-resupply-probe.js').read_text())
    browser.close()
result={'checks':rows,'errors':errors}
out=Path(os.environ.get('BONK_QA_C15_OUT','/tmp/cis-c15-fixture.json'));out.write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'total':len(rows),'passed':sum(x['ok'] for x in rows),'failures':[x for x in rows if not x['ok']],'errors':errors,'output':str(out)},ensure_ascii=False))
raise SystemExit(int(bool(errors or any(not row['ok'] for row in rows))))
