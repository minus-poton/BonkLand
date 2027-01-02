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
   p.locator('#onlineName').fill('Public-0' if not i else '<b id=x>Guest</b>');p.locator('#onlineHero').select_option('jackpot' if i else 'lancer')
   # No screenshots needed for the soak.
  print('PUBLIC LOBBY: no QA field, 22/22 portraits, no offline start/AI/training bootstrap',flush=True)
  a,b=pages
  mapid=os.environ.get('BONK_PUBLIC_TEST_MAP','classic');a.locator(f'#onlineMapChoices input[value="{mapid}"]').check()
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
  assert all(p.evaluate('window.BonkOnlineRender.inspect().mapId')==mapid for p in pages)
  def drive(page):
   page.evaluate("""()=>{clearInterval(window.soakDriver);window.soakFrames=0;requestAnimationFrame(function tick(){window.soakFrames++;requestAnimationFrame(tick)});let i=0;window.soakDriver=setInterval(()=>{if(!onlineFrame||onlineFrame.phase!=='match'||!p||onlineTransport.phase!=='playing')return;const v=onlineFrame.self,foe=onlineFrame.actors.find(q=>q.hp),a=foe?Math.atan2(foe.y-v.y,foe.x-v.x):i*.49;const point={x:clamp(foe?.x??v.x+Math.cos(a)*120,0,6880),y:clamp(foe?.y??v.y+Math.sin(a)*120,0,4640)};onlineTransport.input({x:Math.sign(Math.cos(a)),y:Math.sign(Math.sin(a)),attack:!!foe,point},{newPointer:true});if(i%3===0){if(v.offerId&&v.offer.length)onlineTransport.pick(0);else onlineTransport.command(['Q','E','dash'][Math.floor(i/3)%3],{point})}i++},480)}""")
  for i,page in enumerate(pages):
   page.bring_to_front();page.locator('.arena canvas').click(position={'x':640,'y':300});page.keyboard.down('KeyD' if i==0 else 'KeyA');page.wait_for_timeout(200);page.keyboard.up('KeyD' if i==0 else 'KeyA');page.keyboard.press('KeyQ');page.keyboard.press('Space');drive(page)
  start=time.monotonic();initial=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages];initialWall=[p.evaluate('onlineFrame.wall') for p in pages]
  print(json.dumps({'event':'soak-start','states':initial,'serverWall':initialWall,'allocationFields':[sorted(x[2]) for x in allocations]},ensure_ascii=False),flush=True)
  minute=0;rejoined=False;rejoinProof=None;preFrames=0
  while True:
   states=[p.evaluate('window.BonkOnlineRender.inspect()') for p in pages]
   assert not errors and not [x for x in console if x[1]=='error'] and not failed and all(not x['error'] for x in states),(errors,console,failed,states)
   t=states[0]['time'] or 0
   if t>=45 and not rejoined:
    old=states[1];preFrames=b.evaluate('window.soakFrames||0');b.reload(wait_until='domcontentloaded');wait(b,'window.BonkOnlineRender?.inspect().ready && window.BonkOnlineRender.inspect().time>0',timeout=120000)
    new=b.evaluate('window.BonkOnlineRender.inspect()');assert new['self']==old['self'] and new['time']>=old['time'] and not new['error'],(old,new)
    drive(b);rejoined=True;rejoinProof={'before':old,'after':new,'framesBeforeReload':preFrames};print(json.dumps({'event':'rejoin',**rejoinProof}),flush=True)
   if t>=minute+60:
    minute=int(t//60)*60
    print(json.dumps({'minute':minute//60,'states':states,'frameCallbacks':[a.evaluate('window.soakFrames||0'),preFrames+b.evaluate('window.soakFrames||0')],'serverWall':[p.evaluate('onlineFrame.wall') for p in pages]}),flush=True)
   if all(x['phase']=='ended' for x in states):break
   assert time.monotonic()-start<420,states
   a.wait_for_timeout(650)
  assert all(x['time']==360 for x in states),states
  for p in pages:wait(p,'document.querySelectorAll("#onlineResult tbody tr").length===10')
  final={'result':'PASS full native public Workerd match','elapsedSinceBothDriversStarted':time.monotonic()-start,'initialServerWall':initialWall,'states':states,'serverWall':[p.evaluate('onlineFrame.wall') for p in pages],'rejoin':rejoinProof,'resultRows':[p.locator('#onlineResult tbody tr').count() for p in pages],'frameCallbacks':[a.evaluate('window.soakFrames||0'),preFrames+b.evaluate('window.soakFrames||0')],'pageErrors':errors,'consoleErrors':[x for x in console if x[1]=='error'],'requestFailures':failed,'requests':len(requests),'noQaCredentials':True}
  print(json.dumps(final,indent=2),flush=True)
 finally:
  print('diagnostics',json.dumps({'pageErrors':errors,'console':console[-20:],'failed':failed[-15:]},ensure_ascii=False),flush=True)
  browser.close()
