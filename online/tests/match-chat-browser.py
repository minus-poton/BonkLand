import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[browser.new_context(viewport={'width':1300,'height':960}) for _ in range(2)];pages=[c.new_page() for c in contexts];errors=[];packets=[[],[]];checks=0
 def ok(v,m):
  global checks
  assert v,m
  checks+=1
 def wait(p,pred,timeout=30000):
  end=time.monotonic()+timeout/1000
  while time.monotonic()<end:
   if p.evaluate('()=>('+pred+')'):return
   p.wait_for_timeout(100)
  raise AssertionError('timeout '+pred)
 def capture(ws,i):
  def packet(payload):
   try:packets[i].append(json.loads(payload))
   except:pass
  ws.on('framesent',packet)
 def outgoing(i,kind):return [m for m in packets[i] if m.get('kind')==kind]
 def open_chat(p):
  p.locator('main#matchScreen').focus();p.keyboard.press('Enter');ok(p.locator('#olChatForm').is_visible() and p.evaluate('document.activeElement.id')=='olChatInput','Enter opens and focuses chat')
 def row(p,text):
  r=p.locator('#olChatRecent .ol-chat-row',has_text=text).last;r.wait_for(state='visible',timeout=30000);return r
 try:
  for i,p in enumerate(pages):
   p.on('pageerror',lambda e,i=i:errors.append([i,str(e)]));p.on('websocket',lambda ws,i=i:capture(ws,i))
   r=p.goto(origin+'/',wait_until='domcontentloaded');ok(r.status==200,'production entry');wait(p,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
   ok(p.locator('#olMatchChat').is_hidden(),'no lobby chat')
   p.locator('#onlineName').fill('<b id=x>Khách</b>' if i==0 else 'Bạn');p.locator('#onlineHero').select_option('frontliner' if i==0 else 'jackpot')
  a,b=pages;a.locator('#onlineCreate').click();wait(a,'document.querySelector("#onlineRoomLabel").dataset.code?.length===6');code=a.locator('#onlineRoomLabel').get_attribute('data-code');b.locator('#onlineCode').fill(code);b.locator('#onlineJoin').click();wait(a,'!document.querySelector("#onlineStart").disabled');a.locator('#onlineStart').click()
  for p in pages:wait(p,'window.BonkOnlineRender.inspect().ready&&window.BonkOnlineRender.inspect().time>0',120000)
  ok(a.locator('#olChatOpen').is_visible(),'match chat visible')
  a.locator('main#matchScreen').focus();a.keyboard.down('KeyD');a.wait_for_timeout(150);ok(any(m.get('x')==1 for m in outgoing(0,'input')),'movement command before chat')
  a.keyboard.press('Enter');ok(a.locator('#olChatInput').is_focused() if hasattr(a.locator('#olChatInput'),'is_focused') else a.evaluate('document.activeElement.id==="olChatInput"'),'Enter focuses')
  a.wait_for_timeout(100);ok(outgoing(0,'input')[-1].get('x')==0 and outgoing(0,'input')[-1].get('y')==0 and outgoing(0,'input')[-1].get('attack') is False,'movement neutral')
  before=len([m for m in packets[0] if m.get('kind') in ['input','command']]);a.keyboard.up('KeyD')
  a.keyboard.type('wasdqe123 ');a.mouse.move(600,500);a.locator('.arena canvas').click(position={'x':300,'y':300});a.wait_for_timeout(180)
  ok(len([m for m in packets[0] if m.get('kind') in ['input','command']])==before,'typing/pointer no gameplay commands')
  a.locator('#olChatInput').fill('Tiếng Việt <img id=bad>');a.evaluate("""()=>{const e=document.querySelector('#olChatInput');e.dispatchEvent(new CompositionEvent('compositionstart',{data:'Tiếng',bubbles:true}));e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true,cancelable:true}));e.dispatchEvent(new CompositionEvent('compositionend',{data:'Tiếng Việt',bubbles:true}));e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))}""")
  a.wait_for_timeout(150);ok(not outgoing(0,'chat') and a.locator('#olChatForm').is_visible(),'IME commit Enter does not send')
  a.keyboard.press('Enter');ok(a.locator('#olChatForm').is_hidden(),'next Enter sends and closes')
  r=row(b,'Tiếng Việt <img id=bad>');ok('<b id=x>Khách</b>' in r.inner_text() and r.locator('#bad,#x').count()==0,'name/text literal safe; delivered remotely')
  row(a,'Tiếng Việt <img id=bad>');ok(len(outgoing(0,'chat'))==1,'one chat packet')
  open_chat(a);a.locator('#olChatInput').fill('discard');a.keyboard.press('Escape');ok(a.locator('#olChatForm').is_hidden() and len(outgoing(0,'chat'))==1,'Esc discards')
  a.locator('#matchSettings').click();ok(a.locator('#settings').is_visible(),'settings opens');a.locator('#volume').focus();a.keyboard.press('Enter');ok(a.locator('#olChatForm').is_hidden(),'settings Enter not intercepted');a.locator('#closeSettings').click()
  a.wait_for_timeout(2100);b.locator('#olChatOpen').click();ok(b.evaluate('document.activeElement.id==="olChatInput"'),'visible control opens chat');b.locator('#olChatInput').fill('Chào bạn!');b.locator('#olChatForm button').click();row(a,'Chào bạn!');ok(len(outgoing(1,'chat'))==1,'button/mobile send shared')
  a.screenshot(path='/tmp/bonk-match-chat-native.png')
  a.wait_for_timeout(8100);ok(a.locator('#olChatRecent .ol-chat-row').count()==0,'rows expire')
  open_chat(a);a.locator('#olChatInput').fill('draft');a.on('dialog',lambda d:d.accept());a.locator('#matchMenu').click();wait(a,'!document.querySelector("#onlineLobby").hidden');ok(a.locator('#olMatchChat').is_hidden() and a.locator('#olChatInput').input_value()=='','leave clears draft/history')
  ok(not errors,'no JS errors')
  print(json.dumps({'checks':checks,'chatPackets':[len(outgoing(i,'chat')) for i in [0,1]],'pageErrors':errors,'notes':'Actual production entry Chromium two clients, IME event fixture + real Enter, input packet audit, escape, dialog, expiry.'},ensure_ascii=False),flush=True)
 finally:browser.close()
