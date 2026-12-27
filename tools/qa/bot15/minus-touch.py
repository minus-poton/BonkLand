from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json, math, os

ROOT=Path(__file__).resolve().parents[3]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
results=[]
def check(name,condition,detail=None):
 results.append({'name':name,'pass':bool(condition),'detail':detail})
 print(json.dumps(results[-1],ensure_ascii=False),flush=True)
def center(page,sel):
 b=page.locator(sel).bounding_box()
 return {'x':b['x']+b['width']/2,'y':b['y']+b['height']/2}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h,mode in [(390,844,'practice'),(360,640,'practice'),(844,390,'ffa'),(640,360,'practice'),(1280,800,'practice')]:
  mobile=w!=1280
  page=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  page.locator(f'[data-mode="{mode}"]').tap() if mobile else page.locator(f'[data-mode="{mode}"]').click()
  page.locator('#heroConfirm').tap(timeout=60000) if mobile else page.locator('#heroConfirm').click(timeout=60000)
  page.wait_for_function('ready && time>0')
  page.evaluate('cancelAnimationFrame(matchFrame); bot=false; p.inv=0; p.rootUntil=p.stunUntil=0; action(p,1,0,0); p.hp=maxHp(p); p.stamina=p.profile.heroClass.stamina')
  geom=page.evaluate("""()=>{const a=c.getBoundingClientRect(),m=gameScreen.getBoundingClientRect();return {vw:innerWidth,doc:document.documentElement.scrollWidth,ratio:a.width/a.height,area:[a.x,a.y,a.width,a.height],main:[m.x,m.y,m.width,m.height],touch:touchActive,header:document.querySelector('header').scrollWidth}}""")
  check(f'{w}x{h} no overflow',geom['doc']<=w+1 and abs(geom['ratio']-1.5)<.04,geom)
  check(f'{w}x{h} touch detection',geom['touch']==mobile)
  if mobile and w in (390,844):
   if mode=='ffa':check('FFA 16 real entrants',page.evaluate("units.length===16 && matchMode==='ffa'"))
   cdp=page.context.new_cdp_session(page)
   def send(kind,points):
    cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
   s=center(page,'#touchStick'); a=center(page,'[data-touch=attack]')
   send('touchStart',[{**s,'id':1}])
   send('touchMove',[{'x':s['x']+24,'y':s['y']-17,'id':1}])
   page.wait_for_function('Math.hypot(...touchMoveVector)>.99')
   vec=page.evaluate('touchMoveVector')
   check('analog direction',vec[0]>.7 and vec[1]<-.4,vec)
   send('touchStart',[{'x':s['x']+24,'y':s['y']-17,'id':1},{**a,'id':2}])
   send('touchMove',[{'x':s['x']+24,'y':s['y']-17,'id':1},{'x':a['x']-20,'y':a['y']-25,'id':2}])
   page.wait_for_function('touchDrag && !touchGuide.hidden')
   check('aim drag guide',page.evaluate('!touchGuide.hidden && touchDrag.angle<0'))
   send('touchEnd',[{'x':a['x']-20,'y':a['y']-25,'id':2}])
   page.wait_for_function('p.act>=2 && p.act<=4')
   check('drag attack while moving',page.evaluate('p.act>=2 && p.act<=4 && Math.abs(p.a-Math.atan2(-25,-20))<.05 && Math.hypot(...touchMoveVector)>.99'),page.evaluate('[p.act,p.a,touchMoveVector]'))
   send('touchEnd',[])
   page.wait_for_timeout(150)
   check('release clears movement',page.evaluate('touchMoveVector[0]===0&&touchMoveVector[1]===0'))
   page.evaluate('action(p,1,0,0);p.stamina=3')
   d=center(page,'[data-touch=dash]');send('touchStart',[{**d,'id':3}]);send('touchEnd',[])
   page.wait_for_timeout(150)
   check('dash consumes stamina',page.evaluate('p.act===5&&p.stamina===2'),page.evaluate('[p.act,p.stamina]'))
   page.evaluate('action(p,1,0,0);p.profile.skillReady=[0,0]')
   q=center(page,'[data-touch=skill1]');send('touchStart',[{**q,'id':4}]);send('touchEnd',[])
   page.wait_for_timeout(120)
   check('Q executes genuine skill',page.evaluate('p.profile.skillReady[0]>time'))
   page.evaluate('action(p,1,0,0);p.profile.skillReady=[0,0]')
   e=center(page,'[data-touch=skill2]');send('touchStart',[{**e,'id':6}]);send('touchEnd',[]);page.wait_for_function('p.profile.skillReady[1]>time')
   check('E executes genuine skill',page.evaluate('p.profile.skillReady[1]>time'))
   page.evaluate("action(p,1,0,0);p.held='shield'")
   i=center(page,'[data-touch=item]');send('touchStart',[{**i,'id':7}]);send('touchEnd',[]);page.wait_for_function('!p.held')
   check('item consumes held shield',page.evaluate('!p.held && p.shield>time'))
   if mode=='ffa':
    r=center(page,'#touchRanks');send('touchStart',[{**r,'id':8}]);page.wait_for_function("held('standings')");check('FFA ranks hold',page.evaluate("held('standings')"));send('touchEnd',[]);page.wait_for_function("!held('standings')");check('FFA ranks release',page.evaluate("!held('standings')"))
   page.evaluate('action(p,1,0,0);p.shield=0')
   send('touchStart',[{**s,'id':5}]);send('touchMove',[{'x':s['x']+23,'y':s['y'],'id':5}]);page.wait_for_timeout(100)
   page.evaluate('setPaused(true)')
   check('pause clears stick',page.evaluate('touchHeld.size===0&&touchMoveVector.every(v=>v===0)'))
   send('touchEnd',[]);page.evaluate('setPaused(false)')
   check('resume no sticking',page.evaluate('touchMoveVector.every(v=>v===0)'))
  if not mobile:
   page.keyboard.down('KeyD');page.wait_for_timeout(100)
   check('desktop key',page.evaluate('vector()[0]===1'))
   page.keyboard.up('KeyD');page.wait_for_timeout(100)
   page.evaluate('action(p,1,0,0)')
   page.locator('#matchScreen canvas').click(position={'x':100,'y':100})
   page.wait_for_timeout(100)
   check('desktop mouse attack',page.evaluate('p.act>=2 && p.act<=4'))
  check(f'{w}x{h} no JS errors',not errors,errors)
  page.screenshot(path=f'/tmp/bonk-touch-{w}x{h}.png')
  page.close()
 browser.close()
print(json.dumps({'total':len(results),'passed':sum(x['pass'] for x in results)}),flush=True)
raise SystemExit(not all(x['pass'] for x in results))
