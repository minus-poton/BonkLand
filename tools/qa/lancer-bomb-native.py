import sys,json,os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE.parents[1]
class H(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox'])
 pg=br.new_page(viewport={'width':1280,'height':800});errors=[];pg.on('pageerror',lambda exc: errors.append(str(exc)))
 pg.goto(f'http://127.0.0.1:{s.server_port}/index.html')
 pg.locator('[data-mode="practice"]').click()
 hero=pg.evaluate('lancerHero.name')
 pg.locator(f'#heroIndicators button[aria-label="{hero}"]').click()
 pg.locator('#heroConfirm').click(timeout=180000);pg.wait_for_function('ready&&time>0',timeout=90000);pg.evaluate('cancelAnimationFrame(matchFrame)')
 pg.add_script_tag(path=str(HERE/'lancer-bomb.js'))
 matrix=pg.evaluate('lancerBombProbe()')
 print(json.dumps(matrix,ensure_ascii=False),flush=True)
 rows=[]
 for action,dx in [('basic',75),('basic-own',20),('basic-own',0),('Q',70),('E',80),('Qwall',103),('Ewall',40),('basic-wall',93)]:
  xy=pg.evaluate('''([action,dx])=>{
   cancelAnimationFrame(matchFrame);if(catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
   bot=false;pause=false;time=12;matchWall=0;wallStamp=performance.now();left=topRow=0;tiles.fill(0);queue=0;keys={};timedInputs=[];loot.length=0;arrows.length=0;poisonSeeds.length=0;items=[];itemRefill=refill=Infinity
   const wall=action.includes('wall')
   for(const q of units)Object.assign(q,unit(0,makeProfile(q===p?lancerHero:jungleFrontHero)),{x:q===p?(wall?2461:2440):3520,y:q===p?2440:3400,inv:0,dead:Infinity})
   p.a=0;b=units[1];profiles=units.map(q=>q.profile);wild.reset();for(const o of wild.targets())Object.assign(o,{x:6200,y:4200,until:Infinity,ready:Infinity})
   if(wall)tiles[cell(p)+1]=6
   camera()
   let m={x:p.x+dx,y:p.y,kind:3}
   if(!action.includes('own'))Object.assign(m,{air:true,age:0,flight:.85,speed:45,angle:Math.PI,owner:b})
   items.push(m);window.testBomb=m;window.testOrigin=p.x
   if(action.includes('own'))updateItems(0)
   const r=c.getBoundingClientRect();return [r.left+(p.x-camX+200)*r.width/1200,r.top+(p.y-camY)*r.height/800]
  }''',[action,dx])
  pg.mouse.move(*xy)
  if action.startswith('basic'): pg.mouse.click(*xy)
  else:pg.keyboard.press(action[0])
  out=pg.evaluate('''(action)=>{
   const m=window.testBomb, until=action[0]==='E'?1.3:action[0]==='Q'?.33:.55
   let launched=null, launch=0, seenAttack=false
   for(let i=0;i<Math.round(until*120);i++){
    stepMatch(1/120)
    seenAttack=seenAttack||p.act>=2
    if(m.speed===330&&!launched){launched=i/120;launch=m.x}
   }
   return {issued:seenAttack,owner:m.owner===p?'player':'enemy',speed:m.speed,air:m.air,launched,launch,hit:p.hit,px:p.x-window.testOrigin,bombX:m.x-window.testOrigin}
  }''',action); rows.append([action,dx,out])
 print(json.dumps({'native':rows,'pageerrors':errors,'hero':hero},ensure_ascii=False),flush=True)
 assert matrix['passed']==matrix['total'] and not errors
 assert all(r['issued'] and (r['launched'] is None)==('wall' in name) for name,_,r in rows)
