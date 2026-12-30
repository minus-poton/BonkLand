from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,functools,json
root=Path('online/.qa-build/hero-panel-release').resolve()
out=Path('online/.qa-build/hero-proof').resolve()
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('BONK_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 for w,h in [(1280,720),(1920,900),(360,800)]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=w==360,has_touch=w==360)
  errors=[];p.on('pageerror',lambda error:errors.append(str(error)))
  p.goto('http://127.0.0.1:'+str(server.server_port),wait_until='domcontentloaded')
  p.wait_for_function("()=>document.querySelectorAll('#olHeroes button').length===11",timeout=30000)
  p.wait_for_function("()=>[...document.querySelectorAll('#olSkills img')].every(i=>i.complete&&i.naturalWidth>0)")
  if w==360:p.locator('#olDetailToggle').click()
  results=p.evaluate("""()=>HERO_LIST.map(h=>{
   const btn=[...document.querySelectorAll('#olHeroes button')].find(b=>b.querySelector('strong').textContent===h.name);
   btn.click();
   const suffix=h.suitForms?.length?h.suitForms[0].eSkill:null;
   const skills=[...document.querySelectorAll('#olSkills .ol-skill')].map(e=>({name:e.querySelector('strong').textContent,desc:e.querySelector('p').textContent,slot:e.querySelector('small').textContent,icon:e.querySelector('img')?.getAttribute('src')}));
   const want=[h.skills[0],suffix||h.skills[1]];
   const labels={Frontliner:'Đấu sĩ',Marksman:'Xạ thủ',Assassin:'Sát thủ'};
   const role=labels[h.label]||h.label;
   return {id:h.id,role,card:btn.innerText,ok:btn.innerText.includes(role)&&document.querySelector('#olRole').textContent.includes(role)&&document.querySelector('#olStats').textContent.includes(String(h.hp))&&skills.every((s,i)=>s.name===want[i].name&&s.desc===want[i].hint&&s.icon===want[i].icon&&s.slot.includes(want[i].passiveSlot?'Nội tại':i===0?'Q':'E'))&&skills.length===2,skills}
  })""")
  assert all(a['ok'] for a in results),results
  p.wait_for_function("()=>[...document.querySelectorAll('#olSkills img')].every(i=>i.complete&&i.naturalWidth>0)")
  dfs=p.evaluate("""()=>['bear','wolf','poison'].map(id=>{
   const hero=heroClasses.druid;document.querySelector('#onlineHero').value='druid';document.querySelector('#onlineHero').dispatchEvent(new Event('change'));document.querySelector('[data-preview="'+id+'"]').click();
   const branch=hero.passives.find(p=>p.branch===id),form=hero.forms[id]||hero;
   const names=[...document.querySelectorAll('#olSkills strong')].map(e=>e.textContent);
   return {id,ok:document.querySelector('#onlineHero').value==='druid'&&names.every((n,i)=>n===form.skills[i].name)&&document.querySelector('#olForms').textContent.includes(branch.desc),names}
  })""")
  assert all(a['ok'] for a in dfs),dfs
  suits=p.evaluate("""()=>heroClasses['poker-man'].suitForms.map(s=>{
   document.querySelector('#onlineHero').value='poker-man';document.querySelector('#onlineHero').dispatchEvent(new Event('change'));document.querySelector('[data-preview="'+s.id+'"]').click();
   return {id:s.id,ok:document.querySelector('#onlineHero').value==='poker-man'&&document.querySelectorAll('#olSkills strong')[1].textContent===s.eSkill.name&&document.querySelector('#olStats').textContent.includes(s.stamina+' vạch')}
  })""")
  assert all(a['ok'] for a in suits),suits
  filter=p.evaluate("""()=>[...document.querySelectorAll('#olHeroFilters button')].map(btn=>{btn.click();return {filter:btn.dataset.filter,visible:[...document.querySelectorAll('#olHeroes button:not([hidden])')].map(b=>b.querySelector('strong').textContent),selected:document.querySelector('#onlineHero').value}})""")
  assert len(filter[0]['visible'])==11 and len(filter[-1]['visible'])==2,filter
  p.locator('#olHeroFilters [data-filter="all"]').click()
  p.locator('#onlineHero').select_option('frontliner')
  p.wait_for_function("()=>[...document.querySelectorAll('#olSkills img')].every(i=>i.complete&&i.naturalWidth>0)")
  p.wait_for_timeout(500)
  sizes=p.evaluate("""()=>({vw:innerWidth,doc:document.documentElement.scrollWidth,form:document.querySelector('#onlineProfile').scrollWidth,button:document.querySelector('#onlineQuick').getBoundingClientRect().toJSON(),stats:document.querySelector('#olStats').getBoundingClientRect().toJSON()})""")
  assert sizes['doc']<=w,(w,sizes)
  assert not errors,errors
  p.evaluate('scrollTo(0,0)')
  p.screenshot(path=str(out/f'{w}x{h}-expanded.png'),full_page=True)
  if w==360:
   p.locator('#olDetailToggle').click()
   p.evaluate('scrollTo(0,0)')
   p.screenshot(path=str(out/'360x800-compact.png'),full_page=True)
   p.locator('#olJumpPlay').click()
   quick=p.locator('#onlineQuick').bounding_box()
   assert quick['y']>=0 and quick['y']+quick['height']<=h,quick
   assert p.locator('#onlineQuick').evaluate('e=>document.activeElement===e')
   sizes['jumpPlay']=quick
  report[str(w)]={'heroes':results,'branches':dfs,'suits':suits,'filters':filter,'geometry':sizes,'pageErrors':errors}
  p.close()
 b.close()
server.shutdown()
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASS 33 hero panels, 9 branches, 12 suit previews, 15 role filters + mobile jump; no page errors / horizontal document overflow')
