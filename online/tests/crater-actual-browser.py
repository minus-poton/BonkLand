import json,sys,os
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
url=origin+'/online-play.html?crater=1&server='+worker
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)]
 pages=[ctx.new_page() for ctx in contexts]
 errors=[]; console=[]; failed=[]
 try:
  for i,p in enumerate(pages):
   p.on('pageerror',lambda e,i=i:errors.append([i,str(e)]))
   p.on('console',lambda m,i=i:console.append([i,m.type,m.text]) if m.type in ['error','warning'] else None)
   p.on('requestfailed',lambda r,i=i:failed.append([i,r.url,r.failure]))
   p.goto(url,wait_until='domcontentloaded')
   p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
   p.locator('#onlineName').fill('QA-'+str(i));p.locator('#onlineQa').fill('local')
   p.locator('#onlineHero').select_option('jackpot' if i else 'frontliner')
  a,b=pages
  a.locator('#onlineCreate').click()
  a.wait_for_function('document.querySelector("#onlineRoomLabel").dataset.code?.length===6')
  code=a.locator('#onlineRoomLabel').get_attribute('data-code')
  b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click()
  a.wait_for_function('!document.querySelector("#onlineStart").disabled')
  a.locator('#onlineStart').click()
  for p in pages:
   p.wait_for_function('window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
  a.wait_for_timeout(2500)
  print('initial', [p.evaluate('window.BonkOnlineRender.inspect()') for p in pages],flush=True)
  assert not errors,errors
  assert all(p.evaluate('window.BonkOnlineRender.inspect().mapId')=='crater' for p in pages)
  assert all(p.evaluate('window.BonkOnlineRender.inspect().craterActors')>0 for p in pages)
  assert all(not p.evaluate('window.BonkOnlineRender.inspect().error') for p in pages)
  positions=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages]
  for i,p in enumerate(pages):
   p.bring_to_front();p.locator('canvas').last.click(position={'x':640,'y':300});p.keyboard.down('KeyD' if i==0 else 'KeyA');p.wait_for_timeout(800);p.keyboard.up('KeyD' if i==0 else 'KeyA')
   p.mouse.move(800,340);p.keyboard.press('KeyQ');p.keyboard.press('Space')
  a.wait_for_timeout(2200)
  for p in pages:
   p.wait_for_function('window.BonkOnlineRender.inspect().received>=3')
   assert not p.evaluate('window.BonkOnlineRender.inspect().error')
  before=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages]
  assert any(abs(k['x']-v['x'])+abs(k['y']-v['y'])>1 for k,v in zip(before,positions)),[before,positions]
  print('motionPositions',[(v['x'],v['y'],k['x'],k['y']) for k,v in zip(before,positions)],flush=True)
  b.reload(wait_until='domcontentloaded')
  b.wait_for_function('window.BonkOnlineRender?.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
  b.wait_for_timeout(1500);after=b.evaluate('window.BonkOnlineRender.inspect()')
  # Browser autoplay after a full reload needs a fresh user gesture.
  b.locator('canvas').last.click(position={'x':640,'y':300})
  assert after['self']==before[1]['self'] and after['time']>=before[1]['time'] and after['mapEpoch']==before[1]['mapEpoch'], [before,after]
  assert not after['error'] and not errors,errors
  # A timed actual server meteor occurs at 30 seconds. Collect visible sample
  # without forcing any engine state or altering map randomness.
  a.wait_for_function("window.BonkOnlineRender.inspect().time>=29.8",timeout=60000)
  weather=[]
  for _ in range(60):
   for i,p in enumerate(pages):
    state=p.evaluate('window.BonkOnlineRender.inspect()')
    if state['craterMeteors']>0:weather.append((i,state['time'],state['craterMeteors']))
   if weather:break
   a.wait_for_timeout(100)
  print('actualMeteorSamples',weather,flush=True)
  assert weather, 'no live meteor observed by either authenticated client in bounded window'
  # Wait for actual room cue, verify decoded audio and mute gates without
  # requiring speakers or pretending --mute-audio is audible hardware output.
  for p in pages:p.wait_for_function("window.BonkOnlineRender.inspect().craterAudio?.decoded",timeout=15000)
  audible=[p.evaluate('window.BonkOnlineRender.inspect().craterAudio') for p in pages]
  assert any(v['played']>0 for v in audible),audible
  a.locator('#audioToggle').click()
  before_mute=a.evaluate('window.BonkOnlineRender.inspect().craterAudio')
  a.wait_for_timeout(600)
  after_mute=a.evaluate('window.BonkOnlineRender.inspect().craterAudio')
  assert before_mute['muted'] and after_mute['played']==before_mute['played'],[before_mute,after_mute]
  a.locator('#audioToggle').click()
  assert not a.evaluate('window.BonkOnlineRender.inspect().craterAudio.muted')
  print('actualDecodedAudio',audible,'mutedGate',after_mute,flush=True)

  assert not errors and all(not p.evaluate('window.BonkOnlineRender.inspect().error') for p in pages)
  for i,p in enumerate(pages):
   p.screenshot(path=f'/tmp/bonk-crater-actual-ui-{i}.png')
  print(json.dumps({'browser':'native Chromium real game renderer + Workerd network','initial':before,'reload':after,'errors':errors,'console':console[:30],'failed':failed[:10]},indent=2),flush=True)
 finally:
  print('diagnostics',json.dumps({'errors':errors,'console':console[-30:],'failed':failed[-15:]},ensure_ascii=False),flush=True)
  browser.close()
