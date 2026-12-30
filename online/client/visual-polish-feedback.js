(()=>{
 const prefKey='bonkland.online.cameraShake',media=matchMedia('(prefers-reduced-motion: reduce)');
 let allowShake=true,lastHit=0,lastDamage=0;
 try{allowShake=localStorage.getItem(prefKey)!=='off'}catch{}
 const graphics=document.getElementById('graphics'),parent=graphics?.closest('label');
 if(parent){
  const label=document.createElement('label'),toggle=document.createElement('input');
  toggle.type='checkbox';toggle.id='olCameraShake';toggle.checked=allowShake;
  label.append(document.createTextNode('Rung màn hình (tôn trọng giảm chuyển động)'),toggle);parent.after(label);
  toggle.addEventListener('change',()=>{
   allowShake=toggle.checked;
   if(!allowShake){shakeMag=shakeX=shakeY=0;bladeKick=null}
   try{localStorage.setItem(prefKey,allowShake?'on':'off')}catch{}
  });
 }
 const originalShake=addShake;
 addShake=function(amount){if(allowShake&&!media.matches)originalShake(amount)};
 const originalUpdate=updateVfx;
 updateVfx=function(dt){
  originalUpdate(dt);
  if(!allowShake||media.matches){shakeMag=shakeX=shakeY=0;bladeKick=null}
 };
 const originalEvent=onlineDispatchEvent;
 function pulse(element,color){
  if(!element||media.matches||typeof element.animate!=='function')return;
  element.animate([{outlineStyle:'solid',outlineColor:'transparent',outlineWidth:'0px'},{outlineStyle:'solid',outlineColor:color,outlineWidth:'2px',offset:.25},{outlineStyle:'solid',outlineColor:'transparent',outlineWidth:'0px'}],{duration:180,easing:'ease-out'})
 }
 onlineDispatchEvent=function(e,q){
  const result=originalEvent(e,q);
  const now=performance.now();
  if(e.kind==='hitConfirm'&&!e.actor&&Number.isFinite(e.amount)&&e.amount>0&&now-lastHit>120){
   lastHit=now;pulse(document.querySelector('#matchScreen .action-hud'),'#f3ce75')
  }else if(e.kind==='hit'&&q&&q===p&&Number.isFinite(e.amount)&&e.amount>0&&now-lastDamage>120){
   lastDamage=now;pulse(document.querySelector('#matchScreen .hp-track'),'#f19274')
  }
  return result;
 };
})();
