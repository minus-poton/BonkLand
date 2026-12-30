const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const spec = require('./contract.json')
const read = file => fs.readFileSync(path.join(__dirname,'../../..',file),'utf8')
const engine = file => read('src/engine/'+file+'.js')
const lines = new Map()
const index = fs.readFileSync(path.join(__dirname,'source.tsv'),'utf8').trim().split('\n').slice(1)
for(const row of index){
  const [file,n,name] = row.split('\t')
  if(!lines.has(file)) lines.set(file,read(file).split('\n'))
  assert.ok(lines.get(file)[n-1]?.includes(name),file+':'+n+' '+name)
}
const roster = [...read('index.html').matchAll(/data-hero-entry="([^"]+)"/g)].map(m=>m[1])
assert.equal(roster.length,11)
assert.deepEqual(Object.values(spec.heroes).map(([dir])=>dir),roster)
for(const [id,[dir]] of Object.entries(spec.heroes)){
  assert.match(read('heroes/'+dir+'/hero.js'),new RegExp("id\\s*:\\s*['\"]"+id+"['\"]"))
}
function part(source,start,end){
  const i=source.indexOf(start), j=source.indexOf(end,i+start.length)
  assert.ok(i>=0 && j>i,start)
  return source.slice(i,j)
}
function declaration(src,key){
  const line=src.split('\n').find(l=>l.startsWith('const '+key+'='))
  assert.ok(line,key)
  return line
}
const state=engine('state'),world=engine('world')
const ctx=vm.createContext({time:3,tiles:new Uint8Array(86*58)})
const run=s=>vm.runInContext(s,ctx,{timeout:500})
run([declaration(state,'T'),...['cell','visible'].map(k=>declaration(world,k)),
  ...['has','skillCount','bodyScale','kdaPoints','compareFighters','rankPlace','leads'].map(k=>declaration(state,k)),
  part(engine('hud'),'function effectiveSkillCooldown','function skillIcon'),
  part(engine('hud'),'function passiveOffer','function showChoices'),
  part(engine('announcer'),'function announcerCue','function announcerPlay'),
  part(read('assets/arena/bosses/sizing.js'),'const arenaBossSize','function drawSizedBoss'),
  part(read('assets/arena/fruit-tree/fruit.js'),' const {sin,cos,PI}=Math,spots',' function paint('),
  part(read('heroes/windwalker/art.js'),' function path(a)',' function ground(g)').replace('function tick','function windTick'),
  part(read('heroes/jackpot/art.js'),' function readyE',' function shown'),
  'const active=q=>q.jackpot, names=["bomb"], paths=[], rnd=()=>0, maxStamina=()=>3, controlImmuneAt=q=>q.immune, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), availablePassives=()=>[1,2,3,4], simulationRandom=()=>0, announcerRampagePlayed=false'
].join('\n'))
const me={pid:1,x:79,y:0},enemy={pid:2,x:80,y:0}
Object.assign(ctx,{me,enemy})
const visible=run('visible')
assert.ok(visible(enemy,me))
run('tiles')[1]=5
assert.ok(!visible(enemy,me))
run('tiles')[0]=5
assert.ok(!visible(enemy,me))
me.x=81
assert.ok(visible(enemy,me))
enemy.disguise=true
assert.ok(!visible(enemy,me))
enemy.disguise=false
enemy.pokerStealthUntil=4
assert.ok(!visible(enemy,me))
ctx.time=4
assert.ok(visible(enemy,me))
me.x=79
assert.ok(!visible(enemy,me))
const fighter=(kills,deaths,assists)=>({profile:{kills,deaths,assists,skills:[]}})
const first=fighter(3,0,1),second=fighter(3,1,1),third=fighter(2,1,10)
ctx.units=[first,second,third]
assert.equal(run('kdaPoints')(first),4)
assert.equal(run('rankPlace')(third),3)
assert.ok(!run('leads')(first))
second.profile.deaths=2
assert.ok(run('leads')(first))
assert.equal(run('bodyScale')(first),1.1)
first.profile.skills=['haste','lance_horse']
assert.equal(run('effectiveSkillCooldown')(first,{cooldown:10,lance:'e'}),7*.82)
assert.equal(run('skillCount')({level:15}),5)
assert.deepEqual([...run('passiveOffer')(first)],[2,3,4])
assert.equal(run('announcerCue')({title:'DOUBLE KILL',multi:2}),'DOUBLE KILL')
const touches=run('arenaBossTouches')
assert.ok(touches('wild-boar',0,0,0,108.5,0,0,10))
assert.ok(!touches('wild-boar',0,0,0,109,0,0,10))
const tree=run('create')(20,30)
for(let i=0;i<3;i++)run('hit')(tree,1)
const fruit=tree.fruit[0],target={hp:70}
assert.equal(run('collect')(fruit,target,100,1),0)
run('update')(tree,2)
assert.equal(run('collect')(fruit,target,100,2),12)
assert.equal(run('collect')(fruit,target,100,2),0)
assert.equal(target.hp,82)
const owner={...fighter(0,0,0),x:0,y:0,hp:80,stamina:1,act:5}
owner.profile.skills=['wind_ngu','wind_du']
const shot={owner,x:1,y:1,windLife:0}, victim={x:1,y:2,hp:50},immune={...victim,immune:true}
ctx.units=[owner,victim,immune]
run('path')(shot)
run('path')(shot)
assert.equal(owner.stamina,2)
run('windTick')()
assert.equal(victim.windSlowUntil,4.05)
assert.equal(immune.windSlowUntil,undefined)
const roller={jackpot:true,hp:80,act:1,profile:{skillReady:[0,0]}}
ctx.units=[roller]
ctx.p=me
assert.ok(run('cast')(roller,0))
ctx.time=6.19
run('tick')()
assert.ok(!roller.win777)
ctx.time=6.21
run('tick')()
assert.equal(roller.win777,'bomb')
roller.hp=0
run('tick')()
assert.equal(roller.win777,null)
console.log(index.length,'source anchors, 11 heroes, engine probes OK')

