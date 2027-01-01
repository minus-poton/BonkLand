const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2],'utf8').replace('return {get on(){return on}','return {imageKeys:()=>Object.keys(images),get on(){return on}')
const req=[],pending=[]
let delayed=false,fail=''
class Image{
 set src(value){this.url=value;req.push(value)}
 decode(){
  if(this.url.includes(fail)&&fail)return Promise.reject(Error('test failure'))
  if(delayed)return new Promise(resolve=>pending.push(resolve))
  return Promise.resolve()
 }
}
const scope={Math,Path2D:class{},Image,Date,location:{search:''},window:{addEventListener(){},matchMedia(){return{matches:false}}},document:{querySelector(){return{}},createElement(){return{}}},setTimeout(cb){queueMicrotask(cb)}}
const crater=vm.runInNewContext(src+'\ncrater',scope)
const keys=()=>Array.from(crater.imageKeys()).sort()
;(async()=>{
 await crater.prepare('practice','crater')
 crater.select('practice')
 assert.equal(crater.on,true)
 assert.equal(keys().length,35)
 crater.select('ffa')
 assert.equal(crater.on,false)
 await crater.prepare('practice','classic')
 crater.select('practice')
 assert.equal(crater.on,false)
 assert.equal(keys().length,0)
 await crater.prepare('ffa','crater')
 assert.equal(keys().length,35)
 assert.ok(!req.some(x=>x.includes('List18')))
 const first=req.length
 await crater.prepare('ffa','crater')
 assert.equal(req.length,first)
 await crater.prepare('ffa','classic')
 assert.equal(keys().length,0)
 assert.equal(req.length,first)
 delayed=true
 const interrupted=crater.prepare('ffa','crater')
 assert.equal(pending.length,2)
 await crater.prepare('practice','classic')
 delayed=false
 await crater.prepare('ffa','crater')
 assert.equal(keys().length,35)
 const after=req.length
 for(const resolve of pending.splice(0))resolve()
 await interrupted
 assert.equal(keys().length,35)
 assert.equal(req.length,after)
 await crater.prepare('practice','classic')
 fail='idle.webp'
 await assert.rejects(crater.prepare('ffa','crater'),/idle.webp/)
 fail=''
 await crater.prepare('ffa','crater')
 assert.equal(keys().length,35)
 assert.ok(!req.some(x=>x.includes('List18')))
 console.log(JSON.stringify({pass:7,requiredImages:keys().length,unusedList18Requests:0,staleJobRecovery:true,failedDecodeRetry:true}))
})().catch(e=>{console.error(e);process.exitCode=1})
