import functools, json, os, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root=Path(sys.argv[1]).resolve()
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
server.request_queue_size=128
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':850})
    page.set_default_timeout(120000)
    errors=[]; bad=[]; checks=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
    for name,anchor,injection in [('arena','return {healthSegments,','return {qaPracticeDrops:()=>drops.map(m=>({x:m.x,y:m.y,id:m.id})),healthSegments,'),('crater','return {get on(){return on},','return {qaPracticeStorms:()=>storms.length,get on(){return on},')]:
        text=(root/f'src/engine/{name}.js').read_text()
        assert text.count(anchor)==1
        body=text.replace(anchor,injection)
        page.route(f'**/src/engine/{name}.js*',lambda route,request,body=body:route.fulfill(status=200,content_type='text/javascript',body=body))
    page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded')
    def ok(v,label):
        assert v,label
        checks.append(label)
    def mode(m):
        page.locator(f'[data-mode={m}]').click()
    def map_value(): return page.locator('input[name=arenaMap]:checked').get_attribute('value')
    def map_pick(m): page.locator(f'label:has(input[name=arenaMap][value={m}])').click()
    def start(m):
        page.click('#heroConfirm');page.wait_for_function(f'ready&&time>.2&&crater.on==={str(m=="crater").lower()}')
    def menu():
        page.click('#matchMenu')
        if not page.locator('#modeScreen').is_visible():page.click('#matchMenu')
        page.locator('#modeScreen').wait_for(state='visible')
    def pause():
        page.click('#practiceSetup');page.locator('#practiceConfig').wait_for(state='visible')
    def add(id):
        page.select_option('#practiceSpawn',id);page.click('#practiceSpawnBtn')
        msg=page.locator('#practiceSpawnStatus').inner_text();ok(msg.startswith('Đã tạo'),f'create {id}: {msg}')
    mode('ffa');ok(map_value()=='random','FFA defaults random');map_pick('crater');page.click('#heroBack');mode('ffa');ok(map_value()=='random','new FFA selection resets random')
    page.evaluate('Math.random=()=>0');page.click('#heroConfirm');page.locator('#mapLoading').wait_for(state='visible');ok(page.locator('#mapLoading').get_attribute('data-map')=='classic','random first real map')
    page.click('#mapLoading button');page.locator('#heroConfirm').wait_for(state='visible')
    page.evaluate('Math.random=()=>.999999');page.click('#heroConfirm');page.locator('#mapLoading').wait_for(state='visible');ok(page.locator('#mapLoading').get_attribute('data-map')=='crater','random second real map');page.click('#mapLoading button');page.locator('#heroBack').click();
    page.reload(wait_until='domcontentloaded');mode('practice');ok(map_value()=='classic','practice default predictable classic');start('classic')
    ok(page.evaluate('matchMode==="practice"&&units.length===9&&!bot&&wild.targets().length===0'),'classic practice initial old dummies/no ambient bosses')
    pause();ok(page.locator('#practiceSpawn option').count()==13,'classic 13 spawn tools');ok(page.locator('#pocket').is_visible(),'practice item HUD visible')
    add('shield');ok(page.evaluate('wild.qaPracticeDrops().some(m=>m.id==="shield"&&dist(m,p)<=560&&safe(m))'),'shield on legal nearby ground');
    add('bomb');ok(page.evaluate('items.some(m=>m.kind===3&&m.practice&&dist(m,p)<=560&&safe(m))'),'bomb ground real item')
    add('mushroom-king');ok(page.evaluate('wild.targets().some(o=>o.id==="mushroom-king"&&o.hp===12&&dist(o,p)<=560&&safe(o))'),'king actual segmented HP');
    page.click('#pauseResume');page.evaluate('''()=>{cancelAnimationFrame(matchFrame);let m=wild.qaPracticeDrops().find(m=>m.id==='shield');Object.assign(p,{x:m.x,y:m.y,inv:0,act:1,held:null});wild.tick(1/60);if(p.held!=="shield")throw Error("pickup");wild.use(p,0);if(p.shield<=time)throw Error("use");}''');ok(True,'real shield pickup and use');page.evaluate('matchFrame=requestAnimationFrame(loop)');
    menu();mode('practice');map_pick('crater');start('crater');ok(page.evaluate('crater.on&&matchMode==="practice"&&wild.targets().length===0&&!items.some(m=>m.kind===2)'),'Crater practice no ambient or spike');
    pause();opts=page.locator('#practiceSpawn option').evaluate_all('(o)=>o.map(x=>x.value)');ok('rex' in opts and 'meteor' in opts and 'spike' not in opts and 'wild-boar' not in opts,'Crater map-aware options')
    for key in ['rex','turtle','egg','rock','pool','vent']:
        add(key);ok(page.evaluate(f'wild.targets().some(o=>o.id==="{key}"&&o.volcanic&&safe(o)&&dist(o,p)<=560)'),f'{key} actual neutral')
    add('meteor');ok(page.evaluate('crater.qaPracticeStorms()>0'),'manual real meteor wave');page.click('#practiceSpawnBtn');ok(page.locator('#practiceSpawnStatus').inner_text().startswith('Chưa tạo được'),'repeat meteor bounded')
    page.click('#pauseResume');page.evaluate('cancelAnimationFrame(matchFrame)');page.evaluate('''()=>{for(let i=0;i<120;i++)stepMatch(1/60);if(crater.qaPracticeStorms()<0)throw Error('storm');}''');ok(page.evaluate('wild.targets().filter(o=>o.volcanic).length<=6'),'no FFA replenishment in practice');page.evaluate('matchFrame=requestAnimationFrame(loop)');
    pause();page.click('#practiceApply');page.wait_for_function('ready&&!pause&&crater.on&&time<2');ok(page.evaluate('wild.targets().length===0&&crater.qaPracticeStorms()===0'),'practice reset clears summoned entities');
    menu();mode('ffa');map_pick('classic');start('classic');ok(page.evaluate('matchMode==="ffa"&&units.length===10&&bot&&!crater.on&&!wild.practiceSpawn("shield")'),'FFA mode isolated');ok(not page.locator('#practiceSetup').is_visible(),'FFA no practice buttons');
    ok(not errors,'no JS errors');ok(not bad,'no HTTP>=400 errors');print(json.dumps({'checks':len(checks),'labels':checks,'pageerrors':errors,'httpErrors':bad},ensure_ascii=False,indent=2))
    browser.close()
server.shutdown()
