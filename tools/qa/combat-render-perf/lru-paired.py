import argparse, functools, hashlib, json, os, statistics, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('root',type=Path)
parser.add_argument('--chromium',default=os.environ.get('CHROMIUM'))
parser.add_argument('--candidate',type=Path)
args=parser.parse_args()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
root=args.root.resolve()
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
srv.request_queue_size=128
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=args.chromium,args=['--disable-dev-shm-usage'])
 for mapid in ['classic','crater']:
  page=browser.new_page(viewport={'width':1280,'height':800})
  page.set_default_timeout(120000)
  errors=[];bad=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
  page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded')
  page.click('[data-mode="ffa"]');page.locator('.hero-card').first.click()
  page.locator(f'label:has(input[name="arenaMap"][value="{mapid}"])').click()
  page.click('#heroConfirm')
  page.wait_for_function(f'ready&&time>.2&&crater.on==={str(mapid=="crater").lower()}')
  candidate=(args.candidate/'src/ui/spriteRenderer.js').read_text() if args.candidate else (root/'src/ui/spriteRenderer.js').read_text().replace('if(slot)return slot.canvas','if(slot){slot.lastUsed=++frameCursor;return slot.canvas}').replace('slot=framePool[frameCursor++%framePool.length]','slot=framePool[0]\n    for(let i=1;i<framePool.length;i++)if(framePool[i].lastUsed<slot.lastUsed)slot=framePool[i]').replace('slot.frames=frames;slot.key=key;frames.set(key,slot)','slot.frames=frames;slot.key=key;slot.lastUsed=++frameCursor;frames.set(key,slot)')
  out=page.evaluate('''async candidate=>{
   cancelAnimationFrame(matchFrame);resetGame(10991);setEffects(0)
   let best=null,score=-1
   for(let y=5;y<H-5;y++)for(let x=9;x<W-9;x++){
    const cx=x*T+40,cy=y*T+40,positions=units.map((q,i)=>({x:cx+(i===0?0:Math.cos((i-1)*Math.PI*2/9)*146),y:cy+(i===0?0:Math.sin((i-1)*Math.PI*2/9)*146)}))
    if(positions.some(q=>!safeXY(q.x,q.y)||tiles[cell(q)]===5))continue
    const count=loot.filter(m=>Math.abs(m.x-cx)<600&&Math.abs(m.y-cy)<400).length+wild.targets().filter(o=>Math.abs(o.x-cx)<600&&Math.abs(o.y-cy)<400).length
    if(count>score){best=positions;score=count}
   }
   if(!best)throw Error('no clear crowd')
   units.forEach((q,i)=>{q.x=best[i].x;q.y=best[i].y;q.inv=0;q.a=Math.atan2(best[0].y-q.y,best[0].x-q.x)})
   const render=()=>{resetCanvasFrame();world();drawArrows();pirateArt.paint();drawAirVfx();wild.overlay();g.restore();drawVignette();clock();drawReticle();jackpot.hud();wild.guidance()}
   let base= spriteFrame,probeFrames=[]
   const original=CanvasRenderingContext2D.prototype.drawImage
   let crops=0, calls=0
   CanvasRenderingContext2D.prototype.drawImage=function(...a){if(a.length===9&&this.canvas!==c)crops++;return original.apply(this,a)}
   const resetBase=()=>{for(const slot of framePool)slot.frames?.delete(slot.key);framePool.length=0;frameCursor=0}
   resetBase()
   let trial=null
   if(candidate) {
     const fragment=candidate.slice(candidate.indexOf('const frameSources='),candidate.indexOf('const heroSpriteRegistry'))
      .replace(/let frameCursor=0,spriteTone="none"/,'let frameCursor=0')
     trial=new Function('decodedSheets','getTone',fragment.replace(/spriteTone/g,'getTone()')+';return {frame:spriteFrame,pool:framePool}')(decodedSheets,()=>spriteTone)
   }
   let seen=[],acts=[],sim=[],frames={BASE:[],TRIAL:[]},mismatch=[],counters={BASE:[],TRIAL:[]}
   const stamp=async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',g.getImageData(0,0,c.width,c.height).data))).map(x=>x.toString(16).padStart(2,'0')).join('')
   for(let k=0;k<120;k++){
    let t=performance.now()
    for(let j=0;j<3;j++){matchWall+=1/30;stepMatch(1/30);updateVfx(1/30)}
    sim.push(performance.now()-t)
    let hashes={}
    const order=trial?(k%2?['BASE','TRIAL']:['TRIAL','BASE']):['BASE']
    for(const label of order){
     const fn=label==='BASE'?base:trial.frame
     calls=crops=0;spriteFrame=(...a)=>{calls++;return fn(...a)}
     t=performance.now();render();g.getImageData(0,0,1,1)
     frames[label].push(performance.now()-t)
     counters[label].push({calls,crops,slots:label==='BASE'?framePool.length:trial.pool.length})
     if(k%10===0&&trial)hashes[label]=await stamp()
    }
    if(hashes.BASE&&hashes.BASE!==hashes.TRIAL)mismatch.push({k,hashes})
    seen.push(units.filter(v=>v.hp&&inView(v,0)).length);acts.push(units.filter(v=>v.act>1).length)
   }
   spriteFrame=base;CanvasRenderingContext2D.prototype.drawImage=original
   return {frames,sim,seen,acts,counters,mismatch,initialDensity:score,actors:units.map(q=>q.profile.heroClass.id),center:best[0],time,valid:units.every(q=>[q.x,q.y,q.hp,q.stamina].every(Number.isFinite))}
  }''',candidate)
  assert out['valid'] and not errors and not bad,(errors,bad,out)
  print(json.dumps({'map':mapid,**out,'errors':errors,'httpErrors':bad}),flush=True)
  page.close()
 browser.close()
srv.shutdown()
