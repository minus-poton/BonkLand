import json,sys,os,functools,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=sys.argv[1]));threading.Thread(target=server.serve_forever,daemon=True).start()
cases=json.load(open(sys.argv[2]))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1300,'height':960});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',wait_until='domcontentloaded')
  p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  p.evaluate("""async c=>{await BonkOnlineRender.boot({map:c.map,roster:c.roster,self:'f0'});cancelAnimationFrame(onlineRenderId);window.pickCalls=[];onlineTransport={pick:i=>window.pickCalls.push(i),phase:'playing',input:()=>{},command:()=>{},neutralize:()=>{}}}""",cases[0])
  rows=[]
  for c in cases:
   p.evaluate("""c=>{onlineActors.clear();onlineProjectiles.clear();onlineFrame=onlinePrevious=null;onlinePlaybackReset();onlineEventSeq=0;onlineHudKey=onlineOfferKey=onlineSkillKey='';onlineRenderError=null;BonkOnlineRender.state(c.before,c.before.events||[]);onlinePaint(performance.now()+100);cancelAnimationFrame(onlineRenderId);if(onlineRenderError)throw onlineRenderError}""",c)
   card=p.locator('[data-passive="'+c['id']+'"]')
   assert card.count()==1 and card.is_visible() and card.is_enabled(),c['id']
   art=card.locator('img').evaluate("""async img=>{await img.decode();return {src:img.getAttribute('src'),width:img.naturalWidth,height:img.naturalHeight}}""")
   assert art['width']==art['height']==192 and 'passives-7884c67' in art['src'],art
   assert card.locator('span').inner_text().strip(),c['id']
   card.click()
   assert p.evaluate('window.pickCalls.at(-1)')==c['idx']
   p.evaluate("""c=>{BonkOnlineRender.state(c.after,c.after.events||[]);cancelAnimationFrame(onlineRenderId)}""",c)
   hud=p.locator('#slots img').first.evaluate("""async img=>{await img.decode();return {src:img.getAttribute('src'),width:img.naturalWidth}}""")
   assert hud['src']==art['src'] and hud['width']==192 and not p.locator('#choices button').count(),hud
   rows.append(dict(id=c['id'],image=art,selected=True))
  assert not errors,errors
  print(json.dumps({'native':rows,'errors':errors},ensure_ascii=False))
 finally:b.close();server.shutdown()
