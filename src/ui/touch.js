const touchControls=document.getElementById('touchControls'),touchStick=document.getElementById('touchStick'),touchGuide=document.getElementById('touchGuide'),touchPause=document.getElementById('touchPause');
const touchFullscreen=document.getElementById('touchFullscreen'),touchRanks=document.getElementById('touchRanks'),touchHelp=document.getElementById('touchHelp');
const touchButtons=[...touchControls.querySelectorAll('[data-touch]')];
const coarseTouch=matchMedia('(pointer: coarse)');
let touchActive=coarseTouch.matches,touchMoveVector=[0,0],touchAimAngle=null,touchEpoch=0,touchDrag=null,touchRanksHeld=false;
const touchHeld=new Map();
function touchMode(value){
 if(touchActive!==value)clearTouch();
 touchActive=value;
 document.documentElement.classList.toggle('touch-mode',value);
 touchControls.hidden=!value;touchRanks.hidden=!value||!ready||matchMode!=='ffa';touchFullscreen.hidden=!value||!document.fullscreenEnabled;touchHelp.hidden=!value;
 if(value)mouse={x:-100,y:-100};
}
function canTouchPlay(){
 return ready&&p?.hp>0&&!crater.held(p)&&!pause&&!document.hidden&&!document.getElementById('settings').open&&(matchMode==='practice'||time<360);
}
function touchCommand(fn){
 const epoch=touchEpoch;
 timedInput(()=>{if(epoch===touchEpoch&&canTouchPlay())fn()});
}
function clearTouch(){
 touchEpoch++;
 for(const [el,id] of touchHeld){
  touchHeld.delete(el);
  el.classList.remove('held');
  if(el.hasPointerCapture(id))el.releasePointerCapture(id);
 }
 touchDrag=null;touchRanksHeld=false;touchMoveVector=[0,0];touchAimAngle=null;
 touchStick.firstElementChild.style.transform='';
 touchGuide.hidden=true;
}
function touchWalk(e){
 const rect=touchStick.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2,d=Math.hypot(dx,dy),r=rect.width*.31;
 const scale=Math.min(1,r/(d||1));
 touchStick.firstElementChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
 const direction=d<rect.width*.10?[0,0]:[dx/d,dy/d];
 touchCommand(()=>{if(direction[0]!==touchMoveVector[0]||direction[1]!==touchMoveVector[1])queue=0;touchMoveVector=direction;});
}
function touchSteer(e){
 if(!touchDrag)return;
 const dx=e.clientX-touchDrag.x,dy=e.clientY-touchDrag.y;
 touchDrag.angle=Math.hypot(dx,dy)>=9?Math.atan2(dy,dx):null;
 refreshTouchGuide();
}
function refreshTouchGuide(){
 if(!touchDrag||touchDrag.angle===null||!canTouchPlay()){touchGuide.hidden=true;return}
 const rect=c.getBoundingClientRect(),main=gameScreen.getBoundingClientRect();
 touchGuide.style.left=(rect.left-main.left+(p.x-camX)*rect.width/1200)+'px';
 touchGuide.style.top=(rect.top-main.top+(p.y-camY)*rect.height/800)+'px';
 touchGuide.style.transform='rotate('+touchDrag.angle+'rad)';
 touchGuide.hidden=false;
}
function submitTouch(kind,angle){
 touchCommand(()=>{
  const [mx,my]=vector(),direction=angle??(mx||my?Math.atan2(my,mx):p.act===1?p.a:touchAimAngle)??p.a;
  touchAimAngle=direction;
  if(kind==='attack')basicInput();
  else if(kind==='dash')requestPlayerDash();
  else if(kind==='item')wild.use(p,direction);
  else requestSkill(p,kind==='skill1'?0:1,direction,true);
 });
}
function touchRelease(e){
 const el=e.currentTarget;
 if(touchHeld.get(el)!==e.pointerId)return;
 touchHeld.delete(el);el.classList.remove('held');
 if(el===touchStick){
  touchStick.firstElementChild.style.transform='';
  const stop=()=>{touchMoveVector=[0,0]};
  if(canTouchPlay())touchCommand(stop);else stop();
 }else if(touchDrag?.id===e.pointerId){
  if(e.type==='pointerup'&&canTouchPlay()){
   touchSteer(e);submitTouch(el.dataset.touch,touchDrag.angle)
  }
  touchDrag=null;touchGuide.hidden=true;
 }
}
for(const el of [touchStick,...touchButtons]){
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  e.preventDefault();
  if(!canTouchPlay()||touchHeld.has(el)||el!==touchStick&&el.dataset.touch!=='dash'&&touchDrag)return;
  touchMode(true);
  touchHeld.set(el,e.pointerId);el.setPointerCapture(e.pointerId);el.classList.add('held');
  if(el===touchStick)touchWalk(e);
  else if(el.dataset.touch==='dash')submitTouch('dash',null);
  else touchDrag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:null};
 });
 el.addEventListener('pointermove',e=>{
  if(touchHeld.get(el)!==e.pointerId)return;
  e.preventDefault();
  if(el===touchStick)touchWalk(e);
  else if(touchDrag?.id===e.pointerId)touchSteer(e);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,touchRelease);
}
touchRanks.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 e.preventDefault();
 if(!canTouchPlay()||matchMode!=='ffa'||touchHeld.has(touchRanks))return;
 touchHeld.set(touchRanks,e.pointerId);touchRanks.setPointerCapture(e.pointerId);touchRanksHeld=true;
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])touchRanks.addEventListener(type,e=>{
 if(touchHeld.get(touchRanks)===e.pointerId){touchHeld.delete(touchRanks);touchRanksHeld=false}
});
touchPause.addEventListener('click',()=>{if(ready&&(matchMode==='practice'||time<360))setPaused(!pause)});
touchFullscreen.addEventListener('click',async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();await screen.orientation?.lock?.('landscape')}}catch{}
});
document.addEventListener('fullscreenchange',()=>{touchFullscreen.textContent=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';clearTouch()});
function refreshTouch(){
 if(!touchActive)return;
 touchRanks.hidden=matchMode!=='ffa';
 if(!canTouchPlay())clearTouch();
 touchControls.classList.toggle('locked',!canTouchPlay());
 refreshTouchGuide();
 for(const el of touchButtons){
  const kind=el.dataset.touch;
  const waiting=!canTouchPlay()||(kind==='dash'&&p.stamina<1)||(kind==='item'&&(!p.held||p.held==='bomb')&&!(p.shield>time))||(kind.startsWith('skill')&&!skillAvailable(p,kind==='skill1'?0:1));
  el.classList.toggle('waiting',waiting);
 }
}
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touchActive)touchMode(true);
 else if(e.pointerType==='mouse'&&touchActive&&!touchHeld.size)touchMode(false);
},true);
c.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')e.preventDefault()});
window.addEventListener('blur',clearTouch);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouch()});
matchMedia('(orientation: portrait)').addEventListener('change',clearTouch);
touchMode(touchActive);
