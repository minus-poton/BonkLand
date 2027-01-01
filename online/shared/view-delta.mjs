// Projection-only delta; never receives raw engine or another client's view.
const maps=new Set(['actors','neutral','items','mushrooms','projectiles','seeds','zones','winds','ropes','props','drops','traps','blades','effects','scoreboard','craterActors','craterMeteors']);
const same=(a,b)=>a===b||((typeof a==='object'&&a!==null)&&(typeof b==='object'&&b!==null)&&JSON.stringify(a)===JSON.stringify(b));
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
function propDiff(a,b){
 const put={},del=[];
 for(const [k,v] of Object.entries(b))if(!Object.hasOwn(a,k)||!same(a[k],v))put[k]=v;
 for(const k of Object.keys(a))if(!Object.hasOwn(b,k))del.push(k);
 return Object.keys(put).length||del.length?{...(Object.keys(put).length?{put}:{}),...(del.length?{del}:{} )}:null;
}
function entityDiff(a,b){
 if(!a.length&&!b.length)return null;
 if(a.length===b.length&&a.every((x,i)=>x.id===b[i].id)){
  const up=[];for(let i=0;i<b.length;i++){const d=propDiff(a[i],b[i]);if(d)up.push({id:b[i].id,...d})}
  return up.length?{up}:null;
 }
 const old=new Map(a.map(x=>[x.id,x])),next=new Map(b.map(x=>[x.id,x])),up=[],remove=[];
 for(const x of b){const prior=old.get(x.id);if(!prior)up.push({id:x.id,add:x});else{const d=propDiff(prior,x);if(d)up.push({id:x.id,...d})}}
 for(const x of a)if(!next.has(x.id))remove.push(x.id);
 const order=a.map(x=>x.id).filter(id=>next.has(id)).concat(b.filter(x=>!old.has(x.id)).map(x=>x.id));
 const nextOrder=b.map(x=>x.id),ordered=!same(order,nextOrder);
 return up.length||remove.length||ordered?{...(up.length?{up}:{}),...(remove.length?{remove}:{}),...(ordered?{order:nextOrder}:{})}:null;
}
function eventDiff(a,b){
 if(!a.length&&!b.length)return null;
 const bStart=b[0]?.seq??Infinity;
 let drop=0;while(drop<a.length&&a[drop].seq<bStart)drop++;
 const retained=a.slice(drop);
 if(retained.length>b.length||retained.some((v,i)=>v.seq!==b[i].seq||!same(v,b[i])))return {replace:b};
 const append=b.slice(retained.length);
 return drop||append.length?{drop,append}:null;
}
export function makeDelta(prior,current,seq,keyframeEvery=15){
 if(!Number.isSafeInteger(seq)||seq<1||!current||typeof current.self?.id!=='string')throw Error('invalid projection');
 if(!prior||prior.self.id!==current.self.id||seq%keyframeEvery===0)return {kind:'keyframe',seq,state:current};
 const set={},patch={},entities={},remove=[];let events=null;
 for(const [k,v] of Object.entries(current)){
  if(!Object.hasOwn(prior,k)){set[k]=v;continue}
  if(k==='events'&&Array.isArray(v)&&Array.isArray(prior[k])){events=eventDiff(prior[k],v)}else if(maps.has(k)&&Array.isArray(v)&&Array.isArray(prior[k])){
   const d=entityDiff(prior[k],v);if(d)entities[k]=d;
  }else if(obj(v)&&obj(prior[k])){const d=propDiff(prior[k],v);if(d)patch[k]=d}
  else if(!same(v,prior[k]))set[k]=v;
 }
 for(const k of Object.keys(prior))if(!Object.hasOwn(current,k))remove.push(k);
 return {kind:'delta',seq,base:seq-1,...(Object.keys(set).length?{set}:{}),...(Object.keys(patch).length?{patch}:{}),...(Object.keys(entities).length?{entities}:{}),...(remove.length?{remove}:{}),...(events?{events}:{})};
}
function propApply(a,d){const v={...a,...(d.put||{})};for(const k of d.del||[])delete v[k];return v}
const RADAR_Q=8;
export function packRadarPacket(packet){
 const field=packet.kind==='keyframe'?'state':packet.kind==='delta'?'set':null,value=field&&packet[field];
 if(!Array.isArray(value?.radar)||!value.radar.length||value.radar.length>10||value.radar.some(v=>!v||Object.keys(v).length!==3||!Number.isFinite(v.x)||!Number.isFinite(v.y)||typeof v.lead!=='boolean'))return packet;
 const radar=[];for(const v of value.radar){const x=Math.round(v.x*RADAR_Q),y=Math.round(v.y*RADAR_Q);if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y))return packet;radar.push(x,y,v.lead?1:0)}
 return {...packet,radarPack:3,[field]:{...value,radar}};
}
function unpackRadarPacket(packet){
 if(!Object.hasOwn(packet,'radarPack'))return packet;
 const field=packet.kind==='keyframe'?'state':packet.kind==='delta'?'set':null,value=field&&packet[field],data=value?.radar;
 if(packet.radarPack!==3||!Array.isArray(data)||data.length>30||data.length%3!==0)throw Error('invalid radar packet');
 const radar=[];for(let i=0;i<data.length;i+=3){const x=data[i],y=data[i+1],lead=data[i+2];if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||(lead!==0&&lead!==1))throw Error('invalid radar point');radar.push({x:x/RADAR_Q,y:y/RADAR_Q,lead:lead===1})}
 return {...packet,[field]:{...value,radar}};
}
export function applyDelta(previous,packet){
 packet=unpackRadarPacket(packet);
 if(packet.kind==='keyframe')return {seq:packet.seq,state:structuredClone(packet.state)};
 if(packet.kind!=='delta'||!previous||previous.seq!==packet.base||packet.seq!==previous.seq+1)throw Error('resync required');
 const v={...previous.state,...(packet.set||{})};
 for(const k of packet.remove||[])delete v[k];
 if(packet.events){const e=packet.events;v.events=e.replace??[...v.events.slice(e.drop),...e.append]}
 for(const [k,d] of Object.entries(packet.patch||{}))v[k]=propApply(v[k],d);
 for(const [k,d] of Object.entries(packet.entities||{})){
  const by=new Map(v[k].map(x=>[x.id,x]));for(const id of d.remove||[])by.delete(id);
  for(const u of d.up||[]){if(u.add)by.set(u.id,u.add);else{if(!by.has(u.id))throw Error('resync required');by.set(u.id,propApply(by.get(u.id),u))}}
  v[k]=d.order?d.order.map(id=>{if(!by.has(id))throw Error('resync required');return by.get(id)}):[...by.values()]
 }
 return {seq:packet.seq,state:v}
}
