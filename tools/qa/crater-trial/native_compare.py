import argparse, functools, json, os, pathlib, statistics, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser(); p.add_argument('base'); p.add_argument('trial'); p.add_argument('--out',required=True); p.add_argument('--seconds',type=float,default=4); args=p.parse_args()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass

def serve(root):
 s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(pathlib.Path(root).resolve())))
 s.request_queue_size=128; threading.Thread(target=s.serve_forever,daemon=True).start(); return s

def percentile(a,p):
 a=sorted(a); return a[min(len(a)-1,max(0,int((len(a)-1)*p+.999999)))] if a else None

def choose(page,mapid):
 page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click();page.locator('label:has(input[name="arenaMap"][value="'+mapid+'"])').click();
 start=time.perf_counter(); page.click('#heroConfirm');page.wait_for_function('ready&&time>.2',timeout=120000)
 return (time.perf_counter()-start)*1000

def leave(page):
 page.click('#matchMenu')
 if not page.locator('#modeScreen').is_visible(): page.click('#matchMenu')
 page.locator('#modeScreen').wait_for(state='visible',timeout=15000)

frame_probe='''async seconds=>{
 setEffects(0);resetGame(10991);let frames=[],cpu=[],state=[];
 await new Promise(resolve=>{let first,last;function sample(t){if(first===undefined)first=last=t;else{frames.push(t-last);last=t;state.push([time,matchWall]);}if(t-first>=seconds*1000)resolve();else requestAnimationFrame(sample)}requestAnimationFrame(sample)})
 if(pause||units.length!==10||units.some(q=>![q.hp,q.x,q.y,q.stamina].every(Number.isFinite)))throw Error('invalid active match')
 return {frames,state,stats:{time,matchWall,terrain:crater.on,units:units.length,objects:wild.targets().length,loot:loot.length,width:c.width,height:c.height,spikes:items.filter(o=>o.kind===2).length,renderMode:effectsMode}};
}'''

servers={k:serve(v) for k,v in [('BASE',args.base),('TRIAL',args.trial)]}; results=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--disable-dev-shm-usage'])
  for label,mapid in [('BASE','crater'),('TRIAL','crater'),('TRIAL','crater'),('BASE','crater'),('BASE','classic'),('TRIAL','classic')]:
   page=b.new_page(viewport={'width':1280,'height':800},device_scale_factor=1);page.set_default_timeout(120000); errors=[]; bad=[];fail=[]
   page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None);page.on('requestfailed',lambda r:fail.append([r.failure,r.url]))
   page.goto('http://127.0.0.1:%d/'%servers[label].server_port,wait_until='domcontentloaded')
   ready_ms=choose(page,mapid);sample=page.evaluate(frame_probe,args.seconds); frames=sample.pop('frames');state=sample.pop('state')
   stats=sample['stats'];assert stats['terrain']==(mapid=='crater') and stats['renderMode']==0,(label,mapid,stats)
   out={'label':label,'map':mapid,'ready_ms':round(ready_ms,2),'frame_count':len(frames),'fps':len(frames)*1000/sum(frames),'p50_ms':statistics.median(frames),'p95_ms':percentile(frames,.95),'max_ms':max(frames),'max_debt_ms':max((w-t)*1000 for t,w in state),**stats,'js_errors':errors,'http_errors':bad,'failed_requests':fail}
   assert not errors,(label,mapid,errors);
   if label=='TRIAL' and mapid=='crater':assert not stats['spikes'],stats
   if label=='TRIAL' and mapid=='classic':
    leave(page);ready2=choose(page,'crater');page.wait_for_function('ready&&crater.on&&time>1');out['switch_crater_ms']=round(ready2,2);leave(page);ready3=choose(page,'classic');page.wait_for_function('ready&&!crater.on&&time>1');out['switch_classic_ms']=round(ready3,2);assert not errors,errors
   results.append(out);print(json.dumps(out,ensure_ascii=False),flush=True);pathlib.Path(args.out).write_text(json.dumps(results,ensure_ascii=False,indent=2));page.close()
  b.close()
finally:
 for s in servers.values():s.shutdown();s.server_close()
