import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 p=b.new_page(viewport={'width':1300,'height':960});errors=[];network=[];console=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:console.append([m.type,m.text]) if m.type=='error' else None)
 p.on('request',lambda r:network.append(r.url) if '/api/' in r.url else None)
 def wait(pred,timeout=30000):
  end=time.monotonic()+timeout/1000
  while time.monotonic()<end:
   if p.evaluate('()=>('+pred+')'):return
   p.wait_for_timeout(100)
  raise AssertionError('timeout: '+pred)
 def expect(text):
  wait('document.querySelector("#onlineStatus").textContent.includes('+json.dumps(text,ensure_ascii=False)+')')
  assert p.locator('#onlineProfile').is_visible()
 try:
  p.goto(origin+'/',wait_until='domcontentloaded');wait('window.BonkOnlineRender&&document.querySelectorAll("#olHeroes button").length===11')
  p.locator('#onlineName').fill('Public-QA')
  cases=[('public_capacity',429,'gần hết hạn mức'),('public_unavailable',503,'tạm thời chưa sẵn sàng'),('public_paused',503,'đang tạm dừng'),('rate_limit',429,'thao tác quá nhanh'),('invalid_code',400,'Mã phòng không hợp lệ'),('not_available',404,'phòng đã hết hạn')]
  headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type'}
  for code,status,text in cases:
   def mock(route,request,code=code,status=status):
    if route.request.method=='OPTIONS':route.fulfill(status=204,headers=headers,body='')
    else:route.fulfill(status=status,headers=headers,content_type='application/json',body=json.dumps({'ok':False,'code':code}))
   p.route(worker+'/api/create',mock);p.locator('#onlineCreate').click();expect(text);p.unroute(worker+'/api/create',mock)
   assert code not in p.locator('#onlineStatus').inner_text(),code
  (p.locator('details.ol-find summary').click() if p.locator('#onlineCode').is_hidden() else None);p.locator('#onlineCode').fill('AB!23');n=len(network);p.locator('#onlineJoin').click();expect('Mã phòng không hợp lệ');assert len(network)==n
  # A real public room, then a test-only server message injection into the actual client handler. 
  p.locator('#onlineCreate').click();wait('document.querySelector("#onlineRoomLabel").dataset.code?.length===6');assert p.locator('#onlineWaiting').is_visible()
  p.evaluate("()=>onlineTransport.socket.onmessage({data:JSON.stringify({kind:'prepareFailed',code:'public_capacity'})})")
  expect('gần hết hạn mức');assert p.locator('#onlineWaiting').is_hidden() and p.evaluate('onlineTransport.session===null && onlineTransport.phase==="idle"')
  assert not errors,errors
  print(json.dumps({'errorMappings':len(cases),'invalidJoinNoRequest':True,'prepareFailedReturnsLobby':True,'sessionCleared':True,'unexpectedPageErrors':errors,'notes':'HTTP responses mocked in browser, actual client path; prepareFailed injected into real WS client handler; no claim server guard itself run.'},ensure_ascii=False),flush=True)
 finally:b.close()
