import argparse
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[3])
parser.add_argument('--out',type=Path)
args=parser.parse_args()

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=args.root))
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
checks=[]
cases=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroIndicators button[aria-label="Penetrator"]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function('ready&&time>0')
    page.evaluate("""()=>{cancelAnimationFrame(matchFrame);window.aimScene=(kind='basic')=>{
      matchMode='practice';time=matchWall=10;wallStamp=1e15;last=performance.now();bot=false;pause=false;previewRank=0;keys={};queue=0;shakeX=shakeY=0;left=topRow=0;tiles.fill(0);floorLeft=-1;items.length=loot.length=arrows.length=0;resetVfx();wild.reset();
      p=unit(2400,makeProfile(heroClasses.marksman));p.y=2480;
      b=unit(p.x+245,makeProfile(heroClasses.frontliner));b.y=p.y+22;
      const top=unit(b.x,makeProfile(heroClasses.frontliner));top.y=b.y-64;
      units=[p,top,b];profiles=units.map(q=>q.profile);for(const q of units){q.inv=0;q.a=Math.PI;q.animSeed=0}
      if(kind==='wall')tiles[cell({x:p.x+115,y:p.y})]=6;
      camera();resetCanvasFrame();world();g.restore();refreshActiveHud()
    };window.aimCoords=(q,dy,dx=0)=>{const r=c.getBoundingClientRect();return [r.x+(q.x+dx-camX)*r.width/c.width,r.y+(q.y+dy-camY)*r.height/c.height]};
    window.aimStep=n=>{for(let i=0;i<n;i++){time+=1/120;stepCombatFrame(1/120)}};
    }""")
    variants=['basic','Q','E','wall','free','queuedQ','bar','dodge','intercept']
    for kind in variants:
        page.evaluate('k=>aimScene(k)',kind)
        if kind=='intercept':page.evaluate('()=>{units[1].x=p.x+133;units[1].y=p.y+12}')
        xy=page.evaluate('aimCoords(b,-61)')
        page.mouse.move(*xy)
        initial=page.evaluate('units.map(q=>q.hp)')
        if kind=='free':
            xy=page.evaluate('aimCoords(b,-115,46)');page.mouse.move(*xy)
        if kind=='queuedQ':
            page.mouse.click(*page.evaluate('aimCoords(p,-185,125)'))
            page.mouse.move(*xy);page.keyboard.press('q')
            page.evaluate('aimStep(62)')
        elif kind=='Q':page.keyboard.press('q')
        elif kind=='bar':page.locator('.active-skill').first.click()
        elif kind=='dodge':
            page.keyboard.press('Space');page.mouse.click(*xy);page.evaluate('aimStep(24)')
        else:
            if kind=='E':page.keyboard.press('e')
            page.mouse.click(*xy)
        snap=page.evaluate("""()=>({angle:p.a,expected:aim(p,b),raw:aim(p,{x:mouse.x+camX,y:mouse.y+camY}),combo:p.combo,skill:p.activeMove?.id||null,shots:p.tripleShots,mouse,points:units.map(q=>[q.x,q.y])})""")
        if kind=='free':expected=snap['raw']
        else:expected=snap['expected']
        if kind=='basic' and args.out:
            page.evaluate('''()=>{let i=0;while(!arrows.length&&i++<100)aimStep(1);for(let i=0;i<100&&arrows[0]&&dist(p,arrows[0])<161;i++)aimStep(1);resetCanvasFrame();world();drawArrows();drawAirVfx();g.restore();drawReticle()}''')
            page.locator('.arena canvas').screenshot(path=str(args.out.with_suffix('.png')))
        page.evaluate('aimStep(120)')
        after=page.evaluate('units.map(q=>q.hp)')
        dmg=[a-b for a,b in zip(initial,after)]
        expected_dmg= (dmg[2]>0 and dmg[1]==0) if kind not in ['free','wall','intercept'] else (dmg[1]>0 and dmg[2]==0) if kind=='intercept' else dmg[1:]==[0,0]
        checks.append({'name':kind+' contacts','ok':expected_dmg})
        if kind not in ['queuedQ','dodge']:checks.append({'name':kind+' angle','ok':abs(snap['angle']-expected)<.002})
        cases.append({'case':kind,'damage':dmg,'aim':snap})
    geometry=page.evaluate(Path(__file__).with_name('bow-aim-geometry.js').read_text())
    if 'fail' in geometry:checks.append({'name':'rendered sprite geometry','ok':not geometry['fail']})
    for width,height in [(960,720),(1492,884)]:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate('aimScene()');xy=page.evaluate('aimCoords(b,-61)');page.mouse.click(*xy)
        before=page.evaluate('units.map(q=>q.hp)');page.evaluate('aimStep(120)');after=page.evaluate('units.map(q=>q.hp)')
        checks.append({'name':f'native click {width}x{height}','ok':after[1]==before[1] and after[2]<before[2]})
    result={'browser':browser.version,'geometry':geometry,'checks':checks,'cases':cases,'errors':errors}
    print(json.dumps(result,ensure_ascii=False))
    if args.out:args.out.write_text(json.dumps(result,indent=2,ensure_ascii=False))
    browser.close()
server.shutdown()
raise SystemExit(not all(c['ok'] for c in checks) or bool(errors))
