import json,sys,os,time
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:];url=origin+'/online-play.html?server='+worker
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 contexts=[b.new_context(viewport={'width':1200,'height':900}) for _ in range(2)]
 pages=[c.new_page() for c in contexts];errors=[];console=[]
 def drive(p):
  p.evaluate("""()=>{clearInterval(window.soakDriver);let i=0;window.soakDriver=setInterval(()=>{if(!onlineFrame||onlineFrame.phase!=='match'||!p||onlineTransport.phase!=='playing')return;const v=onlineFrame.self,foe=onlineFrame.actors.find(q=>q.hp),a=foe?Math.atan2(foe.y-v.y,foe.x-v.x):i*.49;const x=foe?.x??v.x+Math.cos(a)*120,y=foe?.y??v.y+Math.sin(a)*120;const point={x:clamp(x,0,6880),y:clamp(y,0,4640)};onlineTransport.input({x:Math.sign(Math.cos(a)),y:Math.sign(Math.sin(a)),attack:!!foe,point},{newPointer:true});if(i%3===0){if(v.offerId&&v.offer.length)onlineTransport.pick(0);else onlineTransport.command(['Q','E','dash'][Math.floor(i/3)%3],{point})}i++},480)}""")
 try:
  for i,p in enumerate(pages):
   p.on('pageerror',lambda e,i=i:errors.append([i,str(e)]))
   p.on('console',lambda m,i=i:console.append([i,m.text]) if m.type=='error' else None)
   p.goto(url,wait_until='domcontentloaded');p.wait_for_function('window.BonkOnlineRender&&document.querySelector("#onlineHero").options.length===11')
   p.locator('#onlineName').fill('Soak-'+str(i));p.locator('#onlineQa').fill('local');p.locator('#onlineHero').select_option('poker-man' if i else 'lancer')
  a,c=pages;a.locator('#onlineCreate').click();a.wait_for_function('document.querySelector("#onlineRoomLabel").dataset.code?.length===6')
  c.locator('#onlineCode').fill(a.locator('#onlineRoomLabel').get_attribute('data-code'));c.locator('#onlineJoin').click();a.wait_for_function('!document.querySelector("#onlineStart").disabled');a.locator('#onlineStart').click()
  for p in pages:p.wait_for_function('window.BonkOnlineRender.inspect().time>=0 && window.BonkOnlineRender.inspect().phase==="match"',timeout=120000);drive(p)
  start=time.monotonic();systems=[p.evaluate('BonkOnlineRender.inspect()') for p in pages];last=0;rejoin=False
  while True:
   states=[p.evaluate('BonkOnlineRender.inspect()') for p in pages]
   assert not errors and not console and all(not s['error'] for s in states),[errors,console,states]
   timeNow=states[0]['time'] or 0
   if timeNow>45 and not rejoin:
    before=states[1];c.reload(wait_until='domcontentloaded');c.wait_for_function('window.BonkOnlineRender?.inspect().phase==="match"',timeout=120000);after=c.evaluate('BonkOnlineRender.inspect()');assert before['self']==after['self'] and after['time']>before['time'];drive(c);rejoin=True
   if timeNow>=last+60:
    last=int(timeNow/60)*60;print(json.dumps({'minute':last//60,'states':states}),flush=True)
   if all(s['phase']=='ended' for s in states):break
   assert time.monotonic()-start<420,states
   a.wait_for_timeout(650)
  assert all(s['time']==360 for s in states),states
  assert all(p.locator('#onlineResult').is_visible() and p.locator('#onlineResult li').count()==10 for p in pages)
  print(json.dumps({'result':'PASS actual native renderer + local Workerd full 6-minute match','elapsed':time.monotonic()-start,'states':states,'rejoin':rejoin,'errors':errors,'consoleErrors':console},indent=2),flush=True)
 finally:b.close()
