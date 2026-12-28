from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
import json,sys
ROOT='/tmp/bonk-bear-lancer-2110'
class H(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=ROOT));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/workspace/scratch/67f1cc072b4d/browser-bundle/chromium',args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 pg=b.new_page(viewport={'width':1280,'height':800});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(f'http://127.0.0.1:{s.server_port}/index.html',wait_until='load');pg.locator('[data-mode="ffa"]').click();pg.locator('#heroConfirm').click(timeout=90000);pg.wait_for_function('ready&&time>0',timeout=90000)
 pg.evaluate("""()=>{bot=false;action(p,1,0,p.a);p.held=null;p.heldNext=null;p.large=0;p.stunUntil=0;p.shield=0;wild.pickup(p,{id:'giant-mushroom',x:p.x,y:p.y});wild.overlay()}""")
 pre=pg.evaluate("()=>({held:p.held,large:p.large||0,id:document.querySelector('.pocket-primary')?.dataset.id||document.querySelector('#pocket').title})")
 box=pg.locator('canvas[width="1200"]').bounding_box();pg.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2,button='right');pg.wait_for_function("p.large>time&&!p.held",timeout=3000)
 post=pg.evaluate("()=>({held:p.held,remaining:p.large-time,scale:bodyScale(p)})")
 pg.evaluate('cancelAnimationFrame(matchFrame)')
 allrows=[]
 code=r'''()=>{
 const rows=[],check=(id,ok,actual)=>rows.push({id,ok:Boolean(ok),actual});let seed=314159;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function setup(hero=jungleFrontHero,form=null,mode='practice',coords=[60,0]){matchMode=mode;left=topRow=0;tiles.fill(0);time=matchWall=20;bot=false;pause=false;keys={};queue=0;mouseAttackHeld=false;basicTapPending=false;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=poisonSeeds.length=0;bursts=[];practiceLog=[];resetVfx();p=Object.assign(unit(2440,makeProfile(hero)),{x:2440,y:2440,inv:0,dead:Infinity,a:0,lastMoveHeading:0});const o=Object.assign(unit(2440+coords[0],makeProfile(jungleFrontHero)),{x:2440+coords[0],y:2440+coords[1],inv:0,dead:Infinity,a:Math.PI});b=o;units=[p,o];profiles=units.map(q=>q.profile);if(form){p.profile.level=3;if(!chooseSkill(p,'druid_'+form+'_form'))throw Error('form');p.profile.level=1;p.morphUntil=0;p.act=1;p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina}wild.reset();for(const w of wild.targets()){w.x=7900;w.y=4800;w.until=900;w.ready=900}camera();return [p,o]}
 function adv(s,hz=60,world=false,fn=()=>{}){let r=s;while(r>1e-8){let d=Math.min(r,1/hz);if(world)stepMatch(d);else{time+=d;stepCombatFrame(d)}fn();r-=d}}
 function ring(){let rs=[],orig=g.arc;g.arc=function(x,y,r,...a){rs.push(r);return orig.call(this,x,y,r,...a)};try{drawRangedAttackRange()}finally{g.arc=orig}return rs}
 for(const hz of [30,60,144]){
  for(const side of [-.3,.3]){
   let [q,o]=setup(druidHero,'bear','practice',[447+side,0]);const m=q.profile.heroClass.skills[0],hp=o.hp;requestSkill(q,0,0);adv(.9,hz);check(['bear Q edge',hz,side],m.projectileRange===390&&(hp-o.hp===14)===(side<0),{hp:hp-o.hp,range:m.projectileRange,offset:side})
  }
  let [q,o]=setup(druidHero,'bear','practice',[240,0]);tiles[cell({x:q.x+80,y:q.y})]=6;const hp=o.hp;requestSkill(q,0,0);adv(.95,hz);check(['bear Q wall',hz],o.hp===hp,{hp:o.hp})
  for(const i of [0,1,2]){
   let [q,o]=setup(druidHero,'bear');const m=basicKit(q)[i],range=m.range*1.78;o.x=q.x+range-.1;const inside=inSwing(q,o,m);o.x=q.x+range+.1;check(['bear basic range',hz,i],m.range===[53,55,51][i]&&inside&&!inSwing(q,o,m),{range,inside})
  }
  ;[q,o]=setup(lancerHero,'','practice',[78,0]);const before=q.hp;requestSkill(q,0,0);const tok=q.contacts;adv(.24,hz);const hit1=hit(o,q,{damage:10,kick:160,isItem:true,status:{type:'stun',duration:1}},true,false);const retained=q.contacts===tok&&q.activeMove?.lance==='q'&&q.stunUntil<=time,immediate=q.hp;adv(1.25,hz);check(['Q CC keeps 5',hz],hit1&&retained&&immediate===before-10&&practiceLog.length===5&&practiceLog.reduce((a,x)=>a+x.dmg,0)===70,{hit1,retained,immediate,before,hp:q.hp,log:practiceLog})
  ;[q,o]=setup(lancerHero,'','practice',[78,0]);requestSkill(q,0,0);adv(.1,hz);hit(o,q,{damage:999,exact:true,kick:0},true,false);check(['Q death',hz],!q.hp&&!q.activeMove,{hp:q.hp,act:q.act})
  ;[q,o]=setup(lancerHero,'','practice',[70,30]);keys={KeyD:true};const ohp=o.hp;requestSkill(q,1,0);const move=q.activeMove;let ev=null;adv(1,hz,false,()=>{if(!ev&&o.hp<ohp)ev={dur:o.dur,inv:o.inv,act:o.act,t:time}});const elapsed=ev?time-ev.t:0;adv(Math.max(0,.93-elapsed),hz);const mid=o.act;adv(.25,hz);check(['E launch longer',hz],ev?.dur===1.14&&ev?.act===7&&ev.inv<=.68+1e-6&&mid===7&&o.act===1&&ohp-o.hp===10&&move.rideHits.get(o)===1,{ev,mid,end:o.act,damage:ohp-o.hp})
  for(const [core,bush,expected] of [[false,false,200],[true,false,200],[true,true,350]]){
   let [q,o]=setup(druidHero,'wolf','practice',[650,0]);if(core){q.profile.level=6;chooseSkill(q,'druid_wolf_ambush');q.profile.level=1}if(bush)tiles[cell(q)]=5;const rings=ring(),x=q.x;requestSkill(q,1,0);const dr=q.activeMove?.dashRange,cdRing=ring();adv(.85,hz);check(['wolf E ring and travel',hz,core,bush],rings.includes(expected)&&dr===expected&&cdRing.length===0&&Math.abs(q.x-x-expected)<.5,{rings,dr,cdRing,d:q.x-x})
  }
 }
 let [q,o]=setup(jungleFrontHero,null,'ffa',[450,0]);const h=o.hp,base=bodyScale(q);wild.pickup(q,{id:'giant-mushroom',x:q.x,y:q.y});check('giant held not active',q.held==='giant-mushroom'&&!(q.large>time)&&bodyScale(q)===base,{held:q.held,large:q.large});check('full rejects duplicate',!wild.pickup(q,{id:'giant-mushroom',x:q.x,y:q.y}),q.held);wild.use(q,0);check('giant use and size',!q.held&&q.large===time+3&&Math.abs(bodyScale(q)/base-1.6)<.001,{large:q.large,scale:bodyScale(q)});hit(q,o,{damage:20,kick:0},false,true);check('giant direct dmg+15%',h-o.hp===23,h-o.hp);o.inv=0;let before=o.hp;hit(q,o,{damage:20,exact:true,isItem:true,kick:0},false,true);check('giant does not buff fixed item damage',before-o.hp===20,before-o.hp);time+=3.001;wild.tick(1/60);o.inv=0;before=o.hp;hit(q,o,{damage:20,kick:0},false,true);check('giant expires and normal damage resumes',!q.large&&before-o.hp===20,{large:q.large,dmg:before-o.hp});
 for(const [d,yes] of [[79.9,true],[80.1,false]]){[q,o]=setup(jungleFrontHero,null,'ffa',[d,0]);wild.pickup(q,{id:'banana-peel'});wild.use(q,0);wild.tick(1/60);check(['banana boundary',d],(o.act===7)===yes,{act:o.act,inv:o.inv,dur:o.dur})}
 ;[q,o]=setup(jungleFrontHero,null,'ffa',[40,0]);wild.pickup(q,{id:'banana-peel'});wild.use(q,0);o.inv=.1;wild.tick(1/60);check('banana waits immunity',o.act===1,o.act);o.inv=0;wild.tick(1/60);check('banana after immunity, no damage',o.act===7&&o.dur===.8&&o.hp===maxHp(o),{act:o.act,dur:o.dur,hp:o.hp})
 let combos=[];
 for(const [hero,form] of [[druidHero,'bear'],[lancerHero,null],[jungleFrontHero,null]]){
  ;[q,o]=setup(hero,form,'ffa',[59,0]);wild.pickup(q,{id:'banana-peel'});q.combo=2;q.until=time+2;attack(q,0);let started=false,launchAt=0;for(let j=0;j<60;j++){adv(1/120,120,true);if(o.act===7){launchAt=time;started=true;break}}
  if(!started){combos.push({hero:q.profile.heroClass.id,started});continue}
  keys={KeyD:true};requestPlayerDash();let actualDash=q.act===5;adv(.28,120,true);let gap=dist(q,o),moved=0;while(dist(q,o)>59&&moved<.25){adv(1/120,120,true);moved+=1/120}keys={};const dropAt=time,dropGap=dist(q,o);wild.use(q,0);const used=!q.held;let trap=false,trapAt=0;for(let j=0;j<100;j++){adv(1/120,120,true);if(o.act===7&&o.dur===.8){trap=true;trapAt=time;break}}
  let chained=false;if(trap){adv(.31,120,true);q.a=aim(q,o);const oh=o.hp;attack(q,q.a);adv(.55,120,true);chained=o.hp<oh}
  combos.push({hero:q.profile.heroClass.id,actualDash,gap,dropGap,moved,used,trap,chained,launchAt,dropAt,trapAt})
 }
 check('one real knockup dash banana attack chain',combos.some(x=>x.actualDash&&x.used&&x.trap&&x.chained),combos)
 return {total:rows.length,fail:rows.filter(x=>!x.ok),sample:rows.filter(x=>Array.isArray(x.id)?x.id.includes(60):true)}
}'''
 result=pg.evaluate(code)
 # Run existing changed probes in same actual browser, controlled resets and independent fixtures.
 out={}
 for name in ['phuc-san-speed-range-cis-probe.js','c15-resupply-probe.js','cis-items-probe.js','arena-probe.js']:
  try:
   v=pg.evaluate((Path(ROOT)/'tools/qa/bot15'/name).read_text())
   if isinstance(v,list): out[name]={'n':len(v),'fail':[x for x in v if not x.get('ok',x.get('pass',True))]}
   else: out[name]=v
  except Exception as e:out[name]={'error':str(e)[:1000]}
 print(json.dumps({'nativeClick':{'pre':pre,'post':post},'targeted':result,'existing':out,'errors':errors},ensure_ascii=False))
 b.close()
