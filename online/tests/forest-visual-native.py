from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, sys, tempfile
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
chrome=os.environ.get('BONK_CHROMIUM')
fixture='<!doctype html><meta charset="utf-8"><canvas id="surface" width="1200" height="800"></canvas>\n<script>\nconst g=document.querySelector(\'canvas\').getContext(\'2d\')\nlet p={x:600,y:400,hp:100},camX=0,camY=0,time=30,pause=false,choosing=false,touchActive=false,vfxReducedMotion=false,W=120,H=80,T=80,left=0,topRow=0\nconst clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),bodyScale=()=>1\nlet zones=0;const onlineCraterAudio={play(){zones++}}\n</script>\n<script src="assets/arena/bosses/art.js"></script>\n<script src="assets/arena/bosses/effects.js"></script>\n<script src="assets/arena/bosses/sizing.js"></script>\n<script src="assets/arena/fruit-tree/fruit.js"></script>\n<script src="assets/arena/items/effects.js"></script>\n<script src="online/client/forest-visual.js"></script>\n'
fixture=fixture.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="'+root.as_uri()+'/">')
temp=tempfile.TemporaryDirectory()
pagepath=Path(temp.name)/'fixture.html';pagepath.write_text(fixture)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=chrome,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files'])
 page=browser.new_page(viewport={'width':1200,'height':800})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(pagepath.as_uri())
 r=page.evaluate('''async()=>{
  const checks=[],must=(name,condition)=>{if(!condition)throw Error(name);checks.push(name)},clear=()=>g.clearRect(0,0,1200,800);
  const pixels=(x=0,y=0,w=1200,h=800)=>{const d=g.getImageData(x,y,w,h).data;let n=0, sum=0,hash=2166136261;for(let i=0;i<d.length;i+=4)if(d[i+3]){n++;sum+=d[i+3];for(let j=0;j<4;j++)hash=Math.imul(hash^d[i+j],16777619)}return {n,sum,hash}}
  await onlineForestVisual.prepare();
  await Promise.all(['assets/ui/guidance/danger-warning.webp','assets/ui/guidance/mushroom-king-guide.webp','assets/ui/guidance/guide-arrow.webp','assets/arena/shield.png'].map(src=>{const im=new Image();im.src=src;return im.decode()}))
  must('boar coat source decoded',boarCoat.naturalWidth>0)
  must('boar views source decoded',boarViews.naturalWidth>0)
  const poses={}
  for(const state of ['idle','walk','charge','windup','stun']){
   const distinct=new Set()
   for(let i=0;i<8;i++){
    clear();drawSizedBoss(g,'wild-boar',state,.37,600,400,i*Math.PI/4,.23)
    const d=pixels(350,180,500,460)
    must(state+' direction='+i+' renders',d.n>2000);distinct.add(d.hash)
   }
   must(state+' all eight distinct orientations',distinct.size===8)
   poses[state]=distinct.size
  }
  clear();drawSizedBoss(g,'mushroom-king','idle',.2,600,400,0,.2)
  must('Mushroom King still renders',pixels(350,100,500,500).n>7000)
  const tree={x:600,y:400,hp:0,last:10,fruit:[]}
  clear();FruitTree.draw(g,tree,11.5);const opaque=pixels().sum
  clear();FruitTree.draw(g,tree,12.5);const faded=pixels().sum
  clear();FruitTree.draw(g,tree,13.1);const vanished=pixels().sum
  must('dead tree fades then disappears',opaque>faded&&faded>0&&vanished===0)
  const im=new Image();im.src='assets/arena/shield.png';await im.decode()
  for(const event of ['active','hit','end'])for(let i=0;i<8;i++){
   clear();ArenaItems.draw(g,{shield:im},'shield',event,600,400,.18,{angle:i*Math.PI/4,radius:55,duration:5,sinceBlock:.12})
   must('shield '+event+' #'+i+' renders',pixels(450,250,300,300).n>20)
  }
  for(const reduced of [false,true]){
   vfxReducedMotion=reduced
   clear();onlineForestVisual.reset();onlineForestVisual.draw({phase:'match',kingRadar:[{x:1300,y:400}]},true);
   must('king guidance uses public radar '+reduced,pixels().n>20)
   clear();onlineForestVisual.begin();onlineForestVisual.warning({x:1250,y:400,a:Math.PI},72,-55,610)
   onlineForestVisual.draw({phase:'match',kingRadar:[]},true)
   must('incoming confirmed windup '+reduced,pixels().n>20)
   clear();onlineForestVisual.begin();onlineForestVisual.warning({x:1250,y:400,a:0},72,-55,610)
   onlineForestVisual.draw({phase:'match',kingRadar:[]},true)
   must('outgoing boar does not warn '+reduced,pixels().n===0)
   clear();onlineForestVisual.begin();onlineForestVisual.draw({phase:'match',kingRadar:[{x:1300,y:400}]},false)
   must('no forest guidance in Crater '+reduced,pixels().n===0)
  }
  time=125;p.x=15;zones=0;clear();onlineForestVisual.reset();onlineForestVisual.draw({phase:'match',kingRadar:[]},false)
  must('zone warning visible and audio at authoritative boundary',pixels().n>20&&zones===1)
  time=125.3;onlineForestVisual.draw({phase:'match',kingRadar:[]},false)
  must('zone warning throttled',zones===1)
  return {checks:checks.length,poses,oak:{opaque,faded,vanished},zones,passed:checks}
 }''')
 browser.close()
 assert not errors,errors
 r['pageErrors']=errors
 print(json.dumps(r,indent=2))
