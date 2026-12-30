from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading, json, os, sys
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=sys.argv[1]));threading.Thread(target=server.serve_forever,daemon=True).start()
cases=json.load(open(sys.argv[2]))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or '/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-gpu','--mute-audio'])
 p=b.new_page(viewport={'width':1300,'height':960});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',wait_until='domcontentloaded');p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  result=p.evaluate('''async cases=>{
   const first=cases[0];await BonkOnlineRender.boot({map:first.map,roster:cases.filter((_,i)=>i%4===0).map(c=>({...c.roster[0],id:'load'+c.hero})),self:'f0'});cancelAnimationFrame(onlineRenderId);
   const oldFrame=onlinePlaybackFrame,oldDispatch=onlineDispatchEvent;let arrival=0,cues=[];
   onlinePlaybackFrame=(f,ignored,events)=>oldFrame(f,arrival,events);
   onlineDispatchEvent=(e,q)=>{if(e.actor==='f0'&&onlineActionCueKinds.has(e.kind))cues.push({seq:e.seq,at:e.at,time,act:q.act,x:q.x,y:q.y,ex:e.x,ey:e.y,kind:e.kind});oldDispatch(e,q)};
   const results=[];
   for(const c of cases){
    onlineActors.clear();onlineProjectiles.clear();onlineFrame=onlinePrevious=null;onlineEventSeq=0;onlineRenderError=null;onlinePlaybackReset();resetVfx();onlineLastRender=0;onlineRoster=new Map(c.roster.map(r=>[r.id,r]));tiles.set(c.map.terrain);mapTerrain();cues=[];
    let i=0,frames=0;
    for(let ms=40;ms<c.frames.at(-1).arrival+180;ms+=1000/120){
     while(i<c.frames.length&&c.frames[i].arrival<=ms){const f=c.frames[i++];arrival=f.arrival;BonkOnlineRender.state(f.f,f.events)}if(!i)continue;
     onlinePaint(ms);cancelAnimationFrame(onlineRenderId);if(onlineRenderError)throw onlineRenderError;frames++;
    }
    const restored=c.lost.filter(seq=>cues.some(e=>seq===e.seq)).length;
    results.push({hero:c.hero,phase:c.phase,frames,lost:c.lost.length,restored,early:cues.filter(e=>e.time+1e-6<e.at).length,wrongPosition:cues.filter(e=>Math.abs(e.x-e.ex)>.001||Math.abs(e.y-e.ey)>.001).length,duplicates:cues.length-new Set(cues.map(e=>e.seq)).size});
   }
   onlinePlaybackFrame=oldFrame;onlineDispatchEvent=oldDispatch;return results;
  }''',cases)
  print(json.dumps({'native':result,'errors':errors}))
  assert not errors and all(c['lost']==c['restored'] and not c['early'] and not c['wrongPosition'] and not c['duplicates'] for c in result),result
 finally:b.close();server.shutdown()