const report=fs.readFileSync(path.join(__dirname,'README.md'),'utf8')
for(const [count,label] of [[index.length,'mốc dòng/hàm'],[Object.keys(spec.objects).length,'loại đối tượng'],[Object.keys(spec.events.visible).length+Object.keys(spec.events.private).length+Object.keys(spec.events.world).length,'loại event']]){
  assert.ok(report.includes(count+' '+label),label)
}
assert.ok(report.includes(spec.base))
const fields=s=>s.split(' ').filter(Boolean).map(k=>k.replace(/\?$/,''))
const R=spec.records
const events=Object.assign({},...Object.values(spec.events))
assert.equal(Object.keys(events).length,Object.values(spec.events).reduce((n,t)=>n+Object.keys(t).length,0))
for(const s of [...Object.values(R),...Object.values(spec.objects),...Object.values(events),...Object.values(spec.heroes).map(h=>h[1])]){
  assert.equal(fields(s).length,new Set(fields(s)).size)
}
function allow(record,keys){
  for(const k of Object.keys(record))assert.ok(fields(keys).includes(k),'unexpected '+k)
  for(const k of keys.split(' '))if(k&&!k.endsWith('?'))assert.ok(Object.hasOwn(record,k),'missing '+k)
}
const publicKeys = [R.rank,...Object.values(spec.objects),...Object.values(spec.events.world)]
for(const s of publicKeys)assert.doesNotMatch(s,/\b(owner|target|sourcePid|profile|pulledBy|skills|offer|contacts|held|seed|hits)\b/)
const rank={pid:2,level:1,kills:0,deaths:0,assists:0,toneKey:'frontliner'}
const candidate={
  ranks:[rank],actors:[],objects:{bomb:[{oid:1,x:500,y:200,angle:1,speed:330,since:3,flight:.85,primed:false,boost:true}]},
  self:{pid:1,xp:0,reserveXp:0,xpLimit:10,skills:[],slots:[]},
  events:[{eid:1,at:4,kind:'feedback',data:{cue:'damage',amount:10}}]
}
function auditSample(view){
  assert.equal(view.self.pid,me.pid)
  allow(view.self,R.self)
  for(const row of view.ranks)allow(row,R.rank)
  const allowed=new Set([me.pid])
  if(visible(enemy,me))allowed.add(enemy.pid)
  for(const actor of view.actors){
    assert.ok(allowed.has(actor.pid))
    if(actor.visual?.carriedVisible)for(const id of actor.visual.carriedVisible)assert.ok(allowed.has(id))
  }
  if(view.self.special?.markedPid)assert.ok(allowed.has(view.self.special.markedPid))
  for(const [type,records] of Object.entries(view.objects))for(const item of records){
    allow(item,spec.objects[type])
    for(const v of Object.values(item))assert.ok(['number','boolean','string'].includes(typeof v))
  }
  for(const e of view.events){
    allow(e,R.event)
    allow(e.data,events[e.kind])
    if(Object.hasOwn(spec.events.visible,e.kind))assert.ok(allowed.has(e.data.pid))
    if(e.data.visibleSource!==undefined)assert.ok(allowed.has(e.data.visibleSource))
    if(e.kind==='feedback')assert.equal(typeof e.data.cue,'string')
  }
}
auditSample(candidate)
for(const mutate of [
  s=>s.ranks[0].x=80,
  s=>s.actors.push(enemy),
  s=>s.actors.push({pid:1,visual:{carriedVisible:[2]}}),
  s=>s.objects.bomb[0].owner=2,
  s=>s.objects.bomb[0].angle={x:80},
  s=>s.self.pid=2,
  s=>s.self.special={markedPid:2},
  s=>s.events[0].data.x=80,
  s=>s.events[0].data.cue={pan:.4},
  s=>s.events[0]={eid:2,at:3,kind:'impact',data:{pid:1,cue:'hit',visibleSource:2}},
  s=>s.events[0]={eid:2,at:3,kind:'land',data:{pid:2}}
]){
  const bad=structuredClone(candidate)
  mutate(bad)
  assert.throws(()=>auditSample(bad),assert.AssertionError)
}
console.log(Object.keys(events).length,'event types, hidden-view fixtures OK')

