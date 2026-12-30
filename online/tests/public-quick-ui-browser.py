import json,sys,os,re,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)]
 a,b=[c.new_page() for c in contexts]; errors=[];console=[]; allocations=[]
 def wait(p,expr,t=30000):
  end=time.monotonic()+t/1000
  while time.monotonic()<end:
   if p.evaluate('()=>('+expr+')'):return
   p.wait_for_timeout(80)
  raise AssertionError('timeout '+expr)
 def quick(p):
  p.locator('#onlineQuick').click()
  wait(p,"!document.querySelector('#onlineWaiting').hidden && document.querySelector('#onlineRoomLabel').textContent==='Đang tìm trận'")
 try:
  for i,p in enumerate([a,b]):
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
   p.on('request',lambda r:allocations.append(r.url) if r.method=='POST' and '/api/' in r.url else None)
   res=p.goto(origin+'/',wait_until='domcontentloaded')
   assert res.status==200 and 'content-security-policy' in res.headers
   wait(p,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
   assert p.locator('#onlineCode').is_visible() and p.locator('#onlineJoin').is_visible()
   p.locator('#onlineName').fill('QueueA' if not i else 'QueueB')
  quick(a)
  assert a.locator('#onlineSeats').is_hidden() and a.locator('#onlineSeats li').count()==0
  assert a.locator('#onlineCopy').is_hidden() and a.locator('#onlineStart').is_hidden()
  assert a.locator('#onlineLeave').inner_text()=='Hủy tìm trận'
  assert a.locator('#olCount').inner_text()=='1 / 10 người chơi'
  assert 'Đang tìm đối thủ' in a.locator('#olHint').inner_text()
  wait(a,"document.querySelector('#olQueueTime').textContent.includes('00:02')",5000)
  assert len(allocations)==1,allocations
  a.locator('#onlineLeave').click()
  assert a.locator('#onlineProfile').is_visible() and a.locator('#olQueueTime').is_hidden()
  quick(a);assert '00:00' in a.locator('#olQueueTime').inner_text()
  quick(b)
  # A second human causes 5s countdown in both browsers; cancel before start.
  for p in [a,b]:
   wait(p,"document.querySelector('#olCount').textContent==='2 / 10 người chơi' && document.querySelector('#olQueueTime').textContent.includes('Bắt đầu sau')",4000)
  b.locator('#onlineLeave').click()
  wait(a,"document.querySelector('#olCount').textContent==='1 / 10 người chơi' && !document.querySelector('#olQueueTime').textContent.includes('Bắt đầu sau')",4000)
  a.locator('#onlineLeave').click()
  a.locator('#onlineCreate').click()
  wait(a,"document.querySelector('#onlineRoomLabel').dataset.code?.length===6")
  assert a.locator('#onlineSeats').is_hidden() and a.locator('#onlineSeats li').count()==0
  assert a.locator('#onlineLeave').inner_text()=='Rời phòng' and a.locator('#olQueueTime').is_hidden()
  assert a.locator('#onlineCopy').is_visible() and a.locator('#onlineStart').is_hidden()
  code=a.locator('#onlineRoomLabel').get_attribute('data-code')
  (b.locator('details.ol-find summary').click() if b.locator('#onlineCode').is_hidden() else None);b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click()
  wait(a,"!document.querySelector('#onlineStart').hidden && !document.querySelector('#onlineStart').disabled")
  assert a.locator('#onlineSeats').is_visible() and a.locator('#onlineSeats li').count()==10
  assert b.locator('#onlineStart').is_hidden()
  b.locator('#onlineLeave').click();wait(a,"document.querySelector('#onlineSeats').hidden")
  a.locator('#onlineLeave').click()
  # Expiry signal test via the actual generated transport class with local fake WS,
  # not a 10-minute wait or changing the production Worker.
  expiry=a.evaluate("""async()=>{const {BonkOnlineClient}=await import('/online/client/bonk-online-client.mjs?v=public-beta-4');
    const old=window.WebSocket;const events=[];let ws;class Fake{constructor(){ws=this}close(){} }window.WebSocket=Fake;
    try{let c=new BonkOnlineClient({baseUrl:location.origin,storage:null,callbacks:{onStatus:s=>events.push(s),onError:x=>events.push(x)}});
      c.session={room:'a'.repeat(32),token:'b'.repeat(64)};c.connect();c.status('waiting');ws.onclose({code:1000,reason:'room_expired'});
      return {phase:c.phase,session:c.session,reconnect:!!c.reconnectTimer,events}
    }finally{window.WebSocket=old}}""")
  assert expiry['phase']=='idle' and expiry['session'] is None and not expiry['reconnect'] and expiry['events'][-1]=='room_expired',expiry
  canceled=a.evaluate("""async()=>{const {BonkOnlineClient}=await import('/online/client/bonk-online-client.mjs?v=public-beta-4');
   const oldFetch=window.fetch,oldSocket=window.WebSocket;let finish,opened=0;
   window.fetch=()=>new Promise(r=>finish=r);window.WebSocket=class{constructor(){opened++}};
   try{const c=new BonkOnlineClient({baseUrl:location.origin,storage:null});const pending=c.create({name:'Cancel',hero:'frontliner'});c.close({forget:true});
    finish({ok:true,json:async()=>({ok:true,room:'a'.repeat(32),token:'b'.repeat(64),code:'ABC234'})});
    const result=await pending;return {result,opened,session:c.session,phase:c.phase};
   }finally{window.fetch=oldFetch;window.WebSocket=oldSocket}}""")
  assert canceled=={'result':None,'opened':0,'session':None,'phase':'idle'},canceled
  # Actual renderer error mapping in an idle waiting panel (synthetic expiry event).
  a.evaluate("""()=>{document.querySelector('#onlineWaiting').hidden=false;document.querySelector('#onlineProfile').hidden=true;window.BonkOnlineRender.error('room_expired')}""")
  assert a.locator('#onlineProfile').is_visible() and 'Hết thời gian chờ' in a.locator('#onlineStatus').inner_text()
  assert not errors and not console,(errors,console)
  print(json.dumps({'quickUI':'PASS','elapsedDisplay':True,'cancelAndReset':True,'twoHumanCountdown':True,'cancelCountdown':True,'privateInviteOnlyThenExpand':True,'expiryTransport':expiry,'cancelPendingCreate':canceled,'allocationRequests':len(allocations),'pageErrors':errors,'consoleErrors':console},ensure_ascii=False))
 finally:browser.close()
