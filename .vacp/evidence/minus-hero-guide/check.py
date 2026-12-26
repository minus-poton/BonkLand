from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import json, os, sys, threading, traceback

root=Path(__file__).resolve().parents[3]
out=Path(__file__).resolve().parent
results=[]
errors=[]
def check(label,flag,detail=None):
    results.append({'name':label,'ok':bool(flag),'evidence':detail})
    print(label, bool(flag), flush=True)
def text(page,selector):
    return page.locator(selector).inner_text()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pl:
        browser=pl.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        page.goto(url)
        check('mode objective visible','số mạng rồi KDA' in text(page,'.mode-guide') and 'phút 2' in text(page,'.mode-guide'))
        page.screenshot(path=str(out/'mode.png'))
        page.locator('[data-mode=practice]').click()
        page.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=55000)
        heroes=[('HP gốc 130','16/20/26','Địa chấn'),('HP gốc 95','19/24/32','Sát kiếm'),('HP gốc 82','13/15/20','285 đv bay'),('HP gốc 85','13/13/20','160 đv bay')]
        for i,expected in enumerate(heroes):
            page.locator('#heroIndicators button').nth(i).click()
            kit=text(page,'#heroKit')
            check(f'hero {i} actual data',all(v in kit for v in expected),kit)
            check(f'hero {i} single active selection',page.locator('.hero-card[aria-pressed=true]').count()==1)
        check('branch has four preview tabs',page.locator('.hero-branch-tabs button').count()==4)
        page.screenshot(path=str(out/'druid-base.png'))
        variants={
            'bear':('HP gốc 120','18/21/26','Bụi Gai Kéo','Dậm Chân','82–89 đv cận chiến','Bám Vách'),
            'wolf':('HP gốc 90','19/22/30','Huyết Lang','Lao Cắn','Nội tại','Săn Đuổi'),
            'poison':('HP gốc 85','13/13/20','180 đv bay','Độc I kéo dài thêm 1 giây.','Mầm Phục')
        }
        for branch,want in variants.items():
            page.locator(f'[data-branch="{branch}"]').click()
            page.locator('.hero-exclusives summary').click()
            kit=text(page,'#heroKit')
            check(f'{branch} preview data',all(v in kit for v in want),kit)
            check(f'{branch} preview badge visible',page.locator('.hero-card[aria-pressed=true]').get_attribute('data-preview') is not None)
            check(f'{branch} still enters Druid','Druid' in text(page,'#heroConfirm'))
            page.locator('.hero-exclusives summary').click()
            page.screenshot(path=str(out/f'druid-{branch}.png'))
        page.locator('#heroIndicators button').nth(0).click()
        check('switch clears branch preview',page.locator('.hero-branch-tabs').count()==0 and page.locator('.hero-card[data-preview]').count()==0)
        page.locator('#heroIndicators button').nth(3).click()
        check('Druid reset to base',page.locator('[data-branch=base]').get_attribute('aria-pressed')=='true')
        page.locator('[data-branch=wolf]').click()
        for w,h in [(1280,800),(960,540),(390,780)]:
            page.set_viewport_size({'width':w,'height':h})
            check(f'{w}x{h} no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
            check(f'{w}x{h} selected kit and confirm accessible',page.locator('#heroConfirm').is_enabled() and page.locator('[data-branch=wolf]').is_visible())
            check(f'{w}x{h} header no overlap',page.evaluate("()=>{const a=document.querySelector('.lobby-brand').getBoundingClientRect(),b=document.querySelector('.lobby-header-right').getBoundingClientRect();return a.right<=b.left+1}"))
            check(f'{w}x{h} confirm does not cover kit',page.evaluate("document.getElementById('heroConfirm').getBoundingClientRect().top>=document.getElementById('heroKit').getBoundingClientRect().bottom"))
            page.screenshot(path=str(out/f'layout-{w}.png'),full_page=True)
        page.set_viewport_size({'width':1280,'height':800})
        page.locator('#heroConfirm').click(timeout=15000)
        page.wait_for_function('ready&&time>0')
        check('preview never preselects form',page.evaluate("p.profile.heroClass.id==='druid'&&!p.profile.lockedBranch&&p.profile.level===1"),page.evaluate('({form:p.profile.heroClass.id,level:p.profile.level,branch:p.profile.lockedBranch||null})'))
        check('real active skills at entry','Bụi Gai Trói' in text(page,'#activeSkills') and 'Bụi Gai Độc' in text(page,'#activeSkills'))
        page.locator('#practiceLvl').click()
        page.wait_for_function("!document.querySelector('#choose').hidden")
        check('three branch choices are actual live choices',page.evaluate("p.profile.offer.options.map(x=>x.branch).sort().join(',')==='bear,poison,wolf'"))
        page.locator('#choices button').filter(has_text='Hóa Sói').click()
        page.wait_for_function("p.profile.activeForm==='wolf'")
        check('real wolf differs from preview-only lobby','Huyết Lang' in text(page,'#activeSkills') and 'Lao Cắn' in text(page,'#activeSkills'),page.evaluate('({form:p.profile.activeForm,branch:p.profile.lockedBranch,skillNames:p.profile.heroClass.skills.map(s=>s.name)})'))
        page.screenshot(path=str(out/'wolf-in-practice.png'))
        page.keyboard.press('p')
        page.locator('#pauseHero').click()
        check('changing hero clears preview',page.locator('[data-branch=base]').get_attribute('aria-pressed')=='true')
        browser.close()
except Exception:
    errors.append(traceback.format_exc())
finally:
    server.shutdown()
    report={'checks':results,'errors':errors,'passed':sum(r['ok'] for r in results),'total':len(results)}
    (out/'result.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False),flush=True)
sys.exit(int(bool(errors) or not results or not all(r['ok'] for r in results)))
