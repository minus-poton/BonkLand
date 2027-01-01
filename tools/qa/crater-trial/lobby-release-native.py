import argparse, functools, json, os, pathlib, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('base',type=pathlib.Path)
p.add_argument('candidate',type=pathlib.Path,nargs='?')
p.add_argument('--chromium',default=os.environ.get('CHROMIUM'))
a=p.parse_args()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

def serve(root):
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root.resolve())))
 server.request_queue_size=128
 threading.Thread(target=server.serve_forever,daemon=True).start()
 return server

def sample(page):
 return page.evaluate('crater.qaArtInfo()')

def check_art(page,count,terrain):
 info=sample(page)
 assert info['count']==count and info['terrain']==terrain,info
 if count==35:assert info['rgba']==401320960,info
 return info

def begin(page,mapid):
 page.locator('label:has(input[value="'+mapid+'"])').click()
 page.evaluate('performance.clearResourceTimings()')
 start=time.monotonic()
 page.click('#heroConfirm')
 page.wait_for_function('ready&&time>.2&&crater.on==='+str(mapid=='crater').lower(),timeout=120000)
 return {'ms':round(1000*(time.monotonic()-start)), 'craterRequests': page.evaluate("""performance.getEntriesByType('resource').filter(x=>x.name.includes('/assets/crater/')&&!x.name.includes('card.webp')).map(x=>({path:x.name.split('/').pop(),transfer:x.transferSize}))""")}

def run(browser,root,label):
 server=serve(root)
 page=browser.new_page(viewport={'width':1280,'height':800},device_scale_factor=1)
 page.set_default_timeout(120000)
 errors=[];bad=[];failed=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
 page.on('requestfailed',lambda r:failed.append([r.failure,r.url.rsplit('/',1)[-1]]))
 old=(root/'src/engine/crater.js').read_text()
 hook='return {get on(){return on}'
 assert old.count(hook)==1
 instrumented=old.replace(hook,'return {qaArtInfo(){return {count:Object.keys(images).length,rgba:Object.values(images).reduce((sum,img)=>sum+img.naturalWidth*img.naturalHeight*4,0),terrain:!!terrain,prepared,job:!!artJob}},get on(){return on}')
 page.route('**/src/engine/crater.js*',lambda route:route.fulfill(status=200,content_type='text/javascript',body=instrumented))
 result={'build':label}
 try:
  page.goto('http://127.0.0.1:%d/'%server.server_port,wait_until='domcontentloaded')
  page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
  result['initial']=check_art(page,0,False)
  result['cold']=begin(page,'crater')
  result['active']=check_art(page,35,True)
  page.keyboard.press('p');page.wait_for_function('pause')
  result['paused']=check_art(page,35,True)
  page.click('#pauseResume');page.wait_for_function('!pause')
  page.evaluate('cancelAnimationFrame(matchFrame);time=360;matchWall=360;refreshActiveHud();syncPauseUI()')
  page.locator('#endReplay').wait_for(state='visible')
  result['end']=check_art(page,35,True)
  page.click('#endReplay')
  assert page.evaluate('ready&&crater.on&&time===0&&units.length===10')
  page.evaluate('matchFrame=requestAnimationFrame(loop)')
  page.wait_for_function('ready&&time>.2')
  result['replay']=check_art(page,35,True)
  page.click('#changeHero')
  if not page.locator('#heroConfirm').is_visible():page.click('#changeHero')
  page.locator('#heroConfirm').wait_for(state='visible')
  assert page.evaluate('!ready')
  result['afterHero']=check_art(page,35 if label=='base' else 0,label=='base')
  result['warm']=begin(page,'crater')
  result['reentry']=check_art(page,35,True)
  page.click('#matchMenu')
  if not page.locator('#modeScreen').is_visible():page.click('#matchMenu')
  page.locator('#modeScreen').wait_for(state='visible')
  assert page.evaluate('!ready')
  result['afterMenu']=check_art(page,35 if label=='base' else 0,label=='base')
  page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
  result['classic']=begin(page,'classic')
  result['classicArt']=check_art(page,0,False)
  assert page.evaluate('ready&&units.length===10&&!crater.on&&!(g.isContextLost?.()||false)')
  assert not errors and not bad,(errors,bad)
  result['jsErrors']=errors;result['httpErrors']=bad;result['aborted']=failed
  return result
 finally:
  page.close();server.shutdown();server.server_close()

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--disable-dev-shm-usage'])
 for root,label in ([(a.base,'base'),(a.candidate,'candidate')] if a.candidate else [(a.base,'candidate')]):
  result=run(browser,root,label)
  print(json.dumps(result,ensure_ascii=False),flush=True)
 browser.close()
