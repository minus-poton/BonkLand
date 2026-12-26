from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import json
import os
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
class ServerHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def valid(task, result):
    if not isinstance(result, dict):
        return False
    if task == "arena":
        return result.get("ok", 0) >= 39
    if task == "combat":
        return result.get("ok") == result.get("n") and not result.get("fail")
    if task == "stress":
        return len(result.get("results", [])) == 5 and not result.get("bad")
    if result.get("violations") or result.get("count") != 16:
        return False
    if task.startswith("map:"):
        return result.get("dims") == [108, 72] and not any(result.get(k) for k in ("startsOverlapping", "disconnected", "zoneReach")) and result.get("confs", {}).get("300") == [30, 20]
    if task == "spawnParity":
        return result.get("inv") == [1.2] * 16 and all(row[3] == 0 for row in result.get("controlledHits", []))
    if task == "wallFoe":
        return result.get("passes") == 8 and not result.get("failures")
    if task == "fixture":
        return not result.get("hiddenLock") and result.get("visibleLock") and not result.get("lockRetainedHidden") and result.get("detouredToForage") and result.get("cornerFlee", 0) > 0 and result.get("wentThroughKnownStake") == 0
    if task == "clock":
        return result.get("afterTime") == 360 and result.get("resetTime") == 0 and result.get("postResetCount") == 16 and result.get("postResetKills") == 0
    return abs(result.get("endTime", -1) - float(task.split(":")[2])) < 1e-6

def main():
    tasks = sys.argv[1:] or ["map:481:100", "spawnParity", "wallFoe", "fixture", "clock", "soak:481:360:grass", "combat", "arena", "stress"]
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(ServerHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        kwargs = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
        if os.getenv("BONK_CHROMIUM"):
            kwargs["executable_path"] = os.environ["BONK_CHROMIUM"]
        browser = pw.chromium.launch(**kwargs)
        errors = []
        failed = False
        for task in tasks:
            page = browser.new_page(viewport={"width": 1280, "height": 800})
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and "favicon" not in (msg.location or {}).get("url","") else None)
            try:
                page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
                page.locator('[data-mode="ffa"]').click()
                page.locator("#heroConfirm").click(timeout=60000)
                page.wait_for_function("typeof ready!=='undefined' && ready && time>0")
                page.evaluate("cancelAnimationFrame(matchFrame)")
                page.add_script_tag(path=str(HERE / "match-probe.js"))
                if task in ("combat", "arena", "stress", "simultaneous-observation"):
                    probe = (HERE / (task + "-probe.js")).read_text(encoding="utf-8")
                    result = page.evaluate(probe)
                else:
                    result = page.evaluate("(task)=>window.runProbe(task)", task)
                print(json.dumps({"task": task, "result": result}, ensure_ascii=False), flush=True)
                if task != "simultaneous-observation" and not valid(task, result):
                    failed = True
            except Exception as error:
                print(json.dumps({"task": task, "error": str(error)}, ensure_ascii=False), flush=True)
                failed = True
            finally:
                page.close()
        print(json.dumps({"browserErrors": errors, "passed": (not failed and not errors) if any(t != "simultaneous-observation" for t in tasks) else None, "observationCompleted": "simultaneous-observation" in tasks and not failed and not errors}), flush=True)
        browser.close()
    return int(failed or bool(errors))

if __name__ == "__main__":
    sys.exit(main())
