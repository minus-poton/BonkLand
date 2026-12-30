import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
 ctx=browser.new_context(viewport={'width':1366,'height':768});p=ctx.new_page()
 mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);q=mobile.new_page()
 errors=[];checks=0;layouts=[]
 def ok(v,m):
  global checks
  assert v,m
  checks+=1
 def wait(page,pred,timeout=30000):
  end=time.monotonic()+timeout/1000
  while time.monotonic()<end:
   if page.evaluate('()=>('+pred+')'):return
   page.wait_for_timeout(100)
  raise AssertionError('timeout '+pred)
 def init(page):
  page.on('pageerror',lambda e:errors.append(str(e)))
  r=page.goto(origin+'/',wait_until='domcontentloaded');ok(r.status==200,'actual production entry')
  wait(page,'window.BonkOnlineRender && document.querySelectorAll("#olHeroes button").length===11')
 def layout(page,w,h,mobile=False):
  page.set_viewport_size({'width':w,'height':h})
  page.wait_for_timeout(150)
  r=page.evaluate("""()=>{const box=id=>{const x=document.getElementById(id).getBoundingClientRect();return {left:x.left,top:x.top,right:x.right,bottom:x.bottom,width:x.width,height:x.height}};return {viewport:[innerWidth,innerHeight],scrollWidth:document.documentElement.scrollWidth,settings:box('onlineLobbySettings'),audio:box('onlineLobbyAudio'),title:box('onlineTitle'),quick:box('onlineQuick'),pane:box('olRosterPane')}}""")
  for k in ['settings','audio','title','quick']:
   b=r[k];ok(b['left']>=-1 and b['top']>=-1 and b['right']<=r['viewport'][0]+1 and b['bottom']<=r['viewport'][1]+1,k+' in viewport '+str(r))
  ok(r['scrollWidth']<=r['viewport'][0]+1,'no horizontal scroll')
  if mobile:
   ok(r['settings']['height']>=44 and r['audio']['height']>=44,'touch targets')
   ok(r['pane']['bottom']<=r['quick']['top']+3,'roster not hidden behind fixed footer')
  layouts.append([w,h,r])
 def prefs(page):
  return page.evaluate("""()=>({sound:sfxState(),music:musicVolume,graphics:effectsMode,stored:JSON.parse(localStorage.getItem('bonkland.audio')||'null')})""")
 def setting(page,selector='#onlineLobbySettings'):
  page.locator(selector).click();ok(page.locator('#settings').is_visible(),'settings opened')
 def close(page,source=None):
  page.locator('#closeSettings').click();ok(not page.locator('#settings').is_visible(),'settings closed')
  if source:ok(page.evaluate('document.activeElement.id')==source,'focus restored')
 try:
  init(p);init(q)
  layout(p,1366,768);layout(q,390,844,True);layout(q,320,568,True);layout(q,844,390,True);layout(q,390,844,True)
  p.screenshot(path='/tmp/bonk-lobby-settings-desktop.png');q.screenshot(path='/tmp/bonk-lobby-settings-mobile.png')
  p.locator('#onlineLobbyAudio').click();ok(prefs(p)['sound']['muted'] and prefs(p)['stored']['muted'],'lobby mute persisted')
  ok(p.locator('#onlineLobbyAudio').get_attribute('aria-pressed')=='true' and p.locator('#onlineLobbyAudioLabel').inner_text()=='Đã tắt','visible mute status')
  setting(p);ok(p.locator('#muteSound').is_checked(),'dialog sees lobby mute')
  p.locator('#volume').evaluate("(e)=>{e.value='37';e.dispatchEvent(new Event('input',{bubbles:true}))}")
  p.locator('#musicVolume').evaluate("(e)=>{e.value='40';e.dispatchEvent(new Event('input',{bubbles:true}))}")
  p.locator('#graphics').select_option('2')
  a=prefs(p);ok(abs(a['sound']['volume']-.37)<.001 and not a['sound']['muted'] and abs(a['music']-.40)<.001 and a['graphics']==2,'shared settings values')
  ok(p.locator('#onlineLobbyAudio').get_attribute('aria-pressed')=='false','volume slider updates lobby control')
  close(p,'onlineLobbySettings');p.locator('#onlineLobbyAudio').click()
  p.reload(wait_until='domcontentloaded');wait(p,'window.BonkOnlineRender&&document.querySelectorAll("#olHeroes button").length===11')
  a=prefs(p);ok(a['sound']['muted'] and abs(a['sound']['volume']-.37)<.001 and abs(a['music']-.40)<.001 and a['graphics']==2,'audio and FX persisted after reload')
  ok(p.locator('#onlineLobbyAudio').get_attribute('aria-pressed')=='true' and p.locator('#audioToggle').get_attribute('aria-pressed')=='true','initial sync both controls')
  setting(q);ok(q.locator('#settings').bounding_box()['width']<=390,'mobile dialog fits');close(q,'onlineLobbySettings');q.locator('#onlineLobbyAudio').tap();ok(prefs(q)['sound']['muted'],'mobile tap toggles mute');q.locator('#onlineLobbyAudio').tap();ok(not prefs(q)['sound']['muted'],'mobile tap unmute')
  print('lobby settings+persist+mobile controls pass',flush=True);p.locator('#onlineName').fill('Cài Đặt');p.locator('#onlineHero').select_option('frontliner');q.locator('#onlineName').fill('Bạn');q.locator('#olHeroes button',has_text='Jackpot').tap()
  p.locator('#onlineCreate').click();wait(p,'document.querySelector("#onlineRoomLabel").dataset.code?.length===6');code=p.locator('#onlineRoomLabel').get_attribute('data-code');ok(p.locator('#onlineLobbySettings').is_visible() and p.locator('#onlineLobbyAudio').is_visible(),'waiting room controls visible')
  q.locator('#olRoomToggle').tap();q.locator('#onlineCode').fill(code);q.locator('#onlineJoin').tap();wait(p,'!document.querySelector("#onlineStart").disabled');p.locator('#onlineStart').click();print('room started',flush=True)
  for page in [p,q]:wait(page,'window.BonkOnlineRender.inspect().ready && window.BonkOnlineRender.inspect().time>0',120000)
  ok(prefs(p)['sound']['muted'] and p.locator('#audioToggle').get_attribute('aria-pressed')=='true','match begins muted')
  setting(p,'#matchSettings');ok(p.locator('#muteSound').is_checked(),'match settings shares mute');close(p)
  p.locator('#audioToggle').click();ok(not prefs(p)['sound']['muted'] and p.locator('#onlineLobbyAudio').get_attribute('aria-pressed')=='false','match toggle sync')
  p.on('dialog',lambda d:d.accept());p.locator('#matchMenu').click();wait(p,'!document.querySelector("#onlineLobby").hidden')
  ok(p.locator('#onlineLobbyAudio').is_visible() and p.locator('#onlineLobbyAudio').get_attribute('aria-pressed')=='false','return lobby retains state')
  ok(not errors,'no page errors')
  print(json.dumps({'checks':checks,'layouts':layouts,'pageErrors':errors,'notes':'Actual generated production entry, PC/mobile viewport and real local match; audio preference/gain state, no audio listening.'},ensure_ascii=False),flush=True)
 finally:
  browser.close()
