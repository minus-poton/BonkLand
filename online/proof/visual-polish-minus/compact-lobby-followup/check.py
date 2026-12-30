from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,functools,json,sys,os
root=Path(sys.argv[1] if len(sys.argv)>1 else 'online/.qa-build/compact-lobby-final').resolve()
out=Path(sys.argv[2] if len(sys.argv)>2 else 'online/.qa-build/compact-proof-final').resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
class QuietServer(http.server.ThreadingHTTPServer):
 def handle_error(self,*args):pass
server=QuietServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 for w,h,mobile in [(1920,900,False),(1280,720,False),(1024,600,False),(768,1024,True),(360,800,True),(390,844,True),(800,360,True)]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=mobile,has_touch=mobile)
  errors=[];p.on('pageerror',lambda error:errors.append(str(error)))
  p.goto('http://127.0.0.1:'+str(server.server_port),wait_until='domcontentloaded')
  p.wait_for_function("()=>document.querySelectorAll('#olHeroes button').length===11",timeout=30000)
  p.wait_for_function("()=>[...document.querySelectorAll('#olSelectedSkills img')].every(i=>i.complete&&i.naturalWidth>0)")
  p.wait_for_timeout(200)
  def geometry():
   return p.evaluate("""()=>{const r=id=>{const e=document.getElementById(id),b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom,right:b.right,scrollH:e.scrollHeight,clientH:e.clientHeight}};return {vw:innerWidth,vh:innerHeight,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,quick:r('onlineQuick'),name:r('onlineName'),code:r('onlineCode'),create:r('onlineCreate'),join:r('onlineJoin'),picker:r('olPickerPane'),roster:r('olRosterPane'),profile:r('onlineProfile')}}""")
  g=geometry();print(w,h,g['quick'],g['docH'],flush=True)
  assert g['docW']<=w,(w,g)
  assert g['quick']['y']>=0 and g['quick']['bottom']<=h+1 and g['quick']['right']<=w+1,(w,g)
  assert g['name']['w']>=65 and g['quick']['w']>=75,(w,g)
  p.screenshot(path=str(out/f'{w}x{h}-roster.png'))
  if mobile:
   assert p.locator('#olRosterPane').is_visible() and not p.locator('#olPickerPane').is_visible()
   assert len(p.locator('#olHeroes button:visible').all())==11
   p.locator('#olHeroes button').filter(has_text='Druid').click()
   assert 'Druid' in p.locator('#olSelectedName').inner_text()
   assert 'Xạ thủ' in p.locator('#olSelectedRole').inner_text()
   p.locator('#olProfileTab').click()
   assert p.locator('#olPickerPane').is_visible() and not p.locator('#olRosterPane').is_visible()
   assert p.locator('#onlineHero').input_value()=='druid'
   p.locator('#olForms [data-preview="bear"]').click()
   assert 'Bụi Gai Kéo' in p.locator('#olSkills').inner_text()
   p.locator('#olRosterTab').click()
   p.locator('#olHeroes button').filter(has_text='Jungle Front').click()
   p.locator('#olProfileTab').click()
   assert 'Địa chấn' in p.locator('#olSkills').inner_text()
   assert geometry()['quick']['bottom']<=h+1
   p.screenshot(path=str(out/f'{w}x{h}-profile.png'))
   p.locator('#olRoomToggle').click()
   assert p.locator('#onlineCreate').is_visible() and p.locator('#onlineJoin').is_visible() and p.locator('#onlineCode').is_visible()
   rg=geometry();assert rg['quick']['bottom']<=h+1 and rg['join']['bottom']<=h+1 and rg['code']['right']<=w+1 and rg['docW']<=w,(w,rg)
   p.locator('#onlineCode').fill('ABC234')
   assert p.locator('#onlineCode').input_value()=='ABC234'
   p.screenshot(path=str(out/f'{w}x{h}-room.png'))
   p.locator('#olRoomToggle').click()
   assert not p.locator('#onlineCode').is_visible() and p.locator('#onlineQuick').is_visible()
  else:
   assert p.locator('#olPickerPane').is_visible() and p.locator('#olRosterPane').is_visible()
   assert p.locator('#onlineCreate').is_visible() and p.locator('#onlineJoin').is_visible()
   assert g['code']['right']<=w and g['join']['right']<=w
   rg=None
  heroes=p.evaluate("""()=>HERO_LIST.map(h=>{
   const btn=[...document.querySelectorAll('#olHeroes button')].find(b=>b.querySelector('strong').textContent===h.name);btn.click();
   const expected=[h.skills[0],h.suitForms?.[0]?.eSkill||h.skills[1]];
   const data=[...document.querySelectorAll('#olSkills .ol-skill')].map(e=>({name:e.querySelector('strong').textContent,desc:e.querySelector('p').textContent,icon:e.querySelector('img')?.getAttribute('src')}));
   const role=({Frontliner:'Đấu sĩ',Marksman:'Xạ thủ',Assassin:'Sát thủ'})[h.label]||h.label;
   return {id:h.id,ok:btn.innerText.includes(role)&&document.querySelector('#olRole').textContent.includes(role)&&data.every((s,i)=>s.name===expected[i].name&&s.desc===expected[i].hint&&s.icon===expected[i].icon)&&data.length===2}
  })""")
  assert all(a['ok'] for a in heroes),(w,heroes)
  assert not errors,errors
  report[f'{w}x{h}']={'geometry':g,'roomGeometry':rg,'heroChecks':heroes,'pageErrors':errors}
  p.close()
 b.close()
server.shutdown()
(out/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASS 7 sizes; 77 class and Q/E panels; visible real CTA, mobile pane/room controls, no horizontal overflow/page errors')
