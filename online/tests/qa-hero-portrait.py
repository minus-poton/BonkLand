import json, os, sys, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

root=Path(sys.argv[1] if len(sys.argv)>1 else '.qa-build/worker-assets').resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/?crater=1&server=http://127.0.0.1:{http.server_port}'
hook="""()=>{const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img instanceof HTMLImageElement&&(this.canvas.id==='olScene'||this.canvas.closest('#olHeroes,#onlineSeats'))){this.canvas.__portraitSource=new URL(img.currentSrc||img.src).pathname;this.canvas.__portraitFrame=args.slice(0,4)}return original.call(this,img,...args)}}"""
inspect="""c=>{const ctx=c.getContext('2d'),n=c.width,d=ctx.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1,h=2166136261;
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;if(d[i+3]>=24){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}for(let j=0;j<4;j++)h=Math.imul(h^d[i+j],16777619)}
return {hash:h>>>0,n,css:c.getBoundingClientRect().width,ratio:Math.max(x1-x0+1,y1-y0+1)/n,box:[x0,y0,x1,y1],source:c.__portraitSource,frame:c.__portraitFrame,pixelated:getComputedStyle(c).imageRendering,smoothing:ctx.imageSmoothingEnabled}}"""
sources={'frontliner':'heroes/jungle-front/combo/Idle.webp','assassin':'assets/ready/da-kiem.webp','marksman':'assets/ready/penetrator.webp','druid':'heroes/druid/idle.png','bear':'heroes/druid/bear-idle.png','wolf':'heroes/druid/wolf-idle.png','jackpot':'heroes/jackpot/idle.webp','lancer':'heroes/lancer/idle.png','ninja':'heroes/ninja/idle.webp','pirate':'heroes/pirate/idle.webp','poker-man':'heroes/poker-man/motion/Idle.webp','swordsman':'heroes/swordsman/idle.webp','windwalker':'heroes/windwalker/0.webp'}
def check(row,id,dpr):
 assert row.get('source','').endswith(sources[id]),(id,row)
 assert .64<row['ratio']<.9 and min(row['box'][:2])>=0 and max(row['box'][2:])<row['n'],(id,row)
 assert abs(row['n']-round(row['css']*min(2,dpr)))<=1 and row['pixelated']=='pixelated' and not row['smoothing'],(id,row)

results=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=['--no-sandbox','--disable-gpu','--mute-audio'])
  for width,height,dpr,reduced in [(1440,900,1,'no-preference'),(390,844,2,'reduce')]:
   context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=dpr,reduced_motion=reduced)
   page=context.new_page();errors=[];bad=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
   page.add_init_script('('+hook+')()');page.goto(url,wait_until='domcontentloaded')
   page.wait_for_function("document.querySelectorAll('#olHeroes canvas').length===11 && [...document.querySelectorAll('#olHeroes canvas')].every(c=>c.__portraitSource)",timeout=60000)
   heroes=page.locator('#onlineHero option').evaluate_all('(opts)=>opts.map(o=>o.value)')
   assert len(heroes)==11
   thumbs={}
   for i,id in enumerate(heroes):
    c=page.locator('#olHeroes canvas').nth(i);r=c.evaluate(inspect);check(r,id,dpr);thumbs[id]=r
   if width<850:page.locator('#olProfileTab').click()
   scene=page.locator('#olScene')
   rows=[]
   for i,id in enumerate(heroes):
    page.locator('#onlineHero').select_option(id)
    page.wait_for_function("(id)=>document.querySelector('#olScene').dataset.previewArt===id && document.querySelector('#olScene').__portraitSource?.endsWith("+json.dumps(sources[id])+")",arg=id)
    page.wait_for_timeout(100)
    before=scene.evaluate(inspect);check(before,id,dpr)
    page.wait_for_timeout(280)
    after=scene.evaluate(inspect);check(after,id,dpr)
    assert (before['hash']!=after['hash'])==(reduced=='no-preference'),(id,before,after)
    if reduced=='no-preference':
     t=page.locator('#olHeroes canvas').nth(i).evaluate(inspect);assert t['hash']==thumbs[id]['hash']
    if id=='poker-man':page.screenshot(path=str(Path(__file__).with_name(f'poker-{width}.png')))
    rows.append({'id':id,'stage':before,'after':after,'thumb':thumbs[id]})
   page.locator('#onlineHero').select_option('druid')
   form=[]
   for id in ['bear','wolf','poison','base']:
    page.locator(f'#olForms [data-preview="{id}"]').click()
    expected=id if id in ['bear','wolf'] else 'druid'
    page.wait_for_function("(source)=>document.querySelector('#olScene').__portraitSource?.endsWith(source)",arg=sources[expected])
    r=scene.evaluate(inspect);check(r,expected,dpr);form.append({'branch':id,'source':r['source'],'box':r['box']})
   assert page.locator('#onlineQa').is_visible()
   assert page.locator('#onlineMapChoices input:checked').input_value()=='random'
   page.evaluate("()=>{document.getElementById('onlineProfile').hidden=true;document.getElementById('onlineWaiting').hidden=false;}")
   page.wait_for_timeout(100);h=scene.evaluate(inspect)['hash'];page.wait_for_timeout(350);assert scene.evaluate(inspect)['hash']==h
   avatars=[]
   for id in heroes:
    page.evaluate("(id)=>onlinePresentation.room({mode:'private',code:'ABC234',humans:2,slots:10,youHost:true,seats:[{id:'f0',name:'A',hero:id,host:true},{id:'f1',name:'B',hero:id}]})",id)
    page.wait_for_function("source=>document.querySelector('#onlineSeats canvas').__portraitSource?.endsWith(source)",arg=sources[id])
    page.wait_for_timeout(70)
    r=page.locator('#onlineSeats canvas').first.evaluate(inspect);check(r,id,dpr);avatars.append({'id':id,'room':r})
   assert not errors and not bad,(errors,bad)
   results.append({'viewport':[width,height],'dpr':dpr,'reduced':reduced,'heroes':rows,'forms':form,'avatars':avatars,'hiddenAnimationStopped':True,'pageErrors':errors,'badResponses':bad})
   print(f'PASS viewport={width}x{height} heroes={len(rows)} forms={len(form)} avatars={len(avatars)} motion={reduced}',flush=True)
   context.close()
  browser.close()
 print(json.dumps({'checks':results},ensure_ascii=False))
finally:
 http.shutdown()
