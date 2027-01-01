import argparse, functools, json, os, statistics, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('root',type=Path)
p.add_argument('--chromium',default=os.environ.get('CHROMIUM'))
p.add_argument('--ninja-only',action='store_true')
args=p.parse_args()
root=args.root.resolve()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
srv.request_queue_size=128
threading.Thread(target=srv.serve_forever,daemon=True).start()
prep_wrapper='''
const qaPrepareArena=prepareArena
prepareArena=async function(...args){
 const started=performance.now()
 await qaPrepareArena(...args)
 const img=customSpriteImages.find(im=>spriteSources.get(im).original.includes('/ninja/Dash.webp'))
 if(!img?.naturalWidth)throw Error('missing dash')
 const loaded=performance.now()
 let warmMs=0
 if(globalThis.qaWarm){
  const t=performance.now()
  const cv=document.createElement('canvas');cv.width=cv.height=176
  const cx=cv.getContext('2d')
  cx.drawImage(img,0,0,160,160,0,0,176,176)
  cx.getImageData(0,0,1,1)
  warmMs=performance.now()-t
 }
 globalThis.qaPrep={loadMs:loaded-started,warmMs,dimensions:[img.naturalWidth,img.naturalHeight]}
}
'''
probe=r'''async()=>{
 cancelAnimationFrame(matchFrame);resetGame(10991);setEffects(0)
 if(p.profile.heroClass.id!=='ninja')throw Error('wrong hero')
 p.act=5;p.activeMove=null;p.dur=.3;p.a=0;p.hp=maxHp(p)
 const drawImage=g.drawImage.bind(g)
 let calls=[]
 g.drawImage=function(...a){
  const im=a[0],t=performance.now()
  try{return drawImage(...a)}finally{
   if(im.src?.includes('/ninja/Dash.webp'))calls.push(performance.now()-t)
  }
 }
 const scene=()=>{resetCanvasFrame();world();drawArrows();pirateArt.paint();drawAirVfx();wild.overlay();g.restore();drawVignette();clock();drawReticle();jackpot.hud();wild.guidance()}
 const rows=[]
 for(let k=0;k<12;k++){
  p.t=.08+(k%4)*.04
  calls=[];let t=performance.now()
  scene();g.getImageData(0,0,1,1)
  const frameMs=performance.now()-t
  const pixels=g.getImageData(0,0,c.width,c.height).data
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).map(b=>b.toString(16).padStart(2,'0')).join('')
  rows.push({frameMs,calls,drawMs:calls.reduce((a,b)=>a+b,0),hash})
 }
 return {prep:globalThis.qaPrep,rows,hero:p.profile.heroClass.id,mode:matchMode,seed:10991,deviceMemory:navigator.deviceMemory??null}
}'''
if args.ninja_only:
 probe=probe.replace('const scene=()=>{resetCanvasFrame();world();drawArrows();pirateArt.paint();drawAirVfx();wild.overlay();g.restore();drawVignette();clock();drawReticle();jackpot.hud();wild.guidance()}', 'const scene=()=>{g.resetTransform();g.clearRect(0,0,c.width,c.height);g.save();g.translate(c.width/2-p.x,c.height/2-p.y);g.imageSmoothingEnabled=false;ninjaArt.draw(g,p,0,0,false);g.restore()}')
with sync_playwright() as pw:
 for rep,warm in enumerate([False,True,True,False]):
  browser=pw.chromium.launch(executable_path=args.chromium,args=['--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':800})
  page.set_default_timeout(90000)
  errors=[];bad=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
  page.add_init_script(f'''globalThis.qaWarm={str(warm).lower()};const r=window.requestAnimationFrame;window.requestAnimationFrame=function(fn){{return r.call(window,fn.name==='loop'?()=>{{}}:fn)}}''')
  source=(root/'src/engine/loading.js').read_text()+prep_wrapper
  page.route('**/src/engine/loading.js*',lambda route:route.fulfill(status=200,content_type='text/javascript',body=source))
  page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='domcontentloaded')
  page.click('[data-mode="ffa"]')
  page.locator('.hero-card',has_text='Kawakami').click()
  page.locator('label:has(input[name="arenaMap"][value="classic"])').click()
  page.click('#heroConfirm')
  page.wait_for_function('ready&&qaPrep&&p.profile.heroClass.id==="ninja"')
  out=page.evaluate(probe)
  assert not errors and not bad,(errors,bad)
  assert all(row['calls'] for row in out['rows']),out
  print(json.dumps({'rep':rep,'warm':warm,**out,'errors':errors,'httpErrors':bad}),flush=True)
  browser.close()
srv.shutdown()
