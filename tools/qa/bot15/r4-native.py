from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json, math, os, sys
here=Path(__file__).resolve().parent
root=here.parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

combat={'probe':40,'inv':180,'chain':30,'matrix':218,'bear':80,'ward':180,'steer':66}
tasks={f'r4-combat-{k}':n for k,n in combat.items()}
tasks.update({'r4-ranged-boundary':875,'r4-arena-boar':12,'r4-arena-ai':8,'r4-arena-matrix':1181,'r4-arena-expiry-warning':96,'r4-arena-last-segment':12,'r4-arena-bomb':12,'r4-arena-bomb-diagonal':240})

def validate(task,result):
    n=tasks[task]
    if task.startswith('r4-combat-'):
        return len(result['rows'])==n and not result['fail'] and all(v['ok'] for v in result['rows'])
    if task=='r4-ranged-boundary':
        return result['n']==n and not result['fail']
    if task in ('r4-arena-matrix','r4-arena-expiry-warning'):
        return result['n']==result['pass']==n and not result['fail']
    if len(result)!=n:return False
    if task=='r4-arena-boar':
        return all(r['playerDamage']==(0 if r['wall'] else 20) and r['baitDamage']==20 and r['bothFeetSafe'] for r in result)
    if task=='r4-arena-ai':
        return all(r['used']==(not r['wall']) for r in result)
    if task=='r4-arena-last-segment':
        return all(r['damage']==20 and math.isclose(r['travel'],176,abs_tol=.01) and r['stun'] and r['pSafe'] for r in result)
    if task.startswith('r4-arena-bomb'):
        return all(isinstance(r['error'],(int,float)) and r['error']<=9.0 for r in result)
    return False

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    errors=[]; all_ok=True
    for task in sys.argv[1:] or tasks:
        page=browser.new_page(viewport={'width':1280,'height':800})
        page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.locator('[data-mode=ffa]').click()
            page.locator('#heroConfirm').click(timeout=60000)
            page.wait_for_function('ready&&time>0')
            page.evaluate('cancelAnimationFrame(matchFrame)')
            result=page.evaluate((here/(task+'-probe.js')).read_text())
            ok=validate(task,result);all_ok=all_ok and ok
            print(json.dumps({'task':task,'n':tasks[task],'ok':ok,'result':result},ensure_ascii=False),flush=True)
        except Exception as err:
            all_ok=False;print(json.dumps({'task':task,'error':str(err),'ok':False}),flush=True)
        finally:page.close()
    browser.close();server.shutdown()
    print(json.dumps({'passed':all_ok and not errors,'errors':errors}),flush=True)
    raise SystemExit(not all_ok or bool(errors))
