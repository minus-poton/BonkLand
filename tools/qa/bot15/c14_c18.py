import functools
import json
import os
import sys
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parents[2]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("BONK_CHROMIUM"), args=["--no-sandbox", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    page.locator('[data-mode="ffa"]').click()
    page.locator("#heroConfirm").click(timeout=60000)
    page.wait_for_function("ready && time > 0")
    result = page.evaluate((HERE / "c14-c18-probe.js").read_text())
    print(json.dumps({"fixtures": result}, ensure_ascii=False), flush=True)
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame);if(catchupJob!==null)clearTimeout(catchupJob);catchupJob=null;timedInputs=[];
      matchMode='ffa';matchWall=time=20;wallStamp=performance.now()+3600000;bot=false;pause=false;left=topRow=0;tiles.fill(0);queue=0;keys={};previewRank=0;
      items.length=loot.length=arrows.length=0;refill=itemRefill=Infinity;bursts=[];resetVfx();
      units=[0,1,2].map(i=>Object.assign(unit(0,makeProfile(heroClasses.frontliner)),{x:2440+160*i,y:2200,inv:0,dead:Infinity,regen:Infinity}));profiles=units.map(q=>q.profile);[p,b]=units;
      b.profile.level=15;b.hp=maxHp(b);p.profile.level=6;p.hp=maxHp(p);p.profile.offer={slot:0,options:[passiveMap.stamina_break]};showChoices();
      mouse={x:p.x+500-camX,y:p.y-camY};wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
      camera()
    }""")
    page.locator("#choices button").filter(has_text="Phá Thể Lực").click()
    page.evaluate("()=>{p.profile.offer={slot:1,options:[passiveMap.shield_break]};showChoices()}")
    page.locator("#choices button").filter(has_text="Phá Khiên").click()
    stage = []
    for mode in ['stamina','ward']:
        if mode == 'ward':
            page.evaluate("""()=>{resetVfx();b.hp=maxHp(b);b.stamina=b.profile.heroClass.stamina;b.x=p.x+280;b.y=p.y;b.act=1;b.held='shield';wild.use(b,Math.PI)}""")
        for i in range(3):
            page.evaluate("(i)=>{b.x=p.x+(i===2?64:300);b.y=p.y;b.inv=0;mouse={x:b.x-camX,y:b.y-camY}}",i)
            page.keyboard.press("j")
            stage.append(page.evaluate("""()=>{const act=p.act,h=b.hp,st=b.stamina,ward=b.shield;for(let j=0;j<48;j++){time+=1/60;stepCombatFrame(1/60)}camera();const text=[],fn=g.fillText;g.fillText=function(...args){if(args[0]==='Phá Khiên'||args[0]==='Phá Thể Lực')text.push(args.slice(0,3));return fn.apply(this,args)};try{drawAirVfx()}finally{g.fillText=fn};return {act,damage:h-b.hp,lost:st-b.stamina,wardBefore:ward,wardAfter:b.shield,labels:text,drain:p.profile.staminaBreakReady??0,break:p.profile.shieldBreakReady??0}}"""))
    a,b,c,d,e,f = stage
    ok = all(stage[i]["act"] == i % 3 + 2 for i in range(6)) and a["lost"] == b["lost"] == 0 and c["lost"] == 1 and len(c["labels"]) == 1 and c["labels"][0][0] == "Phá Thể Lực" and d["wardBefore"] == d["wardAfter"] and e["wardBefore"] == e["wardAfter"] and f["wardBefore"] > 0 and f["wardAfter"] == 0 and f["damage"] == f["lost"] == 0 and len(f["labels"]) == 1 and f["labels"][0][0] == "Phá Khiên"
    print(json.dumps({"trustedUI":{"pass":ok,"stage":stage},"errors":errors}, ensure_ascii=False), flush=True)
    browser.close()
    sys.exit(int(not ok or bool(result["fail"]) or bool(errors)))
