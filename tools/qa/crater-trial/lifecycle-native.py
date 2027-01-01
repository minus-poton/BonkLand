import os,functools,json,threading,time,sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(sys.argv[1]).resolve()
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
srv.request_queue_size=128
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1280,'height':800})
 page.set_default_timeout(120000)
 errors=[];failed=[];bad=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('requestfailed',lambda r:failed.append([r.failure,r.url.rsplit('/',1)[-1]]))
 page.on('response',lambda r:bad.append([r.status,r.url.rsplit('/',1)[-1]]) if r.status>=400 else None)
 page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded')
 page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
 def select_map(mid):
  page.locator(f'label:has(input[name="arenaMap"][value="{mid}"])').click()
 def ready(mid):
  page.wait_for_function(f'ready&&time>.2&&crater.on==={str(mid=="crater").lower()}')
 def exit_menu():
  page.click('#matchMenu')
  if not page.locator('#modeScreen').is_visible():page.click('#matchMenu')
  page.locator('#modeScreen').wait_for(state='visible')
 select_map('crater');page.click('#heroConfirm');page.locator('#mapLoading').wait_for(state='visible');page.click('#mapLoading button')
 page.locator('#mapLoading').wait_for(state='hidden')
 assert page.evaluate('!ready&&!document.querySelector("#heroConfirm").disabled')
 select_map('classic');page.click('#heroConfirm');ready('classic')
 print('PASS cancel Crater -> Classic ready',flush=True)
 exit_menu()
 page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click();select_map('crater');page.click('#heroConfirm');ready('crater')
 print('PASS Classic -> Crater ready',flush=True)
 page.keyboard.press('p')
 page.wait_for_function('pause')
 before=page.evaluate('time');page.wait_for_timeout(250);assert page.evaluate('time')-before<.001
 page.click('#pauseResume');page.wait_for_function('!pause')
 print('PASS pause/resume',flush=True)
 start=page.evaluate('''()=>{
 cancelAnimationFrame(matchFrame);resetGame(10991);
 return {n:units.length,objects:wild.targets().length,loot:loot.length,selected:selectedHeroClass.id,draw:[c.width,c.height]}
 }''')
 print('START',json.dumps(start),flush=True)
 assert start['n']==10
 counts=[]
 for k in range(12):
  out=page.evaluate('''k=>{
   const t0=performance.now();let drawn=0,invalid=[];
   for(let i=1;i<=900;i++){
    matchWall=(k*900+i)/30;stepMatch(Math.min(1/30,360-time))
    if(i%150===0){
     for(let q of units)if(![q.hp,q.x,q.y,q.stamina,q.a].every(Number.isFinite)||q.profile.skills.length>5||q.hp<0)invalid.push([time,q.profile.heroClass.id])
     resetCanvasFrame();world();drawArrows();pirateArt.paint();drawAirVfx();wild.overlay();g.restore();drawVignette();clock();drawReticle();jackpot.hud();wild.guidance();drawn++
    }
   }
   return {t:time,frame_ms:performance.now()-t0,drawn,invalid,actors:wild.targets().length,loot:loot.length,alive:units.filter(q=>q.hp>0).length,ctxLost:g.isContextLost?.()||false}
  }''',k)
  counts.append(out);print('SOAK',json.dumps(out),flush=True);assert not out['invalid'] and not out['ctxLost']
 assert counts[-1]['t']==360
 page.evaluate('refreshActiveHud();syncPauseUI()')
 page.locator('#endReplay').wait_for(state='visible')
 assert page.evaluate('time===360')
 page.click('#endReplay')
 assert page.evaluate('time===0&&!pause&&ready&&crater.on&&units.length===10&&document.querySelector("#endActions").hidden')
 print('PASS 360s FFA end -> Play again same map',flush=True)
 page.evaluate('matchFrame=requestAnimationFrame(loop)')
 page.wait_for_function('ready&&time>.2&&crater.on')
 exit_menu()
 assert not errors,errors
 print('PASS replay menu; js_errors=',errors,'http>=400=',bad,'requestfailed=',failed,flush=True)
 b.close()
srv.shutdown();srv.server_close()
