from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,functools,json,os,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'online/.qa-build/compact-lobby-final').resolve()
out=Path(sys.argv[2] if len(sys.argv)>2 else 'online/.qa-build/compact-proof-final').resolve()
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
s=S(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
report=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 for w,h,m in [(1280,720,False),(360,800,True)]:
  for method,button in [('quick','onlineQuick'),('create','onlineCreate'),('join','onlineJoin')]:
   p=b.new_page(viewport={'width':w,'height':h},is_mobile=m,has_touch=m)
   seen=[]
   def intercept(route):
    if route.request.method=='POST':
     seen.append({'url':route.request.url,'packet':route.request.post_data_json})
    route.fulfill(status=400,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type'},body='{"ok":false,"code":"invalid_code"}')
   p.route('http://127.0.0.1:8765/api/**',intercept)
   p.goto('http://127.0.0.1:'+str(s.server_port),wait_until='domcontentloaded')
   p.wait_for_function("()=>document.querySelectorAll('#olHeroes button').length===11")
   p.locator('#onlineName').fill('Audit')
   p.locator('#olHeroes button').filter(has_text='Druid').click()
   if m and method!='quick':p.locator('#olRoomToggle').click()
   if method=='join':p.locator('#onlineCode').fill('ABC234')
   p.locator('#'+button).click()
   p.wait_for_timeout(500)
   assert len(seen)==1,(w,method,seen)
   expected={'name':'Audit','hero':'druid'}
   if method=='join':expected['code']='ABC234'
   assert seen[0]['url'].endswith('/api/'+method) and seen[0]['packet']==expected,(w,method,seen)
   report.append({'viewport':[w,h],'method':method,'request':seen[0],'realAllocation':False})
   p.close()
 b.close()
s.shutdown();(out/'actions.json').write_text(json.dumps(report,indent=2));print('PASS 6/6 actual button request payloads; intercepted locally, no allocation')
