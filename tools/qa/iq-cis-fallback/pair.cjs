'use strict'
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const get=(key,def)=>{const i=process.argv.indexOf(key);return i<0?def:process.argv[i+1]}
const seconds=Number(get('--seconds','5')),bots=Number(get('--bots','9')),seed=get('--seed','10991')
const full=process.argv.includes('--allow-full'),legacy=process.argv.includes('--legacy')
if(seconds>5&&!full)throw Error('No run over 5s without --allow-full')
const dir=path.resolve(get('--out',path.join(__dirname,'smoke')))
const pairs=[['base','/tmp/bonk-iq-range-props-base'],['candidate','/tmp/bonk-iq-range-props-candidate']]
if(pairs.some(([,root])=>dir===root||dir.startsWith(root+path.sep)))throw Error('Refusing to write test output into source fixture')
fs.mkdirSync(dir,{recursive:true})
const reports=[]
for(const [tag,root] of pairs){
 const file=path.join(dir,tag+'-'+seed+'.json'),args=[path.join(__dirname,'measure.cjs'),'--root',root,'--tag',tag,'--seconds',String(seconds),'--bots',String(bots),'--seed',seed,'--out',file]
 if(full)args.push('--allow-full');if(legacy)args.push('--legacy')
 const t=Date.now(),r=spawnSync(process.execPath,args,{encoding:'utf8',maxBuffer:8*1024*1024})
 fs.writeFileSync(path.join(dir,tag+'-'+seed+'.stderr'),r.stderr||'')
 if(r.status!==0)throw Error(tag+' failed '+r.status+' '+(r.stderr||''))
 const report=JSON.parse(fs.readFileSync(file))
 report.executionMs=Date.now()-t
 reports.push(report)
}
const [base,candidate]=reports
if(base.initialHash!==candidate.initialHash)throw Error('Initial roster/map/positions differ; invalid pair')
if(base.time!==candidate.time||base.ticks!==candidate.ticks)throw Error('Paired time differs')
const summary={schema:'cis-iq-ffa-pair-v1',seed,seconds,bots,legacy,initialHash:base.initialHash,complete:base.complete&&candidate.complete,
 time:base.time,classSummary:{base:base.classSummary,candidate:candidate.classSummary},
 heroSummary:{base:base.heroSummary,candidate:candidate.heroSummary},
 formSummary:{base:base.formSummary,candidate:candidate.formSummary},
 executionMs:{base:base.executionMs,candidate:candidate.executionMs}}
fs.writeFileSync(path.join(dir,'pair-'+seed+'.json'),JSON.stringify(summary,null,2)+'\n')
console.log(JSON.stringify(summary,null,2))
