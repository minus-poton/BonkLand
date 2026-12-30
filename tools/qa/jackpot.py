import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("BONKLAND_URL", "http://127.0.0.1:8000/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
    page = browser.new_page(viewport={"width": 1400, "height": 900})
    errors = []
    page.on('pageerror',lambda exc: errors.append(exc.stack))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 and "jackpot" in res.url else None)
    def select(mode):
        page.goto(url)
        if mode == "ffa":
            page.evaluate("""()=>{
              const deal=dealBotHeroes
              dealBotHeroes=count=>{
                const roster=deal(count)
                if(count&&!roster.includes(jackpotHero))roster[0]=jackpotHero
                return roster
              }
            }""")
        page.locator(f'[data-mode="{mode}"]').click()
        page.locator('.hero-card', has_text='Jackpot').click()
        page.wait_for_function("!document.getElementById('heroConfirm').disabled", timeout=90000)
        page.locator('#heroConfirm').click()
        page.wait_for_function("ready && time>.25")

    select("practice")
    page.evaluate("cancelAnimationFrame(matchFrame)")
    page.evaluate(Path(__file__).with_name("balance-v2.js").read_text(encoding="utf8"))
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame)
      bot=false
      const check=(v,k)=>{if(!v)throw Error(k)}
      const step=n=>{for(let j=0;j<n;j++){stepMatch(1/60);updateVfx(1/60)}}
      const render=()=>{resetCanvasFrame();world();drawArrows();wild.overlay();g.restore();jackpot.hud();refreshActiveHud()}
      p.held='sword'
      attack(p,0)
      check(castHeroSkill(p,1,0)&&p.act===2,'roll during combat')
      const result=p.spin777.id
      check(!castHeroSkill(p,1,0),'duplicate')
      for(let j=0;j<15;j++){step(10);render()}
      check(p.win777===result&&p.held==='sword','reward')
      for(const id of ['chicken','magnet','banana-peel','sword','giant-mushroom','bomb','shield','morph-charm']){
       p.profile.skillReady[1]=0
       p.win777=id
       check(castHeroSkill(p,1,0),id)
       check(!p.win777&&p.held==='sword'&&p.profile.skillReady[1]>time,'slot '+id)
       step(3);render()
       if(id==='shield'){
        const end=p.shield
        requestPlayerDash()
        check(p.act===5&&p.shield===end&&end>time,'dash')
        step(20);wild.lowerShield(p)
       }
       if(id==='bomb'){for(let j=0;j<12;j++){step(5);render()}}
      }
      const hp=p.hp
      p.inv=0
      p.profile.skillReady[1]=0
      check(p.disguise&&castHeroSkill(p,1,0)&&p.disguise,'tree E1')
      itemDamage(p,40,null,'Bom')
      check(!p.disguise&&p.hp===hp,'tree save')
      itemDamage(p,40,null,'Bom')
      check(p.hp===hp-20,'item reduction')
      p.inv=0
      hit(b,p,{damage:10,kick:0,status:{type:'stun',duration:2}},false,false,null,2,0)
      check(p.hp===hp-30,'hero damage untouched')
      check(Math.abs(p.stunUntil-time-1)<.01,'stun')
      render()
    }""")
    select("ffa")
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame)
      if(units.length!==10||!jackpot.active(p))throw Error('roster')
      const gambler=units.slice(1).find(jackpot.active)
      if(!gambler)throw Error('missing bot')
      if(!gambler.spin777&&!gambler.win777&&!botCast(gambler,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},p,200,0))throw Error('bot E1')
      for(let i=0;i<360;i++){stepMatch(1/60);updateVfx(1/60)}
      resetCanvasFrame();world();drawArrows();wild.overlay();g.restore()
    }""")
    assert not errors,errors
    print("PASS Jackpot")
