import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import sync_repo


def report(test, **values):
    print(json.dumps(dict(test=test, **values), ensure_ascii=False), flush=True)


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if not path.startswith("/BonkLand/"):
            return str(ROOT / "invalid-prefix")
        return super().translate_path(path[len("/BonkLand"):])

    def log_message(self, *args):
        pass


def studio(page, url):
    page.goto(url + "tools/hero-studio.html")
    page.locator('[data-tab="preview"]').click()
    count = page.evaluate("""async ()=>{
      for(const [id,hero] of Object.entries(studioSheets)){
        repoHero.value=id
        await loadRepoSprites()
        if(Object.keys(state.preview.slots).length!==Object.keys(hero.slots).length)throw Error(id)
        for(const key of Object.keys(hero.slots)){
          el('pvMode').value=key
          drawPreviewAll()
          if(el('pvValidation').querySelector('.err'))throw Error(id+key)
        }
      }
      repoHero.value='assassin'
      const first=loadRepoSprites()
      repoHero.value='druid'
      await Promise.all([first,loadRepoSprites()])
      if(state.preview.slots.base||Object.keys(state.preview.slots).length!==8)throw Error('stale slots')
      repoHero.value='pirate'
      await loadRepoSprites()
      if(state.preview.cols!==24||el('pvFrame').max!=='23')throw Error('pirate layout')
      return Object.keys(studioSheets).length
    }""")
    page.route("**/druid/idle.png*", lambda route: route.abort())
    page.select_option("#repoHero", "druid")
    page.wait_for_function("el('repoResult').textContent.includes('7/8')")
    assert page.evaluate("!state.preview.slots[0] && !state.preview.slots.base")
    report("studio", forms=count, stale=False, failedSlotCleared=True)


def game(page, url, mode):
    page.goto(url)
    page.locator('[data-mode="'+mode+'"]').click()
    page.locator('.hero-card', has_text="Hải Tặc").click()
    page.wait_for_function("!document.getElementById('heroConfirm').disabled")


def pause_check(page):
    page.evaluate("""()=>{
      window.draws=0
      const drawWorld=world
      world=()=>{window.draws++;drawWorld()}
      setPaused(true)
    }""")
    page.wait_for_function("pausedFrame && time+WALL_EPS>=matchWall && !timedInputs.length")
    start = page.evaluate("[draws,time]")
    page.wait_for_timeout(1500)
    assert page.evaluate("[draws,time]") == start
    page.set_viewport_size({"width": 1080, "height": 740})
    page.wait_for_function("n=>draws>n", arg=start[0])
    page.evaluate("setPaused(false)")
    page.wait_for_function("t=>time>t", arg=start[1])
    report("pause", extraDraws=0, resize=True, resume=True)


def practice(page, url, mobile):
    requests = []
    page.on('request', lambda req: requests.append(req.url))
    page.add_init_script('performance.setResourceTimingBufferSize(2000)')
    game(page, url, "practice")
    page.wait_for_load_state("networkidle")
    size = page.evaluate("""()=>performance.getEntriesByType('resource')
        .reduce((sum,x)=>sum+x.encodedBodySize,0)""")
    report("lobby", mobile=mobile, bytes=size, requests=len(requests))
    assert 0 < size <= 12000000
    assert not any('.wav' in path for path in requests)
    page.route("**/*.wav*", lambda route: route.abort())
    page.route("**/heroes/swordsman/three.webp*", lambda route: route.abort())
    page.click("#heroConfirm")
    page.wait_for_function("ready && time>.2")
    assert not any('swordsman/three.webp' in path for path in requests)
    pause_check(page)
    if not mobile:
        page.click("#practiceSetup")
        page.select_option("#practiceOpponent", "swordsman")
        page.click("#practiceApply")
        page.wait_for_function("!pause && b.profile.heroClass===swordHero && time>.15")
        assert any('swordsman/three.webp' in path for path in requests)
        report("practice", changedOpponent=True, optionalMissing=True)


def retry(page, url):
    rule = "**/heroes/pirate/idle.webp*"
    page.route(rule, lambda route: route.abort())
    game(page, url, "practice")
    page.click("#heroConfirm")
    page.wait_for_function("document.querySelector('#heroStatus').textContent.includes('idle.webp')")
    assert not page.evaluate("ready")
    page.unroute(rule)
    page.click("#heroConfirm")
    page.wait_for_function("ready && time>.2")
    report("retry", success=True)


