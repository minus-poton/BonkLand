import argparse, json, os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('base',type=Path)
p.add_argument('candidate',type=Path)
p.add_argument('--chromium',default=os.environ.get('CHROMIUM'))
a=p.parse_args()
base=a.base.resolve()
old=(base/'src/engine/crater.js').read_text()
new=(a.candidate/'src/engine/crater.js').read_text()

class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

os.chdir(base)
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=a.chromium,args=['--disable-gpu'])
  page=browser.new_page()
  page.goto('http://127.0.0.1:%s/README.md'%server.server_port)
  result=page.evaluate("""async([old,trial])=>{
 const allAssets={}
 const keys=['idle','walk','rage','run','bite','chew','release','snap','jaw','fire','tail','hit','cool','tWalk','tIdle','Yawn-1','Yawn-2','Yawn-3','Soft19','List16','List17','Volcano-Grid','Meat','List11A','List11B','List11C','List12','List02','List03','List04','List05','List06','List07','List09','List10']
 for(const key of keys){
  const im=new Image;im.src='assets/crater/'+key+(/^(List0|List1[012]|Volcano|Meat)/.test(key)?'.png':'.webp');await im.decode();allAssets[key]=im;
 }
 const build=(source,uncull=false)=>{
  const altered=source.replace('return {get on(){return on}', 'return {setTest(listArgs,stormArgs){list=listArgs;storms=stormArgs},setImages(src){Object.assign(images,src)},get on(){return on}')
  const cv=document.createElement('canvas');cv.width=1200;cv.height=800
  const g=cv.getContext('2d',{willReadFrequently:true})
  const module=new Function('g','uncull',`
  let time=10,camX=1000,camY=1000,shakeX=0,shakeY=0,T=80,W=86,H=58,left=0,topRow=0,tiles=new Int8Array(W*H),p={hp:130},c=g.canvas
  const worldScreenOffset=()=>({x:Math.round(-camX+shakeX),y:Math.round(-camY+shakeY)})
  const inView=(o,pad)=>uncull||Math.abs(o.x-camX-600)<=600+pad&&Math.abs(o.y-camY-400)<=400+pad
  const wild={healthSegments(x,y,hp,count,width=12){
    const left=Math.round(x-count*width/2);y=Math.round(y)
    g.fillStyle='#342537';g.fillRect(left,y,width*count,12)
    for(let i=0;i<count;i++){g.fillStyle=i<hp?'#ffc548':'#615164';g.fillRect(left+i*width+1,y+2,width-2,8)}
  }}
  const chiefTrail=()=>{}
  `+altered+`
  return {crater, draw(list,storms,shake){
      shakeX=shake[0];shakeY=shake[1]
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1200,800)
      const offset=worldScreenOffset();g.translate(offset.x,offset.y)
      crater.setTest(list,storms)
      g.save();g.imageSmoothingEnabled=false;crater.floor();g.restore()
      for(const o of list)if(uncull|| ${source===old ? "Math.abs(o.x-camX-600)<835&&Math.abs(o.y-camY-400)<700":"true"})crater.draw(o)
  }}
  `)(g,uncull)
  module.crater.setImages(allAssets)
  let counts={}
  for(const key of ['drawImage','fill','fillText','stroke','strokeText','fillRect','rotate','translate','scale']){
    const original=g[key].bind(g);g[key]=(...args)=>{counts[key]=(counts[key]||0)+1;return original(...args)}
  }
  return {draw(list,storms,shake){counts={};module.draw(list,storms,shake);return {pixels:g.getImageData(0,0,1200,800).data,counts:{...counts}}}}
 }
 const full=build(old,true),original=build(old),candidate=build(trial)
 const obj=(id,x,y,state='idle',age=.5,a=0,hp)=>({id,x:x+1000,y:y+1000,state,a,t:10-age,hp:hp??(id==='rex'?12:id==='turtle'?15:id==='egg'?3:id==='rock'?2:0),phase:.7,tail:-10,flash:-10})
 const storm=(x,y,age)=>({x:x+1000,y:y+1000,t:10-age})
 const scenes=[]
 for(let k=0;k<8;k++){
  let list=[],storms=[]
  for(const [id,state,age,hp] of [['egg','idle',.3,3],['rock','idle',.3,2],['pool','idle',.3,0],['vent','idle',.3,0],['turtle','idle',.6,15],['turtle','spin',.8,10],['rex','idle',.6,12],['rex','rage',.5,12],['rex','run',.3,12],['rex','fire',1.1,12],['rex','fire',2.1,12],['rex','fire',3.5,12],['rex','dead',.5,0]]){
   const radius=id==='rex'?500:id==='turtle'?310:120
   const lane=list.length*107%800,other=(list.length*71+73)%1200
   const dist=(k-3)*40+radius*.55
   list.push(obj(id,-dist,lane,state,age,k*Math.PI/4,hp),obj(id,1200+dist,lane,state,age,(k+4)*Math.PI/4,hp),obj(id,other,-dist,state,age,(k+2)*Math.PI/4,hp),obj(id,other,800+dist,state,age,(k+6)*Math.PI/4,hp))
  }
  for(let j=0;j<4;j++)storms.push(storm(100+j*300,-350+k*55,[.2,.74,1.17,1.7][j]),storm(100+j*300,800+180-k*35,[1.7,1.28,.65,.1][j]),storm(-100-k*35,150+j*150,1.5),storm(1300+k*35,150+j*150,1.2))
  scenes.push({list,storms,shake:[k%2?13:-11,k%2?-7:15]})
 }
 let seed=31337
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let k=0;k<3;k++){
  const list=[],storms=[]
  for(const [id,count] of [['rex',6],['turtle',5],['egg',18],['rock',10],['pool',16],['vent',10]])for(let i=0;i<count;i++){
   list.push(obj(id,-900+rand()*3000,-900+rand()*2600,id==='rex'?'fire':id==='turtle'?'spin':'idle',id==='rex'?2.7:.8,rand()*Math.PI*2))
  }
  for(let i=0;i<10;i++)storms.push(storm(-900+rand()*3000,-900+rand()*2600,rand()*2))
  scenes.push({list,storms,shake:[3,-5]})
 }
 const diff=(a,b)=>{let n=0,max=0;for(let i=0;i<a.length;i+=4){let d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));if(d){n++;max=Math.max(max,d)}}return {changedPixels:n,max}}
 const out=[]
 for(const [i,scene] of scenes.entries()){
  const ref=full.draw(scene.list,scene.storms,scene.shake),a=original.draw(scene.list,scene.storms,scene.shake),b=candidate.draw(scene.list,scene.storms,scene.shake)
  out.push({i,baselineDiff:diff(ref.pixels,a.pixels),candidateDiff:diff(ref.pixels,b.pixels),baseline:a.counts,candidate:b.counts})
 }
 return out
}""",[old,new])
  print(json.dumps(result,indent=2))
  assert all(row['candidateDiff']['changedPixels']==0 for row in result), 'candidate culling differs from uncull reference'
  browser.close()
