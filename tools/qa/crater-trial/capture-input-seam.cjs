const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||'src/engine/crater.js','utf8')
const end=source.indexOf('function createCraterRuntime(')
assert(end>0)
const factory=vm.runInNewContext(source.slice(0,end)+'\ncreateCraterCaptureInput',{})
let active=true,clock=10,rng=0,presses=0,states=0,captured=0,checks=0
const humans=new Set()
const ctx=factory({
 active:()=>active,clock:()=>clock,isHuman:q=>humans.has(q),randomInt(n){assert.equal(n,11);rng++;return 7},
 setState(o,state){o.state=state;o.t=clock;states++},onPress(){presses++},onCapture(){captured++}
})
const check=(v,msg)=>{assert(v,msg);checks++}
const fighter=(human=true)=>{
 const q={hp:100,rexHold:{state:'chew',clicks:0,botClick:clock+.25}}
 if(human)humans.add(q)
 return q
}
const a=fighter(),b=fighter(),bot=fighter(false)
ctx.captured(a);ctx.captured(b)
check(captured===2,'capture callback')
check(ctx.held(a)&&ctx.held(b)&&ctx.held(bot),'three roles held')
check(!ctx.held(null)&&!ctx.pressEscape(null)&&!ctx.pressEscape({hp:100}),'uncaptured')
active=false
check(!ctx.held(a)&&!ctx.pressEscape(a)&&a.rexHold.clicks===0,'map inactive')
active=true;b.hp=0
check(!ctx.pressEscape(b)&&b.rexHold.clicks===0,'dead cannot press')
b.hp=100
ctx.autoStruggle(a.rexHold,a);clock+=.5;ctx.autoStruggle(a.rexHold,a);ctx.autoStruggle(b.rexHold,b)
check(!rng&&a.rexHold.clicks===0&&b.rexHold.clicks===0,'no auto input from distinct connected humans')
ctx.autoStruggle(bot.rexHold,bot)
check(rng===1&&bot.rexHold.clicks===1&&Math.abs(bot.rexHold.botClick-clock-.23)<1e-10,'bot cadence')
ctx.autoStruggle(bot.rexHold,bot)
check(rng===1&&bot.rexHold.clicks===1,'no RNG or input before scheduled time')
for(let i=0;i<17;i++)check(ctx.pressEscape(a),'accepted unique press')
check(a.rexHold.clicks===17&&a.rexHold.state==='chew'&&b.rexHold.clicks===0,'actor isolated and 17 not enough')
check(ctx.pressEscape(a)&&a.rexHold.clicks===18&&a.rexHold.state==='release'&&states===1,'exact 18')
check(!ctx.pressEscape(a)&&a.rexHold.clicks===18&&states===1,'extra press ignored')
check(presses===19,'callbacks exact')
humans.delete(b);ctx.autoStruggle(b.rexHold,b)
check(rng===2&&b.rexHold.clicks===1,'hypothetical role switch permits ordinary auto struggle')
humans.add(b);clock+=1;ctx.autoStruggle(b.rexHold,b)
check(rng===2&&b.rexHold.clicks===1,'role restored no further automatic press')
check(ctx.pressEscape(b)&&b.rexHold.clicks===2,'explicit second actor input')
console.log(JSON.stringify({checks,rngCalls:rng,presses,states,captured}))
