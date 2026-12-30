import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
url=origin+'/?server=http://127.0.0.1:1'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)]
 def wait(p,pred,timeout=30000):
  end=time.monotonic()+timeout/1000
  while time.monotonic()<end:
   if p.evaluate('()=>('+pred+')'):return
   p.wait_for_timeout(100)
  raise AssertionError('timed out: '+pred)
 pages=[c.new_page() for c in contexts]; errors=[]; console=[]; failed=[]; allocations=[]; requests=[]
 try:
  for i,p in enumerate(pages):
   p.on('pageerror',lambda e,i=i:errors.append([i,str(e)]))
   p.on('console',lambda m,i=i:console.append([i,m.type,m.text]) if m.type in ['error','warning'] else None)
   p.on('requestfailed',lambda r,i=i:failed.append([i,r.url,r.failure]))
   def onrequest(r,i=i):
    requests.append([i,r.url])
    if r.method=='POST' and '/api/' in r.url:allocations.append([i,r.url,r.post_data_json])
   p.on('request',onrequest)
   response=p.goto(url,wait_until='domcontentloaded')
   assert response.status==200 and 'Content-Security-Policy'.lower() in response.headers
   wait(p,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
   assert p.locator('#onlineQa').count()==0 and p.locator('[data-mode],#modeScreen,#practiceConfig,#heroConfirm').count()==0
   assert p.evaluate('typeof stepMatch==="undefined" && typeof smartBot==="undefined" && typeof setupLobby==="undefined"'),"Offline bootstrap exposed"
   wait(p,'Array.from(document.querySelectorAll("#olHeroes canvas")).every(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0))',timeout=60000)
   p.locator('#onlineName').fill('Public-0' if not i else '<b id=x>Guest</b>');p.locator('#onlineHero').select_option(os.environ.get('BONK_NATIVE_HERO_B','jackpot') if i else os.environ.get('BONK_NATIVE_HERO_A','lancer'))
   p.screenshot(path='/tmp/bonk-public-lobby-'+str(i)+'.png')
  print('PUBLIC LOBBY: no QA field, 22/22 portraits, no offline start/AI/training bootstrap',flush=True)
  a,b=pages
  a.locator('#onlineCreate').click();wait(a,'document.querySelector("#onlineRoomLabel").dataset.code?.length===6')
  assert a.locator('#onlineStart').is_disabled()
  code=a.locator('#onlineRoomLabel').get_attribute('data-code')
  (b.locator('details.ol-find summary').click() if b.locator('#onlineCode').is_hidden() else None);b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click()
  wait(a,'!document.querySelector("#onlineStart").disabled')
  wait(b,'document.querySelector("#olCount").textContent.includes("2 người")')
  assert b.locator('#onlineStart').is_hidden() and a.locator('#onlineSeats li').count()==10
  assert a.locator('#onlineSeats').inner_text().find('<b id=x>Guest</b>')>=0 and a.locator('#onlineSeats #x').count()==0
  assert len(allocations)==2 and all(x[1].startswith(worker+'/api/') and 'qaCode' not in x[2] for x in allocations),allocations
  assert not any('127.0.0.1:1/' in x[1] or 'bonkland-online-qa' in x[1] for x in requests)
  print('PUBLIC ROOM: real no-QA-code create/join, exact configured endpoint despite query override, text-only names and host-only start',flush=True)
  a.locator('#onlineStart').click()
  for p in pages:wait(p,'window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
  a.wait_for_timeout(1600)
  for i,p in enumerate(pages):
   p.bring_to_front();p.locator('.arena canvas').click(position={'x':640,'y':300});p.keyboard.down('KeyD' if i==0 else 'KeyA');p.wait_for_timeout(300);p.keyboard.up('KeyD' if i==0 else 'KeyA');p.mouse.move(800,340);p.keyboard.press('KeyQ');p.keyboard.press('Space')
  a.wait_for_timeout(1000)
  before=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages]
  assert all(x['ready'] and x['time']>0 and not x['error'] for x in before),before
  b.reload(wait_until='domcontentloaded');wait(b,'window.BonkOnlineRender?.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
  after=b.evaluate('window.BonkOnlineRender.inspect()')
  assert after['self']==before[1]['self'] and after['time']>=before[1]['time'] and not after['error'],[before,after]
  assert not errors and not [x for x in console if x[1]=='error'] and not failed,(errors,console,failed)
  print(json.dumps({'native':'PASS','before':before,'after':after,'allocations':[{'path':x[1].split('/api/')[1],'fields':sorted(x[2])} for x in allocations],'pageErrors':errors,'consoleErrors':[x for x in console if x[1]=='error'],'failedRequests':failed,'requests':len(requests)},ensure_ascii=False),flush=True)
  # Missing legacy/server paths return 404; no SPA fallback or leaked secret/source endpoint.
  blocked=['/src/engine/match.js','/src/engine/bot.js','/src/ui/lobby.js','/src/ui/touch.js','/online/server/server-runtime.mjs','/online/wrangler.jsonc','/online/proof/v2-iq-stage/manifest.json','/online/client/online-entry.mjs','/assets/arena/items/preview.html']
  for x in blocked:assert a.request.get(origin+x).status==404,x
  # CSP blocks arbitrary outbound connections. No network should reach the disallowed loopback address.
  n=len(console);blocked_by_csp=a.evaluate("async()=>{try{await fetch('http://127.0.0.1:1/nope');return false}catch{return true}}")
  assert blocked_by_csp and any('Content Security Policy' in x[2] for x in console[n:]),console[n:]
  print(json.dumps({'forbiddenPaths404':len(blocked),'cspDenyArbitraryConnect':True,'legacyOnlineRedirect':a.request.get(origin+'/online-play',max_redirects=0).status},ensure_ascii=False),flush=True)
 finally:
  print('diagnostics',json.dumps({'pageErrors':errors,'console':console[-20:],'failed':failed[-15:]},ensure_ascii=False),flush=True)
  browser.close()
