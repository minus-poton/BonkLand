import functools,threading,json,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM','/tmp/bonk-browser/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--mute-audio'])
 page=b.new_page(viewport={'width':1280,'height':840});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto('http://127.0.0.1:'+str(server.server_port),wait_until='domcontentloaded')
  page.locator('[data-mode=practice]').click();page.locator('.hero-card',has_text='Poker-man').click()
  page.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=60000);page.locator('#heroConfirm').click();page.wait_for_function('ready&&time>.05',timeout=60000)
  result=page.evaluate('''()=>{
   cancelAnimationFrame(matchFrame);let checks=0;const ok=(b,m)=>{if(!b)throw Error(m);checks++};
   function fixture(suit,core){
    time=10;queue=0;basicTapPending=false;mouseAttackHeld=false;left=topRow=0;tiles.fill(0);arrows.length=0;items=[];loot.length=0;
    const a=unit(2500,makeProfile(heroClasses['poker-man'])),o=unit(2575,makeProfile(heroClasses.frontliner));
    for(const [i,q] of [a,o].entries()){q.x=2500+i*75;q.y=2440;q.a=i?Math.PI:0;q.hp=maxHp(q);q.inv=0;q.dead=Infinity;q.act=1;q.stunUntil=q.rootUntil=0}
    a.profile.level=6;a.pokerSuit=suit;a.profile.skills=core?['ambush']:[];a.ambushUntil=core?time+1.5:0;o.stunUntil=time+10;o.rootUntil=time+10;
    p=a;b=o;units=[a,o];profiles=[a.profile,o.profile];wild.reset();
    return [a,o]
   }
   const rows=[];
   for(const suit of ['heart','diamond'])for(const active of [false,true]){
    const [a,o]=fixture(suit,active);const before=o.hp;
    ok(castHeroSkill(a,1,0),'offline cast');
    for(let k=0;k<58;k++){time+=1/60;stepCombatFrame(1/60)}
    rows.push({suit,active,dealt:before-o.hp,spent:a.ambushUntil===0})
   }
   for(const suit of ['heart','diamond']){
    const [a,c]=rows.filter(r=>r.suit===suit);ok(c.dealt>a.dealt&&c.spent,'offline skill consumes ambush '+suit)
   }
   for(const invalid of [-1,NaN,Infinity,-Infinity]){
    const [a,o]=fixture('heart',false),hp=o.hp,angle=a.a,cd=a.profile.skillReady[0];
    ok(!hit(a,o,{damage:invalid,kick:0,isItem:true},false,true),'illegal damage rejected');ok(o.hp===hp,'health stable');
    itemDamage(o,invalid,null);ok(o.hp===hp,'illegal item damage rejected');
    ok(!castHeroSkill(a,0,NaN)&&a.a===angle&&a.profile.skillReady[0]===cd,'cast angle rejected');
    ok(!attack(a,NaN)&&a.a===angle&&a.act===1,'basic angle rejected');
   }
   for(const [tryAngle,otherAngle] of [[-Math.PI/2,Math.PI],[Math.PI/2,0],[0,-Math.PI/2],[Math.PI,Math.PI/2]]){
    const [a,o]=fixture('heart',false);o.x=2800;o.y=2800;
    const near=(x,y)=>Math.abs(Math.atan2(Math.sin(x-y),Math.cos(x-y)))<1e-8;
    const tick=n=>{for(let k=0;k<n;k++){time+=1/60;stepCombatFrame(1/60)}};
    mouse={x:a.x+150-camX,y:a.y-camY};ok(castHeroSkill(a,1,0),'heart start');tick(6);
    ok(attack(a,tryAngle),'normal attack concurrent');tick(5);
    mouse={x:a.x+150*Math.cos(otherAngle)-camX,y:a.y+150*Math.sin(otherAngle)-camY};tick(5);
    ok(near(a.a,tryAngle),'normal attack angle stays committed');tick(5);
    const basic=arrows.find(r=>r.move.pokerCard==='basic'),heart=arrows.find(r=>r.move.pokerCard==='heart'&&near(r.angle,otherAngle));
    ok(basic&&near(basic.angle,tryAngle)&&heart,'separate volley and basic aim');
   }
   return {checks,rows};
  }''')
  assert not errors,errors;print(json.dumps({'result':'PASS native offline actual entry',**result,'pageErrors':errors}))
 finally:b.close();server.shutdown()
