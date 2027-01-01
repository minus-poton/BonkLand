import argparse, functools, json, os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser()
ap.add_argument("base",type=Path)
ap.add_argument("trial",type=Path)
ap.add_argument("--chromium",default=os.getenv("CHROMIUM"))
a=ap.parse_args()
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

probe=r"""()=>{
 cancelAnimationFrame(matchFrame)
 const check=(v,k)=>{if(!v)throw Error(k)}
 check(ready&&crater.on&&!pause,'entry')
 const origin=wild.targets().slice(),rex=origin.find(o=>o.id==='rex'),turtle=origin.find(o=>o.id==='turtle'),egg=origin.find(o=>o.id==='egg'),rock=origin.find(o=>o.id==='rock')
 check(rex&&turtle&&egg&&rock,'map objects')
 const reset=(hero=heroClasses.frontliner)=>{
  time=10;left=topRow=0;tiles.fill(0);loot.length=0;items=[]
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:600+i*100,y:800,hp:0,rexHold:null,inv:0,shield:0,disguise:false,act:1,stunUntil:0,held:null})
  Object.assign(p,unit(2600,makeProfile(hero)),{x:2600,y:2040,inv:0,shield:0,rexHold:null,disguise:false,act:1,stunUntil:0,held:null,lastCombat:-20})
 }
 const take=(o,extra={})=>{
  const a=wild.targets()
  a.splice(0,a.length,o)
  Object.assign(o,{x:2480,y:2040,a:0,hp:o.id==='rex'?12:o.id==='turtle'?15:3,state:'idle',t:10,beat:-1,tail:-10,victim:null,ready:99,remove:false,swung:false,angry:0,turn:99,...extra})
 }
 const bite=(kind)=>{
  reset(kind==='lancer-q'||kind==='lancer-e'?lancerHero:kind==='poker'?pokerManHero:heroClasses.frontliner)
  take(rex,{state:'bite',t:9.4,target:p})
  if(kind==='spin'){p.act=8;p.dur=1.5}
  if(kind==='lancer-q'){p.act=3;lancerBegin(p,lancerHero.skills[0])}
  if(kind==='lancer-e'){p.act=4;time=9.5;lancerBegin(p,lancerHero.skills[1]);time=10}
  if(kind==='poker'){p.pokerSpadeAttackUntil=11}
  const cc=controlImmuneAt(p)
  check(cc===(kind!=='normal'),'immune fixture '+kind)
  const act=p.act,move=p.activeMove
  wild.tick(.01)
  return {kind,cc,grabbed:crater.held(p),actBefore:act,actAfter:p.act,movePreserved:p.activeMove===move}
 }
 const wall=(col,row)=>tiles[row*W+col]=6
 const tail=(blocked)=>{
  reset();take(rex,{x:2380,y:2040,state:'cool',t:10,tail:9.7,rear:Math.PI,swung:false})
  Object.assign(p,{x:2500,y:2040})
  if(blocked)wall(30,25)
  check(safe(rex)&&safe(p)&&clearPath(rex,p)!==blocked&&dist(rex,p)<166,'tail geometry')
  const hp=p.hp
  wild.tick(.01)
  return {blocked,lost:hp-p.hp,act:p.act,swung:rex.swung}
 }
 const spin=(blocked)=>{
  reset();take(turtle,{x:2420,y:1980,state:'spin',t:9.3,seen:new Set()})
  Object.assign(p,{x:2380,y:2020})
  if(blocked)wall(30,25)
  check(safe(turtle)&&safe(p)&&clearPath(turtle,p)!==blocked&&dist(turtle,p)<96,'spin geometry')
  wild.tick(.01)
  return {blocked,act:p.act,seen:turtle.seen.has(p),path:clearPath(turtle,p)}
 }
 const drops=(blocked)=>{
  reset();take(rex,{x:2440,y:2040,hp:1})
  if(blocked)for(let j=0;j<H;j++)wall(31,j)
  check(safe(rex),'loot safe boss')
  wild.damage(rex,p)
  const count=loot.length,valid=loot.every(m=>safe(m)&&values.slice(1).includes(m.v)&&!craterCrystalOverlap(rex,m))
  wild.damage(rex,p)
  return {blocked,count,valid,repeat:loot.length}
 }
 const drains=()=>{
  reset(druidHero);Object.assign(p.profile,{level:6,heroClass:{...druidHero,...druidHero.forms.wolf},activeForm:'wolf'})
  p.hp=maxHp(p)-20
  return [rex,turtle,egg,rock].map(o=>{
   take(o,{hp:2})
   p.lastCombat=-20
   const hp=p.hp,healed=battleRecord(p).healing
   wild.damage(o,p)
   const first={id:o.id,bossHp:o.hp,gain:p.hp-hp,healing:battleRecord(p).healing-healed,lastCombat:p.lastCombat}
   o.hp=0;p.lastCombat=-30;const old=p.hp
   wild.damage(o,p)
   first.deadNoRepeat=p.hp===old&&p.lastCombat===-30
   return first
  })
 }
 const result={bite:['normal','spin','lancer-q','lancer-e','poker'].map(bite),tail:[tail(false),tail(true)],spin:[spin(false),spin(true)],drops:[drops(false),drops(true)],drains:drains()}
 return result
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
                page.locator(".hero-card").first.click()
                page.locator('label:has(input[name="arenaMap"][value="crater"])').click()
                page.click("#heroConfirm")
                page.wait_for_function("ready&&time>.2")
                result=page.evaluate(probe)
                assert not errors,errors
                result["js_errors"]=errors
                print(json.dumps({"version":label,**result},ensure_ascii=False),flush=True)
                assert result["bite"][0]["grabbed"] and result["bite"][0]["actAfter"]==7
                for row in result["bite"][1:]:
                    assert row["grabbed"]==(label=="baseline"),row
                    assert row["actAfter"]==(7 if label=="baseline" else row["actBefore"]),row
                    if label=="fixed": assert row["movePreserved"],row
                assert result["tail"][0]["lost"]>0 and result["tail"][0]["act"]==7
                assert (result["tail"][1]["lost"]==0)==(label=="fixed")
                assert result["tail"][1]["act"]==(1 if label=="fixed" else 7)
                assert result["spin"][0]["act"]==7
                assert result["spin"][1]["act"]==(1 if label=="fixed" else 7)
                assert result["drops"][0]["count"]==20 and result["drops"][0]["valid"] and result["drops"][0]["repeat"]==20
                assert (result["drops"][1]["count"]==20)==(label=="fixed"),result["drops"][1]
                assert result["drops"][1]["valid"] and result["drops"][1]["repeat"]==result["drops"][1]["count"]
                for row in result["drains"]:
                    assert row["bossHp"]==1 and row["deadNoRepeat"],row
                    assert row["lastCombat"]==(10 if label=="fixed" else -20),row
                    assert abs(row["gain"]-(.2 if label=="fixed" else 0))<1e-6,row
                    assert abs(row["healing"]-(.2 if label=="fixed" else 0))<1e-6,row
                page.close()
            finally:
                srv.shutdown();srv.server_close()
    finally:browser.close()
