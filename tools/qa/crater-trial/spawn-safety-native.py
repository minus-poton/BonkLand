import argparse,functools,json,os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument("base",type=Path)
ap.add_argument("candidate",type=Path)
ap.add_argument("--chromium",default=os.getenv("CHROMIUM"))
a=ap.parse_args()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
probe=r"""()=>{
 cancelAnimationFrame(matchFrame)
 if(!ready||!crater.on)throw Error('entry')
 tiles.fill(0);left=topRow=0
 const actors=wild.targets();actors.length=0
 loot.length=0;items.length=0
 const pool={x:2440,y:2040,r:42,id:'pool',hp:0,volcanic:true,phase:0,ready:0,t:0}
 actors.push(pool)
 let n=0,xx=Math.floor(pool.x/T),yy=Math.floor(pool.y/T)
 simulationRandom=()=>((n++%2===0?xx/W:yy/H)+.000001)
 spawnItem(0)
 const groundItems=items.length
 items.length=0
 const rex={id:'rex',volcanic:true,x:2400,y:2000,r:66,hp:12,a:0,state:'fire',t:10,ready:99,tail:-10,beat:-1}
 actors.splice(0,actors.length,rex)
 time=12;crater.tick(.01,actors,()=>null,()=>{})
 const flame=spawnDanger({x:2698,y:1938}),behind=spawnDanger({x:2120,y:1938})
 actors.length=0
 for(const u of units)u.hp=0
 Object.assign(p,{x:2440,y:2040,hp:maxHp(p),disguise:false,rexHold:null,pokerStealthUntil:0,inv:0})
 time=30;crater.tick(.01,actors,()=>null,()=>{})
 time=31.5
 const target={x:p.x,y:p.y},meteor=spawnDanger(target),visible=!!crater.danger(target)
 p.hp=0;p.dead=time
 n=0;simulationRandom=()=>((n++%2===0?xx/W:yy/H)+.000001)
 revive(p)
 return {groundItems,flame,behind,meteor,visible,respawnSafe:safe(p),alive:p.hp>0,respawnDistance:dist(p,target)}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chromium,args=['--disable-dev-shm-usage'])
 try:
  for label,root in [('base',a.base),('candidate',a.candidate)]:
   s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root.resolve())))
   s.request_queue_size=128;threading.Thread(target=s.serve_forever,daemon=True).start()
   pg=b.new_page(viewport={'width':1280,'height':800});pg.set_default_timeout(120000)
   errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   try:
    pg.goto(f'http://127.0.0.1:{s.server_port}/',wait_until='domcontentloaded')
    pg.click('[data-mode="ffa"]');pg.locator('.hero-card').first.click();pg.locator('label:has(input[name="arenaMap"][value="crater"])').click()
    pg.click('#heroConfirm');pg.wait_for_function('ready&&time>.2')
    out=pg.evaluate(probe);assert not errors,errors
    assert out['visible'] and out['respawnSafe'] and out['alive'] and out['behind']==0,out
    if label=='base':assert out['groundItems']==1 and out['flame']==out['meteor']==out['respawnDistance']==0,out
    else:assert out['groundItems']==0 and out['flame']==out['meteor']==1 and out['respawnDistance']>=189,out
    print(json.dumps({'version':label,**out,'js_errors':errors}),flush=True)
   finally:
    pg.close();s.shutdown();s.server_close()
 finally:b.close()
