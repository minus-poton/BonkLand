from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    checks = {}
    errors = []
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'), headless=True,
                                    ignore_default_args=['--disable-dev-shm-usage'], args=['--no-sandbox'])
        for mode in ('ffa', 'practice'):
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}')
            page.locator('[data-mode='+mode+']').click()
            page.locator('#heroConfirm').click(timeout=60000)
            page.wait_for_function('ready && p && !document.querySelector("#matchScreen").hidden')
            page.evaluate("""()=>{
                cancelAnimationFrame(matchFrame);
                if(catchupJob!==null)clearTimeout(catchupJob);
                catchupJob=null;
                scheduleDrain=()=>{};
                let seed=1471;
                Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
                window.beginTrial=()=>{
                    resetGame();
                    gainXP(p,Array.from({length:14},(_,i)=>needed({level:i+1})).reduce((a,b)=>a+b,0));
                    showChoices();matchWall=time+1;wallStamp=performance.now()
                };
                window.consume=()=>{time=matchWall;deliverInputs();return p.profile.skills.slice()};
                window.trustedCardInputs=[];
                document.addEventListener('keydown',e=>{if(e.isTrusted&&binds.pick1.concat(binds.pick2,binds.pick3).includes(e.code))window.trustedCardInputs.push('key')},true);
                document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('.pick'))window.trustedCardInputs.push('mouse')},true)
            }""")
            cards = page.locator('#choices .pick')
            def trial():
                page.evaluate('beginTrial()')
            def consume():
                return page.evaluate('consume()')
            def card_ids():
                return page.evaluate("Array.from(ui.choices.children,e=>e.dataset.passive)")
            for kind in ('mouse', 'keys'):
                trial()
                seen = card_ids()
                for i in range(3):
                    if kind == 'mouse':
                        cards.nth(i).click()
                    else:
                        page.keyboard.press(str(i+1))
                checks[mode+' defer '+kind] = page.evaluate('n=>timedInputs.length===n&&!p.profile.skills.length', 3 if kind=='mouse' else 6)
                checks[mode+' one selection '+kind] = consume()==seen[:1]
                fresh = card_ids()
                cards.nth(1).click()
                checks[mode+' fresh second slot '+kind] = consume()==[seen[0],fresh[1]]
            trial()
            seen = card_ids()
            cards.first.click()
            page.evaluate('showChoices()')
            checks[mode+' stable redraw'] = consume()==seen[:1]
            trial()
            cards.first.click()
            page.evaluate('p.profile=Object.assign({},p.profile)')
            checks[mode+' reject changed profile'] = consume()==[]
            trial()
            cards.first.click()
            page.evaluate('p.hp=0;showChoices()')
            checks[mode+' reject after KO'] = consume()==[]
            if mode=='ffa':
                trial()
                cards.first.click()
                page.evaluate('p.profile.offer={...p.profile.offer,options:p.profile.offer.options.slice()};showChoices()')
                checks['ffa rejects replaced offer even same ids'] = consume()==[]
                trial()
                cards.first.click()
                page.evaluate('time=matchWall=360;showChoices()')
                checks['ffa rejects at end'] = consume()==[]
            else:
                trial()
                cards.first.click()
                page.locator('#practiceNext').click()
                checks['practice cancelled old page'] = consume()==[]
                shown = card_ids()
                page.keyboard.press('2')
                checks['practice current page key accepted'] = consume()==[shown[1]]
            checks[mode+' actual inputs'] = page.evaluate("trustedCardInputs.filter(x=>x==='mouse').length>=7&&trustedCardInputs.filter(x=>x==='key').length>=3")
            page.close()
        browser.close()
    server.shutdown()
    print(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False))
    return int(bool(errors) or not all(checks.values()))

if __name__=='__main__':
    raise SystemExit(main())
