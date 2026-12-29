from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os,json,threading,sys,time,pathlib,tempfile
src=pathlib.Path(os.environ.get('BONK_QA_SOURCE') or pathlib.Path(__file__).resolve().parents[3]);out=pathlib.Path(os.environ.get('BONK_QA_OUT') or tempfile.mkdtemp(prefix='bonk-held-a-'));out.mkdir(parents=True,exist_ok=True)
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=src));threading.Thread(target=s.serve_forever,daemon=True).start()
watch="""()=>{
window.hwlog={keys:[],frames:[],actions:[],walk:[],shots:0};
for(const kind of ['keyup','keydown'])window.addEventListener(kind,e=>hwlog.keys.push([e.type,e.code,e.repeat,e.isTrusted,time]),true);
const a0=action;action=function(q,id,...args){if(q===p)hwlog.actions.push({id,time,x:q.x,st:q.stamina});return a0(q,id,...args)};
const d0=drawCustomHeroAction;drawCustomHeroAction=function(ctx,h,act,d,f,m,x,y,...r){if(p&&h===p.profile.heroClass&&Math.abs(x-p.x)<15&&Math.abs(y-p.y)<20)hwlog.walk.push([act,d,f,m]);return d0(ctx,h,act,d,f,m,x,y,...r)};
const vm=vfxDash;vfxDash=function(q){if(q===p)hwlog.shots++;return vm(q)};
const run=()=>{if(p)hwlog.frames.push([time,p.x,p.y,p.act,p.stamina,p.stride,p.moving]);requestAnimationFrame(run)};requestAnimationFrame(run);
}"""
summary="""()=>{let r=hwlog.frames;let mv=r.filter(x=>x[6]);return {input:hwlog.keys.filter(x=>x[0]=='keydown').map(x=>[x[1],x[2],x[3]]),actions:hwlog.actions,dashVfx:hwlog.shots,act:[...new Set(r.map(a=>a[3]))],minSt:Math.min(...r.map(a=>a[4])),maxSt:Math.max(...r.map(a=>a[4])),speed:mv.length>1?+((mv.at(-1)[1]-mv[0][1])/(mv.at(-1)[0]-mv[0][0])).toFixed(1):null,dx:+(r.at(-1)[1]-r[0][1]).toFixed(1),dy:+(r.at(-1)[2]-r[0][2]).toFixed(1),dt:+(r.at(-1)[0]-r[0][0]).toFixed(3),frames:r.length,cols:[...new Set(hwlog.walk.filter(x=>x[3]).map(x=>x[2]))].sort(),expectedSpeed:moveSpeed(p,p.profile.heroClass.speed),current:JSON.stringify({pause,bindsA:Object.entries(binds).filter(([i,l])=>l.includes('KeyA')).map(([i])=>i),held:held('left'),act:p.act,st:p.stamina,x:p.x,y:p.y})}}"""
def resetlog(pg):
 pg.evaluate("()=>{for(const k of ['keys','frames','actions','walk'])hwlog[k]=[];hwlog.shots=0}")
def steady(pg):
 pg.wait_for_timeout(110)
def load(pg,name='Penetrator',mode='practice'):
 pg.goto('http://127.0.0.1:%s'%s.server_port);pg.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=60000)
 pg.locator('[data-mode='+mode+']').click();pg.locator(f'#heroIndicators button[aria-label="{name}"]').click();pg.locator('#heroConfirm').click();pg.wait_for_function('ready&&time>.05',timeout=60000);pg.evaluate(watch)
def prep(pg):
 pg.evaluate("()=>{for(let yy=-5;yy<=5;yy++)for(let xx=-12;xx<=12;xx++){const i=Math.floor(H/2)*W+Math.floor(W/2)+yy*W+xx;tiles[i]=0};const home=center(Math.floor(H/2)*W+Math.floor(W/2));p.x=home.x;p.y=home.y;loot.length=0;items.length=0;for(const [i,u] of units.slice(1).entries()){u.x=home.x+500;u.y=home.y+i*70};bot=false}");steady(pg);resetlog(pg)
def alonerep(pg):
 k=pg.keyboard;k.down('a')
 for i in range(12):
  pg.wait_for_timeout(35);k.down('a')
 pg.wait_for_timeout(225);k.up('a');steady(pg)
 return pg.evaluate(summary)
rep={'heroes':{},'other':{},'errors':[]}
def rec(group,key,data):
 rep[group][key]=data;print(key,data,flush=True);(out/'evidence.json').write_text(json.dumps(rep,indent=2))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-blink-features=AutomationControlled'])
 print(b.version,flush=True);rep['version']=b.version
 ct=b.new_context(viewport={'width':1100,'height':760});pg=ct.new_page();pg.on('pageerror',lambda e:rep['errors'].append(str(e)))
 for char,form in [('Penetrator',None),('Jungle Front',None),('Dark Slasher',None),('Druid',None),('Druid','bear'),('Druid','wolf'),('Druid','poison')]:
  load(pg,char)
  if form:
   assert pg.evaluate("key=>{p.profile.level=3;return chooseSkill(p,key)}",'druid_'+(form+'_form' if form!='poison' else 'poison_1'));pg.wait_for_timeout(700)
  prep(pg);r=alonerep(pg);assert r['dashVfx']==0 and r['minSt']==r['maxSt'] and r['act']==[1] and r['dx']<-60 and all(e[2] for e in r['input']) and any(e[1] for e in r['input'])
  rec('heroes',char+(('-'+form) if form else ''),r)
 load(pg);prep(pg);pg.keyboard.down('a');pg.wait_for_timeout(85);pg.keyboard.press('Space');pg.wait_for_timeout(340);pg.keyboard.up('a');steady(pg);rec('other','positive_space_left',pg.evaluate(summary))
 load(pg);prep(pg);pg.keyboard.down('a');pg.keyboard.press('p');pg.wait_for_timeout(90);pg.keyboard.down('a');pg.keyboard.up('a');pg.keyboard.press('p');pg.wait_for_timeout(160);rec('other','pause_release_resume',pg.evaluate(summary))
 load(pg);prep(pg);pg.keyboard.down('a');pg.wait_for_timeout(100);pg.locator('#matchSettings').click();pg.wait_for_timeout(100);pg.keyboard.up('a');pg.locator('#closeSettings').click();pg.wait_for_timeout(180);rec('other','settings_release_close',pg.evaluate(summary))
 load(pg);prep(pg);pg.keyboard.down('a');pg.wait_for_timeout(100);cdp=ct.new_cdp_session(pg);cdp.send("Page.setWebLifecycleState",{"state":"frozen"});cdp.send("Page.setWebLifecycleState",{"state":"active"});pg.keyboard.up('a');pg.wait_for_timeout(160);rec('other','background_resume',pg.evaluate(summary))
 for variant in ['legacy','duplicate','custom']:
  load(pg)
  pg.evaluate("""v=>{const map=defaults();if(v==='legacy'){delete map.standings;map.dash=['Backspace','ShiftLeft','KeyL','Numpad3']}if(v==='duplicate')map.dash=['KeyA','Space'];if(v==='custom'){map.dash=['Space','ShiftLeft','KeyA'];map.left=['ArrowLeft']}localStorage.setItem('bonkland.keys',JSON.stringify(map))}""",variant)
  load(pg);prep(pg);r=alonerep(pg);rec('other',variant,r)
 pg.evaluate("localStorage.removeItem('bonkland.keys')");load(pg,mode='ffa');resetlog(pg);r=alonerep(pg);rec('other','unmodified_ffa',r)
 b.close()
(out/'evidence.json').write_text(json.dumps(rep,indent=2))
