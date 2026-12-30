import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)]
 pages=[c.new_page() for c in contexts];errors=[];checks=0;labels=[]
 def ok(v,m):
  global checks
  assert v,m
  checks+=1
 def wait(p,pred,timeout=30000):
  end=time.monotonic()+timeout/1000
  while time.monotonic()<end:
   if p.evaluate("()=>("+pred+")"):return
   p.wait_for_timeout(100)
  raise AssertionError("timeout "+pred)
 def notice(p,where,status,word):
  row=p.locator('#olPeer'+where+' .ol-peer-notice[data-status="'+status+'"]').last
  row.wait_for(state='visible',timeout=30000)
  txt=row.inner_text();ok('<b id=x>Khách</b>' in txt and word in txt,txt);ok(row.locator('#x').count()==0,'HTML escaped');ok(row.locator('b').evaluate('(e)=>getComputedStyle(e).fontSize')==row.evaluate('(e)=>getComputedStyle(e).fontSize'),'compact name font')
  labels.append([where,txt])
 try:
  for i,p in enumerate(pages):
   p.on('pageerror',lambda e,i=i:errors.append([i,str(e)]))
   response=p.goto(origin+'/',wait_until='domcontentloaded');ok(response.status==200,'entry')
   wait(p,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
   p.locator('#onlineName').fill('Chủ' if i==0 else '<b id=x>Khách</b>');p.locator('#onlineHero').select_option('frontliner' if i==0 else 'jackpot')
  a,b=pages;a.locator('#onlineCreate').click();wait(a,'document.querySelector("#onlineRoomLabel").dataset.code?.length===6')
  code=a.locator('#onlineRoomLabel').get_attribute('data-code');b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click()
  wait(a,'!document.querySelector("#onlineStart").disabled')
  ok(a.locator('#olPeerLobby .ol-peer-notice').count()==0,'no initial false notice')
  b.evaluate("onlineTransport.socket.close(4000,'heartbeat')");notice(a,'Lobby','disconnected','mất kết nối');notice(a,'Lobby','reconnected','đã kết nối lại')
  wait(a,'!document.querySelector("#onlineStart").disabled')
  a.locator('#onlineStart').click()
  for p in pages:wait(p,'window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0',120000)
  wait(a,'/^[0-9]+ ms$/.test(document.querySelector("#olSignal").textContent)&&document.querySelector("#olSignal").title.includes("Ping P95")');ok(True,'actual ping sample and detailed tooltip')
  for ms,quality,color in [(150,'poor','rgb(255, 209, 108)'),(250,'bad','rgb(255, 146, 98)')]:
   a.evaluate('ms=>window.BonkOnlineRender.ping(ms)',ms);ok(a.locator('#olSignal').get_attribute('data-quality')==quality and a.locator('#olSignal').evaluate('(e)=>getComputedStyle(e).color')==color,'quality CSS '+quality)
  a.wait_for_timeout(300);b.evaluate("onlineTransport.socket.close(4000,'heartbeat')")
  notice(a,'Match','disconnected','mất kết nối');notice(a,'Match','reconnected','đã kết nối lại')
  wait(b,'onlineTransport.phase==="playing"')
  b.on('dialog',lambda d:d.accept());b.locator('#matchMenu').click();notice(a,'Match','left','đã rời phòng')
  ok(a.evaluate("window.BonkOnlineRender.inspect().error === null"),'match remains live')
  a.screenshot(path='/tmp/bonk-peer-status-match.png')
  a.wait_for_timeout(4700);ok(a.locator('#olPeerMatch .ol-peer-notice').count()==0,'notice expires')
  a.evaluate("""()=>{const loading=document.querySelector('#onlineLoading');loading.hidden=false;onlinePresentation.peerStatus({seq:1000,status:'disconnected',name:'<b id=x>Khách</b>'});onlinePresentation.peerStatus({seq:1000,status:'disconnected',name:'duplicate'})}""")
  notice(a,'Loading','disconnected','mất kết nối');ok(a.locator('#olPeerLoading .ol-peer-notice').count()==1,'duplicate seq ignored')
  a.evaluate("onlinePresentation.status('idle')");ok(a.locator('.ol-peer-notice').count()==0,'new-room reset clears all')
  ok(not errors,'no JS page errors')
  print(json.dumps({'checks':checks,'labels':labels,'pageErrors':errors,'notes':'Real production build entry in Chromium, two WebSockets and real local Worker; loading UI dedup injection separately.'},ensure_ascii=False),flush=True)
 finally:
  browser.close()
