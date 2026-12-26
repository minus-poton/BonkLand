from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, os, tempfile, threading

parser=ArgumentParser()
parser.add_argument('--source',type=Path,default=Path(__file__).resolve().parents[3])
a=parser.parse_args()
src=a.source.resolve()
dest=Path(os.environ.get('BONK_QA_OUT') or tempfile.mkdtemp(prefix='bonk-input-boundary-'))
dest.mkdir(exist_ok=True,parents=True)
out={'scripts':{f:hashlib.sha256((src/f).read_bytes()).hexdigest() for f in ('src/engine/match.js','src/ui/lobby.js')},'checks':[],'errors':[]}

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(src)))
threading.Thread(target=server.serve_forever,daemon=True).start()

def save():
 (dest/'result.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))

def check(name,passed,detail):
 out['checks'].append({'name':name,'ok':bool(passed),'detail':detail});save()
 print(name,bool(passed),flush=True)

with sync_playwright() as w:
 browser=w.chromium.launch(**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 out['chromium']=browser.version
 page=browser.new_page(viewport={'width':1200,'height':800})
 k=page.keyboard;l=page.locator
 page.on('pageerror',lambda e:out['errors'].append(str(e)))
 page.on('console',lambda c:out['errors'].append(c.text) if c.type=='error' else None)
 page.goto(f'http://127.0.0.1:{server.server_port}/',timeout=60000)
 page.wait_for_function('!document.getElementById("heroConfirm").disabled',timeout=60000)
 page.evaluate("""()=>{
  window.ktrace=[];
  for(const type of ['keyup','keydown'])window.addEventListener(type,e=>ktrace.push([type,e.code,e.repeat,e.isTrusted]),true);
 }""")
 def s():
  return page.evaluate("""()=>({ready,pause,focus:document.activeElement.id||document.activeElement.tagName,
   mode:matchMode,modal:settings.open,heroes:!document.querySelector('#heroScreen').hidden,
   t:time,wall:matchWall,mute:sfxMuted,overlay:!ui.pauseOverlay.hidden,st:p?.stamina,max:p?.profile.heroClass.stamina,
   act:p?.act,held:vector(),cap:capture?.id,fx:effectsMode,units:units.length,queue})""")
 def start(mode):
  l('[data-mode='+mode+']').click();l('#heroConfirm').click()
  page.wait_for_function('ready&&time>0')
 def menu():
  z=s()
  if z['ready']:
   if not z['pause']:k.press('p')
   l('#pauseMenu').click()
  elif z['heroes']:l('#heroBack').click()
 def unpause():
  if s()['pause']:k.press('p')
 def hold_repeat(key):
  k.down(key);k.down(key);k.up(key)
 z=s();k.down('m');v=s();hold_repeat('m');z2=s()
 check('M advertised in lobby toggles once while held',v['mute']!=z['mute'] and v['mute']==z2['mute'],[z,v,z2])
 k.press('m');check('Fresh M toggles back',s()['mute']==z['mute'],s())
 k.press('Alt+m');check('Modified M does not toggle lobby audio',s()['mute']==z['mute'],s())
 l('#lobby [data-settings]').click();old=s();k.press('m')
 check('M does not leak from settings',s()['modal'] and s()['mute']==old['mute'],s())
 l('#bindings [aria-label="Lướt · +"]').click();k.press('m');o=s()
 check('Reserved M while capturing changes neither mute nor capture',o['mute']==old['mute'] and o['cap']=='dash' and 'dành riêng' in l('#bindStatus').inner_text(),o)
 k.press('Enter');k.press('Escape');page.wait_for_function('!settings.open')
 l('[data-mode=practice]').focus();k.down('Enter');v=s()
 check('Fresh Enter on mode button opens character selection',not v['ready'] and v['heroes'],v)
 hold_repeat('Enter');v=s()
 check('Holding Enter across mode selection never skips character choice',not v['ready'] and v['heroes'],v)
 menu()
 for mode in ['practice','ffa']:
  l('[data-mode='+mode+']').click();v=s();k.press('Enter');page.wait_for_function('ready&&time>0');z=s()
  check(mode+' fresh Enter on heading launches only, despite custom Enter-dash',v['focus']=='heroTitle' and z['st']==z['max'] and z['act']==1,z)
  page.wait_for_timeout(350);k.press('Enter');z=s()
  check(mode+' subsequent custom Enter still dashes',z['st']<z['max'] and z['act']==5,z)
  menu()
  l('[data-mode='+mode+']').click();l('#heroConfirm').focus();k.press('Enter');page.wait_for_function('ready&&time>0')
  check(mode+' normal Enter on focused confirm button starts only',s()['st']==s()['max'],s())
  k.down('Space');k.press('p');page.wait_for_timeout(70);pre=s()
  hold_repeat('Space');page.wait_for_timeout(95);post=s()
  check(mode+' held Space across pause does not resume clock',pre['pause'] and post['pause'] and pre['t']==post['t'] and pre['wall']==post['wall'],[pre,post])
  if not s()['pause']:k.press('p')
  l('#pauseResume').focus();k.press('Space');post=s()
  check(mode+' fresh Space on Resume still resumes',not post['pause'] and post['focus']=='matchScreen',post)
  k.press('p');l('#pauseResume').focus();k.press('Enter');post=s()
  check(mode+' fresh Enter on Resume still resumes',not post['pause'],post)
  k.down('Space');l('#matchSettings').click();page.wait_for_timeout(50);pre=s();hold_repeat('Space');page.wait_for_timeout(75);post=s()
  check(mode+' held dash across Settings does not dismiss it',pre['modal'] and post['modal'] and post['pause'] and post['t']==pre['t'],[pre,post])
  if not s()['modal']:l('#matchSettings').click()
  l('#closeSettings').focus();k.press('Space');page.wait_for_timeout(50);z=s()
  check(mode+' fresh Space on Done closes Settings and restores game',not z['modal'] and not z['pause'] and z['ready'],z)
  k.press('p');l('#pauseResume').focus();k.press('Space');menu()
 l('[data-mode=practice]').click();l('#heroConfirm').focus();k.press('Space');page.wait_for_function('ready&&time>0')
 check('Fresh Space on focused hero confirm starts once, no dash',s()['st']==s()['max'],s())
 k.press('p');l('#pauseMenu').click();start('practice')
 page.set_viewport_size({'width':960,'height':540});l('#practiceLvl').click()
 check('Upgrade revealed after resize at 960×540',l('#choose').is_visible(),s())
 k.press('1');page.wait_for_function('p.profile.skills.length===1')
 check('Keyboard selection after resize gives exactly one passive',page.evaluate('p.profile.skills.length===1'),s())
 k.down('a');k.press('p');k.up('a');k.press('p');page.wait_for_timeout(125)
 check('Release while paused does not leave held movement',s()['held']==[0,0],s())
 k.press('r');page.wait_for_timeout(100);z=s()
 check('Practice restart clears level and held input',z['queue']==0 and z['held']==[0,0] and page.evaluate('p.profile.level===1'),z)
 events=page.evaluate('ktrace')
 check('All keyboard input trusted incl repeated Space and Enter',all(e[3] for e in events) and all(any(e[:3]==['keydown',key,True] for e in events) for key in ['Space','Enter']),{'count':len(events)})
 check('No unexpected browser or JS errors',not out['errors'],out['errors'])
 browser.close()
server.shutdown()
save()
print(f"{sum(r['ok'] for r in out['checks'])}/{len(out['checks'])} passed. {dest}")
raise SystemExit(0 if all(r['ok'] for r in out['checks']) else 1)
