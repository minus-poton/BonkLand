from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, os, sys
from playwright.sync_api import sync_playwright
from run import ServerHandler
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[2]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(ServerHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("BONK_CHROMIUM"),args=["--no-sandbox","--disable-dev-shm-usage"])
    page=browser.new_page(viewport={"width":1280,"height":800})
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    page.locator('[data-mode="ffa"]').click()
    page.locator("#heroConfirm").click(timeout=60000)
    page.wait_for_function("typeof ready!=='undefined' && ready && time>0")
    page.evaluate("cancelAnimationFrame(matchFrame)")
    rows=[]
    long=len(sys.argv)>2 and sys.argv[2]=="strategies"
    probe="r4-ai-strategies.js" if long else "r4-ai-probe.js"
    for mode in (["boar","ally"] if long else ["edge","detour","occluded","seen"]):
        for seed in (range(24046,24048) if long else range(4041,4053)):
            try:
                row=page.evaluate((here/probe).read_text(),{"mode":mode,"seed":seed})
            except Exception as err:
                row={"mode":mode,"error":str(err),"pass":False}
            row["seed"]=seed
            print(json.dumps(row),flush=True)
            rows.append(row)
    print(json.dumps({"passed":sum(1 for r in rows if r["pass"]),"total":len(rows),"errors":errors}))
    browser.close()
    sys.exit(0 if all(r["pass"] for r in rows) and not errors else 1)
