const fs=require('node:fs'),path=require('node:path')
const dirs=process.argv.slice(2)
const round=x=>Number(x.toFixed(3))
const sums=(rows,key,fields)=>Object.fromEntries(fields.map(field=>[field,rows.reduce((s,r)=>s+(r[key][field]||0),0)]))
const num=(r,key)=>r.reduce((s,x)=>s+x[key],0)
const stats=r=>{
 const xp=sums(r,'xp',['natural','boss','death','combat']),totalXP=Object.values(xp).reduce((a,b)=>a+b,0)
 return {n:r.length,meanLevel:round(num(r,'level')/r.length),meanPeak:round(num(r,'peak')/r.length),
 levels9:r.filter(v=>v.level>=9).length,levels12:r.filter(v=>v.level>=12).length,levels15:r.filter(v=>v.level===15).length,ever15:r.filter(v=>v.peak===15).length,kills:num(r,'kills'),deaths:num(r,'deaths'),assists:num(r,'assists'),environmentDeaths:num(r,'environmentDeaths'),environmentDamage:round(num(r,'environmentDamage')),environmentHits:sums(r,'environmentHits',[...new Set(r.flatMap(x=>Object.keys(x.environmentHits)))]),causes:sums(r,'causes',[...new Set(r.flatMap(x=>Object.keys(x.causes)))]),xp,totalXP,shares:Object.fromEntries(Object.entries(xp).map(([k,v])=>[k,round(100*v/totalXP)]))}
}
const cls=r=>r.role==='Marksman'?'marksman':r.role==='Assassin'?'assassin':'frontliner'
const summary={}
for(const dir of dirs){
 const records=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))
 summary[dir]={}
 for(const map of ['forest','crater']){
  const rs=records.filter(r=>r.map===map),bots=rs.flatMap(r=>r.players.filter(x=>!x.afk))
  const classes={}
  for(const c of ['frontliner','assassin','marksman'])classes[c]=stats(bots.filter(r=>cls(r)===c))
  const byHero={}
  for(const h of [...new Set(bots.map(x=>x.id))])byHero[h]=stats(bots.filter(r=>r.id===h))
  const details=rs.map(r=>({seed:r.seed,initial:r.initial,generated:r.generated,bossHits:r.bossHits,bossKills:r.bossKills,stats:stats(r.players.filter(x=>!x.afk))}))
  summary[dir][map]={...stats(bots),classes,byHero,details}
 }
}
console.log(JSON.stringify(summary,null,2))
