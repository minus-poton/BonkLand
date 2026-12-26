from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os
ROOT=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
js=(Path(__file__).parent/'c15-resupply-ffa.js').read_text()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[];matches=[]
with sync_playwright() as play:
    args={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.environ.get('BONK_CHROMIUM'):args['executable_path']=os.environ['BONK_CHROMIUM']
    browser=play.chromium.launch(**args)
    page=browser.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    page.locator('[data-mode="ffa"]').click();page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    for seed in (10991,85108,159225):
        r=page.evaluate(js,seed);matches.append(r);print(json.dumps(r),flush=True)
    browser.close()
r={'matches':matches,'errors':errors}
out=Path(os.environ.get('BONK_QA_C15_FFA','/tmp/cis-c15-ffa.json'));out.write_text(json.dumps(r,indent=2))
valid=not errors and all(q['gameTime']==360 and q['units']==16 and q['mode']=='ffa' and not q['failures'] for q in matches) and any(q['twoHeld'] for q in matches)
raise SystemExit(int(not valid))