def replay(page, url):
    game(page, url, "ffa")
    page.click("#heroConfirm")
    page.wait_for_function("ready && time>.2")
    sources = page.evaluate("""()=>[...spriteSources.values()].flatMap(s=>[s.url,s.original])""")
    assert not page.evaluate("missingSheets.size")
    assert page.evaluate("customSpriteImages.every(img=>img.naturalWidth>0)")
    for src in set(sources):
        path = ROOT / urlsplit(src).path
        assert sync_repo.image_size(path), path
    assert page.evaluate("units.length===16 && HERO_LIST.every(h=>units.some(q=>q.profile.heroClass===h))")
    report("ffa", spriteSources=len(set(sources)), fighters=16)
    report("pickup", runs=page.evaluate((HERE / "pickup-check.js").read_text(encoding="utf8")))
    script = (HERE / "replay-check.js").read_text(encoding="utf8")
    for seed in [2912,481,10991]:
        results = []
        for reduced in (False,True):
            data = page.evaluate(script, dict(seed=seed,reduced=reduced,seconds=360))
            results.append(hashlib.sha256(data.encode()).hexdigest())
        report("replay",seed=seed,seconds=360,hashes=results)
        assert results[0] == results[1], seed


def check_registry():
    scripts = ["src/heroes/registry.js", *["heroes/"+h+"/hero.js" for h in sync_repo.discover_active_heroes()], "src/passives/definitions.js"]
    data = sync_repo.evaluate_js_data([ROOT / s for s in scripts], True)
    for hero in sync_repo.all_forms(data):
        if hero["id"] in ("bear","wolf","pirate"):
            slots = hero["sprites"]["actions"]
            original = slots["0"]
            slots["0"] = "heroes/missing-control.png"
            errors, _ = sync_repo.check_active_images(data)
            assert any("missing-control.png" in e for e in errors), hero["id"]
            slots["0"] = original
    report("registry", negativeControls=["bear","wolf","pirate"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--full", action="store_true")
    args = parser.parse_args()
    chromium = os.getenv("BONK_CHROMIUM") or shutil.which("chromium")
    tests = [studio, retry, practice, replay]
    ThreadingHTTPServer.request_queue_size = 128
    sha = subprocess.run(["git","rev-parse","HEAD"],cwd=ROOT,text=True,capture_output=True).stdout.strip()
    dirty = subprocess.run(["git","status","--porcelain"],cwd=ROOT,text=True,capture_output=True).stdout.strip()
    report("source", commit=sha,dirty=bool(dirty),python=sys.version.split()[0])
    subprocess.run([sys.executable,"-B","tools/sync_repo.py","check"],cwd=ROOT,check=True)
    check_registry()
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    url = f"http://127.0.0.1:{server.server_port}/BonkLand/"
    Thread(target=server.serve_forever,daemon=True).start()
    env = dict(os.environ,BONKLAND_URL=url)
    if chromium:
        env.update(CHROMIUM=chromium,BONK_CHROMIUM=chromium)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium)
        report("browser", chromium=browser.version)
        for test in tests:
            for mobile in ([False,True] if test==practice else [False]):
                page = browser.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":800},has_touch=mobile,is_mobile=mobile)
                errors = []
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.set_default_timeout(90000)
                if test==practice:
                    test(page,url,mobile)
                else:
                    test(page,url)
                assert not errors,errors
                page.close()
        browser.close()
    subprocess.run([sys.executable,"-B",str(HERE/"pirate.py")],env=env,cwd=ROOT,check=True)
    server.shutdown()
    server.server_close()
    if args.full:
        failed = False
        for path in (".vacp/check.py","tools/qa/media.py","tools/qa/bot15/run.py","tools/qa/bot15/minus-touch.py"):
            command = [sys.executable,"-B",path] + (["test"] if path.startswith(".vacp") else [])
            failed |= bool(subprocess.run(command,env=env,cwd=ROOT).returncode)
        return int(failed)
    return 0


if __name__ == "__main__":
    sys.exit(main())
