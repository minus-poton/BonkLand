import {makePainter} from './crater-painter.mjs'

const states={
  rex:['idle','walk','rage','run','bite','chew','release','fire','cool','dead'],
  turtle:['idle','walk','spin','dead'],
  egg:['idle','dead'],rock:['idle','dead'],pool:['idle'],vent:['idle']
}
const finite=Number.isFinite
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const valid=(o,time)=>o&&Number.isSafeInteger(o.id)&&o.id>0&&
  [o.x,o.y,o.r,o.t].every(finite)&&o.t>=0&&o.t<=time&&o.r>0

function actor(o,time){
  if(!valid(o,time)||!Object.hasOwn(states,o.kind)||!states[o.kind].includes(o.state)||
     !finite(o.a)||!integer(o.hp,15))return null
  const {kind:id,x,y,r,t,state,a,hp}=o
  const v={id,x,y,r,t,state,a,hp,phase:0,tail:-10}
  for(const name of ['phase','flash','rear'])if(finite(o[name]))v[name]=o[name]
  if(finite(o.tail)&&finite(o.rear)&&o.tail<=time)v.tail=o.tail
  if(o.food===true)v.food=true
  if(id==='rex'&&(state==='chew'||state==='release'&&time-t<1.5)&&integer(o.ownEscape?.clicks,18)){
    const {clicks,pulse}=o.ownEscape
    v.ownEscape={clicks,pulse:finite(pulse)&&pulse<=time?pulse:-1};if(state==='release'&&finite(o.ownEscape.landingX)&&finite(o.ownEscape.landingY)){v.ownEscape.landingX=o.ownEscape.landingX;v.ownEscape.landingY=o.ownEscape.landingY}
  }
  return v
}

export async function createCraterLayer(g,map,signal){
 if(map?.mapContract!==1||map.mapId!=='crater'||map.build!=='4b408fb-0cc826e-online-v2'||
    !/^[a-f0-9]{32}$/.test(map.mapEpoch)||map.mode!=='ffa'||map.version!==2||map.duration!==360||
    map.w!==86||map.h!==58||map.tile!==80||!Array.isArray(map.terrain)||
    map.terrain.length!==4988||!Array.from(map.terrain).every(n=>integer(n,6)))throw Error('Invalid Crater map')
 const tiles=Uint8Array.from(map.terrain),epoch=map.mapEpoch,painter=await makePainter(g,signal)
 if(!painter)return null
 return {...painter,prepareView(frame,self){
  if(frame?.mapEpoch!==epoch)return null;
  const {time,camX,camY,left,topRow,projection}=frame
  if(![time,camX,camY].every(finite)||time<0||time>360||!integer(left,42)||!integer(topRow,28)||
     !Array.isArray(projection?.actors)||!Array.isArray(projection.meteors))return null;
  const list=projection.actors.map(o=>actor(o,time)).filter(Boolean).sort((a,b)=>a.y-b.y),storms=[];
  for(const o of projection.meteors){
   if(!valid(o,time)||o.kind!=='meteor'||o.r!==160)continue;
   const age=time-o.t
   if(age>=2.15||o.locked!==(age>=.65)||o.hit!==(age>=1.65))continue;
   storms.push({x:o.x,y:o.y,t:o.t})
  }
  painter.prepare({tiles,time,camX,camY,left,topRow,list,storms,p:self})
  return list
 }}
}
