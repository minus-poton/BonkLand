import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
src=(Path(__file__).parent.parent/'client/online-render.js').read_text()
helper=src[src.index('function onlinePaintRanks('):src.index('function onlineClock(')]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BONK_CHROMIUM') or ('/tmp/bonk-browser/chromium' if os.path.exists('/tmp/bonk-browser/chromium') else None),args=['--no-sandbox','--disable-gpu','--mute-audio'])
 p=b.new_page()
 r=p.evaluate('''helper=>{const c=document.createElement('canvas');c.width=1200;c.height=800;const g=c.getContext('2d'),onlineRankCache=[null,null];let tab=false;const held=()=>tab;const api=new Function('c','g','onlineRankCache','held',helper+';return {onlinePaintRanks,onlineDrawRanks};')(c,g,onlineRankCache,held);const frame={scoreboard:Array.from({length:10},(_,i)=>({rank:i+1,id:'f'+i,name:'Người '+i,level:i+1,kills:10-i,deaths:i,assists:2*i})),aliveCount:9,self:{id:'f0'}};const bg=()=>{g.fillStyle='#a0ca80';g.fillRect(956,12,232,260)};function direct(){g.save();g.translate(956,12);api.onlinePaintRanks(g,frame,tab);g.restore()}function pixels(){return g.getImageData(956,12,232,260).data}const out=[];for(tab of [false,true]){bg();direct();const a=pixels();bg();api.onlineDrawRanks(frame);const z=pixels();let max=0,diff=0,total=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-z[i]);max=Math.max(max,d);if(d)diff++;total+=d}const first=onlineRankCache[+tab].canvas;bg();api.onlineDrawRanks(frame);const reused=first===onlineRankCache[+tab].canvas&&onlineRankCache[+tab].key===frame.scoreboard;const times={};for(const [n,fn] of [['direct',direct],['cached',()=>api.onlineDrawRanks(frame)]]){const t=performance.now();for(let i=0;i<240;i++){bg();fn()}pixels();times[n]=performance.now()-t}out.push({full:tab,maxChannelDifference:max,meanChannelDifference:total/a.length,changedChannels:diff,reused,times})}frame.scoreboard=frame.scoreboard.map((x,i)=>i===0?{...x,kills:x.kills+1}:x);bg();api.onlineDrawRanks(frame);return {out,revisionUpdated:onlineRankCache[1].key===frame.scoreboard}}''',helper)
 print(json.dumps(r))
 assert r['revisionUpdated'] and all(q['reused'] and q['maxChannelDifference']<=8 and q['meanChannelDifference']<.08 for q in r['out']),r
 b.close()
