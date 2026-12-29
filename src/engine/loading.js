async function loadBatch(list,load,cancelled){
 let cursor=0
 async function worker(){
  while(cursor<list.length&&!cancelled()){
   const entry=list[cursor++]
   await load(entry)
   await yieldArt()
  }
 }
 await Promise.all(Array.from({length:3},worker))
}
async function prepareFighters(cancelled){
 const sources={2:'pose2',3:'combo4',4:'combo8',6:'pose6',7:'pose7',8:'spin-v1'}
 if(!sourceArt){
  const sheets=[]
  for(const i of Object.keys(sources))sheets.push([pics,i,'pics'+i])
  for(let i=1;i<=8;i++)sheets.push([champ,i,'champ'+i])
  try{
   const loaded=[]
   await loadBatch(sheets,async ([target,i,name])=>{
    const img=new Image()
    img.decoding='async'
    img.src='assets/ready/'+name+'.webp?v=1'
    await img.decode()
    if(target===pics)await keepCombatSheet(img)
    loaded.push([target,i,img])
   },cancelled)
   if(cancelled())return
   for(const [target,i,img] of loaded)target[i]=img
   return
  }catch(err){if(cancelled())return;console.warn('Dùng bộ hình gốc',err)}
 }
 await Promise.all(Object.entries(sources).map(([i,name])=>new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=name+'.js'
  tag.onload=()=>pics[i].decode().then(resolve,reject)
  tag.onerror=reject
  document.head.append(tag)
 })))
 await matchHelmets()
 await prepareArt()
}
const spriteJobs=new WeakMap()
const missingSheets=new Set()
function useIdleFallback(hero){
 if(!missingSheets.size||hero===swordHero)return false
 for(const img of missingSheets)if(spriteSources.get(img).owner===hero.id)return true
 return false
}
const rosterForms=HERO_LIST.flatMap(hero=>[hero,...Object.values(hero.forms||{})])
const portraits=new Set(rosterForms.flatMap(hero=>{
 const entry=heroSpriteRegistry[hero.id]
 return entry?[entry.base,entry.actions[0]||entry.actions[1]].filter(Boolean):[]
}))
const combatSheets=new Set(HERO_LIST.flatMap(hero=>{
 const actions=heroSpriteRegistry[hero.id]?.actions
 return actions?(hero===jackpotHero?[1,2,3,4,5,6,7]:[1,2,3,4,6,7]).map(i=>actions[i]).filter(Boolean):[]
}))
function portraitReady(hero){
 const entry=heroSpriteRegistry[hero.id]
 return !entry||(!entry.base||entry.base.naturalWidth)&&Boolean((entry.actions[0]||entry.actions[1]||entry.base)?.naturalWidth)
}
function requestSprite(img){
 if(spriteJobs.has(img))return spriteJobs.get(img)
 const {url,original}=spriteSources.get(img)
 const task=(async()=>{
  const urls=new Set([url,original])
  const retry=new URL(original,location.href)
  if(/^https?:$/.test(retry.protocol)){
   retry.searchParams.set('retry','1')
   urls.add(retry.href)
  }
  for(const src of urls){
   img.src=src
   try{
    await img.decode()
    missingSheets.delete(img)
    return
   }catch{}
  }
  const icon=optionalSpriteIcons.get(img)
  if(icon){
   img.src=fallbackSkillIcon(icon)
   await img.decode()
   return
  }
  throw Error('Không tải được '+original.split('?')[0]+'.')
 })().catch(error=>{
  spriteJobs.delete(img)
  missingSheets.add(img)
  throw error
 })
 spriteJobs.set(img,task)
 return task
}
async function prepareLobby(){
 document.getElementById('rosterCount').textContent=HERO_LIST.length+' tướng · '+rosterForms.length+' dạng'
 await pics[1].decode()
 lobby.setArt(pics[1])
 let frame
 const refresh=()=>{
  if(!frame)frame=requestAnimationFrame(()=>{frame=null;lobby.refreshPortraits()})
 }
 for(const img of portraits)requestSprite(img).then(refresh,refresh)
}
async function prepareRoster(roster,progress,cancelled=()=>false){
 const ids=new Set(roster.flatMap(hero=>[hero.id,...Object.values(hero.forms||{}).map(form=>form.id)]))
 const list=customSpriteImages.filter(img=>ids.has(spriteSources.get(img).owner)||optionalSpriteIcons.has(img))
 let count=0,requiredError
 await loadBatch(list,async img=>{
  try{
   await requestSprite(img)
   if(combatSheets.has(img))await keepCombatSheet(img)
  }catch(error){
   if(portraits.has(img))requiredError??=error
   else console.warn(error.message)
  }
  progress?.(Math.floor(100*++count/list.length))
 },cancelled)
 if(requiredError&&!cancelled())throw requiredError
}
let sceneJob,sceneCancelled
async function prepareScene(cancelled){
 await Promise.all([pics[0],nature,pics[5],windSheet].map(img=>img.decode()))
 makeAtlas()
 await yieldArt()
 prepareFoliage()
 await yieldArt()
 drawFloor()
 floorLeft=-1
 if(!cancelled())await prepareFighters(cancelled)
 if(cancelled())sceneJob=null
}
const itemArtSources=itemArt.map(img=>img.src)
let itemArtJob
function prepareItemArt(){
 itemArtJob??=Promise.all(itemArt.map(async(img,i)=>{
  try{await img.decode();return}catch{}
  const retry=new URL(itemArtSources[i],location.href)
  retry.searchParams.set('retry','1')
  img.src=retry.href
  try{await img.decode()}catch{
   img.src=fallbackSkillIcon(retry.pathname.split('/').pop().split('.')[0])
   await img.decode()
  }
 })).catch(error=>{itemArtJob=null;throw error})
 return itemArtJob
}
async function prepareArena(mode,roster,progress,cancelled=()=>false){
 sceneCancelled=cancelled
 sceneJob??=prepareScene(()=>sceneCancelled()).catch(()=>{
  sceneJob=null
  throw Error('Không tải được hình đấu trường.')
 })
 await Promise.all([sceneJob,prepareRoster(roster,progress,cancelled),prepareItemArt(),mode==='ffa'?wild.prepareArt():null])
}
