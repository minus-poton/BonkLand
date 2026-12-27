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
    result = page.evaluate((HERE / "c12-plunder-probe.js").read_text())
    print(json.dumps({"fixture": result}, ensure_ascii=False), flush=True)
    page.evaluate("""()=>{
      cancelAnimationFrame(matchFrame);if(catchupJob!==null)clearTimeout(catchupJob);catchupJob=null;timedInputs=[];
      matchMode='ffa';matchWall=time=20;wallStamp=performance.now()+3600000;bot=false;pause=false;left=topRow=0;tiles.fill(0);queue=0;keys={};previewRank=0;
      items.length=loot.length=arrows.length=0;refill=itemRefill=Infinity;bursts=[];resetVfx();
      units=[0,1,2].map(i=>Object.assign(unit(0,makeProfile(heroClasses.frontliner)),{x:2440+160*i,y:2200,inv:0,dead:Infinity}));profiles=units.map(q=>q.profile);[p,b]=units;
      b.held='sword';b.profile.level=15;b.hp=maxHp(b);p.profile.level=6;p.hp=maxHp(p);p.profile.offer={slot:0,options:[passiveMap.plunder]};showChoices();
      mouse={x:p.x+500-camX,y:p.y-camY};wild.reset();for(const c of wild.targets()){c.x=4000;c.y=3400}
    }""")
    page.locator("#choices button").filter(has_text="Đoạt Bảo").click()
    start = page.evaluate("()=>({learned:has(p,'plunder'),icon:ui.slots.querySelector('[aria-label=\"Đoạt Bảo\"] img')?.getAttribute('src')})")
    stage = []
    for i in range(3):
        page.evaluate("(i)=>{b.x=p.x+(i===2?64:300);b.y=p.y;mouse={x:b.x-camX,y:b.y-camY};b.inv=0}",i)
        page.keyboard.press("j")
        stage.append(page.evaluate("""()=>{const act=p.act;for(let j=0;j<48;j++){time+=1/60;stepCombatFrame(1/60)}return {act,held:b.held,deadline:p.profile.plunderReady??0}}"""))
    icon = start.get("icon", "")
    ok = start["learned"] and "assets/passives/plunder.png" in icon and stage[0]["held"] == "sword" and stage[1]["held"] == "sword" and stage[2]["held"] is None and [x["act"] for x in stage] == [2,3,4] and stage[2]["deadline"] > 30
    print(json.dumps({"trustedUI":{"pass":ok,"start":start,"stage":stage},"errors":errors}, ensure_ascii=False), flush=True)
    browser.close()
    sys.exit(int(not ok or bool(result["fail"]) or bool(errors)))
