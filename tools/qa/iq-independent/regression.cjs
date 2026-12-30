// Run from the repository root. Reuse the independent fixtures without changing their baseline.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name+'.cjs','utf8')
function run(name,edit=s=>s){
 let result
 const log=console.log
 try{console.log=s=>result=JSON.parse(s);eval(edit(read(name)))}finally{console.log=log}
 return result
}
const focused=run('focused')
assert.equal(focused.length,28)
for(const r of focused)assert.equal(r.name==='sword'?r.damage:r.failed,r.name==='sword'?29:0)
const extra=run('extra',s=>s.replace('let failed=0,ok=0,finishFrames','let killed=false,failed=0,ok=0,finishFrames')
 .replace('i<240;i++){stepMatch(1/60);','i<240;i++){stepMatch(1/60);if(p.hp<=0)killed=true;')
 .replace("name:'finish',seed","name:'finish',killed,seed"))
assert.equal(extra.length,43)
for(const r of extra){
 if(r.name==='finish')assert.ok(r.killed&&r.ok===1&&!r.failed,JSON.stringify(r))
 if(r.name==='bomb'){
  assert.equal(r.hpAfter,58)
  if(!r.rooted||!r.v)assert.ok(r.cast)
 }
}
const natural=run('natural',s=>s.replace('return{seed,margin','return{alive:q.hp>0,seed,margin'))
assert.equal(natural.length,16)
for(const r of natural){
 assert.ok(r.alive&&r.unlocked)
 if(r.unlockD<200)assert.equal(r.cast,null)
 else assert.equal(r.boom.hp,58)
}
const controls=run('focused',s=>s.slice(0,s.indexOf('function sword'))+`
function check(ok,label){if(!ok)throw Error(label);rows.push(label)}
function setup(d=190){
 const q=fix(jackpotHero,jungleFrontHero,d);p.hp=8
 const t={v:p,ready:true,point:{x:p.x,y:p.y,hp:8,act:0,observed:time}}
 const b={foe:p,track:t,finish:true,closeFoes:[p],style:botStyle(q),side:1,dodgeAt:0}
 return {q,t,b}
}
for(const id of ['sword','bomb'])for(const key of ['hidden','wall','cooldown','unready','lost','stale','range']){
 const d=key==='range'?(id==='bomb'?311:391):240
 const {q,t,b}=setup(d);q.win777=id
 if(key==='hidden')p.disguise=true
 if(key==='wall')tiles[cell({x:q.x+110,y:q.y})]=6
 if(key==='cooldown')q.profile.skillReady[1]=1
 if(key==='unready')t.ready=false
 if(key==='lost')b.track=null
 if(key==='stale')t.point.observed=-1
 check(!botCast(q,b,p,d,0)&&q.win777===id,id+' '+key)
}
{
 const {q,t,b}=setup()
 q.held='shield';wild.use(q,0)
 const open=()=>botCanFinishFromShield(q,b,p,t,botBasic(q))
 check(open(),'safe finish')
 for(const key of ['pressure','hazard','flee','incoming','guardDangerUntil','shieldRetreat']){
  b[key]=1;check(!open(),key);delete b[key]
 }
 t.point.act=5;check(!open(),'enemy dash');t.point.act=0
 p.disguise=true;check(!open(),'hidden finish');p.disguise=false
 check(botDodge(q,b,Math.PI,true)&&q.act===5&&q.shield>time,'shield dodge')
}
{
 const {q,t,b}=setup();q.win777='bomb';t.vx=-145;t.vy=0
 tiles[cell({x:q.x-40,y:q.y})]=6
 check(!botBombSafe(q,t,0,b),'blocked retreat')
}
`+s.slice(s.indexOf('console.log(JSON.stringify(rows))')))
console.log('Passed 87 audit rows and',controls.length,'controls')
