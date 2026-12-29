from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import hashlib,json,os

root=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
probe=(Path(__file__).parent/'cis-poison-core-probe.js').read_text()
out=Path(os.environ.get('BONK_QA_OUT','/tmp/cis-poison-core-result.json'))
errors=[]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as play:
    args={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.environ.get('BONK_CHROMIUM'):args['executable_path']=os.environ['BONK_CHROMIUM']
    browser=play.chromium.launch(**args)
    page=browser.new_page(viewport={'width':1280,'height':850})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroIndicators button[aria-label="Druid"]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('cancelAnimationFrame(matchFrame)')
    result=page.evaluate(probe)
    browser.close()
report={'checks':result,'errors':errors,'probeSHA256':hashlib.sha256(probe.encode()).hexdigest()}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
failed=[x for x in result if not x['ok']]
print(json.dumps({'total':len(result),'passed':len(result)-len(failed),'failed':failed,'errors':errors,'result':str(out)},ensure_ascii=False))
raise SystemExit(int(bool(failed or errors)))
