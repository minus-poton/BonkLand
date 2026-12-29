import os
from playwright.sync_api import sync_playwright

url = os.getenv("BONKLAND_URL", "http://127.0.0.1:8000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    page = browser.new_page(viewport={"width": 1400, "height": 900})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 and "pirate" in res.url else None)
    def select(mode):
        page.goto(url)
        if mode == "ffa":
            page.evaluate("""()=>{
              const deal=dealBotHeroes
              dealBotHeroes=count=>{
                const roster=deal(count)
                if(count&&!roster.includes(pirateHero))roster[0]=pirateHero
                return roster
              }
            }""")
        page.locator(f'[data-mode="{mode}"]').click()
        page.locator('.hero-card', has_text='Hải Tặc').click()
        page.wait_for_function("!document.getElementById('heroConfirm').disabled", timeout=90000)
        page.locator('#heroConfirm').click()
        page.wait_for_function("ready && time>.25")

    select("practice")
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame)
      const check=(value,msg)=>{if(!value)throw Error(msg)}
      const step=n=>{for(let i=0;i<n;i++){stepMatch(1/60);updateVfx(1/60)}}
      const render=()=>{resetCanvasFrame();world();drawArrows();pirateArt.paint();g.restore()}
      check(matchMode==='practice'&&p.profile.heroClass.id==='pirate','practice')
      check(heroClasses.pirate===pirateHero&&HERO_LIST.includes(pirateHero),'roster')
      items.push({x:p.x-86,y:p.y,kind:3})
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
      practiceConfig={...practiceConfig,opponent:'pirate',count:1}
      restart()
      check(!p.held&&units[0]===p&&pirateArt.active(p),'reset')
      check(pirateArt.active(b),'practice bot')
      b.held='bomb'
      check(botCast(b,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},p,dist(b,p),aim(b,p))&&b.activeMove?.firearm==='Q','bot Q')
      requestSkill(p,0,aim(p,b))
      step(10);render();step(40)
      check(botCast(b,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},p,dist(b,p),aim(b,p))&&b.activeMove?.firearm==='E','bot E')
      const botEnd=b.profile.skillReady[1]
      check(b.held==='bomb','bot priority')
      step(105)
      check(botCast(b,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},p,dist(b,p),aim(b,p))&&!b.held&&b.profile.skillReady[1]===botEnd,'bot bomb')
    }""")
    select("ffa")
    page.evaluate("""()=>{
      if(matchMode!=='ffa'||pause||units.length!==10||!pirateArt.active(p))throw Error('FFA')
      const botPirate=units.slice(1).find(q=>pirateArt.active(q))
      if(!botPirate)throw Error('bot roster')
      if(!practiceOpponents.has('pirate'))throw Error('opponent')
      if(!heroSpriteRegistry.pirate.actions[0].naturalWidth)throw Error('portrait')
    }""")
    page.wait_for_timeout(1200)
    page.evaluate("()=>{if(pause||time<.5)throw Error('match stopped')}")
    assert not errors, errors
    browser.close()
    print("Pirate practice and FFA OK")
