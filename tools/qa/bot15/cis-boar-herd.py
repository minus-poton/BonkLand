from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import json, os
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
root=here.parents[2]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
    args=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    if os.getenv('BONK_CHROMIUM'): args['executable_path']=os.environ['BONK_CHROMIUM']
    browser=pw.chromium.launch(**args)
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' and 'favicon' not in (msg.location or {}).get('url','') else None)
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
        page.locator('[data-mode="ffa"]').click()
        page.locator('#heroConfirm').click(timeout=60000)
        page.wait_for_function("typeof ready!=='undefined' && ready && time>0",timeout=90000)
        result=page.evaluate((here/'cis-boar-herd-probe.js').read_text(encoding='utf-8'))
        print(json.dumps({'result':result,'browserErrors':errors},ensure_ascii=False),flush=True)
        if errors: raise RuntimeError(errors)
    finally:
        browser.close()
        server.shutdown()
