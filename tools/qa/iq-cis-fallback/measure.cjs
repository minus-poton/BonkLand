'use strict'
const fs=require('node:fs'), path=require('node:path'),crypto=require('node:crypto')
const get=(key,def)=>{const i=process.argv.indexOf(key);return i<0?def:process.argv[i+1]}
const root=path.resolve(get('--root','/tmp/bonk-iq-range-props-base'))
const seedNum=Number(get('--seed','10991')), seconds=Number(get('--seconds','5')),bots=Number(get('--bots','9'))
const allowFull=process.argv.includes('--allow-full'), legacy=process.argv.includes('--legacy')
const tag=get('--tag','unlabeled'),outArg=get('--out',''),out=outArg?path.resolve(outArg):''
if(out&&(out===root||out.startsWith(root+path.sep)))throw Error('Refusing to write test output into source fixture')
if(!Number.isInteger(seedNum)||seedNum<=0||!(seconds>0&&seconds<=360)||!Number.isInteger(bots)||bots<1||bots>15)throw Error('invalid seed/seconds/bots')
if(seconds>5&&!allowFull)throw Error('Runs over 5s require --allow-full; no full runs by default')
if(legacy&&bots!==15)throw Error('--legacy requires --bots 15')
const benchSpawnInv=!legacy
const harnessFile=path.join(root,'tools/qa/bot15/ffa-bots.cjs')
const full=fs.readFileSync(harnessFile,'utf8')
const sha=s=>crypto.createHash('sha256').update(s).digest('hex')
const gitBlob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex')
if(gitBlob(full)!=='46857b0a44a8668d83f30e73a744d0fca15c72ad')throw Error('unexpected exact harness revision')
const botBlob=gitBlob(fs.readFileSync(path.join(root,'src/engine/bot.js'),'utf8'))
if(!['32d57f7b5e6d979c54e532197d277399f9f00f06','c0eb16be647e46967eaeed410cf4dfe5d51f8f42'].includes(botBlob))throw Error('unexpected bot blob')
const prefix=full.split('if(rangeTest){')[0]
const body=fs.readFileSync(path.join(__dirname,'body.js'),'utf8')
process.chdir(root)
// The pinned harness uses process.argv[2] and [3] as seed and seconds.
process.argv=[process.argv[0],process.argv[1],String(seedNum),String(seconds)]
const defs='const benchBots='+bots+';const benchSeconds='+seconds+';const benchSpawnInv='+benchSpawnInv+';\n'
const result=eval(prefix+defs+body+'\n\x60)\nrun(...Object.values(env))')
const initialHash=sha(JSON.stringify(result.initial))
const classSummary={},heroSummary={},formSummary={}
function aggregate(group,key,row){
 const a=group[key]??={exposures:0,kills:0,deaths:0,assists:0,rankSum:0,winners:0,fullMatchExposures:0,
  dodgeSuccess:0,escapeDodgeSuccess:0,deathsWithStamina:0,rangedStarts:0,rangedWhileFlee:0,shootBackCalls:0,shootBackSuccess:0}
 a.exposures++;a.kills+=row.kills;a.deaths+=row.deaths;a.assists+=row.assists;a.rankSum+=row.rank
 if(row.win!==null){a.fullMatchExposures++;if(row.win)a.winners++}
 a.dodgeSuccess+=row.dash.success;a.escapeDodgeSuccess+=row.dash.escapeSuccess;a.deathsWithStamina+=row.deathsWithStamina
 a.rangedStarts+=row.attacks.rangedStarts;a.rangedWhileFlee+=row.attacks.rangedWhileFlee
 a.shootBackCalls+=row.shootBack.calls;a.shootBackSuccess+=row.shootBack.success
}
for(const r of result.actors.filter(r=>r.isBot)){
 aggregate(classSummary,r.baseClass,r);aggregate(heroSummary,r.baseHero,r)
 for(const [form,v] of Object.entries(r.forms)){
  const a=formSummary[form]??={actors:0,seconds:0,aliveSeconds:0,kills:0,deaths:0,assists:0}
  a.actors++;for(const k of ['seconds','aliveSeconds','kills','deaths','assists'])a[k]+=v[k]
 }
}
for(const group of [classSummary,heroSummary])for(const a of Object.values(group)){
 a.meanRank=a.rankSum/a.exposures;a.winRate=a.fullMatchExposures?a.winners/a.fullMatchExposures:null
}
const report={schema:'cis-iq-ffa-v1',tag,seed:seedNum,seconds,bots,legacy,botBlob,harnessBlob:gitBlob(full),initialHash,
 complete:result.complete,time:result.time,ticks:result.ticks,classSummary,heroSummary,formSummary,
 initial:result.initial,actors:result.actors,events:result.events}
const json=JSON.stringify(report,null,2)+'\n'
if(out)fs.writeFileSync(out,json);else process.stdout.write(json)
