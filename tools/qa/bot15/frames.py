from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright
from run import ROOT, ServerHandler


def main():
    handler = partial(ServerHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("BONK_CHROMIUM"))
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""
            performance.setResourceTimingBufferSize(2000)
            let seed=42
            Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
            window.longest=0
            new PerformanceObserver(list=>{
              for(const e of list.getEntries())window.longest=Math.max(window.longest,e.duration)
            }).observe({type:'longtask',buffered:true})
        """)
        for trial in range(3):
            page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="domcontentloaded", timeout=90000)
            page.click('[data-mode=ffa]')
            page.wait_for_selector("#heroConfirm:enabled", state="attached", timeout=90000)
            startup = page.evaluate("""()=>({
              readyMs:Math.round(performance.now()),longestMs:longest,
              transfer:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)
            })""")
            page.evaluate("""()=>{
              const draw=world
              world=(...args)=>{
                draw(...args)
                window.firstDraw=performance.now()
                world=draw
              }
              document.getElementById('heroConfirm').addEventListener('click',()=>window.clicked=performance.now(),{capture:true,once:true})
            }""")
            page.click('#heroConfirm')
            page.wait_for_function("window.firstDraw && ready && time>0", timeout=90000)
            startup.update(page.evaluate("""()=>({
              firstDrawMs:Math.round(firstDraw),clickToDrawMs:Math.round(firstDraw-clicked),
              firstDrawTransfer:performance.getEntriesByType('resource').filter(r=>r.responseEnd<=firstDraw).reduce((n,r)=>n+r.transferSize,0)
            })"""))
            frames = page.evaluate("""async()=>{
              const dt=[],start=performance.now(),startTime=time
              let prev=start
              while(prev-start<60000){
                await new Promise(requestAnimationFrame)
                const now=performance.now()
                dt.push(now-prev)
                prev=now
              }
              dt.sort((a,b)=>a-b)
              const ms=f=>Math.round(dt[Math.floor((dt.length-1)*f)]*10)/10
              return {fps:Math.round(dt.length*10000/(prev-start))/10,median:ms(.5),p95:ms(.95),
                max:ms(1),gameSeconds:time-startTime,units:units.length,score:score.textContent}
            }""")
            print(json.dumps(dict(trial=trial, chromium=browser.version, **startup, **frames, errors=errors),
                             ensure_ascii=False), flush=True)
            if errors or frames["units"] != 16 or "Lỗi" in frames["score"] or frames["gameSeconds"] < 55:
                raise RuntimeError("Match failed to advance")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
