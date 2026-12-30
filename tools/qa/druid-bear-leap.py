from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json
import os

root = Path(__file__).resolve().parents[2]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server = ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as play:
    browser=play.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
    page=browser.new_page(viewport={"width":1280,"height":850})
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.locator('[data-mode=practice]').click()
    page.locator('.hero-card',has_text='Druid').click()
    page.locator('#heroConfirm').click()
    page.wait_for_function("ready&&time>0",timeout=90000)
    page.locator('#practiceLvl').click()
    page.locator('.pick').filter(has_text='Hóa Gấu').click()
    page.wait_for_function("p.profile.activeForm==='bear'")
    page.evaluate("""()=>{bot=false;left=topRow=0;tiles.fill(0);loot.length=items.length=arrows.length=0;refill=itemRefill=Infinity;wild.reset();p.x=2440;p.y=2440;p.hp=maxHp(p);p.inv=0;p.morphUntil=0;b.x=3400;b.y=2440;action(p,1,0,0);p.combo=2;p.until=time+10;camera()}""")
    pos=page.evaluate("""()=>{const r=c.getBoundingClientRect();return [r.x+(p.x+350-camX)*r.width/c.width,r.y+(p.y-camY)*r.height/c.height]}""")
    page.mouse.click(*pos)
    page.wait_for_function("p.act===4&&p.t>.28",timeout=5000)
    actual=page.evaluate("({dx:p.x-2440,dy:p.y-2440,a:p.a,act:p.act,form:p.profile.activeForm})")
    print("ACTUAL_MOUSE",json.dumps(actual))
    assert abs(actual["dx"]-80)<.5 and abs(actual["dy"])<.5,actual
    page.evaluate("cancelAnimationFrame(matchFrame)")
    result=page.evaluate("""()=>{
 const rows=[],check=(k,v,detail)=>rows.push({name:k,ok:!!v,detail});
 function reset(form='bear',core=false){
  matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];resetVfx();
  p=Object.assign(unit(2440,makeProfile(druidHero)),{x:2440,y:2440,inv:0,dead:Infinity});
  b=Object.assign(unit(3440,makeProfile(jungleFrontHero)),{x:3440,y:2440,inv:0,dead:Infinity});units=[p,b];profiles=units.map(q=>q.profile);
  p.profile.level=3;if(form!=='human'&&!chooseSkill(p,'druid_'+form+'_form'))throw Error('form');
  if(core)p.profile.skills.push('combo');p.morphUntil=0;p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina;action(p,1,0,0);p.combo=2;p.until=time+10;wild.reset();
  return [p,b];
 }
 function run(hz,sec){let remaining=sec;while(remaining>1e-8){const dt=Math.min(1/hz,remaining);stepMatch(dt);remaining-=dt}}
 const approx=(v,w,e=.04)=>Math.abs(v-w)<=e;
 for(const hz of [30,60,90,120,144])for(const core of [false,true]){
  for(let i=0;i<8;i++){
   const [q,o]=reset('bear',core);const a=i*Math.PI/4,x=q.x,y=q.y,st=q.stamina;attack(q,a);run(hz,.45);
   check('free '+hz+' '+core+' '+i,approx(q.x-x,80*Math.cos(a))&&approx(q.y-y,80*Math.sin(a))&&approx(q.stamina,st)&&q.hit&&q.combo===0,[q.x-x,q.y-y,q.stamina]);
  }
  let [q,o]=reset('bear',core);o.x=q.x+145;let old=o.hp,x=q.x;attack(q,0);run(hz,.46);check('hit '+hz+' '+core,approx(q.x-x,80)&&old-o.hp===Math.round(26*(1+q.profile.heroClass.dmgPerLevel*(q.profile.level-1))),[q.x-x,old-o.hp]);
  [q,o]=reset('bear',core);o.x=q.x+64;old=o.hp;x=q.x;attack(q,0);run(hz,.46);check('near stop '+hz+' '+core,approx(q.x-x,6)&&old>o.hp&&q.x<o.x,[q.x-x,old-o.hp]);
  [q,o]=reset('bear',core);q.x=2500;x=q.x;tiles[Math.floor(q.y/T)*W+Math.floor(2560/T)]=6;attack(q,0);run(hz,.46);check('wall '+hz+' '+core,q.x<2542.01&&q.x>x&&safe(q),q.x-x);
  [q,o]=reset('bear',core);x=q.x;q.rootUntil=time+1;attack(q,0);run(hz,.46);check('root '+hz+' '+core,approx(q.x,x),q.x-x);
  [q,o]=reset('bear',core);x=q.x;o.x=q.x+95;o.y=q.y+80;attack(q,0);run(hz,.12);o.y=q.y-100;run(hz,.34);check('no tracking '+hz+' '+core,approx(q.y,2440)&&approx(q.x-x,80),[q.x-x,q.y]);
  [q,o]=reset('bear',core);o.x=q.x+145;let myHp=q.hp,hisHp=o.hp;const strike=basicKit(q)[2];attack(q,0);run(hz,strike.impact-basicKit(o)[0].impact);attack(o,Math.PI);run(hz,basicKit(o)[0].impact+.025);check('simultaneous '+hz+' '+core,q.hp<myHp&&o.hp<hisHp,[myHp-q.hp,hisHp-o.hp]);
  [q,o]=reset('bear',core);q.combo=0;x=q.x;attack(q,0);run(hz,.45);check('first unchanged '+hz+' '+core,q.x-x<30&&!basicKit(q)[0].basicLeapRange,q.x-x);
  [q,o]=reset('bear',core);q.combo=1;x=q.x;attack(q,0);run(hz,.45);check('second unchanged '+hz+' '+core,q.x-x<30&&!basicKit(q)[1].basicLeapRange,q.x-x);
  [q,o]=reset('wolf',core);x=q.x;attack(q,0);run(hz,.45);check('wolf unchanged '+hz+' '+core,q.x-x<35&&!basicKit(q)[2].basicLeapRange,q.x-x);
  [q,o]=reset('human',core);x=q.x;attack(q,0);run(hz,.45);check('human unchanged '+hz+' '+core,approx(q.x,x)&&!basicKit(q)[2].basicLeapRange,q.x-x);
  [q,o]=reset('bear',core);x=q.x;let m=basicKit(q)[2];attack(q,0);run(hz,m.impact/2);action(q,6,.45,0);q.v=0;const dx=q.x-x;run(hz,.4);check('interrupt '+hz+' '+core,dx>0&&dx<80&&approx(q.x-x,dx),[dx,q.x-x]);
 }
 return {total:rows.length,fail:rows.filter(x=>!x.ok),samples:rows.filter(x=>x.name.includes('60 false'))};
}""")
    print(json.dumps(result,ensure_ascii=False))
    browser.close()
print("PAGE_ERRORS",json.dumps(errors))
assert not errors and not result["fail"], (errors,result["fail"])
