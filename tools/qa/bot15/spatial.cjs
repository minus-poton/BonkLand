const fs=require('node:fs'),assert=require('node:assert/strict')
function load(dir){
 const read=file=>fs.readFileSync(dir+'/'+file+'.js','utf8')
 const w=read('world'),b=read('bot')
 const slice=(a,z)=>w.slice(w.indexOf(a),w.indexOf(z,w.indexOf(a)))
 return Function(`const W=108,H=72,T=80,tiles=new Uint8Array(W*H),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let left=0,topRow=0
 ${w.split('\n').filter(s=>/^const (cell|center|valid)=/.test(s)).join('\n')}
 ${slice(w.includes('function safeXY')?'function safeXY':'function safe(q)','function bound(q)')}
 ${slice('function clearPath','function camera')}
 ${b.slice(b.indexOf('const botEdges'),b.indexOf('function botWalk'))}
 return {safe,clearPath,botTrail,tiles,zone(x,y){left=x;topRow=y},wrap(){if(typeof trailRun!=='undefined')trailRun=4294967295}}`)()
}
const old=load(process.argv[2]),now=load('src/engine')
let seed=107
const rand=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*n)|0
const point=()=>({x:rand(8640),y:rand(5760)})
const routes=[],rays=[]
for(let z=0;z<10;z++){
 const l=rand(41),t=rand(27)
 for(let i=0;i<old.tiles.length;i++)old.tiles[i]=rand(6)?0:6
 now.tiles.set(old.tiles)
 for(const env of [old,now])env.zone(l,t)
 now.wrap()
 for(let i=0;i<10000;i++){
  const a=point(),b=point()
  if(i%2)a.x=80*rand(109)+(i%4===1?18:-18)
  if(i%3)a.y=80*rand(73)+(i%5?18:-18)
  assert.equal(now.safe(a),old.safe(a))
  assert.equal(now.clearPath(a,b),old.clearPath(a,b))
  if(i<1000){
   const q={x:(l+rand(108-2*l))*80+40,y:(t+rand(72-2*t))*80+40}
   const goal=i%6?{x:q.x+rand(1200)-600,y:q.y+rand(1200)-600}:null
   const trap=i%3?{x:q.x+80,y:q.y}:null
   assert.deepEqual(now.botTrail(q,goal,trap),old.botTrail(q,goal,trap))
   if(z===9){routes.push([q,goal,trap]);rays.push([q,goal||a])}
  }
 }
}
console.log('PASS 100000 safe, 100000 clearPath, 10000 botTrail')
for(const [name,data] of [['botTrail',routes],['clearPath',rays]]){
 for(const env of [old,now]){
  const samples=[]
  let sum=0
  for(let i=0;i<13;i++){
   const start=performance.now()
   for(const args of data){const r=env[name](...args);sum+=name==='botTrail'?r.length:Number(r)}
   if(i>=2)samples.push(performance.now()-start)
  }
  console.log(name,env===old?'before':'after',samples.sort((a,b)=>a-b)[5].toFixed(3),'ms',sum)
 }
}
