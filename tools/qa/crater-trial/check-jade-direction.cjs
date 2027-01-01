const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [a,b]=process.argv.slice(2).map(dir=>fs.readFileSync(path.join(dir,'src/engine/render.js'),'utf8').match(/^const jadeArt=[\s\S]*?^\}\)\(\)/m)[0])
const read=src=>Function('bodyScale',src+'\nreturn jadeArt.origin')(q=>q.scale)
const base=read(a),trial=read(b)
const variants=[[2,{projectileKind:'leaf'}],[3,{projectileKind:'leaf'}],[3,{projectileKind:'poison_flask'}],[3,{status:{type:'root'}}],[3,{status:{type:'poison'}}]]
const angle=-10.998455219972477,exact={x:4665.459097806628,y:1877.0301230362463,act:3,scale:1}
assert.throws(()=>base(exact,{status:{type:'root'}},angle),TypeError)
assert.deepEqual(trial(exact,{status:{type:'root'}},angle),base(exact,{status:{type:'root'}},angle+4*Math.PI))
let preserved=0,fixed=0
for(const [act,move] of variants)for(let i=-2000;i<=2000;i++){
 const a=i*Math.PI/73,idx=((Math.round(a*4/Math.PI)%8)+8)%8,unit={x:1500,y:900,act,scale:1.7}
 const expected=base(unit,move,idx*Math.PI/4),got=trial(unit,move,a)
 assert.deepEqual(got,expected)
 if((Math.round(a*4/Math.PI)+8)%8>=0){assert.deepEqual(base(unit,move,a),got);preserved++}else{assert.throws(()=>base(unit,move,a),TypeError);fixed++}
}
console.log(JSON.stringify({pass:preserved+fixed,oldValidPreserved:preserved,oldCrashesFixed:fixed,exact:{angle,origin:trial(exact,{status:{type:'root'}},angle)}}))
