// GENERATED render-only adaptation from pinned Balance V2 + IQ bot 4b408fb-0cc826e; do not edit.
const moves = {
  swing: {
    duration: 0.52,
    impact: 0.22,
    damage: 16,
    range: 48,
    arc: 1.2,
    kick: 100,
  },
  backhand: {
    duration: 0.58,
    impact: 0.26,
    damage: 20,
    range: 50,
    arc: 1.4,
    kick: 125,
  },
  upper: {
    duration: 0.72,
    impact: 0.34,
    damage: 26,
    range: 46,
    arc: 0.9,
    kick: 210,
  },
  heavy: {
    duration: 0.65,
    impact: 0.34,
    damage: 42,
    range: 57,
    arc: 0.8,
    kick: 200,
  },
  spin: {
    duration: 0.65,
    impact: 0.3,
    damage: 27,
    range: 57,
    arc: Math.PI,
    kick: 155,
    cd: 2.5,
  },
  dash: {
    duration: 0.48,
    impact: 0.25,
    damage: 30,
    range: 46,
    arc: 1,
    kick: 180,
    cd: 2,
  },
  jump: {
    duration: 0.72,
    impact: 0.52,
    damage: 35,
    range: 62,
    arc: Math.PI,
    kick: 180,
    cd: 3,
  },
};
const c=document.querySelector('.arena canvas'),g=c.getContext('2d'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),att=[moves.swing,moves.backhand,moves.upper];