const arcs=[],images=[],sounds=[]
const g=new Proxy({
  arc:(...args)=>arcs.push(args),
  drawImage:img=>images.push(img)
},{get:(obj,k)=>obj[k]??(()=>{})})
Object.assign(me,fighter(0,0,0),{hp:50})
Object.assign(enemy,fighter(2,0,0),{hp:90})
Object.assign(ctx,{p:me,units:[me,enemy],g,matchMode:'ffa',left:0,topRow:0,camX:0,camY:0,
  radar:{},crown:{naturalWidth:12},king:'mushroom-king',
  actors:[{id:'mushroom-king',x:800,y:400,hp:12},{id:'wild-boar',x:100,y:100,hp:Infinity}],
  matchWall:360,matchEndSfxPlayed:false,WALL_EPS:1e-9,sfxMatchEnd:won=>sounds.push(won),
  drawStandings(){},drawFinalBoard(){},drawBattleNotices(){}})
run(part(engine('arena'),' function radarMarks(',' return {takeHeld')+
    'const wild={radarMarks}\n'+part(engine('hud'),'function minimap()','function reportBox('))
function radarProbe(expectedArcs,expectCrown){
  arcs.length=images.length=0
  run('minimap()')
  assert.equal(arcs.length,expectedArcs)
  assert.equal(images.includes(ctx.crown),expectCrown)
}
radarProbe(4,false)
me.x=81
radarProbe(6,true)
enemy.disguise=true
radarProbe(4,false)
enemy.disguise=false
enemy.hp=0
radarProbe(4,false)
enemy.hp=90
me.x=79
ctx.time=359.95
run('clock()')
assert.deepEqual(sounds,[])
ctx.time=360
run('clock();clock()')
assert.deepEqual(sounds,[false])
console.log('Minimap, crown and match-end sound OK')
