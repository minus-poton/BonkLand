from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os,threading
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
ThreadingHTTPServer.request_queue_size=128
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 from playwright.sync_api import sync_playwright
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
  page=b.new_page(viewport={'width':1280,'height':800})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))

  page.goto('http://127.0.0.1:%s/'%server.server_port)
  page.click('[data-mode="ffa"]')
  page.locator(".hero-card").first.click()
  page.evaluate("document.querySelector('input[value=crater]').checked=true")
  page.set_default_timeout(75000)
  page.click('#heroConfirm')
  page.wait_for_function('ready&&time>.2')
  ev=page.evaluate
  print(ev("""()=>{
cancelAnimationFrame(matchFrame)
if(!crater.on||pause)throw Error('startup')
const check=(v,k)=>{if(!v)throw Error(k)}
const a=wild.targets(),r=a.find(o=>o.id==='rex')
check(a.filter(o=>o.id==='rex').length===6&&a.filter(o=>o.id==='turtle').length===5,'counts')
tiles.fill(0);time=10;p.x=2480;p.y=2040;p.inv=0;p.hp=maxHp(p)
Object.assign(r,{x:p.x-70,y:p.y,t:time-1,a:0,target:p,state:'bite'})
const tick=()=>crater.tick(.01,[r],()=>null,()=>{})
tick()
check(crater.held(p),'grab')
const tap=target=>target.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,cancelable:true}))
tap(document.body)
check(r.clicks===0,'menu')
time+=3;tick()
const lost=1-p.hp/maxHp(p)
check(Math.abs(lost-.42)<1e-6,'chew damage')
for(let i=0;i<17;i++)tap(c)
check(r.state==='chew'&&r.clicks===17,'17 taps')
tap(c);check(r.state==='release','18 taps')
time+=1.46;tick()
check(!crater.held(p)&&p.inv===2&&p.stunUntil>time,'shield')
const hp=p.hp
itemDamage(p,12,null,'Dung nham');check(p.hp===hp,'damage immunity')
const inv=p.inv
for(let i=0;i<120;i++){time+=1/60;step(p,units[1],1/60)}
if(p.inv<1e-8)step(p,units[1],.001)
itemDamage(p,12,null,'Dung nham');check(p.hp<hp,'expiry')
r.hp=1;r.victim=p;p.rexHold=r;r.state='chew'
crater.hit(r,p,()=>null)
check(!crater.held(p)&&p.inv===2,'boss death')
const bot=units[1]
for(const [i,q] of units.entries())Object.assign(q,{x:600+i*480,y:1200,inv:0,hp:maxHp(q),disguise:false})
const sky=t=>{time=t;crater.tick(.01,[],()=>null,()=>{})}
for(const t of [30,60]){
 sky(t-.01)
 const hp=bot.hp
 sky(t)
 sky(t+1.5)
 check(crater.danger(bot),'meteor lock')
 sky(t+2.5)
 check(bot.hp===hp-26,'meteor damage')
 sky(t+3)
 check(!crater.danger(bot),'meteor cleanup')
}
crater.select('practice')
check(!crater.on,'practice')
return {lost,inv,storms:[30,60]}
}"""))
  assert not errors,errors
