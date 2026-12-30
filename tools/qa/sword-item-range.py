from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(Path(__file__).resolve().parents[2])))
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':850})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('[data-mode=practice]').click()
    page.locator('.hero-card',has_text='Druid').click()
    page.locator('#heroConfirm').click()
    page.wait_for_function('ready&&time>0',timeout=90000)
    page.evaluate("""()=>{bot=false;left=topRow=0;tiles.fill(0);loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity;p.x=2440;p.y=2440;p.hp=maxHp(p);p.inv=0;b.x=2940;b.y=2440;b.hp=maxHp(b);b.inv=0;action(p,1,0,0);p.held='sword';wild.reset();camera()}""")
    xy=page.evaluate("""()=>{let r=c.getBoundingClientRect();return [r.x+(b.x-camX)*r.width/c.width,r.y+(b.y-camY)*r.height/c.height]}""")
    page.mouse.click(*xy,button='right')
    page.wait_for_function('b.hp<maxHp(b)',timeout=6000)
    actual=page.evaluate("({damage:maxHp(b)-b.hp,expected:Math.round(maxHp(b)*.15),range:wild.swordRange(p),held:p.held})")
    print('ACTUAL_RMB',json.dumps(actual))
    assert actual['damage']==actual['expected'] and actual['range']==480 and actual['held'] is None
    page.evaluate('cancelAnimationFrame(matchFrame)')
    report=page.evaluate("""()=>{
 const rows=[],check=(name,ok,actual)=>rows.push({name,ok:!!ok,actual});
 function reset(boost=false){
  matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity;resetVfx();
  p=unit(2440,makeProfile(boost?jackpotHero:druidHero));p.y=2440;p.inv=0;p.held='sword';b=unit(3440,makeProfile(jungleFrontHero));b.y=2440;b.inv=0;
  units=[p,b];profiles=units.map(q=>q.profile);wild.reset();
  return [p,b];
 }
 function run(hz,sec){let left=sec;while(left>1e-9){let dt=Math.min(left,1/hz);time+=dt;wild.tick(dt);left-=dt}}
 for(const hz of [30,60,90,120,144])for(const boost of [false,true]){
  const range=boost?720:480,rad=boost?41:29;
  for(const angle of [0,Math.PI/4,Math.PI/2,Math.PI]){
   for(const inside of [true,false]){
    const [q,o]=reset(boost);const distance=range+rad+(inside?-.5:.5);o.x=q.x+distance*Math.cos(angle);o.y=q.y+distance*Math.sin(angle);const hp=o.hp;
    wild.use(q,angle);run(hz,1.2);
    const expected=inside?Math.round(maxHp(o)*(boost?.225:.15)):0;
    check('edge '+hz+' '+boost+' '+angle+' '+inside,hp-o.hp===expected&&!q.held,{damage:hp-o.hp,expected});
   }
  }
  let [q,o]=reset(boost);o.x=q.x+range-20;let hp=o.hp;tiles[Math.floor(q.y/T)*W+Math.floor((q.x+240)/T)]=6;wild.use(q,0);run(hz,1.2);check('wall '+hz+' '+boost,hp===o.hp,o.hp);
  [q,o]=reset(boost);o.x=q.x+200;const far=unit(q.x+range-10,makeProfile(jungleFrontHero));far.y=q.y;far.inv=0;units.push(far);hp=o.hp;const before=far.hp;wild.use(q,0);run(hz,1.2);check('first target '+hz+' '+boost,o.hp<hp&&far.hp===before,[hp-o.hp,before-far.hp]);
  [q,o]=reset(boost);o.x=q.x+range-10;o.y+=rad+1;hp=o.hp;wild.use(q,0);run(hz,1.2);check('width unchanged '+hz+' '+boost,hp===o.hp,o.hp);
  [q,o]=reset(boost);o.x=q.x+100;o.shield=time+5;o.guardAngle=Math.PI;hp=o.hp;wild.use(q,0);run(hz,1.2);check('shield '+hz+' '+boost,hp===o.hp,hp-o.hp);
  [q,o]=reset(boost);o.x=q.x+range-10;o.y=q.y+100;wild.use(q,0);run(hz,(range-70)/680);const hazard=wild.spawnHazard({x:q.x+range-15,y:q.y},10,o);run(hz,.15);const gone=wild.spawnHazard({x:q.x+range-15,y:q.y},10,o);
  check('spawn hazard '+hz+' '+boost,hazard>0&&gone===0,[hazard,gone]);
  [q,o]=reset(boost);wild.overlay();const title=document.querySelector('#pocket').title;check('tooltip '+hz+' '+boost,title.includes(range+' đv')&&title.includes(boost?'22,5%':'15%'),title);
 }
 let [q,o]=reset();o.x=q.x+450;o.hp=10;check('bot updated range',botItem(q,{itemAt:0,track:{ready:true,a:0,x:o.x,y:o.y},style:{tempo:.5},near:1},o)&&q.held===null,q.held);
 [q,o]=reset();o.x=q.x+471;o.hp=10;check('bot beyond tactical range',!botItem(q,{itemAt:0,track:{ready:true,a:0,x:o.x,y:o.y},style:{tempo:.5},near:1},o)&&q.held==='sword',q.held);
 return {total:rows.length,failed:rows.filter(r=>!r.ok),samples:rows.filter(r=>r.name.includes('60 ')||r.name.startsWith('bot'))};
}""")
    print(json.dumps(report,ensure_ascii=False))
    browser.close()
print('PAGE_ERRORS',json.dumps(errors))
assert not errors and not report['failed'],(errors,report['failed'])
