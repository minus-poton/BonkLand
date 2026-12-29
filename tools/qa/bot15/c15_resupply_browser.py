from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os

root=Path(os.environ.get('BONK_QA_SOURCE') or Path(__file__).resolve().parents[3])
out=Path(os.environ.get('BONK_QA_C15_BROWSER','/tmp/cis-c15-browser'))
out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
checks=[];errors=[]
def check(name,ok,evidence=None):checks.append({'name':name,'ok':bool(ok),'evidence':evidence})
with sync_playwright() as play:
    args={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.environ.get('BONK_CHROMIUM'):args['executable_path']=os.environ['BONK_CHROMIUM']
    browser=play.chromium.launch(**args)
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=ffa]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    page.evaluate("""()=>{bot=false;left=topRow=0;tiles.fill(0);floorLeft=-1;items.length=loot.length=arrows.length=poisonSeeds.length=0;refill=itemRefill=Infinity;wild.reset();for(const w of wild.targets()){w.x=7900;w.y=4800}p.x=2440;p.y=2200;p.inv=0;p.profile.level=3;p.hp=maxHp(p);p.profile.offer={slot:0,options:[passiveMap.resupply]};for(let i=1;i<units.length;i++){units[i].x=4700+130*(i%5);units[i].y=3200+120*Math.floor(i/5);units[i].inv=0}camera();showChoices()}""")
    card=page.locator('.pick').filter(has_text='Tiếp Tế')
    card.hover()
    info=card.evaluate("el=>({h:el.matches(':hover'),name:el.querySelector('strong').textContent,title:el.title,short:el.lastElementChild.textContent})")
    check('legal visible concise card and full title',info['h'] and '2 vật phẩm' in info['short'] and 'Nam châm' in info['title'],info)
    card.click();page.wait_for_function("has(p,'resupply')")
    page.evaluate("""()=>{function offer(id){wild.pickup(p,{id,x:p.x,y:p.y})}offer('shield');offer('sword');camera()}""")
    page.wait_for_function("document.querySelector('.pocket-primary')?.dataset.id==='shield'&&document.querySelector('.pocket-reserve')?.dataset.id==='sword'")
    def hud():
        return page.evaluate("""()=>{const el=document.querySelector('#pocket'),arena=document.querySelector('.arena').getBoundingClientRect(),r=el.getBoundingClientRect(),a=el.querySelector('.pocket-primary'),b=el.querySelector('.pocket-reserve'),snap=n=>({id:n.dataset.id,text:n.textContent,bounds:[n.getBoundingClientRect().width,n.scrollWidth],label:n.getAttribute('aria-label')});return {dual:el.classList.contains('two-slots'),inside:r.left>=arena.left&&r.right<=arena.right&&r.top>=arena.top&&r.bottom<=arena.bottom,active:snap(a),reserve:snap(b),pointer:getComputedStyle(el).pointerEvents}}""")
    for w,h in [(1280,800),(960,540),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(100)
        state=hud();check('both HUD slots visible within arena '+str(w),state['inside'] and state['dual'] and state['active']['id']=='shield' and state['reserve']['id']=='sword' and state['active']['bounds'][0]>=state['active']['bounds'][1] and state['reserve']['bounds'][0]>=state['reserve']['bounds'][1] and state['pointer']=='none',state)
        page.screenshot(path=str(out/f'queue-{w}.png'))
    page.set_viewport_size({'width':1280,'height':800})
    page.wait_for_timeout(100)
    r=page.locator('.pocket-reserve').bounding_box()
    xy=(r['x']+r['width']/2,r['y']+r['height']/2)
    page.mouse.click(*xy,button='right')
    page.wait_for_function("p.shield>time&&p.held==='sword'&&!p.heldNext")
    check('right click over reserve still consumes FIFO head only',page.evaluate("p.shield>time&&p.held==='sword'&&!p.heldNext"))
    page.evaluate("wild.pickup(p,{id:'banana-peel',x:p.x,y:p.y})")
    page.wait_for_function("document.querySelector('.pocket-primary').textContent.startsWith('Hủy')&&document.querySelector('.pocket-reserve').dataset.id==='banana-peel'")
    page.screenshot(path=str(out/'shield-active.png'))
    page.mouse.click(*xy,button='right')
    page.wait_for_function("!p.shield&&p.held==='sword'&&p.heldNext==='banana-peel'")
    check('one explicit input lowers shield only',page.evaluate("!p.shield&&p.held==='sword'&&p.heldNext==='banana-peel'"))
    page.keyboard.down('k')
    page.wait_for_function("p.held==='banana-peel'&&!p.heldNext")
    for _ in range(4):page.keyboard.down('k')
    page.wait_for_timeout(80)
    check('held keyboard repeat never consumes promoted reserve',page.evaluate("p.held==='banana-peel'&&!p.heldNext"))
    page.keyboard.up('k')
    page.keyboard.press('k')
    page.wait_for_function("!p.held&&!p.heldNext")
    check('next explicit keyboard input uses reserve',page.evaluate("!p.held&&!p.heldNext"))
    page.evaluate("""()=>{wild.pickup(p,{id:'morph-charm',x:p.x,y:p.y});wild.pickup(p,{id:'shield',x:p.x,y:p.y});p.inv=0;p.shield=0;
    window.deathBefore=[];wild.botGoal(units[3],m=>deathBefore.push(m));b.x=p.x+64;b.y=p.y;hit(b,p,{damage:999,kick:0,exact:true},false,true,null,2,0);
    }""")
    page.wait_for_function('!p.hp&&!p.held&&!p.heldNext')
    death=page.evaluate("""()=>{let born=[];wild.botGoal(units[3],m=>{if(!deathBefore.includes(m)&&['morph-charm','shield'].includes(m.id))born.push(m.id)});return {born,skill:has(p,'resupply'),items:[p.held,p.heldNext]}}""")
    check('death drops both held items / preserves card',death['born']==['morph-charm','shield'] and death['skill'] and death['items']==[None,None],death)
    page.wait_for_function('p.hp>0&&p.inv>0',timeout=5000)
    check('real-time respawn queue is empty / keeps C15',page.evaluate("!p.held&&!p.heldNext&&has(p,'resupply')&&document.querySelector('#pocket').classList.contains('two-slots')"))
    page.keyboard.press('r')
    page.wait_for_timeout(30)
    if page.evaluate('time>5'):page.keyboard.press('r')
    page.wait_for_function("p.profile.level===1&&!has(p,'resupply')&&!document.querySelector('#pocket').classList.contains('two-slots')")
    check('restart restores legacy single storage',page.evaluate("!p.held&&!p.heldNext&&!document.querySelector('.pocket-reserve')"))
    browser.close()
result={'checks':checks,'errors':errors,'notes':'A legal card offer and initial item pickups are controlled fixtures. Native keyboard, pointer activation, shield cancellation, key repeat, death/respawn and restart executed through live browser.'}
(out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
raise SystemExit(int(bool(errors or any(not x['ok'] for x in checks))))
