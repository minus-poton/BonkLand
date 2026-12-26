import json
import os
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread

HERE = Path(__file__).resolve().parent
os.chdir(sys.argv[1] if len(sys.argv)>1 else HERE.parents[2])

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("let testSeed=381;Math.random=()=>((testSeed=Math.imul(1664525,testSeed)+1013904223>>>0)/4294967296)")
    start=time.monotonic()
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=ffa]').click()
    selection=time.monotonic()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('cancelAnimationFrame(matchFrame);setEffects(0)')
    print('load',selection-start,'start',time.monotonic()-selection,flush=True)
    for mode in ['walk','crowd']:
        print(json.dumps(page.evaluate((HERE/'smooth.js').read_text(),mode)),flush=True)
    browser.close()
    if errors:
        raise RuntimeError(errors)
