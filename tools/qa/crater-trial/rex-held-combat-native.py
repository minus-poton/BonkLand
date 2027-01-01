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
 let checks=0
 const eq=(ok,label)=>{if(!ok)throw Error(label);checks++}
 eq(ready&&crater.on&&!pause&&p.profile.heroClass===pokerManHero,'Poker actual Crater entry')
 const r=wild.targets().find(o=>o.id==='rex'),attacker=units[1]
 eq(!!r,'Rex native map')
 tiles.fill(0);left=topRow=0
 const reset=()=>{
  time=10;poisonSeeds.length=0;arrows.length=0;keys={};queue=0;clearMouseAttack()
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:600+i*110,y:800,hp:maxHp(units[i]),rexHold:null,inv:0,shield:0,disguise:false,act:1,stunUntil:0,held:null,blockedAt:-99,venom:null,bleed:null,bearPull:null,comboPull:null})
  Object.assign(p,{x:2480,y:2040,pokerSuit:'club',pokerPick:null,pokerClubUntil:0,pokerStealthUntil:0,pokerSpadeCdPending:-1,pokerSpadeAttackUntil:0,stamina:3,rootUntil:0,paralyzeUntil:0})
  p.profile.skillReady=[0,0]
  action(p,1,0,0)
  Object.assign(r,{x:p.x-70,y:p.y,t:time-1,a:0,target:p,state:'bite',hp:12,tail:-10,victim:null})
  crater.tick(.01,[r],()=>null,()=>{})
  time+=.01;crater.tick(.01,[r],()=>null,()=>{})
  eq(crater.held(p)&&p.act===7&&p.stunUntil>time,'actual grab and stun')
 }
 const out={}
 reset()
 requestSkill(p,1,0)
 out.requestE={cooldown:p.profile.skillReady[1],act:p.act,stealth:p.pokerStealthUntil>time}
 const stamina=p.stamina
 requestPlayerDash()
 out.dashStaminaSpent=stamina-p.stamina
 reset()
 out.castE=Boolean(castHeroSkill(p,1,0))
 reset()
 p.pokerPick={start:time-.1,until:time+8,pool:['heart','diamond','spade'],index:0}
 requestSkill(p,0,0)
 out.requestQ={chosen:p.pokerSuit,cooldown:p.profile.skillReady[0],pick:!!p.pokerPick}
 reset()
 p.pokerPick={start:time-.1,until:time+8,pool:['heart','diamond','spade'],index:0}
 out.castQ=Boolean(castHeroSkill(p,0,0))
 reset()
 out.canAutoAttack=canAutoAttack()
 out.canTouchPlay=canTouchPlay()
 reset()
 p.shield=time+5;p.guardAngle=0
 out.block=wild.block(p,0)
 out.blockEffect=p.blockedAt>0
 reset()
 Object.assign(attacker,{x:p.x-300,y:p.y,a:0,act:2})
 fireArrow(attacker,{projectileRange:600,damage:10,kick:0,hitboxHalfWidth:5})
 const arrow=arrows[0]
 eq(!!arrow,'actual fired projectile')
 out.contactsHeld=arrowContacts(arrow,600).some(c=>c.target===p)
 out.contactsBoss=arrowContacts(arrow,600).some(c=>c.target===r)
 out.hitHeld=hit(attacker,p,{damage:10,kick:0},false,true)
 reset()
 Object.assign(attacker,{x:p.x-300,y:p.y})
 poisonSeeds.push({owner:attacker,x:p.x,y:p.y,armedAt:time-.1,expiresAt:time+2,move:{status:{type:'poison',flatPerSec:3,maxHpPctPerSec:.02,duration:3}}})
 beginPoisonSeedMotion(time,time)
 finishPoisonSeedMotion()
 out.seedConsumed=poisonSeeds.length===0
 out.poisonAttached=!!p.venom
 reset()
 Object.assign(attacker,{x:p.x+200,y:p.y})
 const x=p.x
 p.bearPull={src:attacker,stop:60,left:.25,distance:140}
 advanceBearPull(p,.1)
 out.bearMove=p.x-x
 out.bearCleared=p.bearPull===null
 reset()
 Object.assign(attacker,{x:p.x+200,y:p.y})
 p.comboPull={src:attacker,at:time-.1,travel:0,distance:36}
 advanceComboPull(p)
 out.comboMove=p.x-r.x
 out.comboCleared=p.comboPull===null
 reset()
 Object.assign(attacker,{x:p.x+200,y:p.y})
 const old=attacker.x
 attacker.bearPull={src:p,stop:60,left:.25,distance:140}
 advanceBearPull(attacker,.1)
 out.sourceBearMove=attacker.x-old
 out.sourceBearCleared=attacker.bearPull===null
 reset()
 Object.assign(attacker,{x:p.x-40,y:p.y,a:0,act:2,hit:false,contacts:new Set()})
 const strike=currentStrike(attacker)
 out.dueHeld=Boolean(dueContact({q:attacker,id:2,m:strike,at:0,token:attacker.contacts},p,.01))
 reset()
 const tap=()=>c.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,cancelable:true}))
 for(let i=0;i<17;i++)tap()
 eq(r.state==='chew'&&r.clicks===17,'17 clicks still chew')
 tap();eq(r.state==='release','18 clicks free stage')
 time+=1.46;crater.tick(.01,[r],()=>null,()=>{})
 eq(!crater.held(p)&&p.inv===2,'release protection unchanged')
 time+=2.1;p.inv=0;p.stunUntil=0;p.profile.skillReady=[0,0];action(p,1,0,0)
 eq(canAutoAttack()&&canTouchPlay(),'normal controls after release')
 requestSkill(p,1,0)
 eq(p.profile.skillReady[1]>time,'normal Poker Tép after release')
 p.shield=time+5;p.guardAngle=0
 eq(wild.block(p,0),'normal shield after release')
 out.checks=checks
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
                assert r["contactsBoss"] and not r["hitHeld"],r
                if label=="baseline":
                    assert r["requestE"]["cooldown"]>0 and r["requestE"]["act"]==1 and r["requestE"]["stealth"],r
                    assert r["castE"] and r["requestQ"]["cooldown"]>0 and not r["requestQ"]["pick"] and r["castQ"],r
                    assert r["dashStaminaSpent"]==1 and r["canAutoAttack"] and r["canTouchPlay"],r
                    assert r["block"] and r["blockEffect"] and r["contactsHeld"] and r["seedConsumed"] and r["poisonAttached"],r
                    assert r["bearMove"]>0 and r["comboMove"]>0 and r["sourceBearMove"]<0 and r["dueHeld"],r
                else:
                    assert r["requestE"]=={"cooldown":0,"act":7,"stealth":False} and not r["castE"],r
                    assert r["requestQ"]=={"chosen":"club","cooldown":0,"pick":True} and not r["castQ"],r
                    assert not any(r[k] for k in ("dashStaminaSpent","canAutoAttack","canTouchPlay","block","blockEffect","contactsHeld","seedConsumed","poisonAttached","bearMove","comboMove","sourceBearMove","dueHeld")),r
                    assert r["bearCleared"] and r["comboCleared"] and r["sourceBearCleared"],r
                page.close()
            finally:
                srv.shutdown();srv.server_close()
    finally: browser.close()
