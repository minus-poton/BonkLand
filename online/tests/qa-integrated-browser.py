import json,sys,os
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
url=origin+'/?crater=1&server='+worker
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['BONK_CHROMIUM'],args=['--no-sandbox','--disable-gpu','--mute-audio'])
 for mapid,track in [('classic','bouncewood'),('crater','ember-hop')]:
  contexts=[browser.new_context(viewport={'width':1300,'height':900}) for _ in range(2)]
  pages=[c.new_page() for c in contexts];errors=[];net=[];con=[]
  try:
   for i,page in enumerate(pages):
    page.on('pageerror',lambda e,i=i:errors.append([i,str(e)]))
    page.on('response',lambda r,i=i:net.append([i,r.status,r.url]) if r.status>=400 else None)
    page.on('console',lambda m,i=i:con.append([i,m.type,m.text]) if m.type=='error' else None)
    page.goto(url,wait_until='domcontentloaded')
    page.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
    page.locator('#onlineName').fill(f'QA-{mapid}-{i}');page.locator('#onlineQa').fill('test-only')
    page.locator('#onlineHero').select_option('poker-man' if i==0 else 'druid')
   a,b=pages
   a.locator(f'#onlineMapChoices input[value="{mapid}"]').check()
   a.locator('#onlineCreate').click()
   a.wait_for_function('document.querySelector("#onlineRoomLabel").dataset.code?.length===6')
   b.locator('#onlineCode').fill(a.locator('#onlineRoomLabel').get_attribute('data-code'));b.locator('#onlineJoin').click()
   a.wait_for_function('!document.querySelector("#onlineStart").disabled');a.locator('#onlineStart').click()
   for page in pages:
    page.wait_for_function('window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
    assert page.evaluate('window.BonkOnlineRender.inspect().mapId')==mapid
    page.locator('canvas').last.click(position={'x':640,'y':300})
    page.wait_for_function("(track)=>musicTrack?.src.includes('/'+track+'.')",arg=track,timeout=15000)
    page.keyboard.down('KeyD');page.wait_for_timeout(350);page.keyboard.up('KeyD');page.keyboard.press('KeyQ')
   a.wait_for_timeout(1200)
   states=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages]
   assert all(s['received']>=2 and not s['error'] for s in states),states
   assert not errors and not net,(errors,net,con)
   assert all(p.evaluate('window.BonkOnlineRender.inspect().craterAudio?.decoded') or p.evaluate('window.BonkOnlineRender.inspect().craterAudio!==null') for p in pages)
   before=states[1];b.reload(wait_until='domcontentloaded');b.wait_for_function('window.BonkOnlineRender?.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
   after=b.evaluate('window.BonkOnlineRender.inspect()')
   assert after['self']==before['self'] and after['mapId']==mapid and not after['error'],after
   if mapid=='crater':
    a.evaluate('onlineReturn()')
    a.wait_for_function('document.querySelector("#onlineLobby").hidden===false')
    assert a.evaluate('onlineCraterLayer===null && onlineCraterAbort===null')
   print(json.dumps({'map':mapid,'realClients':2,'qaGate':True,'track':track,'states':states,'reconnect':after,'pageErrors':errors,'badResponses':net}),flush=True)
  finally:
   print('diagnostics',mapid,json.dumps({'errors':errors,'net':net,'console':con},ensure_ascii=False),flush=True)
   for c in contexts:c.close()
 browser.close()
