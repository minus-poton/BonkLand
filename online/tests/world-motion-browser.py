from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import threading,json,sys,time,statistics,math
root=Path(sys.argv[1])
cases=json.loads(Path(sys.argv[2]).read_text())
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
servers=[ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))]
for s in servers:threading.Thread(target=s.serve_forever,daemon=True).start()
allresults={};errors=[]
with sync_playwright() as w:
 br=w.chromium.launch(executable_path='/tmp/bonk-browser/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--mute-audio'])
 try:
  for mode,s in zip(['candidate'],servers):
   pg=br.new_page(viewport={'width':1200,'height':900})
   pg.on('pageerror',lambda e:errors.append([mode,str(e)]))
   pg.goto(f'http://127.0.0.1:{s.server_port}/',wait_until='domcontentloaded')
   pg.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11',timeout=45000)
   data=pg.evaluate("""async cases=>{
     const first=cases[0];await BonkOnlineRender.boot({map:first.map,roster:first.roster,self:'f0'});cancelAnimationFrame(onlineRenderId);
     const originalFrame=onlinePlaybackFrame,originalItems=drawItems,originalArt=ArenaItems.draw;
     const result=[];let arrival=0,ms=0,drawn=[],bladeDrawn=[];
     onlinePlaybackFrame=(f,ignored,e)=>originalFrame(f,arrival,e);
     drawItems=()=>{for(const m of items)if(m.kind===3&&inView(m,50))drawn.push({ms,x:m.x,y:m.y,age:m.age??null,air:!!m.air,speed:m.speed??null,primed:!!m.primed,flight:m.flight??null,visibleY:m.air?m.y-18-Math.sin(Math.PI*Math.min(1,m.age/m.flight))*68:m.y-18});originalItems()};
     ArenaItems.draw=(ctx,icons,id,event,x,y,t,opt)=>{if(id==='sword'&&event==='active'&&t>=0)bladeDrawn.push({ms,x,y,travel:opt.travel,angle:opt.angle});return originalArt(ctx,icons,id,event,x,y,t,opt)};
     for(const c of cases)for(const timing of ['regular','jitter']){
      onlineActors.clear();onlineProjectiles.clear();onlineFrame=onlinePrevious=null;onlineEventSeq=0;onlineRenderError=null;onlinePlaybackReset();resetVfx();onlineLastRender=0;onlineRoster=new Map(c.roster.map(r=>[r.id,r]));drawn=[];bladeDrawn=[];
      let i=0,peak=0;const pattern=[0,12,-9,17,-11,8,-4,10],frames=c.frames.map((f,j)=>({...f,arrival:f.arrival+40+(timing==='jitter'?pattern[j%pattern.length]:0)}));
      let noGhost=true,restore=true,rawUnchanged=true;const snapshots=JSON.stringify(frames);
      for(ms=0;ms<1550;ms+=1000/120){
       while(i<frames.length&&frames[i].arrival<=ms){const v=frames[i++];arrival=v.arrival;BonkOnlineRender.state(v.f,v.events)}
       if(!i)continue;
       const before=drawn.length,beforeBlade=bladeDrawn.length;
       const begin=performance.now();onlinePaint(ms);cancelAnimationFrame(onlineRenderId);peak=Math.max(peak,performance.now()-begin);
       if(onlineRenderError)throw onlineRenderError;
       if(!onlineFrame.items.some(v=>v.kind===3)&&drawn.length!==before)noGhost=false;
       if(!onlineFrame.blades.length&&bladeDrawn.length!==beforeBlade)noGhost=false;
       restore&&=JSON.stringify(items)===JSON.stringify(onlineFrame.items);
      }
      rawUnchanged=JSON.stringify(frames)===snapshots;
      result.push({kind:c.kind,timing,drawn,bladeDrawn,peakSubmissionMs:peak,noGhost,restore,rawUnchanged,rendererError:onlineRenderError?.message??null});
     }
     onlinePlaybackFrame=originalFrame;drawItems=originalItems;ArenaItems.draw=originalArt;
     return result;
    }""",cases)
   allresults[mode]=data;print(mode,[(r['kind'],r['timing'],len(r['drawn']),len(r['bladeDrawn'])) for r in data],flush=True)
   pg.close()
 finally:br.close();[s.shutdown() for s in servers]
result={'native':allresults,'errors':errors}
for mode,data in allresults.items():
 for row in data:
  vals=[p for p in row['drawn'] if p['air'] and p['speed']==330] if row['kind']=='bomb' else row['bladeDrawn']
  steps=[b['x']-a['x'] for a,b in zip(vals,vals[1:]) if b['ms']-a['ms']<9]
  unique=len({round(p['x'],6) for p in vals})
  print(mode,row['kind'],row['timing'],'frames',len(vals),'unique',unique,'zero',sum(abs(x)<1e-5 for x in steps),'maxStep',round(max(steps),3) if steps else None,'meanAbsStepError',round(sum(abs(x-(330 if row['kind']=='bomb' else 680)/120) for x in steps)/len(steps),3) if steps else None,'noGhost/restore/raw',row['noGhost'],row['restore'],row['rawUnchanged'],flush=True)
assert not errors
assert all(r['noGhost'] and r['restore'] and r['rawUnchanged'] and not r['rendererError'] for cases in allresults.values() for r in cases)

assert all(sum(abs(b['x']-a['x'])<1e-5 for a,b in zip([v for v in r['drawn'] if v['air'] and v['speed']==330],[v for v in r['drawn'] if v['air'] and v['speed']==330][1:]))==0 for r in allresults['candidate'] if r['kind']=='bomb')
