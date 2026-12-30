import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)]
 a,b=[c.new_page() for c in contexts];errors=[];console=[];held=[]
 def wait(p,expr,t=30000):
  end=time.monotonic()+t/1000
  while time.monotonic()<end:
   if p.evaluate('()=>('+expr+')'):return
   p.wait_for_timeout(80)
  raise AssertionError('timeout '+expr)
 try:
  for i,p in enumerate([a,b]):
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
   p.goto(origin+'/',wait_until='domcontentloaded')
   wait(p,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
   p.locator('#onlineName').fill('LoadingHost' if i==0 else 'LoadingGuest')
  b.route('**/assets/ready/pics2.webp*',lambda route:held.append(route))
  a.locator('#onlineCreate').click()
  wait(a,"document.querySelector('#onlineRoomLabel').dataset.code?.length===6")
  code=a.locator('#onlineRoomLabel').get_attribute('data-code')
  b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click()
  wait(a,"!document.querySelector('#onlineStart').hidden && !document.querySelector('#onlineStart').disabled")
  a.locator('#onlineStart').click()
  for p in [a,b]:wait(p,"!document.querySelector('#onlineLoading').hidden")
  wait(a,"document.querySelector('#onlineLoadingTitle').textContent==='Sẵn sàng!'",30000)
  end=time.monotonic()+15
  while not held and time.monotonic()<end:b.wait_for_timeout(100)
  assert held,'guest prepare asset was not intercepted'
  before=[p.evaluate("""()=>({loading:!document.querySelector('#onlineLoading').hidden,inert:document.querySelector('#matchScreen').inert,progress:document.querySelector('#onlineLoadingProgress').value,title:document.querySelector('#onlineLoadingTitle').textContent,text:document.querySelector('#onlineLoadingText').textContent,inspect:window.BonkOnlineRender.inspect()})""") for p in [a,b]]
  assert all(x['loading'] and x['inert'] for x in before)
  assert before[0]['progress']==100 and 'Chờ' in before[0]['text']
  assert not before[0]['inspect'].get('time') and not before[1]['inspect'].get('time'),before
  for r in held:r.continue_()
  for p in [a,b]:wait(p,"document.querySelector('#onlineLoading').hidden && !document.querySelector('#matchScreen').inert && window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0",60000)
  after=[p.evaluate('window.BonkOnlineRender.inspect()') for p in [a,b]]
  assert all(not x['error'] and x['time']>0 for x in after)
  assert not errors and not console,(errors,console)
  print(json.dumps({'loadingUI':'PASS','hostWaitingForGuest':before,'after':after,'pageErrors':errors,'consoleErrors':console},ensure_ascii=False),flush=True)
 finally:browser.close()
