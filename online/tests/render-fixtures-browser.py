import json,sys,os
from playwright.sync_api import sync_playwright
origin,worker=sys.argv[1:]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 p=b.new_page(viewport={'width':1300,'height':960})
 errors=[];console=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
 try:
  p.goto(origin+'/online-play.html?server='+worker,wait_until='domcontentloaded')
  p.wait_for_function('window.BonkOnlineRender && document.querySelector("#onlineHero").options.length===11')
  counts=p.evaluate("""async()=>{const data=await fetch('/online-fixtures.json').then(r=>r.json());await BonkOnlineRender.boot({map:data.cases[0].map,roster:data.heroes.map((hero,i)=>({id:'load'+i,hero,name:hero,kind:'human'})),self:'load0'});window.fixtureData=data;cancelAnimationFrame(onlineRenderId);return data.cases.length}""")
  print('ready cases',counts,flush=True)
  results=[]
  for i in range(counts):
   r=p.evaluate("""i=>{const c=fixtureData.cases[i];cancelAnimationFrame(onlineRenderId);onlineActors.clear();onlineProjectiles.clear();onlineFrame=onlinePrevious=null;onlineEventSeq=0;pirateArt.reset();jackpot.reset();onlineRenderError=null;onlineRoster=new Map(c.roster.map(r=>[r.id,r]));tiles.set(c.map.terrain);mapTerrain();resetVfx();onlineHudKey=onlineOfferKey=onlineSkillKey='';let rendered=0;for(const f of c.frames){try{BonkOnlineRender.state(f,f.events||[]);onlinePaint(performance.now()+80);cancelAnimationFrame(onlineRenderId);if(onlineRenderError)throw onlineRenderError;rendered++}catch(error){return {hero:c.hero,type:c.type,rendered,error:String(error.stack||error),frame:f.time}}}return {hero:c.hero,type:c.type,rendered,error:null}}""",i)
   results.append(r);print(json.dumps(r,ensure_ascii=False),flush=True)
  bad=[r for r in results if r['error']]
  print(json.dumps({'cases':len(results),'renderedFrames':sum(r['rendered'] for r in results),'failures':bad,'pageErrors':errors,'consoleErrors':console[:15]},ensure_ascii=False,indent=2),flush=True)
  assert not bad and not errors and not console
 finally:b.close()
