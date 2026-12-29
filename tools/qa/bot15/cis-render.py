import functools
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
root = here.parents[2]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('BONK_CHROMIUM'), args=['--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=ffa]').click()
    page.locator('#heroConfirm').click(timeout=120000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('cancelAnimationFrame(matchFrame);setEffects(0)')
    pixels = page.evaluate((here / 'cis-blade-cache-probe.js').read_text())
    performance = page.evaluate((here / 'cis-crowd-render-probe.js').read_text())
    passed = pixels['ok'] and not errors and all(s['units']==16 and s['boar']=='wild-boar' and not s['reads'] and s['slots']<=256 for s in performance)
    print(json.dumps({'browser':browser.version,'pixels':pixels,'crowd':performance,'errors':errors,'ok':passed}))
    browser.close()
    server.shutdown()
    raise SystemExit(not passed)
