from pathlib import Path
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import json, sys, os
source=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
class S(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
tests=[]
def check(id,ok,actual):
 tests.append(dict(id=id,ok=bool(ok),actual=actual))
with ThreadingHTTPServer(('127.0.0.1',0),partial(S,directory=source)) as s,sync_playwright() as w:
 Thread(target=s.serve_forever,daemon=True).start();b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 pg=b.new_page(viewport={'width':1280,'height':800});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(f'http://127.0.0.1:{s.server_port}/');pg.locator('[data-mode=practice]').click();pg.locator('#heroIndicators button[aria-label="Druid"]').count() and pg.locator('#heroIndicators button[aria-label="Druid"]').click();pg.locator('#heroConfirm').click(timeout=60000);pg.wait_for_function('ready&&time>0')
 pg.evaluate("""()=>{
  p.profile=makeProfile(druidHero);profiles[0]=p.profile;p.profile.level=3;p.hp=maxHp(p);p.profile.skills=[];ui.choose.hidden=true;choosing=false;showChoices();initActiveHud()
 }""")
 pg.locator('#choices button').filter(has_text='Hóa Gấu').click();pg.wait_for_function("p.profile.activeForm==='bear'")
 check('click branch',pg.evaluate("p.profile.skills[0]==='druid_bear_form'"),pg.evaluate('p.profile.skills'))
 pg.evaluate("""()=>{p.profile.level=6;p.profile.offer={slot:1,options:[passiveMap.druid_bear_wall,passiveMap.druid_bear_stun,passiveMap.guard]};showChoices()}""")
 pg.locator('#choices button').filter(has_text='Bám Vách').click();pg.wait_for_function("has(p,'druid_bear_wall')")
 check('click card',pg.evaluate("has(p,'druid_bear_wall')"),pg.evaluate('p.profile.skills'))
 point=pg.evaluate("""()=>{
   tiles.fill(0);left=topRow=0;p.x=2400;p.y=2440;for(const u of units)if(u!==p){u.x=4800+80*units.indexOf(u);u.y=3600;}
   p.inv=0;p.morphUntil=0;action(p,1,0,0);p.profile.skillReady=[0,0];p.rootUntil=p.stunUntil=0;bot=false;loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity;
   const wx=2560,wy=p.y;tiles[Math.floor(wy/T)*W+Math.floor(wx/T)]=6;mapTerrain();camera();
   const cr=c.getBoundingClientRect();return {x:cr.left+(wx-camX)*cr.width/1200,y:cr.top+(wy-camY)*cr.height/800,t:time};
 }""")
 pg.mouse.move(point['x'],point['y']);pg.keyboard.press('KeyQ')
 pg.wait_for_function("p.profile.skillReady[0]>time")
 pg.wait_for_function("p.wallPull!==null",timeout=5000)
 if os.environ.get('BONK_MELEE_SCREENSHOT'):pg.screenshot(path=os.environ['BONK_MELEE_SCREENSHOT'])
 pg.wait_for_function("p.wallPull===null&&p.act===1",timeout=3000)
 out=pg.evaluate("({x:p.x,y:p.y,cd:p.profile.skillReady[0]-time,inv:p.inv,skills:p.profile.skills,safe:safe(p)})")
 check('Q real pulled 80',abs(out['x']-2480)<.02 and out['safe'] and out['cd']>8,out)
 check('no wall inv',out['inv']==0,out)
 pg.evaluate("""()=>{
  p.profile=makeProfile(druidHero);p.profile.level=3;p.hp=maxHp(p);profiles[0]=p.profile;action(p,1,0,0);chooseSkill(p,'druid_wolf_form');p.profile.level=6;p.profile.offer={slot:1,options:[passiveMap.druid_wolf_scent,passiveMap.combo,passiveMap.druid_bleed_1]};showChoices();initActiveHud()
 }""")
 pg.locator('#choices button').filter(has_text='Mùi Máu').click()
 pg.wait_for_function("has(p,'druid_wolf_scent')")
 pg.evaluate("""()=>{
  tiles.fill(0);p.x=2400;p.y=2440;p.rootUntil=p.stunUntil=p.morphUntil=0;p.inv=0;action(p,1,0,0);const o=units[1];o.x=2640;o.y=2440;o.hp=maxHp(o);o.bleed=[{profile:p.profile,left:3,next:time+1,status:{flatPerSec:3}}];o.inv=0;camera()
 }""")
 a=pg.evaluate('({x:p.x,t:time})')
 pg.keyboard.down('KeyD');pg.wait_for_timeout(250);pg.keyboard.up('KeyD')
 z=pg.evaluate('({x:p.x,t:time,safe:safe(p)})')
 rate=(z['x']-a['x'])/(z['t']-a['t'])
 check('D input scent toward',rate>168 and rate<195 and z['safe'],{'a':a,'z':z,'rate':rate})
 b.close();s.shutdown();print(json.dumps(dict(tests=tests,errors=errors),ensure_ascii=False));raise SystemExit(not all(r['ok'] for r in tests) or bool(errors))
