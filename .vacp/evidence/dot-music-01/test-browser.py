from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,sys,os
root=Path(sys.argv[1]).resolve()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=s.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pl:
        browser=pl.chromium.launch(headless=True,**({'executable_path':os.environ['BONK_CHROMIUM']} if os.environ.get('BONK_CHROMIUM') else {}))
        page=browser.new_page(viewport={'width':1280,'height':800})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{s.server_port}/')
        assert page.evaluate('musicTrack===null')
        page.locator('[data-mode="practice"]').click()
        page.wait_for_function('musicActive==="lobby"&&musicTrack&&!musicTrack.paused&&musicTrack.currentTime>0.2')
        page.locator('#heroConfirm').click(timeout=60000)
        page.wait_for_function('ready&&musicActive==="match"&&!musicTrack.paused&&musicTrack.currentTime>0.2')
        page.locator('#audioToggle').click()
        page.wait_for_function('musicTrack.paused&&sfxMuted')
        page.locator('#audioToggle').click()
        page.wait_for_function('!musicTrack.paused&&!sfxMuted')
        page.keyboard.press('p')
        page.wait_for_function('musicPaused&&pause')
        page.locator('#pauseResume').click()
        page.wait_for_function('!musicPaused&&!pause')
        page.locator('#matchSettings').click()
        page.locator('#musicVolume').fill('0')
        page.wait_for_function('musicTrack.paused&&musicVolume===0&&!sfxMuted')
        page.locator('#musicVolume').fill('45')
        page.wait_for_function('!musicTrack.paused&&musicVolume===0.45')
        page.locator('#closeSettings').click()
        page.locator('#matchMenu').click()
        page.wait_for_function('!ready&&musicActive==="lobby"&&!musicTrack.paused')
        assert not errors,errors
        print('PASS: actual browser lobby→practice→mute/unmute→pause/resume→music slider→menu')
        browser.close()
finally:
    s.shutdown();s.server_close()
