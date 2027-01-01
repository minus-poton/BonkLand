import json, os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

root=pathlib.Path(sys.argv[1]).resolve()
data=json.loads(pathlib.Path(sys.argv[2]).read_text())
chrome=pathlib.Path(sys.argv[3]).resolve()
server=subprocess.Popen(['node','tools/qa/crater-online/serve.mjs','0'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
try:
    url=server.stdout.readline().strip()
    assert url.startswith('http://127.0.0.1:'),url
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=str(chrome),args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1300,'height':980})
        errors=[]; failures=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:failures.append((r.status,r.url)) if r.status>=400 else None)
        page.goto(url+'/?check&scene=3',wait_until='load')
        page.wait_for_function("document.querySelector('header span').textContent.includes('PASS')",timeout=30000)
        assert page.locator('header span').inner_text()=='PASS · 24 kiểm tra'
        result=page.evaluate("""async ({map,frames})=>{
          const {createRenderer}=await import('/renderer.mjs');
          const canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),present=await createRenderer(canvas,map);
          let displayed=0,visible=0,meteor=0;
          for(const {frame} of frames){
            if(!present({...frame,projection:{actors:[],meteors:[]}}))throw Error('empty frame');
            const baseline=new Uint32Array(g.getImageData(0,0,1200,800).data.buffer);
            if(!present(frame))throw Error('actual frame rejected');
            const actual=new Uint32Array(g.getImageData(0,0,1200,800).data.buffer);
            if(actual.every(v=>v>>>24===0))throw Error('empty canvas');
            if(actual.some((v,i)=>v!==baseline[i]))visible++;
            if(frame.projection.meteors.length)meteor++;
            displayed++;
          }
          return {displayed,visible,meteor};
        }""",data)
        assert result['displayed']==len(data['frames']) and result['visible']>0 and result['meteor']>0
        assert not errors and not failures,(errors,failures)
        print(json.dumps({'nativeMock':24,'actualProjectionFrames':result,'pageErrors':errors,'HTTPFailures':failures,'noOnlineRoomClaim':True}))
        browser.close()
finally:
    server.terminate();server.wait()
