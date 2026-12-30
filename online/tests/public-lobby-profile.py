import http.server,threading,os,json,time,sys
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist').resolve();os.chdir(root)
headers={}
for l in Path('_headers').read_text().splitlines()[1:]:
 if not l.startswith('  '):break
 k,v=l.strip().split(': ',1);headers[k]=v
class H(http.server.SimpleHTTPRequestHandler):
 def end_headers(self):
  for k,v in headers.items():self.send_header(k,v)
  super().end_headers()
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 page=browser.new_page(viewport={'width':1300,'height':960})
 requests=[];errors=[];start=time.monotonic()
 page.on('request',lambda r:requests.append({'url':r.url,'type':r.resource_type,'at_ms':round((time.monotonic()-start)*1000)}))
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(origin+'/',wait_until='domcontentloaded')
 for _ in range(250):
  if page.evaluate('()=>document.querySelectorAll("#olHeroes canvas").length===11 && Array.from(document.querySelectorAll("#olHeroes canvas")).every(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>=24))'):break
  page.wait_for_timeout(100)
 else:raise RuntimeError('portraits not ready')
 ready=round((time.monotonic()-start)*1000);page.wait_for_timeout(800)
 rows={}
 for r in requests:
  if not r['url'].startswith(origin):continue
  path=unquote(urlsplit(r['url']).path).lstrip('/') or 'index.html'
  f=root/path
  if f.is_file(): rows[path]={'path':path,'bytes':f.stat().st_size,'type':r['type'],'first_ms':r['at_ms']}
 by={}
 for r in rows.values(): 
  k=r['type'];by.setdefault(k,{'count':0,'bytes':0});by[k]['count']+=1;by[k]['bytes']+=r['bytes']
 result={'ready_ms_cloud_local':ready,'requests':len(requests),'unique_files':len(rows),'bytes':sum(x['bytes'] for x in rows.values()),'types':by,'largest':sorted(rows.values(),key=lambda x:-x['bytes'])[:25],'files':list(rows.values()),'errors':errors,'note':'Cold Chromium local static root, uncompressed encoded file bytes, not WAN or hardware FPS; no match or API calls.'}
 print(json.dumps(result,indent=2,ensure_ascii=False))
 browser.close()
srv.shutdown()
