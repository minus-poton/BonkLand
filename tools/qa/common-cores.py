import functools,threading,json,sys,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parents[2]); out=sys.argv[2] if len(sys.argv)>2 else None
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root));threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--mute-audio'])
 page=b.new_page(viewport={'width':1280,'height':840});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto(url,wait_until='domcontentloaded');page.locator('[data-mode=practice]').click();page.locator('.hero-card',has_text='Tiêu Dao').click()
  page.wait_for_function("!document.querySelector('#heroConfirm').disabled",timeout=60000);page.locator('#heroConfirm').click();page.wait_for_function('ready&&time>.05',timeout=60000)
  page.evaluate('()=>{cancelAnimationFrame(matchFrame);p.profile.level=15;p.profile.skills=[];showChoices()}')
  core_ids=['basic_focus','spellcraft','ranged_mail','duel_mail','battle_momentum','quick_recovery']
  icons=page.evaluate("""async(ids)=>{return await Promise.all(ids.map(async id=>{
    const def=passiveMap[id],img=new Image(); img.src=resolveAssetUrl(def.icon); await img.decode();
    return {id,src:def.icon,w:img.naturalWidth,h:img.naturalHeight};
  }))}""",core_ids)
  assert len({i['src'] for i in icons})==6 and all(i['w']==192 and i['h']==192 for i in icons),icons
  picked=[]
  for core in ['basic_focus','haste','duel_mail','battle_momentum','quick_recovery']:
   page.evaluate('()=>{practicePage=0;showChoices()}')
   for i in range(24):
    loc=page.locator('[data-passive="'+core+'"]')
    if loc.count() and loc.is_visible():
     loc.click();picked.append(core);break
    if page.locator('#practiceNext').is_disabled():raise AssertionError('missing card '+core)
    page.locator('#practiceNext').click()
   else:raise AssertionError('missing paged card '+core)
   page.wait_for_function('(id)=>p.profile.skills.includes(id)',arg=core)
  assert page.evaluate('p.profile.skills.length')==5
  assert page.locator('#slots img').count()==5
  assert page.locator('#slots img').evaluate_all('(imgs)=>Promise.all(imgs.map(i=>i.decode())).then(()=>imgs.every(i=>i.naturalWidth>0))')
  card_data=page.evaluate('p.profile.skills.map(id=>({id,name:passiveMap[id].name,desc:passiveMap[id].desc}))')
  page.evaluate('()=>{p.profile.skills=[];practicePage=0;showChoices()}')
  for core in ['spellcraft','ranged_mail']:
   page.evaluate('()=>{practicePage=0;showChoices()}')
   for i in range(24):
    loc=page.locator('[data-passive="'+core+'"]')
    if loc.count() and loc.is_visible():
     loc.click();picked.append(core);break
    if page.locator('#practiceNext').is_disabled():raise AssertionError('missing card '+core)
    page.locator('#practiceNext').click()
   else:raise AssertionError('missing paged card '+core)
   page.wait_for_function('(id)=>p.profile.skills.includes(id)',arg=core)
  card_data.extend(page.evaluate('p.profile.skills.map(id=>({id,name:passiveMap[id].name,desc:passiveMap[id].desc}))'))
  assert set(core_ids).issubset(picked)
  assert page.locator('#slots img').count()==2
  assert page.locator('#slots img').evaluate_all('(imgs)=>Promise.all(imgs.map(i=>i.decode())).then(()=>imgs.every(i=>i.naturalWidth>0))')

  results=page.evaluate('''()=>{
    let checks=0;const check=(v,msg)=>{if(!v)throw Error(msg);checks++},eq=(a,b,msg)=>check(Math.abs(a-b)<1e-7,msg);
    const heroes=HERO_LIST.map(h=>h.id),families=[['keen','basic_focus','spellcraft'],['guard','ranged_mail','duel_mail'],['dodge','battle_momentum']];
    let familyChecks=0;for(const id of heroes){
      const h=HERO_LIST.find(q=>q.id===id),q=unit(1000,makeProfile(h));q.profile.level=15;
      if(h===druidHero){q.profile.lockedBranch='poison';}
      const allowed=()=>new Set(availablePassives(q).map(x=>x.id)),initial=allowed();
      for(const ids of families)for(const first of ids){q.profile.skills=[];if(!initial.has(first))continue;check(chooseSkill(q,first),'choose '+id+' '+first);for(const second of ids)if(second!==first){check(!allowed().has(second),'family offer '+id+' '+second);check(!chooseSkill(q,second),'family gate '+id+' '+second);familyChecks+=2}}
      q.profile.skills=[];
      if(id==='jackpot'){check(!allowed().has('spellcraft'),'Jackpot no skill damage core');check(allowed().has('haste'),'Jackpot Haste still available')}
    }
    const druid=unit(1000,makeProfile(druidHero));druid.profile.level=3;const dr=availablePassives(druid);check(dr.length===3&&dr.every(v=>v.branch),'Druid branch exactly three');
    const make=(hero,skills=[])=>{const q=unit(2500,makeProfile(heroClasses[hero]));q.y=2440;q.hp=maxHp(q);q.inv=0;q.profile.skills=skills.slice();q.a=0;q.dead=Infinity;return q};
    const damage=(hero,core,enemyCore,kind)=>{
     time=11;tiles.fill(0);left=topRow=0;queue=0;const q=make(hero,core),o=make('frontliner',enemyCore);o.x=q.x+55;o.y=q.y;o.hp=10000;q.inv=o.inv=0;p=q;b=o;units=[q,o];profiles=[q.profile,o.profile];wild.reset();let m;
     if(kind==='basic')m=basicKit(q)[0];else if(kind==='skill')m=q.profile.heroClass.skills[0];else m={isItem:true,damage:40,kick:0}
     const old=o.hp;hit(q,o,m,false,true,null,2,kind==='proj'?0:null);return old-o.hp
    };
    for(const hero of ['frontliner','marksman','windwalker','assassin']){
      let a=damage(hero,[],[],'basic');check(a>0,'basic positive '+hero);
      check(damage(hero,['keen'],[],'basic')>=a,'legacy keen');
      check(damage(hero,['basic_focus'],[],'basic')>damage(hero,['keen'],[],'basic'),'basic focus meaningful');
      eq(damage(hero,['spellcraft'],[],'basic'),a,'spellcraft no basic damage');
      eq(damage(hero,['basic_focus'],[],'item'),damage(hero,[],[],'item'),'basic not item');
    }
    for(const hero of ['frontliner','assassin','marksman','windwalker','ninja','pirate','swordsman']){
     const q=make(hero,[]);for(let i=0;i<2;i++){const m=q.profile.heroClass.skills[i];if(!m.cooldown||m.passiveSlot)continue;q.profile.skills=[];const c=effectiveSkillCooldown(q,m);q.profile.skills=['haste'];eq(effectiveSkillCooldown(q,m),c*.82,'legacy cooldown retained')}
    }
    const direct=(armor,projectile,item=false)=>{
      time=12;tiles.fill(0);left=topRow=0;queue=0;const a=make('frontliner',[]),v=make('frontliner',armor);v.x=a.x+60;v.y=a.y;v.hp=1000;p=a;b=v;units=[a,v];profiles=[a.profile,v.profile];wild.reset();
      const m={damage:100,range:100,arc:2,kick:0,isItem:item};const old=v.hp;hit(a,v,m,false,true,null,2,projectile?0:null);return old-v.hp;
    };
    eq(direct([],false),100,'direct melee baseline');eq(direct([],true),100,'direct proj baseline');
    eq(direct(['ranged_mail'],true),72,'ranged matching');eq(direct(['ranged_mail'],false),100,'no opposite penalty');
    eq(direct(['duel_mail'],false),72,'melee matching');eq(direct(['duel_mail'],true),100,'no opposite penalty');
    eq(direct(['ranged_mail'],true,true),direct([],true,true),'item not affected');
    eq(direct(['guard'],true),85,'legacy guard 15%');
    const heal=(core)=>{
      time=0;const a=make('frontliner',core);p=a;b=a;units=[a];profiles=[a.profile];a.hp=24;a.lastCombat=0;wild.reset();for(const o of wild.targets())Object.assign(o,{x:6000,y:4000,ready:Infinity,until:Infinity,state:'idle'});items=[];loot.length=0;
      for(let i=0;i<600;i++){time+=1/60;wild.tick(1/60)}
      return a.hp;
    };
    check(heal(['quick_recovery'])>heal([]),'recovery value');
    const q=make('frontliner',['battle_momentum']),o=make('frontliner',[]);q.stamina=.25;o.hp=30;time=1;const m={damage:10};check(triggerBattleMomentum(q,o,10,m)===true,'momentum activates');eq(q.stamina,1,'immediate');check(!triggerBattleMomentum(q,o,10,m),'no spam');time=7;o.hp=0;check(!triggerBattleMomentum(q,o,10,m),'no lethal reward');
    return {checks,familyChecks,druid:dr.map(x=>x.id)}
  }''')
  report={'picked':card_data,'icons':icons,'checks':results,'pageErrors':errors}
  print(json.dumps(report,ensure_ascii=False));assert not errors
  if out: json.dump(report,open(out,'w'),ensure_ascii=False,indent=2)
 finally:b.close();server.shutdown()
