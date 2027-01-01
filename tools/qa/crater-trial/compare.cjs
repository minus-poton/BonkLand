const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [oldDir,newDir]=process.argv.slice(2)
const maps=['forest','crater'],seeds=[10991,85108,159225]
const shape=v=>JSON.stringify(v)
const out=[]
for(const map of maps)for(const seed of seeds){
 const name=map+'_'+seed+'.json'
 const a=JSON.parse(fs.readFileSync(path.join(oldDir,name),'utf8')),b=JSON.parse(fs.readFileSync(path.join(newDir,name),'utf8'))
 const {sourceHash:as,...ar}=a,{sourceHash:bs,...br}=b
 assert.equal(a.time,360);assert.equal(b.time,360)
 assert.deepEqual(a.players.map(p=>[p.i,p.id]),b.players.map(p=>[p.i,p.id]))
 const identical=shape(ar)===shape(br)
 out.push({map,seed,identical,sourceHashes:[as,bs],matchedRoster:true})
}
console.log(JSON.stringify(out,null,2))
