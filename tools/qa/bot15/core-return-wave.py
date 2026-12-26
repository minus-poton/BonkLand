from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os
import json
import sys

here = Path(__file__).resolve().parent
root = here.parents[2]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    chromium = pw.chromium.launch(executable_path=os.getenv('BONK_CHROMIUM'),args=['--disable-dev-shm-usage'])
    page = chromium.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroIndicators button[aria-label="Dark Slasher"]').click()
    page.locator('#heroConfirm').click(timeout=120000)
    page.wait_for_function('ready&&time>0')
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame);
      if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
      time=matchWall=20;wallStamp=1e15;matchMode='practice';bot=false;pause=false;timedInputs=[];keys={};queue=0;left=topRow=0;
      tiles.fill(0);arrows.length=loot.length=items.length=0;refill=itemRefill=Infinity;resetVfx();sfxSetMuted(true);
      p=unit(3200,makeProfile(heroClasses.assassin));p.profile.level=15;Object.assign(p,{y:2400,a:0,hp:maxHp(p),inv:0,act:1})
      b=unit(3240,makeProfile(heroClasses.frontliner));b.profile.level=15;Object.assign(b,{y:2515,inv:0,hp:maxHp(b),act:1})
      units=[p,b];profiles=units.map(q=>q.profile);wild.reset();initActiveHud();camera()
      p.profile.offer={slot:0,options:[passiveMap.slasher_return_wave]};
      showChoices()
      window.stepNative=sec=>{
        for(let i=0;i<Math.round(sec*120);i++){stepMatch(1/120);matchWall=time}
      }
      window.aimNative=()=>{const r=c.getBoundingClientRect();return [r.x+(p.x+300-camX)*r.width/c.width,r.y+(p.y-camY)*r.height/c.height]}
    }""")
    page.locator('.pick').filter(has_text='Hồi Trảm').click()
    selected = page.evaluate("has(p,'slasher_return_wave')")
    page.mouse.move(*page.evaluate('aimNative()'))
    native_start=page.evaluate('()=>({hp:b.hp,stamina:p.stamina,time})')
    page.keyboard.press('e')
    page.evaluate('stepNative(.68)')
    after_turn=page.evaluate("""()=>({returning:arrows[0]?.returning,x:arrows[0]?.x,y:arrows[0]?.y,cx:p.x,cy:p.y,hp:b.hp,cd:p.profile.skillReady[1]})""")
    page.keyboard.down('s')
    page.keyboard.press('Space')
    page.evaluate('stepNative(.30)')
    page.keyboard.up('s')
    page.evaluate('stepNative(.55)')
    end=page.evaluate("""()=>({hp:b.hp,cx:p.x,cy:p.y,stamina:p.stamina,arrows:arrows.length,cd:p.profile.skillReady[1],dmg:Math.round(basicKit(p)[0].damage*levelDmgMult(p)),last:practiceLog.filter(v=>v.t>=20)})""")
    native_ok=selected and after_turn['returning'] and after_turn['hp']==native_start['hp'] and end['hp']==native_start['hp']-end['dmg'] and end['cy']>after_turn['cy']+40 and not end['arrows'] and end['cd']==after_turn['cd']
    native={'selected':selected,'start':native_start,'turn':after_turn,'end':end,'ok':native_ok}
    fixtures=page.evaluate((here/'core-return-wave-probe.js').read_text())
    ok=native_ok and fixtures['passed']==fixtures['n'] and not errors
    print(json.dumps({'browser':chromium.version,'native':native,'fixtures':fixtures,'errors':errors,'ok':ok}))
    chromium.close()
    server.shutdown()
    sys.exit(not ok)
