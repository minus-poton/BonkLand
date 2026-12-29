import os
from playwright.sync_api import sync_playwright

url = os.getenv("BONKLAND_URL", "http://127.0.0.1:8000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    page = browser.new_page(viewport={"width": 1400, "height": 900})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 and "pirate" in res.url else None)
    page.goto(url + "?pirate")
    page.wait_for_function("typeof ready !== 'undefined' && ready", timeout=60000)
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame)
      const check=(value,msg)=>{if(!value)throw Error(msg)}
      const step=n=>{for(let i=0;i<n;i++){stepMatch(1/60);updateVfx(1/60)}}
      const render=()=>{resetCanvasFrame();world();drawArrows();piratePreview.paint();g.restore()}
      check(matchMode==='practice'&&p.profile.heroClass.id==='pirate','practice')
      check(!heroClasses.pirate&&!HERO_LIST.includes(p.profile.heroClass),'roster')
      p.x-=86
      step(2)
      check(p.held==='bomb','pickup')
      p.x+=86
      requestSkill(p,1,0)
      const end=p.profile.skillReady[1]
      check(end>time&&p.held==='bomb'&&p.activeMove?.firearm==='E','first')
      refreshActiveHud()
      check(ui.active.children[1].textContent.includes('Bom'),'HUD bomb')
      step(36);render();step(70)
      check(b.hp<maxHp(b),'damage')
      p.stunUntil=time+1
      requestSkill(p,1,0)
      check(p.held==='bomb'&&!p.activeMove,'stun')
      p.stunUntil=0
      p.paralyzeUntil=time+1
      requestSkill(p,1,0)
      check(p.held==='bomb'&&!p.activeMove,'paralyze')
      p.paralyzeUntil=0
      requestSkill(p,1,0)
      check(p.held===null&&p.profile.skillReady[1]===end&&p.activeMove?.firearm==='E','second')
      refreshActiveHud()
      check(ui.active.children[1].dataset.state==='cooldown','HUD cooldown')
      step(105);requestSkill(p,1,0)
      check(!p.activeMove,'third')
      const hp=b.hp
      requestSkill(p,0,0);step(10);render();step(30)
      check(b.hp<hp,'Q hit')
      for(let i=0;i<3;i++){attack(p,0);step(14);render();step(Math.ceil(p.dur*60)-13)}
      for(let i=5;i<=7;i++){action(p,i,.5,0);p.t=.2;render()}
      action(p,1,0,0)
      p.held='bomb'
      p.profile.skillReady=[0,time+.3]
      requestSkill(p,0,0)
      check(p.activeMove?.firearm==="Q","Q started")
      step(8)
      requestSkill(p,1,0)
      check(p.pendingSkill?.index===1,'queue')
      step(26)
      check(p.activeMove?.firearm==='E'&&p.held==='bomb'&&p.profile.skillReady[1]>time,'ready while queued')
      step(105)
      p.heldNext='shield'
      requestSkill(p,1,0)
      check(p.held==='shield'&&!p.heldNext,'next item')
      restart()
      check(!p.held&&units[0]===p&&piratePreview.active(p),'reset')
    }""")
    page.on("request", lambda req: errors.append(req.url) if "/pirate-test/" in req.url or "/pirate-preview.js" in req.url else None)
    page.goto(url)
    page.locator('[data-mode="ffa"]').click()
    page.locator('#heroConfirm').click(timeout=60000)
    page.wait_for_function("ready && matchMode==='ffa' && time>.25")
    page.evaluate("""()=>{
      if(piratePreview||heroClasses.pirate)throw Error('pirate registered outside test')
      if(pause||units.length!==16)throw Error('FFA did not start')
      if(units.some(q=>q.profile.heroClass.id==='pirate'))throw Error('FFA')
    }""")
    page.wait_for_timeout(400)
    assert not errors, errors
    browser.close()
    print("Pirate practice OK")
