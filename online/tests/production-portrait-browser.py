import http.server,threading,os,json,time,sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist').resolve();os.chdir(root)
headers={}
for l in Path('_headers').read_text().splitlines()[1:]:
 if not l.startswith('  '):break
 k,v=l.strip().split(': ',1);headers[k]=v
class H(http.server.SimpleHTTPRequestHandler):
 def end_headers(self):
  for k,v in headers.items():self.send_header(k,v)
  super().end_headers()
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
inspect="""(selector)=>{const c=document.querySelector(selector),ctx=c.getContext('2d'),n=c.width,d=ctx.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1,h=2166136261;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;if(d[i+3]>=24){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}for(let j=0;j<4;j++)h=Math.imul(h^d[i+j],16777619)}return {hash:h>>>0,n,css:Math.round(c.getBoundingClientRect().width),ratio:Math.max(x1-x0+1,y1-y0+1)/n,box:[x0,y0,x1,y1],smoothing:ctx.imageSmoothingEnabled,pixelated:getComputedStyle(c).imageRendering}}"""
def wait(p,pred,timeout=30000):
 end=time.monotonic()+timeout/1000
 while time.monotonic()<end:
  if p.evaluate('()=>('+pred+')'):return
  p.wait_for_timeout(100)
 raise AssertionError('timeout: '+pred)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
  results=[];errors=[];bad=[];external=[];requests=[]
  for motion in ['no-preference','reduce']:
   c=browser.new_context(viewport={'width':1300,'height':960},device_scale_factor=1,reduced_motion=motion)
   p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:bad.append(m.text) if m.type=='error' else None);p.on('requestfailed',lambda r:bad.append(r.url+' '+str(r.failure)))
   p.on('request',lambda r:requests.append(r.url) if r.url.startswith(url) else external.append(r.url) if r.url.startswith(('http:','https:')) else None)
   p.goto(url,wait_until='domcontentloaded')
   wait(p,'document.querySelectorAll("#olHeroes canvas").length===11 && Array.from(document.querySelectorAll("#olHeroes canvas")).every(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>=24))',60000)
   heroes=p.locator('#onlineHero option').evaluate_all('(opts)=>opts.map(o=>o.value)')
   for j,id in enumerate(heroes):
    p.locator('#onlineHero').select_option(id)
    wait(p,"(()=>{const e=heroSpriteRegistry[document.getElementById('onlineHero').value],id=document.getElementById('onlineHero').value;return id==='frontliner'?pics[1].naturalWidth>0:['assassin','marksman'].includes(id)?e?.base?.naturalWidth>0:e?.actions[0]?.naturalWidth>0})()",10000)
    p.evaluate("""async()=>{const id=document.getElementById('onlineHero').value,e=heroSpriteRegistry[id],im=id==='frontliner'?pics[1]:['assassin','marksman'].includes(id)?e.base:e.actions[0];if(id==='frontliner')await im.decode();else await requestSprite(im)}""")
    p.wait_for_timeout(120)
    before=p.evaluate(inspect,'#olScene');thumb=p.evaluate(inspect,f'#olHeroes button:nth-child({j+1}) canvas')
    p.wait_for_timeout(280)
    after=p.evaluate(inspect,'#olScene');thumbAfter=p.evaluate(inspect,f'#olHeroes button:nth-child({j+1}) canvas')
    assert before['ratio']>.65 and after['ratio']>.65 and before['ratio']<.9 and after['ratio']<.9,(id,before,after)
    assert before['n']==before['css'] and before['pixelated']=='pixelated' and not before['smoothing'],(id,before)
    assert (before['hash']!=after['hash'])==(motion=='no-preference'),(motion,id,before,after)
    assert thumb['hash']==thumbAfter['hash'] and not thumb['smoothing'] and thumb['n']==thumb['css'],(id,thumb,thumbAfter)
    results.append({'motion':motion,'hero':id,'selected':before,'after':after,'thumbnail':thumb})
   if motion=='reduce':
    # Render each room avatar on the real production presentation, no network; keep parent's solo-room behavior.
    p.evaluate("()=>{onlinePresentation.room({mode:'private',code:'ABC234',humans:1,slots:10,youHost:true,players:[]});document.getElementById('onlineProfile').hidden=true;document.getElementById('onlineWaiting').hidden=false}")
    assert p.locator('#onlineSeats canvas').count()==0 and p.locator('#onlineSeats').is_hidden()
    for id in heroes:
     p.evaluate("(id)=>onlinePresentation.room({mode:'private',code:'ABC234',humans:2,slots:10,youHost:true,seats:[{id:'f0',name:'A',hero:id,host:true},{id:'f1',name:'B',hero:id}]})",id)
     p.wait_for_timeout(100)
     room=p.evaluate(inspect,'#onlineSeats canvas')
     row=next(r for r in results if r['motion']=='reduce' and r['hero']==id)
     assert room['ratio']>.65 and room['ratio']<.9 and room['css']==64 and room['n']==64 and room['pixelated']=='pixelated' and not room['smoothing'],(id,room)
     assert abs(room['ratio']-row['selected']['ratio'])<.065 and abs(room['ratio']-row['thumbnail']['ratio'])<.065,(id,room,row)
     row['room']=room
   else:
    p.locator('#onlineHero').select_option('jackpot');p.wait_for_timeout(100)
    p.evaluate("()=>{document.getElementById('onlineProfile').hidden=true;document.getElementById('onlineWaiting').hidden=false}")
    h=p.evaluate(inspect,'#olScene')['hash'];p.wait_for_timeout(400);assert p.evaluate(inspect,'#olScene')['hash']==h
   c.close()
  assert not errors and not bad and not external,(errors,bad,external)
  print(json.dumps({'checks':len(results),'heroCount':11,'roomAvatars':11,'reducedMotion':True,'staticThumbs':True,'hiddenAnimationStops':True,'rows':results,'pageErrors':errors,'consoleErrors':bad,'externalRequests':external,'requests':len(requests)},indent=2),flush=True)
  browser.close()
finally:server.shutdown()
