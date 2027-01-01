import argparse, functools, json, os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser()
ap.add_argument("base",type=Path)
ap.add_argument("trial",type=Path)
ap.add_argument("--chromium",default=os.getenv("CHROMIUM"))
ap.add_argument("--expect-stale-fix",action="store_true")
a=ap.parse_args()
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

probe=r"""()=>{
 cancelAnimationFrame(matchFrame)
 const eq=(ok,label)=>{if(!ok)throw Error(label)}
 eq(ready&&crater.on&&!pause&&p.profile.heroClass===pokerManHero,'entry')
 const r=wild.targets().find(o=>o.id==='rex'),victim=units[1]
 tiles.fill(0);left=topRow=0
 const reset=()=>{
  time=20;arrows.length=0;queue=0;clearMouseAttack()
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:600+i*110,y:800,hp:maxHp(units[i]),rexHold:null,inv:0,shield:0,disguise:false,act:1,stunUntil:0,held:null,blockedAt:-99,venom:null,bleed:null,bearPull:null,comboPull:null})
  Object.assign(p,{x:2250,y:2000,pokerSuit:'heart',pokerPick:null,pokerClubUntil:0,pokerStealthUntil:0,pokerSpadeCdPending:-1,pokerSpadeAttackUntil:0,pokerLeap:null,pokerHeartVolley:null})
  p.profile.skillReady=[0,0]
  action(p,1,0,0)
 }
 const grab=q=>{
  Object.assign(r,{x:q.x-70,y:q.y,t:time-1,a:0,target:q,state:'bite',hp:12,tail:-10,victim:null})
  crater.tick(.01,[r],()=>null,()=>{})
  time+=.01;crater.tick(.01,[r],()=>null,()=>{})
  eq(crater.held(q),'actual capture')
 }
 const out={}
 reset()
 Object.assign(victim,{x:2480,y:2000})
 grab(victim)
 out.pointedHeld=pointedEnemy({x:victim.x,y:victim.y-36})===victim
 let count=0
 for(let y=-100;y<=12;y+=10)for(let x=-38;x<=38;x+=10){
  if(bowPointedEnemy({x:victim.x+x,y:victim.y+y})===victim)count++
 }
 out.pixelHeld=count>0
 out.pixelHeldCount=count
 p.pokerLeap=null
 pokerSpadeGapClose(p,0)
 out.spadeHeld=p.pokerLeap?.target===victim
 p.pokerLeap={sx:p.x,sy:p.y,target:victim,tx:victim.x,ty:victim.y,start:time-.06,dur:.18}
 const oldX=p.x
 pokerTick(p,[],.01)
 out.leapMovement=Math.abs(p.x-oldX)
 out.leapCleared=p.pokerLeap===null
 reset()
 eq(castHeroSkill(p,1,0)&&!!p.pokerHeartVolley,'actual Heart cast')
 pokerTick(p,[],.01)
 eq(arrows.length===1&&p.pokerHeartVolley.next===1,'one first card already fired')
 grab(p)
 out.volleySurvivedGrab=!!p.pokerHeartVolley
 for(let i=0;i<18;i++)c.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,cancelable:true}))
 eq(r.state==='release','18 click release')
 time+=1.46;crater.tick(.01,[r],()=>null,()=>{})
 eq(!crater.held(p)&&p.inv===2,'release')
 const oldCount=arrows.length
 pokerTick(p,[],.01)
 out.lateHeartCards=arrows.length-oldCount
 return out
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chromium,args=["--disable-dev-shm-usage"])
    try:
        for label,root in (("baseline",a.base),("fixed",a.trial)):
            srv=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root.resolve())))
            srv.request_queue_size=128
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            try:
                page=browser.new_page(viewport={"width":1280,"height":800})
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.set_default_timeout(120000)
                page.goto(f"http://127.0.0.1:{srv.server_port}/",wait_until="domcontentloaded")
                page.click('[data-mode="ffa"]')
                page.locator(".hero-card").filter(has_text="Poker-man").click()
                page.locator('label:has(input[name="arenaMap"][value="crater"])').click()
                page.click("#heroConfirm")
                page.wait_for_function("ready&&time>.2")
                r=page.evaluate(probe)
                print(json.dumps({"version":label,**r,"js_errors":errors},ensure_ascii=False),flush=True)
                assert not errors,errors
                if label=="baseline":
                    assert r["pointedHeld"] and r["pixelHeld"] and r["spadeHeld"] and r["leapMovement"]>0 and not r["leapCleared"],r
                    assert r["lateHeartCards"]==2 and r["volleySurvivedGrab"],r
                else:
                    assert not r["pointedHeld"] and not r["pixelHeld"] and not r["spadeHeld"] and r["leapMovement"]==0 and r["leapCleared"],r
                    if a.expect_stale_fix: assert r["lateHeartCards"]==0 and not r["volleySurvivedGrab"],r
                    else: assert r["lateHeartCards"]==2,r
                page.close()
            finally:
                srv.shutdown();srv.server_close()
    finally: browser.close()
