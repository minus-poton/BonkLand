import functools,json,threading,sys,os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
probe=r"""()=>{
 cancelAnimationFrame(matchFrame);if(!ready||!crater.on||pause)throw Error('entry');
 const a=wild.targets(),o=a.find(o=>o.id==='rex'&&o.hp),egg=a.find(o=>o.id==='egg'&&o.hp);
 if(!o||!egg)throw Error('missing actors');
 time=10;tiles.fill(0);left=topRow=0;items=[];loot.length=0;itemRefill=refill=Infinity;
 for(const u of units){u.hp=0;u.dead=Infinity;u.rexHold=null;u.inv=0}
 Object.assign(p,{x:2490,y:2400,hp:maxHp(p),dead:Infinity,act:1,inv:0,stamina:maxStamina(p),stunUntil:0,rootUntil:0,paralyzeUntil:0,a:0});keys={};
 Object.assign(o,{x:2400,y:2400,a:0,hp:12,r:66,state:'idle',t:10,turn:99,tail:-10,swung:true,victim:null,angry:0,ready:99,remove:false});
 Object.assign(egg,{x:2500,y:2400,hp:1,state:'idle',t:10,remove:false});
 a.splice(0,a.length,o,egg);wild.damage(egg,p);a.splice(1);
 const snap=()=>({time,state:o.state,t:o.t,left:o.bitesLeft??null,resolved:!!o.biteResolved,held:crater.held(p),inv:p.inv,stamina:p.stamina,dist:dist(o,p)});
 const tick=()=>{a.splice(0,a.length,o);stepMatch(1/60)};
 const until=(f)=>{for(let i=0;i<900;i++){let v=snap();if(f(v))return v;tick()}throw Error('timeout '+JSON.stringify(snap()))};
 let tries=[],misses=[],last=-1;
 for(let i=0;i<3;i++){
  let v=until(v=>v.state==='bite'&&v.t!==last||v.state==='cool'||v.held);if(v.state!=='bite'||v.held)break;
  last=v.t;tries.push(v);
  v=until(v=>v.state==='bite'&&v.time-v.t>=.34);
  requestPlayerDash(aim(o,p));if(!(p.inv>0&&p.act===5))throw Error('real dash not applied '+JSON.stringify(snap()));
  v=until(v=>v.held||v.resolved||v.state!=='bite'||v.time-last>.55);
  if(v.held)throw Error('correct dash swallowed');misses.push(v)
 }
 const final=until(v=>v.state==='cool'||v.state==='idle'||v.held);
 return {tries,misses,final}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=["--no-sandbox","--disable-dev-shm-usage"])
 for label,root in [('baseline',sys.argv[1]),('fixed',sys.argv[2])]:
  srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(Path(root).resolve())));srv.request_queue_size=128;threading.Thread(target=srv.serve_forever,daemon=True).start()
  try:
   page=b.new_page(viewport={"width":1280,"height":800});errors=[];page.on("pageerror",lambda e:errors.append(str(e)));page.set_default_timeout(90000)
   page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded');page.click('[data-mode="ffa"]');page.locator(".hero-card").first.click();page.locator('label:has(input[name="arenaMap"][value="crater"])').click();page.click('#heroConfirm');page.wait_for_function('ready&&time>.2')
   r=page.evaluate(probe);assert not errors,errors
   assert len(r['tries'])==(1 if label=='baseline' else 3) and not r['final']['held'] and r['final']['state']=='cool'
   if label=='fixed':assert [x['left'] for x in r['tries']]==[2,1,0]
   print(json.dumps({'label':label,**r,'pageErrors':errors}),flush=True);page.close()
  finally:srv.shutdown();srv.server_close()
 b.close()
