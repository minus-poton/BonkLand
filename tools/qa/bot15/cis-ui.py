from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json,traceback,time,os,sys,tempfile
d=Path(os.environ.get('BONK_QA_OUT') or tempfile.mkdtemp(prefix='bonk-cis-ui-'));d.mkdir(parents=True,exist_ok=True);src=Path(__file__).resolve().parents[3];out={'checks':[],'errors':[]}
def save(): (d/'result.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
def check(name,ok,detail=None):out['checks'].append({'name':name,'ok':bool(ok),'detail':detail});save();print(name, bool(ok),flush=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(src)));threading.Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}/'
def enter(pg,mode='ffa',hero=0):
 pg.locator('[data-mode='+mode+']').click();pg.locator('#heroIndicators button').nth(hero).click();pg.locator('#heroConfirm').click(timeout=55000);pg.wait_for_function('ready&&time>0')
def st(pg):return pg.evaluate('''()=>({t:time,clock:matchWall,pause,bot,lv:p.profile.level,act:p.act,st:p.stamina,focus:document.activeElement.id,inside:ui.pauseOverlay.contains(document.activeElement),inert:pauseBackground.map(x=>x.inert),modal:settings.open,ready,keys:Object.keys(keys).filter(k=>keys[k]),size:bodyScale(p),score:score.textContent,sizeLabel:document.getElementById('kda').textContent})''')
if '--fault' not in sys.argv:
 with sync_playwright() as pl:
  b=pl.chromium.launch(**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  pg=b.new_page(viewport={'width':960,'height':540});pg.on('pageerror',lambda e:out['errors'].append(str(e)));pg.on('console',lambda e:out['errors'].append(e.text) if e.type=='error' else None)
  try:
   pg.goto(url,timeout=25000);enter(pg)
   pg.keyboard.down('a');pg.keyboard.press('p');one=st(pg);pg.keyboard.up('a')
   check('Pause immediately isolates all background/focuses panel',one['pause'] and all(one['inert']) and one['inside'] and one['keys']==[],one)
   focus=[]
   for i in range(14):
    pg.keyboard.press('Tab');focus.append(st(pg)['inside'])
   for i in range(14):
    pg.keyboard.press('Shift+Tab');focus.append(st(pg)['inside'])
   check('28 Tab/ShiftTab cycles stay inside modal',all(focus),focus)
   pg.locator('#pauseVol').focus();vol=pg.evaluate('sfxVolume');pg.keyboard.press('ArrowLeft');vol2=pg.evaluate('sfxVolume')
   check('ArrowLeft adjusts focused pause volume; no movement queued',vol2<vol and st(pg)['keys']==[],[vol,vol2])
   pg.locator('#pauseOverlay [data-settings]').click();check('Settings on pause stays modal',st(pg)['pause'] and st(pg)['modal'])
   pg.keyboard.press('Escape');pg.wait_for_timeout(100);check('Esc returns focus inside pause',st(pg)['inside'] and st(pg)['pause'],st(pg))
   pg.keyboard.press('p');pg.wait_for_timeout(100);check('Resume P unlocks all background and restores focus',not st(pg)['pause'] and not any(st(pg)['inert']) and st(pg)['focus']=='matchScreen',st(pg))
   for code in ['Space','ShiftLeft','Numpad3','Numpad1']:
    pg.evaluate('()=>{action(p,1,0,p.a);p.stamina=3;p.inv=0;p.stunUntil=p.rootUntil=0}')
    pg.keyboard.press(code);pg.wait_for_timeout(40);q=st(pg);check(code+' works after resume',q['act']==(2 if code=='Numpad1' else 5),q)
   pg.locator('#matchSettings').click();opened=st(pg);pg.wait_for_timeout(200);pg.keyboard.press('Escape');pg.wait_for_timeout(120);closed=st(pg);check('Open settings in live match then Escape resumes',opened['pause'] and opened['modal'] and not closed['pause'] and not any(closed['inert']) and closed['clock']>opened['clock'],[opened,closed])
   pg.evaluate('()=>{wild.pickup(p,{id:"giant-mushroom"});wild.use(p,0);p.large=time+.40;refreshActiveHud()}');q=st(pg);pg.wait_for_timeout(550);w=st(pg)
   check('Giant mushroom size refresh and expiration',q['sizeLabel'].endswith('160%') and w['sizeLabel'].endswith('100%'),[q,w])
   pg.evaluate("()=>{p.profile.skills.push('jungle_titan_fury');action(p,1,0,p.a);p.inv=0;requestSkill(p,1,p.a);refreshActiveHud()}");q=pg.evaluate("({pct:ui.active.children[1].style.getPropertyValue('--cd-pct'),ready:p.profile.skillReady[1]-time,full:ui.active.children[1].dataset.cdDuration})")
   check('Reduced Jungle cooldown starts at 100%',float(q['full'])==10 and int(q['pct'][:-1])>=98,q)
   pg.evaluate("()=>{p.profile.skills.push('haste');refreshActiveHud()}");h=pg.evaluate('ui.active.children[1].dataset.cdDuration');check('Mid-cooldown Haste leaves original gauge denominator',float(h)==10,h)
   pg.evaluate('()=>{p.held=null;p.shield=0;wild.overlay();}')
   pock=pg.locator('#pocket')
   widths=pg.evaluate('''()=>{const e=document.getElementById('pocket'),r=new Range();r.selectNodeContents(e);return [e.textContent,r.getBoundingClientRect().width,e.clientWidth,getComputedStyle(e).whiteSpace,e.hidden,e.clientHeight]}''')
   check('Inventory hint on one line and not clipped at 960px',widths[1]<=widths[2] and widths[3]=='nowrap',widths)
   pg.screenshot(path=str(d/'ffa960.png'))
   pg.set_viewport_size({'width':1280,'height':800});pg.keyboard.down('Tab');pg.screenshot(path=str(d/'ffa1280.png'));pg.keyboard.up('Tab')
   pg.keyboard.press('p');pg.locator('#pauseMenu').click();enter(pg,'practice')
   pg.keyboard.press('p');old=st(pg)
   for i in range(14):pg.keyboard.press('Tab')
   pg.locator('#practiceLvl').evaluate('el=>el.click()')
   now=st(pg);check('Practice background programmatically clicked while paused cannot level',old['lv']==now['lv'] and now['pause'],[old,now])
   pg.locator('#pauseReset').click();check('Pause restart resets overlay/inert',not st(pg)['pause'] and not any(st(pg)['inert']),st(pg))
   pg.wait_for_timeout(100);pg.locator('#practiceLvl').click();check('Practice level button live works',st(pg)['lv']==4,st(pg))
   pg.evaluate('()=>{vfxHit(p,b,7.3,{isDot:"venom"});vfxHit(p,b,9.8,{})}');check('Integer damage formatter and unchanged general formatter',pg.evaluate('damageText(7.3)==="7"&&damageText(9.8)==="10"&&statText(7.3)==="7.3"'))
   pg.close()
  except:out['error']=traceback.format_exc();save();pg.close()
  b.close()
else:
 with sync_playwright() as pl:
  browser=pl.chromium.launch(**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for leaf,once,expect in [('icon-bleed.png',True,True),('icon-bleed.png',False,True),('icon-skill1.png',False,True),('bear-atk2.png',False,False)]:
   page=browser.new_page(viewport={'width':960,'height':540});fault=[]
   def route(r):
    if 'heroes/druid/' not in r.request.url:r.continue_();return
    fault.append(r.request.url)
    if not once or len(fault)==1:r.fulfill(status=404,body='controlled unavailable asset')
    else:r.continue_()
   page.route('**/'+leaf+'*',route)
   try:
    page.goto(url);page.locator('[data-mode=ffa]').click();page.wait_for_function("!document.querySelector('#heroConfirm').disabled||document.querySelector('#heroStatus').textContent.startsWith('Không tải')",timeout=45000)
    enabled=page.locator('#heroConfirm').is_enabled();info=page.evaluate('''()=>({status:document.querySelector('#heroStatus').textContent,icons:['icon-bleed','icon-skill1'].map(k=>({key:k,ok:druidArt[k].naturalWidth>0,placeholder:druidArt[k].src.startsWith('data:')}))})''')
    check(leaf+(' transient' if once else ' sustained')+' gate',enabled==expect,{'urls':fault,'info':info})
    if enabled:
     page.locator('#heroIndicators button').nth(3).click();page.locator('#heroConfirm').click();page.wait_for_function('ready&&time>0')
     if leaf=='icon-bleed.png':
      fallback=page.evaluate("({loaded:druidArt['icon-bleed'].naturalWidth>0,data:druidArt['icon-bleed'].src.startsWith('data:')})")
      check(leaf+' fallback or recovered actual image',fallback['loaded'] and fallback['data']!=once,fallback)
     if leaf=='icon-skill1.png':
      page.wait_for_function("[...document.querySelectorAll('#activeSkills img')].every(x=>x.complete&&x.naturalWidth>0)")
      check('Skill icon visual fallback',page.evaluate("document.querySelector('#activeSkills img').src.startsWith('data:')"))
    else:check('Essential animation failure remains honest',info['status'].startswith('Không tải'))
   except:out['errors'].append(traceback.format_exc());save()
   page.close()
  browser.close()

save();print(json.dumps({"output":str(d),"passed":sum(x["ok"] for x in out["checks"]),"checks":len(out["checks"]),"errors":out["errors"]},ensure_ascii=False))
sys.exit(int(bool(out.get("error") or out["errors"] or not out["checks"] or not all(x["ok"] for x in out["checks"]))))
