const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const unit=(x,hp=100)=>({x,y:800,hp,stamina:3,a:0,act:1,inv:0,next:0,combo:0,rootUntil:0,profile:{level:5,heroClass:{speed:200,skills:[]}}})
const ctx=vm.createContext({jackpot:{active:()=>false},location:{search:''},Path2D:class{},window:{addEventListener(){},matchMedia(){return{matches:false}}},document:{querySelector(){return{}},createElement(){return{}}},
 time:10,T:80,W:108,H:72,left:0,topRow:0,items:[],loot:[],poisonSeeds:[],arrows:[],units:[],pokerManHero:{},
 baseLevelHp:()=>100,maxHp:()=>100,maxStamina:()=>3,basicKit:q=>[{range:55,projectileRange:q.bow?300:0}],bodyScale:()=>1,
 aim:(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 simulationRandom:()=>.5,clamp:(x,l,h)=>Math.min(h,Math.max(l,x)),visible:v=>!v.hidden,
 has:()=>false,quakeSlowAt:()=>false,wolfHuntCharge:()=>false,canCollectMushroom:()=>true,
 attack:q=>q.attacked=true,action:(q,id,d,a)=>{q.act=id;q.a=a},moveSpeed:()=>200,
 shift:(q,a,d)=>{q.x+=Math.cos(a)*d;q.y+=Math.sin(a)*d},
 wild:{lootBlocker:()=>false,kingWaypoint:()=>null,kingFits:()=>true,ai:()=>false,botGoal:(q,fn)=>ctx.fruit&&fn(ctx.fruit,4)}
})
const w=fs.readFileSync('src/engine/world.js','utf8')
const state=fs.readFileSync('src/engine/state.js','utf8'),combat=fs.readFileSync('src/engine/combat.js','utf8')
vm.runInContext(['const tiles=new Uint8Array(W*H)',...w.split('\n').filter(x=>/^const (cell|center|valid)=/.test(x)),w.slice(w.indexOf('function safeXY'),w.indexOf('function bound(q)')),w.slice(w.indexOf('function clearPath'),w.indexOf('function camera')),...state.split('\n').filter(x=>/^const (spinMove|armorSpecializationMult)=/.test(x)),combat.slice(combat.indexOf('function directAttackKind'),combat.indexOf('function hit(q,o')),fs.readFileSync('src/engine/crater.js','utf8'),fs.readFileSync('src/engine/bot.js','utf8'),'this.brain=q=>botBrains.get(q)'].join('\n'),ctx)
function tick(q,...enemies){
 ctx.units=[q,...enemies]
 const last=ctx.brain(q)
 if(!last||ctx.time-last.clock>.45){
  ctx.smartBot(q,null,0)
  assert.equal(q.act,1)
  assert(!q.attacked)
  if(ctx.brain(q).track)ctx.time+=.3
 }
 ctx.smartBot(q,null,1/60)
 return ctx.brain(q)
}
let q=unit(800,20),foe=unit(930),food={x:590,y:800,kind:0}
ctx.items=[food];ctx.loot=[{x:795,y:800,v:20}]
let b=tick(q,foe)
assert.equal(b.aid,food);assert.equal(q.act,5);assert(Math.cos(q.a)<0)
ctx.time+=3;q.act=1;q.stamina=0
assert(tick(q,foe).flee);assert(q.x<800)
ctx.items=[];ctx.fruit={landed:true,start:12,x:680,y:800}
assert.equal(tick(q).goal,ctx.fruit)
ctx.fruit.taken=true
assert.notEqual(tick(q).goal,ctx.fruit)
q=unit(800);foe=unit(1010,20)
assert.equal(tick(q,foe).mode,'chase');assert.equal(q.act,5);assert(Math.cos(q.a)>.9)
q=unit(800);q.stamina=1
tick(q,foe);assert(q.x>800);assert.equal(q.act,1)
q=unit(800);q.bow=true;tick(q,foe);assert(q.attacked)
q=unit(800,44)
assert(tick(q,foe,unit(700),unit(850)).flee)
q=unit(800);foe.hidden=true
assert.equal(tick(q,foe).foe,null)
q=unit(800);foe=unit(880)
tick(q,foe);assert(q.attacked)
q=unit(800);foe.x=870;q.next=ctx.time+.5
tick(q,foe);assert.notEqual(q.y,800)
q=unit(800,18);q.stamina=0
ctx.items=[{kind:0,x:1050,y:800}]
tick(q,foe);assert(q.x<800)
q=unit(800,18);ctx.items=[food];foe=unit(1130)
tick(q,foe);assert(q.x<800)
ctx.items=[];ctx.loot=[]
q=unit(800,60);foe=unit(980,60)
for(let i=0;i<30;i++){
 ctx.time+=1/60
 const x=q.x
 assert.equal(tick(q,foe).mode,'fight')
 assert(q.x>x||q.attacked)
}
foe.hp=15
ctx.time+=.3
assert.equal(tick(q,foe).mode,'chase')
foe.hp=0
assert.equal(tick(q,foe).foe,null)
q=unit(800,75);foe=unit(970,75)
q.stamina=0;foe.profile.level=9
assert(tick(q,foe).flee)
q=unit(800);foe=unit(1080,15)
const blocker=unit(880)
assert.equal(tick(q,foe,blocker).foe,blocker)
q=unit(800);foe=unit(1030,15)
vm.runInContext('tiles[10*W+11]=6',ctx)
assert.equal(tick(q,foe).foe,null)
vm.runInContext('tiles.fill(0)',ctx)
q=unit(800,25);foe=unit(900)
ctx.items=[{x:730,y:800,kind:2}]
tick(q,foe)
assert(q.act!==5||Math.abs(Math.sin(q.a))*70>=36)
console.log('PASS bot decisions')
