const BUILD='4b408fb-0cc826e-online-v2';
const EPOCH=/^[a-f0-9]{32}$/;
const MAP_IDS=new Set(['classic','crater']);
const own=(o,k)=>Object.hasOwn(o,k);
const plain=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
export function chooseQaMap({qaOnly,allowCrater,seed,allMapCapable}){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('invalid map seed');
 return qaOnly===true&&allowCrater===true&&allMapCapable===true&&seed%2===1?'crater':'classic';
}
export function readMapIdentity(map,{supportsCrater=false,build=BUILD}={}){
 if(!plain(map)||map.build!==build)return null;
 if(!own(map,'mapContract')&&!own(map,'mapId')&&!own(map,'mapEpoch'))return {legacy:true,build,mapId:'classic',key:'legacy:'+build};
 if(map.mapContract!==1||!MAP_IDS.has(map.mapId)||!EPOCH.test(map.mapEpoch)||map.mode!=='ffa'||map.version!==2||map.duration!==360||map.w!==86||map.h!==58||map.tile!==80||!Array.isArray(map.terrain)||map.terrain.length!==86*58||map.terrain.some(x=>!Number.isInteger(x)||x<0||x>6))return null;
 if(map.mapId==='crater'&&!supportsCrater)return null;
 return {legacy:false,build,mapId:map.mapId,mapEpoch:map.mapEpoch,key:`1:${build}:${map.mapId}:${map.mapEpoch}`};
}
export function readyPacket(identity){
 if(!identity)return null;
 return identity.legacy?{kind:'ready',build:identity.build}:{kind:'ready',build:identity.build,mapContract:1,mapId:identity.mapId,mapEpoch:identity.mapEpoch};
}
export function acceptsReady(mapIdentity,msg){
 if(!mapIdentity||!plain(msg))return false;
 const expect=readyPacket(mapIdentity),keys=Object.keys(expect);
 return Object.keys(msg).length===keys.length&&keys.every(k=>own(msg,k)&&msg[k]===expect[k]);
}
export function sameMapIdentity(a,b){return !!a&&!!b&&a.key===b.key;}
export function authorizeEscape({controller,actor,message,time,isHeld,press}){
 if(!controller||controller.connected!==true||!actor||!plain(message)||Object.keys(message).length!==2||message.kind!=='escape'||!own(message,'seq')||!Number.isSafeInteger(controller.seq)||!Number.isSafeInteger(message.seq)||message.seq<=controller.seq||message.seq>controller.seq+1000)return false;
 controller.seq=message.seq;
 if(!Number.isFinite(actor.hp)||actor.hp<=0||!Number.isFinite(time)||time<0||time>=360||!isHeld(actor))return false;
 return press(actor)===true;
}
