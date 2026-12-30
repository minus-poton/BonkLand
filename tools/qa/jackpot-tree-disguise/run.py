import argparse, json, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser()
ap.add_argument('baseline',type=Path)
ap.add_argument('candidate',type=Path)
ap.add_argument('--chromium')
ap.add_argument('--out',type=Path,default=Path('jackpot-tree-native.json'))
args=ap.parse_args()
roots={'base':args.baseline.resolve(),'candidate':args.candidate.resolve()}
probe=Path(__file__).with_name('probe.js').read_text()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def translate_path(self,path):
  mode,_,f=path.split('?',1)[0].lstrip('/').partition('/')
  root=roots.get(mode)
  if root is None:return '/not-found'
  file=(root/f).resolve()
  return str(file) if file.is_relative_to(root) else '/not-found'
srv=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
out={}
try:
 with sync_playwright() as pw:
  opts={'args':['--no-sandbox','--disable-gpu','--mute-audio']}
  if args.chromium:opts['executable_path']=args.chromium
  b=pw.chromium.launch(**opts)
  for mode in roots:
   pg=b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
   try:
    pg.goto(f'http://127.0.0.1:{srv.server_port}/{mode}/index.html',wait_until='domcontentloaded')
    pg.locator('[data-mode=ffa]').click();pg.locator('.hero-card',has_text='Jackpot').click()
    pg.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=60000);pg.locator('#heroConfirm').click();pg.wait_for_function('ready&&time>.05',timeout=60000)
    v=pg.evaluate(probe);out[mode]={'result':v,'errors':errs}
   finally:pg.close()
  out['browser']=b.version;b.close()
finally:srv.shutdown()
args.out.write_text(json.dumps(out,indent=2))
assert not out['base']['errors'] and not out['candidate']['errors']
assert all(x['differentPixels']==0 for x in out['candidate']['result']['rows'])
assert out['base']['result']['gameplay']==out['candidate']['result']['gameplay']
print('PASS Jackpot tree disguise; evidence:',args.out)
