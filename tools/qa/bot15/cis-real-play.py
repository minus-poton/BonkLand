import json, time, math, random, os, pathlib, threading, traceback, tempfile, sys, subprocess, hashlib
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
root=pathlib.Path(os.environ.get('BONK_QA_OUT') or tempfile.mkdtemp(prefix='bonk-cis-real-'));(root/'root').mkdir(parents=True,exist_ok=True)
source=pathlib.Path(__file__).resolve().parents[3]
files=sorted(subprocess.check_output(['git','ls-files','-z','src','styles','heroes','assets','index.html'],cwd=source).decode().split('\0'))
manifest=''.join(hashlib.sha256((source/f).read_bytes()).hexdigest()+'  '+f+'\n' for f in files if f)
(root/'SHA').write_text(hashlib.sha256(manifest.encode()).hexdigest())
(root/'root'/'source-before.sha256').write_text(manifest)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
sv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(source)));threading.Thread(target=sv.serve_forever,daemon=True).start()
rep={'sha':(root/'SHA').read_text().strip(),'kind':'normal real-time rendered FFA using mouse/keyboard via Playwright; policy reads visible world state only, no engine mutations or artificial XP/positions','errors':[],'intervals':[]}
rng=random.Random(552)
probe="""()=>{const screen=q=>({x:q.x-camX,y:q.y-camY}), on=q=>{let a=screen(q);return a.x>165&&a.x<1000&&a.y>110&&a.y<690},seen=q=>on(q)&&visible(q,p)&&clearPath(p,q), rel=q=>({...screen(q),d:dist(p,q)});const target=units.filter(q=>q!==p&&q.hp>0&&!q.disguise&&seen(q)).sort((a,b)=>dist(p,a)-dist(p,b))[0], heal=items.filter(q=>q.kind===0&&!q.air&&on(q)&&clearPath(p,q)).sort((a,b)=>dist(p,a)-dist(p,b))[0], food=loot.filter(q=>on(q)&&clearPath(p,q)).sort((a,b)=>dist(p,a)-dist(p,b))[0];const boss=wild.targets().filter(q=>q.hp>0&&q.id==='mushroom-king'&&on(q)&&clearPath(p,q)).sort((a,b)=>dist(p,a)-dist(p,b))[0],boar=wild.targets().filter(q=>q.hp>0&&q.id==='wild-boar'&&on(q)&&q.state==='windup').sort((a,b)=>dist(p,a)-dist(p,b))[0];return {boss:boss&&{...rel(boss),hp:boss.hp,id:boss.id},boar:boar&&rel(boar),bosses:wild.targets().filter(q=>q.hp>0).map(q=>({id:q.id,hp:Number.isFinite(q.hp)?q.hp:null,state:q.state})),heldItem:p.held||null,shield:p.shield>time,disguise:p.disguise,t:time,hp:p.hp,max:maxHp(p),st:p.stamina,act:p.act,lev:p.profile.level,skills:p.profile.skills,k:p.profile.kills,d:p.profile.deaths,a:p.profile.assists,where:screen(p),usr:p.profile.heroClass.name,cd:p.profile.skillReady.map(t=>Math.max(0,t-time)),target:target&&{...rel(target),id:target.profile.heroClass.name,hp:target.hp,max:maxHp(target),lev:target.profile.level},food:food&&rel(food),heal:heal&&rel(heal),center:{x:W*T/2-camX,y:H*T/2-camY},score:score.textContent,stats:units.map(q=>({hero:q.profile.heroClass.id,form:q.profile.activeForm||null,k:q.profile.kills,d:q.profile.deaths,a:q.profile.assists,lv:q.profile.level})),safe:units.every(q=>Number.isFinite(q.x+q.y+q.hp+q.stamina)),rank:profiles.slice().sort((a,b)=>b.kills-a.kills||(b.kills+b.assists)/Math.max(1,b.deaths)-(a.kills+a.assists)/Math.max(1,a.deaths)).indexOf(p.profile)+1}}"""
def collect():
 with sync_playwright() as pl:
  br=pl.chromium.launch(**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  pg=br.new_page(viewport={'width':1280,'height':800},device_scale_factor=1)
  pg.on('crash',lambda:rep['errors'].append('Renderer crashed'))
  pg.on('pageerror',lambda x:rep['errors'].append(str(x)))
  pg.on('response',lambda x:rep['errors'].append(str(x.status)+' '+x.url) if x.status>=400 and 'favicon' not in x.url else None)
  pg.goto('http://127.0.0.1:%s/'%sv.server_port);pg.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=60000)
  pg.locator('[data-mode=ffa]').click();pg.locator('#heroIndicators button[aria-label="Druid"]').click();pg.locator('#heroConfirm').click();pg.wait_for_function('ready&&time>0',timeout=90000)
  pg.evaluate("""()=>{window.qa={frame:[],end:0,start:performance.now()-1000*time};let last;function watch(ts){if(last)qa.frame.push(ts-last);last=ts;if(time>=360){qa.end=performance.now();return}requestAnimationFrame(watch)}requestAnimationFrame(watch)}""")
  rect=pg.locator('.arena canvas').bounding_box(); print('live',rect,flush=True)
  bx,by,bw,bh=[rect[k] for k in ('x','y','width','height')]
  counts={'clicks':0,'q':0,'e':0,'dash':0,'choice':0,'cycles':0,'boss_attacks':0,'items':0}; hist=set();keys=set()
  def point(q):return (bx+max(165,min(1000,q['x']))*bw/1200,by+max(110,min(690,q['y']))*bh/800)
  def direct(goal,away=False):
   dx=goal['x']-s['where']['x'];dy=goal['y']-s['where']['y']
   if away:dx=-dx;dy=-dy
   return set((['d' if dx>0 else 'a'] if abs(dx)>16 else [])+(['s' if dy>0 else 'w'] if abs(dy)>16 else []))
  def keyset(want):
   nonlocal keys
   for k in keys-want:pg.keyboard.up(k)
   for k in want-keys:pg.keyboard.down(k)
   keys=want
  start=time.monotonic()
  while time.monotonic()-start<435:
   s=pg.evaluate(probe);t=s['t'];band=int(t//30)
   if band not in hist:
    hist.add(band);rep['intervals'].append(s);(root/'root'/'progress.json').write_text(json.dumps(rep,ensure_ascii=False));print('t',round(t,1),s['lev'],s['k'],s['d'],s['rank'],flush=True)
   if t>=360:break
   if not s['safe'] or s['score'].startswith('Lỗi game'):raise RuntimeError(str(s))
   if pg.locator('.pick').first.is_visible():
    keyset(set())
    picks=pg.locator('.pick')
    n=picks.count()
    ix=next((i for i in range(n) if any(w in picks.nth(i).inner_text() for w in ('Độc I','Độc II','Độc III','Nhẹ bước','Khát máu'))),0)
    pg.keyboard.press(str(ix+1));counts['choice']+=1
   target=s.get('target');heal=s.get('heal');food=s.get('food');boss=s.get('boss');boar=s.get('boar');held=s.get('heldItem')
   if s['hp']<=0:keyset(set());pg.wait_for_timeout(240);continue
   if boar and boar['d']<260: keyset(direct(boar,away=True));pg.keyboard.press('Space');counts['dash']+=1
   elif heal and s['hp']<s['max']*.58: keyset(direct(heal))
   elif boss and (not target or target['d']>185) and s['hp']>s['max']*.35:
    keyset(direct(boss) if boss['d']>155 else set());pg.mouse.move(*point(boss));
    if boss['d']<235:pg.mouse.click(*point(boss));counts['boss_attacks']+=1
   elif target and (target['d']<220 or target['lev']<=s['lev']+1):
    fleeing=(s['hp']<s['max']*.26 and target['hp']>s['hp']*1.4) or (target['d']<80 and s['hp']<s['max']*.65)
    keyset(direct(target,away=fleeing) if target['d']>145 or fleeing else set())
    pg.mouse.move(*point(target))
    if fleeing and s['st']>=1 and s['act']==1:
     pg.keyboard.press('Space');counts['dash']+=1
    elif not fleeing:
     if target['d']<190 and s['cd'][0]<=0.02:pg.keyboard.press('q');counts['q']+=1
     elif target['d']<120 and s['cd'][1]<=0.02:pg.keyboard.press('e');counts['e']+=1
     elif target['d']<190:pg.mouse.click(*point(target));counts['clicks']+=1
     elif target['d']<215 and s['st']>=2 and s['act']==1:pg.keyboard.press('Space');counts['dash']+=1
   elif food:keyset(direct(food))
   elif t>120:keyset(direct(s['center']))
   else:
    if counts['cycles']%12==0:keyset({rng.choice('wasd')})
   if held and not s['shield'] and s['act']==1 and (target or held=='morph-charm') and counts['cycles']%3==0:
    pg.mouse.click(*(point(target) if target else point(s['where'])),button='right');counts['items']+=1
   counts['cycles']+=1
   pg.wait_for_timeout(230)
  keyset(set());pg.wait_for_function('time>=360',timeout=10000)
  rep['final']=pg.evaluate(probe);rep['counts']=counts;rep['duration']=pg.evaluate("""()=>({sim:time,wall:matchWall,real:(qa.end-qa.start)/1000,frames:qa.frame.length,fps:1000*qa.frame.length/qa.frame.reduce((a,b)=>a+b,0),p95:qa.frame.sort((a,b)=>a-b)[Math.floor(qa.frame.length*.95)]})""")
  pg.screenshot(path=str(root/'root'/'finish.png'));rep['restart_ok']=False;pg.locator('#endReplay').click();pg.wait_for_function('ready&&time>0&&time<2&&units.length===16',timeout=10000);rep['restart_ok']=pg.evaluate('profiles.every(q=>q.kills===0&&q.deaths===0)&&p.profile.level===1');br.close()
try: collect()
except Exception as e: rep['errors'].append(str(e));traceback.print_exc()
finally:
 (root/'root'/'play.json').write_text(json.dumps(rep,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in rep.items() if k!='intervals'},ensure_ascii=False),flush=True)

sys.exit(int(bool(rep["errors"] or not rep.get("restart_ok") or rep.get("duration",{}).get("sim")!=360)))
