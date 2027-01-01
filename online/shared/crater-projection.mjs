import {readMapIdentity} from './map-contract.mjs';

// Only the received, recipient-filtered snapshot crosses this boundary.
// Keep authoritative snapshot time separate from display interpolation.
function renderFrame(view,identity,camera){
 if(!identity||identity.legacy||identity.mapId!=='crater'||view?.mapEpoch!==identity.mapEpoch||
    !Number.isFinite(view.time)||view.time<0||view.time>360||!Array.isArray(view.craterActors)||
    !Array.isArray(view.craterMeteors)||!Number.isFinite(camera?.x)||!Number.isFinite(camera?.y)||
    !Number.isInteger(view.zone?.left)||view.zone.left<0||view.zone.left>42||
    !Number.isInteger(view.zone?.topRow)||view.zone.topRow<0||view.zone.topRow>28)return null;
 return {mapEpoch:identity.mapEpoch,time:view.time,camX:camera.x,camY:camera.y,
   left:view.zone.left,topRow:view.zone.topRow,projection:{actors:view.craterActors,meteors:view.craterMeteors}};
}

export function craterRenderFrame(view,map,camera){return renderFrame(view,readMapIdentity(map,{supportsCrater:true}),camera)}
export function createCraterFrameAdapter(map){const identity=readMapIdentity(map,{supportsCrater:true});if(!identity||identity.legacy||identity.mapId!=='crater')throw Error('invalid Crater identity');return (view,camera)=>renderFrame(view,identity,camera)}
