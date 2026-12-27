from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
import json
import os
import sys

here=Path(__file__).resolve().parent
root=here.parents[2]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('BONK_CHROMIUM'),args=['--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('#heroConfirm').click(timeout=120000)
    page.wait_for_function('ready&&time>0')
    page.evaluate('''()=>{
      cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
      time=matchWall=20;wallStamp=1e15;matchMode='practice';bot=false;pause=false;keys={};queue=0;
      p=unit(3200,makeProfile(heroClasses.frontliner));p.y=2400;
      b=unit(5000,makeProfile(druidHero));b.y=4200;
      units=[p,b];profiles=units.map(q=>q.profile);wild.reset();initActiveHud();
      window.setHpFixture=(hp,lv,bl,ve,bNext=21,pNext=21)=>{
       p.profile.level=lv;p.hp=hp<0?maxHp(p):hp;
       p.bleed=bl?[{profile:b.profile,next:bNext,left:bl,status:{flatPerSec:3,type:'bleed'}}]:null;
       p.venom=ve?[{profile:b.profile,next:pNext,left:ve,status:druidHero.skills[1].status}]:null;
       refreshActiveHud()
      };
    }''')
    rows=[]
    colors={'bleed':(168,24,62),'venom':(43,139,35)}
    fixtures=[('both',100,1,5,3,21,21),('only poison',100,1,0,3,21,21),('only bleed',100,1,5,0,21,21),
              ('no status',100,1,0,0,21,21),('low lethal',7,1,3,4,20.5,21),
              ('full',-1,15,5,5,21,21),('dead',0,1,5,3,21,21),
              ('fractional',63.5,5,3,4,21,21),('fractional lethal',6.5,1,3,4,20.5,21)]
    for w,h in [(960,720),(1280,800),(1492,884)]:
        page.set_viewport_size({'width':w,'height':h})
        for name,hp,lv,bl,ve,bn,pn in fixtures:
            page.evaluate('args=>setHpFixture(...args)',[hp,lv,bl,ve,bn,pn])
            page.wait_for_timeout(200)
            result=page.evaluate('''()=>{
             const f=ui.hpFill,style=getComputedStyle(f,'::after'),pred=pendingDotHealth(p),fullHp=maxHp(p),display=Math.max(p.hp>0?1:0,Math.ceil(p.hp-1e-9));
             const px=f.getBoundingClientRect().width;
             return {pred,display,realHp:p.hp,fullHp,label:ui.hpText.textContent,width:px,track:f.parentNode.clientWidth,safe:parseFloat(f.style.getPropertyValue('--dot-safe-stop')),poison:parseFloat(f.style.getPropertyValue('--dot-poison-stop')),background:style.backgroundImage}
            }''')
            shot=Image.open(BytesIO(page.locator('.hp-track').screenshot())).convert('RGB')
            observed={key:max(sum(shot.getpixel((x,y))==color for x in range(shot.width)) for y in range(1,shot.height-1)) for key,color in colors.items()}
            expected={k:result['pred'][k]*result['track']/result['fullHp'] for k in colors}
            label=result['label']==f"{result['display']} / {result['fullHp']}"
            safe=result['poison']>=result['safe']>=0 and result['poison']<=100
            if 0<result['realHp']<=sum(result['pred'].values()):safe=safe and abs(result['safe'])<1e-7
            geo=abs(result['width']-result['track']*min(result['display']/result['fullHp'],1))<=.5
            pixel=all(observed[k]<=expected[k]+1.5 and observed[k]>=max(0,expected[k]-3.5) for k in colors)
            no_preview=all(not observed[k] for k in colors if not expected[k])
            rows.append({'case':name,'viewport':[w,h],'observed':observed,'expected':expected,'label':result['label'],'stops':[result['safe'],result['poison']],'ok':label and safe and geo and pixel and no_preview})
    applications=[]
    for wolf in [False,True]:
        page.evaluate('''wolf=>{
          time=matchWall=20;wallStamp=1e15;matchMode='practice';pause=false;bot=false;keys={};queue=0;timedInputs=[];left=topRow=0;
          tiles.fill(0);arrows.length=items.length=loot.length=0;refill=itemRefill=Infinity;resetVfx()
          p=unit(3200,makeProfile(druidHero));p.profile.level=6;Object.assign(p,{y:2400,hp:maxHp(p),inv:0,act:1,a:0})
          b=unit(3325,makeProfile(heroClasses.frontliner));b.profile.level=6;Object.assign(b,{y:2400,hp:maxHp(b),inv:0,act:1})
          units=[p,b];profiles=units.map(q=>q.profile);wild.reset()
          if(wolf)chooseSkill(p,'druid_wolf_form')
          else chooseSkill(p,'druid_poison_1')
          camera();initActiveHud()
        }''',wolf)
        xy=page.evaluate('''()=>{const r=c.getBoundingClientRect();return [r.x+(b.x-camX)*r.width/c.width,r.y+(b.y-24-camY)*r.height/c.height]}''')
        page.mouse.move(*xy)
        page.keyboard.press('e')
        row=page.evaluate('''wolf=>{
          for(let i=0;i<100;i++){stepMatch(1/120);matchWall=time}
          const key=wolf?'bleed':'venom',status=wolf?b.bleed?.[0]:b.venom?.[0],f=pendingDotHealth(b);
          const expected=status?Math.min(b.hp,Math.ceil(status.left)*Math.round(status.status.flatPerSec+maxHp(b)*(status.status.maxHpPctPerSec||0))):0;
          return {key,hp:b.hp,left:status?.left,preview:f,expected,ok:expected>0&&f[key]===expected}
        }''',wolf)
        applications.append(row)
    canvas=page.evaluate((here/'core-dot-hp-probe.js').read_text())
    ok=all(r['ok'] for r in rows+applications) and not errors and canvas['passed']==canvas['n']
    print(json.dumps({'browser':browser.version,'hud':rows,'applications':applications,'canvas':canvas,'errors':errors,'ok':ok}))
    browser.close()
    server.shutdown()
    sys.exit(not ok)