const skillList=passiveSkills;
const spinMove={duration:1.50,windup:0,sweep:1.5,damage:36,range:63.375,kick:105}
const dirRow=[6,7,0,1,2,3,4,5]
const ui={level:document.querySelector('#level'),vitals:document.querySelector('#vitals'),hpFill:document.querySelector('#hpFill'),hpText:document.querySelector('#hpText'),staminaPips:document.querySelector('#staminaPips'),xp:document.querySelector('#xpText'),fill:document.querySelector('#xpFill'),slots:document.querySelector('#slots'),active:document.querySelector('#activeSkills'),choose:document.querySelector('#choose'),choices:document.querySelector('#choices'),hint:document.querySelector('#pickHint'),notice:document.querySelector('#notice'),pauseOverlay:document.querySelector('#pauseOverlay'),endActions:document.querySelector('#endActions')}
const makeProfile=(heroClass=heroClasses.frontliner)=>({level:1,xp:0,reserveXp:0,skills:[],heroClass,skillReady:heroClass.skills.map(()=>0),kills:0,deaths:0,assists:0})
let profiles=[makeProfile(),makeProfile()],choosing=false,noticeUntil=0,ready=false
const skillCount=pf=>Math.min(5,Math.floor(pf.level/3))
const has=(q,id)=>q.profile.skills.includes(id)
const bodyScale=q=>q.netScale??(q.large>time?1.6:1)*(1+Math.min(.60,.05*Math.max(0,q.profile.kills/Math.max(1,q.profile.deaths)-1)))
const kda=()=>{const el=document.getElementById('kda'),label='K/D/A '+p.profile.kills+'/'+p.profile.deaths+'/'+p.profile.assists+' · Size '+Math.round(bodyScale(p)*100)+'%';if(el.textContent!==label)el.textContent=label}
const needed=pf=>45+15*(pf.level-1)
function totalXp(pf){let sum=pf.xp;for(let lv=1;lv<pf.level;lv++)sum+=needed({level:lv});return sum}
const reserveCap=150
const canCollectMushroom=(pf,m)=>pf.level<15||(pf.reserveXp<reserveCap&&(m.v===10||m.v===20))
function deathXpLoss(pf){
 const total=totalXp(pf)
 if(matchMode!=='ffa')return Math.max(0,Math.round(total*.2)-pf.reserveXp)
 const floor=totalXp({level:Math.max(1,pf.level-1),xp:0})
 return Math.max(0,Math.min(Math.round(total*.15),total-floor)-pf.reserveXp)
}
const baseLevelHp=pf=>Math.round(pf.heroClass.hp*(1+(pf.heroClass.hpPerLevel||0)*(pf.level-1)))
const maxHp=q=>q.netMaxHp??(baseLevelHp(q.profile)+(has(q,'vigor')?vigorBonus(q.profile.heroClass):0))
const armorSpecializationMult=(q,projectile)=>has(q,'ranged_mail')?(projectile?.72:1):has(q,'duel_mail')?(projectile?1:.72):1
const maxStamina=q=>q.netStamina??(q.profile.heroClass===pokerManHero?(pokerIsRanged(q)?3:4):q.profile.heroClass.stamina)
const dotHpColors={venom:'#2b8b23',bleed:'#a8183e'}
function dotInstances(q){
 const out=[]
 if(q.venom)for(const v of q.venom)if(v.left>0)out.push({key:'venom',v})
 if(q.bleed)for(const v of q.bleed)if(v.left>0)out.push({key:'bleed',v})
 return out
}
function pendingDotHealth(q){
 if(q.netStatus)return {bleed:q.netStatus.bleedHp||0,venom:q.netStatus.venomHp||0};
 const out={venom:0,bleed:0};
 if(!q.hp||(!q.venom&&!q.bleed)||(matchMode==='ffa'&&time>=360))return out;
 const fullHp=maxHp(q),end=matchMode==='ffa'?360:Infinity;
 const active=v=>{
  if(!v||!(v.left>0)||!Number.isFinite(v.left)||!Number.isFinite(v.next)||!v.status||!units.some(u=>u.profile===v.profile))return null;
  const damage=Math.max(0,Math.round(v.status.flatPerSec+fullHp*(v.status.maxHpPctPerSec||0)));
  return damage>0?{next:v.next,left:Math.ceil(v.left),damage}:null;
 };
 let hp=clamp(q.hp,0,fullHp);
 const pending=dotInstances(q).flatMap(({key,v})=>{const tick=active(v);return tick?[{key,...tick}]:[]});
 while(hp>0&&pending.length){
  let index=0;
  for(let i=1;i<pending.length;i++)if(pending[i].next<pending[index].next)index=i;
  const tick=pending[index];
  if(tick.next>end)break;
  const n=Math.min(hp,tick.damage);
  out[tick.key]+=n;hp-=n;
  tick.next++;
  if(--tick.left<=0)pending.splice(index,1);
 }
 return out;
}
const levelDmgMult=q=>1+(q.profile.heroClass.dmgPerLevel||0)*(q.profile.level-1)
function wolfScent(q,heading){
 if(q.profile.activeForm!=='wolf'||!has(q,'druid_wolf_scent')||!Number.isFinite(heading)||!q.hp)return false
 const dx=Math.cos(heading),dy=Math.sin(heading)
 return units.some(o=>{
  if(o===q||!o.hp||!o.bleed?.some(v=>v.profile===q.profile&&v.left>0))return false
  const x=o.x-q.x,y=o.y-q.y,d=Math.hypot(x,y)
  return d>0&&d<=360&&(x*dx+y*dy)>=d*Math.SQRT1_2-1e-9&&visible(o,q)&&clearPath(q,o)
 })
}
const moveSpeed=(q,base,heading,dt)=>base*(time<q.tailwindUntil?1.25:1)*(time<q.windSlowUntil?(jackpot.active(q)?.9:.8):1)*(time<q.ninjaSlowUntil?.8:1)*quakeWalkFactor(q,heading,dt)*(wolfScent(q,heading)?1.15:1)*(q.large>time?.85:1)*(has(q,'swift')?1.1:1)*(time<(q.speedUntil||0)?1.25:1)*(time<(q.rushUntil||0)?(q.rushMult||1):1)*(time<(q.frenzyUntil||0)?1.2:1)*(time<(q.pokerQSpeedUntil||0)?1.25:1)*(time<(q.pokerHeartSpeedUntil||0)?1.2:1)*(time<(q.pokerSpadeUntil||0)?2:1)*(time<(q.pokerClubUntil||0)?1.3:1)
function notify(s){ui.notice.textContent=s;noticeUntil=time+2.5}
let units=[],p,b,keys={},mouse={x:800,y:400},pause=false,bot=true,time=0,last=0,wins=[0,0],fx=[],queue=0,lastAttackClick=-1;
let matchFrame, selectedHeroClass=heroClasses.frontliner, previewRank=0;
let matchWall=0,wallStamp=null,catchupJob=null,timedInputs=[],delivering=false
let practiceLog=[],confirmResetUntil=0,confirmMenuUntil=0,confirmHeroUntil=0,matchEndSfxPlayed=false
const WALL_EPS=1e-9, NORMAL_DT=.033, STEP_DT=1/60
function unit(x,profile){return {duelAt:-Infinity,swordMark:null,swordFlash:null,lastAim:0,aimUntil:0,pendingSkill:null,rootUntil:0,venom:null,bleed:null,wallPull:null,comboPull:null,wolfHuntUntil:0,wolfRushExtra:false,stunUntil:0,morphUntil:0,frenzyUntil:0,surgeAuraUntil:0,dashDistance:0,profile,held:null,heldNext:null,assistHits:new Map(),contacts:new Set(),stride:0,moving:false,walkBlend:0,inBush:false,ambushUntil:0,ambushCd:0,ambushArmed:false,tripleShots:0,tripleShotsUntil:0,tripleShotSkillIndex:-1,tripleShotParallel:0,tripleShotSpeedMult:1,x,y:400,hp:maxHp({profile}),a:x<600?0:Math.PI,lastMoveHeading:x<600?0:Math.PI,act:1,t:0,dur:0,cd:0,stamina:profile.heroClass===pokerManHero?3:profile.heroClass.stamina,regen:0,combo:0,until:0,next:1,v:0,inv:0,dead:Infinity,hitFlash:0,rushUntil:0,rushMult:1,stepDust:0,animSeed:visualRandom()*Math.PI*2,landedFx:false,spinSparkAt:0,dashAttack:false,dashCarry:0,dashHeading:0,activeMove:null,basicMove:null,basicWalkReadyAt:0,stompDashT:0,stompDashDur:0,stompDashA:0,paralyzeUntil:0,pokerSuit:'heart',pokerPick:null,pokerQSpeedUntil:0,pokerSpadeUntil:0,pokerSpadeAttackUntil:0,pokerClubUntil:0,pokerClubTick:0,pokerClubTicksLeft:0,pokerHeartVolley:null,pokerBlinkFrom:null,pokerLeap:null,pokerSpadeCdPending:-1,pokerSpadeCdAt:0,pokerStealthUntil:0,pokerDiamondBuffShots:0,pokerHeartSpeedUntil:0}}
const comboKitCache=new WeakMap()
const baseBasicKit=q=>q.profile.heroClass===pokerManHero?pokerBasicKit(q):(q.profile.branchBasic??q.profile.heroClass.basic??att);
const basicKit=q=>{
 const kit=baseBasicKit(q)
 if(!has(q,'combo'))return kit
 if(!comboKitCache.has(kit))comboKitCache.set(kit,kit.map((m,i)=>({...m,duration:m.duration/1.12,impact:m.impact/1.12,...(i===2?{comboPull:true}:{})})))
 return comboKitCache.get(kit)
};
const currentStrike=q=>q.activeMove??q.basicMove??basicKit(q)[q.act-2];
const T=80,W=86,H=58,tiles=new Uint8Array(W*H),loot=[],values=[1,5,10,20]
let left=0,topRow=0,camX=0,camY=0,refill=0,route=[],target=-1,atlas
const rnd=n=>Math.floor(simulationRandom()*n)
let items=[],bursts=[],itemRefill=0;
const radar=document.createElement('canvas')
radar.width=W;radar.height=H
let foliage
const kdaPoints=q=>(q.profile.kills+(q.profile.assists||0))/Math.max(1,q.profile.deaths);
const compareFighters=(a,b)=>b.profile.kills-a.profile.kills||kdaPoints(b)-kdaPoints(a);
const rankPlace=q=>1+units.filter(v=>compareFighters(v,q)<0).length;
const fighterName=q=>q.netName??(q===p?'Bạn':'Bot '+units.indexOf(q));
const leads=q=>q.netLead??(q.profile.kills>0&&units.every(v=>v===q||compareFighters(q,v)<0))
const ASSIST_WINDOW=10;
const spinRank=q=>q===p?previewRank:0;
const spinScale=q=>[1,1,1.10,1.25][spinRank(q)];
const spinTouches=(q,o)=>dist(q,o)<=spinMove.range*spinScale(q)*bodyScale(q)+29*bodyScale(o);
function spinAngle(q,t){return q.a+Math.PI*6*clamp((t-spinMove.windup)/spinMove.sweep,0,1)}
function spinContactMove(q,first,lap){
 return {...spinMove,spinLap:lap,spinToken:q.contacts,spinPull:first&&lap===0&&q.profile.heroClass.id==='frontliner'&&q.activeMove?.act===8&&has(q,'jungle_spin_pull'),basicDamageMult:1.05,damage:[12,12,14,18][spinRank(q)],kick:first?spinMove.kick:0}
}
let clashRedirectedLaps=null
const gameScreen=document.getElementById('matchScreen');
const score=document.getElementById('score'),ai=document.getElementById('ai'),reset=document.getElementById('reset');
function runHeroHooks(eventName, unitObj, payload) {
  if (!unitObj || !unitObj.profile) return;
  const hc = unitObj.profile.heroClass;
  if (hc && hc.hooks && typeof hc.hooks[eventName] === 'function') {
    hc.hooks[eventName](unitObj, payload);
  }
  const move = (payload && (payload.skill || payload.move)) || unitObj.activeMove;
  if (move && move.hooks && typeof move.hooks[eventName] === 'function') {
    move.hooks[eventName](unitObj, payload);
  }
  for (const pid of unitObj.profile.skills || []) {
    const ps = passiveMap[pid];
    if (ps && ps.hooks && typeof ps.hooks[eventName] === 'function') {
      ps.hooks[eventName](unitObj, payload);
    }
  }
}
