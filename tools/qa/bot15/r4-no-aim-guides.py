from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import json
import os
import sys
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
root=here.parents[2]
old=Path(sys.argv[1]) if len(sys.argv)>1 else None

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('BONK_CHROMIUM'),args=['--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if old:
        page.route('**/src/engine/render.js*',lambda route:route.fulfill(path=old,content_type='application/javascript'))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroIndicators button[aria-label="Druid"]').click()
    page.locator('#heroConfirm').click(timeout=120000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('cancelAnimationFrame(matchFrame)')
    matrix=page.evaluate((here/'r4-no-aim-guides-probe.js').read_text())
    native=[]
    for key in ['q','e']:
        page.evaluate('''()=>{
          time=matchWall=20;wallStamp=1e15;matchMode='practice';pause=false;bot=false;keys={};queue=0;left=topRow=0;tiles.fill(0);floorLeft=-1;resetVfx();
          arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity;sfxSetMuted(true);
          p=unit(3200,makeProfile(druidHero));Object.assign(p,{y:2400,inv:0,act:1});
          b=unit(4800,makeProfile(heroClasses.frontliner));b.y=3600;b.inv=0;
          units=[p,b];profiles=units.map(q=>q.profile);wild.reset();camera();initActiveHud();
        }''')
        xy=page.evaluate('''()=>{const r=c.getBoundingClientRect();return [r.x+(p.x+200-camX)*r.width/c.width,r.y+(p.y-camY)*r.height/c.height]}''')
        page.mouse.move(*xy)
        page.keyboard.press(key)
        result=page.evaluate('''()=>{
          const guide=p.activeMove?.projectileRange;
          const frame=()=>{resetCanvasFrame();world();g.restore();return g.getImageData(450,300,400,160).data};
          const first=frame(),draw=drawSkillCue;let second;
          try{drawSkillCue=q=>q.activeMove?.projectileRange?undefined:draw(q);second=frame()}finally{drawSkillCue=draw}
          let guidePixels=0;for(let i=0;i<first.length;i+=4)if(first[i]!==second[i]||first[i+1]!==second[i+1]||first[i+2]!==second[i+2]||first[i+3]!==second[i+3])guidePixels++;
          for(let i=0;i<120&&(!arrows.length||arrows[0].remaining===arrows[0].move.projectileRange);i++){time+=1/120;stepCombatFrame(1/120)}
          g.reset();camera();g.save();g.translate(-camX,-camY);drawArrows();g.restore();const pixels=g.getImageData(450,250,500,300).data
          let shot=0;for(let i=3;i<pixels.length;i+=4)shot+=pixels[i]>0
          return {guide,guidePixels,actualProjectiles:arrows.length,shotPixels:shot}
        }''')
        native.append({'key':key,**result})
    expected=32 if old else 0
    ok=(len(matrix['rows'])==96 and len(matrix['guideCases'])==expected and matrix['shots']==40 and
        all(row['shotPixels']>0 for row in matrix['rows'] if row['projectile'] and row['cast']) and matrix['ground']==16 and
        matrix['ranges'][2]['rangePixels']>0 and matrix['ranges'][3]['rangePixels']>0 and matrix['reticle']['pixels']>0 and matrix['bomb']['pixels']>0 and
        all(row['guide'] and row['actualProjectiles'] and row['shotPixels'] and (row['guidePixels']>0 if old else row['guidePixels']==0) for row in native) and not errors)
    print(json.dumps({'browser':browser.version,'matrix':matrix,'native':native,'errors':errors,'ok':ok}))
    browser.close()
    server.shutdown()
    sys.exit(not ok)
