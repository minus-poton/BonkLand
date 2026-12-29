import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    for name in ("sfx", "music", "announcer"):
        page.route("**/engine/" + name + ".js*", lambda route: route.abort())
    page.goto(os.getenv("BONKLAND_URL", "http://127.0.0.1:8000/"))
    page.locator('[data-mode="ffa"]').click()
    page.locator('.hero-card', has_text='Hải Tặc').click()
    page.wait_for_function("!document.getElementById('heroConfirm').disabled")
    page.wait_for_function("Array.from(portraits).every(img=>img.complete)")
    requests = []
    page.on("request", lambda r: requests.append(r.url) if r.resource_type == "image" else None)
    page.evaluate("()=>{document.querySelector('#heroConfirm').click();document.querySelector('#heroBack').click()}")
    page.wait_for_timeout(750)
    cancelled_count = len(requests)
    assert cancelled_count<=3, requests
    page.locator('[data-mode="practice"]').click()
    page.locator('.hero-card', has_text='Hải Tặc').click()
    page.locator('#heroConfirm').click()
    page.wait_for_function("ready&&time>.25",timeout=90000)
    print(page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame)
      const check=(v,k)=>{if(!v)throw Error(k)}
      const make=(hero,x=0)=>{
        const q=unit(0,makeProfile(hero))
        Object.assign(q,{x:p.x+x,y:p.y,dead:Infinity,hp:maxHp(q),inv:0})
        action(q,1,0,0)
        return q
      }
      p.inv=1.2
      requestPlayerDash()
      check(p.act===5&&p.inv===1.2,'respawn dash')
      const q=make(pokerManHero)
      q.paralyzeUntil=time+1
      check(!botDodge(q,{side:1,dodgeAt:0},0,true),'paralyzed dodge')
      q.paralyzeUntil=0
      q.pokerSuit='spade'
      check(botCast(q,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},b,80,0)&&controlImmuneAt(q),'bot spade')
      check(castHeroSkill(q,0,0),'Q during spade')
      q.pokerPick.pool=['club']
      check(castHeroSkill(q,0,0)&&q.pokerSuit==='club'&&basicKit(q)[2].pokerSpade,'suit switch')
      check(!skillAvailable(q,1)&&!pokerCanCleanseCast(q,1)&&!castHeroSkill(q,1,0),'shared E')
      const botQ=make(pokerManHero)
      check(botCast(botQ,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},b,260,0)&&botQ.pokerPick,'bot Q')
      const values=[]
      for(const hero of [pirateHero,ninjaHero]){
        const src=make(hero)
        for(const level of [1,8,15]){
          src.profile.level=level
          const row=[]
          for(const move of hero.skills){
            const target=make(pirateHero,60),hp=target.hp
            check(hit(src,target,move,false,true,[],2,0),'hit')
            row.push(hp-target.hp)
          }
          values.push([hero.id,level,...row])
        }
      }
      check(JSON.stringify(values.slice(0,3).map(r=>r.slice(2)))==='[[22,32],[29,42],[37,52]]','pirate scaling '+JSON.stringify(values))
      check(values[3][3]===32&&values[5][3]===55,'ninja scaling')
      const target=make(pirateHero,98)
      matchMode='ffa'
      p.held='giant-mushroom'
      check(!wild.dropHeld(p)&&p.held==='giant-mushroom','plunder giant')
      p.held='shield'
      check(wild.dropHeld(p)&&!p.held,'plunder shield')
      matchMode='practice'
      units=[p,target]
      for(const fps of [30,60,144]){
        const m={x:p.x,y:p.y,angle:0,speed:330,age:0,flight:.65,owner:p}
        for(let i=0;i<fps&&!bombContact(m,1/fps);i++){}
        check(Math.abs(m.x-p.x-73)<1e-6,'bomb '+fps+' '+(m.x-p.x))
      }
      const src=make(windHero)
      src.a=0
      const other=make(pirateHero,166)
      units=[src,target,other]
      fireArrow(src,windHero.skills[1])
      for(let i=0;i<24;i++)advanceArrows(1/60)
      check(maxHp(target)-target.hp===17&&maxHp(other)-other.hp===14,'wind '+target.hp+' '+other.hp)
      arrows.length=0
      check(swordHero.basic[2].duration===.9&&swordHero.basic[2].damage===26,'sword pacing')
      const card=make(pokerManHero)
      card.profile.skills.push('poker_card_god')
      const ranged=basicKit(card)[2]
      card.pokerSuit='spade'
      const shield=make(pirateHero,70)
      shield.shield=time+2
      shield.guardAngle=Math.PI
      const start=q.x
      check(wild.block(shield,Math.PI,q)&&q.x===start,'spade immune')
      const dummy=make(pirateHero,70)
      const before=dummy.hp
      check(hit(card,dummy,ranged,false,true,null,4,0)&&before-dummy.hp===22,'card suit snapshot')
      check(thirdBasic(card,ranged,4)&&!thirdBasic(card,pokerDiamondMove(card),4),'poker third')
      const wind=make(windHero)
      wind.profile.skills.push('wind_song','wind_xuyen','stamina_break')
      wind.act=4
      fireArrow(wind,basicKit(wind)[2])
      check(arrows.length===3&&arrows.every(a=>thirdBasic(wind,a.move,4)),'wind A3')
      arrows.length=0
      action(wind,1,0,0)
      const close=make(pirateHero,75)
      check(botCast(wind,{style:{nerve:0,space:.5,tempo:.5,greed:.5}},close,75,0,true)&&wind.activeMove.wind==='Q','defensive tornado')
      check(hit(wind,close,wind.activeMove,true,false,null,2,0)&&close.dur===1.01&&maxHp(close)-close.hp===12,'wind Q')
      const fighter=make(ninjaHero),foe=make(pirateHero,150)
      check(castHeroSkill(fighter,0,0),'ninja Q')
      check(hit(foe,fighter,{damage:9,kick:100,status:{type:'stun',duration:1}},true),'incoming hit')
      check(fighter.activeMove?.ninja==='Q'&&fighter.hp===96&&!(fighter.stunUntil>time),'Q interruption')
      const stamina=fighter.stamina
      check(ninjaDash(fighter,0)&&!ninjaDash(fighter,0)&&fighter.stamina===stamina-1,'one Q dash')
      const sx=fighter.x
      for(let i=0;i<60;i++){fighter.t+=1/60;ninjaStep(fighter,1/60,[foe])}
      check(fighter.x>sx+70&&fighter.activeMove.beat===2,'mobile Q')
      bot=true
      const ai=make(ninjaHero)
      const brain={foe,style:{nerve:0,space:.5,tempo:.5,greed:.5}}
      botBrains.set(ai,brain)
      botTrack(ai,brain,foe)
      time+=.4
      check(castHeroSkill(ai,1,0),'ninja E')
      ninjaStep(ai,.05,[foe])
      check(ai.x>sx,'bot walks in E')
      const late=make(ninjaHero)
      check(castHeroSkill(late,0,0),'late Q')
      late.t=late.dur-.05
      check(ninjaDash(late,0),'late dash')
      step(late,foe,.06)
      check(late.act===5&&late.t<late.dur,'finish late dash')
      const gun=make(pirateHero)
      gun.profile.skills.push('keen','haste')
      gun.held='bomb'
      check(castHeroSkill(gun,1,0)&&gun.held==='bomb','E before bomb')
      const end=gun.profile.skillReady[1]
      check(Math.abs(end-time-9.84)<1e-6,'haste')
      action(gun,1,0,0)
      check(castHeroSkill(gun,1,0)&&!gun.held&&gun.profile.skillReady[1]===end,'bomb cooldown')
      const enemy=make(pirateHero,65)
      check(hit(gun,enemy,gun.activeMove,false,true,null,3,0)&&maxHp(enemy)-enemy.hp===36,'keen')
      return values
    }"""))
    page.goto(os.getenv("BONKLAND_URL","http://127.0.0.1:8000/")+"tools/hero-studio.html")
    page.locator("#pvSlotList input").nth(1).set_input_files("heroes/pirate/idle.webp")
    page.wait_for_function("state.preview.slots[0] && state.preview.cols===24",timeout=5000)
    assert page.evaluate("directionRows(state.preview.slots[0])[0]===2 && layout(state.preview.slots[0],false).foot===100/128")
    assert not errors, errors
    print("Cancelled FFA requests",cancelled_count)
