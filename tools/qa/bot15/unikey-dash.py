from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, os, threading, tempfile, traceback

parser=ArgumentParser()
parser.add_argument('--source',type=Path,default=Path(__file__).resolve().parents[3])
parser.add_argument('--reproduce-old',action='store_true')
args=parser.parse_args()
dest=Path(os.environ.get('BONK_QA_OUT') or tempfile.mkdtemp(prefix='bonk-unikey-'))
dest.mkdir(parents=True,exist_ok=True)
base=args.source.resolve()
out={'sourceMatchSHA256':hashlib.sha256((base/'src/engine/match.js').read_bytes()).hexdigest(),
     'mode':'old reproduction' if args.reproduce_old else 'regression','checks':[],'errors':[]}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(base)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
NEW=['ShiftLeft','Space','KeyL','Numpad3']
OLD=['ShiftLeft','Space','Backspace','KeyL','Numpad3']
LEGACY=['Backspace','ShiftLeft','KeyL','Numpad3']

def save():
    (dest/'result.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))

def check(name,ok,evidence=None):
    out['checks'].append({'name':name,'ok':bool(ok),'evidence':evidence})
    save()
    print(name, bool(ok),flush=True)

def init(pg,preset=None):
    if preset is None:
        pg.evaluate("localStorage.removeItem('bonkland.keys')")
    else:
        pg.evaluate("x=>localStorage.setItem('bonkland.keys', JSON.stringify(x))",preset)
    pg.reload()
    pg.wait_for_function("typeof binds!=='undefined' && !document.querySelector('#heroConfirm').disabled", timeout=60000)

def saved(pg):
    return pg.evaluate("()=>({binds,storage:JSON.parse(localStorage.getItem('bonkland.keys')),hints:[...document.querySelectorAll('[data-hint=dash]')].map(x=>x.textContent)})")

def clean_map(pg):
    pg.evaluate("""()=>{
      let home=center(Math.floor(H/2)*W+Math.floor(W/2));
      for(let yy=-7;yy<=7;yy++)for(let xx=-12;xx<=12;xx++)tiles[Math.floor(H/2)*W+Math.floor(W/2)+yy*W+xx]=0;
      for(const [i,u] of units.slice(1).entries()){u.x=home.x+500;u.y=home.y+i*70}
      loot.length=0;items.length=0;bot=false;keys={};
      action(p,1,0,0);Object.assign(p,home,{stamina:p.profile.heroClass.stamina,regen:time+100,inv:0,rootUntil:0,stunUntil:0});
      window.keyProbe.actions=[];window.keyProbe.keys=[];window.keyProbe.vfx=0;
    }""")
    pg.wait_for_timeout(50)
    return snap(pg)

def enter(pg):
    pg.locator('[data-mode=practice]').click()
    pg.locator('#heroIndicators button[aria-label="Penetrator"]').click()
    pg.locator('#heroConfirm').click()
    pg.wait_for_function('ready&&p&&time>0',timeout=60000)
    pg.evaluate("""()=>{
      window.keyProbe={actions:[],keys:[],vfx:0};
      for(const kind of ['keydown','keyup'])window.addEventListener(kind,e=>keyProbe.keys.push([e.type,e.code,e.repeat,e.isTrusted]),true);
      const oldAction=action;action=function(q,id,...args){if(q===p)keyProbe.actions.push([id,time,q.stamina]);return oldAction(q,id,...args)};
      const oldDash=vfxDash;vfxDash=function(q){if(q===p)keyProbe.vfx++;return oldDash(q)};
    }""")
    clean_map(pg)

def snap(pg):
    return pg.evaluate("""()=>({x:p.x,y:p.y,stamina:p.stamina,act:p.act,pause,held:vector(),url:location.href,
      ...JSON.parse(JSON.stringify(keyProbe))})""")

def wait_inputs(pg):
    pg.wait_for_timeout(120)
    pg.wait_for_function('timedInputs.length===0',timeout=5000)

def simulated_telex(pg,letter):
    before=clean_map(pg)
    pg.keyboard.down(letter)
    pg.wait_for_timeout(90)
    pg.keyboard.press('Backspace')
    pg.keyboard.down(letter)
    pg.keyboard.down('Backspace')
    pg.keyboard.down('Backspace')
    pg.keyboard.up('Backspace')
    pg.keyboard.down(letter)
    pg.wait_for_timeout(180)
    pg.keyboard.up(letter)
    wait_inputs(pg)
    return before,snap(pg)

def unchanged(before,after,letter):
    dx=after['x']-before['x'];dy=after['y']-before['y']
    direction=(dx<-10 and abs(dy)<1 if letter=='a' else dx>10 and abs(dy)<1 if letter=='d' else dy<-10 and abs(dx)<1)
    return (direction and after['vfx']==0 and after['act']==1 and not after['actions'] and
            before['stamina']==after['stamina'] and after['held']==[0,0] and before['url']==after['url'] and
            all(event[3] for event in after['keys']) and
            ['keydown','Backspace',True,True] in after['keys'] and
            any(event[:3]==['keydown','Key'+letter.upper(),True] for event in after['keys']))

def trusted(pg,key,expected):
    before=clean_map(pg)
    pg.keyboard.press(key)
    wait_inputs(pg)
    after=snap(pg)
    wanted=expected if expected else 0
    ok=(int(after['vfx'])==wanted and sum(a[0]==5 for a in after['actions'])==wanted and
        before['stamina']-after['stamina']==wanted and all(e[3] for e in after['keys']))
    return ok,{'before':before,'after':after}

try:
    with sync_playwright() as pw:
        br=pw.chromium.launch(**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        pg=br.new_page(viewport={'width':1280,'height':800})
        out['chromium']=br.version
        pg.on('pageerror',lambda error:out['errors'].append(str(error)))
        pg.goto(url+'?history=1',timeout=60000)
        pg.goto(url,timeout=60000)
        pg.wait_for_function("typeof binds!=='undefined' && !document.querySelector('#heroConfirm').disabled",timeout=60000)
        original=pg.evaluate('defaults()')
        enter(pg)
        if args.reproduce_old:
            for letter in 'wad':
                before,after=simulated_telex(pg,letter)
                check('old synthesized '+letter+' + Backspace consumes dodge', after['vfx']==1 and before['stamina']-after['stamina']==1 and sum(a[0]==5 for a in after['actions'])==1, {'before':before,'after':after})
        else:
            fresh=saved(pg)
            check('new default & all dash hints',fresh['binds']['dash']==NEW and all(x=='Shift trái / Space' for x in fresh['hints']),fresh)
            for letter in 'wad':
                before,after=simulated_telex(pg,letter)
                check('fresh synthesized '+letter+' + Backspace only walks',unchanged(before,after,letter),{'before':before,'after':after})
            for key in ['Space','ShiftLeft','l','Numpad3','Backspace']:
                ok,detail=trusted(pg,key,key!='Backspace')
                check('fresh '+key+' expected dash='+str(key!='Backspace'),ok,detail)
            clean_map(pg)
            pg.keyboard.down('a')
            pg.keyboard.press('p')
            pg.keyboard.press('Backspace')
            pg.keyboard.up('a')
            pg.keyboard.press('p')
            wait_inputs(pg)
            after=snap(pg)
            check('pause clears old movement; Backspace cannot dodge',not after['pause'] and after['held']==[0,0] and after['vfx']==0 and after['stamina']==2,after)
            pg.keyboard.down('a')
            pg.locator('#matchSettings').click()
            pg.keyboard.press('Backspace')
            pg.keyboard.up('a')
            pg.locator('#closeSettings').click()
            wait_inputs(pg)
            after=snap(pg)
            check('settings modal/close Backspace cannot dodge',not after['pause'] and after['held']==[0,0] and after['vfx']==0 and after['stamina']==2,after)

            def map_with(dash,**changed):
                return {**json.loads(json.dumps(original)),**changed,'dash':dash}
            miss=map_with(LEGACY)
            miss.pop('standings')
            migrated_miss={**miss,'dash':NEW,'standings':['Tab']}
            presets=[
                ('stock five',map_with(OLD),map_with(NEW),True),
                ('stock four',map_with(LEGACY),map_with(NEW),True),
                ('stock four Space already attack',map_with(LEGACY,attack=['Space','KeyJ']),map_with(['ShiftLeft','KeyL','Numpad3'],attack=['Space','KeyJ']),True),
                ('legacy no standings',miss,migrated_miss,True),
                ('five stock other keys custom',map_with(OLD,left=['ArrowLeft','KeyZ']),map_with(NEW,left=['ArrowLeft','KeyZ']),True),
                ('explicit Backspace-only dodge',map_with(['Backspace']),map_with(['Backspace']),False),
                ('explicit Backspace secondary',map_with(['Space','Backspace','KeyL']),map_with(['Space','Backspace','KeyL']),False),
                ('custom current order + Backspace',map_with(NEW+['Backspace']),map_with(NEW+['Backspace']),False),
                ('custom Backspace attack',map_with(NEW,attack=['Backspace','KeyJ']),map_with(NEW,attack=['Backspace','KeyJ']),False),
                ('already migrated',map_with(NEW,left=['ArrowLeft','KeyZ']),map_with(NEW,left=['ArrowLeft','KeyZ']),False),
            ]
            for name,preset,target,should_migrate in presets:
                init(pg,preset)
                state=saved(pg)
                check(name+' runtime/storage exact',state['binds']==target and state['storage']==target if should_migrate else state['binds']==target and state['storage']==preset,state)
                init(pg,state['storage'])
                reload=saved(pg)
                check(name+' reload idempotent',reload['binds']==target and reload['storage']==state['storage'],reload)
                if name in ['stock five','stock four Space already attack','explicit Backspace secondary','custom Backspace attack']:
                    enter(pg)
                    ok,detail=trusted(pg,'Backspace','Backspace' in target['dash'])
                    check(name+' Backspace action',ok and (any(a[0]==2 for a in detail['after']['actions']) if name=='custom Backspace attack' else True),detail)
            invalid=map_with(['KeyA','Space'])
            init(pg,invalid)
            state=saved(pg)
            check('duplicate A mapping rejected (fallback)',state['binds']==original,state)
            init(pg,None)
            pg.locator('#lobby [data-settings]').click()
            pg.get_by_role('button',name='Lướt · +',exact=True).click()
            pg.keyboard.press('a')
            state=saved(pg)
            check('UI prevents duplicate A then capture remains',state['binds']['dash']==NEW and 'Đã dùng cho Trái' in pg.locator('#bindStatus').inner_text(),state)
            pg.keyboard.press('Backspace')
            state=saved(pg)
            check('explicit custom Backspace from settings allowed',state['binds']['dash']==NEW+['Backspace'] and state['storage']['dash']==NEW+['Backspace'],state)
            pg.locator('#closeSettings').click()
            pg.reload();pg.wait_for_function("typeof binds!=='undefined' && !document.querySelector('#heroConfirm').disabled",timeout=60000)
            check('explicit setting persisted (not stock pattern)',saved(pg)['binds']['dash']==NEW+['Backspace'],saved(pg))
            pg.locator('#lobby [data-settings]').click()
            pg.locator('#resetKeys').click()
            state=saved(pg)
            check('reset UI restores IME-safe default, exposes all four keys',state['binds']==original and state['storage']==original and pg.get_by_role('button',name='Lướt · +',exact=True).count()==1 and pg.get_by_role('button',name='Lướt · Backspace',exact=True).count()==0,state)
        br.close()
except Exception:
    out['errors'].append(traceback.format_exc())
finally:
    save()
    print(json.dumps({'ok':sum(c['ok'] for c in out['checks']),'total':len(out['checks']),'errors':out['errors'],'file':str(dest/'result.json')},ensure_ascii=False),flush=True)
    server.shutdown()
raise SystemExit(int(bool(out['errors']) or not all(c['ok'] for c in out['checks'])))
