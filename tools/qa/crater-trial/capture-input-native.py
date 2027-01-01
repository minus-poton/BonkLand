import functools, json, os, sys, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

probe = r"""()=>{
 cancelAnimationFrame(matchFrame)
 let checks=0, rows={}
 const check=(ok,label)=>{if(!ok)throw Error(label);checks++}
 check(ready&&crater.on&&!pause,'actual Crater')
 const r=wild.targets().find(o=>o.id==='rex'),other=units[1]
 check(!!r&&!!other,'real Rex and opponent')
 Object.assign(other,unit(2480,makeProfile(heroClasses.frontliner)))
 profiles[1]=other.profile
 tiles.fill(0);left=topRow=0
 const reset=q=>{
  time=10;simulationRandom=randomStream(10991);keys={};queue=0;clearMouseAttack();clearTouch()
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:600+i*110,y:800,hp:maxHp(units[i]),rexHold:null,inv:0,shield:0,disguise:false,act:1,stunUntil:0,held:null,venom:null,bleed:null,pokerLeap:null,pokerHeartVolley:null})
  Object.assign(q,{x:2480,y:2040,hp:maxHp(q),inv:0,rootUntil:0,paralyzeUntil:0})
  action(q,1,0,0)
  Object.assign(r,{x:q.x-70,y:q.y,t:time-1,a:0,target:q,state:'bite',hp:12,tail:-10,victim:null,remove:false})
  crater.tick(.01,[r],()=>null,()=>{})
  check(crater.held(q)&&r.state==='chew'&&r.clicks===0&&r.victim===q,'actual bite')
 }
 reset(p)
 const input=(button,target=c)=>target.dispatchEvent(new PointerEvent('pointerdown',{button,bubbles:true,cancelable:true}))
 input(1);input(0,document.body)
 check(r.clicks===0,'wrong target/button')
 pause=true;input(0);pause=false
 choosing=true;input(0);choosing=false
 check(r.clicks===0,'pause and choosing blocked')
 const hp=p.hp
 time+=.3;crater.tick(.01,[r],()=>null,()=>{})
 check(r.clicks===0&&p.hp<hp,'human only damage, no auto escape')
 rows.humanDamage=hp-p.hp
 for(let i=0;i<17;i++)input(0)
 check(r.state==='chew'&&r.clicks===17,'17 presses remain trapped')
 input(0);check(r.state==='release'&&r.clicks===18,'18 transition')
 input(0);check(r.clicks===18,'extra input ignored')
 time+=1.46;crater.tick(.01,[r],()=>null,()=>{})
 check(!crater.held(p)&&p.inv===2,'release and invulnerability')
 rows.humanFree={x:p.x,y:p.y,hp:p.hp,inv:p.inv}
 reset(other)
 rows.bot=[]
 const start=other.hp
 for(let n=0;n<180&&r.state==='chew';n++){
  const count=r.clicks
  time+=.05;crater.tick(.05,[r],()=>null,()=>{})
  if(r.clicks!==count)rows.bot.push({at:time,clicks:r.clicks,next:r.botClick,hp:other.hp})
 }
 check(r.state==='release'&&r.clicks===18,'bot reached 18 automatically')
 check(rows.bot.length===18&&rows.bot.every((x,i)=>x.clicks===i+1),'bot cadence one at a time')
 rows.botDamage=start-other.hp
 time+=1.46;crater.tick(.01,[r],()=>null,()=>{})
 check(!crater.held(other)&&other.inv===2,'bot release')
 rows.botFree={x:other.x,y:other.y,hp:other.hp,inv:other.inv}
 rows.checks=checks
 return rows
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage'])
    outputs=[]
    for root in sys.argv[1:3]:
        srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path(root).resolve())))
        srv.request_queue_size=128
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        page=browser.new_page(viewport={'width':1280,'height':800})
        errors=[];bad=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
        try:
            page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded')
            page.locator('[data-mode="ffa"]').click()
            page.locator('.hero-card').first.click()
            page.locator('label:has(input[value="crater"])').click()
            page.locator('#heroConfirm').click()
            page.wait_for_function("ready&&time>.2&&crater.on",timeout=120000)
            record=page.evaluate(probe)
            assert not errors and not bad,(errors,bad)
            outputs.append(record)
            print(json.dumps({'root':root,**record,'pageerrors':errors,'httpErrors':bad}),flush=True)
        finally:
            page.close();srv.shutdown();srv.server_close()
    assert outputs and (len(outputs)==1 or outputs[0]==outputs[1]), 'Native input / RNG / HP / release changed'
    browser.close()
