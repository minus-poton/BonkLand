import json, os, sys
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[3]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
tests=[]
def check(id,ok,actual):tests.append({'id':id,'ok':bool(ok),'actual':actual})
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as s,sync_playwright() as w:
    Thread(target=s.serve_forever,daemon=True).start()
    b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    pg=b.new_page(viewport={'width':1280,'height':800});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto(f'http://127.0.0.1:{s.server_port}/');pg.locator('[data-mode=practice]').click();pg.locator('#heroIndicators button[aria-label="Druid"]').click();pg.locator('#heroConfirm').click(timeout=60000);pg.wait_for_function('ready&&time>0')
    pg.evaluate("""()=>{p.profile.level=3;p.profile.offer=null;showChoices()}""")
    pg.locator('#choices button').filter(has_text='Hóa Sói').click();pg.wait_for_function("p.profile.activeForm==='wolf'")
    pg.evaluate("""()=>{p.profile.level=6;p.profile.offer={slot:1,options:[passiveMap.druid_bleed_1,passiveMap.druid_wolf_scent,passiveMap.swift]};showChoices()}""")
    pg.locator('#choices button').filter(has_text='Mùi Máu').click()
    pg.evaluate("""()=>{p.profile.level=9;p.profile.offer={slot:2,options:[passiveMap.druid_wolf_hunt,passiveMap.haste,passiveMap.keen]};showChoices()}""")
    pg.locator('#choices button').filter(has_text='Săn Đuổi').click();pg.wait_for_function("has(p,'druid_wolf_hunt')")
    pos=pg.evaluate("""()=>{
      tiles.fill(0);left=topRow=0;bot=false;p.x=2400;p.y=2440;p.inv=0;p.morphUntil=0;p.rootUntil=p.stunUntil=0;p.hp=maxHp(p);p.profile.skillReady=[0,0];action(p,1,0,0);loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity;
      for(const o of units.slice(1)){o.x=4700+80*units.indexOf(o);o.y=3300;o.inv=0}
      const o=units[1];o.x=2525;o.y=p.y;o.hp=12;camera();
      const cr=c.getBoundingClientRect();return {x:cr.left+(o.x-camX)*cr.width/1200,y:cr.top+(o.y-camY-30)*cr.height/800}
    }""")
    pg.mouse.move(pos['x'],pos['y']);pg.keyboard.press('KeyE')
    pg.wait_for_function('p.profile.kills===1&&wolfHuntCharge(p)',timeout=6000)
    pg.wait_for_function('p.act===1',timeout=6000)
    info=pg.evaluate("""()=>{refreshActiveHud();const el=ui.active.children[1];return {time,until:p.wolfHuntUntil,ready:p.profile.skillReady[1],state:el.dataset.state,label:el.lastElementChild.textContent,pct:el.style.getPropertyValue('--cd-pct'),kills:p.profile.kills}}""")
    check('E real direct KO grants extra',info['kills']==1 and info['until']>info['time'] and info['ready']>info['until'],info)
    check('HUD extra ready',info['state']=='active' and 'Thêm 1 lượt' in info['label'] and info['pct']=='0%',info)
    pos=pg.evaluate("""()=>{
      const cr=c.getBoundingClientRect();return {mx:cr.left+(p.x-140-camX)*cr.width/1200,my:cr.top+(p.y-camY)*cr.height/800,x:p.x,y:p.y,hp:p.hp,stamina:p.stamina}
    }""")
    pg.mouse.move(pos['mx'],pos['my']);pg.keyboard.press('KeyE')
    pg.wait_for_function("!wolfHuntCharge(p)&&p.act===5")
    pg.wait_for_function('p.act===1')
    end=pg.evaluate("""()=>{refreshActiveHud();const el=ui.active.children[1];return {x:p.x,y:p.y,ready:p.profile.skillReady[1],until:p.wolfHuntUntil,state:el.dataset.state,label:el.lastElementChild.textContent,hp:p.hp,stamina:p.stamina}}""")
    check('extra escape no restart cooldown',abs(end['x']-pos['x']+160)<.4 and abs(end['y']-pos['y'])<2 and end['ready']==info['ready'] and end['hp']==pos['hp'] and end['until']==0,end)
    check('HUD original cooldown resumes',end['state']=='cooldown' and 'giây' in end['label'],end)
    pg.keyboard.press('KeyE');pg.wait_for_timeout(100)
    check('third cast rejected',pg.evaluate('p.act===1&&!wolfHuntCharge(p)&&p.profile.skillReady[1]>time'),pg.evaluate('({act:p.act,ready:p.profile.skillReady[1],time})'))
    b.close();s.shutdown()
    print(json.dumps(dict(tests=tests,errors=errors),ensure_ascii=False));sys.exit(not all(r['ok'] for r in tests) or bool(errors))
