from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import argparse,hashlib,json,os,tempfile

parser=argparse.ArgumentParser()
parser.add_argument('--variants',nargs='+',choices=['base','A','B','D','E'],default=['base','A','B','D','E'])
parser.add_argument('--seeds',nargs='+',type=int,default=[10991,85108,159225,233342,381576,529810,974512,1938033])
a=parser.parse_args()
root=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
out=Path(tempfile.mkdtemp(prefix='bonk-class-balance-',dir=os.environ.get('BONK_QA_OUT') or None))
js=(Path(__file__).parent/'class-balance-probe.js').read_text()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
rows=[];errors=[];starting={};failed=False
with sync_playwright() as play:
    kwargs={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.environ.get('BONK_CHROMIUM'):kwargs['executable_path']=os.environ['BONK_CHROMIUM']
    browser=play.chromium.launch(**kwargs)
    page=browser.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('[data-mode=ffa]').click();page.locator('#heroConfirm').click(timeout=60000)
    for variant in a.variants:
        for seed in a.seeds:
            before=len(errors);r=page.evaluate(js,[variant,seed]);match=(starting.setdefault(seed,r['roster'])==r['roster']);r['startingRosterMatchesFirstVariant']=match;r['pageErrors']=errors[before:]
            failed|=not match or bool(r['pageErrors']) or bool(r['checks']) or r['gameTime']!=360
            (out/f'{variant}-{seed}.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
            winners=[{'hero':v['h'],'k':v['k'],'d':v['d']} for v in r['final'] if v['r']==1]
            row={'variant':variant,'seed':seed,'elapsed':r['gameTime'],'sameStart':match,'winners':winners,'errors':r['pageErrors'],'checks':r['checks']};rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
    browser.close()
(out/'summary.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print(json.dumps({'output':str(out),'passed':not failed,'runs':len(rows)},ensure_ascii=False))
raise SystemExit(int(failed))
