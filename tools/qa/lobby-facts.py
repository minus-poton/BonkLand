import functools, json, os, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(sys.argv[1]).resolve()
verify = '--verify' in sys.argv
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1280, 'height': 850})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.abort() if route.request.resource_type in ('image', 'media') else route.continue_())
    page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='domcontentloaded')
    page.locator('[data-mode=practice]').click()
    page.locator('.hero-card').first.wait_for()
    def collect():
        return page.locator('#heroStageStats').inner_text()
    samples = {}
    for card in page.locator('.hero-card').all():
        name = card.locator('strong').inner_text()
        card.click()
        samples[name] = collect()
    assert len(samples) == 11, samples
    page.locator('.hero-card', has_text='Druid').click()
    for form in ['base', 'bear', 'wolf', 'poison']:
        page.locator(f'[data-branch={form}]').click()
        samples['Druid/' + form] = collect()
    page.locator('.hero-card', has_text='Poker-man').click()
    for suit in ['heart', 'diamond', 'spade', 'club']:
        page.locator(f'[data-branch={suit}]').click()
        samples['Poker-man/' + suit] = collect()
    page.set_viewport_size({'width': 360, 'height': 740})
    page.locator('.hero-card', has_text='Lệnh Hồ Xung').click()
    width = page.evaluate("({doc:document.documentElement.scrollWidth, view:innerWidth, stats:document.getElementById('heroStageStats').scrollWidth, box:document.getElementById('heroStageStats').clientWidth})")
    result = {'samples': samples, 'mobile': width, 'pageerrors': errors}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    assert not errors, errors
    if verify:
        assert '85–89 đv cận chiến · 240 đv bay' in samples['Lệnh Hồ Xung'], samples['Lệnh Hồ Xung']
        assert 'Đòn 3 nhảy 80 đv' in samples['Druid/bear']
        for suit in ['heart', 'diamond']:
            assert '210 đv bay' in samples['Poker-man/' + suit]
        for suit in ['spade', 'club']:
            assert '95 đv cận chiến' in samples['Poker-man/' + suit]
    browser.close()
server.shutdown()
