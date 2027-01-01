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
 const r=wild.targets().find(o=>o.id==='rex'),pool=wild.targets().find(o=>o.id==='pool')
 check(r&&pool,'map objects')
 tiles.fill(0);left=topRow=0
 let checks=0
 const eq=(ok,label)=>{check(ok,label);checks++}
 const mouths=[[0,-92],[79,-77],[98,-62],[72,-86],[0,-120],[-72,-86],[-98,-62],[-79,-77]]
 const reset=(d,angleOffset,kind='shield')=>{
  time=10
  const a=Math.PI/2-d*Math.PI/4,m=mouths[d]
  const mx=2400+m[0],my=2000+m[1]
  Object.assign(r,{x:2400,y:2000,a,hp:12,state:'fire',t:10,beat:-1,tail:-10,victim:null,ready:99})
  for(let i=0;i<units.length;i++)Object.assign(units[i],{x:600+i*100,y:800,hp:maxHp(units[i]),rexHold:null,inv:0,shield:0,disguise:false,act:1,stunUntil:0,held:null,blockedAt:-99})
  Object.assign(p,{x:mx+260*Math.cos(a),y:my+260*.74*Math.sin(a)})
  const guard=Math.atan2(my-p.y,mx-p.x)+angleOffset
  if(kind==='shield'){p.held='shield';wild.use(p,guard);eq(p.shield===15&&p.held===null,'ordinary item use')}
  return {guard,hp:p.hp,x:r.x,y:r.y}
 }
 const fire=()=>{
  for(let j=0;j<10;j++){time=12.21+j*.2;crater.tick(.01,[r],()=>null,()=>{})}
 }
 const rows=[]
 for(let d=0;d<8;d++){
  let ref=reset(d,0,'none');fire();const damage=ref.hp-p.hp;eq(damage===50,'unshielded 10 pulses direction '+d)
  const result={d,unshielded:damage}
  for(const [label,offset] of [['front',0],['leftInside',59*Math.PI/180],['rightInside',-59*Math.PI/180],['leftOutside',61*Math.PI/180],['rightOutside',-61*Math.PI/180],['back',Math.PI]]){
   const ref=reset(d,offset);fire();const lost=ref.hp-p.hp
   result[label]=lost
   eq(p.shield===15,'shield duration unchanged')
   eq(r.x===ref.x&&r.y===ref.y,'no knockback of rex')
   if(lost===0)eq(p.blockedAt>=12.21,'block visual timestamp')
  }
  rows.push(result)
 }
 let ref=reset(2,0);time=12.21;crater.tick(.01,[r],()=>null,()=>{});const first=ref.hp-p.hp
 p.guardAngle+=Math.PI;time=12.41;crater.tick(.01,[r],()=>null,()=>{});const turned=ref.hp-p.hp
 p.guardAngle-=Math.PI;time=12.61;crater.tick(.01,[r],()=>null,()=>{});const turnedBack=ref.hp-p.hp
 ref=reset(2,0);p.shield=12.3;time=12.21;crater.tick(.01,[r],()=>null,()=>{});const beforeExpiry=ref.hp-p.hp;time=12.41;crater.tick(.01,[r],()=>null,()=>{});const expiry=ref.hp-p.hp
 ref=reset(2,0);p.inv=1;fire();eq(p.hp===ref.hp&&p.blockedAt===-99,'invulnerability no contact')
 ref=reset(2,0);p.rexHold=r;fire();eq(p.hp===ref.hp&&p.blockedAt===-99,'held no contact')
 ref=reset(2,0);p.hp=0;fire();eq(p.hp===0&&p.blockedAt===-99,'dead no contact')
 ref=reset(2,0);const other=units[1];other.x=p.x;other.y=p.y;const otherHp=other.hp;fire();eq(otherHp-other.hp===50,'other player still takes all pulses')
 ref=reset(2,0);Object.assign(pool,{x:p.x,y:p.y,ready:0,phase:0});time=10.1;crater.tick(.01,[pool],()=>null,()=>{});eq(ref.hp-p.hp===4,'lava unchanged')
 return {checks,rows,first,turned,turnedBack,beforeExpiry,expiry}
}"""
out={}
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
                for row in result["rows"]:
                    assert row["front"]==row["leftInside"]==row["rightInside"]==(50 if label=="baseline" else 0),row
                    assert row["leftOutside"]==row["rightOutside"]==row["back"]==50,row
                assert [result[k] for k in ("first","turned","turnedBack","beforeExpiry","expiry")]==([5,10,15,5,10] if label=="baseline" else [0,5,5,0,5]),result
                result["js_errors"]=errors;out[label]=result
                print(json.dumps({"version":label,**result},ensure_ascii=False),flush=True)
                page.close()
            finally:
                srv.shutdown();srv.server_close()
    finally: browser.close()
