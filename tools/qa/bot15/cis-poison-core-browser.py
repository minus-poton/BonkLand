from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os

root=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
out=Path(os.environ.get('BONK_QA_BROWSER_OUT','/tmp/cis-poison-core-browser'))
out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
checks=[];errors=[]
def check(name,value,evidence=None):
    checks.append({'name':name,'ok':bool(value),'evidence':evidence})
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
    page.locator('#practiceLvl').click()
    page.locator('.pick').filter(has_text='Độc I').click()
    page.wait_for_function("has(p,'druid_poison_1')")
    check('actual level UI and branch selection',page.evaluate("p.profile.level===4&&basicKit(p).every(s=>s.projectileRange===180)"))
    def offer(key):
        page.locator('#practiceLvl').click()
        page.wait_for_function('canChoosePassive()')
        page.evaluate("""key=>{const pool=availablePassives(p),s=pool.find(v=>v.id===key);if(!s)throw Error(key+' ineligible');p.profile.offer={slot:p.profile.skills.length,options:[s,...pool.filter(v=>v!==s).slice(0,2)]};showChoices()}""",key)
    offer('druid_poison_seed')
    card=page.locator('.pick').filter(has_text='Mầm Phục')
    check('seed card has correct hint',card.is_visible() and '2,5s' in card.inner_text() and all(w in card.get_attribute('title') for w in ('2,5 giây','0,35 giây','32 đv')))
    page.screenshot(path=str(out/'seed-card.png'))
    card.click();page.wait_for_function("has(p,'druid_poison_seed')")
    offer('druid_poison_deep')
    card=page.locator('.pick').filter(has_text='Độc Thâm')
    check('deep card has correct hint',card.is_visible() and '6 giây' in card.inner_text())
    page.keyboard.press('1');page.wait_for_function("has(p,'druid_poison_deep')")
    check('actual keyboard pick uses one slot',page.evaluate("p.profile.skills.length===3&&p.profile.skills.includes('druid_poison_deep')"))
    page.evaluate("""()=>{bot=false;left=topRow=0;tiles.fill(0);floorLeft=-1;loot.length=items.length=arrows.length=poisonSeeds.length=0;refill=itemRefill=Infinity;wild.reset();p.x=2440;p.y=2440;p.hp=maxHp(p);p.inv=0;p.profile.skillReady=[0,0];p.a=0;action(p,1,0,0);b=unit(p.x+170,makeProfile(jungleFrontHero));b.y=p.y+100;b.hp=maxHp(b);b.inv=0;units=[p,b];profiles=units.map(u=>u.profile);camera()}""")
    xy=page.evaluate("""()=>{const r=c.getBoundingClientRect();return [r.x+(p.x+350-camX)*r.width/c.width,r.y+(p.y-camY)*r.height/c.height]}""")
    page.mouse.move(*xy)
    page.keyboard.press('e')
    page.wait_for_function("poisonSeeds.length===1",timeout=5000)
    seeded=page.evaluate("({x:poisonSeeds[0].x,y:poisonSeeds[0].y,armed:poisonSeeds[0].armedAt,expires:poisonSeeds[0].expiresAt,when:time,range:druidHero.skills[1].projectileRange})")
    check('actual E input places seed',seeded['range']==300 and abs(seeded['expires']-seeded['armed']-2.15)<1e-7,seeded)
    page.keyboard.press('p')
    page.wait_for_function("pause&&Math.abs(time-matchWall)<1e-8&&!timedInputs.length")
    t0=page.evaluate('time');page.wait_for_timeout(250)
    check('pause freezes seed lifetime',page.evaluate('time')==t0 and page.evaluate('poisonSeeds.length===1'))
    page.keyboard.press('p')
    page.wait_for_function('!pause&&poisonSeeds.length===1&&time>=poisonSeeds[0].armedAt+.03',timeout=5000)
    page.screenshot(path=str(out/'seed-active.png'))
    page.evaluate("()=>{b.x=poisonSeeds[0].x;b.y=poisonSeeds[0].y;b.disguise=true}")
    page.wait_for_function('!poisonSeeds.length&&b.venom')
    first=page.evaluate("({hp:b.hp,max:maxHp(b),left:b.venom[0].left,disguise:b.disguise,credit:b.assistHits.size})")
    check('trigger no immediate damage/reveal/credit',first['hp']==first['max'] and first['left']==6 and first['disguise'] and first['credit']==0,first)
    page.wait_for_function('b.hp<maxHp(b)',timeout=4000)
    firstTick=page.evaluate("({hp:b.hp,max:maxHp(b),left:b.venom[0].left,disguise:b.disguise,credit:b.assistHits.has(p.profile)})")
    check('real DOT tick has existing attribution',firstTick['max']-firstTick['hp']==round(3+.02*firstTick['max']) and firstTick['credit'] and not firstTick['disguise'],firstTick)
    page.locator('#practiceCd').click()
    page.evaluate("()=>{b.x=p.x+170;b.y=p.y+160;camera()}")
    page.mouse.move(*xy);page.keyboard.press('e')
    page.wait_for_function('poisonSeeds.length===1')
    page.keyboard.press('r')
    page.wait_for_function('!poisonSeeds.length&&p.profile.level===1')
    check('actual R clears seed and build',page.evaluate("!poisonSeeds.length&&!p.profile.skills.length"))
    browser.close()
report={'checks':checks,'errors':errors,'notes':'Later offers constrained to legal candidate cards for repeatability; actual choices, skills, pause, DOT and restart via real inputs on actual entry.'}
(out/'result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
raise SystemExit(int(bool(errors or any(not x['ok'] for x in checks))))
