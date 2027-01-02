export function makeMatch(seed,options={}){
const serverMode=Array.isArray(options.humans),controllers=new Map();if(!serverMode)throw Error("human roster required");
const isServerHuman=q=>serverMode&&controllers.has(q);
const controlled=q=>isServerHuman(q)&&ctrl(q).connected!==false||(!serverMode&&q===p);
const serverVector=q=>{const c=controllers.get(q);return c?[c.x,c.y]:[0,0]};
const serverAim=q=>controllers.get(q)?.aim??q.a;

// Per-human intent, never a shared global p/queue. For PvE paths keep original variables.
const ctrl=q=>controllers.get(q);
const moveInput=q=>isServerHuman(q)?serverVector(q):vector();
const pendingCount=q=>isServerHuman(q)?ctrl(q).queue:queue;
const lastClick=q=>isServerHuman(q)?ctrl(q).lastClick:lastAttackClick;
function clearQueue(q){if(isServerHuman(q)){ctrl(q).queue=0;q.basicAimQueue=[]}else if(q===p)queue=0}
function setTap(q,v){if(isServerHuman(q))ctrl(q).tap=v;else if(q===p)basicTapPending=v}
function captureAim(q,a){return isServerHuman(q)?{rev:ctrl(q).aimRevision,angle:a}:capturePlayerAimInput(a)}
function resolveAim(q,input){return isServerHuman(q)?input&&input.rev===ctrl(q).aimRevision?input.angle:serverAim(q):playerAimInputAngle(input)}
function dequeueAim(q){if(isServerHuman(q))ctrl(q).queue--;else queue--;return resolveAim(q,q.basicAimQueue?.shift())}
function clearDeadController(q){if(!isServerHuman(q))return;clearQueue(q);setTap(q,false);ctrl(q).held=false;q.dashAttack=false;q.basicDashPending=null}

const noop=()=>{};
const matchMode='ffa',touchActive=false,mouseAttackHeld=false;let basicTapPending=false;
const vector=()=>[0,0],playerAim=()=>0,serviceHeldAttack=noop;
const sfxMaster=null,sfxVolume=0,sfxMuted=true;
const zeroSound=()=>false;
const sfxSlash=noop,sfxElectricArrow=noop,sfxBowBasic=noop,sfxTwinBow=noop,sfxReady=zeroSound,sfxWolfTear=zeroSound,sfxPassivePick=noop,sfxMatchEnd=noop,sfxWolfRush=noop,sfxCrimsonDash=noop,sfxSpin=noop,sfxSlam=noop,sfxHeal=noop,sfxLifesteal=noop,sfxMorph=noop,sfxPoisonSplash=noop,sfxThornCast=noop,sfxPull=noop,sfxWindPush=noop,sfxArrowImpact=noop,sfxBuff=noop,sfxDash=noop,sfxHit=noop,sfxKill=noop,sfxLevelUp=noop,sfxPickup=noop,sfxExplosion=noop,sfxMuzzle=noop,sfxArrowWall=noop,sfxRespawn=noop,sfxLand=noop;
const inView=()=>false,groveBurst=noop;
const eventBook=new WeakMap();
function emitEvent(kind,point,subject=null,data={},source=null,audience=null){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
 for(const viewer of controllers.keys()){
  if(audience&&!audience.has(viewer))continue;
  if(subject&&subject!==viewer&&!visible(subject,viewer))continue;if(source&&source!==viewer&&!visible(source,viewer)&&kind!=='hit')continue;
  if(subject!==viewer&&(!insideAt(point,cameraFor(viewer),220)||!subject&&tiles[cell(point)]===5&&cell(point)!==cell(viewer)))continue;
  let rec=eventBook.get(viewer);if(!rec){rec={seq:0,events:[]};eventBook.set(viewer,rec)}
  const safeData=source&&source!==viewer&&!visible(source,viewer)?{cue:'damage',amount:data.amount}:data;
  const event={seq:++rec.seq,kind,at:time,x:point.x,y:point.y,...(subject?{actor:'f'+units.indexOf(subject)}:{}),...safeData};
  if(subject){event.actionId=actionFor(viewer,subject).actionId;event.life=wireLife(subject)}rec.events.push({event,subject,source});if(rec.events.length>160)rec.events.shift();
 }
}
function emitPrivate(viewer,kind,data={}){
 if(!controllers.has(viewer))return;
 let rec=eventBook.get(viewer);if(!rec){rec={seq:0,events:[]};eventBook.set(viewer,rec)}
 rec.events.push({event:{seq:++rec.seq,kind,at:time,...data},subject:null,source:null});if(rec.events.length>160)rec.events.shift();
}
function recentEvents(q){const rec=eventBook.get(q);return rec?rec.events.filter(({event:e,subject,source})=>time-e.at<=1.5&&(!subject||wireLife(subject)===e.life&&(subject===q||visible(subject,q)))&&(!source||e.kind==='hit'||source===q||visible(source,q))).map(({event:e,source})=>{if(source&&source!==q&&!visible(source,q)&&e.kind==='hit'){const {seq,kind,at,x,y,actor,actionId,life,amount}=e;return {seq,kind,at,x,y,actor,actionId,life,amount,cue:'damage'}}return {...e}}):[]}
let shortFlightId=0;
 function shortFlightStart(a){
  if(a.returnLife!=null||a.move.firearm||a.move.pullToDistance)return;
  const observers=new Set();
  for(const q of controllers.keys())if((q===a.owner||visible(a.owner,q))&&insideAt(a,cameraFor(q),220)&&(tiles[cell(a)]!==5||cell(a)===cell(q)))observers.add(q);
  if(observers.size)a.flightCue={at:time,x:a.x,y:a.y,remaining:a.remaining,observers};
 }
 function shortFlightEnd(a,d,at){
  const f=a.flightCue;if(!f)return;
  at=Math.max(f.at,Math.min(time,at));if(at-f.at>.16||d<0||!Number.isFinite(d))return;
  const x=a.x+a.dx*d,y=a.y+a.dy*d;
  if(Math.hypot(x-f.x,y-f.y)<.5)return;
  const style=projectFields(a,['angle','visualY','speed','comboStep','bowBasic','empowered','lateral','windStart','jadeId']);
  const move={...projectFields(a.move,[...moveFields,'projectileRange','hitboxHalfWidth','waveWidth','electricArrow','kick','pierce','pullToDistance']),...(a.move.status?.type?{status:{type:a.move.status.type}}:{})};
  emitEvent('shortFlight',{x,y},null,{at,oid:wireIds.get(a)||"sf"+ ++shortFlightId,start:f.at,sx:f.x,sy:f.y,initial:f.remaining,remaining:Math.max(0,f.remaining-Math.hypot(x-f.x,y-f.y)),...style,move},a.owner,f.observers);
 }
 const pirateArt={active:q=>q?.profile?.heroClass===pirateHero,fire:a=>emitEvent('firearm',a,null,{type:a.move.firearm,angle:a.angle,oid:entityId(a),scale:bodyScale(a.owner),range:a.move.projectileRange,speed:a.speed},a.owner),stop:(a,d,hit)=>emitEvent('firearmStop',{x:a.x+a.dx*d,y:a.y+a.dy*d},null,{hit:!!hit,oid:entityId(a)}),tick:noop,swing:(q,i)=>emitEvent('heroSound',q,q,{key:'hook'+(i+1)})};
const swordArt={sound:(q,key)=>emitEvent('heroSound',q,q,{key})};
const lancerArt=swordArt,ninjaArt=swordArt;
const nearPlayer=()=>false;
const jadeArt={origin:(q,m)=>({id:m.projectileKind==='leaf'?(q.act===3?1:0):m.projectileKind==='poison_flask'?2:m.status?.type==='root'?3:4}),impact:(id,x,y,angle,source)=>emitEvent('jadeImpact',{x,y},null,{jadeId:id,angle},source)};
const pokerManArt={cardImpact:(x,y,angle,m,owner)=>emitEvent('cardImpact',{x,y},null,{angle,card:m.pokerCard||''},owner),cardCast:(q)=>emitEvent('cardCast',q,q)};
let windArt;
const refreshHud=noop,showChoices=noop,refreshActiveHud=noop,refreshXpBar=noop,initActiveHud=noop,kda=noop,syncFfaHeader=noop,mapTerrain=noop;
function randomStream(seed){
 let state=seed>>>0
 return ()=>{
  state=(state+0x6D2B79F5)>>>0
  let t=Math.imul(state^(state>>>15),state|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
const visualRandom=randomStream(Math.random()*4294967296)
const audioRandom=randomStream(Math.random()*4294967296)
const defaultRandom=()=>Math.random()
let simulationRandom=defaultRandom

const HERO_LIST = [];
const heroClasses = {};
const heroSkills = {};
const HERO_ORDER = ['frontliner', 'assassin', 'marksman'];

const CLASS_MELEE_RANGE = Object.freeze([48, 50, 46]);
const CLASS_BASE_STATS = Object.freeze({
  frontliner: Object.freeze({ hp: 130, hpPerLevel: .085, dmgPerLevel: .045, stamina: 3, speed: 140, combo: Object.freeze([16, 20, 26]), meleeRange: CLASS_MELEE_RANGE }),
  assassin: Object.freeze({ hp: 95, hpPerLevel: .07, dmgPerLevel: .055, stamina: 4, speed: 165, combo: Object.freeze([19, 24, 32]), meleeRange: CLASS_MELEE_RANGE }),
  marksman: Object.freeze({ hp: 80, hpPerLevel: .065, dmgPerLevel: .06, stamina: 2, speed: 150, combo: Object.freeze([13, 15, 20]), projectileRange: 260 }),
});

function classStats(id, moves, overrides = {}) {
  const { combo, meleeRange, projectileRange, ...stats } = { ...CLASS_BASE_STATS[id], ...overrides };
  return {
    ...stats,
    basic: moves.map((move, i) => ({
      ...move,
      damage: combo[i],
      ...(meleeRange == null ? {} : { range: move.range ?? meleeRange[i] }),
      ...(projectileRange == null ? {} : { projectileRange: move.projectileRange ?? projectileRange }),
    })),
  };
}


function registerHero(hero) {
  if (!hero || !hero.id || heroClasses[hero.id]) return hero;
  HERO_LIST.push(hero);
  heroClasses[hero.id] = hero;
  heroSkills[hero.id] = hero.skills;
  if (hero.legacySkillKey) heroSkills[hero.legacySkillKey] = hero.skills;
  HERO_LIST.sort((a, b) => {
    const ia = HERO_ORDER.indexOf(a.id);
    const ib = HERO_ORDER.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return (a.order ?? 999) - (b.order ?? 999);
  });
  return hero;
}

const skillHotkeys = ['Q', 'E'];

const jungleFrontHero = registerHero({
  id: 'frontliner',
  legacySkillKey: 'jungle',
  name: 'Jungle Front',
  label: 'Frontliner',
  tone: '#edb65e',
  color: '#ffd685',
  ...classStats('frontliner', [
    { duration: .52, impact: .22, arc: 1.2, kick: 100 },
    { duration: .58, impact: .26, arc: 1.4, kick: 125 },
    { duration: .72, impact: .34, arc: .9, kick: 210 },
  ], { speed: 145 }),
  skills: [
    {
      name: 'Địa chấn',
      hint: 'Đập chùy tầm xa gây 150% sát thương đòn thường và gây choáng tại chỗ 0,5 giây.',
      icon: 'heroes/jungle-front/icon-skill1.png',
      quakeSkill: true,
      act: 4, duration: .76, impact: .36, damage: 24, basicDamageMult: 1.5, range: 108, arc: 1.15, kick: 0, cooldown: 8.5,
      status: { type: 'stun', duration: .5 },
    },
    {
      name: 'Công lý rừng xanh',
      hint: 'Tăng 20% tốc độ chạy và xoay 3 vòng tầm rộng, mỗi vòng gây 105% sát thương đòn thường. Di chuyển theo WASD, thả phím đứng yên.',
      icon: 'heroes/jungle-front/icon-skill2.png',
      act: 8, duration: 1.5, cooldown: 13,
    },
  ],
  passives: [
    {
      id: 'jungle_quake_wide',
      name: 'Rung Chuyển',
      tag: 'Độc quyền · Frontliner',
      minLevel: 6,
      accent: '#ffb84d',
      bg: ['#4d2c10', '#1f1207'],
      desc: 'Tăng 25% tầm đánh và 25% sát thương cho chiêu Địa chấn.',
      icon: 'heroes/jungle-front/icon-quake-wide.png',
    },
    {
      id: 'jungle_spin_pull',
      name: 'Lốc Xoáy',
      tag: 'Độc quyền · Frontliner',
      minLevel: 9,
      accent: '#d0b6ff',
      bg: ['#4b285c', '#1e1029'],
      desc: 'Trong vòng xoay đầu tiên của Công lý rừng xanh, lần chạm đầu kéo địch về phía Jungle thay vì đẩy lùi. Giữ nguyên lực và sát thương.',
      icon: 'assets/passives/spin-pull.png',
    },
    {
      id: 'jungle_quake_zone',
      name: 'Chấn Động',
      tag: 'Độc quyền · Frontliner',
      minLevel: 9,
      accent: '#e9a765',
      bg: ['#532a13', '#281308'],
      desc: 'Địa chấn để lại vùng đất nứt theo phạm vi thực trong 2 giây; địch chạy qua chậm 30%. Không gây thêm sát thương, không cộng dồn.',
      icon: 'assets/passives/quake-zone.png',
    },
    {
      id: 'jungle_titan_fury',
      name: 'Thịnh Nộ Rừng Xanh',
      tag: 'Độc quyền · Frontliner',
      minLevel: 12,
      accent: '#9cf26b',
      bg: ['#1d471c', '#0d210d'],
      desc: 'Giảm 3 giây hồi chiêu Công lý rừng xanh và mỗi vòng xoay trúng địch hồi 4% máu tối đa.',
      icon: 'heroes/jungle-front/icon-titan-fury.png',
    },
  ],
});

const darkSlasherHero = registerHero({
  id: 'assassin',
  legacySkillKey: 'dark',
  name: 'Dark Slasher',
  label: 'Assassin',
  tone: '#df8193',
  color: '#f996b2',
  ...classStats('assassin', [
    { duration: .52, impact: .22, arc: 1.2, kick: 100 },
    { duration: .58, impact: .26, arc: 1.4, kick: 125 },
    { duration: .72, impact: .34, arc: .9, kick: 210 },
  ]),
  skills: [
    {
      name: 'Cuồng sát',
      hint: 'Hồi ngay 22% máu đã mất, +1 thể lực và tăng 15% tốc chạy trong 1,5 giây.',
      icon: 'heroes/dark-slasher/icon-skill1.png',
      missingHealPct: .22, staminaGain: 1, speedBoost: 1.15, speedBoostDur: 1.5, cooldown: 9,
    },
    {
      name: 'Sát kiếm',
      hint: 'Phóng sóng trảm 246 đv và lùi 72 đv. Sóng hất tung, gây 180% sát thương đòn thường, cộng 16 nếu mục tiêu còn tối đa 35% máu.',
      icon: 'heroes/dark-slasher/icon-skill2.png',
      crimsonSlash: true,
      act: 4, duration: .78, impact: .32, damage: 34.2, basicDamageMult: 1.8, projectileRange: 246, waveWidth: 72, pierce: true, kick: 135,
      recoil: 72, recoilTime: .22, executeBonus: 16, cooldown: 11,
    },
  ],
  passives: [
    {
      id: 'slasher_blood_frenzy',
      name: 'Huyết Cuồng',
      tag: 'Độc quyền · Assassin',
      minLevel: 6,
      accent: '#ff6680',
      bg: ['#521222', '#21070f'],
      desc: 'Khi dùng Cuồng sát, tăng 20% tốc độ chạy trong 3 giây và hồi thêm 5% máu đã mất (tổng 27%).',
      icon: 'heroes/dark-slasher/icon-blood-frenzy.png',
    },
    {
      id: 'slasher_return_wave',
      name: 'Hồi Trảm',
      tag: 'Độc quyền · Assassin',
      minLevel: 9,
      accent: '#ff82a9',
      bg: ['#4b1130', '#1c0714'],
      desc: 'Sát kiếm bay hết tầm không bị chặn sẽ quay về phía Dark Slasher, tối đa thêm 246 đv. Lượt về gây 50% sát thương cơ bản của Sát kiếm, không hất tung hay cộng sát thương kết liễu.',
      icon: 'assets/passives/return-wave.png',
    },
    {
      id: 'slasher_reaper_edge',
      name: 'Lưỡi Hái Tử Thần',
      tag: 'Độc quyền · Assassin',
      minLevel: 12,
      accent: '#ff4d6d',
      bg: ['#4a0b1a', '#1c050a'],
      desc: 'Ngưỡng kết liễu của Sát kiếm tăng từ 35% lên 50% máu và sát thương cộng thêm tăng từ 16 lên 26.',
      icon: 'heroes/dark-slasher/icon-reaper-edge.png',
    },
  ],
  sprites: {
    base: 'heroes/dark-slasher/da-kiem.png',
    footOffsets: [
      [386, 394, 392],
      [371, 375, 368],
      [365, 368, 366],
    ],
    actions: {
      1: 'heroes/dark-slasher/da-kiem-walk.png',
      2: 'heroes/dark-slasher/da-kiem-atk1.png',
      3: 'heroes/dark-slasher/da-kiem-atk2.png',
      4: 'heroes/dark-slasher/da-kiem-atk3.png',
      6: 'heroes/dark-slasher/da-kiem-hit.png',
      7: 'heroes/dark-slasher/da-kiem-knockup.png',
    },
  },
});

const marksmanRange = range => range * 2 / 3;

const penetratorHero = registerHero({
  id: 'marksman',
  legacySkillKey: 'archer',
  name: 'Penetrator',
  label: 'Marksman',
  tone: '#a8cf83',
  color: '#b9dd8f',
  ...classStats('marksman', [
    { duration: .72, impact: .22, kick: 0 },
    { duration: .76, impact: .24, kick: 0 },
    { duration: .86, impact: .30, kick: 0 },
  ], { hp: 88, speed: 155 }),
  skills: [
    {
      name: 'Tên điện',
      hint: 'Bắn mũi tên điện rộng hơn 50% chiều ngang, đẩy lùi mạnh (+50% lực đẩy) và gây 125% sát thương đòn thường.',
      icon: 'heroes/penetrator/icon-skill1.png',
      electricArrow: true,
      hitboxHalfWidth: 14.5,
      act: 3, duration: .54, impact: .20, damage: 16, basicDamageMult: 1.25, projectileRange: 285, kick: 290, cooldown: 9,
    },
    {
      name: 'Song cuồng tiễn',
      hint: 'Trong 5 giây, 2 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau (+25% tốc bay); trúng cả 2 mũi lên cùng mục tiêu thì mũi thứ 2 gây 50% sát thương. Hồi chiêu đếm sau khi bắn xong hoặc hết 5 giây.',
      icon: 'heroes/penetrator/icon-skill2.png',
      buffShots: 2, buffDuration: 5, parallelOffset: 7, speedMult: 1.25, cooldown: 12,
    },
  ],
  passives: [
    {
      id: 'penetrator_shock_arrow',
      name: 'Giật Điện',
      tag: 'Độc quyền · Marksman',
      minLevel: 6,
      accent: '#78f2ff',
      bg: ['#0e3e4f', '#071b24'],
      desc: 'Tên điện bổ sung hiệu ứng choáng 0,5 giây và giảm 2 giây hồi chiêu.',
      icon: 'heroes/penetrator/icon-shock-arrow.png',
    },
    {
      id: 'penetrator_storm_volley',
      name: 'Liên Hoàn Tiễn',
      tag: 'Độc quyền · Marksman',
      minLevel: 12,
      accent: '#b8ff66',
      bg: ['#214a12', '#0d2108'],
      desc: 'Song cuồng tiễn bắn ra 3 mũi tên song song mỗi đòn và mũi tên cường hóa xuyên qua nhiều mục tiêu.',
      icon: 'heroes/penetrator/icon-storm-volley.png',
    },
  ],
  sprites: {
    base: 'heroes/penetrator/penetrator.png',
    footOffsets: [
      [391, 393, 391],
      [372, 377, 371],
      [369, 371, 370],
    ],
    actions: {
      1: 'heroes/penetrator/penetrator-walk.png',
      2: 'heroes/penetrator/penetrator-atk1.png',
      3: 'heroes/penetrator/penetrator-atk2.png',
      4: 'heroes/penetrator/penetrator-atk3.png',
    },
  },
});

const druidHero = registerHero({
  id: 'druid',
  name: 'Druid',
  label: 'Marksman',
  tone: '#5fa866',
  color: '#9be37d',
  ...classStats('marksman', [
    { duration: .52, impact: .22, kick: 0, projectileKind: 'leaf' },
    { duration: .56, impact: .24, kick: 0, projectileKind: 'leaf' },
    { duration: .68, impact: .30, kick: 0, projectileKind: 'poison_flask', splashRadius: 80, status: { type: 'poison', flatPerSec: 3, maxHpPctPerSec: .02, duration: 3 } },
  ], { hp: 85, hpPerLevel: .07, stamina: 3, combo: [13, 13, 20], projectileRange: 190 }),
  skills: [
    {
      name: 'Bụi Gai Trói',
      hint: 'Phóng làn bụi gai tầm 300 đv (3,75 ô), gây 100% sát thương đòn thường thứ 1 và trói chân 1,0 giây.',
      icon: 'heroes/druid/icon-skill1.png',
      act: 3, duration: .58, impact: .24, damage: 13, basicDamageMult: 1, projectileRange: 300, kick: 0, cooldown: 10,
      status: { type: 'root', duration: 1 },
      hooks: {
        onCast() {},
        onHit() {},
      },
    },
    {
      name: 'Bụi Gai Độc',
      hint: 'Phóng làn bụi gai độc tầm 300 đv (3,75 ô), gây 100% sát thương đòn thường thứ 3 và một lớp Độc (3 + 2% máu tối đa/giây trong 3 giây), cộng dồn độc lập.',
      icon: 'heroes/druid/icon-skill2.png',
      act: 4, duration: .62, impact: .26, damage: 20, scaleBasic: true, projectileRange: 300, kick: 0, cooldown: 9,
      status: { type: 'poison', flatPerSec: 3, maxHpPctPerSec: .02, duration: 3 },
      hooks: {
        onCast() {},
        onHit() {},
        onTick() {},
      },
    },
  ],
  forms: {
    bear: {
      label: 'Frontliner',
      ...classStats('frontliner', [
        { duration: .52, impact: .22, arc: 1.2, kick: 100 },
        { duration: .58, impact: .26, arc: 1.4, kick: 125 },
        { duration: .72, impact: .34, arc: .9, kick: 180, basicLeapRange: 80 },
      ], { hp: 120, hpPerLevel: .08, combo: [18, 21, 26] }),
      skills: [
        {
          name: 'Bụi Gai Kéo',
          hint: 'Phóng làn bụi gai rộng hơn 20% tầm 520 đv (6,5 ô, +25% tốc bay), kéo địch dọc dây gai trong 0,25 giây về cách Gấu khoảng 62 đv và gây choáng 0,5 giây.',
          icon: 'heroes/druid/icon-bear-skill1.png',
          act: 3, duration: .60, impact: .24, damage: 14, projectileRange: 520, speedMult: 1.25, hitboxHalfWidth: 5.8, kick: 0, cooldown: 10,
          pullToDistance: 62,
          status: { type: 'stun', duration: .5 },
          hooks: {
            onCast() {},
            onHit() {},
          },
        },
        {
          name: 'Dậm Chân',
          hint: 'Vòng năng lượng co theo Gấu trong 0,75 giây (không thể bị ngắt, có thể lướt khi đang vận). Khi vòng khép lại, địch trong bán kính 142,4 đv bị choáng 0,5 giây.',
          icon: 'heroes/druid/icon-bear-skill2.png',
          act: 4, duration: .89, impact: .75, mobileStomp: true, unstoppable: true, damage: 18, range: 80, arc: 3.1416, kick: 0, cooldown: 10,
          status: { type: 'stun', duration: .5 },
          hooks: {
            onCast() {},
            onHit() {},
          },
        },
      ],
      id: 'bear',
      sprites: {actions: {"0":"heroes/druid/bear-idle.png","1":"heroes/druid/bear-walk.png","2":"heroes/druid/bear-atk1.png","3":"heroes/druid/bear-atk2.png","4":"heroes/druid/bear-atk3.png","5":"heroes/druid/bear-dodge.png","6":"heroes/druid/bear-hit.png","7":"heroes/druid/bear-airbone.png","9":"heroes/druid/bear-skill1.png","10":"heroes/druid/bear-skill2.png"}},
    },
    wolf: {
      label: 'Assassin',
      ...classStats('assassin', [
        { duration: .50, impact: .21, arc: 1.2, kick: 90 },
        { duration: .56, impact: .25, arc: 1.4, kick: 110 },
        { duration: .70, impact: .32, arc: .9, kick: 160, status: { type: 'bleed', flatPerSec: 3, duration: 3 } },
      ], { hp: 100, dmgPerLevel: .055, speed: 168, combo: [19, 22, 30] }),
      skills: [
        {
          name: 'Huyết Lang',
          hint: 'Nội tại: Hồi 70% lượng máu thực trừ do Chảy Máu của Sói gây ra, 20% từ mọi nguồn sát thương khác của Sói (kể cả vật phẩm). Tăng 5% tốc chạy.',
          icon: 'heroes/druid/icon-wolf-skill1.png',
          passiveSlot: true, lifestealPct: .20, bleedLifestealPct: .70, speedBonusPct: .05, cooldown: 0,
          hooks: {
            onHit() {},
          },
        },
        {
          name: 'Vồ mồi',
          hint: 'Lao tối đa 200 đv (2,5 ô) theo hướng chuột; chạm địch tung đòn thứ 3, gây thêm một lớp Chảy Máu (cộng dồn).',
          icon: 'heroes/druid/icon-wolf-skill2.png',
          act: 4, duration: .56, impact: .22, damage: 0, dashRange: 200, dashSpeed: 720, cooldown: 13,
          rapidComboHits: [2],
          hooks: {
            onCast() {},
            onHit() {},
            onTick() {},
          },
        },
      ],
      id: 'wolf',
      sprites: {actions: {"0":"heroes/druid/wolf-idle.png","1":"heroes/druid/wolf-walk.png","2":"heroes/druid/wolf-atk1.png","3":"heroes/druid/wolf-atk2.png","4":"heroes/druid/wolf-atk3.png","5":"heroes/druid/wolf-dodge.png","6":"heroes/druid/wolf-hit.png","7":"heroes/druid/wolf-airbone.png","10":"heroes/druid/wolf-skill2.png"}},
    },
  },
  passives: [
    {
      id: 'druid_bear_form',
      name: 'Hóa Gấu',
      tag: 'Độc quyền · Druid (Cấp 3)',
      minLevel: 3,
      branch: 'bear',
      excludesBranches: ['wolf', 'poison'],
      persistOnDeath: true,
      accent: '#d99b52',
      bg: ['#4a3118', '#1c130a'],
      desc: 'Biến vĩnh viễn thành Gấu (Frontliner): 120 HP (+8%/cấp), bộ chiêu Bụi Gai Kéo & Dậm Choáng. Giữ nguyên khi chết tụt cấp.',
      icon: 'heroes/druid/icon-bear.png',
    },
    {
      id: 'druid_wolf_form',
      name: 'Hóa Sói',
      tag: 'Độc quyền · Druid (Cấp 3)',
      minLevel: 3,
      branch: 'wolf',
      excludesBranches: ['bear', 'poison'],
      persistOnDeath: true,
      accent: '#d96b7c',
      bg: ['#471925', '#1a0a10'],
      desc: 'Biến vĩnh viễn thành Sói (Assassin): 100 HP, nội tại Huyết Lang (70% hút máu từ Chảy Máu, 20% từ mọi nguồn sát thương khác, +5% tốc chạy), chiêu Vồ mồi & Chảy Máu. Giữ nguyên khi chết tụt cấp.',
      icon: 'heroes/druid/icon-wolf.png',
    },
    {
      id: 'druid_poison_1',
      name: 'Độc I',
      tag: 'Độc quyền · Druid (Cấp 3)',
      minLevel: 3,
      branch: 'poison',
      basicRange: 210,
      poisonTicksExtra: 1,
      excludesBranches: ['bear', 'wolf'],
      persistOnDeath: true,
      accent: '#82f06a',
      bg: ['#1d4718', '#0c1f0a'],
      desc: 'Tăng tầm cả 3 đòn thường từ 190 lên 210 và kéo dài Độc thêm 1 giây (tổng 4 giây). Giữ nguyên nhánh khi chết tụt cấp.',
      icon: 'heroes/druid/icon-poison.png',
    },
    {
      id: 'druid_poison_seed',
      name: 'Mầm Phục',
      tag: 'Độc quyền · Druid',
      minLevel: 6,
      requires: 'druid_poison_1',
      accent: '#b8ed72',
      bg: ['#30451a', '#142b16'],
      cardDesc: 'E trượt gieo hạt độc, tồn tại 2,5s.',
      desc: 'Bụi Gai Độc bay hết tầm mà không va chạm để lại một hạt độc thấy được trong 2,5 giây, kích hoạt sau 0,35 giây. Kẻ địch đầu tiên bước vào bán kính 32 đv nhận Độc, không nhận sát thương tức thời. Tối đa một hạt.',
      icon: 'assets/passives/poison-seed.png',
    },
    {
      id: 'druid_poison_deep',
      name: 'Độc Thâm',
      poisonTicksExtra: 2,
      tag: 'Độc quyền · Druid',
      minLevel: 9,
      requires: 'druid_poison_1',
      accent: '#82f06a',
      bg: ['#1d4718', '#0c1f0a'],
      cardDesc: 'Độc kéo dài từ 4 lên 6 giây.',
      desc: 'Mỗi lớp Độc kéo dài 6 giây thay vì 4 giây (Độc I), không tăng sát thương mỗi nhịp.',
      icon: 'assets/passives/poison-deep.png',
    },
    {
      id: 'druid_bleed_1',
      name: 'Chảy Máu',
      tag: 'Độc quyền · Sói',
      minLevel: 6,
      requires: 'druid_wolf_form',
      accent: '#ff5e6c',
      bg: ['#52141c', '#21080c'],
      desc: 'Mỗi lớp Chảy Máu kéo dài 5 giây thay vì 3, gây 3 sát thương/giây; các lớp cộng dồn độc lập.',
      icon: 'assets/passives/bleed.png',
    },
    {
      id: 'druid_wolf_scent',
      name: 'Mùi Máu',
      tag: 'Độc quyền · Sói',
      minLevel: 6,
      requires: 'druid_wolf_form',
      accent: '#ff826e',
      bg: ['#5c2b31', '#201018'],
      desc: 'Tăng 15% tốc chạy khi tiến về địch trong 360 đv đang chảy máu do chính Sói, nhìn thấy và không bị tường cản.',
      icon: 'assets/passives/wolf-scent.png',
    },
    {
      id: 'druid_wolf_hunt',
      name: 'Săn Đuổi',
      tag: 'Độc quyền · Sói',
      minLevel: 9,
      requires: 'druid_wolf_form',
      accent: '#ffb16e',
      bg: ['#63332b', '#271314'],
      desc: 'Vồ mồi trực tiếp hạ gục địch lập tức hồi hoàn toàn chiêu Vồ mồi.',
      icon: 'assets/passives/wolf-hunt.png',
    },
    {
      id: 'druid_wolf_ambush',
      name: 'Phục Săn',
      tag: 'Độc quyền · Sói',
      minLevel: 6,
      requires: 'druid_wolf_form',
      accent: '#86cc69',
      bg: ['#2e4e28', '#101e0d'],
      desc: 'Vồ mồi khi bắt đầu trong ô bụi cỏ lao tối đa 350 đv thay 200. Giữ tốc lao của Vồ mồi, dame, va chạm và hồi chiêu; hiện vòng tầm chiêu khi ở bụi.',
      icon: 'assets/passives/wolf-ambush.png',
    },
    {
      id: 'druid_bear_wall',
      name: 'Bám Vách',
      tag: 'Độc quyền · Gấu',
      minLevel: 6,
      requires: 'druid_bear_form',
      accent: '#b9cf7e',
      bg: ['#4d522b', '#171d0d'],
      desc: 'Bụi Gai Kéo trúng tường trước địch kéo chính Gấu tới sát bề mặt tường đá hợp lệ trong 0,25 giây. Không xuyên vật cản, không miễn đòn.',
      icon: 'assets/passives/bear-wall.png',
    },
    {
      id: 'druid_bear_stun',
      name: 'Dậm Choáng',
      tag: 'Độc quyền · Gấu',
      minLevel: 6,
      requires: 'druid_bear_form',
      accent: '#ffca63',
      bg: ['#4d3512', '#211608'],
      desc: 'Kéo dài thời gian choáng của chiêu Dậm Chân thêm 1 giây (tổng 1,5 giây).',
      icon: 'heroes/druid/icon-bear-stun.png',
    },
    {
      id: 'druid_bear_hide',
      name: 'Da Gấu',
      tag: 'Độc quyền · Gấu',
      minLevel: 9,
      requires: 'druid_bear_form',
      accent: '#c2925b',
      bg: ['#3d2a16', '#1a120a'],
      desc: 'Giảm 15% sát thương nhận vào khi máu dưới 40% máu tối đa.',
      icon: 'heroes/druid/icon-bear-hide.png',
    },
  ],
  sprites: {actions: {"0":"heroes/druid/idle.png","1":"heroes/druid/walk.png","2":"heroes/druid/atk1.png","3":"heroes/druid/atk2.png","4":"heroes/druid/atk3.png","5":"heroes/druid/dodge.png","6":"heroes/druid/hit.png","7":"heroes/druid/airbone.png","9":"heroes/druid/skillQ.png","10":"heroes/druid/skillE.png"}}
});

const jackpotHero=registerHero({
 id:'jackpot',name:'Jackpot',label:'Marksman',tone:'#e79c42',color:'#ffce63',
 ...classStats('marksman',[.22,.24,.38].map((impact,i)=>({duration:[.64,.64,.92][i],impact,kick:0,chip:i+1,hitboxHalfWidth:7})),{hp:85,speed:155}),
 sprites:{actions:Object.fromEntries(['idle','walk','atk1','atk2','atk3','dash','hit','airborne'].map((k,i)=>[i,'heroes/jackpot/'+k+'.webp']))},
 skills:[
 {name:'Gian Lận Vận May',passiveSlot:true,icon:'heroes/jackpot/q.svg',hint:'Giảm 50% hiệu ứng bất lợi từ tướng, giảm một nửa sát thương và hiệu ứng vật phẩm bản đồ. Cường hóa vật phẩm sử dụng. Không giảm sát thương vũ khí hoặc vật phẩm do chiêu tướng tạo ra.'},
 {name:'Trúng Độc Đắc',icon:'heroes/jackpot/e.svg',cooldown:12,hint:'Quay 777 trong 2,2 giây. Ưu tiên Nam châm và Khiên khi an toàn, Bom và Kiếm khi giao tranh, Khiên, Nấm và Chuối khi bị vây, Đùi gà khi ít máu. Nhấn E lần nữa để dùng thưởng và bắt đầu hồi chiêu. Mất thưởng khi bị hạ.'}
 ]
})

const jackpotOdds={
 items:['bomb','sword','chicken','shield','giant-mushroom','banana-peel','morph-charm','magnet'],
 fullIdle:[10,10,0,20,10,10,15,25],
 healthy:{
  idle:[18,20,6,16,8,6,5,21],
  combat:[30,35,5,8,12,5,3,2],
  crowded:[15,18,5,22,20,15,4,1]
 },
 low:{
  idle:[12,15,30,12,7,5,7,12],
  combat:[20,25,25,10,9,5,5,1],
  crowded:[9,11,25,20,16,13,5,1]
 },
 critical:{
  idle:[7,10,45,12,6,5,8,7],
  combat:[12,18,38,12,8,5,6,1],
  crowded:[5,8,38,20,12,10,6,1]
 }
}
function jackpotWeights(q){
 const ratio=q.hp/maxHp(q)
 const band=ratio<.25?'critical':ratio<=.5?'low':'healthy'
 let mode=time-q.duelAt<=4?'combat':'idle'
 let count=0
 for(const other of units){
  if(other===q||!other.hp||dist(q,other)>320||!visible(other,q)||!clearPath(q,other))continue
  if(++count===2){mode='crowded';break}
 }
 const weights=(mode==='idle'&&ratio>=1?jackpotOdds.fullIdle:jackpotOdds[band][mode]).slice()
 if(q.shield-time>2.5)weights[3]*=.2
 if(q.large-time>2)weights[4]*=.2
 if(q.magnet-time>5)weights[7]*=.2
 return weights
}
function rollJackpot(q){
 const weights=jackpotWeights(q)
 let pick=simulationRandom()*weights.reduce((a,b)=>a+b,0)
 for(let i=0;i<weights.length;i++){
  pick-=weights[i]
  if(pick<0)return jackpotOdds.items[i]
 }
 return jackpotOdds.items.at(-1)
}

const lancerMountDelay=.35,lancerRideStart=.39,lancerRideEnd=1.85,lancerRideFinish=2.17,lancerRideDistance=420
const lancerHero=registerHero({
 id:'lancer',name:'Lancerlong',label:'Đấu sĩ',tone:'#da8340',color:'#ffc34a',
 ...classStats('frontliner',[
  {duration:.52,impact:.22,arc:.52,range:57,kick:68},
  {duration:.58,impact:.26,arc:1.18,range:52,kick:100},
  {duration:.72,impact:.34,arc:.48,range:61,kick:165}
 ],{hp:112,speed:147,combo:[18,19,26]}),
 skills:[
  {name:'Liên Thương',hint:'Đâm thẳng 5 nhát, mỗi nhát gây 60% sát thương đòn đánh thường thứ nhất (10,8 gốc, tăng theo cấp), tầm 200; giảm 30% sát thương nhận vào khi đang đâm. Hồi 8 giây.',icon:'heroes/lancer/icon-q.webp',act:2,lance:'q',duration:1.36,impact:.16,damage:10.8,basicDamageMult:.6,range:112.36,arc:.5,kick:0,cooldown:8},
  {name:'Thiết Kỵ',hint:'Lên ngựa sau 0,35 giây. Phi 420 đơn vị, điều khiển WASD quay mượt 240°/s, nhả phím vẫn lao hướng cũ; húc mỗi lần gây 50% sát thương đòn đánh thường thứ nhất (9 gốc, tăng theo cấp), hất tung và đẩy nhẹ sang bên, tối đa 3 lần mỗi mục tiêu. Miễn khống chế trên yên trong 1,5 giây. Hồi 16 giây.',icon:'heroes/lancer/icon-e.webp',act:2,lance:'e',duration:lancerRideFinish,impact:lancerRideStart,damage:9,basicDamageMult:.5,range:38,arc:1,kick:0,cooldown:16}
 ],
 passives:[
  ['lance_point','Mũi nhọn',6,'Đòn thường thứ ba gây thêm 5 sát thương cơ bản.','tip'],
  ['lance_flurry','Phá trận',9,'Nhát đầu tiên của Liên Thương gây thêm 25% sát thương.','q'],
  ['lance_horse','Kỵ binh',12,'Giảm 3 giây hồi Thiết Kỵ.','e']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Lancerlong',icon:'heroes/lancer/'+(icon==='tip'?'tip.png':'icon-'+icon+'.webp'),accent:'#ffd56f',bg:['#783624','#290e22']})),
 sprites:{actions:{0:'heroes/lancer/idle.png',1:'heroes/lancer/run.png'}}
})

const ninjaHero=registerHero({
 id:'ninja',name:'Kawakami',label:'Đấu sĩ',tone:'#ad97ff',color:'#ac89ff',
 ...classStats('frontliner',[
  {duration:29/60,impact:12/60,arc:1.2,kick:100},
  {duration:33/60,impact:13/60,arc:1.4,kick:125},
  {duration:46/60,impact:22/60,arc:1,kick:210}
 ],{hp:105,hpPerLevel:.08,dmgPerLevel:.05,speed:160,combo:[18,21,27]}),
 skills:[
  {name:'Tam Liên Trảm',hint:'Không bị ngắt, có thể lướt một lần tốn 1 thể lực. Di chuyển và đổi hướng giữa 3 nhát: 2 nhát đầu tầm 100 gây 80% sát thương đòn đánh cơ bản; nhát bổ cuối dài 250, rộng 44, gây 90% sát thương đòn đánh cơ bản và choáng 0,75 giây.',icon:'heroes/ninja/q.png',act:2,ninja:'Q',unstoppable:true,beat:0,duration:1.11,impact:.125,damage:14.4,basicDamageMult:.8,range:100/1.78,arc:50*Math.PI/180,kick:0,cooldown:7},
  {name:'Hoành Đao',hint:'Có thể di chuyển khi quét 145° tầm 210 đv gây 180% sát thương đòn đánh cơ bản, giảm 20% tốc chạy trong 1 giây.',icon:'heroes/ninja/e.png',act:2,ninja:'E',duration:.735,impact:.35,damage:32.4,basicDamageMult:1.8,range:210/1.78,arc:72.5*Math.PI/180,kick:0,cooldown:12}
 ],
 passives:[],sprites:{actions:{0:'heroes/ninja/idle.webp',1:'heroes/ninja/run.webp'}}
})
const ninjaBeat = .36 / 1.4
function ninjaDash(q,heading) {
    if (q.activeMove?.ninja !== 'Q' || q.ninjaDashed || q.stamina < 1 || time < q.rootUntil || time < q.paralyzeUntil || time < q.stunUntil) return false
    q.ninjaDashed = true
    q.stompDashT = 0
    q.stompDashDur = .27
    q.stompDashA = heading
    q.stamina--
    q.regen = time + (has(q,'dodge') ? 1.1 : 1.3)
    q.inv = Math.max(q.inv,.23)
    vfxDash(q)
    return true
}
function ninjaStep(q, dt, enemies) {
    const m = q.activeMove
    if (m.ninja === 'Q') {
        if (m.beat < 2 && q.t >= (m.beat + 1) * ninjaBeat) {
            const target = controlled(q) ? null : skillSteeringTarget(q, enemies)
            if (controlled(q)) { q.a = resolveAim(q,playerActionAimInputs.get(q.contacts)); rememberPlayerActionAim(q,q.a) }
            else if (target) q.a = aim(q, target)
            q.hit = false
            q.activeMove = m.beat === 0 ? { ...m, beat: 1, impact: ninjaBeat + .125, basicDamageMult: .8 } : { ...m, beat: 2, impact: 2 * ninjaBeat + .435, damage: 16.2, basicDamageMult: .9, range: 250 / 1.78, arc: Math.atan2(22, 250), status: { type: 'stun', duration: .75 } }
        }
    }
    const rival = !controlled(q) && bot && skillSteeringTarget(q,enemies)
    if (rival && q.t<.8 && dist(q,rival)>124 && dist(q,rival)<215) ninjaDash(q,aim(q,rival))
    if (q.stompDashDur>0) advanceCastDash(q,dt)
    else {
        const [dx,dy] = controlled(q) ? moveInput(q) : [0,0]
        const heading = rival ? aim(q,rival) : Math.atan2(dy,dx)
        if (dx || dy || rival && dist(q,rival) > (m.ninja==='Q'?58:105)) shift(q,heading,dt*moveSpeed(q,q.profile.heroClass.speed,heading,dt),true)
    }
    bound(q)
    if (m.ninja === 'Q' && q.ninjaMark && !q.ninjaMark.landed) {
        const mark = q.ninjaMark
        mark.x = q.x
        mark.y = q.y
        mark.angle = q.a
        mark.landed = q.t >= 2*ninjaBeat+.435
    }
    const a = q.activeMove
    if (q.t >= a.impact - (a.beat === 2 ? .315 : .1) && q.ninjaCue !== a) {
        q.ninjaCue = a
        ninjaArt.sound(q, a.ninja === 'E' ? 'E-shadow' : 'Q' + (a.beat + 1))
    }
}

const pirateHero=registerHero({
  id:'pirate',name:'Hải Tặc',label:'Đấu sĩ',tone:'#eda441',color:'#ffcc57',
  ...classStats('frontliner',[
   {duration:26/60,impact:14/60,arc:1.24,kick:45},
   {duration:24/60,impact:11/60,arc:1.34,kick:55},
   {duration:45/60,impact:18/60,arc:1.18,kick:85}
  ]),
  sprites:{actions:{0:'heroes/pirate/idle.webp',1:'heroes/pirate/walk.webp'}},
  skills:[
   {name:'Súng hỏa mai',hint:'Bắn thẳng gây 140% sát thương đòn đánh thứ nhất.',icon:'heroes/pirate/icon-q.webp',firearm:'Q',act:2,duration:28/60,impact:.15,damage:22.4,basicDamageMult:1.4,projectileRange:360,speedMult:1350/950,hitboxHalfWidth:4,kick:0,cooldown:6},
   {name:'Đại bác',hint:'Bắn đạn pháo gây 200% sát thương đòn đánh thứ nhất. Khi đang hồi, dùng một bom để bắn thêm mà vẫn giữ thời điểm hồi ban đầu.',icon:'heroes/pirate/icon-e.webp',firearm:'E',act:3,duration:1.6,impact:.55,damage:32,basicDamageMult:2,projectileRange:400,speedMult:760/950,hitboxHalfWidth:14,kick:0,cooldown:12}
  ]
 })

const pokerSuits=['heart','diamond','spade','club']
const pokerSuitMeta={
 heart:{name:'Cơ',symbol:'♥',color:'#ff4b72',edge:'#4d0d20',ranged:true},
 diamond:{name:'Rô',symbol:'♦',color:'#42e3ff',edge:'#0a3d52',ranged:true},
 spade:{name:'Bích',symbol:'♠',color:'#b66bff',edge:'#290f45',ranged:false},
 club:{name:'Tép',symbol:'♣',color:'#38e88c',edge:'#0b2419',ranged:false}
}
const pokerRangedMoves=[
 {duration:.52,impact:.20,damage:14,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.56,impact:.22,damage:16,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.66,impact:.28,damage:20,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'}
]
const pokerMeleeBaseRange=95/1.78
const pokerMeleeMoves=[
 {duration:.50,impact:.20,damage:18,range:pokerMeleeBaseRange,arc:1.2,kick:90,pokerStaff:1},
 {duration:.56,impact:.24,damage:22,range:pokerMeleeBaseRange,arc:1.35,kick:115,pokerStaff:2},
 {duration:.68,impact:.30,damage:30,range:pokerMeleeBaseRange,arc:1.05,kick:180,pokerStaff:3}
]
const pokerManHero=registerHero({
 id:'poker-man',name:'Poker-man',label:'Assassin',tone:'#f5cb42',color:'#ff4fd8',
 hp:100,hpPerLevel:.07,dmgPerLevel:.055,stamina:4,speed:160,
 basic:pokerRangedMoves,
 meleeBasic:pokerMeleeMoves,
 skills:[
  {name:'Bốc Bài',hint:'Mặc định chất Cơ. Bấm Q quay ngẫu nhiên 3 chất còn lại trong 9 giây (1 giây/chất), bấm Q lần nữa để chốt chất. Hồi 9 giây sau khi chọn xong hoặc hết thời gian.',icon:'heroes/poker-man/q.png',poker:'q',cooldown:9},
  {name:'Liên Hoàn Cơ',hint:'Cơ: phi 3 lá thẳng hàng trong 0,75s (+20% tốc chạy, di chuyển & lướt được, 85% dame đòn 1, tầm 225, scale Thần bài). Rô: phi 1 lá tầm 250, 850 đv/s (100% dame đòn 3, scale Thần bài) gây Tê liệt 2s, 3 đòn kế +15% tốc bay & tốc đánh. Bích: miễn khống chế khi còn cường hóa, +100% tốc 1s, đòn kế nhảy áp sát & đánh đòn 3 +20% dame. Tép: giải khống chế, tàng hình 3s, +30% tốc & hồi 15% HP.',icon:'heroes/poker-man/e-heart.png',poker:'e',cooldown:9}
 ],
 suitForms:[
  {
   id:'heart',name:'♥ Cơ',accent:'#ff4b72',stamina:3,basic:pokerRangedMoves,
   playstyle:['Đánh xa · Phi bài dồn sát thương','Dạng mặc định khi vào trận. Phi bài tầm 210 đv (3 vạch lướt); dùng E tung 3 lá bài liên tiếp thẳng hàng.'],
   eSkill:{name:'Liên Hoàn Cơ',hint:'Phi 3 lá bài liên tiếp thẳng hàng trong 0,75 giây (tầm 225 đv, 800 đv/s), mỗi lá gây 85% sát thương đòn đánh thường thứ nhất (nhận thêm sát thương từ Thần bài). Tăng 20% tốc chạy và có thể di chuyển, lướt trong lúc tung chiêu.',icon:'heroes/poker-man/e-heart.png',cooldown:9}
  },
  {
   id:'diamond',name:'♦ Rô',accent:'#42e3ff',stamina:3,basic:pokerRangedMoves,
   playstyle:['Đánh xa · Khống chế Tê liệt','Phi bài tầm 210 đv (3 vạch lướt); dùng E phi lá bài Rô gây 100% sát thương đòn 3, Tê liệt 2s và cường hóa 3 đòn đánh kế.'],
   eSkill:{name:'Băng hoại rô',hint:'Phi 1 lá bài tầm 250 đv (850 đv/s, hitbox rộng 80% kéo Druid Gấu), gây 100% sát thương đòn đánh thường thứ 3 (nhận thêm sát thương từ Thần bài) và gây Tê liệt 2 giây. Sau khi dùng, 3 đòn đánh thường kế tiếp tăng 15% tốc độ bay và 15% tốc độ đánh.',icon:'heroes/poker-man/e-diamond.png',cooldown:9}
  },
  {
   id:'spade',name:'♠ Bích',accent:'#b66bff',stamina:4,basic:pokerMeleeMoves,
   playstyle:['Cận chiến · Nhảy áp sát miễn khống chế','Dùng gậy Bo tầm 95 đv (4 vạch lướt); bật E miễn khống chế, +100% tốc 1s và nhảy tới mục tiêu giáng đòn 3 (+20% dame).'],
   eSkill:{name:'Bích Ám Sát',hint:'Tăng 100% tốc chạy trong 1 giây; trong lúc còn hiệu lực đòn cường hóa được miễn mọi khống chế và hiệu ứng bất lợi. Đòn kế nhảy tới mục tiêu trong tầm ×2 (190 đv) và giáng đòn thứ 3 gây thêm 20% sát thương. Hồi 9 giây đếm sau khi đánh xong.',icon:'heroes/poker-man/e-spade.png',cooldown:9}
  },
  {
   id:'club',name:'♣ Tép',accent:'#38e88c',stamina:4,basic:pokerMeleeMoves,
   playstyle:['Cận chiến · Giải khống chế & tàng hình','Dùng gậy Bo tầm 95 đv (4 vạch lướt); bấm E giải khống chế, tàng hình 3s, tăng tốc và hồi 15% HP.'],
   eSkill:{name:'Tép Sinh Tồn',hint:'Giải mọi hiệu ứng bất lợi, tàng hình trong 3 giây (ẩn khỏi kẻ địch; mất tàng hình khi tấn công, dùng kỹ năng hoặc bị đánh trúng), tăng 30% tốc chạy và hồi 15% máu tối đa trong 3 giây (5%/giây).',icon:'heroes/poker-man/e-club.png',cooldown:9}
  }
 ],
 passives:[
  ['poker_cunning','Xảo quyệt',6,'Khi dùng Q lập tức tăng 25% tốc chạy trong 1,5 giây và hồi 10% máu tối đa.','p1'],
  ['poker_long_staff','Chày từ ta',9,'Đòn đánh từ gậy khi ở chất Tép/Bích tăng tầm đánh lên 110 đv (95 → 110 đv).','p2'],
  ['poker_card_god','Thần bài',12,'Tăng 10% sát thương của đòn đánh cơ bản khi ở dạng Cơ/Rô.','p3']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Poker-man',icon:'heroes/poker-man/'+icon+'.png',accent:'#ff4fd8',bg:['#4a1746','#1b0c22']})),
 sprites:{
  idleFps:6,
  actions:{
   0:'heroes/poker-man/idle.png',
   1:'heroes/poker-man/run.png',
   2:'heroes/poker-man/atk1.png',
   3:'heroes/poker-man/atk2.png',
   4:'heroes/poker-man/atk3.png',
   5:'heroes/poker-man/dash.png',
   6:'heroes/poker-man/hit.png',
   7:'heroes/poker-man/knockup.png'
  }
 }
})

const swordHero=registerHero({
 id:'swordsman',name:'Lệnh Hồ Xung',label:'Assassin',tone:'#18ab94',color:'#73ffdb',
 ...classStats('assassin',[
  {duration:21/48,impact:12/48,arc:1.24,kick:68},
  {duration:13/48,impact:6/48,arc:1.39,kick:82},
  {duration:.90,impact:10/48,arc:.7,kick:0,blade:'wave',projectileRange:240,hitboxHalfWidth:22,pierce:true}
 ],{combo:[19,24,26]}),
 skills:[
  {name:'Lưu Ảnh Trảm',hint:'Lướt xuyên 220 đơn vị, gây 100% sát thương đòn đánh cơ bản thứ nhất cho mỗi địch trên đường đi. Nếu trúng khiên chính diện, dừng lướt ngay và bị đẩy lùi. Hồi 8 giây.',icon:'heroes/swordsman/icon-q.webp',act:2,blade:'q',duration:.72,impact:Infinity,damage:19,basicDamageMult:1,range:220/1.78,arc:.38,kick:0,cooldown:8},
  {name:'Truy Phong Kiếm',hint:'Ném kiếm gây 50% sát thương đòn đánh cơ bản thứ nhất, đánh dấu 3 giây. Nhấn E lần nữa để lao tới, chạm đích gây 21,33 sát thương gốc, tăng theo cấp và hồi ngay Q. Hồi 11 giây.',icon:'heroes/swordsman/icon-e.webp',act:3,blade:'throw',duration:.6,impact:.3,damage:9.5,basicDamageMult:.5,projectileRange:360,speedMult:1.48,hitboxHalfWidth:6,kick:0,cooldown:11}
 ],
 hooks:{onHit:swordContact},
 sprites:{actions:{0:'heroes/swordsman/idle.webp?pose=4',1:'heroes/swordsman/walk.webp?pose=4'}}
})
function swordTarget(q){
 const m=q.swordMark
 return m&&m.until>time&&q.hp&&m.target.hp&&m.target.profile.deaths===m.deaths&&q.profile.deaths===m.ownerDeaths&&units.includes(m.target)?m.target:null
}
function swordContact(q,{target,move}){
 const k=move.blade
 if(!k||move.ownerDeaths!==undefined&&move.ownerDeaths!==q.profile.deaths)return
 if(k==='throw'&&target.hp&&q.hp){
  q.swordMark={target,until:time+3,deaths:target.profile.deaths,ownerDeaths:q.profile.deaths}
 }
 if(k==='rush'){
  q.profile.skillReady[0]=time
  swordArt.sound(q,'q-ready')
 }
 if(k==='q'||k==='rush'||k==='throw'){
  target.swordFlash={at:time,gold:k!=='q',angle:q.a};emitEvent('swordFlash',target,target,{angle:q.a,gold:k!=='q'},q)
  swordArt.sound(q,{q:'q-cut',rush:'e-stab',throw:'e-mark'}[k])
  if(q===p)refreshActiveHud()
 }
}
function swordBegin(q,m,target){
 const rush=Boolean(target)
 q.activeMove=rush?{...m,blade:'rush',target,deaths:target.profile.deaths,damage:CLASS_BASE_STATS.assassin.combo[2]*2/3,basicDamageMult:0,scaleBasic:true,impact:Infinity,projectileRange:0,duration:.66}:{...m,ownerDeaths:q.profile.deaths}
 if(rush){q.swordMark=null;q.dur=.66;q.a=aim(q,target)}
 swordArt.sound(q,rush?'e-rush':m.blade==='q'?'q-dash':'e-throw')
}
function swordQTravel(t){
 const u=clamp((t-10/60)/.25,0,1)
 return 220*u*u*(3-2*u)
}
function swordQActive(q){
 return q.hp&&!q.hit&&q.activeMove?.blade==='q'
}
function swordQTouches(q,o){
 return dist(q,o)<=42*bodyScale(o)+1e-6&&clearPath(q,o)
}
function swordQDue(q,o,dt,frameStart=time){
 if(q===o||!o.hp||!swordQActive(q)||q.contacts.has(o))return null
 const from=q.t,total=swordQTravel(from+dt)-swordQTravel(from)
 if(total<=1e-6)return null
 const moving=swordQActive(o),otherFrom=o.t,otherTotal=moving?swordQTravel(otherFrom+dt)-swordQTravel(otherFrom):0
 const reach=42*bodyScale(o),rooted=q.rootUntil>frameStart,otherRooted=moving&&o.rootUntil>frameStart
 if(dist(q,o)>reach+total+otherTotal+1e-6)return null
 const ax=Math.cos(q.a),ay=Math.sin(q.a),bx=Math.cos(o.a),by=Math.sin(o.a)
 const travel=t=>rooted?0:swordQTravel(from+t)-swordQTravel(from)
 const other=t=>moving&&!otherRooted?swordQTravel(otherFrom+t)-swordQTravel(otherFrom):0
 const pos=(v,x,y,d)=>({x:v.x+x*d,y:v.y+y*d})
 const sep=t=>Math.hypot(o.x+bx*other(t)-q.x-ax*travel(t),o.y+by*other(t)-q.y-ay*travel(t))
 let lo=Math.max(0,10/60-from,o.inv,meleeSliceClock?.expiring.get(o)||0),hi=Math.min(dt,25/60-from)
 if(lo>hi+CONTACT_EPS)return null
 if(sep(lo)>reach+1e-6){
  const n=Math.max(1,Math.ceil((total+otherTotal)/3)),start=lo,end=hi
  let found=false
  for(let i=1;i<=n;i++){
   hi=start+(end-start)*i/n
   if(sep(hi)<=reach+1e-6){found=true;break}
   lo=hi
  }
  if(!found)return null
  for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(sep(mid)>reach)lo=mid;else hi=mid}
 }else hi=lo
 const a=pos(q,ax,ay,travel(hi)),b=pos(o,bx,by,other(hi))
 if(!lancerStraightPath(q,ax,ay,travel(hi),a)||moving&&!lancerStraightPath(o,bx,by,other(hi),b)||!clearPath(a,b))return null
 return hi
}
function advanceSwordQ(q,m,from,to,enemies=null,frameStart=time){
 const start=Math.max(from,m.qThrough||0),total=swordQTravel(to)-swordQTravel(start)
 if(m.qShieldStopped||to<start||total<=1e-7)return
 m.qThrough=to
 let left=total
 while(left>1e-6){
  const d=Math.min(6,left),x=q.x,y=q.y
  shift(q,q.a,d)
  const moved=Math.hypot(q.x-x,q.y-y)
  q.dashDistance+=moved
  left-=d
  strikeBomb(q,38,Math.PI,q.a,clearPath)
  if(enemies)for(const v of enemies){
   if(!v.hp||q.contacts.has(v)||!swordQTouches(q,v))continue
   let lo=start,hi=to
   const distance=total-left-d+moved
   for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(swordQTravel(mid)-swordQTravel(start)<distance)lo=mid;else hi=mid}
   const at=hi-from
   if((meleeSliceClock?.expiring.get(v)||0)>at+CONTACT_EPS)continue
   if(hit(q,v,m,false,true,null,q.act,null,null,0,null,q.contacts,frameStart+at)){
    q.contacts.add(v)
    recordMeleeImmunity(v,at)
   }
   if(m.qShieldStopped)return
  }
  if(moved<d-.01)break
 }
}
function swordShieldContactOrder(plans){
 if(!plans.some(v=>v.swordContact))return plans
 const groups=new Map()
 for(let i=0;i<plans.length;i++){
  const v=plans[i]
  if(!v.swordContact)continue
  let group=groups.get(v.r.token)
  if(!group){group=[];groups.set(v.r.token,group)}
  group.push({v,i,shield:v.contact.shield>time&&Math.cos(v.contact.angle+Math.PI-v.contact.guardAngle)>=.5})
 }
 if(![...groups.values()].some(group=>group.length>1&&group.some(x=>x.shield)))return plans
 const ordered=plans.slice()
 for(const group of groups.values()){
  if(group.length<2||!group.some(x=>x.shield))continue
  const contacts=group.slice().sort((a,b)=>Number(b.shield)-Number(a.shield))
  group.forEach((entry,i)=>ordered[entry.i]=contacts[i].v)
 }
 return ordered
}
function prepareSwordContacts(plans,at){
 const moved=new Set()
 for(const v of plans){
  if(!v.swordContact)continue
  for(const q of [v.r.q,v.o]){
   if(moved.has(q)||!swordQActive(q))continue
   advanceSwordQ(q,q.activeMove,q.t,q.t+at)
   moved.add(q)
  }
 }
 return moved
}
function swordStep(q,enemies,dt){
 const m=q.activeMove,rush=m.blade==='rush',o=m.target
 if(q.t>=q.dur){action(q,1,0,q.a);return}
 if(q.hit)return
 if(rush&&(!o.hp||o.profile.deaths!==m.deaths||!units.includes(o))){q.hit=true;return}
 if(!rush){
  advanceSwordQ(q,m,q.t-dt,q.t,enemies,time-dt)
  if(swordQTravel(q.t)>=220)q.hit=true
  return
 }
 const start=rush?5/60:10/60,span=rush?14/60:.25
 const progress=t=>{const u=clamp((t-start)/span,0,1);return u*u*(3-2*u)}
 let left=(rush?480:220)*(progress(q.t)-progress(q.t-dt))
 while(left>1e-6){
  if(rush)q.a=aim(q,o)
  const d=Math.min(6,left,rush?Math.max(0,dist(q,o)-32):left),x=q.x,y=q.y
  shift(q,q.a,d)
  q.dashDistance+=Math.hypot(q.x-x,q.y-y)
  left-=d
  if(!rush)strikeBomb(q,38,Math.PI,q.a,clearPath)
  for(const v of enemies){
   if((rush&&v!==o)||q.contacts.has(v)||dist(q,v)>(rush?60:42)*bodyScale(v)||!clearPath(q,v))continue
   if(hit(q,v,m,false,true))q.contacts.add(v)
  }
  if(d<1e-6||Math.hypot(q.x-x,q.y-y)<d-.01||rush&&q.contacts.has(o))break
 }
 if(progress(q.t)>=1||rush&&q.contacts.has(o)){
  q.hit=true
  if(rush)swordArt.sound(q,'e-catch')
 }
}
function swordPassing(q){
 return q.activeMove?.blade==='q'&&!q.activeMove.qShieldStopped&&q.t>=10/60&&q.t<25/60
}

const windHero=registerHero({
 id:'windwalker',name:'Tiêu Dao',label:'Marksman',tone:'#74eacc',color:'#82ffdb',
 ...classStats('marksman',[.72,.76,.86].map((duration,i)=>({
  duration,impact:[.4,.35,.55][i],kick:0,wind:'A'+(i+1),speedMult:.8,hitboxHalfWidth:9
 })),{hp:86,speed:155}),
 skills:[
  {name:'Phong kích',hint:'Phẩy lốc gây 90% sát thương đòn đánh cơ bản, đẩy lùi và hất tung đối thủ trong 1,01 giây. Lốc tan khi chạm tường.',wind:'Q',mobileCast:true,act:2,duration:.75,impact:.4,damage:11.7,basicDamageMult:.9,kick:106,projectileRange:320,speedMult:.43,hitboxHalfWidth:21,pierce:true,cooldown:9,icon:'heroes/windwalker/icon-skill1.png'},
  {name:'Bạch thiết phiến',hint:'Quạt gây 130% sát thương đòn đánh cơ bản, xuyên địch, đẩy lùi lượt đi và kéo về lượt về. Quay lại khi hết tầm hoặc chạm tường. Mỗi lần trúng tướng, sát thương còn lại giảm 20% cho các lần trúng sau.',wind:'E',mobileCast:true,act:2,duration:.75,impact:.4,damage:16.9,basicDamageMult:1.3,kick:170,projectileRange:300,speedMult:.49,hitboxHalfWidth:14,pierce:true,cooldown:12,icon:'heroes/windwalker/icon-skill2.png'}
 ],
 passives:[
  ['thuan','Thuận',6,'Bắt lại quạt E tăng 25% tốc chạy trong 2 giây.'],
  ['xuyen','Xuyên',6,'Đòn thường xuyên thêm một mục tiêu với 60% sát thương.'],
  ['ngu','Ngự',9,'Lướt qua lốc của mình hồi 1 vạch thể lực, tối đa một lần mỗi Q.'],
  ['du','Dư',9,'Q để lại đường gió trong 1,5 giây, làm chậm 20% khi đi qua.'],
  ['song','Song',12,'Đòn thứ ba bắn thêm hai lưỡi gió chéo, mỗi lưỡi gây 35% sát thương.'],
  ['nghich','Nghịch',12,'Hết tầm, Q bay về gây đủ sát thương, giảm một nửa lực đẩy và thời gian hất tung.']
 ].map(([id,name,minLevel,desc])=>({id:'wind_'+id,name:name+' Phong',minLevel,desc,tag:'Độc quyền · Tiêu Dao',icon:'heroes/windwalker/icon-'+id+'-phong.png',accent:'#8effdc',bg:['#145143','#0b2425']})),
 sprites:{actions:Array.from({length:9},(_,i)=>'heroes/windwalker/'+i+'.webp')}
})

const lancerBeats=[.16,.32,.48,.64,.8]
const lancerRideArc=Math.acos(.42)
function lancerBombApproach(q,m,travel){
 const dx=Math.cos(q.a),dy=Math.sin(q.a),slope=Math.tan(m.arc)
 for(const bomb of items){
  if(bomb.kind!==3||!bomb.air||bomb.lastAction===q.contacts)continue
  const x=bomb.x-q.x,y=bomb.y-q.y,forward=x*dx+y*dy,lateral=Math.abs(y*dx-x*dy),room=forward-lateral/slope
  if(room< -CONTACT_EPS||room>travel+.1||Math.hypot(x,y)>m.range*1.78*bodyScale(q)||!clearPath(q,bomb))continue
  travel=Math.min(travel,Math.max(0,room-.1))
 }
 return travel
}
function lancerMountedAt(m,at){
 return at+CONTACT_EPS>=m.rideFrom&&at+CONTACT_EPS<m.rideUntil
}
function controlImmuneAt(q,at=time){
 const m=q.activeMove
 return q.act===8||pokerSpadeImmune(q,at)||(m?.lance==='e'?lancerMountedAt(m,at):Boolean(m?.unstoppable))
}
function lancerBegin(q,skill){
 const ride=skill.lance==='e'
 q.activeMove={...skill,beat:0,carried:new Set(),...(ride?{rideHits:new WeakMap(),rideFrom:time+lancerMountDelay,rideUntil:time+lancerRideEnd}:{}),get unstoppable(){return !ride||lancerMountedAt(this,time)}}
 lancerArt.sound(q,ride?'cast':'q')
}
function lancerStrike(q,m,beat){
 const last=beat===lancerBeats.length-1
 const flurry=beat===0&&has(q,'lance_flurry')
 return {...m,basicDamageMult:flurry?m.basicDamageMult*1.25:m.basicDamageMult,kick:last?110:0}
}
function lancerConsumeBeat(q,beat){
 const m=q.activeMove,reach=m.range*1.78*bodyScale(q)
 m.beat=beat+1
 wild.melee(q,reach,m.arc,q.a,beat)
 redirectBomb(q,reach,m.arc,q.a)
}
function lancerRideVisualTime(t){
 return t<lancerMountDelay?t*.6/lancerMountDelay:t+.6-lancerMountDelay
}
function lancerTravel(t){
 const u=clamp((t-lancerRideStart)/(lancerRideEnd-lancerRideStart),0,1)
 return lancerRideDistance*u*u*(2-u)
}
function lancerTravelAt(t,dt,d){
 if(d<=1e-9)return Math.max(0,lancerRideStart-t)
 const to=lancerTravel(t)+d
 let lo=0,hi=dt
 for(let i=0;i<32;i++){const u=(lo+hi)*.5;if(lancerTravel(t+u)<to)lo=u;else hi=u}
 return hi
}
function lancerStraightPath(q,dx,dy,travel,pos){
 for(let d=6;d<travel;d+=6){
  const test={x:q.x+dx*d,y:q.y+dy*d}
  if(!safe(test)||!wild.kingFits(q,test))return false
 }
 return safe(pos)&&wild.kingFits(q,pos)
}
function lancerJoustDue(q,o,dt,radius,travel,otherTravel){
 if(dist(q,o)>radius+travel+otherTravel+1e-7)return null
 const ax=Math.cos(q.a),ay=Math.sin(q.a),bx=Math.cos(o.a),by=Math.sin(o.a)
 const q0=lancerTravel(q.t),o0=lancerTravel(o.t),x=o.x-q.x,y=o.y-q.y
 const sep=t=>{
  const qa=lancerTravel(q.t+t)-q0,ob=lancerTravel(o.t+t)-o0
  return Math.hypot(x+bx*ob-ax*qa,y+by*ob-ay*qa)
 }
 let lo=Math.max(0,lancerRideStart-q.t,o.inv,meleeSliceClock?.expiring.get(o)||0),hi=dt
 if(lo>hi+CONTACT_EPS)return null
 if(sep(lo)>radius+1e-7){
  const count=Math.max(1,Math.ceil((travel+otherTravel)/6)),from=lo
  let found=false
  for(let j=1;j<=count;j++){
   hi=from+(dt-from)*j/count
   if(sep(hi)<=radius+1e-7){found=true;break}
   lo=hi
  }
  if(!found)return null
  for(let i=0;i<32;i++){const mid=(lo+hi)*.5;if(sep(mid)>radius)lo=mid;else hi=mid}
 }else hi=lo
 const qa=lancerTravel(q.t+hi)-q0,ob=lancerTravel(o.t+hi)-o0
 const a={x:q.x+ax*qa,y:q.y+ay*qa},b={x:o.x+bx*ob,y:o.y+by*ob}
 if(Math.cos(aim(a,b)-q.a)<.42-CONTACT_EPS||!lancerStraightPath(q,ax,ay,qa,a)||!lancerStraightPath(o,bx,by,ob,b)||!clearPath(a,b))return null
 return {at:hi,angle:aim(a,b)}
}
function lancerRideCanContact(m,token,o){
 return (m.rideHits.get(o)||0)<3
}
function lancerRideRepeatAllowed(q,o,at,angle,contact=null){
 const ward=contact??o
 return !(ward.shield>at&&Math.cos(angle+Math.PI-ward.guardAngle)>=.5)
}
function lancerRideDue(q,o,dt){
 if(q===o||!o.hp||!lancerRideCanContact(q.activeMove,q.contacts,o)||q.rootUntil>time||q.activeMove.rideStopped||q.activeMove.rideThrough>q.t+CONTACT_EPS)return null
 const travel=lancerTravel(q.t+dt)-lancerTravel(q.t),radius=29*(bodyScale(q)+bodyScale(o))
 if(travel<1e-6)return null
 if(o.activeMove?.lance==='e'&&!o.activeMove.rideStopped&&!(o.activeMove.rideThrough>o.t+CONTACT_EPS)&&!(o.rootUntil>time)){
  const otherTravel=lancerTravel(o.t+dt)-lancerTravel(o.t)
  if(otherTravel>1e-6)return lancerJoustDue(q,o,dt,radius,travel,otherTravel)
 }
 if(dist(q,o)>radius+travel+1e-7)return null
 const dx=Math.cos(q.a),dy=Math.sin(q.a),x=o.x-q.x,y=o.y-q.y
 const along=x*dx+y*dy,across=x*dy-y*dx
 if(along<=0||Math.abs(across)>radius)return null
 const reach=Math.max(0,along-Math.sqrt(Math.max(0,radius*radius-across*across)))
 const at=Math.max(lancerTravelAt(q.t,dt,reach),o.inv,meleeSliceClock?.expiring.get(o)||0)
 if(at>dt+CONTACT_EPS)return null
 const forward=lancerTravel(q.t+Math.min(dt,at))-lancerTravel(q.t)
 if(forward+1e-6<reach||along-forward<.42*Math.hypot(along-forward,across)-1e-7)return null
 const pos={x:q.x+dx*forward,y:q.y+dy*forward}
 if(!lancerStraightPath(q,dx,dy,forward,pos)||!clearPath(pos,o))return null
 const angle=aim(pos,o)
 if(q.contacts.has(o)&&!lancerRideRepeatAllowed(q,o,time+at,angle))return null
 return {at,angle}
}
function lancerRideHit(q,o,m,token,at,rewards=null,sourceAct=q.act,ambush=null,contact=null){
 if(!o.hp||!lancerRideCanContact(m,token,o))return false
 const a=contact?.angle??aim(q,o)
 if(token.has(o)&&!lancerRideRepeatAllowed(q,o,at,a,contact))return false
 const launch=!(contact?.immuneCc??controlImmuneAt(o,at)),before=o.hp
 const hitOk=hit(q,o,m,launch,false,rewards,sourceAct,null,ambush,0,contact,token,at)
 token.add(o)
 if(!hitOk)return false
 if(o.hp<before){
  m.rideHits.set(o,(m.rideHits.get(o)||0)+1)
  lancerArt.sound(q,'contact')
 }
 if(o.hp&&launch&&o.act===7){
  o.dur=Math.max(o.dur,1.14)
  const heading=m.rideHeading??q.a,side=Math.sin(a-heading)>=0?1:-1
  o.dir=heading+side*Math.PI/2;o.v=165*(has(o,'resolve')?.7:1)
 }
 return true
}
function advanceLancerRide(q,m,enemies,from,end,preparing=false){
  if(m.rideStopped)return
  const start=Math.max(from,m.rideThrough||0),dt=end-start,base=lancerTravel(start),total=lancerTravel(end)-base
  if(dt<0)return
  m.rideThrough=end
  m.rideHeading=q.a
  const startAt=m.rideFrom-lancerMountDelay+start
  let left=total
  while(left>1e-6){
   const step=Math.min(6,left),x=q.x,y=q.y
   shift(q,q.a,step)
   bound(q)
   const moved=Math.hypot(q.x-x,q.y-y)
   const stopped=moved<step-.1
   left-=step
   wild.melee(q,54*bodyScale(q),1,q.a)
   redirectBomb(q,58*bodyScale(q),lancerRideArc,q.a)
   for(const o of enemies){
    if(!o.hp||!clearPath(q,o))continue
    const contactRange=29*(bodyScale(q)+bodyScale(o))
    if(lancerRideCanContact(m,q.contacts,o)&&!preparing&&!o.inv&&dist(q,o)<=contactRange+1e-6&&Math.cos(aim(q,o)-q.a)>=.42){
     const dx=o.x-x,dy=o.y-y,along=dx*Math.cos(q.a)+dy*Math.sin(q.a),across=dx*Math.sin(q.a)-dy*Math.cos(q.a)
     const entry=clamp(along-Math.sqrt(Math.max(0,contactRange*contactRange-across*across)),0,moved)
     const at=lancerTravelAt(start,dt,total-left-step+entry)
     if((meleeSliceClock?.expiring.get(o)||0)<=at+start-from+CONTACT_EPS){
      const hitOk=lancerRideHit(q,o,m,q.contacts,startAt+at)
      if(hitOk)recordMeleeImmunity(o,at+start-from)
     }
    }
   }
   if(stopped){m.rideUntil=Math.min(m.rideUntil,startAt+lancerTravelAt(start,dt,total-left-step+moved));m.rideStopped=true;break}
  }
}
function prepareLancerContacts(plans){
 if(!plans.some(v=>v.r.rideTargets))return plans
 const done=new Set()
 for(const v of plans){
  const r=v.r,q=r.q
  if(!r.rideTargets||done.has(q))continue
  done.add(q)
  advanceLancerRide(q,r.m,units.filter(o=>o!==q&&o.hp),r.t,r.t+v.at,true)
 }
 return plans.filter(v=>{
  const r=v.r,q=r.q,o=v.o
  if(!r.rideTargets)return !done.has(o)||(r.id===8?spinTouches(q,o)&&clearPath(q,o):inSwing(q,o,v.m,v.at))
  return dist(q,o)<=29*(bodyScale(q)+bodyScale(o))+1e-6&&Math.cos(aim(q,o)-q.a)>=.42-CONTACT_EPS&&clearPath(q,o)
 })
}
function lancerStep(q,enemies,dt){
 const m=q.activeMove
 if(m.lance==='q'){
  const beats=lancerBeats
  while(m.beat<beats.length&&q.t+CONTACT_EPS>=beats[m.beat]){
   const beat=m.beat,strike=lancerStrike(q,m,beat),at=clamp(beats[beat]-(q.t-dt),0,dt)
   lancerConsumeBeat(q,beat)
   for(const o of enemies)if((meleeSliceClock?.expiring.get(o)||0)<=at+CONTACT_EPS&&inSwing(q,o,strike)&&hit(q,o,strike,false,beat!==lancerBeats.length-1,null,q.act,null,null,0,null,q.contacts,time-dt+at))recordMeleeImmunity(o,at)
  }
 }else{
  advanceLancerRide(q,m,enemies,q.t-dt,q.t)
  if(m.rideStopped&&q.t<lancerRideEnd)q.t=lancerRideEnd
 }
 if(q.t>=q.dur){
  action(q,1,0,q.a)
  if(controlled(q)&&pendingCount(q))attack(q,dequeueAim(q))
 }
}

const pokerMeleeLongCache=new WeakMap()
const pokerSpadeCache=new WeakMap()
const pokerDiamondRangedCache=new WeakMap()
const pokerDiamondMeleeCache=new WeakMap()
function pokerSpadeImmune(q,at=time){
 return Boolean(q&&q.profile.heroClass===pokerManHero&&(q.pokerSpadeCdPending>=0||at<(q.pokerSpadeAttackUntil||0)))
}
function pokerSuit(q){
 return q?.pokerSuit||'heart'
}
function pokerIsRanged(q){
 const s=pokerSuit(q)
 return s==='heart'||s==='diamond'
}
function pokerPickCurrent(q){
 const pk=q?.pokerPick
 if(!pk||time>=pk.until)return null
 const idx=Math.floor(Math.max(0,time-pk.start))%pk.pool.length
 return pk.pool[idx]
}
function pokerBasicKit(q){
 const diaBuff=(q.pokerDiamondBuffShots||0)>0
 if(pokerIsRanged(q)&&!(time<q.pokerSpadeAttackUntil)){
  if(!diaBuff)return pokerRangedMoves
  if(!pokerDiamondRangedCache.has(pokerRangedMoves)){
   pokerDiamondRangedCache.set(pokerRangedMoves,pokerRangedMoves.map(m=>({...m,duration:m.duration/1.15,impact:m.impact/1.15,speedMult:m.speedMult*1.15})))
  }
  return pokerDiamondRangedCache.get(pokerRangedMoves)
 }
 const longStaff=has(q,'poker_long_staff')
 const spadeEmp=time<(q.pokerSpadeAttackUntil||0)
 const mult=longStaff?110/95:1
 if(mult===1&&!spadeEmp&&!diaBuff)return pokerMeleeMoves
 const cache=diaBuff?pokerDiamondMeleeCache:(spadeEmp?pokerSpadeCache:pokerMeleeLongCache)
 const key=(longStaff?2:1)+(spadeEmp?4:0)
 if(!cache.has(pokerMeleeMoves))cache.set(pokerMeleeMoves,{})
 const bucket=cache.get(pokerMeleeMoves)
 if(!bucket[key])bucket[key]=pokerMeleeMoves.map(m=>({...m,duration:diaBuff?m.duration/1.15:m.duration,impact:diaBuff?m.impact/1.15:m.impact,range:m.range*mult,pokerLong:longStaff,pokerSpade:spadeEmp}))
 return bucket[key]
}
function pokerCanCleanseCast(q,index){
 return q.profile.heroClass===pokerManHero&&index===1&&!pokerSpadeImmune(q)&&pokerSuit(q)==='club'&&q.hp>0&&!pause&&(matchMode==='practice'||time<360)&&q.profile.skillReady[1]<=time
}
function pokerHeartMove(q){
 return {duration:.75,impact:0,damage:pokerRangedMoves[0].damage*.85,basicDamageMult:0,projectileRange:225,speedMult:800/950,kick:0,pokerCard:'heart',pokerScaleBasic:true,cooldown:0}
}
function pokerDiamondMove(q){
 return {duration:.52,impact:.18,damage:pokerRangedMoves[2].damage,projectileRange:250,speedMult:850/950,hitboxHalfWidth:4.6,kick:0,pokerCard:'diamond',pokerScaleBasic:true,status:{type:'paralyze',duration:2},cooldown:0}
}
const pokerHiddenAudio=new WeakSet();
function encounterCue(type,o,level=.56,ms=110,range=840){emitEvent('craterSound',o,o?.profile?o:null,{type,level,ms,range})}
function pokerCastSkill(q,index,angle){
 const skill=q.profile.heroClass.skills[index]
 if(!skill||(index===1&&pokerSpadeImmune(q))||!q.hp||pause||(matchMode==='ffa'&&time>=360))return false
 if(skill.poker==='q'){
  if(q.pokerStealthUntil>time)q.pokerStealthUntil=0
  if(q.pokerPick&&time<q.pokerPick.until){
   const chosen=pokerPickCurrent(q)||q.pokerPick.pool[0]
   q.pokerSuit=chosen
   encounterCue('choose',q)
   q.pokerPick=null
   q.combo=0
   q.stamina=Math.min(maxStamina(q),q.stamina)
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,pokerSuitMeta[chosen].color)
   if(q===p){notify('Bốc Bài · Chọn '+pokerSuitMeta[chosen].symbol+' '+pokerSuitMeta[chosen].name);refreshActiveHud()}
   return true
  }
  if(time<q.stunUntil||time<q.paralyzeUntil||q.profile.skillReady[index]>time)return false
  const cur=pokerSuit(q)
  const pool=pokerSuits.filter(s=>s!==cur)
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(simulationRandom()*(i+1))
   const tmp=pool[i];pool[i]=pool[j];pool[j]=tmp
  }
  q.pokerPick={start:time,until:time+9,pool,index}
  encounterCue('shuffle',q)
  if(has(q,'poker_cunning')){
   q.pokerQSpeedUntil=time+1.5
   const heal=Math.round(maxHp(q)*.10)
   if(heal>0&&q.hp>0){applyRecovery(q,Math.min(maxHp(q),q.hp+heal));vfxHeal(q,heal,false)}
  }
  vfxBuff(q,'#f5cb42')
  if(q===p){notify('Bốc Bài · Bấm Q lần nữa để chốt chất');refreshActiveHud()}
  return true
 }
 if(skill.poker==='e'){
  const suit=pokerSuit(q)
  if(q.profile.skillReady[index]>time)return false
  if(suit==='club'){
   wild.reveal(q)
   q.stunUntil=0;q.rootUntil=0;q.paralyzeUntil=0;q.ninjaSlowUntil=0;q.windSlowUntil=0
   q.venom=null;q.bleed=null;q.bearPull=null;q.comboPull=null
   if(q.act===6||q.act===7)action(q,1,0,q.a)
   q.pokerClubUntil=time+3
   q.pokerStealthUntil=time+3
   pokerHiddenAudio.add(q);if(controllers.has(q))emitPrivate(q,"craterSound",{x:q.x,y:q.y,type:"club",level:.56,ms:110,range:840})
   q.pokerClubTick=time+1
   q.pokerClubTicksLeft=3
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   vfxBuff(q,'#38e88c')
   if(q===p){notify('Tép Sinh Tồn · Giải khống chế, tàng hình 3s, +15% HP & +30% tốc chạy');refreshActiveHud()}
   return true
  }
  if(time<q.stunUntil||time<q.paralyzeUntil)return false
  if(q.pokerStealthUntil>time)q.pokerStealthUntil=0
  if(suit==='spade'){
   wild.reveal(q)
   q.pokerSpadeUntil=time+1
   encounterCue('spade',q)
   q.pokerSpadeAttackUntil=time+3.5
   q.pokerSpadeCdPending=index
   q.pokerSpadeCdAt=0
   vfxBuff(q,'#b66bff')
   if(q===p){notify('Bích Ám Sát · Miễn khống chế, +100% tốc 1s, đòn kế nhảy áp sát +20% dame');refreshActiveHud()}
   return true
  }
  const basicRecovery=q.act>=2&&q.act<=4&&q.hit&&!q.activeMove
  if(q.act!==1&&!basicRecovery)return false
  if(suit==='heart'){
   wild.reveal(q)
   const ambushBefore=q.ambushArmed;armAmbush(q);const ambush=q.ambushArmed;q.ambushArmed=ambushBefore
   q.pokerHeartVolley={angle,aimInput:controlled(q)?captureAim(q,angle):null,shots:[0,.25,.5],next:0,start:time,lastShotAt:-9,ambush}
   q.pokerHeartSpeedUntil=time+.75
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(controlled(q))clearQueue(q);if(q===p)refreshActiveHud()
   return true
  }
  if(suit==='diamond'){
   wild.reveal(q)
   const dm=pokerDiamondMove(q)
   action(q,2,dm.duration,angle)
   armAmbush(q)
   q.activeMove=dm
   q.pokerDiamondBuffShots=3
   q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1)
   if(controlled(q))clearQueue(q);if(q===p)refreshActiveHud()
   return true
  }
 }
 return false
}
function pokerSpadeGapClose(q,angle){
 const reach=pokerMeleeBaseRange*(has(q,'poker_long_staff')?110/95:1)*2*1.78*bodyScale(q)
 const enemies=units.filter(v=>v!==q&&v.hp&&!crater.held(v)&&visible(v,q)&&dist(q,v)<=reach&&clearPath(q,v))
 let best=null,bestScore=Infinity
 for(const v of enemies){
  const a=aim(q,v),diff=Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)))
  const score=dist(q,v)+diff*75+(diff>1.5?140:0)
  if(score<bestScore){bestScore=score;best=v}
 }
 if(!best)return angle
 const targetA=aim(q,best)
 q.pokerBlinkFrom={x:q.x,y:q.y,at:time}
 q.pokerLeap={sx:q.x,sy:q.y,target:best,tx:best.x,ty:best.y,start:time,dur:.18}
 vfxDash(q)
 return targetA
}
function pokerStartSpadeCd(q){
 const idx=q.pokerSpadeCdPending
 if(idx<0)return
 const sk=q.profile.heroClass.skills[idx]
 q.pokerSpadeCdPending=-1
 q.pokerSpadeCdAt=0
 if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1)
 if(q===p)refreshActiveHud()
}
function pokerTick(q,enemies,dt){
 if(q.profile.heroClass!==pokerManHero)return
 if(pokerHiddenAudio.has(q)&&!(q.pokerStealthUntil>time)){pokerHiddenAudio.delete(q);if(q.hp)encounterCue('appear',q)}
 if(q.pokerSpadeCdPending>=0){
  if(q.pokerSpadeCdAt>0){
   if(time>=q.pokerSpadeCdAt||q.act===1||!q.hp)pokerStartSpadeCd(q)
  }else if(time>=(q.pokerSpadeAttackUntil||0)||!q.hp){
   pokerStartSpadeCd(q)
  }
 }
 if(q.pokerLeap){
  const lp=q.pokerLeap
  if(!q.hp||crater.held(lp.target)){q.pokerLeap=null}else{
   if(lp.target&&lp.target.hp>0){lp.tx=lp.target.x;lp.ty=lp.target.y}
   const u=clamp((time-lp.start)/lp.dur,0,1)
   const e=1-(1-u)*(1-u)
   const dx=lp.tx-lp.sx,dy=lp.ty-lp.sy,d=Math.hypot(dx,dy)
   const stop=44*bodyScale(q),travel=Math.max(0,d-stop)
   const ux=d>.001?dx/d:Math.cos(q.a),uy=d>.001?dy/d:Math.sin(q.a)
   const next={x:lp.sx+ux*travel*e,y:lp.sy+uy*travel*e}
   if(safe(next)&&clearPath(q,next)){
    const x=q.x,y=q.y
    q.x=next.x
    q.y=next.y
    wild.stopAtKing(q,x,y,false,false)
    if(q.x!==next.x||q.y!==next.y)q.pokerLeap=null
   }else q.pokerLeap=null
   if(d>.001)q.a=Math.atan2(lp.ty-q.y,lp.tx-q.x)
   bound(q)
   if(u>=1)q.pokerLeap=null
  }
 }
 if(q.pokerPick&&time>=q.pokerPick.until){
  const idx=q.pokerPick.index,sk=q.profile.heroClass.skills[idx]
  q.pokerPick=null
  if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1)
  if(q===p)refreshActiveHud()
 }
 if(q.pokerClubTicksLeft>0&&q.hp>0&&time>=q.pokerClubTick){
  const heal=Math.round(maxHp(q)*.05)
  applyRecovery(q,Math.min(maxHp(q),q.hp+heal))
  vfxHeal(q,heal,false)
  q.pokerClubTicksLeft--
  q.pokerClubTick+=1
 }
 if(q.pokerHeartVolley){
  const hv=q.pokerHeartVolley
  if(!q.hp){q.pokerHeartVolley=null;return}
  while(hv.next<hv.shots.length&&time-hv.start>=hv.shots[hv.next]){
   const shotA=controlled(q)?resolveAim(q,hv.aimInput):hv.angle
   if(controlled(q))hv.aimInput=captureAim(q,shotA)
   const savedA=q.a
   q.a=shotA
   wild.reveal(q)
   fireArrow(q,pokerHeartMove(q),0,hv.ambush===true)
   if(q.act!==1)q.a=savedA
   hv.lastShotAt=time
   hv.shotAngle=shotA
   hv.next++
  }
  if(hv.next>=hv.shots.length&&time-(hv.lastShotAt||0)>=.26)q.pokerHeartVolley=null
 }
}

const passiveSkills = [
  {
    id: 'dodge',
    specialization: 'stamina',
    icon: 'assets/passives/dodge.png',
    name: 'Thoắt ẩn',
    tag: 'Cơ động',
    accent: '#f4c65d',
    bg: ['#4f340e', '#1e160a'],
    desc: 'Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây thay vì 1,3 giây. Không kết hợp Hồi Đà.',
  },
  {
    id: 'battle_momentum',
    specialization: 'stamina',
    name: 'Hồi Đà',
    tag: 'Chiến thuật',
    minLevel: 3,
    icon: 'assets/passives/battle-momentum.png',
    accent: '#f4c65d',
    bg: ['#4f340e', '#1e160a'],
    desc: 'Gây sát thương trực tiếp lên tướng địch còn sống sau đòn đánh khi thiếu ít nhất 0,75 vạch thể lực hồi 0,75 vạch (hồi 5 giây). Không tính vật phẩm hay sát thương theo thời gian. Không kết hợp Thoắt ẩn.',
  },
  {
    id: 'guard',
    specialization: 'armor',
    icon: 'assets/passives/guard.png',
    name: 'Da dày',
    tag: 'Phòng thủ',
    accent: '#78b8e6',
    bg: ['#18344c', '#0d1a26'],
    desc: 'Giảm 15% sát thương nhận từ đòn đánh, kỹ năng và giảm sát thương bẫy gai còn 14. Không kết hợp Giáp Tiễn/Giáp Đao.',
  },
  {
    id: 'ranged_mail',
    specialization: 'armor',
    name: 'Giáp Tiễn',
    tag: 'Phòng thủ',
    minLevel: 3,
    icon: 'assets/passives/ranged-mail.png',
    accent: '#78b8e6',
    bg: ['#18344c', '#0d1a26'],
    desc: 'Giảm 28% sát thương trực tiếp từ đạn bay; không giảm sát thương cận chiến. Không áp dụng vật phẩm hoặc sát thương theo thời gian. Không kết hợp Da dày/Giáp Đao.',
  },
  {
    id: 'duel_mail',
    specialization: 'armor',
    name: 'Giáp Đao',
    tag: 'Phòng thủ',
    minLevel: 3,
    icon: 'assets/passives/duel-mail.png',
    accent: '#78b8e6',
    bg: ['#18344c', '#0d1a26'],
    desc: 'Giảm 28% sát thương trực tiếp cận chiến; không giảm sát thương từ đạn bay. Không áp dụng vật phẩm hoặc sát thương theo thời gian. Không kết hợp Da dày/Giáp Tiễn.',
  },
  {
    id: 'vigor',
    icon: 'assets/passives/vigor.png',
    name: 'Sinh lực',
    tag: 'Sinh tồn',
    accent: '#68e29b',
    bg: ['#12422d', '#0a1f16'],
    desc: 'Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm.',
  },
  {
    id: 'combo',
    icon: 'assets/passives/combo.png',
    name: 'Liên hoàn',
    tag: 'Tấn công',
    accent: '#ff944d',
    bg: ['#53210d', '#220e07'],
    desc: 'Tăng 12% tốc độ đánh thường; đòn thường thứ 3 kéo nhẹ địch về phía bản thân.',
  },
  {
    id: 'resolve',
    icon: 'assets/passives/resolve.png',
    name: 'Kiên cường',
    tag: 'Phòng thủ',
    accent: '#9bd86b',
    bg: ['#264219', '#111f0c'],
    desc: 'Giảm 30% thời gian choáng đòn thường và giảm 30% lực đẩy lùi.',
  },
  {
    id: 'haste',
    icon: 'assets/passives/haste.png',
    name: 'Tái kích',
    tag: 'Kỹ năng',
    accent: '#6ae3ff',
    bg: ['#103b52', '#0b1829'],
    desc: 'Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động.',
  },
  {
    id: 'keen',
    specialization: 'damage',
    icon: 'assets/passives/keen.png',
    name: 'Sắc bén',
    tag: 'Tấn công',
    accent: '#ff6678',
    bg: ['#521221', '#210910'],
    desc: 'Tăng 12% sát thương đòn thường và kỹ năng chủ động. Không kết hợp Vũ Lực/Bạo Pháp.',
  },
  {
    id: 'basic_focus',
    name: 'Vũ Lực',
    specialization: 'damage',
    tag: 'Tấn công',
    accent: '#ff9475',
    bg: ['#562018','#260d09'],
    icon: 'assets/passives/basic-focus.png',
    desc: 'Tăng 22% sát thương trực tiếp đánh thường. Không tăng sát thương Q/E, độc, chảy máu hoặc vật phẩm. Không kết hợp Sắc Bén/Bạo Pháp.',
  },
  {
    id: 'spellcraft',
    specialization: 'damage',
    icon: 'assets/passives/spellcraft.png',
    name: 'Bạo Pháp',
    tag: 'Kỹ năng',
    accent: '#a5abff',
    bg: ['#38446d','#1a203e'],
    excludeHeroes: ['jackpot'],
    desc: 'Tăng 18% sát thương trực tiếp từ Q/E. Không tăng đòn đánh thường, độc, chảy máu hoặc vật phẩm. Không kết hợp Sắc Bén/Vũ Lực.',
  },
  {
    id: 'ambush',
    icon: 'assets/passives/ambush.png',
    name: 'Phục kích',
    tag: 'Chiến thuật',
    accent: '#a7f060',
    bg: ['#1c3d1e', '#0c1c12'],
    desc: 'Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây).',
  },
  {
    id: 'bloodlust',
    icon: 'assets/passives/bloodlust.png',
    name: 'Khát máu',
    tag: 'Giao tranh',
    accent: '#ff4f5e',
    bg: ['#4e0d18', '#1f060b'],
    desc: 'Hạ gục hồi 8% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 3% máu tối đa.',
  },
  {
    id: 'swift',
    icon: 'assets/passives/swift.png',
    name: 'Nhẹ bước',
    tag: 'Cơ động',
    accent: '#7bf2c9',
    bg: ['#11463a', '#09211d'],
    desc: 'Tăng 10% tốc độ chạy cơ bản.',
  },
  {
    id: 'forager',
    icon: 'assets/passives/forager.png',
    name: 'Thợ săn nấm',
    tag: 'Kinh tế',
    accent: '#ffd86b',
    bg: ['#4c3810', '#211808'],
    desc: 'Tăng 25% XP từ nấm, lượng hồi máu của đùi gà và thời gian tăng tốc (4 → 5 giây).',
  },
  {
    id: 'quick_recovery',
    name: 'Hồi sức nhanh',
    minLevel: 3,
    tag: 'Sinh tồn',
    accent: '#68e29b',
    bg: ['#12422d', '#0a1f16'],
    desc: 'Ngoài giao tranh hồi 4,5% máu tối đa mỗi giây thay vì 3%. Vẫn bắt đầu sau 5 giây và dừng ở 70% máu tối đa.',
    icon: 'assets/passives/quick-recovery.png',
  },
  {
    id: 'small_magnet',
    name: 'Nam Châm Nhỏ',
    tag: 'Kinh tế',
    minLevel: 3,
    accent: '#78d8ff',
    bg: ['#234b60', '#132333'],
    desc: 'Tăng 20 đv tầm nhặt trực tiếp nấm và vật phẩm hỗ trợ. Không áp dụng bom hoặc bẫy đã đặt, không cộng thêm khi Nam châm đang hút.',
    icon: 'assets/passives/small-magnet.png',
  },
  {
    id: 'plunder',
    name: 'Đoạt Bảo',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#f2bf69',
    bg: ['#4d371a', '#1d160e'],
    icon: 'assets/passives/plunder.png',
    desc: 'Đòn thường thứ 3 gây sát thương lên đối thủ còn sống làm rơi một vật phẩm chưa dùng (Khiên, Vỏ chuối, Kiếm hoặc Bùa biến hình). Ai cũng có thể nhặt. Hồi 10 giây, tối đa một món mỗi đòn.',
  },
  {
    id: 'stamina_break',
    name: 'Phá Thể Lực',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#ffc36b',
    bg: ['#4d371a', '#1d160e'],
    desc: 'Đòn thường thứ 3 gây sát thương làm đối thủ còn sống mất tối đa 1 vạch thể lực. Chỉ kích hoạt một lần mỗi đòn khi thực sự trừ được thể lực; hồi 6 giây.',
    icon: 'assets/passives/stamina-break.png',
  },
  {
    id: 'shield_break',
    name: 'Phá Khiên',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#ffe3a0',
    bg: ['#493b20', '#18150d'],
    icon: 'assets/passives/shield-break.png',
    desc: 'Khi đòn thường thứ 3 bị Khiên đang giơ chặn, phá Khiên mà không gây sát thương lên người được Khiên chặn trong đòn đó. Hồi 8 giây; tối đa một Khiên mỗi đòn.',
  },
  {
    id: 'resupply',
    name: 'Tiếp Tế',
    tag: 'Kinh tế',
    minLevel: 3,
    accent: '#f2ce85',
    bg: ['#4a4024', '#172f25'],
    cardDesc: 'Giữ 2 vật phẩm, dùng theo thứ tự nhặt.',
    desc: 'Giữ tối đa 2 vật phẩm chưa dùng. Dùng từng món theo thứ tự nhặt. Chỉ Nam châm tự kích hoạt, không chiếm ô.',
    icon: 'assets/passives/resupply.png',
  },
  {
    id: 'cyclone_armor',
    name: 'Giáp Cuồng Phong',
    tag: 'Độc quyền · Frontliner',
    heroClass: 'frontliner',
    minLevel: 9,
    accent: '#ffd26a',
    bg: ['#4b285c', '#1e1029'],
    desc: 'Giảm 25% sát thương nhận vào khi xoay Công lý rừng xanh.',
    icon: 'heroes/jungle-front/icon-cyclone-armor.png',
  },
  {
    id: 'phantom_reset',
    name: 'Ám Ảnh',
    tag: 'Độc quyền · Assassin',
    heroClass: 'assassin',
    minLevel: 9,
    accent: '#ff82a9',
    bg: ['#4b1130', '#1c0714'],
    desc: 'Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát.',
    icon: 'heroes/dark-slasher/icon-phantom-reset.png',
  },
  {
    id: 'gale_arrow',
    name: 'Tiễn Nhanh',
    tag: 'Độc quyền · Marksman',
    heroClass: 'marksman',
    minLevel: 9,
    accent: '#c7ff73',
    bg: ['#224b18', '#0d210b'],
    desc: 'Tăng tốc độ mũi tên lên 1.150 đv/giây.',
    icon: 'heroes/penetrator/icon-gale-arrow.png',
  },
];

for (const hero of HERO_LIST) {
  for (const extra of hero.passives || []) {
    if (!passiveSkills.some(s => s.id === extra.id)) {
      passiveSkills.push({ heroClass: hero.id, minLevel: 9, ...extra });
    }
  }
}

const passiveMap = Object.fromEntries(passiveSkills.map(s => [s.id, s]));

function vigorBonus(heroClass) {
  return Math.round(heroClass.hp * 0.15) + 10;
}

function availablePassives(q) {
  const pf=q.profile
  if(pf.heroClass===druidHero&&!pf.lockedBranch&&pf.level>=3)return passiveSkills.filter(s=>s.heroClass==='druid'&&s.branch)
  return passiveSkills.filter(s =>
    !s.excludesBranches?.includes(pf.lockedBranch) &&
    !s.excludeHeroes?.includes(pf.heroClass.id) &&
    !has(q, s.id) && (!s.requires || has(q,s.requires)) &&
    (!s.specialization || !pf.skills.some(id=>passiveMap[id]?.specialization===s.specialization)) &&
    (!s.minLevel || q.profile.level >= s.minLevel) &&
    (!s.heroClass || heroClasses[s.heroClass] === (pf.activeForm?druidHero:pf.heroClass))
  );
}

const arrows = [];
const poisonSeeds = [];
const poisonSeedRadius = 32;
const poisonSeedArm = .35;
const poisonSeedLife = 2.5;
let poisonSeedPlayback=null;
const arrowSpeed = 950;
let arrowVolleySeq = 0;

function bowMuzzle(owner, angle) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const scale = bodyScale(owner);
  const forward = (Math.abs(dx) > .35 ? 28 : 16) * scale;
  const height = (30 - 10 * dy) * scale;
  const distToWall = arrowWallDistance({ x: owner.x, y: owner.y, dx, dy }, forward);
  const reach = Math.min(forward, Math.max(0, distToWall - 2));
  return {
    x: owner.x + dx * reach,
    y: owner.y + dy * reach,
    visualY: height,
  };
}

function bowLaneOffsets(owner, empowered) {
  const side = empowered && owner.tripleShotParallel;
  if (!side) return [0];
  return has(owner, 'penetrator_storm_volley') ? [-side, 0, side] : [-side, side];
}

function fireArrow(owner, move, spread=0, ambush=Boolean(owner.ambushArmed)) {
  if(move.pokerCard==="basic")encounterCue('deal',owner);else if(move.pokerCard==="diamond")encounterCue('diamond',owner);else if(move.pokerCard==="heart")encounterCue('heart',owner,.54,650);
  if(move.wind==='A3'&&!spread&&has(owner,'wind_song')){
    for(const angle of [-.35,.35])fireArrow(owner,{...move,damage:move.damage*.35},angle);
  }
  if(move.wind&&!move.cooldown&&has(owner,'wind_xuyen'))move={...move,pierce:true};
  const baseAngle = owner.a+spread;
  const canReturn = move.wind==='E'||(move.wind==='Q'&&has(owner,'wind_nghich'))||
    (move.crimsonSlash&&owner.profile.heroClass.id==='assassin'&&has(owner,'slasher_return_wave'));
  const comboStep = owner.act;
  const empowered = !move.cooldown && owner.tripleShots > 0;
  const bowBasic = owner.profile.heroClass.id === 'marksman' && !move.cooldown && !empowered && comboStep >= 2 && comboStep <= 4;
  const baseSpeed = owner.profile.heroClass.id === 'marksman' ? (has(owner, 'gale_arrow') ? 1150 : 830) : arrowSpeed;
  const speed = move.crimsonSlash ? 720 : baseSpeed * (empowered ? (owner.tripleShotSpeedMult || 1.25) : (move.speedMult || 1));
  let range = move.projectileRange;
  const muzzle = move.chip || move.firearm || move.crimsonSlash || move.blade ? {x:owner.x,y:owner.y,visualY:24} : bowMuzzle(owner, baseAngle);
  const dx = Math.cos(baseAngle), dy = Math.sin(baseAngle);
  const px = -dy, py = dx;
  const jade = owner.profile.heroClass===druidHero ? jadeArt.origin(owner,move,baseAngle) : null;
  const offsets = bowLaneOffsets(owner, empowered);
  const volley = offsets.length > 1 ? ++arrowVolleySeq : 0;

  for (const lateral of offsets) {
    const sx = muzzle.x + px * lateral;
    const sy = muzzle.y + py * lateral;
    arrows.push({
      owner, move, comboStep, bowBasic, jade, jadeId:jade?.id, sx, sy, angle: baseAngle, x: sx, y: sy,
      dx, dy, visualY: muzzle.visualY,
      speed, remaining: range, hits: new Set(),
      sourceAct: owner.act, ambush, actionToken: owner.contacts,
      wallHook: move.pullToDistance&&owner.profile.activeForm==='bear'&&has(owner,'druid_bear_wall')?owner.contacts:null,
      seedOnMiss: move === druidHero.skills[1] && has(owner, 'druid_poison_seed'),
      windLife:owner.profile.deaths,windStart:time,
      returnLife:canReturn?owner.profile.deaths:null,
      vine: !move.electricArrow && !move.projectileKind && (move.pullToDistance || move.status?.type === 'root' || move.status?.type === 'poison') ? {
        sx, sy, x: sx, y: sy, visualY: muzzle.visualY, trail: move.pullToDistance ? 'bear-skill1' : 'thorn', poison: move.status?.type === 'poison',
      } : null,
      empowered, volley, lateral, trail: [{ x: sx, y: sy }], trailFxAt: 0,
    });shortFlightStart(arrows[arrows.length-1]);
  }

  if(move.chip){jackpot.play(owner,'throw'+move.chip);return}
  if(move.firearm){pirateArt.fire(arrows[arrows.length-1]);return}
  if(move.wind){if(!spread)windArt.sound(owner,move.wind);return}
  if(move.blade){if(move.blade==="wave")swordArt.sound(owner,"wave");return}
  if (move.crimsonSlash) { sfxSlash(owner, move); return; }
  const isDruidProj = Boolean(!move.pokerCard && (move.projectileKind || move.pullToDistance || move.status));
  if (isDruidProj) {
    const castKind = move.pullToDistance
      ? 'pull'
      : move.projectileKind === 'poison_flask' || move.status?.type === 'poison'
        ? 'poison'
        : move.projectileKind === 'leaf'
          ? 'leaf'
          : 'root';
    vfxThornCast(jade?.x ?? muzzle.x, jade?.y ?? (muzzle.y - muzzle.visualY), baseAngle, castKind, move.projectileKind === 'poison_flask' ? 'flask' : castKind === 'leaf' && comboStep === 3 ? 'gold' : castKind,owner===p,owner);
  } else {
    if (move.electricArrow) {
      electricPulse(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,false,owner);
      sfxElectricArrow(owner.x,owner.y,'release',owner===p);
      return;
    }
    if (bowBasic) {
      bowBurst(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,comboStep-2,false,owner);
      sfxBowBasic(owner.x,owner.y,comboStep-2,false,owner===p);
      return;
    }
    if (!empowered) {
      const tier = move.kick ? 3 : comboStep === 4 ? 2 : comboStep === 3 ? 1 : 0;
      const color = move.kick ? '#7ce8ff' : comboStep === 4 ? '#ffda59' : comboStep === 3 ? '#c8ff6e' : '#e6f5b0';
      vfxMuzzle(muzzle.x, muzzle.y - muzzle.visualY + 28, baseAngle, color, tier,owner);
    }
  }

  if (empowered) {
    sfxTwinBow(owner.x,owner.y,'release',owner===p);
    for(const offset of offsets) twinFlash(muzzle.x+px*offset,muzzle.y-muzzle.visualY+py*offset,baseAngle,offset,false,owner);
    owner.tripleShots--;
    if (owner.tripleShots === 0) {
      owner.tripleShotsUntil = 0;
      const idx = owner.tripleShotSkillIndex;
      const skill = owner.profile.heroClass.skills[idx];
      if (skill) owner.profile.skillReady[idx] = time + skill.cooldown * (has(owner, 'haste') ? .82 : 1);
    }
    if (owner === p) refreshActiveHud();
  }
}

function arrowWallDistance(arrow, limit, closeCorners = true) {
  const { x, y, dx, dy } = arrow;
  let column = Math.floor(x / T), row = Math.floor(y / T);
  const stepX = Math.sign(dx), stepY = Math.sign(dy);
  const roundoff = 64 * Number.EPSILON * Math.max(T, Math.abs(x), Math.abs(y));
  const vx = Math.round(x / T), vy = Math.round(y / T);
  if (Math.abs(dx) > Number.EPSILON && Math.abs(dy) > Number.EPSILON && Math.abs(x - vx * T) <= roundoff && Math.abs(y - vy * T) <= roundoff) {
    column = vx - (stepX < 0 ? 1 : 0);
    row = vy - (stepY < 0 ? 1 : 0);
    if (closeCorners && !valid(column - stepX, row) && !valid(column, row - stepY)) return 0;
  }
  if (!valid(column, row)) return 0;

  const strideX = dx === 0 ? Infinity : T / Math.abs(dx);
  const strideY = dy === 0 ? Infinity : T / Math.abs(dy);
  let edgeX = dx === 0 ? Infinity : ((column + (dx > 0 ? 1 : 0)) * T - x) / dx;
  let edgeY = dy === 0 ? Infinity : ((row + (dy > 0 ? 1 : 0)) * T - y) / dy;

  while (Math.min(edgeX, edgeY) <= limit) {
    const edge = Math.min(edgeX, edgeY);
    const gap = Math.abs(edgeX - edgeY);
    const corner = gap <= roundoff;
    if (closeCorners && gap < 1e-7 && !valid(column + stepX, row) && !valid(column, row + stepY)) return edge;
    if (corner || edgeX === edge) {
      column += stepX;
      edgeX += strideX;
    }
    if (corner || edgeY === edge) {
      row += stepY;
      edgeY += strideY;
    }
    if (!valid(column, row)) return edge;
  }
  return Infinity;
}

function stoneWallAt(ray,d){
 if(!Number.isFinite(d))return null
 const x=ray.x+ray.dx*d,y=ray.y+ray.dy*d
 const col=Math.floor((x+ray.dx*1e-5)/T),row=Math.floor((y+ray.dy*1e-5)/T)
 return col>=left&&col<W-left&&row>=topRow&&row<H-topRow&&tiles[row*W+col]===6?{x,y}:null
}

function wallPullReach(q,angle,limit,visibleOnly=false){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 let stop=Infinity
 for(const x of [-18,18])for(const y of [-18,18]){
  stop=Math.min(stop,arrowWallDistance({x:q.x+x,y:q.y+y,dx,dy},limit,true))
 }
 const radius=29*bodyScale(q)
 const blockers=units.filter(o=>o!==q&&o.hp&&(!visibleOnly||visible(o,q))).map(o=>({x:o.x,y:o.y,r:29*bodyScale(o)}))
 for(const o of wild.targets())if(o.hp){
  if(o.id==='wild-boar'){
   const size=arenaBossSize[o.id],r=size.radius+radius,ux=Math.cos(o.a),uy=Math.sin(o.a),px=q.x-o.x,py=q.y-o.y
   let entry=0,exit=limit
   for(const [origin,velocity,half] of [[px*ux+py*uy,dx*ux+dy*uy,size.halfSegment],[-px*uy+py*ux,-dx*uy+dy*ux,r]]){
    if(Math.abs(velocity)<1e-12){
     if(Math.abs(origin)>half){entry=Infinity;break}
    }else{
     const a=(-half-origin)/velocity,b=(half-origin)/velocity
     entry=Math.max(entry,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
    }
   }
   if(entry<=exit)stop=Math.min(stop,entry)
   for(const k of [-size.halfSegment,size.halfSegment])blockers.push({x:o.x+ux*k,y:o.y+uy*k,r:size.radius})
  }else blockers.push(o)
 }
 for(const o of blockers){
  const x=o.x-q.x,y=o.y-q.y,r=o.r+radius
  const along=x*dx+y*dy,cross=x*dy-y*dx
  if(x*x+y*y<r*r&&along<=0)continue
  if(along<0||cross*cross>r*r)continue
  stop=Math.min(stop,Math.max(0,along-Math.sqrt(r*r-cross*cross)))
 }
 return Math.min(limit,Math.max(0,stop-1e-4))
}

function beginWallPull(arrow,wall,at){
 const q=arrow.owner,anchor=stoneWallAt(arrow,wall)
 if(!anchor||!arrow.wallHook||q.contacts!==arrow.wallHook||!q.hp||!has(q,'druid_bear_wall')||q.profile.activeForm!=='bear'||q.activeMove!==arrow.move||q.bearPull||q.rootUntil>at||q.stunUntil>at||q.shield>at)return
 const angle=aim(q,anchor),distance=wallPullReach(q,angle,dist(q,anchor))
 if(distance<=1e-4)return
 q.wallPull={anchor,angle,distance,travel:0,at,token:q.contacts}
 coreBurst('hook',q,anchor.x,anchor.y-bowMuzzle(q,angle).visualY)
}

function advanceWallPull(q,dt){
 const v=q.wallPull
 if(!q.hp||q.contacts!==v.token||q.profile.activeForm!=='bear'||!has(q,'druid_bear_wall')||q.bearPull||q.rootUntil>time||q.stunUntil>time||q.shield>time||!safe(q)){
  q.wallPull=null;return false
 }
 const u=clamp((time-v.at)/.25,0,1),wanted=v.distance*(1-(1-u)**1.5)-v.travel
 if(wanted>0){
  const allowed=wallPullReach(q,v.angle,wanted)
  const oldX=q.x,oldY=q.y
  q.x+=Math.cos(v.angle)*allowed;q.y+=Math.sin(v.angle)*allowed;v.travel+=allowed
  recordPoisonSeedMotion(q,oldX,oldY)
  if(allowed<wanted-1e-5)q.wallPull=null
 }
 if(u>=1)q.wallPull=null
 return true
}

function splashPath(origin, target) {
  const dx = target.x - origin.x, dy = target.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (!distance) return valid(Math.floor(origin.x / T), Math.floor(origin.y / T));
  return arrowWallDistance({ x: origin.x, y: origin.y, dx: dx / distance, dy: dy / distance }, distance, true) > distance;
}

function arrowEntry(arrow, zone) {
  const x = zone.x - arrow.x, y = zone.y - arrow.y;
  const along = x * arrow.dx + y * arrow.dy;
  const across = x * arrow.dy - y * arrow.dx;
  const radius = zone.r || 29 * bodyScale(zone);
  if (arrow.move.crimsonSlash) {
    const side = Math.max(0, Math.abs(across) - arrow.move.waveWidth);
    if (side > radius || along < -36 || (zone.x-arrow.sx)*arrow.dx+(zone.y-arrow.sy)*arrow.dy < 0 || !clearPath({x:arrow.sx,y:arrow.sy}, zone)) return Infinity;
    const bend = 36 * Math.min(1, Math.abs(across) / arrow.move.waveWidth) ** 2;
    const entry = Math.max(0, along + bend - Math.sqrt(radius * radius - side * side));
    return entry;
  }
  const halfW = arrow.move.hitboxHalfWidth || 0;
  const side = Math.max(0, Math.abs(across) - halfW);
  const reach = radius * radius - side * side;
  if (reach < 0) return Infinity;
  const chord = Math.sqrt(reach);
  const entry = Math.max(0, along - chord);
  return along + chord >= 0 ? entry : Infinity;
}

function arrowContacts(arrow, limit, before = null) {
  const contacts = [];
  const rounding = 32 * Number.EPSILON * Math.max(1, Math.abs(arrow.x), Math.abs(arrow.y), limit);
  for (const target of [...units,...wild.targets()]) {
    const state = before?.get(target) || target;
    if (target === arrow.owner || !state.hp || crater.held(target) || arrow.hits.has(target) || arrow.returning&&target.r) continue;


    const wait = state.inv && !(arrow.volley && state.volleyInv === arrow.volley) ? state.inv : 0;
    const skip = wait ? wait * arrow.speed : 0;
    if (skip > limit + rounding) continue;
    const ray = skip ? { ...arrow, x: arrow.x + arrow.dx * skip, y: arrow.y + arrow.dy * skip } : arrow;
    let entry = skip + arrowEntry(ray, target);
    if (target.id==='mushroom-king'||target.id==='fruit-tree') for(const zone of wild.hitZones(target).slice(1)){
      const zoneEntry = skip + arrowEntry(ray, zone);
      if (zoneEntry < entry && zoneEntry <= limit && safe(zone) && clearPath(arrow,target)) entry = zoneEntry;
    }

    if (entry <= limit + rounding) contacts.push({ target, entry: Math.min(entry, limit), invExpired: wait > 0 });
  }
  return contacts.sort((a, b) => a.entry - b.entry);
}

function druidStatus(src, target, move, seedPlaced = false, at = time) {
  if(crater.held(target))return;
  const immuneCc = controlImmuneAt(target,at);
  if (move.pullToDistance && target.hp && !immuneCc) {
    vfxPull(src, target);
    const distance = jackpot.resist(target,Math.max(0, dist(src, target) - move.pullToDistance),'pull');
    target.bearPull = distance ? {src, stop:dist(src,target)-distance, left:.25, distance} : null;
    target.v = 0;
  }
  const s = move.status;
  if (!s || !target.hp) return;
  if (s.type === 'root' && !immuneCc) { markDuel(src,target); target.rootUntil = time + jackpot.resist(target,s.duration,'root'); }
  if (s.type === 'poison' && !pokerSpadeImmune(target, at)) {
    const extra = src.profile.skills.reduce((n,id)=>n+(passiveMap[id]?.poisonTicksExtra||0),0);
    (target.venom ??= []).push({ profile: src.profile, next: time + 1, left: jackpot.resist(target,s.duration+extra,'poison'), status: s, seedPlaced });
    venomFx('sting',target.x,target.y-26,30,target);
  }
}

function poisonSeedValid(seed) {
  return valid(Math.floor(seed.x/T),Math.floor(seed.y/T));
}

function poisonSeedEnd(owner, angle, move) {
  const muzzle=bowMuzzle(owner,angle), dx=Math.cos(angle),dy=Math.sin(angle);
  if(arrowWallDistance({...muzzle,dx,dy},move.projectileRange)<=move.projectileRange)return null;
  const end={x:muzzle.x+dx*move.projectileRange,y:muzzle.y+dy*move.projectileRange};
  return poisonSeedValid(end)?end:null;
}

function plantPoisonSeed(arrow,distance,at) {
  const seed={owner:arrow.owner,x:arrow.x+arrow.dx*distance,y:arrow.y+arrow.dy*distance,armedAt:at+poisonSeedArm,expiresAt:at+poisonSeedLife,move:arrow.move};
  if(!poisonSeedValid(seed))return;
  const previous=poisonSeeds.findIndex(s=>s.owner===seed.owner);
  if(previous>=0)poisonSeeds[previous]=seed;
  else poisonSeeds.push(seed);
}

function beginPoisonSeedMotion(start,end) {
  poisonSeedPlayback=poisonSeeds.length?{start,end,tracks:new Map(units.map(q=>[q,{x:q.x,y:q.y,hp:q.hp,inv:q.inv,parts:[],distance:0}]))}:null;
}

function recordPoisonSeedMotion(q,x,y) {
  const track=poisonSeedPlayback?.tracks.get(q);
  if(!track)return;
  const distance=Math.hypot(q.x-x,q.y-y);
  if(!distance)return;
  track.parts.push({x,y,endX:q.x,endY:q.y,hp:q.hp,inv:q.inv,distance});
  track.distance+=distance;
}

function poisonSeedPoint(seed,point,at) {
  return at+1e-9>=seed.armedAt&&at<seed.expiresAt&&dist(seed,point)<=poisonSeedRadius+1e-7&&safe(point)&&splashPath(seed,point)?at:Infinity;
}

function poisonSeedSegment(seed,part,start,end,eligibleAt) {
  const dt=end-start;
  if(dt<=0||!part.hp||part.inv)return Infinity;
  const lo=Math.max(0,(seed.armedAt-start)/dt,(eligibleAt-start)/dt);
  const hi=Math.min(1,(seed.expiresAt-start)/dt);
  if(lo>hi||hi<0||lo>1)return Infinity;
  const dx=part.endX-part.x,dy=part.endY-part.y,x=part.x-seed.x,y=part.y-seed.y;
  const a=dx*dx+dy*dy,b=x*dx+y*dy,c=x*x+y*y-poisonSeedRadius**2;
  let u=lo;
  if((x+dx*lo)**2+(y+dy*lo)**2>poisonSeedRadius**2){
    const discriminant=b*b-a*c;
    if(!a||discriminant<0)return Infinity;
    u=Math.max(lo,(-b-Math.sqrt(discriminant))/a);
    if(u>(-b+Math.sqrt(discriminant))/a||u>hi)return Infinity;
  }
  return poisonSeedPoint(seed,{x:part.x+u*dx,y:part.y+u*dy},start+u*dt);
}

function poisonSeedEntry(seed,q,track,start,end) {
  if(q===seed.owner||!track?.hp||crater.held(q))return Infinity;
  const dt=end-start;
  if(dt>0){
    if(!track.inv){
      const at=poisonSeedPoint(seed,track,start);
      if(Number.isFinite(at))return at;
    }
    let traveled=0;
    for(const part of track.parts){
      const t0=start+dt*traveled/track.distance;
      traveled+=part.distance;
      const t1=start+dt*traveled/track.distance;
      const at=poisonSeedSegment(seed,part,t0,t1,start+track.inv);
      if(Number.isFinite(at))return at;
    }
    if(!track.parts.length&&q.hp&&!q.inv&&q.x===track.x&&q.y===track.y){
      const at=Math.max(start+track.inv,seed.armedAt,start);
      if(at<=end)return poisonSeedPoint(seed,q,at);
    }
  }
  return q.hp&&!q.inv?poisonSeedPoint(seed,q,end):Infinity;
}

function finishPoisonSeedMotion() {
  const playback=poisonSeedPlayback;
  poisonSeedPlayback=null;
  if(!poisonSeeds.length)return;
  const events=[];
  if(playback)for(const seed of poisonSeeds){
    const {start,end,tracks}=playback;
    if(!poisonSeedValid(seed)||seed.armedAt>end||seed.expiresAt<start)continue;
    let entrant=null,entry=Infinity;
    for(const q of units){
      const at=poisonSeedEntry(seed,q,tracks.get(q),start,end);
      if(at<entry){entry=at;entrant=q}
    }
    if(entrant)events.push({seed,entrant,entry});
  }
  events.sort((a,b)=>a.entry-b.entry);
  for(const {seed,entrant} of events){
    druidStatus(seed.owner,entrant,seed.move,true);
    poisonSeeds.splice(poisonSeeds.indexOf(seed),1);
  }
  for(let i=poisonSeeds.length-1;i>=0;i--)if(!poisonSeedValid(poisonSeeds[i])||time>=poisonSeeds[i].expiresAt)poisonSeeds.splice(i,1);
}

const comboPullVictims=new WeakMap()
function beginComboPull(src,target,token,at){
 if(!src.hp||!target.hp||crater.held(target)||crater.held(src)||src===target||target.bearPull||!clearPath(src,target))return false
 let victims=comboPullVictims.get(token)
 if(!victims){victims=new WeakSet();comboPullVictims.set(token,victims)}
 if(victims.has(target))return true
 victims.add(target)
 target.comboPull={src,at,travel:0,distance:has(target,'resolve')?25.2:36}
 return true
}
function advanceComboPull(target){
 const pull=target.comboPull
 if(!pull)return
 const src=pull.src
 if(!target.hp||!src.hp||crater.held(target)||crater.held(src)||!units.includes(src)||target.bearPull||controlImmuneAt(target,time)||!clearPath(src,target)){
  target.comboPull=null;return
 }
 const u=clamp((time-pull.at)/.18,0,1),wanted=pull.distance*u-pull.travel,gap=dist(src,target)-29*(bodyScale(src)+bodyScale(target))
 if(gap<=1e-4){target.comboPull=null;return}
 if(wanted>0){
  const angle=aim(target,src),step=wallPullReach(target,angle,Math.min(wanted,gap)),oldX=target.x,oldY=target.y
  target.x+=Math.cos(angle)*step;target.y+=Math.sin(angle)*step;pull.travel+=step
  recordPoisonSeedMotion(target,oldX,oldY)
  if(step<Math.min(wanted,gap)-1e-4)target.comboPull=null
 }
 if(u>=1)target.comboPull=null
}

function advanceBearPull(target,dt) {
  const pull=target.bearPull;
  if (!pull) return;
  const {src,stop,left,distance}=pull;
  if (!target.hp || !src.hp || crater.held(target) || crater.held(src) || target.act===8 || target.activeMove?.unstoppable || !clearPath(src,target)) {
    target.bearPull=null;
    return;
  }
  const gap=dist(src,target)-stop;
  const fraction=Math.min(1,dt/left);
  const step=Math.min(gap,distance*(1-(1-fraction)**1.5));
  if (step>0) shift(target,aim(src,target),-step);
  pull.distance-=step;
  pull.left-=dt;
  if (step>=gap || pull.left<1e-6) target.bearPull=null;
}

function returnOwnerAlive(arrow){
  const q=arrow.owner;
  return Boolean(q.hp&&units.includes(q)&&q.profile.deaths===arrow.returnLife);
}

function steerReturningWave(arrow){
  arrow.returnDistance=returnOwnerAlive(arrow)?dist(arrow,arrow.owner):0;
  if(arrow.returnDistance>1e-7){
    arrow.sx=arrow.x;
    arrow.sy=arrow.y;
    arrow.angle=aim(arrow,arrow.owner);
    arrow.dx=Math.cos(arrow.angle);
    arrow.dy=Math.sin(arrow.angle);
  }
  arrow.returnAimReady=true;
}

function arrowTravel(arrow,dt){
  return Math.min(arrow.speed*dt,arrow.remaining,arrow.returning?arrow.returnDistance:Infinity);
}

function projectileWall(arrow,travel){
  const turnaround=arrow.returnLife!=null&&!arrow.returning&&travel>=arrow.remaining-1e-7;
  const wall=arrowWallDistance(arrow,travel+(turnaround?1e-7:0));
  return turnaround&&wall<=travel+1e-7?Math.min(wall,travel):wall;
}

function returnWaveSlice(dt){
  for(const arrow of arrows){
    if(arrow.returnLife==null)continue;
    if(arrow.returning)steerReturningWave(arrow);
    const d=Math.min(arrow.remaining,arrow.returning?arrow.returnDistance:Infinity);
    if(d>1e-7)dt=Math.min(dt,d/arrow.speed);
  }
  return dt;
}

function turnCrimsonWave(arrow,travel){
  if(arrow.returning||arrow.returnLife==null||!returnOwnerAlive(arrow))return false;
  arrow.x+=arrow.dx*travel;
  arrow.y+=arrow.dy*travel;
  const move=arrow.move;
  arrow.move=move.wind?{...move,windBack:true,kick:move.wind==="Q"?move.kick*.5:move.kick}:{...move,damage:move.damage*.5,basicDamageMult:move.basicDamageMult?move.basicDamageMult*.5:undefined,kick:0,executeBonus:0};
  arrow.returning=true;
  arrow.remaining=move.projectileRange*(move.wind?2:1);
  arrow.hits=new Set();
  arrow.ambush=false;
  arrow.trail=[{x:arrow.x,y:arrow.y}];
  steerReturningWave(arrow);
  return arrow.returnDistance>1e-7;
}

function arrowEventTimes(dt) {
  const times = [];
  for (const target of units) {
    if (!target.hp) continue;
    if(target.venom||target.bleed)for (const {v} of dotInstances(target)) {
      if (v.next <= time + dt) times.push(Math.max(0, v.next - time));
    }
  }
  for (const arrow of arrows) {
    const travel = arrowTravel(arrow,dt);
    if(arrow.returning&&travel<=1e-7)continue;
    const wall = projectileWall(arrow,travel);
    const limit = Math.min(travel, wall);
    const contacts = arrowContacts(arrow, limit);
    if (arrow.move.projectileKind === 'poison_flask') {
      if (contacts.length || wall <= travel || arrow.remaining <= travel) {
        times.push((contacts[0]?.entry ?? limit) / arrow.speed);
      }
      continue;
    }
    if(arrow.wallHook&&wall<=travel&&!contacts.some(v=>v.entry<wall))times.push(wall/arrow.speed);
    const pierce = arrow.move.pierce || arrow.move.crimsonSlash || (arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'));
    for (const { entry } of contacts) {
      if (entry >= wall) break;
      times.push(entry / arrow.speed);
      if (!pierce) break;
    }
  }
  return times;
}

function advanceArrows(dt, batch = null) {
  windArt.tick();
  for (const target of units){advanceBearPull(target,dt);advanceComboPull(target)}
  for(const arrow of arrows)if(arrow.returning&&!arrow.returnAimReady)steerReturningWave(arrow);
  const exact = at => batch && Math.abs(at - batch.at) <= CONTACT_EPS;
  const contactState = (target, at, angle) => {
    const prior = exact(at) && batch.before.get(target);
    return prior ? {...prior, angle} : null;
  };
  const preContacts = batch ? new Map(arrows.map(a => {
    const travel = arrowTravel(a,dt);
    return [a, a.returning&&travel<=1e-7?[]:arrowContacts(a, Math.min(travel, projectileWall(a,travel)), batch.before)];
  })) : null;
  const contactsFor = (arrow, limit) => {
    const live = arrowContacts(arrow, limit);
    if (!preContacts?.has(arrow)) return live;
    const saved = preContacts.get(arrow).filter(v => v.entry <= limit && exact(v.entry / arrow.speed) && batch.before.has(v.target));


    return saved.concat(live.filter(v => (!exact(v.entry / arrow.speed) || !batch.before.has(v.target)) && !saved.some(s => s.target === v.target))).sort((a,b)=>a.entry-b.entry);
  };
  for (const target of units) {
    if(!target.hp||(!target.venom&&!target.bleed))continue;
    const due=dotInstances(target).filter(({v})=>v.next<=time).sort((a,b)=>a.v.next-b.v.next);
    for (const {key,v} of due) {
      if(!target.hp)break;
      const contact = contactState(target, Math.max(0, v.next - (batch?.start ?? time - dt)), 0);
      if (!(contact ? contact.hp : target.hp)) continue;
      const owner = units.find(u => u.profile === v.profile);
      if (owner && hit(owner, target, { tick: true, dotKind: key, kick: 0, damage: Math.min(1,v.left)*(v.status.flatPerSec + maxHp(target) * (v.status.maxHpPctPerSec || 0)) }, false, true, contact ? batch.rewards : null, 2, 0, false, 0, contact, owner.contacts, v.next) && contact) batch.affected.add(target);
      v.next++;
      v.left--;
    }
    for(const key of ['venom','bleed'])if(target[key]){
      target[key]=target.hp?target[key].filter(v=>v.left>0):null;
      if(target[key]&&!target[key].length)target[key]=null;
    }
  }
  for (let i = 0; i < arrows.length;) {
    const arrow = arrows[i];
    const returnLive=!arrow.returning||returnOwnerAlive(arrow);
    const returnTrade=arrow.returning&&!returnLive&&batch?.affected.has(arrow.owner)&&batch.before.get(arrow.owner)?.hp;
    if(arrow.returning&&(!returnLive&&!returnTrade||arrow.returnDistance<=1e-7)){arrows.splice(i,1);continue}
    const travel = arrowTravel(arrow,dt);
    const wall = projectileWall(arrow,travel);
    let stopped = wall <= travel;
    const limit = Math.min(travel, wall);

    if (arrow.move.projectileKind === 'poison_flask') {
      const contact = contactsFor(arrow, limit)[0];
      if (contact || stopped || limit >= arrow.remaining) {
        const impact = (contact?.entry ?? limit) / arrow.speed;
        const d = Math.max(0, (contact?.entry ?? limit) - .01);
        const origin = { x: arrow.x + d * arrow.dx, y: arrow.y + d * arrow.dy };
        for (const o of units) {
          const prior = contactState(o, impact, arrow.angle);
          const state = prior || o;
          if (o === arrow.owner || !state.hp || state.inv > impact + 1e-12 || dist(origin, o) > arrow.move.splashRadius || !splashPath(origin, o)) continue;
          const checked = prior || (state.inv ? { angle: arrow.angle } : null);
          if (hit(arrow.owner, o, arrow.move, false, true, prior ? batch.rewards : null, 4, arrow.angle, arrow.ambush, 0, checked, arrow.actionToken, time-dt+impact)) {
            if (prior) batch.affected.add(o);
            druidStatus(arrow.owner, o, arrow.move,false,time-dt+impact);
          }
        }
        for(const o of wild.targets())if(wild.hitZones(o).some(z=>dist(origin,z)<=z.r+arrow.move.splashRadius&&(o.id!=='fruit-tree'||z===o||safe(z)&&splashPath(origin,z)))&&splashPath(origin,o))wild.damage(o,arrow.owner)
        if(arrow.jade){
          jadeArt.impact(2,origin.x,origin.y,arrow.angle,arrow.owner);
          sfxPoisonSplash(origin.x,origin.y,nearPlayer(origin.x,origin.y,220));
        }else vfxPoisonSplash(origin.x, origin.y, arrow.move.splashRadius);
        shortFlightEnd(arrow,d,time-dt+impact);
        arrows.splice(i, 1);
        continue;
      }
    }
    let endDistance = limit;
    if (limit > 0) {
      for (const { target, entry, invExpired } of contactsFor(arrow, limit)) {
        if (entry >= wall) break;
        if(target.r){
          wild.damage(target,arrow.owner);arrow.hits.add(target)
          if(arrow.move.wind&&!arrow.move.cooldown){if(arrow.move.pierce&&arrow.hits.size===1){arrow.move={...arrow.move,pierce:false,damage:arrow.move.damage*.6};continue}}
          if(arrow.move.pierce||arrow.move.crimsonSlash||arrow.empowered&&has(arrow.owner,'penetrator_storm_volley'))continue
          endDistance=entry;stopped=true;break
        }
        const prior = contactState(target, entry / arrow.speed, arrow.angle);
        if(returnTrade&&!prior)continue;
        if(blockStrike(arrow.owner,target,arrow.move,arrow.sourceAct??arrow.move.act??2,arrow.angle+Math.PI,arrow.actionToken,false,prior)){
          if(arrow.move.wind==="E"){arrow.hits.add(target);continue}
          endDistance=entry;stopped=true;break
        }
        if (prior && !target.hp) {
          arrow.hits.add(target);
          if (arrow.move.pierce || arrow.move.crimsonSlash || (arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'))) continue;
          endDistance=entry;stopped=true;break;
        }
        const checked = prior || (invExpired ? { angle: arrow.angle } : null);
        if (!hit(arrow.owner, target, arrow.move, arrow.move.wind==="Q"||Boolean(arrow.move.crimsonSlash)&&!arrow.returning, !arrow.move.kick, prior ? batch.rewards : null, arrow.sourceAct ?? arrow.move.act ?? 2, arrow.angle, arrow.ambush, arrow.volley, checked, arrow.actionToken, time-dt+entry/arrow.speed)) continue;
        if (prior) batch.affected.add(target);
        if(arrow.move.wind){
          arrow.hits.add(target);
          windArt.impact(arrow,target);
          if(arrow.move.wind==="E")arrow.move={...arrow.move,damage:arrow.move.damage*.8,basicDamageMult:arrow.move.basicDamageMult*.8};
          if(arrow.move.pierce){
            if(!arrow.move.cooldown)arrow.move={...arrow.move,pierce:false,damage:arrow.move.damage*.6};
            continue
          }
          stopped=true;endDistance=entry;break
        }
        if (arrow.move.crimsonSlash) { arrow.hits.add(target); continue; }
        if (arrow.move.chip) {jackpot.play(arrow.owner,'impact'+arrow.move.chip)} else if (arrow.move.pokerCard) {
          pokerManArt.cardImpact(arrow.x + arrow.dx * entry, arrow.y + arrow.dy * entry - arrow.visualY, arrow.angle, arrow.move, arrow.owner);
        } else if (arrow.bowBasic || arrow.move.electricArrow || arrow.empowered) {
          const lateral = clamp((target.y-arrow.y)*arrow.dx-(target.x-arrow.x)*arrow.dy, -(arrow.move.hitboxHalfWidth||0), arrow.move.hitboxHalfWidth||0);
          const x = arrow.x + arrow.dx*entry - arrow.dy*lateral;
          const y = arrow.y + arrow.dy*entry + arrow.dx*lateral - arrow.visualY;
          if (arrow.bowBasic) bowBurst(x,y,arrow.angle,arrow.comboStep-2,true,arrow.owner);
          else if (arrow.move.electricArrow) electricPulse(x,y,arrow.angle,true,arrow.owner);
          else twinFlash(x,y,arrow.angle,arrow.lateral,true,arrow.owner);
        } else if (arrow.move.kick) vfxWindPush(target.x, target.y, arrow.angle,arrow.owner);
        else if (!arrow.move.blade && arrow.comboStep === 4 && !arrow.vine && !arrow.move.projectileKind) vfxArrowImpact(target.x, target.y, arrow.angle, 'heavy',arrow.owner);
        else if (arrow.move.projectileKind === 'leaf') vfxArrowImpact(target.x, target.y, arrow.angle, 'leaf',arrow.owner);
        if (arrow.move.projectileKind==='leaf'||arrow.vine&&!arrow.move.pullToDistance) {
          const kind=arrow.vine ? arrow.vine.poison?'poison':'root' : arrow.comboStep===3?'gold':'leaf';
          if(arrow.jade)jadeArt.impact(arrow.jade.id,target.x,target.y,arrow.angle,arrow.owner);
          else if(kind!=='poison')groveBurst(target.x,target.y-29,kind,arrow.angle,44);
        }
        druidStatus(arrow.owner, target, arrow.move,false,time-dt+entry/arrow.speed);
        arrow.hits.add(target);
        if (!arrow.move.pierce && !(arrow.empowered && has(arrow.owner, 'penetrator_storm_volley'))) {
          endDistance = entry;
          stopped = true;
          break;
        }
      }
    }

    if(arrow.move.wind==="E"&&!arrow.returning&&wall<=travel){
      const beforeWall=Math.max(0,wall-.01);
      if(turnCrimsonWave(arrow,beforeWall))i++;
      else arrows.splice(i,1);
      continue
    }
    if(arrow.move.wind==="Q")windArt.path(arrow);
    const wallHooked=arrow.wallHook&&wall<=travel&&endDistance===wall&&!arrow.hits.size;
    if(wallHooked)beginWallPull(arrow,wall,time-dt+wall/arrow.speed);
    const isBow = arrow.bowBasic || arrow.move.electricArrow || arrow.empowered;
    const bowWall = isBow && wall <= travel && endDistance === wall;
    if (wall <= travel && (!stopped || arrow.hits.size === 0)) {
      if (arrow.move.pokerCard) pokerManArt.cardImpact(arrow.x + arrow.dx * wall, arrow.y + arrow.dy * wall - arrow.visualY, arrow.angle, arrow.move, arrow.owner);
      else vfxArrowWall(arrow.x + arrow.dx * wall, arrow.y + arrow.dy * wall, arrow.angle, arrow.move.crimsonSlash ? '#ff2358' : arrow.move.kick ? '#7ce8ff' : '#d5eeae', isBow ? arrow.visualY : undefined, !isBow || bowWall,arrow.owner);
    }

    if(arrow.seedOnMiss&&!stopped&&arrow.hits.size===0&&arrow.remaining<=limit)plantPoisonSeed(arrow,limit,time-dt+limit/arrow.speed);
    arrow.remaining -= limit;
    if (isBow && ((!stopped && arrow.remaining <= 0) || (bowWall && arrow.hits.size))) {
      const color = arrow.move.electricArrow ? '#9af7ff' : arrow.empowered ? twinColor(arrow.lateral) : ['#6bffcf','#caff55','#ffab31'][arrow.comboStep-2];
      pushCapped(vfxSlashes,{style:'spentArrow',x:arrow.x+arrow.dx*limit,y:arrow.y+arrow.dy*limit-arrow.visualY,angle:arrow.angle,color,age:0,life:.085},VFX_LIMITS.slashes);
    }
    const exhausted=arrow.remaining<=(arrow.returnLife!=null?1e-7:0);
    const arrived=arrow.returning&&limit>=arrow.returnDistance-1e-7;
    if(!stopped&&exhausted&&turnCrimsonWave(arrow,limit)){i++;continue}
    if (stopped || exhausted || arrived || !returnLive) {
      shortFlightEnd(arrow,endDistance,time-dt+endDistance/arrow.speed);
      if(arrow.move.firearm)pirateArt.stop(arrow,endDistance,stopped)
      if(arrow.move.wind==="E"&&arrived&&!stopped&&returnLive&&has(arrow.owner,"wind_thuan"))arrow.owner.tailwindUntil=time+2;
      if(arrow.move.blade==="throw"&&!swordTarget(arrow.owner))swordArt.sound(arrow.owner,"e-return")
      if (!arrow.jade && arrow.vine && !(arrow.move.pullToDistance && (arrow.hits.size||wallHooked&&arrow.owner.wallPull?.token===arrow.wallHook))) bursts.push({ ...arrow.vine, x: arrow.x + endDistance * arrow.dx, y: arrow.y + endDistance * arrow.dy, t: time });
      arrows.splice(i, 1);
    } else {
      arrow.x += arrow.dx * limit;
      arrow.y += arrow.dy * limit;
      if(arrow.returning)arrow.returnAimReady=false;
      arrow.trail.push({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 7) arrow.trail.shift();
      arrow.trailFxAt -= dt;
      if (!arrow.jade && arrow.trailFxAt <= 0 && arrow.move.projectileKind) {
        if (arrow.move.projectileKind === 'poison_flask') {
          spawnParticle({
            x: arrow.x + (visualRandom() - 0.5) * 8,
            y: arrow.y - (arrow.visualY ?? 28),
            vx: -arrow.dx * 25,
            vy: -25 - visualRandom() * 20,
            size: 5,
            endSize: 1,
            color: visualRandom() < 0.5 ? '#a8ff4f' : '#cc75ff',
            alpha: 0.72,
            life: 0.28,
            glow: true,
          });
          arrow.trailFxAt = 0.04;
        } else if (arrow.move.projectileKind === 'leaf') {
          spawnParticle({
            x: arrow.x,
            y: arrow.y - (arrow.visualY ?? 28),
            vx: -arrow.dx * 20 + (visualRandom() - 0.5) * 28,
            vy: 15 + (visualRandom() - 0.5) * 24,
            size: 2.6,
            color: arrow.comboStep === 3 ? '#d8ff70' : '#7ef058',
            alpha: 0.75,
            life: 0.22,
            shape: 'diamond',
          });
          arrow.trailFxAt = 0.05;
        }
      }
      i++;
    }
  }
}

const jackpot=(()=>{
 const active=q=>q?.profile?.heroClass===jackpotHero;
 const {min,max}=Math;
 const names=['shield','banana-peel','magnet','sword','giant-mushroom','morph-charm','chicken','bomb'];
 const labels=['Khiên','Vỏ chuối','Nam châm','Kiếm','Nấm khổng lồ','Bùa biến hình','Đùi gà','Bom'];
 function play(q,key){if(key==='E-slot')emitPrivate(q,'heroSound',{key});else emitEvent('heroSound',q,q,{key})}
  function readyE(q){return !q.spin777&&q.profile.skillReady[1]<=time}
 function cast(q,a){
  if(!readyE(q)||q.act===7||q.act===6)return false
  if(!q.win777){
   q.spin777={at:time,id:rollJackpot(q)}
   q.show777=q.spin777
   play(q,'E-slot')
   return true
  }
  if(q.act!==1)return false
  const id=q.win777
  wild.reveal(q)
  if(id==='chicken'){
   const old=q.hp
   applyRecovery(q,min(maxHp(q),old+Math.round(maxHp(q)*.45*(has(q,'forager')?1.25:1))))
   vfxHeal(q,q.hp-old,false)
   buff(q,id)
  }else if(id==='magnet'){q.magnet=time+10;wild.itemCue(q,id);buff(q,id)}
  else if(id==='bomb'){wild.itemCue(q,'chip');items.push({x:q.x,y:q.y,kind:3,owner:q,air:true,age:0,angle:a,flight:.85,speed:330,boost:true,fromSkill:true})}
  else wild.use(q,a,id)
  q.win777=null
  q.profile.skillReady[1]=time+effectiveSkillCooldown(q,jackpotHero.skills[1])
  return true
 }
 function tick(){
  for(const q of units)if(active(q)){
   if(!q.hp){q.spin777=q.win777=q.show777=q.guard777=q.buff777=null;continue}
   if(q.spin777&&time>=q.spin777.at+2.2){q.win777=q.spin777.id;q.spin777=null}
  }
 }
 function shown(q,sk){
  if(!q.win777)return sk
  const i=names.indexOf(q.win777)
  return {...sk,name:labels[i],icon:'assets/arena/'+q.win777+'.png',hint:'Dùng '+labels[i]+' cường hóa.'}
 }
 function absorb(q){
  if(!active(q)||!q.disguise)return false
  wild.reveal(q)
  spawnFloat(q.x,q.y-80,'−0 HP','#baff91',18,58,.6)
  return true
 }
 function resist(q,d,kind){
  if(!active(q))return d
  if(!q.guard777||time-q.guard777.at>.32)q.guard777={at:time,kind}
  return d*.5
 }
 function buff(q,id){if(active(q)){wild.itemCue(q,'chip');q.buff777={at:time,id,a:q.a}}}

 return {active,readyE,cast,tick,shown,absorb,resist,buff,play,reset:noop,explode:m=>emitEvent('jackpotExplosion',m)}
})()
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
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),att=[moves.swing,moves.backhand,moves.upper];

const skillList=passiveSkills;
const spinMove={duration:1.50,windup:0,sweep:1.5,damage:36,range:63.375,kick:105}
const dirRow=[6,7,0,1,2,3,4,5]
const makeProfile=(heroClass=heroClasses.frontliner)=>({level:1,xp:0,reserveXp:0,skills:[],heroClass,skillReady:heroClass.skills.map(()=>0),kills:0,deaths:0,assists:0})
let profiles=[makeProfile(),makeProfile()],choosing=false,noticeUntil=0,ready=false
const skillCount=pf=>Math.min(5,Math.floor(pf.level/3))
const has=(q,id)=>q.profile.skills.includes(id)
const bodyScale=q=>(q.large>time?1.6:1)*(1+Math.min(.60,.05*Math.max(0,q.profile.kills/Math.max(1,q.profile.deaths)-1)))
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
const maxHp=q=>baseLevelHp(q.profile)+(has(q,'vigor')?vigorBonus(q.profile.heroClass):0)
const armorSpecializationMult=(q,projectile)=>has(q,'ranged_mail')?(projectile?.72:1):has(q,'duel_mail')?(projectile?1:.72):1
const maxStamina=q=>q.profile.heroClass===pokerManHero?(pokerIsRanged(q)?3:4):q.profile.heroClass.stamina
const dotHpColors={venom:'#2b8b23',bleed:'#a8183e'}
function dotInstances(q){
 const out=[]
 if(q.venom)for(const v of q.venom)if(v.left>0)out.push({key:'venom',v})
 if(q.bleed)for(const v of q.bleed)if(v.left>0)out.push({key:'bleed',v})
 return out
}
function pendingDotHealth(q){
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
function notify(s){if(p)emitPrivate(p,'notice',{text:String(s).slice(0,200)})}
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
let foliage
const kdaPoints=q=>(q.profile.kills+(q.profile.assists||0))/Math.max(1,q.profile.deaths);
const compareFighters=(a,b)=>b.profile.kills-a.profile.kills||kdaPoints(b)-kdaPoints(a);
const rankPlace=q=>1+units.filter(v=>compareFighters(v,q)<0).length;
const fighterName=q=>options.names?.[units.indexOf(q)]??(ctrl(q)?'Player '+(units.indexOf(q)+1):'Bot '+units.indexOf(q));
const leads=q=>q.profile.kills>0&&units.every(v=>v===q||compareFighters(q,v)<0)
const ASSIST_WINDOW=10;
const spinRank=q=>q===p?previewRank:0;
const spinScale=q=>[1,1,1.10,1.25][spinRank(q)];
const spinTouches=(q,o)=>dist(q,o)<=spinMove.range*spinScale(q)*bodyScale(q)+29*bodyScale(o);
function spinAngle(q,t){return q.a+Math.PI*6*clamp((t-spinMove.windup)/spinMove.sweep,0,1)}
function spinContactMove(q,first,lap){
 return {...spinMove,spinLap:lap,spinToken:q.contacts,spinPull:first&&lap===0&&q.profile.heroClass.id==='frontliner'&&q.activeMove?.act===8&&has(q,'jungle_spin_pull'),basicDamageMult:1.05,damage:[12,12,14,18][spinRank(q)],kick:first?spinMove.kick:0}
}
let clashRedirectedLaps=null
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

function placeEntrants(){
 const pool=[],hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell));
 if(matchMode==='practice'&&units.length){
  const cx=Math.floor(W/2),cy=Math.floor(H/2);
  for(let y=Math.max(0,cy-3);y<=Math.min(H-1,cy+3);y++)for(let x=Math.max(0,cx-4);x<=Math.min(W-1,cx+4);x++)tiles[y*W+x]=0;
  mapTerrain();
  for(let i=items.length-1;i>=0;i--)if(Math.abs(items[i].x-(cx+.5)*T)<360&&Math.abs(items[i].y-(cy+.5)*T)<260)items.splice(i,1);
  const start=center(cy*W+cx);
  Object.assign(units[0],start,{a:0});
  const fixed=[[170,0],[235,-88],[235,88]];
  const placed=[units[0]];
  for(let idx=1;idx<units.length;idx++){
   const q=units[idx];
   if(idx<=fixed.length){
    Object.assign(q,{x:start.x+fixed[idx-1][0],y:start.y+fixed[idx-1][1],a:Math.PI});
    bound(q);placed.push(q);continue;
   }
   let pos=null;
   for(let tries=0;tries<80;tries++){
    const ang=simulationRandom()*Math.PI*2,rad=280+simulationRandom()*140;
    const cand={x:start.x+Math.cos(ang)*rad,y:start.y+Math.sin(ang)*rad};
    if(!safe(cand)||placed.some(o=>dist(o,cand)<72))continue;
    pos=cand;break;
   }
   if(!pos)for(let i=0;i<tiles.length;i++)if(tiles[i]<5&&valid(i%W,Math.floor(i/W))){const cand=center(i);if(safe(cand)&&placed.every(o=>dist(o,cand)>=72)){pos=cand;break}}
   if(pos){Object.assign(q,pos,{a:Math.PI});bound(q);placed.push(q)}
  }
  return;
 }
 for(let i=0;i<tiles.length;i++)if(tiles[i]<5&&!hazards.has(i)&&valid(i%W,Math.floor(i/W)))pool.push(i);
 for(let i=pool.length-1;i>0;i--){const j=rnd(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 const placed=[];
 for(let uIdx=0;uIdx<units.length;uIdx++){
  const q=units[uIdx];
  let pick=-1;
  if(uIdx>0){
   for(let k=0;k<pool.length;k++){
    const pos=center(pool[k]);
    if(!safe(pos))continue;
    if(placed.every(o=>dist(o,pos)>=(o===units[0]?440:220))){pick=k;break}
   }
  }
  if(pick<0){
   for(let k=0;k<pool.length;k++){
    const pos=center(pool[k]);
    if(!safe(pos))continue;
    if(placed.every(o=>dist(o,pos)>=29*(bodyScale(o)+bodyScale(q)))){pick=k;break}
   }
  }
  if(pick>=0){
   const pos=center(pool[pick]);
   pool.splice(pick,1);
   Object.assign(q,pos);
   placed.push(q);
  }
 }
}
const cell=q=>Math.floor(q.y/T)*W+Math.floor(q.x/T)
const center=i=>({x:(i%W+.5)*T,y:(Math.floor(i/W)+.5)*T})
const valid=(x,y)=>x>=left&&x<W-left&&y>=topRow&&y<H-topRow&&tiles[y*W+x]!==6
const visible=(q,other)=>(q===other||!crater.held(q))&&!q.disguise&&!(time<(q.pokerStealthUntil||0))&&(tiles[cell(q)]!==5||cell(q)===cell(other))
const quakeZones=[]
function quakeZoneReach(z,angle){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 let r=z.radius
 for(const x of [-18,18])for(const y of [-18,18]){
  r=Math.min(r,arrowWallDistance({x:z.x+x,y:z.y+y,dx,dy},r,true))
 }
 return r
}
function quakeTerrainPath(q,o,r=dist(q,o)){
 return safe(q)&&safe(o)&&(r<=1e-9||r<=quakeZoneReach({x:q.x,y:q.y,radius:r},aim(q,o))+1e-7)
}
function quakeFootprint(q,move){
 return {x:q.x,y:q.y,angle:q.a,arc:move.arc,radius:move.range*1.78*bodyScale(q)*(has(q,'jungle_quake_wide')?1.25:1)}
}
function quakeZoneContains(z,point){
 const dx=point.x-z.x,dy=point.y-z.y,r=Math.hypot(dx,dy)
 if(r>=z.radius)return false
 if(r>1e-9&&(dx*Math.cos(z.angle)+dy*Math.sin(z.angle))/r<Math.cos(z.arc)-1e-9)return false
 return quakeTerrainPath(z,point,r)
}
function quakeZoneImpact(q,move,at=time){
 if(q.profile.heroClass===jungleFrontHero&&has(q,'jungle_quake_zone')&&safe(q)){
  const z={...quakeFootprint(q,move),owner:q.profile,at,expiresAt:at+2}
  const prior=quakeZones.findIndex(v=>v.owner===z.owner)
  if(prior>=0)quakeZones[prior]=z
  else quakeZones.push(z)
 }
 vfxSlam(q,move)
}
function quakeSlowAt(q,point=q){
 return quakeZones.some(z=>z.owner!==q.profile&&time>=z.at&&time<z.expiresAt&&quakeZoneContains(z,point))
}
function quakeWalkFactor(q,heading,dt=0){
 if(!q.hp||!Number.isFinite(heading)||!quakeZones.length)return 1
 if(!(dt>0))return quakeSlowAt(q)?(jackpot.active(q)?.85:.7):1
 const start=time-dt,intervals=[]
 for(const z of quakeZones){
  if(z.owner===q.profile||z.expiresAt<=start||z.at>=time||!quakeZoneContains(z,q))continue
  intervals.push([Math.max(start,z.at),Math.min(time,z.expiresAt)])
 }
 if(!intervals.length)return 1
 intervals.sort((a,b)=>a[0]-b[0])
 let covered=0,end=start
 for(const [a,b] of intervals){covered+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}
 return 1-(jackpot.active(q)?.15:.3)*Math.min(1,covered/dt)
}
function pruneQuakeZones(){
 if(quakeZones.length)for(const q of units)if(q.hp&&jackpot.active(q)&&quakeSlowAt(q))q.duelAt=time
 for(let i=quakeZones.length-1;i>=0;i--)if(time>=quakeZones[i].expiresAt||!safe(quakeZones[i]))quakeZones.splice(i,1)
}

function spawnItem(kind,near,initial=false){const neutral=!initial&&crater.on?wild.targets():null;for(let j=0;j<30;j++){let x=near?Math.floor(near.x/T)+rnd(13)-6:left+rnd(W-2*left),y=near?Math.floor(near.y/T)+rnd(9)-4:topRow+rnd(H-2*topRow),m={...center(y*W+x),kind};if(valid(x,y)&&tiles[y*W+x]<5&&safe(m)&&!items.some(v=>cell(v)===cell(m))&&!loot.some(v=>cell(v)===cell(m))&&!neutral?.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,m))){items.push(initial?m:wild.placeGround(m,true));return}}}
function itemDamage(q,n,owner,source="Bẫy gai"){if(!Number.isFinite(n)||n<0||!q.hp||q.inv||crater.held(q)&&source!=="T-Rex ngoạm")return;if(source!=="T-Rex ngoạm"&&jackpot.absorb(q))return
if(source==='Bẫy gai'||source==='Bom')n=Math.round(jackpot.resist(q,n,'item'))
if(owner&&owner!==q){hit(owner,q,{damage:n,kick:0,isItem:true},false,true);return}q.lastCombat=time;wild.reveal(q);const dealt=Math.min(q.hp,n);q.hp-=dealt;if(dealt>0&&q.pokerStealthUntil>time)q.pokerStealthUntil=0;recordDamage(q,null,dealt,source);q.hitFlash=time+.14;vfxHit(q,q,dealt,{angle:q.a,isTrap:true});if(!q.hp){q.assistHits.clear();q.profile.deaths++;action(q,7,.76,q.a);q.dir=q.a;q.v=0;q.dead=time+1.2;recordElimination(q,null);vfxKill(q,null);kda();syncFfaHeader(true);spill(q);loseLevel(q);if(controlled(q))clearQueue(q);if(q===p)showChoices()}}
function blast(m){const radius=m.boost?120:80;if(m.boost)jackpot.explode(m);for(const o of wild.targets())if(dist(o,m)<=radius+o.r&&clearPath(o,m))wild.damage(o,m.owner);bursts.push({x:m.x,y:m.y,t:time});vfxExplosion(m.x,m.y);for(const q of units)if(q.hp&&dist(q,m)<=radius&&!wild.block(q,aim(q,m),null,q,false,m.owner))itemDamage(q,m.boost?60:40,m.owner,m.fromSkill?"Bom từ E":"Bom")}
function strikeBomb(q,range,arc,angle,path=clearPath){if(q.act!==8)wild.melee(q,range,arc,angle,0,path);redirectBomb(q,range,arc,angle,path)}
function bombSweepTouches(q,m,range,arc,angle){
 const d=dist(q,m),radius=m.primed?48:15
 if(d>range+(m.primed?radius:0))return false
 if(d<=radius)return true
 const delta=Math.max(0,Math.acos(clamp(Math.cos(aim(q,m)-angle),-1,1))-arc)
 const projection=clamp(d*Math.cos(delta),0,range)
 return d*d+projection*projection-2*d*projection*Math.cos(delta)<=radius*radius+1e-6
}
function redirectBomb(q,range,arc,angle,path=clearPath){for(const m of items)if(m.kind===3&&m.air&&m.lastAction!==q.contacts&&bombSweepTouches(q,m,range,arc,angle)&&path(q,m)){m.lastAction=q.contacts;m.owner=q;m.angle=angle;m.speed=330;m.primed=false;m.age=0;m.flight=.65;vfxPickup(m.x,m.y,'#ffd56e',6,null,sfxWolfTear(q,m))}}
const area=()=>(W-2*left)*(H-2*topRow)
const groundCounts=()=>matchMode==="ffa"?[10,9,crater.on?0:6,5]:[16,14,crater.on?0:10,8]
function refillGround(){
 const missing=groundCounts().map((n,i)=>Math.ceil(n*area()/(W*H))-items.filter(m=>!m.air&&m.kind===i).length)
 const kind=missing.indexOf(Math.max(...missing))
 if(missing[kind]>0)spawnItem(kind)
}
function bombContact(m,dt){
 if(m.primed){m.age=Math.min(m.flight,m.age+dt);return m.age>=m.flight-1e-9}
 const end=Math.min(m.flight,m.age+dt)
 while(m.age<end){
  const next=Math.min(end,m.age<.1?.1:m.age+1/120)
  const x=m.x,y=m.y
  shift(m,m.angle,m.speed*(next-m.age))
  const armed=m.age>=.1
  m.age=next
  if(!armed)continue
  const dx=m.x-x,dy=m.y-y,len=dx*dx+dy*dy
  let first=Infinity
  for(const q of units){
   if(!q.hp||q===m.owner)continue
   const u=q.x-x,v=q.y-y,c=u*u+v*v-(25*bodyScale(q))**2
   if(c<=0){first=0;break}
   const dot=u*dx+v*dy,disc=dot*dot-len*c
   if(dot>0&&disc>=0)first=Math.min(first,(dot-Math.sqrt(disc))/len)
  }
  if(first<=1){
   m.x=x+first*dx;m.y=y+first*dy
   return true
  }
 }
 return m.age>=m.flight
}
function updateItems(dt){
 indexCollectors()
 if(time>=itemRefill){itemRefill=time+4;refillGround()}
 for(let i=items.length-1;i>=0;i--){let m=items[i];if(!safe(m)){items.splice(i,1);continue}
 if(m.air){if(bombContact(m,dt)){blast(m);indexCollectors();items.splice(i,1)}continue}
 const mask=collectorMask(m)
 if(!mask)continue
 const q=wild.collector(m,q=>29*bodyScale(q),dt,q=>(m.kind!==3||!pirateArt.active(q)||!q.held)&&(m.kind!==0||q.hp<maxHp(q))&&(m.kind!==2||!q.inv),mask,m.kind<2)
 if(!q)continue
 if(m.kind===3&&pirateArt.active(q)&&!q.held){
  q.held='bomb'
  items.splice(i,1)
  vfxPickup(m.x,m.y,'#ffbe55',8,q===p?'BOM · '+skillHotkeys[1]:null)
  continue
 }
 if(m.kind===0){jackpot.buff(q,"chicken");const prevHp=q.hp;applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*(jackpot.active(q)?1.5:1)*(has(q,'forager')?.375:.3))));vfxHeal(q,q.hp-prevHp,false)}else if(m.kind===1){q.speedUntil=time+(jackpot.active(q)?1.5:1)*(has(q,'forager')?5:4);vfxPickup(q.x,q.y,'#7bf2ff',12,'TĂNG TỐC!')}else if(m.kind===2){vfxPickup(m.x,m.y,'#ff725e',10);itemDamage(q,has(q,'guard')?14:20,null)}else{wild.reveal(q);if(jackpot.active(q))wild.itemCue(q,'chip');Object.assign(m,{air:true,age:0,flight:.85,angle:q.a,primed:true,speed:0,boost:jackpot.active(q),owner:q});vfxPickup(m.x,m.y,'#ffbe55',8);continue}if(m.kind<2)wild.collected(q,m);runHeroHooks('onPickup',q,{kind:m.kind,item:m});items.splice(i,1)}
 bursts=bursts.filter(v=>time-v.t<.4)}
function newWorld(){
 time=left=topRow=refill=0;loot.length=0;items=[];bursts=[];quakeZones.length=0;itemRefill=0;target=-1;route=[]
 for(let i=0;i<tiles.length;i++)tiles[i]=simulationRandom()<(crater.on?.95:.89)?0:1+rnd(4)
 const paint=(x,y,id)=>{if(x<W&&y<H)tiles[y*W+x]=id}
 for(let y=1;y<H;y+=8)for(let x=1;x<W;x+=10){
  const by=y+rnd(3),bx=x+rnd(3),flip=rnd(2),wallX=bx+(flip?5:0),grassX=bx+(flip?0:5),grassY=by+rnd(3)
  paint(wallX,by,6)
  if(rnd(4)){const dx=rnd(2);paint(wallX+dx,by+1-dx,6)}
  paint(grassX,grassY,5);paint(grassX+1,grassY,5)
  if(rnd(2))paint(grassX+rnd(2),grassY+1,5)
 }
 const cx=Math.floor(W/2),cy=Math.floor(H/2)
 for(let y=cy-1;y<=cy+1;y++)for(let x=cx-3;x<cx+3;x++)tiles[y*W+x]=0
 mapTerrain()
 const occupied=new Set()
 for(let i=0;i<Math.round(area()/(crater.on?12:15));i++)spawn(occupied)
 groundCounts().forEach((n,kind)=>{for(let i=0;i<n;i++)spawnItem(kind,i<2?{x:cx*T,y:(cy+.5)*T}:null,true)})
}
function spawnRayNear(ray,point,radius,travel){
 const dx=point.x-ray.x,dy=point.y-ray.y,along=clamp(dx*ray.dx+dy*ray.dy,0,Math.max(0,travel))
 return (dx-along*ray.dx)**2+(dy-along*ray.dy)**2<radius*radius&&clearPath(ray,point)
}
function spawnDanger(point,radius=29,q=null){
 let danger=wild.spawnHazard(point,radius,q)+(crater.on?crater.spawnHazard(point,radius):0)
 for(const m of items){
  if(m.kind===2&&dist(m,point)<radius+42)danger++
  if(m.air&&spawnRayNear({x:m.x,y:m.y,dx:Math.cos(m.angle),dy:Math.sin(m.angle)},point,radius+80,(m.flight-m.age)*m.speed))danger++
 }
 for(const z of quakeZones)if(z.owner!==q?.profile&&time>=z.at&&time<z.expiresAt&&dist(z,point)<z.radius+radius&&quakeZoneContains(z,point))danger++
 for(const seed of poisonSeeds)if(seed.owner!==q&&time<seed.expiresAt&&poisonSeedValid(seed)&&dist(seed,point)<poisonSeedRadius+radius&&splashPath(seed,point))danger++
 for(const a of arrows){
  if(a.owner===q||a.remaining<=0||!a.move)continue
  const travel=Math.min(a.remaining,a.speed*.5),zone={x:point.x,y:point.y,r:radius};
  if(dist(a,point)>travel+radius+(a.move.waveWidth||a.move.hitboxHalfWidth||0)+36)continue
  const entry=arrowEntry(a,zone)
  if(entry<=travel&&arrowWallDistance(a,travel)>=entry)danger++
 }
 return danger
}
function nearestEntrant(point,q=null){
 let nearest=Infinity
 for(const v of units)if(v!==q&&v.hp)nearest=Math.min(nearest,dist(v,point))
 return nearest
}
function craterCrystalOverlap(o,m){
 const r=(o.id==='pool'||o.id==='vent'?53:o.r)+18
 return (o.x-m.x)**2+(o.y-m.y)**2<r*r
}
function craterEggFits(point,r){
 if(!safe(point)||tiles[cell(point)]>=5)return false
 const limit=r+18*Math.SQRT2
 for(let y=Math.floor((point.y-limit)/T);y<=Math.floor((point.y+limit)/T);y++)for(let x=Math.floor((point.x-limit)/T);x<=Math.floor((point.x+limit)/T);x++){
  if(valid(x,y))continue
  const dx=point.x-clamp(point.x,x*T,(x+1)*T),dy=point.y-clamp(point.y,y*T,(y+1)*T)
  if(dx*dx+dy*dy<limit*limit)return false
 }
 return true
}
function placeCraterDrop(m){
 if(!crater.on){loot.push(wild.placeGround(m));return true}
 if(!Number.isFinite(m.x)||!Number.isFinite(m.y))return false
 const actors=wild.targets().filter(o=>o.volcanic&&!o.remove)
 const fits=v=>safe(v)&&!actors.some(o=>craterCrystalOverlap(o,v))
 if(fits(m)){loot.push(m);return true}
 const occupied=new Set(loot.map(cell))
 for(const item of items)if(!item.air)occupied.add(cell(item))
 const cx=clamp(Math.floor(m.x/T),left,W-left-1),cy=clamp(Math.floor(m.y/T),topRow,H-topRow-1),originSafe=safe(m)
 let fallback=null,stack=null
 const land=v=>{Object.assign(m,v);loot.push(m);return true}
 for(let n=0;n<Math.max(W,H);n++){
  let best=null
  for(let y=Math.max(topRow,cy-n);y<=Math.min(H-topRow-1,cy+n);y++)for(let x=Math.max(left,cx-n);x<=Math.min(W-left-1,cx+n);x++){
   if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==n)continue
   const v=center(y*W+x)
   if(!fits(v))continue
   if(!fallback||dist(m,v)<dist(m,fallback))fallback=v
   if(originSafe&&!clearPath(m,v))continue
   if(occupied.has(cell(v))){
    if(!stack||dist(m,v)<dist(m,stack))stack=v
    continue
   }
   if(!best||dist(m,v)<dist(m,best))best=v
  }
  if(best)return land(best)
  if(stack&&n>=2)return land(stack)
 }
 if(stack||fallback)return land(stack||fallback)
 return false
}
function spawn(occupied){
 const neutral=!occupied&&crater.on?wild.targets():null
 const prefer=!occupied&&matchMode==='ffa'
 let best=null,score=-Infinity,accepted=0
 for(let j=0;j<20;j++){
  const x=left+rnd(W-left*2),y=topRow+rnd(H-2*topRow),i=y*W+x
  if(tiles[i]>=5||(occupied?occupied.has(i):loot.some(m=>cell(m)===i)||items.some(m=>!m.air&&cell(m)===i)))continue
  const point=center(i)
  if(neutral?.some(o=>o.volcanic&&!o.remove&&craterCrystalOverlap(o,point)))continue
  if(!prefer){best={i,point};break}
  const danger=spawnDanger(point,18),distance=nearestEntrant(point)
  let nearby=0
  for(const m of loot)if(Math.abs(m.x-point.x)<240&&Math.abs(m.y-point.y)<240&&dist(m,point)<240)nearby++
  const value=Math.min(640,distance)-nearby*52
  if(!best||danger<best.danger||danger===best.danger&&value>score){score=value;best={i,point,danger}}
  if(++accepted>=8)break
 }
 if(!best)return
 occupied?.add(best.i)
 const r=simulationRandom(),m={...best.point,v:r<.67?1:r<.89?5:r<.98?10:20,t:time}
 if(occupied)loot.push(m);else if(crater.on)placeCraterDrop(m);else loot.push(wild.placeGround(m,true))
}
function safeXY(x,y){
 const x0=Math.floor((x-18)/T),y0=Math.floor((y-18)/T)
 if(!valid(x0,y0))return false
 const x1=Math.floor((x+18)/T),y1=Math.floor((y+18)/T)
 if(y1!==y0&&!valid(x0,y1))return false
 return x1===x0||valid(x1,y0)&&(y1===y0||valid(x1,y1))
}
function safe(q){
 return safeXY(q.x,q.y)
}
function bound(q){
 if(safe(q))return
 let x=clamp(Math.floor(q.x/T),left,W-left-1),y=clamp(Math.floor(q.y/T),topRow,H-topRow-1)
 for(let r=0;r<W;r++)for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)if(valid(i,j)){const m=center(j*W+i);if(q.profile&&q.hp&&!wild.kingFits(q,m))continue;Object.assign(q,m);return}
}
function shift(q,a,v,walking=false){
 if(time<q.rootUntil&&q.act<6&&v>0)return
 const canSlide=(q.activeMove?.mobileStomp||q.activeMove?.mobileCast||q.act===1||q.act===5||q.act===8)&&v>0
 let n=Math.max(1,Math.ceil(Math.abs(v)/10))
 const stepX=v*Math.cos(a)/n,stepY=v*Math.sin(a)/n
 for(let i=0;i<n;i++){
  let x=q.x,y=q.y
  q.x+=stepX;if(!safe(q))q.x=x
  q.y+=stepY;if(!safe(q))q.y=y
  if(canSlide){
   if(q.y===y&&Math.abs(stepY)>1e-4&&Math.abs(stepX)<Math.abs(stepY)*.6){
    const ny=y+stepY+Math.sign(stepY)*18
    const lBlock=!valid(Math.floor((q.x-18)/T),Math.floor(ny/T))
    const rBlock=!valid(Math.floor((q.x+18)/T),Math.floor(ny/T))
    if(lBlock!==rBlock){
     const ox=q.x
     q.x+=(lBlock?1:-1)*Math.abs(stepY)*.85
     if(!safe(q))q.x=ox
     q.y=y+stepY
     if(!safe(q))q.y=y
    }
   }else if(q.x===x&&Math.abs(stepX)>1e-4&&Math.abs(stepY)<Math.abs(stepX)*.6){
    const nx=x+stepX+Math.sign(stepX)*18
    const tBlock=!valid(Math.floor(nx/T),Math.floor((q.y-18)/T))
    const bBlock=!valid(Math.floor(nx/T),Math.floor((q.y+18)/T))
    if(tBlock!==bBlock){
     const oy=q.y
     q.y+=(tBlock?1:-1)*Math.abs(stepX)*.85
     if(!safe(q))q.y=oy
     q.x=x+stepX
     if(!safe(q))q.x=x
    }
   }
  }
  if(walking)wild.slidePastBoar(q,x,y)
  if(q.profile&&q.hp)wild.stopAtKing(q,x,y,canSlide,walking)
  if(poisonSeedPlayback)recordPoisonSeedMotion(q,x,y)
 }
}
function shrink(){
 const u=clamp((time-120)/180,0,1),x=Math.floor((W-24)*.5*u),y=Math.floor((H-16)*.5*u)
 if(x===left&&y===topRow)return
 left=x;topRow=y;target=-1;route=[]
 for(let q of units)bound(q)
 for(let i=loot.length-1;i>=0;i--)if(!safe(loot[i]))loot.splice(i,1)
 wild.keepGroundReachable(true)
}
function respawnResource(point,q){
 let nearest=400
 const consider=m=>{
  const d=dist(m,point)
  if(d<nearest&&nearestEntrant(m,q)>=300&&clearPath(m,point)&&!spawnDanger(m,18,q))nearest=d
 }
 for(const m of items)if(!m.air&&m.kind===0)consider(m)
 for(const m of loot)consider(m)
 return nearest
}
function revive(q){
 q.bearPull=null;q.comboPull=null
 let pos,best=null
 const hazards=new Set(items.filter(m=>!m.air&&m.kind>=2).map(cell))
 const fits=m=>!hazards.has(cell(m))&&wild.kingFits(q,m)&&units.every(v=>v===q||!v.hp||dist(v,m)>=29*(bodyScale(v)+bodyScale(q)))
 const consider=m=>{
  if(!fits(m))return false
  const danger=spawnDanger(m,29*bodyScale(q),q),distance=nearestEntrant(m,q)
  const tier=danger?0:distance>=450?3:distance>=400?2:1
  const base=Math.min(850,distance)-danger*900
  if(best&&(tier<best.tier||tier===best.tier&&base+(tier>=2?144:0)<=best.value))return tier>=2
  const value=base+(tier>=2?(400-respawnResource(m,q))*.36:0)
  if(!best||tier>best.tier||tier===best.tier&&value>best.value)best={pos:m,tier,value}
  return tier>=2
 }
 for(let i=0;i<(matchMode==='ffa'?64:100);i++){
  const x=left+rnd(W-2*left),y=topRow+rnd(H-2*topRow)
  if(tiles[y*W+x]>=5)continue
  const m=center(y*W+x)
  if(matchMode==='ffa'){consider(m);continue}
  if(!fits(m))continue
  if(i<60&&units.some(v=>v!==q&&v.hp&&dist(v,m)<300))continue
  pos=m;break
 }
 if(matchMode==='ffa')pos=best?.pos
 if(!pos||matchMode==='ffa'&&best?.tier===0){
  const n=area(),offset=rnd(n),cols=W-2*left
  for(let i=0;i<n;i++){
   const k=(offset+i)%n,cellId=(topRow+Math.floor(k/cols))*W+left+k%cols,m=center(cellId)
   if(tiles[cellId]>=5)continue
   if(matchMode==='ffa'){if(consider(m)||best?.tier===1)break}
   else if(fits(m)){pos=m;break}
  }
  if(matchMode==='ffa')pos=best?.pos
 }
 if(!pos)return
 Object.assign(q,unit(pos.x,q.profile),pos,{lastCombat:time,dead:Infinity,inv:1.2,lock:null,food:null,speedUntil:0});bound(q);vfxRespawn(q);target=-1
}
function spill(o){
 const lost=deathXpLoss(o.profile)
 let n=Math.ceil(lost/8)
 while(n){
  let v=values.filter(x=>x<=n).pop(),m={x:o.x,y:o.y,v,t:time}
  shift(m,simulationRandom()*Math.PI*2,50+rnd(45));placeCraterDrop(m);n-=v
 }
}
const pickupSize=T*4,pickupCols=Math.ceil(W*T/pickupSize)
const pickupCells=new Uint32Array(pickupCols*Math.ceil(H*T/pickupSize))
const pickupRadii=new Float64Array(32)
function indexCollectors(){
 pickupCells.fill(0)
 for(let i=0;i<units.length;i++){
  const q=units[i]
  if(!q.hp)continue
  const r=pickupRadii[i]=38*Math.max(1,bodyScale(q)*.9)
  const reach=r+(q.magnet>time?(jackpot.active(q)?240:160):wild.directPickupBonus(q))
  const x0=Math.max(0,Math.floor((q.x-reach)/pickupSize)),x1=Math.min(pickupCols-1,Math.floor((q.x+reach)/pickupSize))
  const y0=Math.max(0,Math.floor((q.y-reach)/pickupSize)),y1=Math.min(pickupCells.length/pickupCols-1,Math.floor((q.y+reach)/pickupSize))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)pickupCells[y*pickupCols+x]|=1<<i
 }
}
function collectorMask(m){
 return pickupCells[Math.floor(m.y/pickupSize)*pickupCols+Math.floor(m.x/pickupSize)]||0
}
function farmXpValue(q,m){
 const pf=q.profile,banking=pf.level===15,base=m.v*(banking?1:2)
 let catchup=false
 if(!banking&&matchMode==='ffa'){
  const levels=units.map(u=>u.profile.level).sort((a,b)=>a-b),n=levels.length
  if(n)catchup=(levels[Math.floor((n-1)/2)]+levels[Math.floor(n/2)])/2-pf.level>=2
 }
 const f=has(q,'forager')?base+(pf.foragerQuarters||0):0
 const c=catchup?base+(pf.catchupQuarters||0):0
 const carry=(f+c)%4
 pf.foragerQuarters=Math.min(carry,f%4)
 pf.catchupQuarters=carry-pf.foragerQuarters
 return base+Math.floor((f+c)/4)
}
function forage(dt){
 if(time>=refill){
  refill=time+.7
  for(let i=0;i<(matchMode==="ffa"?2:3)&&loot.length<area()/(crater.on?12:15);i++)spawn()
 }
 const tiers=['#a8e85e','#6ae3ff','#ffcf61','#ff7af0'];
 indexCollectors()
 for(let i=loot.length-1;i>=0;i--){
  const m=loot[i];if(time-m.t<.35)continue
  const mask=collectorMask(m)
  if(!mask)continue
  const q=wild.collector(m,(_,idx)=>pickupRadii[idx],dt,q=>canCollectMushroom(q.profile,m),mask)
  if(q){
   wild.collected(q,m)
   const pf=q.profile,banking=pf.level===15;
   const value=farmXpValue(q,m)
   const xpGain=banking?Math.min(value,reserveCap-pf.reserveXp):value;
   const tier=Math.max(0,values.indexOf(m.v));
   vfxPickup(m.x,m.y,tiers[tier]||'#a8e85e',6+tier*2);
   loot.splice(i,1)
   if(banking){
    pf.reserveXp+=xpGain
    if(q===p){refreshXpBar(pf);notify('+'+xpGain+' XP dự phòng')}
   }else{
    gainXP(q,xpGain)
    if(q===p&&pf.xp>=xpGain)notify('+'+xpGain+' XP')
   }
   runHeroHooks('onPickup',q,{kind:'mushroom',xpGain,mushroom:m})
  }
 }
}
function clearPath(q,o){
 const n=Math.ceil(dist(q,o)/12),dx=o.x-q.x,dy=o.y-q.y
 for(let j=1;j<n;j++)if(!safeXY(q.x+dx*j/n,q.y+dy*j/n))return false
 return true
}
function camera(){
 camX=Math.round(clamp(p.x-600,-80,W*T-1120));camY=Math.round(clamp(p.y-400,-80,H*T-720))
}
function statText(value){
 return String(Math.round(value*100)/100)
}
const damageText=value=>String(value>0?Math.max(1,Math.round(value)):0)
function effectiveSkillCooldown(q,skill){
 if(!skill||skill.passiveSlot)return 0
 return Math.max(1,skill.cooldown-(skill.lance==='e'&&has(q,'lance_horse')?3:0)-(skill.act===8&&has(q,'jungle_titan_fury')?3:0)-(skill.electricArrow&&has(q,'penetrator_shock_arrow')?2:0))*(has(q,'haste')?.82:1)
}
function chooseSkill(q,id){
 const s=passiveMap[id]
 if(!s||(s.requires&&!has(q,s.requires))||has(q,id)||q.profile.skills.length>=skillCount(q.profile))return false
 if(!availablePassives(q).includes(s))return false
 if(s.branch&&q.profile.heroClass===druidHero){
  const pf=q.profile,form=druidHero.forms[s.branch],before=maxHp(q)
  pf.lockedBranch=s.branch
  if(s.branch==="poison")venomFx("attune",q.x,q.y,54,q)
  if(s.basicRange)pf.branchBasic=druidHero.basic.map(m=>({...m,projectileRange:s.basicRange}))
  if(form){
   pf.activeForm=form.id
   pf.heroClass={...druidHero,...form}
   pf.skillReady=[0,0]
   if(q.hp>0)q.hp+=maxHp(q)-before
   q.stamina=Math.min(form.stamina,q.stamina+form.stamina-druidHero.stamina)
   q.pendingSkill=null
   q.combo=0
   if(q.act<6)action(q,1,0,q.a)
   q.morphUntil=time+.56
   vfxMorph(q,form.id)
   if(controlled(q))clearQueue(q);if(!serverMode&&q===p)initActiveHud()
  }
 }
 q.profile.skills.push(id)
 if(q===p)refreshActiveHud()
 if(q===p&&id==='resupply')coreBurst('stock',q)
 if(id==='vigor'&&q.hp>0)q.hp=Math.min(maxHp(q),q.hp+vigorBonus(q.profile.heroClass))
 if(q===p){sfxPassivePick();notify('Đã học '+s.name);refreshHud();showChoices()}
 return true
}
function passiveOffer(q){
 const choices=availablePassives(q)
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(simulationRandom()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 return choices.slice(0,3)
}
function gainXP(q,n){
 const pf=q.profile,old=pf.level,oldMax=maxHp(q)
 if(pf.level===15)return
 pf.xp+=n
 while(pf.level<15&&pf.xp>=needed(pf)){pf.xp-=needed(pf);pf.level++}
 if(pf.level===15){pf.xp=0;pf.foragerQuarters=pf.catchupQuarters=pf.damageXpRemainder=0}
 if(pf.level!==old&&q.hp>0){
  const delta=maxHp(q)-oldMax;
  if(delta>0)q.hp=Math.min(maxHp(q),q.hp+delta);
  vfxLevelUp(q);
 }
 if(q===p&&controlled(q)){
  if(old!==pf.level)notify('Lên cấp '+pf.level+'!')
  refreshHud();if(choosing&&old!==pf.level)showChoices()
 }else if(!controlled(q))while(pf.skills.length<skillCount(pf)){
  const option=botChooseCore(q,passiveOffer(q))
  if(!option||!chooseSkill(q,option.id))break
 }
 if(controlled(q))getOffer(q);
}
function gainDamageXP(q,dealt){
 if(matchMode!=='ffa'){gainXP(q,Math.round(dealt));return}
 if(!(dealt>0)||!Number.isFinite(dealt)||q.profile.level===15)return
 const pf=q.profile,total=(pf.damageXpRemainder||0)+dealt,n=Math.floor((total+1e-9)/2)
 pf.damageXpRemainder=Math.max(0,total-n*2)
 if(n)gainXP(q,n)
}
function loseLevel(q){
 clearDeadController(q);
 q.wolfDrainFeedback=null
 wild.clear(q)
 q.venom=q.bleed=null
 const pf=q.profile,old=pf.level,total=totalXp(pf),lost=deathXpLoss(pf),used=pf.reserveXp
 pf.reserveXp=0;pf.foragerQuarters=pf.catchupQuarters=0
 let rem=Math.max(0,total-lost),lv=1
 while(lv<15&&rem>=needed({level:lv})){rem-=needed({level:lv});lv++}
 pf.level=lv;pf.xp=lv===15?0:rem
 q.hp=Math.min(q.hp,maxHp(q))
 if(q===p){notify('Bị hạ · Mất '+lost+' XP'+(used?' · Dự phòng bù '+used:'')+(old>pf.level?' (-'+(old-pf.level)+' cấp)':''));refreshHud()}
}
const battleRecords=new WeakMap()
function battleRecord(q){
 let record=battleRecords.get(q.profile)
 if(!record){
  record={damage:0,healing:0,streak:0,best:0,multi:0,last:-Infinity,hits:[]}
  battleRecords.set(q.profile,record)
 }
 return record
}
function applyRecovery(q,next){
 const amount=next-q.hp
 if(amount>0)battleRecord(q).healing+=amount
 q.hp=next
}
function damageSource(m,act,volley){
 if(m.tick)return m.dotKind==='bleed'?'Chảy máu':'Trúng độc'
 if(m.isItem)return m.exact?'Kiếm ném':'Bom'
 if(m.spinToken||act===8&&m.sweep)return 'Công lý rừng xanh'
 if(m.wolfRush)return 'Lao Cắn'
 if(volley)return 'Song cuồng tiễn'
 return m.name||({leaf:'Lá bay',poison_flask:'Bình độc'})[m.projectileKind]||('Đánh thường '+(act>=2&&act<=4?act-1:''))
}
function markDuel(a,b){
 if(a?.profile&&b?.profile&&a!==b)a.duelAt=b.duelAt=time
}
function recordDamage(o,q,amount,source){
 if(amount<=0)return
 markDuel(q,o)
 if(q&&q!==o){if(controlled(q))battleRecord(q).combatAt=time;if(controlled(o))battleRecord(o).combatAt=time}
 if(q&&q!==o)battleRecord(q).damage+=amount
 if(!controlled(o))return
 const hits=battleRecord(o).hits
 while(hits.length&&hits[0].at<time-8)hits.shift()
 hits.push({at:time,from:q?fighterName(q):'Địa hình',source,amount})
}
function recordElimination(o,killer){
 const victim=battleRecord(o),shutdown=victim.streak>=3
 victim.streak=victim.multi=0
 if(controlled(o)){
  const hits=victim.hits.splice(0),groups=new Map()
  let total=0
  for(const h of hits.reverse()){
   const label=h.from+'  ·  '+h.source
   groups.set(label,(groups.get(label)||0)+h.amount)
   total+=h.amount
  }
  victim.recap={at:time,total,killer:killer?fighterName(killer):hits[0]?.source||'Môi trường',rows:[...groups]}
 }
 if(!killer||killer===o)return
 const r=battleRecord(killer)
 r.multi=time-r.last<=10?r.multi+1:1
 r.last=time
 r.best=Math.max(r.best,++r.streak)
 if(!controlled(killer))return
 const title=r.multi>=4?r.multi+' MẠNG NHANH':r.multi===3?'TRIPLE KILL':r.multi===2?'DOUBLE KILL':shutdown?'SHUTDOWN':r.streak>=5?'RAMPAGE':r.streak>=3?'ĐANG THỐNG TRỊ':'HẠ GỤC'
 r.banner={shutdown,multi:r.multi,streak:r.streak,at:time,title,detail:[fighterName(o),shutdown&&title!=='SHUTDOWN'?'Shutdown':'',r.streak>=2?'Chuỗi '+r.streak:''].filter(Boolean).join('   •   ')}
}
function bowAimAngle(q,point){
 let a=aim(q,point)
 for(let k=0;k<3;k++){
  const h=(30-10*Math.sin(a))*bodyScale(q)
  a=Math.atan2(point.y-(q.y-h),point.x-q.x)
 }
 return a
}
const playerActionAimInputs=new WeakMap()

function capturePlayerAimInput(angle){return {angle}}
function playerAimInputAngle(input){return input?.angle??0}
function rememberPlayerActionAim(q,angle){
 if(controlled(q)&&!touchActive)playerActionAimInputs.set(q.contacts,captureAim(q,angle))
}
function queueBasicAim(q,input){
 if(pendingCount(q)===0)q.basicAimQueue=[]
 if(pendingCount(q)<2){(q.basicAimQueue??=[]).push(input);if(isServerHuman(q))ctrl(q).queue++;else queue++}
}
function bufferBasicDash(q,angle){
 if(q.basicDashPending||!q.hp||!q.basicMove||q.activeMove||q.act<2||q.act>4||q.hit||q.stamina<1||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil||!Number.isFinite(angle))return false
 q.basicDashPending={token:q.contacts,life:q.profile.deaths,angle};return true
}
function releasedBasicDash(q){
 const d=q?.basicDashPending;if(!d)return null
 if(!q.hp||q.contacts!==d.token||q.profile.deaths!==d.life||q.activeMove||q.act<2||q.act>4||q.stamina<1||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil){q.basicDashPending=null;return null}
 if(!q.hit)return null
 if(d.releaseAt==null){d.releaseAt=time+1/60;return null}
 if(time+CONTACT_EPS<d.releaseAt)return null
 q.basicDashPending=null;return d.angle
}
function action(q,id,d,a,continuingDash=false){globalThis.chiefCombo?.stop(q);if(id!==1)wild.reveal(q);if(!q.hp)q.wolfHuntUntil=0;Object.assign(q,{act:id,t:0,dur:d,a,hit:false,contacts:new Set(),dashDistance:0,dashAttack:false,basicDashPending:null,dashCarry:0,dashHeading:0,activeMove:null,basicMove:null,basicLeapBlocked:false,wallPull:null,wolfRushExtra:false,landedFx:false,spinSparkAt:0,stompDashT:0,stompDashDur:0,stompDashA:0});if(id!==1)q.walkBlend=0;else q.ambushArmed=false;if(id===5&&!continuingDash)vfxDash(q)}
function armAmbush(q){if(time<q.ambushUntil){q.ambushArmed=true;q.ambushUntil=0;q.ambushCd=time+4}else q.ambushArmed=false}
function attack(q,a){if(crater.held(q)||!Number.isFinite(a))return false;if(q.shield>time||time<q.stunUntil)return false;if(controlled(q)&&time+1e-7<q.basicWalkReadyAt){setTap(q,true);q.basicPendingAim=captureAim(q,a);return false}if(q.pokerStealthUntil>time)q.pokerStealthUntil=0;if(time>q.until)q.combo=0;const spadeEmp=q.profile.heroClass===pokerManHero&&time<(q.pokerSpadeAttackUntil||0);let i=spadeEmp?2:q.combo;if(spadeEmp){a=pokerSpadeGapClose(q,a)}let m=basicKit(q)[i],spin=i===2&&q===p&&previewRank;if(q.pokerDiamondBuffShots>0)q.pokerDiamondBuffShots--;if(spadeEmp){q.pokerSpadeAttackUntil=0;if(q.pokerSpadeCdPending>=0)q.pokerSpadeCdAt=time+(spin?spinMove.duration:m.duration)}action(q,spin?8:i+2,spin?spinMove.duration:m.duration,a);rememberPlayerActionAim(q,a);globalThis.chiefCombo?.play(q,spin?4:i);if(!spin)q.basicMove=m.pokerCard==='basic'?{...m,castSuit:pokerSuit(q)}:m;armAmbush(q);if(pirateArt.active(q))pirateArt.swing(q,i);if(q.profile.heroClass===swordHero)swordArt.sound(q,"slash-"+(i+1));if(q.profile.heroClass===lancerHero)lancerArt.sound(q,'atk'+(i+1));q.combo=(i+1)%3;q.until=time+q.dur+1.1;return true}
function wolfDashRange(q,skill){
 return skill.dashRange&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_ambush')&&tiles[cell(q)]===5&&valid(Math.floor(q.x/T),Math.floor(q.y/T))?350:skill.dashRange
}
function wolfHuntCharge(q,index=1){
 return index===1&&q.hp>0&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')&&q.wolfHuntUntil>time
}
function canSpendPirateBomb(q,index){
 return index===1&&q.profile.heroClass===pirateHero&&q.held==='bomb'&&q.profile.skillReady[1]>time
}
function skillAvailable(q,index){
 if(jackpot.active(q))return index===1&&jackpot.readyE(q)
 if(index===1&&pokerSpadeImmune(q))return false
 if(canSpendPirateBomb(q,index))return true
 if(index===1&&swordTarget(q))return true
 return q.profile.skillReady[index]<=time
}
function requestSkill(q,index,angle,fromBar=false){
 if(crater.held(q)||!Number.isFinite(angle))return;
 if(q.shield>time)return
 const skill=q.profile.heroClass.skills[index]
 const cleanse=pokerCanCleanseCast(q,index)
 const picking=skill?.poker==='q'&&q.pokerPick&&time<q.pokerPick.until
 if(!skill||skill.passiveSlot||!q.hp||pause||(matchMode==='ffa'&&time>=360)||(!cleanse&&!picking&&(time<q.stunUntil||time<q.paralyzeUntil||!skillAvailable(q,index))))return
 if(castHeroSkill(q,index,angle)){q.pendingSkill=null;q.basicDashPending=null;return}
 if(((q.act>=2&&q.act<=5)||(q.act===8&&q.t>=q.dur-.35))&&!((skill.dashRange||skill.lance==='e')&&time<q.rootUntil)&&!(skill.buffShots&&q.tripleShots>0)){
  q.basicDashPending=null;
  q.pendingSkill={index,angle,expiresAt:time+Math.max(.55,q.dur-q.t+.25),useLiveAim:controlled(q)&&!fromBar,aimInput:controlled(q)?captureAim(q,angle):null}
  if(controlled(q)){clearQueue(q);setTap(q,false);q.dashAttack=false;if(q===p)refreshActiveHud()}
 }
}
function castHeroSkill(q,index,angle){
 if(crater.held(q)||!Number.isFinite(angle))return false;
 if(q.shield>time)return false
 const skill=q.profile.heroClass.skills[index];
 if(skill?.poker)return pokerCastSkill(q,index,angle)
 if(!skill||skill.passiveSlot||time<q.stunUntil||time<q.paralyzeUntil||((skill.dashRange||skill.lance==='e')&&time<q.rootUntil)||!q.hp||pause||(matchMode==="ffa"&&time>=360)||!skillAvailable(q,index))return false;
 if(jackpot.active(q))return jackpot.cast(q,angle)
 if(skill.healPct||skill.missingHealPct||skill.staminaGain){
  wild.reveal(q);const missing=Math.max(0,maxHp(q)-q.hp);
  const missPct=(skill.missingHealPct||0)+(skill.missingHealPct&&has(q,'slasher_blood_frenzy')?.05:0);
  const heal=missPct?Math.round(missing*missPct):Math.round(maxHp(q)*(skill.healPct||0));
  applyRecovery(q,Math.min(maxHp(q),q.hp+heal));
  q.stamina=Math.min(maxStamina(q),q.stamina+(skill.staminaGain||0));
  if(skill.speedBoost&&skill.speedBoostDur){q.rushUntil=time+skill.speedBoostDur;q.rushMult=skill.speedBoost;}
  if(skill.missingHealPct){
   q.surgeAuraUntil=time+(has(q,'slasher_blood_frenzy')?3:2.4);
   if(has(q,'slasher_blood_frenzy'))q.frenzyUntil=time+3;
  }
  q.profile.skillReady[index]=time+skill.cooldown*(has(q,'haste')?.82:1);
  vfxHeal(q,heal,Boolean(skill.speedBoost));
  runHeroHooks('onCast',q,{skill,index,angle});
  if(q===p){const extra=skill.speedBoost?' & +'+Math.round((skill.speedBoost-1)*100)+'% tốc chạy':'';notify(skill.name+' · +'+heal+' HP & +1 thể lực'+extra);refreshActiveHud();}
  return true;
 }
 if(skill.buffShots){
  if(q.tripleShots>0)return false;
  wild.reveal(q);const shots=skill.buffShots;
  const arrowsPerShot=has(q,'penetrator_storm_volley')?3:2;
  q.tripleShots=shots;
  q.tripleShotsUntil=skill.buffDuration?time+skill.buffDuration:0;
  q.tripleShotSkillIndex=index;
  q.tripleShotParallel=skill.parallelOffset||7;
  q.tripleShotSpeedMult=skill.speedMult||1.25;
  vfxBuff(q,q.profile.heroClass.color);
  runHeroHooks('onCast',q,{skill,index,angle});
  if(q===p){notify(skill.name+' · '+shots+' đòn bắn '+arrowsPerShot+' mũi tên song song'+(skill.buffDuration?' ('+skill.buffDuration+'s)':''));refreshActiveHud();}
  return true;
 }
 const basicRecovery=q.act>=2&&q.act<=4&&q.hit&&!q.activeMove;
 if(q.act!==1&&!basicRecovery)return false;
 const marked=skill.blade==="throw"?swordTarget(q):null
 if((marked||skill.blade==="q")&&time<q.rootUntil)return false
 const wolfRush=skill.dashRange&&q.profile.activeForm==='wolf';
 if(controlled(q)&&skill.lance==='e'){const [x,y]=isServerHuman(q)?serverVector(q):vector();angle=x||y?Math.atan2(y,x):(q.lastMoveHeading??q.a);q.lastMoveHeading=angle}
 action(q,skill.dashRange?5:skill.act,skill.duration,angle);
 rememberPlayerActionAim(q,angle);
 armAmbush(q);
 const dashRange=wolfDashRange(q,skill)
 q.activeMove=dashRange&&dashRange!==skill.dashRange?{...skill,dashRange}:skill;
 if(skill.quakeSkill||skill.act===8)globalThis.chiefCombo?.play(q,skill.quakeSkill?3:4)
 if(skill.blade)swordBegin(q,skill,marked)
 if(skill.ninja){q.ninjaCue=null;q.ninjaDashed=false}
 if(skill.ninja==='Q')q.ninjaMark={start:time,x:q.x,y:q.y,angle:q.a,token:q.contacts}
 if(skill.lance)lancerBegin(q,skill);
 if(wolfRush)q.wolfHuntUntil=0

 if(skill.electricArrow)sfxElectricArrow(q.x,q.y,'draw',q===p);
 if(skill.dashRange&&q.profile.heroClass.id==='wolf'){sfxWolfRush(q);wolfRushStart(q)}
 if(skill.crimsonSlash)sfxCrimsonDash(q);
 if(canSpendPirateBomb(q,index))wild.takeHeld(q)
 else if(!marked)q.profile.skillReady[index]=time+effectiveSkillCooldown(q,skill);
 if(skill.invulnerability)q.inv=Math.max(q.inv,skill.invulnerability);
 runHeroHooks('onCast',q,{skill,index,angle});
 if(controlled(q)){clearQueue(q);setTap(q,false);if(q===p)refreshActiveHud()}
 return true;
}
function finishDodgeAmbush(q){if(q.act===5&&!q.activeMove?.dashRange&&has(q,'ambush')&&time>=q.ambushCd)q.ambushUntil=time+1.5}
function attackFromDodge(q,input=q.dashAttack?q.dashPendingAim:null){
 const heading=q.a
 finishDodgeAmbush(q)
 if(!attack(q,resolveAim(q,input)))return
 if(q.act>=2&&q.act<=4){q.dashHeading=heading;q.dashCarry=.10}
}
function onKillRewards(q,victim,gap,top,huntEarned=false){
 if(!q.hp)return
 wild.reward(q,gap,top)
 if(has(q,'bloodlust')){
  applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*.08)))
  q.stamina=Math.min(maxStamina(q),q.stamina+1)
 }
 if(huntEarned&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')){
  q.wolfHuntUntil=time+3
  q.profile.skillReady[1]=time
  if(q===p){notify('Săn Đuổi · Hồi ngay Lao Cắn');refreshActiveHud()}
 }
 if(has(q,'phantom_reset')&&q.profile.skillReady.length>0){
  q.profile.skillReady[0]=0
  if(q===p)refreshActiveHud()
 }
 runHeroHooks('onKill',q,{victim})
}
function settleAssists(killer,victim,impactAt=time){
 for(const [helper,at] of victim.assistHits){
  if(helper!==killer.profile&&helper!==victim.profile&&at<=impactAt+CONTACT_EPS&&impactAt-at<=ASSIST_WINDOW+1e-9){
   helper.assists++;
   const ally=units.find(u=>u.profile===helper&&u.hp>0);
   if(ally)wild.heal(ally,.05)
   if(ally&&has(ally,'bloodlust'))applyRecovery(ally,Math.min(maxHp(ally),ally.hp+Math.round(maxHp(ally)*.03)));
  }
 }
 victim.assistHits.clear()
}
function triggerPlunder(q,o){
 if(q!==o&&time>=(q.profile.plunderReady||0)&&wild.dropHeld(o)){
  q.profile.plunderReady=time+10
  coreBurst('bag',o,o.x,o.y-26,aim(q,o))
  return true
 }
 return false
}
const shieldBreakActions=new WeakMap(),shieldBreakTimes=new WeakMap(),shieldContactEffects=new WeakMap(),staminaBreakActions=new WeakSet()
const thirdBasic=(q,m,id)=>{
 if(id!==4)return false
 if(m.wind==='A3'||m.pokerCard==='basic'||m.pokerStaff===3)return true
 const kit=baseBasicKit(q)
 return m===kit[2]||m===comboKitCache.get(kit)?.[2]
}
function blockStrike(q,o,m,sourceAct,angle,token=q.contacts,melee=false,contact=null){
 if(shieldBreakActions.get(token)===o)return true
 const broken=shieldBreakTimes.get(o),ward=contact&&broken&&contact.shield===broken.deadline&&Math.abs(time-broken.at)<=CONTACT_EPS?contact:o
 const key=m.spinToken===token&&Number.isInteger(m.spinLap)?'spin:'+m.spinLap:null
 let contacts=key?shieldContactEffects.get(token):null,targets=contacts?.get(key)
 const repeat=!!targets?.has(o)
 if(!wild.block(o,angle,melee?q:null,ward,repeat,q))return false
 if(m.blade==='q'&&melee){
  m.qShieldStopped=true
  token.add(o)
  if(q.contacts===token&&q.activeMove===m)q.hit=true
 }
 if(key&&!repeat){
  if(!contacts){contacts=new Map();shieldContactEffects.set(token,contacts)}
  if(!targets){targets=new WeakSet();contacts.set(key,targets)}
  targets.add(o)
 }
 if(ward===o&&q!==o&&o.hp&&thirdBasic(q,m,sourceAct)&&has(q,'shield_break')&&!shieldBreakActions.has(token)&&time>=(q.profile.shieldBreakReady||0)){
  shieldBreakTimes.set(o,{at:time,deadline:o.shield})
  wild.lowerShield(o)
  shieldBreakActions.set(token,o)
  q.profile.shieldBreakReady=time+8
  coreBurst('guard',o,o.x+Math.cos(angle)*38,o.y-28+Math.sin(angle)*38)
  if(o===p||visible(o,p))spawnFloat(o.x,o.y-144*bodyScale(o),'Phá Khiên','#ffe3a0',19,78,.8)
 }
 return true
}
function triggerStaminaBreak(q,o,token){
 if(q===o||!o.hp||o.stamina<=0||staminaBreakActions.has(token)||time<(q.profile.staminaBreakReady||0))return
 o.stamina=Math.max(0,o.stamina-1)
 staminaBreakActions.add(token)
 q.profile.staminaBreakReady=time+6
 coreBurst('energy',o)
 if(o===p||visible(o,p))spawnFloat(o.x,o.y-144*bodyScale(o),'Phá Thể Lực','#ffc36b',19,78,.8)
}
function triggerBattleMomentum(q,o,dealt,m){
 if(!q?.hp||!q.profile||!o?.profile||!o.hp||q===o||!(dealt>0)||m.tick||m.isItem||!has(q,'battle_momentum')||time<(q.profile.battleMomentumReady||0))return false
 const max=maxStamina(q)
 if(max-q.stamina<.75-1e-9)return false
 q.stamina=Math.min(max,q.stamina+.75)
 q.profile.battleMomentumReady=time+5
 return true
}
function wolfDrain(q,dealt,bleed=false){
 if(!q?.hp||q.profile.activeForm!=='wolf'||!(dealt>0)||!Number.isFinite(dealt))return 0
 const skill=q.profile.heroClass.skills[0],before=q.hp,amount=Math.min(Math.max(0,maxHp(q)-before),dealt*(bleed?skill.bleedLifestealPct:skill.lifestealPct))
 if(amount<=0)return 0
 applyRecovery(q,before+amount)
 if(controlled(q)){
  const prev=q.wolfDrainFeedback,active=prev&&time>=prev.start&&time<prev.until
  q.wolfDrainFeedback={amount:(active?prev.amount:0)+amount,start:active?prev.start:time,until:active?prev.until:time+1.2}
 }
 return amount
}
function wolfHitDrain(q,o,dealt,direct,bleed){
 if(q===o||!q.hp||q.profile.activeForm!=='wolf'||!(dealt>0))return
 const gained=wolfDrain(q,dealt,bleed)
 if(direct)vfxLifesteal(o,q,gained>0)
}
function directAttackKind(m){
 if(m.isItem||m.tick||m.exact)return null
 if(m.spinToken||m.wolfRush||m.sweep===spinMove.sweep||m.pokerCard==='heart'||m.pokerCard==='diamond'||m.cooldown>0)return 'skill'
 return 'basic'
}
function offensiveSpecialization(q,m){
 const kind=directAttackKind(m)
 return !kind?1:has(q,'keen')?1.12:kind==='basic'&&has(q,'basic_focus')?1.22:kind==='skill'&&has(q,'spellcraft')?1.18:1
}
function hit(q,o,m,launch=false,damageOnly=false,tradeRewards=null,sourceAct=q.act,projectileAngle=null,ambushHit=null,arrowVolley=0,contact=null,actionToken=q.contacts,impactAt=time){
 if(crater.held(o)||crater.held(q))return false
 if(!m||m.damage!==undefined&&(!Number.isFinite(m.damage)||m.damage<0)||m.basicDamageMult!==undefined&&(!Number.isFinite(m.basicDamageMult)||m.basicDamageMult<0)||projectileAngle!==null&&!Number.isFinite(projectileAngle)||contact?.angle!==undefined&&!Number.isFinite(contact.angle))return false;
 const sameVolley=arrowVolley&&o.volleyInv===arrowVolley;
 if(!o.hp||(!contact&&((o.inv&&!sameVolley&&!m.tick)||(projectileAngle===null&&!m.isItem&&!m.tick&&!(m.quakeSkill?quakeTerrainPath(q,o):clearPath(q,o))))))return false
 const a=contact?.angle??projectileAngle??aim(q,o),old=o.hp;
 if(!Number.isFinite(a)||!Number.isFinite(old))return false;
 if(!m.tick&&!m.isItem&&projectileAngle===null&&blockStrike(q,o,m,sourceAct,contact?a+Math.PI:aim(o,q),actionToken,true,contact))return false
 if(!m.tick&&projectileAngle!==null&&blockStrike(q,o,m,sourceAct,projectileAngle+Math.PI,actionToken,false,contact))return false
 if((m.damage>0||m.basicDamageMult>0)&&jackpot.absorb(o))return false
 const baseAmount=m.basicDamageMult?basicKit(q)[0].damage*m.basicDamageMult:m.damage;
 const execThresh=has(q,'slasher_reaper_edge')?.50:.35;
 const execBonus=m.executeBonus?(has(q,'slasher_reaper_edge')?m.executeBonus+10:m.executeBonus):0;
 const executing=execBonus>0&&old<=maxHp(o)*execThresh;
 const bonus=(executing?execBonus:0)+(thirdBasic(q,m,sourceAct)&&has(q,'lance_point')?5:0);
 const isAmbush=m.isItem||m.tick?false:(ambushHit??q.ambushArmed);
 const baseDmgMult=m.isItem||m.tick?1:((!m.cooldown||m.basicDamageMult||m.pokerScaleBasic||m.scaleBasic)?levelDmgMult(q):1);
 const atkMult=baseDmgMult*(m.isItem||m.tick?1:offensiveSpecialization(q,m)*(q.large>impactAt?1.15:1))*(m.quakeSkill&&has(q,'jungle_quake_wide')?1.25:1)*(isAmbush?1.25:1)*(sameVolley?.5:1)*(m.pokerSpade?1.2:1)*(q.profile.heroClass===pokerManHero&&Boolean(m.pokerCard)&&!m.isItem&&!m.tick&&has(q,'poker_card_god')?1.1:1);
 const defMult=(has(o,'druid_bear_hide')&&old<.4*maxHp(o)?.85:1)*(has(o,'guard')?.85:1)*((contact?.act??o.act)===8&&has(o,'cyclone_armor')?.75:1)*(o.activeMove?.lance==='q'?.7:1)*(!m.isItem&&!m.tick&&q!==o?armorSpecializationMult(o,projectileAngle!==null):1);
 const damage=m.exact?Math.round(baseAmount):m.tick?Math.round(baseAmount):Math.round((baseAmount+bonus)*atkMult*defMult);
 if(!Number.isFinite(damage)||damage<0)return false;
 o.hp=Math.max(0,o.hp-damage)
 if(old>o.hp)recordDamage(o,q,old-o.hp,controlled(o)?damageSource(m,sourceAct,arrowVolley):null)
 const huntEarned=!o.hp&&old>0&&!m.tick&&!m.isItem&&sourceAct===4&&projectileAngle===null&&m.wolfHuntToken&&!m.wolfHuntToken.has('hunt')&&q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')
 if(huntEarned)m.wolfHuntToken.add('hunt')
 const gap=o.profile.level-q.profile.level,top=!o.hp&&leads(q)
 if(o.hp<old){o.lastCombat=q.lastCombat=time;wild.reveal(o)}
 o.hitFlash=time+.14
 if(matchMode==='practice'&&q===p&&o!==p&&old>o.hp)practiceLog.push({t:time,dmg:old-o.hp})
 if(o.hp<old&&q!==o)o.assistHits.set(q.profile,impactAt)
 if(q.hp&&o.hp<old&&sourceAct===8&&m.spinToken&&has(q,'jungle_titan_fury')){
  const key='heal:'+m.spinLap
  if(!m.spinToken.has(key)){
   m.spinToken.add(key)
   applyRecovery(q,Math.min(maxHp(q),q.hp+Math.round(maxHp(q)*.04)))
  }
 }
 const drainDirect=!m.tick&&!m.isItem&&Boolean(m.range),drainBleed=m.tick&&m.dotKind==='bleed'
 if(!tradeRewards)wolfHitDrain(q,o,old-o.hp,drainDirect,drainBleed)
 if(old>o.hp&&o.pokerStealthUntil>time)o.pokerStealthUntil=0
 if(o.hp&&m.status?.type==='bleed'&&!pokerSpadeImmune(o,impactAt)){
  (o.bleed??=[]).push({profile:q.profile,next:time+1,left:jackpot.resist(o,m.status.duration+(has(q,'druid_bleed_1')?2:0),'bleed'),status:m.status})
 }
 const immuneCc=contact?.immuneCc??controlImmuneAt(o,impactAt);
 if(old===o.hp&&o.hp&&!immuneCc&&(!damageOnly||m.status?.type==='paralyze'||m.status?.type==='stun'||m.ninja==='E'))markDuel(q,o)
 if(o.hp&&m.status?.type==='paralyze'&&!immuneCc){
  o.paralyzeUntil=Math.max(o.paralyzeUntil||0,time+jackpot.resist(o,m.status.duration,'paralyze'))
  if(o===p||visible(o,p))spawnFloat(o.x,o.y-134*bodyScale(o),'Tê liệt','#42e3ff',18,68,.8)
 }
 if(m.ninja==="E"){damageOnly=true;if(!immuneCc&&o.hp)o.ninjaSlowUntil=impactAt+jackpot.resist(o,1,'slow')}
 const shockStun=m.electricArrow&&has(q,'penetrator_shock_arrow');
 if(o.hp&&(m.status?.type==='stun'||shockStun)&&!immuneCc){
  launch=false
  const stunDur=shockStun?.5:(m.mobileStomp&&has(q,'druid_bear_stun')?m.status.duration+1:m.status.duration);
  o.stunUntil=Math.max(o.stunUntil||0,time+jackpot.resist(o,stunDur,'stun'))
  if(m.pullToDistance)damageOnly=false
 }
 const pulls=Boolean(sourceAct===4&&m.comboPull&&!m.wolfRush&&!m.cooldown&&!m.tick&&!m.isItem&&old>o.hp&&o.hp&&!immuneCc&&beginComboPull(q,o,actionToken,impactAt))
 const up=(launch&&!immuneCc)||!o.hp
 if((!immuneCc&&!damageOnly)||!o.hp){
  if(o.activeMove&&!o.hit&&o.t<o.activeMove.impact&&!o.activeMove.dashRange&&(o.profile.heroClass===druidHero||o.profile.activeForm)){
   const slot=o.profile.heroClass.skills.indexOf(o.activeMove)
   if(slot>=0)o.profile.skillReady[slot]=0
  }
  action(o,up?7:6,up?(m.wind==="Q"&&o.hp?(m.windBack?.505:1.01):.76):(sourceAct===8?.29:has(o,'resolve')?.15:.21),a+Math.PI)
  if(up&&o.hp&&jackpot.active(o))o.dur=jackpot.resist(o,o.dur,'launch')
  if(o.profile.heroClass===ninjaHero&&o.hp)ninjaArt.sound(o,up?"Air":"Hit")
  if(o.hp&&time<o.stunUntil)o.dur=Math.max(o.dur,o.stunUntil-time)
  o.v=pulls?0:m.kick*(up?3:1)*(has(o,'resolve')?.7:1);o.dir=m.spinPull&&o.hp?a+Math.PI:a;o.inv=up?(m.windBack&&o.hp?.34:.68)*(jackpot.active(o)?.5:1):.14;o.volleyInv=0
  o.pendingSkill=null
  if(controlled(o))clearQueue(o);else o.next=time+.42
 }else if(!m.tick){o.inv=.14;o.volleyInv=arrowVolley||0}
 const basicAct=m.range&&!m.cooldown&&!m.tick&&!m.isItem&&sourceAct>=2&&sourceAct<=4?sourceAct:0
 const grove=q.profile.heroClass.id==='druid'&&m.projectileRange?(m.projectileKind||m.status?.type):null;
 const hitOpts={swordBasic:q.profile.heroClass===swordHero?basicAct:0,wolfRush:m.wolfRush, wolfAct:q.profile.heroClass.id==='wolf'?basicAct:0,grove,angle:a,twin:!!arrowVolley,electricArrow:m.electricArrow,bowAct:q.profile.heroClass.id==='marksman'&&m.projectileRange&&!m.cooldown&&!arrowVolley&&sourceAct>=2&&sourceAct<=4?sourceAct:0,crimson:m.crimsonSlash,bladeAct:q.profile.heroClass.id==="assassin"?basicAct:0,clubSpin:sourceAct===8&&q.profile.heroClass.id==='frontliner'&&m.sweep===spinMove.sweep,clubAct:q.profile.heroClass.id==='frontliner'?basicAct:0,bearAct:q.profile.heroClass.id==='bear'?basicAct:0,ambush:isAmbush,execute:executing,launch:up,sameVolley,isTrap:Boolean(m.isItem),isDot:m.tick?(m.dotKind||'venom'):null};
 const plunder=old>o.hp&&o.hp>0&&has(q,'plunder')&&thirdBasic(q,m,sourceAct);
 const staminaBreak=old>o.hp&&o.hp>0&&thirdBasic(q,m,sourceAct)&&has(q,'stamina_break');
 if(tradeRewards){
  tradeRewards.push({q,o,gap,top,impactAt,drainDirect,drainBleed,dealt:old-o.hp,ko:!o.hp,plunder,huntEarned,staminaBreak,actionToken,momentumMove:m});
  vfxHit(q,o,old-o.hp,hitOpts);
  runHeroHooks('onHit',q,{target:o,move:m,damage,dealt:old-o.hp,launch,sourceAct});
  return true
 }
 if(plunder)triggerPlunder(q,o)
 if(staminaBreak)triggerStaminaBreak(q,o,actionToken)
 triggerBattleMomentum(q,o,old-o.hp,m)
 gainDamageXP(q,old-o.hp)
 vfxHit(q,o,old-o.hp,hitOpts);
 if(!o.hp){settleAssists(q,o,impactAt);q.profile.kills++;o.profile.deaths++;wins[+(q!==p)]++;kda();syncFfaHeader(true);o.dead=time+1.2;gainXP(q,40);recordElimination(o,q);vfxKill(o,q);onKillRewards(q,o,gap,top,huntEarned);spill(o);loseLevel(o);if(o===p)showChoices()}
 runHeroHooks('onHit',q,{target:o,move:m,damage,dealt:old-o.hp,launch,sourceAct});
 return true
}
function strikeMeleeTargets(q,m){
 const reach=m.range*1.78*bodyScale(q),path=m.quakeSkill?quakeTerrainPath:clearPath
 if(m.ninja==='Q'){
  wild.melee(q,reach,m.arc,q.a,m.beat,path)
  redirectBomb(q,reach,m.arc,q.a,path)
 }else strikeBomb(q,reach,m.arc,q.a,path)
}
let meleeSliceClock=null
function recordMeleeImmunity(o,at){
 if(meleeSliceClock)meleeSliceClock.writes.set(o,{token:o.contacts,inv:Math.max(0,o.inv-Math.max(0,meleeSliceClock.dt-at))})
}
function checkSpin(q,targets,dt){
 const start=Math.max(0,q.t-dt),end=Math.min(q.t,spinMove.duration)
 if(end<=start)return
 for(let lap=0;lap<3;lap++){
  const lo=Math.max(start,lap*.5),hi=Math.min(end,(lap+1)*.5)
  if(hi<=lo)continue
  wild.melee(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,q.a,lap)
  const a0=spinAngle(q,lo),a1=spinAngle(q,hi);if(!clashRedirectedLaps?.get(q.contacts)?.has(lap))strikeBomb(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,a1)
  for(const o of targets){
   const key=lap+':'+units.indexOf(o)
   const at=Math.max(0,lo-(q.t-dt),meleeSliceClock?.expiring.get(o)||0)
   if(at>=hi-(q.t-dt)||!o.hp||o.inv||q.contacts.has(key)||!spinTouches(q,o))continue
   const first=!q.contacts.has(o)
   if(hit(q,o,spinContactMove(q,first,lap),false,!first,null,q.act,null,null,0,null,q.contacts,time-dt+at)){
    recordMeleeImmunity(o,at);q.contacts.add(key);q.contacts.add(o)
   }
  }
 }
}
function inSwing(q,o,m,at=0){
 if(!(q.hp>0&&o.hp>0&&o.inv<=at+CONTACT_EPS))return false
 if(m.ninja){
  const dx=o.x-q.x,dy=o.y-q.y,c=Math.cos(q.a),s=Math.sin(q.a),f=dx*c+dy*s
  return (m.beat===2?f>=0&&f<=250+1e-6&&Math.abs(dy*c-dx*s)<=22+1e-6:Math.hypot(dx,dy)<=m.range*1.78+1e-6&&Math.cos(aim(q,o)-q.a)>=Math.cos(m.arc)-1e-6)&&clearPath(q,o)
 }
 if(m.quakeSkill)return quakeZoneContains(quakeFootprint(q,m),o)
 return dist(q,o)<m.range*1.78*bodyScale(q)&&Math.cos(aim(q,o)-q.a)>=Math.cos(m.arc)&&clearPath(q,o)
}
function finishTradeRewards(events){
 const deaths=events.filter(e=>e.ko)
 for(const {q,o,dealt,drainDirect,drainBleed} of events)wolfHitDrain(q,o,dealt,drainDirect,drainBleed)
 for(const {q,o,plunder,staminaBreak,actionToken,dealt,momentumMove} of events){
  if(plunder)triggerPlunder(q,o)
  if(staminaBreak)triggerStaminaBreak(q,o,actionToken)
  triggerBattleMomentum(q,o,dealt,momentumMove)
 }
 for(const {q,o,dealt,ko,impactAt} of events){
  gainDamageXP(q,dealt)
  if(ko){settleAssists(q,o,impactAt);q.profile.kills++;o.profile.deaths++;wins[+(q!==p)]++;o.dead=time+1.2;gainXP(q,40);recordElimination(o,q);vfxKill(o,q)}
 }
 for(const {o} of deaths)o.hp=0
 for(const {q,o,ko,gap,top,huntEarned} of events)if(ko)onKillRewards(q,o,gap,top,huntEarned)
 for(const {o} of deaths){spill(o);loseLevel(o);if(o===p)showChoices()}
 if(deaths.length){kda();syncFfaHeader(true)}
}
function dueContact(r,o,dt){
 const q=r.q;if(!q.hp||!o.hp||crater.held(q)||crater.held(o)||q.contacts!==r.token)return null
 if(r.swordTargets){
  const at=r.swordTargets.get(o)
  return at!==undefined&&!r.token.has(o)?{r,o,m:r.m,at,damageOnly:true,swordContact:true}:null
 }
 if(r.rideTargets){
  const v=r.rideTargets.get(o)
  return v&&lancerRideCanContact(r.m,r.token,o)?{r,o,m:r.m,at:v.at,rideAngle:v.angle}:null
 }
 const available=Math.max(o.inv,meleeSliceClock?.expiring.get(o)||0)
 if(r.id!==8){
  if(q.hit||r.lanceBeat!==undefined&&q.activeMove?.beat!==r.lanceBeat||available>r.at+CONTACT_EPS||!inSwing(q,o,r.m,r.at))return null
  return {r,o,m:r.m,at:r.at,launch:r.id===4,damageOnly:r.lanceBeat!==undefined&&r.lanceBeat!==lancerBeats.length-1}
 }
 if(!spinTouches(q,o)||!clearPath(q,o))return null
 for(let lap=0;lap<3;lap++){
  const lo=Math.max(r.t+available,lap*.5),hi=Math.min(r.t+dt,(lap+1)*.5)
  const key=lap+':'+units.indexOf(o)
  if(hi<=lo||r.token.has(key))continue
  const first=!r.token.has(o)
  return {r,o,at:lo-r.t,m:spinContactMove(q,first,lap),damageOnly:!first,key}
 }
 return null
}
const CONTACT_EPS=1e-7
function fighterEventTimes(dt){
 const times=[]
 for(const q of units){
  if(!q.hp||crater.held(q))continue
  if(q.act===8){
   const r={q,id:8,t:q.t,token:q.contacts}
   for(const o of units){
    if(o===q||o.shield>time&&Math.cos(aim(o,q)-o.guardAngle)>=.5)continue
    const c=dueContact(r,o,dt)
    if(c)times.push(Math.max(0,c.at))
   }
  }else if(q.activeMove?.blade==='q'&&!q.hit){
   for(const o of units){if(crater.held(o))continue;const at=swordQDue(q,o,dt);if(at!==null)times.push(at)}
  }else if(q.activeMove?.lance){
   if(q.activeMove.lance==='e')for(const o of units){if(crater.held(o))continue;const v=lancerRideDue(q,o,dt);if(v)times.push(v.at)}
   const next=q.activeMove.lance==='q'?lancerBeats[q.activeMove.beat]:(q.t<lancerMountDelay?lancerMountDelay:q.t<lancerRideEnd?lancerRideEnd:undefined)
   if(next>q.t+CONTACT_EPS&&next<=q.t+dt+CONTACT_EPS)times.push(next-q.t)
  }else if(q.act>=2&&q.act<=4&&!q.hit){
   const m=currentStrike(q),at=m.impact-q.t
   if(at<=dt+CONTACT_EPS)times.push(Math.max(0,at))
  }
 }
 return times
}
function contactSlice(dt,times){
 let boundary=Infinity
 for(const q of units)if(q.hp){
  if(q.inv>0&&q.inv<=dt)boundary=Math.min(boundary,q.inv)
  if(q.shield>time&&q.shield-time<=dt)boundary=Math.min(boundary,q.shield-time)
 }
 dt=Math.min(dt,boundary)
 let first=boundary,last=boundary===Infinity?-Infinity:boundary,next=Infinity
 for(const at of times)if(at>=0&&at<=dt+CONTACT_EPS){
  first=Math.min(first,at);last=Math.max(last,at)
 }
 if(last-first<=CONTACT_EPS||first>=dt-CONTACT_EPS)return dt
 for(const at of times)if(at>first+CONTACT_EPS)next=Math.min(next,at)
 return Math.min(dt,first+Math.min(CONTACT_EPS,(next-first)*.5))
}
function stepUnits(dt){
 let rest=dt,count=0
 const end=time
 try{
  while(rest>0){
   time=end-rest
   const slice=count++<48?contactSlice(rest,fighterEventTimes(rest)):rest
   time=end-rest+slice;stepUnitsSlice(slice);rest-=slice
  }
 }finally{time=end}
}
function contactBatch(at,start=time-at){
 const before=new Map()
 for(const q of units)before.set(q,{token:q.contacts,act:q.act,immuneCc:controlImmuneAt(q,start+at),hp:q.hp,inv:q.inv,volleyInv:q.volleyInv,x:q.x,y:q.y,shield:q.shield,guardAngle:q.guardAngle})
 return {at,start,before,rewards:[],affected:new Set()}
}
function dueMelee(dt){
 const due=new Map()
 for(const q of units){
  let m=null,at=0
  if(!q.hp||crater.held(q))continue
  if(q.act!==8){
   if(q.activeMove?.blade==='q'&&!q.hit){
    const hits=new Map()
    for(const o of units){if(crater.held(o))continue;const at=swordQDue(q,o,dt,time-dt);if(at!==null)hits.set(o,at)}
    if(hits.size)due.set(q,{q,m:q.activeMove,at:Math.min(...hits.values()),t:q.t,id:q.act,token:q.contacts,swordTargets:hits})
    continue
   }
   if(q.activeMove?.lance){
    const a=q.activeMove,beat=a.beat,impact=lancerBeats[beat]
    if(a.lance==='e'){
     const hits=new Map()
     for(const o of units){if(crater.held(o))continue;const v=lancerRideDue(q,o,dt);if(v)hits.set(o,v)}
     if(hits.size)due.set(q,{q,m:a,at:Math.min(...[...hits.values()].map(v=>v.at)),t:q.t,id:q.act,token:q.contacts,rideTargets:hits})
    }
    if(a.lance==='q'&&impact!==undefined&&q.t+dt+CONTACT_EPS>=impact)due.set(q,{q,m:lancerStrike(q,a,beat),at:Math.max(0,impact-q.t),t:q.t,id:q.act,token:q.contacts,lanceBeat:beat})
    continue
   }
   if(q.hit||q.act<2||q.act>4)continue
   m=currentStrike(q)
   if(m.projectileRange)continue
   if(q.t+dt+CONTACT_EPS<m.impact)continue
   at=Math.max(0,m.impact-q.t)
  }
  due.set(q,{q,m,at,t:q.t,id:q.act,token:q.contacts})
 }
 return due
}
function prepareMeleeBatch(due,dt,batch=null){
 const contacts=[]
 for(const r of due.values())for(const o of units){
  if(o===r.q)continue
  const v=dueContact(r,o,dt)
  if(v)contacts.push(v)
 }
 if(!batch&&contacts.length<2&&!contacts.some(v=>v.swordContact))return null
 const first=batch?.at??Math.min(...contacts.map(v=>v.at))
 if(!batch&&[...due.values()].some(r=>r.id!==8&&r.at<first-CONTACT_EPS))return null
 let plans=contacts.filter(v=>Math.abs(v.at-first)<=CONTACT_EPS)
 if(!batch&&new Set(plans.map(v=>v.r.q)).size<2&&!plans.some(v=>v.swordContact))return null
 const swordMoved=prepareSwordContacts(plans,first)
 plans=prepareLancerContacts(plans).filter(v=>{
  const q=v.r.q,o=v.o
  if(v.swordContact)return swordQTouches(q,o)
  if(!swordMoved.has(q)&&!swordMoved.has(o))return true
  if(v.r.rideTargets)return dist(q,o)<=29*(bodyScale(q)+bodyScale(o))+1e-6&&Math.cos(aim(q,o)-q.a)>=.42-CONTACT_EPS&&clearPath(q,o)
  return v.r.id===8?spinTouches(q,o)&&clearPath(q,o):inSwing(q,o,v.m,v.at)
 })
 if(!batch)batch=contactBatch(first,time-dt)
 else{
  for(const q of swordMoved)Object.assign(batch.before.get(q),{x:q.x,y:q.y})
  for(const v of plans)if(v.r.rideTargets)Object.assign(batch.before.get(v.r.q),{x:v.r.q.x,y:v.r.q.y})
 }
 const sources=new Map()
 for(const v of plans){
  const q=v.r.q,o=v.o
  if(!sources.has(q))sources.set(q,{r:v.r,plans:[]})
  sources.get(q).plans.push(v)
  v.contact={...batch.before.get(o),angle:aim(q,o)}
  v.ambush=q.ambushArmed
 }
 for(const {r,plans:swings} of sources.values()){
  const q=r.q
  if(r.rideTargets||r.swordTargets)continue
  if(r.lanceBeat!==undefined)lancerConsumeBeat(q,r.lanceBeat)
  else if(r.id!==8){
   q.hit=true;strikeMeleeTargets(q,r.m)
   if(r.m.quakeSkill)quakeZoneImpact(q,r.m,batch.start+batch.at);else vfxSlash(q,r.m)
  }else{
   if(!clashRedirectedLaps)clashRedirectedLaps=new Map()
   let done=clashRedirectedLaps.get(r.token)
   if(!done){done=new Set();clashRedirectedLaps.set(r.token,done)}
   for(const v of swings){
    const lap=Number(v.key.split(':')[0])
    if(done.has(lap))continue
    const hi=Math.min(r.t+dt,(lap+1)*.5)
    strikeBomb(q,spinMove.range*spinScale(q)*bodyScale(q),Math.PI,spinAngle(q,hi));done.add(lap)
   }
  }
 }
 return {batch,plans}
}
function applyMeleeBatch(prepared){
 const {batch,plans}=prepared
 const ordered=swordShieldContactOrder(plans)
 for(const v of ordered){
  if(v.swordContact&&v.r.m.qShieldStopped)continue
  const q=v.r.q,o=v.o
  const hitOk=v.r.rideTargets?lancerRideHit(q,o,v.m,v.r.token,batch.start+v.at,batch.rewards,v.r.id,v.ambush,v.contact):hit(q,o,v.m,!!v.launch,!!v.damageOnly,batch.rewards,v.r.id,null,v.ambush,0,v.contact,v.r.token,batch.start+v.at)
  if(!hitOk)continue
  if(v.key){v.r.token.add(v.key);v.r.token.add(o)}
  if(v.swordContact)v.r.token.add(o)
  batch.affected.add(o)
 }
}
function completeContactBatch(batch,dt,remainder){
 for(const o of batch.affected){
  const elapsed=Math.min(dt,Math.max(0,batch.at))
  if(o.contacts!==batch.before.get(o).token){
   o.cd=Math.max(0,o.cd-elapsed)
   if(time>=o.regen)o.stamina=Math.min(maxStamina(o),o.stamina+elapsed/(has(o,'dodge')?1:1.3))
   remainder.set(o,dt-elapsed)
  }else o.inv+=elapsed
 }
 finishTradeRewards(batch.rewards)
}
function stepUnitsSlice(dt,externalRemainder=null){
 const previous=meleeSliceClock,clock={dt,expiring:new Map(),writes:new Map()}
 meleeSliceClock=clock
 try{
  for(const q of units)if(q.inv>0&&q.inv<=dt+1e-12){clock.expiring.set(q,q.inv);q.inv=0;q.volleyInv=0}
  runUnitsSlice(dt,externalRemainder)
 }finally{
  for(const [q,v] of clock.writes)if(q.contacts===v.token)q.inv=v.inv
  meleeSliceClock=previous
 }
}
function runUnitsSlice(dt,externalRemainder){
 if(!externalRemainder)clashRedirectedLaps=null
 const due=dueMelee(dt)
 if(due.size<2&&![...due.values()].some(r=>r.swordTargets)){for(const q of units)step(q,q===p?b:p,externalRemainder?.get(q)??dt);return}
 const remainder=externalRemainder??new Map()
 if(!externalRemainder){
  const prepared=prepareMeleeBatch(due,dt)
  if(prepared){applyMeleeBatch(prepared);completeContactBatch(prepared.batch,dt,remainder)}
 }
 for(const q of units){
  const r=due.get(q)
  if(r&&!r.swordTargets&&q.contacts===r.token&&q.hp){
   let best=null
   for(const s of due.values()){
    if(s===r||s.swordTargets)continue
    const a=dueContact(r,s.q,dt),b=a&&dueContact(s,q,dt)
    if(a&&b&&(!best||Math.min(a.at,b.at)<Math.min(best[0].at,best[1].at)))best=[a,b]
   }
   if(best){
    const [a,b]=best,same=Math.abs(a.at-b.at)<1e-7
    const swings=same?best:[a.at<b.at?a:b],rewards=same?[]:null
    const original=swings.map(v=>v.r.id===8?[v]:units.filter(o=>o!==v.r.q).map(o=>dueContact(v.r,o,dt)).filter(Boolean))
    const plans=original.some(group=>group.some(v=>v.r.rideTargets))?[prepareLancerContacts(original.flat())]:original
    for(const v of swings){
     const u=v.r.q;
     if(v.r.rideTargets)continue
     if(v.r.lanceBeat!==undefined)lancerConsumeBeat(u,v.r.lanceBeat)
     else if(v.r.id!==8){
      u.hit=true;strikeMeleeTargets(u,v.m);if(v.m.quakeSkill)quakeZoneImpact(u,v.m,time-dt+v.at);else vfxSlash(u,v.m)
     }else{
      if(!clashRedirectedLaps)clashRedirectedLaps=new Map();
      let done=clashRedirectedLaps.get(v.r.token);
      if(!done){done=new Set();clashRedirectedLaps.set(v.r.token,done)}
      for(let lap=0;lap<3;lap++){
       const lo=Math.max(v.r.t,lap*.5),hi=Math.min(v.r.t+dt,(lap+1)*.5);
       if(hi<=lo||done.has(lap))continue;
       strikeBomb(u,spinMove.range*spinScale(u)*bodyScale(u),Math.PI,spinAngle(u,hi));done.add(lap)
      }
     }
    }
    for(const group of plans)for(const v of group){
     const src=v.r.q,o=v.o,previous=o.contacts
     const hitOk=v.r.rideTargets?lancerRideHit(src,o,v.m,v.r.token,time-dt+v.at,rewards,v.r.id):hit(src,o,v.m,!!v.launch,!!v.damageOnly,rewards,v.r.id,null,null,0,null,v.r.token,time-dt+v.at)
     if(!hitOk)continue
     if(v.key){v.r.token.add(v.key);v.r.token.add(o)}
     if(o===a.r.q||o===b.r.q){
      const elapsed=Math.min(dt,v.at)
      if(o.contacts!==previous){
       o.cd=Math.max(0,o.cd-elapsed)
       if(time>=o.regen)o.stamina=Math.min(maxStamina(o),o.stamina+elapsed/(has(o,'dodge')?1:1.3))
       remainder.set(o,dt-elapsed)
      }else{
       o.inv+=elapsed
      }
     }
    }
    if(rewards)finishTradeRewards(rewards)
   }
  }
  due.delete(q)
  step(q,q===p?b:p,remainder.get(q)??dt)
 }
}
function advanceBasicLeap(q,m,dt,enemies){
 if(q.basicLeapBlocked||q.hit)return
 const end=m.impact*.8
 const from=clamp((q.t-dt)/end,0,1),to=clamp(q.t/end,0,1)
 let left=m.basicLeapRange*(to-from)
 if(left<=0)return
 const c=Math.cos(q.a),s=Math.sin(q.a)
 for(const o of enemies){
  const dx=o.x-q.x,dy=o.y-q.y,forward=dx*c+dy*s,lateral=dx*s-dy*c
  const radius=29*(bodyScale(q)+bodyScale(o))
  if(forward<=0||Math.abs(lateral)>=radius)continue
  left=Math.min(left,Math.max(0,forward-Math.sqrt(radius*radius-lateral*lateral)))
 }
 const blocked=left<m.basicLeapRange*(to-from)-1e-8
 while(left>1e-8){
  const d=Math.min(6,left),x=q.x,y=q.y
  if(!safeXY(x+c*d,y+s*d)){
   let lo=0,hi=d
   for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(safeXY(x+c*mid,y+s*mid))lo=mid;else hi=mid}
   if(lo>1e-8)shift(q,q.a,lo)
   q.basicLeapBlocked=true;break
  }
  shift(q,q.a,d)
  if(Math.hypot(q.x-x-c*d,q.y-y-s*d)>1e-6){q.basicLeapBlocked=true;break}
  left-=d
 }
 if(blocked||left>1e-8)q.basicLeapBlocked=true
}
function advanceCastDash(q,dt){
 const dur=q.stompDashDur
 const from=q.stompDashT,to=Math.min(dur,from+dt)
 const wave=t=>.7*dur/Math.PI*Math.sin(Math.PI*t/dur)
 shift(q,q.stompDashA,320*(to-from+wave(to)-wave(from)))
 q.stompDashT=to
 if(to>=dur){q.stompDashDur=0;q.stompDashT=0}
}
function advanceStride(q,moved,dt){
 if(q.act!==1&&!q.activeMove?.mobileStomp&&!q.activeMove?.mobileCast)return;
 if(moved>.1){
  q.moving=true;q.stride+=moved/54;
  q.stepDust-=dt;
  const boosted=time<(q.speedUntil||0)||time<(q.rushUntil||0);
  if(q.stepDust<=0){vfxStepDust(q,boosted);q.stepDust=boosted?.11:.18;}
 }else q.stepDust=0;
 q.walkBlend=clamp(q.walkBlend+(q.moving?dt/.10:-dt/.13),0,1);
}
function skillSteeringTarget(q,enemies){
 const brain=botBrains.get(q),v=brain?.foe
 if(!v||!v.hp||crater.held(v)||!enemies.includes(v)||botSq(q,v)>390**2||!visible(v,q)||!clearPath(q,v)){
  if(brain)brain.track=null
  return null
 }
 return botTrack(q,brain,v)
}
function step(q,o,dt){
 if(crater.held(q))return
 if(!controlled(q)&&bot&&q.hp&&q.act!==1){
  const brain=botBrains.get(q)
  if(brain?.track&&time>=brain.track.next)skillSteeringTarget(q,units)
 }
 const enemies=units.filter(v=>v!==q&&v.hp&&!crater.held(v));
 let ox=q.x,oy=q.y;q.moving=false;q.t+=dt;q.cd=Math.max(0,q.cd-dt);q.inv=Math.max(0,q.inv-dt);if(!q.inv)q.volleyInv=0;if(time>=q.regen&&q.act!==5)q.stamina=Math.min(maxStamina(q),q.stamina+dt/(has(q,'dodge')?1:1.3));
 if(q.swordMark&&!swordTarget(q)){q.swordMark=null;if(q.hp)swordArt.sound(q,"e-return")}
 if(q.wallPull&&advanceWallPull(q,dt)){
  advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt)
  return
 }
 if(q.activeMove?.ninja==='Q'&&q.t>=q.dur&&q.stompDashDur>0){
  const elapsed=q.stompDashT
  action(q,5,q.stompDashDur,q.stompDashA,true)
  q.t=elapsed+dt
 }
 if(q.pendingSkill&&q.pendingSkill.expiresAt&&time>q.pendingSkill.expiresAt){q.pendingSkill=null;if(q===p)refreshActiveHud()}
 if(q.pendingSkill&&q.hp&&(q.act===1||q.t>=q.dur||(!q.activeMove&&q.act>=2&&q.act<=4&&q.hit))&&!q.activeMove?.rapid){
  const {index,angle,useLiveAim,aimInput}=q.pendingSkill
  q.pendingSkill=null
  if(q.t>=q.dur){finishDodgeAmbush(q);action(q,1,0,q.a)}
  castHeroSkill(q,index,controlled(q)&&useLiveAim?resolveAim(q,aimInput):angle)
 }
 if(q.activeMove?.blade==="q"||q.activeMove?.blade==="rush"){swordStep(q,enemies,dt);return}
 if(q.activeMove?.ninja)ninjaStep(q,dt,enemies)
 if(q.activeMove?.lance){lancerStep(q,enemies,dt);return}
 if(q.activeMove?.dashRange){
  const limit=q.activeMove.dashRange,startDist=q.dashDistance||0
  let left=Math.min((q.activeMove.dashSpeed??640)*dt,limit-startDist)
  while(true){
   const victim=enemies.find(v=>!v.inv&&dist(q,v)<=29*(bodyScale(q)+bodyScale(v))+1e-6&&(v.x-q.x)*Math.cos(q.a)+(v.y-q.y)*Math.sin(q.a)>=0&&clearPath(q,v))
   if(victim){
    const hitA=aim(q,victim)
    const huntSource=q.profile.activeForm==='wolf'&&has(q,'druid_wolf_hunt')
    const wolf=q.profile.activeForm==='wolf',duration=wolf?.27:.30,impact=wolf?.085:.10
    action(q,4,duration,hitA)
    q.activeMove={...basicKit(q)[2],duration,impact,wolfRush:true,wolfHuntToken:huntSource?q.contacts:null}
    return
   }
   if(q.dashDistance>=limit){action(q,1,0,q.a);return}
   if(left<=0)break
   const d=Math.min(6,left),x=q.x,y=q.y
   shift(q,q.a,d)
   left-=d
   q.dashDistance+=d
   if(Math.hypot(q.x-x,q.y-y)<d-.01){action(q,1,0,q.a);return}
  }
  return
 }
 if(q.activeMove?.rapid&&q.t>=q.dur){
  action(q,3,.24,q.a)
  q.activeMove={...basicKit(q)[1],duration:.24,impact:.09}
 }
 if(q.act===8&&q.t>=q.dur)checkSpin(q,enemies,dt);
 if(q.act===7&&q.t>=q.dur*.84&&!q.landedFx){q.landedFx=true;vfxLand(q);}
 if(controlled(q)&&q.act===5&&q.dashAttack&&q.t>=q.dur*.55)attackFromDodge(q)
 if(q.tripleShots>0&&q.tripleShotsUntil>0&&time>=q.tripleShotsUntil){
  q.tripleShots=0;
  q.tripleShotsUntil=0;
  const idx=q.tripleShotSkillIndex,sk=q.profile.heroClass.skills[idx];
  if(sk)q.profile.skillReady[idx]=time+sk.cooldown*(has(q,'haste')?.82:1);
  if(q===p)refreshActiveHud();
 }
 if(q.act!==1&&(q.t>=q.dur||controlled(q)&&q.act>=2&&q.act<=4&&!q.activeMove&&q.t>=q.dur-CONTACT_EPS)){if(!q.hp)return;finishDodgeAmbush(q);action(q,1,0,q.a);if(controlled(q)&&pendingCount(q)){const [mx,my]=moveInput(q);if((mx||my)&&time-lastClick(q)>=.22)clearQueue(q);else attack(q,dequeueAim(q))}}
 if(!q.hp&&q.act!==7)return
 const bushNow=tiles[cell(q)]===5;
 if(q.inBush&&!bushNow&&has(q,'ambush')&&time>=q.ambushCd)q.ambushUntil=time+1.5;
 q.inBush=bushNow;
 if(time>=(q.statusFxAt||0)){if(q.venom&&(q===p||visible(q,p)||q.venom.some(v=>!v.seedPlaced)))vfxStatusTick(q,'venom');if(q.bleed)vfxStatusTick(q,'bleed');q.statusFxAt=time+.24;}
 runHeroHooks('onTick',q,{dt});
 if(q.profile.heroClass===pokerManHero)pokerTick(q,enemies,dt);
 if(q.act===1&&q.shield>time){if(!controlled(q)&&bot)botGuard(q,dt);if(!jackpot.active(q)){q.a=q.guardAngle;return}}
 if(q.act===1){
 if(time<q.stunUntil)return
 if(controlled(q)){let [x,y]=isServerHuman(q)?serverVector(q):vector();q.a=x||y?Math.atan2(y,x):isServerHuman(q)?serverAim(q):playerAim(false,false);if(x||y){q.lastMoveHeading=q.a;shift(q,q.a,moveSpeed(q,q.profile.heroClass.speed,q.a,dt)*dt,true)}}
 else if(bot)smartBot(q,o,dt)
 }else if(q.act===5)shift(q,q.a,320*dt*(1+0.7*Math.cos(Math.PI*q.t/q.dur)));
 else if(q.act===8){
 const spinSpd=moveSpeed(q,q.profile.heroClass.speed)*1.2;
 if(controlled(q)){let [x,y]=isServerHuman(q)?serverVector(q):vector();if(x||y)shift(q,Math.atan2(y,x),spinSpd*dt)}
 else if(q.activeMove&&q.t-dt<.30){
  shift(q,q.a,spinSpd*Math.min(dt,.30-(q.t-dt)));
 }else if(bot){const target=skillSteeringTarget(q,enemies);if(target&&dist(q,target)>55)shift(q,aim(q,target),76*dt)}
 if(q.profile.heroClass.id==='frontliner'&&!globalThis.chiefCombo?.played.has(q.contacts))sfxSpin(q);
 if(q.t>=q.spinSparkAt){vfxSpinSpark(q);q.spinSparkAt=q.t+.06;}
 bound(q);checkSpin(q,enemies,dt)
 }
 else if(q.act>=6){shift(q,q.dir,q.v*dt);q.v*=Math.exp(-5*dt)}
 else {let m=currentStrike(q);
 if(!controlled(q)&&bot&&!q.activeMove&&q.hit&&m.projectileRange&&q.t>=m.impact+.15&&botMarksman(q))botRecoverShot(q,dt)
 if(controlled(q)&&!q.activeMove&&q.hit&&q.t>=m.impact+.15){const [mx,my]=moveInput(q);if((mx||my)&&(!pendingCount(q)||time-lastClick(q)>=.22)){const travel=moveSpeed(q,q.profile.heroClass.speed,Math.atan2(my,mx),dt)*dt;clearQueue(q);q.basicWalkReadyAt=Math.max(q.basicWalkReadyAt,time+Math.max(0,q.dur-q.t));action(q,1,0,Math.atan2(my,mx));shift(q,q.a,travel);bound(q);advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt);return}}
 if(q===p&&q.profile.heroClass.id==='assassin'&&!q.activeMove&&q.act<=3&&!q.hit&&q.t>=m.impact-.12&&q.windToken!==q.contacts){
  q.windToken=q.contacts
  sfxSlash(q,m)
 }
 if(q.activeMove){
  if(m.mobileStomp||m.mobileCast){
   if(q.stompDashDur>0){
    advanceCastDash(q,dt)
   }else if(m.mobileCast){
    if(controlled(q)){
     const [x,y]=moveInput(q);
     if(x||y){
      const heading=Math.atan2(y,x);
      q.lastMoveHeading=heading;
      shift(q,heading,moveSpeed(q,q.profile.heroClass.speed,heading,dt)*dt,true);
     }
    }else if(bot&&q.hp&&time>=q.rootUntil&&time>=q.stunUntil&&time>=q.paralyzeUntil)botMobileCastWalk(q,dt)
   }else{
    const speed=moveSpeed(q,q.profile.heroClass.speed);
    if(controlled(q)){
     const [x,y]=moveInput(q);
     if(x||y){q.a=Math.atan2(y,x);shift(q,q.a,speed*dt)}
    }else if(bot){
     const target=skillSteeringTarget(q,enemies);
     if(target&&dist(q,target)>62){q.a=aim(q,target);shift(q,q.a,Math.min(speed*dt,dist(q,target)-62))}
    }
   }
  }else if(m.crimsonSlash&&q.t>=m.impact){
   const u=clamp((q.t-m.impact)/m.recoilTime,0,1);
   const prev=clamp((q.t-dt-m.impact)/m.recoilTime,0,1);
   if(u>prev){
    if(!q.hit){q.hit=true;fireArrow(q,m)}
    shift(q,q.a+Math.PI,m.recoil*((1-prev)**2-(1-u)**2));
    if(Math.hypot(q.x-ox,q.y-oy)>0.1)vfxLungeTrail(q,'#ff2358');
   }
  }else if(m.lungeSpeed){
   const travelTime=Math.max(0,Math.min(dt,m.impact*.8-(q.t-dt)));
   if(travelTime>0){shift(q,q.a,m.lungeSpeed*travelTime);vfxLungeTrail(q,'#ff3d68');}
  }
 }else if(m.basicLeapRange){
  advanceBasicLeap(q,m,dt,enemies)
 }else if(controlled(q)&&q.dashCarry>0){shift(q,q.dashHeading,150*dt);q.dashCarry=Math.max(0,q.dashCarry-dt)}else if(!m.projectileRange&&q.t<m.impact&&!enemies.some(v=>visible(v,q)&&Math.cos(aim(q,v)-q.a)>.35&&dist(q,v)<=60))shift(q,q.a,q.profile.heroClass===lancerHero&&!q.activeMove?lancerBombApproach(q,m,90*dt):90*dt);
 if(!q.hit&&q.t>=m.impact){
  q.hit=true;
  if(m.projectileRange){if(controlled(q)&&!m.crimsonSlash&&q.profile.heroClass===heroClasses.marksman)q.a=resolveAim(q,playerActionAimInputs.get(q.contacts));
   else if(!controlled(q)&&bot&&q.profile.heroClass===heroClasses.marksman){
    const t=skillSteeringTarget(q,enemies)
    if(t?.ready)q.a+=clamp(Math.atan2(Math.sin(t.a-q.a),Math.cos(t.a-q.a)),-.24,.24)
   }
   fireArrow(q,m);}
  else{
   strikeMeleeTargets(q,m);
   if(m.quakeSkill)quakeZoneImpact(q,m,time-Math.max(0,q.t-m.impact));
   else vfxSlash(q,m);
   const at=clamp(m.impact-(q.t-dt),0,dt);
   for(const o of enemies)if(inSwing(q,o,m)&&hit(q,o,m,q.act===4,false,null,q.act,null,null,0,null,q.contacts,time-dt+at))recordMeleeImmunity(o,at);
  }
 }}
 bound(q)
 advanceStride(q,Math.hypot(q.x-ox,q.y-oy),dt)
}

const botBrains=new WeakMap()
const botSq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
const botEdges=[[1,0],[-1,0],[0,1],[0,-1]]
function botTrapOnLine(q,goal,trap){
 if(!trap)return false
 const groundBomb=trap.kind===3&&!trap.air
 const body=q.profile?bodyScale(q):1
 const radius=groundBomb?29*body+12:36
 if(botSq(q,trap)<(groundBomb?29*body:30)**2)return false
 const dx=goal.x-q.x,dy=goal.y-q.y,t=clamp(((trap.x-q.x)*dx+(trap.y-q.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return (q.x+t*dx-trap.x)**2+(q.y+t*dy-trap.y)**2<radius**2
}
const trailQueue=new Int32Array(W*H+1)
const trailParent=new Int32Array(W*H)
const trailVisited=new Uint32Array(W*H)
let trailRun=0
function botCraterLine(from,to,hazards){
 if(!hazards?.length)return true
 const dx=to.x-from.x,dy=to.y-from.y,length=dx*dx+dy*dy
 for(const o of hazards){
  const x=from.x-o.x,y=from.y-o.y,start=x*x+y*y,r=85
  if(start<r*r&&length>0&&x*dx+y*dy>=0)continue
  const t=clamp(-(x*dx+y*dy)/(length||1),0,1)
  if((x+t*dx)**2+(y+t*dy)**2<r*r)return false
 }
 return true
}
function botCraterPoint(point,hazards){
 return !hazards?.some(o=>botSq(point,o)<85**2)
}
function botTrail(q,goal,trap,hazards){
 const start=cell(q),inside=!goal,end=inside?-1:cell(goal)
 if(!inside&&!valid(end%W,Math.floor(end/W)))return []
 const closed=trap?cell(trap):-1
 if(trailRun===4294967295){trailVisited.fill(0);trailRun=0}
 const run=++trailRun
 let count=1
 trailQueue[0]=start
 trailVisited[start]=run
 for(let n=0;n<count&&n<240;n++){
  const at=trailQueue[n],x=at%W,y=Math.floor(at/W)
  if(inside?x>left&&x<W-left-1&&y>topRow&&y<H-topRow-1:at===end){
   const path=[]
   for(let k=at;k!==start;k=trailParent[k])path.push(center(k))
   if(!hazards?.length)path.push(center(start));return path.reverse()
  }
  for(let i=0;i<botEdges.length;i++){
   const edge=botEdges[i],xx=x+edge[0],yy=y+edge[1],k=yy*W+xx
   if(k===closed||trailVisited[k]===run||!valid(xx,yy))continue
   if(hazards?.length&&!botCraterLine(at===start?q:center(at),center(k),hazards))continue
   trailVisited[k]=run
   trailParent[k]=at
   trailQueue[count++]=k
  }
 }
 return []
}
function botWalk(q,b,goal,dt,keepAim=false){
 if(!goal||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil)return false
 const dest=cell(goal),here=cell(q),trap=b.brush&&time<b.brush.until&&!b.brush.probe?b.brush:b.trap,blocked=trap?cell(trap):-1
 if(b.dest!==dest||b.blocked!==blocked||b.zoneX!==left||b.zoneY!==topRow||time>=b.routeAt){
  b.dest=dest;b.blocked=blocked;b.zoneX=left;b.zoneY=topRow;b.routeAt=time+.7+simulationRandom()*.28
  b.path=clearPath(q,goal)&&!botTrapOnLine(q,goal,trap)&&botCraterLine(q,goal,b.lava)?null:botTrail(q,goal,trap,b.lava)
 }
 let next=goal
 if(b.path){
  while(b.path.length&&botSq(q,b.path[0])<49)b.path.shift()
  while(b.path.length>1&&!wild.kingFits(q,b.path[0]))b.path.shift()
  if(b.path.length)next=b.path[0]
  else if(here!==dest&&(!clearPath(q,goal)||botTrapOnLine(q,goal,trap)||!botCraterLine(q,goal,b.lava))){if(b.rejected!==dest||time>=b.rejectUntil){b.rejected=dest;b.rejectUntil=time+2;b.surveyAt=0}return}
 }
 next=wild.kingWaypoint(q,next,b)||next
 if(!botCraterLine(q,next,b.lava)){b.routeAt=0;if(b.rejected!==dest||time>=b.rejectUntil){b.rejected=dest;b.rejectUntil=time+2;b.surveyAt=0}return false}
 if(trap?.kind===3&&!trap.air&&botTrapOnLine(q,next,trap)){
  let bypass=b.bombBypass?.trap===trap?b.bombBypass.goal:null
  if(!bypass||dist(q,bypass)<10||!safe(bypass)||!clearPath(q,bypass)||botTrapOnLine(q,bypass,trap)){
   bypass=null
   const away=aim(trap,q),toward=aim(q,goal)
   let best=Infinity
   for(const a of [away+b.side*.95,away-b.side*.95,toward+b.side*Math.PI*.5,toward-b.side*Math.PI*.5,away]){
    const pos={x:q.x+Math.cos(a)*70,y:q.y+Math.sin(a)*70}
    if(!safe(pos)||!clearPath(q,pos)||botTrapOnLine(q,pos,trap)||!wild.kingFits(q,pos)||!botCraterLine(q,pos,b.lava))continue
    const score=dist(pos,goal)
    if(score<best){best=score;bypass=pos}
   }
   b.bombBypass={trap,goal:bypass}
  }
  if(!bypass)return false
  next=bypass;b.routeAt=0
 }
 const d=dist(q,next)
 if(d<2)return false
 let heading=aim(q,next)
 if(!keepAim&&b.mode==='scout'&&(b.farmGoal===goal||b.farmThrough===goal)&&!b.path&&Number.isFinite(b.walkHeading)&&time-b.walkAt<.24){
  const diff=Math.atan2(Math.sin(heading-b.walkHeading),Math.cos(heading-b.walkHeading))
  if(Math.abs(diff)>8.5*dt){
   const turn=b.walkHeading+clamp(diff,-8.5*dt,8.5*dt)
   const probe={x:q.x+Math.cos(turn)*24,y:q.y+Math.sin(turn)*24}
   if(botLane(q,probe,b))heading=turn
  }
 }
 const x=q.x,y=q.y,travel=Math.min(d,moveSpeed(q,q.profile.heroClass.speed,heading,dt)*dt)
 if(!keepAim)q.a=heading
 shift(q,heading,travel,true)
 if(Math.hypot(q.x-x,q.y-y)>.001){
  q.lastMoveHeading=heading;b.walkHeading=heading;b.walkAt=time
  return true
 }
 return false
}
const botStyles=new WeakMap()
function botStyle(q){
 const pf=q.profile
 let style=botStyles.get(pf)
 if(!style){
  style={nerve:simulationRandom()-.5,greed:simulationRandom(),tempo:simulationRandom(),space:simulationRandom()}
  botStyles.set(pf,style)
 }
 return style
}
const botSynergies=[
 ['combo','basic_focus','stamina_break','plunder','shield_break','lance_point','wind_song','druid_bleed_1'],
 ['dodge','battle_momentum','ambush','swift','druid_wolf_ambush','wind_ngu','druid_wolf_hunt'],
 ['resupply','small_magnet','forager','plunder'],
 ['guard','ranged_mail','duel_mail','quick_recovery','vigor','resolve','cyclone_armor','druid_bear_hide','druid_bear_stun'],
 ['bloodlust','keen','phantom_reset','slasher_reaper_edge','slasher_blood_frenzy'],
 ['haste','spellcraft','jungle_quake_zone','jungle_quake_wide','druid_poison_seed','druid_poison_deep','wind_du','wind_nghich'],
 ['gale_arrow','penetrator_shock_arrow','penetrator_storm_volley','haste']
]
function botChooseCore(q,options){
 const pf=q.profile,style=botStyle(q),b=botBrains.get(q)
 const ranged=!!basicKit(q)[0].projectileRange
 const need=1-q.hp/maxHp(q)+Math.min(.55,.14*pf.deaths)
 const pace=1-q.stamina/maxStamina(q)
 let best=-Infinity,choice
 for(const s of options){
  const id=s.id
  let score=simulationRandom()*.9+(s.heroClass ? .42:0)
  for(const group of botSynergies)if(group.includes(id))for(const owned of pf.skills)if(group.includes(owned))score+=.48
  if(['guard','ranged_mail','duel_mail','quick_recovery','resolve','vigor','druid_bear_form'].includes(id))score+=need*.8-style.nerve*.55+(b?.pressure ? .35:0)
  if(['swift','dodge','battle_momentum','ambush'].includes(id))score+=.5*pace+.4*style.space
  if(['bloodlust','keen','basic_focus','druid_wolf_form'].includes(id))score+=style.nerve+.32+Math.min(.35,pf.kills*.05)
  if(['combo','haste','spellcraft','druid_poison_1'].includes(id))score+=.45*style.tempo
  if(['resupply','forager','small_magnet'].includes(id))score+=style.greed*.7-(pf.level===15&&id!=='resupply' ? .48:0)
  if(id==='resupply'&&q.held)score+=.38
  if(id==='haste'&&pf.heroClass.skills.some(m=>m.passiveSlot))score-=.25
  if(ranged&&(id==='swift'||id==='combo'))score+=.22
  if(b?.foe&&visible(b.foe,q)&&((id==='ranged_mail'&&basicKit(b.foe)[0].projectileRange)||(id==='duel_mail'&&!basicKit(b.foe)[0].projectileRange)))score+=.22
  if(b?.rolls&&id==='stamina_break')score+=.6
  if(score>best){best=score;choice=s}
 }
 return choice
}
function botStrikeEstimate(q,m,observable=false){
 const kit=basicKit(q)
 const base=m.basicDamageMult?(kit[0].damage||16)*m.basicDamageMult:m.damage??16
 const scale=!m.cooldown||m.scaleBasic||m.basicDamageMult||m.pokerScaleBasic?1+(q.profile.heroClass.dmgPerLevel||0)*(q.profile.level-1):1
 return base*scale*(!observable?offensiveSpecialization(q,m):1)*(q.large>time?1.15:1)*(!observable&&q.ambushUntil>time?1.25:1)
}
function botBasic(q){
 const kit=basicKit(q)
 return kit[time>q.until?0:q.combo]||kit[0]
}
function botReach(q,m){
 return m.projectileRange||m.range*1.78*bodyScale(q)
}
function botGuarded(q,v){
 return v.shield>time&&Math.cos(aim(v,q)-v.guardAngle)>=.5
}
function botHealthMargin(q){
 const hp=maxHp(q)
 const dot=q.venom||q.bleed?pendingDotHealth(q):null
 return Math.max(0,q.hp-(dot?dot.venom+dot.bleed:0)*.7)/hp
}
function botReadFight(q,b,v,d){
 const move=botBasic(q),other=v.activeMove||v.basicMove||botBasic(v)
 const reach=botReach(q,move),enemyReach=botReach(v,other)||110
 const hit=botStrikeEstimate(q,move),danger=botStrikeEstimate(v,other)*(has(q,'guard') ? .85:1)*armorSpecializationMult(q,!!other.projectileRange)
 const hp=b.margin,vhp=v.hp/maxHp(v),theirHits=v.hp/Math.max(1,hit)
 const exposed=b.closeFoes.length-(b.closeFoes.includes(v)?1:0)
 const crowded=(b.flankRisk||0)+exposed*.16+(b.threat!==v&&b.nearest<135 ? .32:0)
 const ready=!(v.inv>0)&&!botGuarded(q,v)
 const controlled=v.stunUntil>time||v.act===7||v.paralyzeUntil>time
 const first=controlled||d>enemyReach&&d<=reach||v.act===1&&(q.next<=time)&&(move.impact||.24)<=(other.impact||.24)
 const kill=ready&&theirHits<=1&&d<=reach*.96
 const dangerNow=d<enemyReach+55&&!controlled
 const fragile=dangerNow&&hp*maxHp(q)<=danger
 let options=0
 for(let i=0;i<q.profile.heroClass.skills.length;i++){
  const m=q.profile.heroClass.skills[i]
  if(m.passiveSlot||!skillAvailable(q,i))continue
  if(m.healPct||m.missingHealPct)options+=Math.min(.13,1-hp)
  else if(d<=(m.projectileRange||m.dashRange||m.range*1.78))options+=.055
 }
 const levelGap=v.profile.level-q.profile.level
 let mismatch=0,confidence=0
 if(levelGap>=3&&vhp>.50&&!kill){
  const ownHealth=Math.max(.10,Math.round(hp*10)/10)
  const seenHealth=Math.max(.10,Math.round(vhp*10)/10)
  const seenDanger=botStrikeEstimate(v,other,true)*(has(q,'guard')?.85:1)*armorSpecializationMult(q,!!other.projectileRange)
  const ownHits=Math.max(1,Math.round(ownHealth*maxHp(q)/Math.max(5,Math.round(seenDanger/5)*5)))
  const guessedHits=Math.max(1,Math.round(seenHealth*baseLevelHp(v.profile)/Math.max(5,Math.round(hit/5)*5)))
  const bravery=clamp(b.style.nerve+.5,0,1)
  mismatch=Math.min(.26,Math.max(0,guessedHits/ownHits-1.18)*.19)*Math.min(1,(levelGap-2)/3)*(1.2-.55*bravery)
  if(ownHealth>=.70&&q.stamina>=1.5&&!fragile&&crowded<.45)confidence=.20*clamp((bravery-.55)/.45,0,1)
 }
 const exposure=clamp((danger*2.4-q.hp)/Math.max(1,danger*2.4),0,1)
 b.escapePressure=clamp((.55-hp)*2.1+crowded+exposure*.45+(dangerNow?.18:0)+(b.pressure?.12:0),0,1)
 const strength=(b.stakes||0)+options+hp-vhp-.05*levelGap+.05*(q.stamina-v.stamina)-mismatch+confidence
 const edge=strength+(first ? .1:0)+(controlled ? .18:0)+(kill ? .43:0)-crowded-(fragile ? .36:0)
  +(b.style.nerve*.17)+(b.pressure?-.06:0)+(b.mode==='fight'&&b.foe===v&&time<b.commitUntil ? .09:0)
 const chase=ready&&edge>-.06&&(!fragile||kill&&first)&&crowded<.45&&
  (kill||theirHits<=1.9+b.style.nerve*.5||vhp<.23+.14*Math.max(0,edge))
 const risk=(fragile ? .43:0)+Math.max(0,.52-hp)*.85+(b.aid ? .06:0)+(b.mode==='retreat'&&time<b.commitUntil ? .14:0)
 const leave=!chase&&!(kill&&first&&crowded<.32)&&(edge<risk-.21||fragile||hp<.18&&dangerNow)
 b.finish=kill
 b.edge=edge
 b.chase=chase
 if(leave&&b.mode!=='retreat')b.escapeAt=time+botReaction(b)
 b.flee=leave
 b.reserve=clamp(.8+crowded+.5*(1-hp)-b.style.nerve*.45+(b.pressure ? .22:0),.55,2)
}
function botReaction(b){
 return .205+.065*(1-b.style.tempo)+simulationRandom()*.085
}
function botReadMotion(q,b,t,next){
 const old=t.point
 t.point=next
 if(!old)return
 const span=next.observed-old.observed
 if(!(span>0&&span<.32))return
 const dx=next.x-old.x,dy=next.y-old.y,speed=Math.hypot(dx,dy)/span
 if(speed>360||speed<15){t.vx=t.vy=0;return}
 t.vx=.38*(t.vx||0)+.62*dx/span
 t.vy=.38*(t.vy||0)+.62*dy/span
 const horizon=.16+.14*b.style.tempo
 const lead={x:next.x+t.vx*horizon,y:next.y+t.vy*horizon}
 if(safe(lead)&&clearPath(q,lead))next.lead=lead
}
function botTrack(q,b,v,key='track'){
 if(!v){
  b[key]=null
  return null
 }
 let t=b[key]
 if(!t||t.v!==v||time-t.at>.45){
  t=b[key]={v,at:time,next:time,a:q.a,samples:[],point:null}
 }
 const dt=Math.min(.08,time-t.at)
 t.at=time
 if(time>=t.next){
  t.next=time+.09+simulationRandom()*.05
  t.samples.push({observed:time,hp:v.hp,act:v.act,x:v.x,y:v.y,at:time+botReaction(b)+(b.distraction||0),error:(simulationRandom()-.5)*(.23+(b.distraction||0))})
 }
 while(t.samples.length&&t.samples[0].at<=time)botReadMotion(q,b,t,t.samples.shift())
 if(!t.point)return null
 const read=b.reads?.get(v)
 const trend=read&&time-read.at>=.32&&time-read.at<7&&read.count>=2?read.side*.09*b.style.space:0
 const goal=aim(q,t.point.lead||t.point)+t.point.error+trend
 const diff=Math.atan2(Math.sin(goal-t.a),Math.cos(goal-t.a))
 const turn=dt*(5.6+b.style.tempo*2.1)
 t.a+=clamp(diff,-turn,turn)
 t.ready=Math.abs(diff)<.24
 const d=dist(q,t.point)
 t.x=q.x+Math.cos(t.a)*d
 t.y=q.y+Math.sin(t.a)*d
 return t
}
function botNotice(b,token){
 if(!token)return false
 if(!b.cues.has(token))b.cues.set(token,time+botReaction(b))
 return time>=b.cues.get(token)
}
function botWarn(q,b,v){
 if(!v?.hp||!v.contacts||!visible(v,q)||!clearPath(q,v)||![2,3,4,8].includes(v.act)||v.hit){
  b.windup=null
  return
 }
 const m=v.activeMove||v.basicMove||botBasic(v)
 if(m.projectileRange){b.windup=null;return}
 const reach=v.act===8?spinMove.range*spinScale(v)*bodyScale(v):botReach(v,m)||110
 const left=v.act===8?Math.min(.48,v.dur-v.t):Math.min(.72,(Number.isFinite(m.impact)?m.impact:v.dur*.55)-v.t)
 if(left<=0||dist(q,v)>Math.min(390,reach+110))return
 const token=v.contacts
 if(b.windup?.token===token)return
 const arc=v.act===8?Math.PI:Math.max(.36,m.arc||.8)
 if(Math.cos(aim(v,q)-v.a)<Math.cos(Math.min(Math.PI,arc+.42)))return
 botNotice(b,token)
 b.windup={v,token,m,x:v.x,y:v.y,a:v.a,arc,reach,at:b.cues.get(token),until:time+left+.06,impactAt:time+left,mobile:!!(m.mobileCast||m.mobileStomp||m.ninja||m.lungeSpeed||v.act===8)}
}
function botWarningRisk(q,h,from,spot){
 const dx=spot.x-from.x,dy=spot.y-from.y,d=Math.hypot(dx,dy)
 const padding=h.mobile?33:19
 return d<h.reach+padding&&Math.cos(aim(from,spot)-h.a)>=Math.cos(Math.min(Math.PI,h.arc+.22))
}
function botCanAnswer(q,b,v,track,h){
 if(!track?.ready||time<q.next||v.inv>0||botGuarded(q,v)||!clearPath(q,track))return false
 const d=dist(q,v),left=Math.max(0,h.impactAt-time),kit=[botBasic(q),...q.profile.heroClass.skills]
 let fastest=Infinity,damage=0
 for(let i=0;i<kit.length;i++){
  const m=kit[i]
  if(i&&(!skillAvailable(q,i-1)||m.passiveSlot||m.healPct||m.missingHealPct||m.buffShots||m.staminaGain))continue
  if(d>botReach(q,m)*.94||!Number.isFinite(botReach(q,m)))continue
  const hitTime=(Number.isFinite(m.impact)?m.impact:.35)+(m.projectileRange?d/(950*(m.speedMult||1)):0)
  if(hitTime<fastest){fastest=hitTime;damage=botStrikeEstimate(q,m)}
 }
 if(fastest<=left+.035)return true
 const danger=botStrikeEstimate(v,h.m)
 return fastest<left+.24&&b.margin>.72&&b.style.nerve>.15&&(damage>=v.hp||damage>danger*1.12&&b.edge>.2)
}
function botAvoidWarning(q,b,v,track,dt){
 const h=b.windup
 if(!h||h.v!==v||h.token!==v.contacts||time<h.at||time>h.until||!v.hp||!visible(v,q)||!clearPath(q,v)||v.hit||time<q.rootUntil)return false
 if(botCanAnswer(q,b,v,track,h))return false
 const from=track?.point||h
 const toward=aim(q,from),probe={x:q.x+Math.cos(toward)*32,y:q.y+Math.sin(toward)*32}
 if(!botWarningRisk(q,h,from,q)&&!botWarningRisk(q,h,from,probe))return false
 if(b.warningToken!==h.token){
  b.warningToken=h.token;b.warningGoal=null
  b.warningSkip=simulationRandom()<.10+.10*(b.style.nerve+.5)
 }
 if(b.warningSkip)return false
 if(!b.warningGoal||dist(q,b.warningGoal)<8||time>=(b.warningAt||0)||!botLane(q,b.warningGoal,b)){
  b.warningAt=time+.18
  let best=-Infinity,goal=null
  for(const off of [Math.PI,Math.PI-b.side*.6,Math.PI+b.side*.6,b.side*Math.PI*.5,-b.side*Math.PI*.5]){
   const a=toward+off,spot={x:q.x+Math.cos(a)*64,y:q.y+Math.sin(a)*64}
   if(!botLane(q,spot,b))continue
   if(dist(spot,from)<dist(q,from)+8)continue
   const score=(botWarningRisk(q,h,from,spot)?-85:0)+dist(spot,from)-(Math.abs(Math.PI-Math.abs(off))*5)
   if(score>best){best=score;goal=spot}
  }
  b.warningGoal=goal
 }
 if(b.warningGoal){botWalk(q,b,b.warningGoal,dt);return true}
 q.a=track?.a??q.a
 return true
}
function botPosition(q,b,v,track,move,range,dt){
 if(!track?.point)return false
 const point=track.point.lead||track.point,d=dist(q,point),a=aim(q,point),enemy=botBasic(v),enemyRange=botReach(v,enemy)||110
 const ranged=!!move.projectileRange,foeRanged=!!enemy.projectileRange
 if(b.chase&&!ranged&&d>range&&botLane(q,point,b)){
  botWalk(q,b,point,dt)
  return true
 }
 if(ranged&&!foeRanged){
  const actual=dist(q,v)
  if(actual>range*(botMarksman(q)?.91:.76)){botWalk(q,b,v,dt);return true}
  const side=track.a+b.side*Math.PI*.5,pos={x:q.x+Math.cos(side)*26,y:q.y+Math.sin(side)*26}
  if(botLane(q,pos,b)){shift(q,side,moveSpeed(q,q.profile.heroClass.speed,side,dt)*dt,true);q.a=track.a;return true}
  b.side=-b.side
  return false
 }
 if(!ranged&&foeRanged){
  const actual=dist(q,v)
  if(actual>range*.8){botWalk(q,b,v,dt);return true}
  const side=track.a+b.side*Math.PI*.5,pos={x:q.x+Math.cos(side)*26,y:q.y+Math.sin(side)*26}
  if(botLane(q,pos,b)){shift(q,side,moveSpeed(q,q.profile.heroClass.speed,side,dt)*dt,true);q.a=track.a;return true}
  b.side=-b.side
  return false
 }
 const spacing=ranged?(foeRanged?range*(range>enemyRange+10?.85:.72):range*.80):range*.77
 let enemyThreat=enemyRange,ownThreat=range
 if(!ranged&&!foeRanged){
  for(const m of v.profile.heroClass.skills)if(!m.passiveSlot&&!m.healPct&&!m.missingHealPct&&!m.buffShots&&!m.staminaGain){
   const reach=botReach(v,m)
   if(Number.isFinite(reach))enemyThreat=Math.max(enemyThreat,Math.min(265,reach))
  }
  for(let i=0;i<q.profile.heroClass.skills.length;i++){
   const m=q.profile.heroClass.skills[i]
   if(m.passiveSlot||!skillAvailable(q,i)||m.healPct||m.missingHealPct||m.buffShots||m.staminaGain)continue
   const reach=botReach(q,m)
   if(Number.isFinite(reach))ownThreat=Math.max(ownThreat,Math.min(265,reach))
  }
 }
 const probeAngle=!ranged&&!foeRanged&&v.act!==6&&v.act!==7&&!b.chase&&!b.finish&&enemyThreat>ownThreat+10&&d>ownThreat+12&&d<enemyThreat+100?1.08+.25*b.style.space:0
 const recover=time+.10<q.next
 const pinned=v.act===6||v.act===7||v.stunUntil>time
 let style='side'
 if(ranged){
  if(d>spacing+16)style='advance'
  else if(!b.finish&&d<spacing-20)style='back'
 }else if(recover&&!pinned&&!b.finish&&d<enemyRange+26&&d<range+25)style='offset'
 else if(d>spacing+8)style='advance'
 if(b.posTarget!==v||b.posStyle!==style||b.posProbe!==!!probeAngle||time>=(b.posAt||0)||!b.posGoal||dist(q,b.posGoal)<10||!botLane(q,b.posGoal,b)){
  b.posAt=time+.19+.16*b.style.space;b.posTarget=v;b.posStyle=style;b.posProbe=!!probeAngle;b.posGoal=null
  let angles
  if(style==='advance'){
   const flank=probeAngle||(!ranged&&.27*(0.75+b.style.space*.6))
   angles=[a+b.side*flank,a-b.side*flank,a]
  }else if(style==='back')angles=[a+Math.PI-b.side*.48,a+Math.PI+b.side*.48,a+Math.PI]
  else if(style==='offset')angles=[a+Math.PI-b.side*1.03,a+Math.PI+b.side*1.03,a+b.side*Math.PI*.5]
  else angles=[a+b.side*Math.PI*.5,a-b.side*Math.PI*.5]
  for(const heading of angles){
   const step=style==='advance'?Math.min(72,Math.max(18,d-spacing)):style==='back'?60:style==='offset'?38:33
   const spot={x:q.x+Math.cos(heading)*step,y:q.y+Math.sin(heading)*step}
   if(!botLane(q,spot,b))continue
   b.posGoal=spot;break
  }
 }
 if(b.posGoal){
  botWalk(q,b,b.posGoal,dt)
  return true
 }
 if(style==='advance'){botWalk(q,b,v,dt);return true}
 b.side=-b.side
 return false
}
function botIncoming(q,b,v){
 b.incoming=null
 if(time<b.checkAt)return
 b.checkAt=time+.045
 botWarn(q,b,v)
 if(v&&v.contacts&&!v.hit&&[2,3,4,8].includes(v.act)&&!b.tried.has(v.contacts)&&
  botSq(q,v)<175**2&&Math.cos(aim(v,q)-v.a)>.4&&botNotice(b,v.contacts)){
  b.tried.add(v.contacts)
  b.incoming={a:aim(q,v),chance:b.pressure ? .52:.33}
 }
 for(const arrow of arrows){
  if(arrow.owner===q||arrow.hits.has(q)||b.tried.has(arrow))continue
  const ray=arrow.move?arrow:{...arrow,move:{}}
  const dx=q.x-ray.x,dy=q.y-ray.y,along=dx*ray.dx+dy*ray.dy,limit=Math.min(390,ray.remaining)
  if(along<=0||along>390+29*bodyScale(q)||(q.inv>0&&arrow.speed&&q.inv*arrow.speed>=limit))continue
  const entry=arrowEntry(ray,q)
  if(entry>limit||!clearPath(ray,q)||arrowWallDistance(ray,entry,true)<entry)continue
  if(!botNotice(b,arrow))continue
  b.tried.add(arrow)
  b.incoming={a:arrow.angle+Math.PI,chance:.36}
  break
 }
}
function botItem(q,b,v){
 const id=q.held
 if(!id||id==='bomb'||id==='morph-charm'||time<b.itemAt)return false
 let t=b.track
 if(id==='shield'&&b.threat&&b.threat!==v&&b.threat.hp&&visible(b.threat,q)&&clearPath(q,b.threat)){
  v=b.threat;t=b.threatTrack
 }
 const d=v?dist(q,v):Infinity
 let a=t?.a??q.a
 if(id==='shield'){
  if(b.incoming)a=b.incoming.a+(simulationRandom()-.5)*.25
  else{
   const pressured=b.flee&&b.margin<.60&&(b.pressure||time-(b.damagedAt??-Infinity)<1.3)
   if(!t?.ready||b.finish&&v===b.foe||b.flee&&q.stamina>=1&&!pressured||b.edge>.42&&v===b.foe)return false
   const strike=botBasic(v)
   if(d>Math.min(115,botReach(v,strike)+24)||v.stunUntil>time||v.act===7||botGuarded(q,v))return false
  }
 }else{
  if(!v||!t?.ready||v.inv>0)return false
  if(id==='sword'){
   const kill=v.hp<=Math.round(maxHp(v)*.15)
   if(d>wild.swordRange(q)-10||botGuarded(q,v)||!kill&&d<botReach(q,botBasic(q))&&b.near<2&&!b.flee)return false
   if(!kill&&b.flee&&d<130)return false
   if(!clearPath(q,t))return false
  }else if(id==='banana-peel'){
   if(d>108*bodyScale(v)&&!(b.flee&&d<145&&Math.cos(aim(v,q)-v.a)>.5))return false
   if(v.act===7||v.stunUntil>time)return false
  }else if(id==='giant-mushroom'){
   if(q.large>time||b.finish&&b.near<2)return false
   if(d>108){
    const strike=botBasic(q),enemy=botBasic(v),reach=botReach(q,strike)
    if(!strike.projectileRange||enemy.projectileRange||b.flee||b.recover||b.margin<.72||b.closeFoes?.length>1||d<Math.max(150,botReach(v,enemy)+55)||d>reach*.91||time+.14<q.next||!clearPath(q,t)||v.activeMove?.dashRange||v.activeMove?.lance==='e')return false
    if(time<(b.giantTryAt||0))return false
    b.giantTryAt=time+1.1
    if(simulationRandom()>.38+.22*(b.style.nerve+.5))return false
   }
  }else return false
 }
 const oldNext=q.heldNext
 wild.use(q,a)
 if(q.held===id&&q.heldNext===oldNext)return false
 if(id==='shield'&&b.flee){b.shieldRetreat=true;b.shieldMin=time+.85}
 b.itemAt=time+botReaction(b)
 return true
}
function botOwnBombEscape(q,b,rival,dt){
 const m=b.hazard
 if(!m?.air||m.kind!==3||m.owner!==q||!items.includes(m)||dist(q,m)>132)return false
 const move=botBasic(q)
 const redirectWindow=!move.projectileRange&&b.margin>.58&&rival&&dist(q,rival)<165&&dist(q,m)<botReach(q,move)+35&&time+.28>=q.next&&clearPath(q,rival)
 if(redirectWindow)return false
 if(b.bombToken!==m){b.bombToken=m;b.bombAt=time+botReaction(b);b.bombWary=simulationRandom()<.72+.18*(.5-b.style.nerve)}
 if(time<b.bombAt||!b.bombWary)return false
 const remaining=Math.max(0,m.flight-m.age)
 const danger={x:m.x+Math.cos(m.angle)*m.speed*remaining,y:m.y+Math.sin(m.angle)*m.speed*remaining}
 if(dist(q,danger)>(m.boost?135:95))return false
 const goal=botRetreat(q,danger,b)
 if(!goal||!botLane(q,goal,b)||dist(goal,danger)<dist(q,danger)+22)return false
 if(b.margin<.48&&remaining<.40&&time>=q.next&&botDodge(q,b,aim(q,goal),true))return true
 return botWalk(q,b,goal,dt)
}
function botLane(q,to,b){
 return safe(to)&&clearPath(q,to)&&!botTrapOnLine(q,to,b.trap)&&!quakeSlowAt(q,to)&&botCraterLine(q,to,b.lava)&&(!wild.kingFits||wild.kingFits(q,to))
}
function botCover(q,b,from){
 const k=cell(q),x=k%W,y=Math.floor(k/W)
 let best=null,score=-Infinity
 for(let j=Math.max(topRow,y-2);j<=Math.min(H-topRow-1,y+2);j++)for(let i=Math.max(left,x-2);i<=Math.min(W-left-1,x+2);i++){
  if(tiles[j*W+i]!==6)continue
  const ring=[{x:i*T-26,y:j*T-26},{x:(i+1)*T+26,y:j*T-26},{x:(i+1)*T+26,y:(j+1)*T+26},{x:i*T-26,y:(j+1)*T+26}]
  for(let n=0;n<4;n++){
   const turn=ring[n]
   if(dist(q,turn)>160||!botLane(q,turn,b)||dist(turn,from)<dist(q,from)-30)continue
   for(const step of [0,1,3]){
    const hide=ring[(n+step)%4]
    if(clearPath(from,hide)||step&&!botLane(turn,hide,b))continue
    const gain=dist(hide,from)-dist(q,from)
    const value=gain*.45-dist(q,turn)-(step?70:0)+(b.aid ? .35*(dist(q,b.aid)-dist(hide,b.aid)):0)
    if(value>score){score=value;best={turn,hide,until:time+2.3}}
   }
  }
 }
 return best
}
function botCoverStep(q,b){
 const route=b.cover
 if(!route)return null
 if(dist(q,route.turn)<11||route.turn!==route.hide&&botLane(q,route.hide,b))route.turn=route.hide
 if(time>=route.until||dist(q,route.hide)<10||!botLane(q,route.turn,b)){
  b.cover=null
  return null
 }
 return route.turn
}
function botLostSight(q,b){
 const mark=b.lastSeen
 if(!mark||time-mark.time>.7||!b.foe||!b.foe.hp||mark.v!==b.foe||!clearPath(q,mark))return
 const k=cell(mark)
 let bush=null,score=Infinity
 for(const off of [-1,1,W,-W,W-1,W+1,1-W,-1-W]){
  if(tiles[k+off]!==5)continue
  const c=center(k+off)
  if(cell(q)===k+off||Math.abs(c.x-mark.x)>58||Math.abs(c.y-mark.y)>58||!safe(c)||!clearPath(q,c))continue
  const weight=dist(mark,c)-.6*((c.x-mark.x)*mark.vx+(c.y-mark.y)*mark.vy)
  if(weight<score){score=weight;bush=c}
 }
 if(!bush)return
 const at=time+botReaction(b)
 b.brush={...bush,at,until:at+1.05+b.style.space,probe:!b.flee&&!b.recover&&b.margin>.5&&b.edge>-.05&&q.stamina>=1,turn:b.track?.a??q.a}
}
function botCheckBrush(q,b,dt){
 const bush=b.brush
 if(!bush||time>=bush.until||tiles[cell(bush)]!==5||!safe(bush)){b.brush=null;return false}
 const d=dist(q,bush)
 if(bush.probe&&(b.recover||b.margin<.4))bush.probe=false
 if(time<bush.at){
  if(!bush.probe&&b.escape&&dist(b.escape,bush)>d)botWalk(q,b,b.escape,dt)
  return true
 }
 if(bush.probe&&clearPath(q,bush)){
  const a=aim(q,bush),diff=Math.atan2(Math.sin(a-bush.turn),Math.cos(a-bush.turn))
  bush.turn+=clamp(diff,-6*dt,6*dt)
  const reach=botReach(q,botBasic(q))
  if(d<reach+22&&time>=q.next&&Math.abs(diff)<.32){
   attack(q,bush.turn+(simulationRandom()-.5)*.32);q.next=time+q.dur+.16
   bush.probe=false
   return true
  }
  if(d>reach+22&&d<reach+115&&d>75){botWalk(q,b,bush,dt);return true}
  if(d<=reach+22){q.a=bush.turn;return true}
 }
 if(d<180){
  if(!bush.exit||!botLane(q,bush.exit,b))bush.exit=botRetreat(q,bush,b)
  if(bush.exit){botWalk(q,b,bush.exit,dt);return true}
 }
 return false
}
function botLure(q,b,v,actors,dt){
 if(!v||!b.track?.ready||b.finish||b.near||b.closeFoes.length>1||q.disguise||b.margin<.36||q.stamina<1||q.large>time||time<b.lureCooldown)return false
 if(time>=(b.lureLook||0)){
  b.lureLook=time+.28;b.lure=null
  for(const o of actors){
   if(o.id!=='wild-boar'||o.remove||!o.hp||o.ready>time||!['idle','walk'].includes(o.state)||botSq(q,o)>350**2)continue
   const d=dist(o,b.track)
   if(d<315||d>505||!clearPath(o,b.track))continue
   const a=aim(o,b.track),pos={x:o.x+Math.cos(a)*224,y:o.y+Math.sin(a)*224}
   if(dist(q,pos)>135||tiles[cell(pos)]===5||!botLane(q,pos,b))continue
   const room=[1,-1].some(sign=>botLane(pos,{x:pos.x+sign*110*Math.sin(a),y:pos.y-sign*110*Math.cos(a)},b))
   if(room){b.lure={o,pos,target:v};break}
  }
 }
 if(!b.lure||b.lure.target!==v||!['idle','walk'].includes(b.lure.o.state)||!actors.includes(b.lure.o))return false
 if(!b.lureUntil)b.lureUntil=time+1.15
 if(time>b.lureUntil){b.lure=null;b.lureUntil=0;b.lureCooldown=time+3;return false}
 botWalk(q,b,b.lure.pos,dt)
 return true
}
function botSidestep(q,b,o,dt){
 if(b.boar!==o){
  b.plannedBait=b.lure?.o===o;b.boar=o;b.boarAt=time+botReaction(b)
  b.lure=null;b.lureUntil=0;b.lureCooldown=time+4
 }
 if(time<b.boarAt)return b.plannedBait
 const side=Math.cos(o.a)*(q.y-o.y)-Math.sin(o.a)*(q.x-o.x)
 const first=Math.abs(side)>10?Math.sign(side):b.side
 for(const sign of [first,-first]){
  const a=o.a+sign*Math.PI*.5
  const dest={x:q.x+100*Math.cos(a),y:q.y+100*Math.sin(a)}
  if(!botLane(q,dest,b))continue
  b.boarExit=dest;b.boarExitUntil=time+.6
  if(Math.abs(side)<46&&q.stamina>=1&&botDodge(q,b,a,true))return true
  botWalk(q,b,dest,dt)
  return true
 }
 if(q.held==='shield'){wild.use(q,aim(q,o));return true}
 return false
}
function botCraterBossValue(q,b,o){
 if(!o?.hp||o.remove||!['rex','turtle'].includes(o.id)||b.recover||b.closeFoes?.length||q.profile.level>=15&&q.profile.reserveXp>=150||
  time<(b.bossAvoidUntil||0)&&b.bossAvoid===o||dist(q,o)>445||!safe(o)||!clearPath(q,o))return 0
 const hp=q.hp/maxHp(q),range=botBasic(q).projectileRange||0
 if(o.id==='turtle'){
  if(hp<.64||q.stamina<1||o.state==='spin'&&(!range||dist(q,o)<140))return 0
  return (o.hp<=4?5.8:o.hp<=9?4.9:3.6)*(range?1.18:1)
 }
 if(hp<.78||q.stamina<2||!['idle','walk','cool'].includes(o.state))return 0
 return (o.hp<=3?4.8:2.6)*(range?1.15:1)
}
function botScout(q,b){
 const hp=q.hp/maxHp(q)
 let goal=null,best=0,aid=null,aidScore=0,chosenMushroom=null
 const walking=Number.isFinite(b.walkHeading)&&time-b.walkAt<.35
 const consider=(m,value,actor=false,mushroom=false)=>{
  const d2=botSq(q,m)
  if(!botCraterPoint(m,b.lava))return
  if(m.id==='mushroom-king'){
   const hits=(m.hp-1)%3+1
   if(b.recover||b.closeFoes?.length>1||time<b.gatherUntil)return
   value=(m.hp<=3?7:4.5)/Math.sqrt(hits)*(1+.4*b.style.greed)
  }
  const heal=m.kind===0||m.food||m.landed&&!m.taken||m.id==='fruit-tree'
  if(b.recover&&heal&&d2<=640**2&&!(b.rejected===cell(m)&&time<b.rejectUntil)&&safe(m)&&(actor||!wild.lootBlocker(m,q))){
   const score=(m.kind===0?2:actor ? .42:1)/(90+Math.sqrt(d2))*(clearPath(q,m)?1:.55)
   if(score>aidScore){aid=m;aidScore=score}
  }
  if(d2>(m.id==='mushroom-king'?560:445)**2||value<=0||(b.rejected===cell(m)&&time<b.rejectUntil)||!safe(m))return
  if(m.id==='shield'||m.id==='banana-peel')value*=1.5-hp*.65
  if(m.id==='sword'||m.id==='giant-mushroom')value*=1.25+b.style.nerve*.5
  if(m.id==='magnet'&&q.magnet>time+2)value*=.25
  let score=value*(m.kind===0?1:1+.4*b.style.greed)/(55+Math.sqrt(d2))
  if(mushroom){
   if(walking)score*=1+.20*Math.cos(aim(q,m)-b.walkHeading)
   if(m===b.farmGoal&&time<b.farmCommit)score*=1.32
  }
  if(score>best&&(actor||!wild.lootBlocker(m,q))){best=score;goal=m;chosenMushroom=mushroom?m:null}
 }
 for(const m of loot)if(Math.abs(m.x-q.x)<=445&&Math.abs(m.y-q.y)<=445&&canCollectMushroom(q.profile,m))consider(m,1+Math.min(2,(m.v-1)*.1),false,true)
 for(const m of items)if(!m.air){
  if(m.kind===0&&hp<.88)consider(m,1.3+(1-hp)*5)
  if(m.kind===1&&!(q.speedUntil>time+1))consider(m,.95)
  if(m.kind===3&&q.profile.heroClass===pirateHero&&!q.held&&!b.recover)consider(m,1.6)
 }
 wild.botGoal(q,consider)
 if(crater.on)for(const o of wild.targets()){const value=botCraterBossValue(q,b,o);if(value>0)consider(o,value,true)}
 b.aid=aid
 if(aid){goal=aid;chosenMushroom=null}
 b.foraging=!!goal
 if(!goal&&b.patrol&&safe(b.patrol)&&botCraterPoint(b.patrol,b.lava)&&botSq(q,b.patrol)>38**2&&time<b.patrolUntil&&!(b.rejected===cell(b.patrol)&&time<b.rejectUntil))goal=b.patrol
 if(!goal){
  for(let i=0;i<12;i++){
   const angle=simulationRandom()*2*Math.PI,r=2+simulationRandom()*3
   const xx=clamp(Math.floor(q.x/T+Math.cos(angle)*r),left,W-left-1)
   const yy=clamp(Math.floor(q.y/T+Math.sin(angle)*r),topRow,H-topRow-1)
   if(!valid(xx,yy))continue
   const spot=center(yy*W+xx)
   if(botSq(q,spot)<T*T||b.rejected===cell(spot)&&time<b.rejectUntil||!botCraterPoint(spot,b.lava))continue
   goal=b.patrol=spot;b.patrolUntil=time+5;break
  }
 }
 if(chosenMushroom!==b.farmGoal){
  b.farmGoal=chosenMushroom
  b.farmCommit=time+.45+.3*b.style.greed
 }
 b.goal=goal;b.surveyAt=time+.50+simulationRandom()*.32
}
function botRetreat(q,rival,b){
 const ranged=botMarksman(q)
 // Keep the last survey's flank positions. Don't pick up newly hidden units.
 const flank=ranged&&b.escapeFoes?.filter(o=>o.v.hp&&visible(o.v,q)&&clearPath(q,o.v)&&o.v!==rival)
 const away=aim(rival,q),offsets=[0,b.side*.55,-b.side*.55,b.side*1.1,-b.side*1.1,b.side*1.65,-b.side*1.65,Math.PI]
 let best=null,score=-Infinity
 for(const off of offsets){
  const a=away+off,dx=Math.cos(a),dy=Math.sin(a)
  for(const r of [105,38]){
   const pos={x:q.x+dx*r,y:q.y+dy*r}
   if(!safe(pos)||!clearPath(q,pos))continue
   let val=dist(pos,rival)-Math.abs(off)*6
   const edge=Math.min(pos.x-left*T,(W-left)*T-pos.x,pos.y-topRow*T,(H-topRow)*T-pos.y)
   val+=Math.min(edge,110)*.14
   if(botTrapOnLine(q,pos,b.trap))continue
   if(b.aid)val+=.55*(dist(q,b.aid)-dist(pos,b.aid))
   if(flank){
    // Prefer gaining space from both attackers over running directly into the second one.
    let gap=dist(pos,rival)
    for(const o of flank)gap=Math.min(gap,dist(pos,o))
    val-=1.25*(dist(pos,rival)-gap)
   }else for(const v of b.closeFoes)if(v!==rival&&v.hp&&visible(v,q))val-=Math.max(0,155-dist(pos,v))*.85
   if(b.hazard&&botSq(b.hazard,pos)<50**2)val-=70
   if(quakeSlowAt(q,pos))val-=65
   if(val>score){best=pos;score=val}
   break
  }
 }
 return best
}
function botSkirmish(q,b,close){
 const old=b.scene
 b.scene=null
 b.flankRisk=b.nextRisk||0;b.nextRisk=0
 if(close.length<2){b.flankRisk=0;return}
 const focus=b.style.space>.6?4:3
 const seen=close.length>focus?close.slice().sort((a,c)=>botSq(q,a)-botSq(q,c)).slice(0,focus):close
 let best=0
 for(const v of seen){
  if(v.act<2||v.act>4||v.hit||v.inv)continue
  const reach=Math.min(250,botReach(v,v.activeMove||v.basicMove||botBasic(v))+30)
  if(Math.cos(aim(v,q)-v.a)>.62&&dist(v,q)<reach){
   if(v!==b.foe)b.nextRisk+=.1
   continue
  }
  for(const u of seen){
   if(u===v||u.inv||dist(v,u)>reach||Math.cos(aim(v,u)-v.a)<.72||!clearPath(v,u))continue
   const target=u.hp/maxHp(u)<v.hp/maxHp(v)?u:v
   const value=1-target.hp/maxHp(target)
   if(value<.25||value<=best)continue
   best=value
   b.scene={target,at:time+botReaction(b),until:time+.94}
  }
 }
 if(!b.scene&&old&&time<old.until&&seen.includes(old.target))b.scene=old
}
function botFeint(q,b,v,track,d,move,dt){
 const f=b.feint
 if(b.flee||b.chase||b.finish||b.recover||b.near>1||b.closeFoes.length!==1||b.hazard||q.disguise||q.stamina<1||move.projectileRange||botBasic(v).projectileRange||q.combo===2&&time<q.until){
  b.feint=null
  return false
 }
 if(f){
  if(f.v!==v||time>=f.until||!botLane(q,f.goal,b)){b.feint=null;return false}
  if(!f.notice&&v.contacts!==f.token&&v.act>=2&&v.act<=4){f.notice=time+botReaction(b);f.until=Math.max(f.until,f.notice+.04)}
  if(f.notice&&time>=f.notice||dist(q,f.goal)<6){
   b.feint=null
   if(f.notice&&time>=f.notice){
    b.counter=v;b.counterUntil=time+.72
    b.engageOfferAt=0
   }
   return false
  }
  botWalk(q,b,f.goal,dt,true)
  q.a=track.a
  return true
 }
 if(time<(b.feintAt||0)||!track.ready||v.act!==1||b.margin<.48||b.edge<-.05||v.hp/maxHp(v)<.4||d<50||d>botReach(v,botBasic(v))+32)return false
 const habit=b.habits?.get(v)
 if(!habit||habit.n<2&&b.style.space<.46||time-habit.at>6||time-habit.at<.36)return false
 b.feintAt=time+4+3*b.style.tempo
 if(simulationRandom()>.23+.41*b.style.space+.12*b.style.nerve)return false
 const a=track.a+Math.PI+b.side*(.84+.42*b.style.space)
 const goal={x:q.x+Math.cos(a)*96,y:q.y+Math.sin(a)*96}
 if(!botLane(q,goal,b)||Math.min(goal.x-left*T,(W-left)*T-goal.x,goal.y-topRow*T,(H-topRow)*T-goal.y)<65)return false
 b.feint={v,goal,token:v.contacts,until:time+.50+.15*b.style.space}
 botWalk(q,b,goal,dt,true)
 return true
}
function botObserve(b,v,q){
 if(b.watched!==v){
  b.watched=v;b.history=[];b.lastSeenAction=null
 }
 b.history=b.history.filter(e=>time-e.at<4)
 if(v&&v.contacts!==b.lastSeenAction&&[2,3,4,5,8].includes(v.act)){
  b.lastSeenAction=v.contacts
  b.history.push({at:time,dodge:v.act===5})
  if(v.act!==5&&dist(q,v)<165&&Math.cos(aim(v,q)-v.a)>.5){
   const habits=b.habits??=new WeakMap(),prior=habits.get(v)
   habits.set(v,{at:time,n:prior&&time-prior.at<4?prior.n+1:1})
  }
  if(v.act===5){
   const reads=b.reads??=new WeakMap()
   const old=reads.get(v),side=Math.sin(v.a-aim(q,v))
   const fresh=old&&time-old.at<7
   reads.set(v,{at:time,count:fresh?old.count+1:1,side:fresh?.55*old.side+.45*side:side})
  }
  if(b.history.length>5)b.history.shift()
 }
 b.pressure=b.history.filter(e=>!e.dodge&&time-e.at<1.8).length>=3
 b.rolls=b.history.filter(e=>e.dodge).length>=2
}
function botLook(q,b){
 const reach=basicKit(q)[0].projectileRange||0
 const late=time>300&&matchMode==='ffa'&&units.length>2?clamp((time-300)/50,0,1):0
 const rank=late?rankPlace(q):0
 b.stakes=late*(rank===1?-.13:rank<=3?.055:.12)
 b.nearest=Infinity
 const close=b.closeFoes??=[]
 close.length=0
 let foe=null,threat=null,closest=Infinity,best=-Infinity,near=0
 for(const v of units){
  if(v===q||v.hp<=0||!visible(v,q))continue
  const d2=botSq(q,v)
  if(d2>390**2||!clearPath(q,v))continue
  const d=Math.sqrt(d2)
  if(d<closest){closest=d;threat=v}
  if(d<245)close.push(v)
  if(d<120)near++
  const missing=1-v.hp/maxHp(v),distanceCost=d/(reach||150)
  const vulnerable=botStrikeEstimate(q,botBasic(q))/Math.max(1,v.hp)
  const interest=v===b.foe?(time<b.commitUntil ? .88:.31):0
  const opening=v.act>=2&&v.act<=4&&v.hit&&Math.cos(aim(v,q)-v.a)<.1
  const contest=late&&rank>1&&leads(v)?late*.38:0
  const opportunity=b.scene?.target===v&&time>=b.scene.at&&time<b.scene.until&&b.margin>.5&&q.stamina>=1&&!v.inv
  const score=(opportunity?.35+.52*b.style.greed:0)+contest+(opening?(.16+.26*b.style.nerve):0)+missing*(1.55+b.style.nerve)+Math.min(1,vulnerable)*1.35+interest-distanceCost
   -.16*Math.max(0,v.profile.level-q.profile.level)-(v.inv>0 ? .65:0)-(botGuarded(q,v) ? .75:0)
  if(score>best){best=score;foe=v}
 }
 b.distraction=Math.min(2,Math.max(0,close.length-1))*(.065-.035*b.style.tempo)
 botSkirmish(q,b,close)
 if(botMarksman(q))b.escapeFoes=close.length>1?close.map(v=>({v,x:v.x,y:v.y})):null
 b.nearest=closest;b.threat=threat;b.near=near;b.hazard=null;b.trap=null
 let hazardD=135**2,trapD=175**2
 const move=botBasic(q)
 for(const m of items){
  const badBomb=m.kind===3&&!m.air&&q.profile.heroClass!==pirateHero&&!(threat&&dist(q,threat)<150&&dist(m,threat)<150&&q.next<=time+.25&&!move.projectileRange&&b.margin>.58)
  if(m.kind!==2&&!m.air&&!badBomb)continue
  const ds=botSq(q,m);if((m.kind===2||badBomb)&&ds<trapD){trapD=ds;b.trap=m}if(ds<hazardD){hazardD=ds;b.hazard=m}
 }
 for(const seed of poisonSeeds){
  const ds=botSq(q,seed)
  if((ds>=trapD&&ds>=hazardD)||seed.owner===q||time>=seed.expiresAt||!poisonSeedValid(seed)||!splashPath(q,seed))continue
  if(ds<trapD){trapD=ds;b.trap=seed}
  if(ds<hazardD){hazardD=ds;b.hazard=seed}
 }
 if(foe&&threat!==foe&&closest<120&&botSq(q,foe)>165**2)foe=threat
 const willing=foe&&!b.recover&&b.margin>=.72&&close.length<=1&&closest<235&&foe.profile.level<=q.profile.level+1&&foe.hp/maxHp(foe)<=b.margin+.15&&(b.style.nerve>-.20||b.mode==='fight'&&b.foe===foe&&time<b.commitUntil)
 if(foe&&b.stakes<=.04&&!willing&&b.foraging&&b.goal&&closest>Math.max(145,reach*.8)&&dist(q,b.goal)<closest*(.25+b.style.greed*.32)&&foe.hp>2*botStrikeEstimate(q,botBasic(q)))foe=null
 const target=foe||threat
 b.flee=b.finish=b.chase=false
 b.edge=0
 if(target)botReadFight(q,b,target,dist(q,target))
 if(!foe)b.chase=false
 const threatened=threat&&closest<Math.max(235,botReach(threat,botBasic(threat))+48)
 if(b.recover&&b.aid&&!threatened&&!b.chase&&(!threat||dist(b.aid,threat)>210&&clearPath(q,b.aid))){
  foe=null;b.flee=false
 }
 const safeFarm=b.farmGoal&&b.goal===b.farmGoal&&!b.recover&&threat&&dist(b.farmGoal,threat)>closest+16&&botLane(q,b.farmGoal,b)
 if(b.flee&&!threatened&&safeFarm){foe=null;b.flee=false}
 const mode=b.flee?'retreat':b.chase?'chase':foe?'fight':'scout'
 if(mode!==b.mode||(b.flee?threat:foe)!==b.foe)b.commitUntil=time+.58+.48*b.style.tempo
 b.mode=mode
 b.foe=b.flee?threat:foe
 botObserve(b,b.foe,q)
 b.escape=threat&&(b.flee||reach&&closest<reach*.54)?botRetreat(q,threat,b):null
 if(b.flee&&b.aid&&!b.aid.r&&dist(b.aid,threat)>closest+16&&clearPath(q,b.aid)&&!botTrapOnLine(q,b.aid,b.trap)){
  const a=aim(q,b.aid)
  if(Math.cos(a-aim(threat,q))>.25)b.escape=b.aid
 }else if(b.flee&&safeFarm&&dist(q,b.farmGoal)<150&&Math.cos(aim(q,b.farmGoal)-aim(threat,q))>.55){
  b.escape=b.farmGoal
 }
 if(!b.flee&&b.foe)b.cover=null
 if(b.flee&&time>=(b.coverAt||0)&&!b.cover){
  b.coverAt=time+.58
  b.cover=botCover(q,b,threat)
 }
 b.lookAt=time+.18+simulationRandom()*.14
}
function botDodge(q,b,angle,escape=false,commit=false,volcanic=false){
 if(!escape&&!commit&&q.stamina-1<Math.min(1,b.reserve??1)&&b.near<2)return false
 const urgent=escape&&(b.flee||botMarksman(q))&&b.threat?.hp&&visible(b.threat,q)&&clearPath(q,b.threat)&&dist(q,b.threat)<165
 const urgency=urgent?clamp((botMarksman(q)?.94:b.escapePressure||0)+(165-dist(q,b.threat))*.0015,0,1):0
 const readyAt=volcanic?Math.min(b.dodgeAt,b.urgentDodgeAt??b.dodgeAt):b.dodgeAt+urgency*((b.urgentDodgeAt??b.dodgeAt)-b.dodgeAt)
 if(q.stamina<1||time<q.rootUntil||time<q.paralyzeUntil||time<q.stunUntil||time<readyAt)return false
 for(const offset of volcanic?[0]:[0,b.side*.65,-b.side*.65]){
  const a=angle+offset,pos={x:q.x+Math.cos(a)*82,y:q.y+Math.sin(a)*82}
  if(escape&&b.flee&&b.threat&&dist(pos,b.threat)<dist(q,b.threat)+24)continue
  if((escape||b.mode==='chase')&&b.closeFoes.some(v=>v!==b.foe&&botSq(v,pos)<95**2&&v.hp&&visible(v,q)))continue
  if(!safe(pos)||!clearPath(q,pos)||botTrapOnLine(q,pos,b.trap)||!botCraterLine(q,pos,b.lava)||b.hazard&&botSq(pos,b.hazard)<40**2)continue
  action(q,5,.27,a);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23)
  const roll=simulationRandom();b.dodgeAt=time+1.6+roll*.85;b.urgentDodgeAt=time+.58+.18*(1-b.style.tempo)+roll*.16;return true
 }
 return false
}
function botEngage(q,b,v,track,move,range,d){
 if(b.engageTarget!==v){b.engageTarget=v;b.engageFailures=0;b.engage=null;b.engageOfferAt=0;b.engageRestUntil=0;b.engageBurst=0;b.engageBurstUntil=0}
 if(b.engage&&time>=b.engage.after){
  const progress=b.engage.distance-d
  if(progress<22){
   b.engageFailures++
   b.side=-b.side
   if(b.engageFailures>=2){b.engageRestUntil=time+3.5;b.engageFailures=0}
  }else b.engageFailures=0
  b.engage=null
 }
 const finishRun=b.chase&&b.engageBurst===2&&time<b.engageBurstUntil&&b.margin>.72&&b.edge>.32&&v.hp/maxHp(v)<.25&&b.closeFoes.length<=1&&d<range+135&&!b.hazard&&
  !units.some(u=>u!==q&&u!==v&&u.hp&&botSq(q,u)<345**2&&visible(u,q)&&clearPath(q,u))
 if(b.flee||move.projectileRange||d<=range+35||d>360||b.closeFoes.length>1||q.stamina<(finishRun?1:2)||time<b.dodgeAt||time<(b.engageRestUntil||0)||botGuarded(q,v)||v.inv>0||q.next>time+.44)return false
 const rangeAfter=Math.max(0,d-77)
 const fleeing=track.point.lead&&dist(q,track.point.lead)>dist(q,track.point)+8
 const pursuit=b.chase&&b.margin>.54&&b.edge>.12&&q.stamina>=2&&
  (d<range+125||fleeing&&d<355&&b.engageBurst<2)
 let follow=finishRun||pursuit||rangeAfter<=range+25
 for(let i=0;!follow&&i<q.profile.heroClass.skills.length;i++){
  const m=q.profile.heroClass.skills[i]
  if(m.passiveSlot||m.healPct||m.missingHealPct||m.buffShots||!skillAvailable(q,i))continue
  const reach=m.projectileRange||m.dashRange||(m.act===8?90:(m.range||0)*1.78*bodyScale(q))
  if(reach>=rangeAfter&&reach<d+12)follow=true
 }
 if(!follow)return false
 if(!b.chase&&!(b.counter===v&&time<b.counterUntil&&b.edge>.05)){
  const ranged=!!botBasic(v).projectileRange
  const opening=v.act===1||v.act===7||v.stunUntil>time||v.act>=2&&v.act<=4&&v.hit
  if(b.margin<(ranged?.60:.68)||b.edge<(ranged?-.10:.06)||!ranged&&!opening||d>range+125||time<(b.engageOfferAt||0))return false
  b.engageOfferAt=time+.75+.5*b.style.space
  const chance=ranged?.23+.15*(b.style.nerve+.5)+.12*b.style.tempo:.18+.16*(b.style.nerve+.5)+.10*b.style.tempo
  if(simulationRandom()>chance)return false
 }
 const a=track.a+(b.engageFailures?b.side*.23:0)
 const dest={x:q.x+Math.cos(a)*82,y:q.y+Math.sin(a)*82}
 if(finishRun&&!botLane(q,{x:q.x+Math.cos(a)*137,y:q.y+Math.sin(a)*137},b))return false
 if(!botLane(q,dest,b)||dist(dest,track.point)>dist(q,track.point)-38)return false
 if(!botDodge(q,b,a,false,finishRun))return false
 if(time>=b.engageBurstUntil){b.engageBurst=0;b.engageBurstUntil=time+1.8}
 b.engageBurst++
 if(b.chase&&v.hp/maxHp(v)<.32&&b.margin>.62&&b.engageBurst<=2&&q.stamina>=1)b.dodgeAt=time+.53+.18*b.style.space
 if(b.engageBurst>=3){b.engageRestUntil=Math.max(b.engageRestUntil||0,time+2.3);b.engageBurstUntil=0}
 b.engage={distance:d,after:time+.28}
 return true
}
function botMobileCastWalk(q,dt){
 const b=botBrains.get(q),m=q.activeMove
 if(!b||!m?.mobileCast||!q.hp||q.act===1||q.act>=5||q.stompDashDur>0||time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil)return false
 const visibleNow=v=>v?.hp&&botSq(q,v)<=390**2&&visible(v,q)&&clearPath(q,v)
 const foe=visibleNow(b.foe)?b.foe:null,threat=visibleNow(b.threat)?b.threat:null
 const track=botTrack(q,b,foe),danger=threat===foe?track:botTrack(q,b,threat,'threatTrack')
 const point=danger?.point||track?.point
 if(!point){
  b.mobileGoal=null
  return b.mode==='scout'&&b.goal&&safe(b.goal)?botWalk(q,b,b.goal,dt,true):false
 }
 if(b.mobileToken!==q.contacts||time>=(b.mobileAt||0)||!b.mobileGoal||dist(q,b.mobileGoal)<10||!botLane(q,b.mobileGoal,b)){
  b.mobileToken=q.contacts;b.mobileAt=time+.24
  const reach=botReach(q,botBasic(q)),d=dist(q,point),a=aim(q,point)
  const retreat=b.flee||d<reach*(m.wind?.87:.66)
  const angles=retreat?[a+Math.PI,a+Math.PI-b.side*.65,a+Math.PI+b.side*.65,a+b.side*Math.PI*.5]:d>reach*.93?[a,a+b.side*.6,a-b.side*.6]:[a+b.side*Math.PI*.5,a-b.side*Math.PI*.5,a+Math.PI]
  b.mobileGoal=null
  for(const angle of angles){
   const pos={x:q.x+Math.cos(angle)*75,y:q.y+Math.sin(angle)*75}
   if(botLane(q,pos,b)){b.mobileGoal=pos;break}
  }
 }
 return !!b.mobileGoal&&botWalk(q,b,b.mobileGoal,dt,true)
}
function botWallPull(q,b,goal){
 if(!goal||q.profile.activeForm!=='bear'||!has(q,'druid_bear_wall')||q.stamina>=1||!q.hp||q.profile.skillReady[0]>time||q.next>time||time<q.rootUntil||time<q.stunUntil||!clearPath(q,goal)||dist(q,goal)<70)return false
 const a=aim(q,goal),dx=Math.cos(a),dy=Math.sin(a),start=bowMuzzle(q,a),m=q.profile.heroClass.skills[0],ray={...start,dx,dy}
 const wall=arrowWallDistance(ray,m.projectileRange),anchor=stoneWallAt(ray,wall)
 if(!anchor||dist(q,anchor)<80)return false
 const distance=wallPullReach(q,a,dist(q,anchor),true)
 if(distance<65)return false
 if(!b.threat||!b.threat.hp||!visible(b.threat,q)||!clearPath(q,b.threat))return false
 const dest={x:q.x+dx*distance,y:q.y+dy*distance}
 if(dist(dest,b.threat)<dist(q,b.threat)+40||botTrapOnLine(q,dest,b.trap))return false
 if(!castHeroSkill(q,0,a))return false
 q.next=time+.6
 return true
}
function botHuntEscape(q,b,threat){
 if(!wolfHuntCharge(q)||q.next>time||!b.escape||!threat?.hp||!visible(threat,q)||!clearPath(q,threat))return false
 const a=aim(q,b.escape),range=wolfDashRange(q,q.profile.heroClass.skills[1]),dest={x:q.x+Math.cos(a)*range,y:q.y+Math.sin(a)*range}
 if(!safe(dest)||!clearPath(q,dest)||botTrapOnLine(q,dest,b.trap)||dist(dest,threat)<dist(q,threat)+60)return false
 for(const v of units){
  if(v===q||!v.hp||!visible(v,q))continue
  const r=29*(bodyScale(q)+bodyScale(v)),x=v.x-q.x,y=v.y-q.y,along=x*Math.cos(a)+y*Math.sin(a)
  if(along>0&&along<range+r&&Math.abs(x*Math.sin(a)-y*Math.cos(a))<r)return false
 }
 if(!castHeroSkill(q,1,a))return false
 q.next=time+.6
 return true
}
function botRidePath(q,a,d){
 const dx=Math.cos(a),dy=Math.sin(a)
 return lancerStraightPath(q,dx,dy,d,{x:q.x+dx*d,y:q.y+dy*d})
}
function botSteerLancer(q,dt){
 const m=q.activeMove,v=m.aiRideTarget
 if(!v?.hp||!visible(v,q)||dist(q,v)>390||!clearPath(q,v)){m.aiRideTarget=null;m.aiRideAim=null;return}
 if(time>=(m.aiRideLookAt||0)){
  m.aiRideLookAt=time+.18
  const track=botTrack(q,botBrains.get(q),v)
  if(!track){m.aiRideAim=null;return}
  const desired=track.a,turn=Math.atan2(Math.sin(desired-q.a),Math.cos(desired-q.a)),remaining=lancerRideDistance-lancerTravel(q.t)
  m.aiRideAim=null
  if(Math.abs(turn)<=Math.PI*.56&&lancerRideCanContact(m,q.contacts,v)&&remaining>1){
   const probe=Math.min(remaining,Math.max(24,Math.min(84,dist(q,v))))
   for(const off of [0,.5,-.5,1,-1]){
    const a=desired+off,delta=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a))
    if(Math.abs(delta)<=Math.PI*.56&&botRidePath(q,a,probe)){m.aiRideAim=a;break}
   }
  }
 }
 if(m.aiRideAim!==null&&m.aiRideAim!==undefined){
  const delta=Math.atan2(Math.sin(m.aiRideAim-q.a),Math.cos(m.aiRideAim-q.a))
  q.a+=clamp(delta,-Math.PI*4/3*dt,Math.PI*4/3*dt)
 }
}
function botCoreAttack(q,v){
 return time<=q.until&&q.combo===2&&(
  has(q,'stamina_break')&&v.stamina>0&&time>=(q.profile.staminaBreakReady||0)||
  has(q,'plunder')&&time>=(q.profile.plunderReady||0)||
  has(q,'shield_break')&&botGuarded(q,v)&&time>=(q.profile.shieldBreakReady||0)||
  has(q,'druid_wolf_hunt')||has(q,'lance_point')||has(q,'wind_song'))
}
function botBasicScore(q,b,v,d){
 const move=botBasic(q)
 if(d>=botReach(q,move)*(move.projectileRange ? .95:.97))return 0
 if(botGuarded(q,v))return botCoreAttack(q,v)&&has(q,'shield_break')?10:0
 if(botStrikeEstimate(q,move)>=v.hp&&!v.inv)return 9
 let value=1.6+b.style.tempo*.5
 if(time<=q.until&&q.combo===2)value+=botCoreAttack(q,v)?3.8:1.35
 if(q.tripleShots>0||q.ambushUntil>time)value+=2.6
 if(q.profile.activeForm==='wolf'&&v.bleed&&b.margin<.72)value+=1.8
 if(b.follow===v&&time<b.followUntil)value+=1.4
 if(v.stunUntil>time||v.act===7)value+=.6
 return value
}
function botMarksman(q){
 return q.profile.heroClass.label==='Marksman'
}
function botRangeDanger(v){
 const basic=botBasic(v)
 let reach=botReach(v,basic)
 for(const m of v.profile.heroClass.skills){
  if(m.passiveSlot||m.healPct||m.buffShots||m.staminaGain)continue
  const r=m.projectileRange||m.dashRange||(m.range||0)*1.78*bodyScale(v)
  reach=Math.max(reach,Math.min(205,r))
 }
 return reach
}
function botShootBack(q,b,v,t,move,range,d){
 if(!t?.ready||!t.point||q.next>time||v.inv||b.near||b.closeFoes.length>1||botGuarded(q,v)||!clearPath(q,t))return false
 const seen=dist(q,t.point)
 const danger=botRangeDanger(v)
 const held=Math.max(0,(v.stunUntil||0)-time,(v.rootUntil||0)-time)
 const closing=Math.max(0,move.impact+.15-held)*v.profile.heroClass.speed
 const safeGap=Math.max(botReach(v,botBasic(v))+closing+15,Math.min(danger,205)*(q.stamina>=1?.78:.91)+10)
 if(Math.min(d,seen)<safeGap||d>range*.99||seen>range+14||b.margin<.18&&b.aid)return false
 if(b.windup?.v===v&&time>=b.windup.at&&time<b.windup.until)return false
 if(jackpot.active(q)&&botCast(q,b,v,d,t.a,true)){q.next=time+.15;return true}
 if(!attack(q,t.a+(simulationRandom()-.5)*.14))return false
 q.next=time+q.dur+.07+simulationRandom()*.11
 return true
}
function botRecoverShot(q,dt){
 const b=botBrains.get(q),v=b?.threat,t=v===b?.foe?b?.track:b?.threatTrack
 if(!t?.point||t.v!==v||!v?.hp||!visible(v,q)||!clearPath(q,v)||time<q.rootUntil||time<q.stunUntil)return
 if(dist(q,t.point)>238&&!b.pressure)return
 if(b.stepToken!==q.contacts){
  b.stepToken=q.contacts
  b.shotExit=botRetreat(q,t.point,b)
 }
 const goal=b.shotExit
 if(!goal||!botLane(q,goal,b)||dist(q,goal)<5)return
 const a=aim(q,goal)
 shift(q,a,moveSpeed(q,q.profile.heroClass.speed,a,dt)*dt,true)
}
function botCanFinishFromShield(q,b,v,t,move){
 const point=t?.point
 if(!b.finish||b.flee||b.shieldRetreat||b.pressure||b.hazard||b.incoming||time<b.windup?.until||time<b.guardDangerUntil||
    time-(b.damagedAt??-Infinity)<.6||time-(q.blockedAt??-Infinity)<.45||b.closeFoes.some(u=>u!==v))return false
 if(!move.projectileRange||!t?.ready||t.v!==v||!point||time-point.observed>.5||point.hp>botStrikeEstimate(q,move)||
    !point.hp||point.act>1||v.inv>0||botGuarded(q,v)||!visible(v,q)||!clearPath(q,v)||!clearPath(q,point))return false
 const enemy=botBasic(v)
 return !enemy.projectileRange&&dist(q,point.lead||point)>botReach(v,enemy)+35&&dist(q,point)<move.projectileRange*.95
}
function botBombSafe(q,t,a,b={}){
 if(!t?.point||!t.ready||!t.v||!visible(t.v,q)||!clearPath(q,t.v))return false
 const dx=Math.cos(a),dy=Math.sin(a)
 // Estimate first contact along the throw from the delayed sample, without correcting aim.
 const point=t.point,age=Math.max(0,time-(point.observed??time))
 if(age>.5)return false
 const vx=t.vx??((point.lead?.x??point.x)-point.x)/.22
 const vy=t.vy??((point.lead?.y??point.y)-point.y)/.22
 const x=point.x-q.x+vx*age,y=point.y-q.y+vy*age
 let reach=330*.85
 for(let r=12;r<=reach;r+=12){
  const pos={x:q.x+dx*r,y:q.y+dy*r}
  if(!safe(pos)){reach=r-12;break}
 }
 for(const u of units){
  if(u===q||!u.hp||botSq(q,u)>330**2||!visible(u,q)||!clearPath(q,u))continue
  const ox=u===t.v?x:u.x-q.x,oy=u===t.v?y:u.y-q.y
  const along=ox*dx+oy*dy,side=ox*dy-oy*dx,r=25*bodyScale(u)
  if(along>0&&Math.abs(side)<r)reach=Math.min(reach,Math.max(33,along-Math.sqrt(r*r-side*side)))
 }
 const rx=330*dx-vx,ry=330*dy-vy,speed=Math.hypot(rx,ry)
 if(speed>0){
  const along=(x*rx+y*ry)/speed,side=(x*ry-y*rx)/speed
  const radius=25*bodyScale(t.v)+.5
  if(along>0&&Math.abs(side)<radius){
   const hit=(along-Math.sqrt(radius*radius-side*side))/speed
   const retreat={x:q.x-40*dx,y:q.y-40*dy}
   if(hit*330<=120&&(hit<.28||q.rootUntil>time||q.paralyzeUntil>time||!botLane(q,retreat,b)))return false
  }
 }
 const end={x:q.x+reach*dx,y:q.y+reach*dy}
 const lead=t.point.lead||t.point
 return reach>145&&dist(end,lead)<105
}
function botCast(q,b,rival,d,angle,defensive=false){
 const hp=q.hp/maxHp(q),rhp=rival.hp/maxHp(rival),kit=q.profile.heroClass.skills
 if(jackpot.active(q)){
  if(!skillAvailable(q,1)||q.shield>time)return false
  const id=q.win777
  if(id==='bomb'||id==='sword'){
   const track=rival===b.foe?b.track:b.threatTrack
   if(!track?.ready||track.v!==rival||!track.point||time-track.point.observed>.5||d>(id==='bomb'?310:390)||!visible(rival,q)||!clearPath(q,rival)||!clearPath(q,track.point))return false
   if(id==='bomb'&&!botBombSafe(q,track,angle,b))return false
  }
  if(id==='shield'&&(b.finish||d>175&&!b.incoming)||id==='morph-charm'&&!b.flee&&hp>.55||id==='magnet'&&q.magnet>time+1)return false
  if(id==='chicken'&&hp>(b.flee?.78:.64)||['giant-mushroom','banana-peel'].includes(id)&&d>135)return false
  return castHeroSkill(q,1,angle)
 }
 if(q.profile.heroClass===pokerManHero){
  if(pokerSpadeImmune(q))return false
  const suit=pokerSuit(q),want=hp<.35?'club':d<110||b.style.nerve>0.16&&d<165?'spade':rhp<.45||b.style.space>.72?'heart':'diamond'
  if(q.pokerPick&&pokerPickCurrent(q)===want)return castHeroSkill(q,0,angle)
  if(skillAvailable(q,1)&&(suit==='club'?hp<.65||defensive:d<=(suit==='spade'?175:225)&&clearPath(q,rival)))return castHeroSkill(q,1,angle)
  if(!q.pokerPick&&want!==suit&&skillAvailable(q,0))return castHeroSkill(q,0,angle)
  return false
 }
 let choice=-1,best=defensive?0:botBasicScore(q,b,rival,d)
 for(let i=0;i<kit.length;i++){
  const m=kit[i];if(m.passiveSlot||!skillAvailable(q,i))continue
  if(defensive&&!(m.wind==='Q'||m.healPct||m.missingHealPct||m.staminaGain||m.kick>180||m.status?.type==='root'||m.status?.type==='stun'))continue
  let s=0
  if(m.blade==='throw'&&swordTarget(q))s=clearPath(q,swordTarget(q))?8:0
  else if(m.blade==='q')s=d<230&&clearPath(q,rival)?3.4:0
  else if(m.ninja)s=d<=(m.ninja==="Q"?(q.stamina>=1&&b.style.nerve>-.24?180:100):m.range*1.78)&&clearPath(q,rival)?(m.ninja==="Q"?3.8:3):0
  else if(m.lance==='e')s=d>112&&d<=Math.min(390,lancerRideDistance+29*(bodyScale(q)+bodyScale(rival))-30)&&visible(rival,q)&&clearPath(q,rival)&&botRidePath(q,angle,Math.max(0,d-29*(bodyScale(q)+bodyScale(rival))))?3:0
  else if(m.firearm)s=d<=m.projectileRange&&visible(rival,q)&&clearPath(q,rival)?(m.firearm==='Q'?3.5:d>100?(b.style.nerve>0.16||rhp<.3?4:3):1):0
  else if(m.wind)s=d<m.projectileRange&&clearPath(q,rival)?(m.wind==='Q'?(d<228?5:0):3):0
  else if(m.buffShots)s=!q.tripleShots&&d<345?2:0
  else if(m.staminaGain||m.healPct||m.missingHealPct)s=hp<.55||hp<.9&&q.stamina<1.5?4:0
  else if(m.dashRange){const range=wolfDashRange(q,m);s=d>60&&d<range+18&&(range===m.dashRange||visible(rival,q)&&clearPath(q,rival))?3:0}
  else if(m.act===8)s=d<90*bodyScale(q)?(b.near>=2?5:2.7):0
  else if(m.projectileRange&&d<m.projectileRange*.96+16){
   s=m.pullToDistance?(d>65?4:1):m.kick>180?(d<158?5:0):m.status?.type==='root'?(rival.rootUntil>time?0:3.7):3
  }else if(m===druidHero.skills[1]&&has(q,'druid_poison_seed')&&d>=m.projectileRange+.25*T&&d<=m.projectileRange+T&&visible(rival,q)&&rival.act===1&&!basicKit(rival)[0].projectileRange&&Math.cos(aim(rival,q)-rival.a)>.7&&!poisonSeeds.some(seed=>seed.owner===q)&&poisonSeedEnd(q,angle,m)){
   s=2.2
  }else if(m.range&&d<m.range*1.78*bodyScale(q)*.94){
   s=m.executeBonus?(rhp<.36?6:2.6):m.status?.type==='stun'?4:3
  }
  if(!s)continue
  if(m.quakeSkill&&b.chase&&b.track?.point?.lead){
   const speed=(dist(q,b.track.point.lead)-dist(q,b.track.point))/(.16+.14*b.style.tempo)
   if(d+speed*m.impact>quakeFootprint(q,m).radius-2)continue
  }
  const control=m.status?.type==='stun'||m.status?.type==='root'||m.kick>180
  const setup=control&&!m.pullToDistance
  const pinned=rival.stunUntil>time||rival.rootUntil>time||rival.act===7
  if(b.counter===rival&&time<b.counterUntil&&control&&!pinned)s+=1.5
  if(m.quakeSkill&&b.near>1&&has(q,'jungle_quake_wide'))s+=1.8
  if(m.act===8&&b.near>1&&has(q,'cyclone_armor'))s+=1.5
  if(m.buffShots&&has(q,'penetrator_storm_volley')&&d>145&&!b.flee)s+=1.3
  if(m.kick>180&&has(q,'penetrator_shock_arrow')&&d<125&&!pinned)s+=1.6
  if(m.status?.type==='root'&&has(q,'druid_poison_seed')&&!pinned)s+=1
  if(m.lance==='e'&&b.flankRisk>0&&hp<.68)s-=2
  if(control)s+=pinned?-2.4:defensive?2:1.15
  if(setup&&m.kick>180&&q.tripleShots&&d>155&&!defensive)s-=1.8
  if(!control&&pinned)s+=1.8
  if(m.pullToDistance&&d>155&&!defensive)s+=2
  if(m.act===8&&d<90&&b.near>1)s+=1.9
  if(m.buffShots&&d>125&&!q.tripleShots)s+=1.25
  if(m.executeBonus&&rhp<=(has(q,'slasher_reaper_edge') ? .5:.35))s+=3
  if(m.missingHealPct&&has(q,'phantom_reset')&&b.chase)s+=2.4
  if(m.firearm==='E'&&q.held==='bomb'&&d>270&&!pinned)s-=2
  if(m.dashRange&&botTrapOnLine(q,rival,b.trap))continue
  if(botGuarded(q,rival)&&!(m.healPct||m.missingHealPct||m.buffShots||m.staminaGain))continue
  if(s>best){best=s;choice=i}
 }
 if(choice===-1||!castHeroSkill(q,choice,angle))return false
 b.follow=rival;b.followUntil=time+(q.act===1?0:q.dur)+1
 if(q.activeMove?.lance==='e'){q.activeMove.aiRideTarget=rival;q.activeMove.aiRideLookAt=0}
 return true
}
function botGuard(q,dt){
 let b=botBrains.get(q)
 if(!b){b={};botBrains.set(q,b)}
 if(b.guardUse!==q.shield){
  b.guardUse=q.shield;b.guardLookAt=time+.18;b.guardAim=q.guardAngle;b.guardQuietAt=null
 }
 if(time>=b.guardLookAt){
  b.guardLookAt=time+.20
  const risk=wild.targets().find(o=>o.id==='wild-boar'&&['windup','charge'].includes(o.state)&&dist(q,o)<390&&clearPath(q,o)&&arenaBossTouches(o.id,o.x,o.y,o.a,q.x,q.y,32,340))
  let foe=null,best=Infinity
  for(const v of units){
   if(v===q||!v.hp||!visible(v,q)||botSq(q,v)>390**2||!clearPath(q,v))continue
   const value=dist(q,v)-([2,3,4,8].includes(v.act)?45:0)
   if(value<best){best=value;foe=v}
  }
  if(b.shieldRetreat&&!risk&&time>=(b.shieldMin||0)){
   const distance=foe?dist(q,foe):Infinity,reach=foe?botReach(foe,botBasic(foe)):0
   const opening=foe&&distance>reach+10&&time-(q.blockedAt??-Infinity)<.40&&q.stamina>=1
   const route=opening?botRetreat(q,foe,b):null
   if(!foe||distance>Math.max(140,reach+55)||route&&botLane(q,route,b)&&dist(route,foe)>distance+30){
    b.shieldRetreat=false;wild.lowerShield(q);return
   }
  }
  if(risk||foe){b.guardAim=risk?risk.a+Math.PI:aim(q,foe);b.guardQuietAt=null}
  else if(b.guardQuietAt===null)b.guardQuietAt=time
  else if(time-b.guardQuietAt>=.9&&q.shield-time<4)wild.lowerShield(q)
 }
 const delta=Math.atan2(Math.sin(b.guardAim-q.guardAngle),Math.cos(b.guardAim-q.guardAngle))
 q.guardAngle+=clamp(delta,-6.5*dt,6.5*dt)
}
function botMorph(q,b,rival,dt){
 const seen=v=>v?.hp&&visible(v,q)&&dist(q,v)<=390&&clearPath(q,v)
 const threat=seen(b.threat)?b.threat:null
 rival=seen(rival)?rival:null
 if(!q.disguise){
  if(q.held!=='morph-charm'||(!rival&&!threat))return false
  const retreat=b.flee||!rival, target=retreat?(threat||rival):rival, d=dist(q,target)
  if(d>(retreat?270:285)||!retreat&&d<52)return false
  wild.use(q,q.a)
  if(!q.disguise)return false
  b.shelter=null;b.shelterAt=0
  b.morphWatch=0
  b.morphEscape=retreat
  b.hideUntil=time+((b.foraging&&d>155&&b.goal&&dist(q,b.goal)<155)||tiles[cell(q)]===5||b.near>1?1.2+b.style.space*1.6:.65)
  b.morphUntil=time+(retreat?1.25:b.style.space>.72?1.05:.8)
  return true
 }
 if(time>=120&&time<300&&Math.min(q.x-left*T,(W-left)*T-q.x,q.y-topRow*T,(H-topRow)*T-q.y)<T+20){
  if(b.shelterLeft!==left||b.shelterTop!==topRow||!b.shelter&&time>=(b.shelterAt||0)){
   b.shelter=botTrail(q,null,b.trap).at(-1)
   b.shelterLeft=left;b.shelterTop=topRow;b.shelterAt=time+.7
  }
  botWalk(q,b,b.shelter,dt)
  return true
 }
 b.shelter=null;b.shelterAt=0
 if(!rival&&!threat){
  if(!b.morphWatch){
   const nearLoot=b.goal&&b.foraging&&dist(q,b.goal)<155
   b.morphWatch=time+(b.recover?5.5:nearLoot?4.4:2.85)+b.style.space*1.7
  }
  if(b.morphEscape&&b.recover&&b.aid&&time>=b.morphUntil&&botLane(q,b.aid,b))return false
  if(time>=b.morphWatch&&b.goal&&safe(b.goal)){
   if(dist(q,b.goal)>100&&botDodge(q,b,aim(q,b.goal)))return true
   if(b.foraging)return false
   b.morphWatch=time+.5
  }
  return true
 }
 b.morphWatch=0
 if(!b.morphEscape&&rival&&b.flee)b.morphEscape=true
 if(!b.morphEscape&&rival&&time<b.hideUntil&&dist(q,rival)>botReach(q,botBasic(q))*.86)return true
 if(!(time<b.morphUntil))return false
 if(b.morphEscape){
  const from=threat||rival
  const goal=from?botRetreat(q,from,b):b.goal
  if(goal&&safe(goal))botWalk(q,b,goal,dt)
 }else if(rival){
  const kit=basicKit(q),m=kit[time>q.until?0:q.combo]||kit[0],reach=m.projectileRange||m.range*1.78*bodyScale(q)
  if(dist(q,rival)>reach*.8&&time>b.hideUntil)botWalk(q,b,rival,dt)
 }
 return true
}
function botMeteorEscape(q,b,dt){
 const known=crater.botMeteors(q).filter(m=>botNotice(b,m.token)&&m.locked&&q.inv<m.left+.02)
 const danger=known.filter(m=>dist(q,m)<m.r+18).sort((a,c)=>a.left-c.left)
 if(!danger.length)return false
 const m=danger[0],left=m.left,base=aim(m,q),offsets=[0,b.side*.40,-b.side*.40,b.side*.8,-b.side*.8,b.side*1.25,-b.side*1.25,b.side*1.57,-b.side*1.57,Math.PI]
 let walk=null,dash=null
 const point=(a,r)=>({x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r})
 const clearance=(a,speed,dashing)=>Math.min(...known.map(h=>{
  const t=Math.max(0,h.left-.035)
  const travel=dashing?82*Math.min(1,t/.27)+speed*Math.max(0,t-.27):speed*t
  const pos=point(a,Math.min(travel,340))
  return dist(h,pos)-h.r
 }))
 for(const turn of offsets){
  const a=base+turn,speed=moveSpeed(q,q.profile.heroClass.speed,a,dt),w=Math.max(8,speed*(left-.035)),tip=point(a,w)
  if(botLane(q,tip,b)){
   const score=clearance(a,speed,false)-Math.abs(turn)*3
   if(!walk||score>walk.score)walk={tip,score}
  }
  if(q.stamina>=1&&time>=Math.min(b.dodgeAt,b.urgentDodgeAt??b.dodgeAt)){
   const end=point(a,Math.max(82,82+speed*Math.max(0,left-.305)))
   if(!botLane(q,end,b))continue
   const score=clearance(a,speed,true)-Math.abs(turn)*3
   if(!dash||score>dash.score)dash={a,score}
  }
 }
 if(dash&&(!walk||walk.score<9)&&(dash.score>(walk?.score??-Infinity)+9||left<=.215)&&botDodge(q,b,dash.a,true,false,true))return true
 if(walk&&time>=q.rootUntil&&time>=q.stunUntil&&time>=q.paralyzeUntil){
  const a=aim(q,walk.tip),x=q.x,y=q.y
  q.a=a
  shift(q,a,Math.min(dist(q,walk.tip),moveSpeed(q,q.profile.heroClass.speed,a,dt)*dt),true)
  if(botSq(q,{x,y})>1e-6){q.lastMoveHeading=b.walkHeading=a;b.walkAt=time;b.routeAt=0;return true}
 }
 return false
}
function botCraterEscape(q,b,rival,dt){
 if(botMeteorEscape(q,b,dt))return true
 if(!q.inv&&time>=(b.volcanoAt||0)){
  b.volcanoAt=time+.15
  const hazard=crater.danger(q,false)
  b.volcanoGoal=hazard?botRetreat(q,hazard,b):null
 }
 if(!q.inv&&b.volcanoGoal&&botLane(q,b.volcanoGoal,b)&&botWalk(q,b,b.volcanoGoal,dt))return true
 const boss=b.goal
 if(!rival&&boss?.hp&&['rex','turtle'].includes(boss.id)&&!botCraterBossValue(q,b,boss)){
  b.goal=null;b.surveyAt=0;b.bossAvoid=boss;b.bossAvoidUntil=time+1.6
  if(dist(q,boss)<(boss.id==='rex'?260:175)){
   const goal=botRetreat(q,boss,b)
   if(goal&&botLane(q,goal,b)&&botWalk(q,b,goal,dt))return true
  }
 }
 return false
}
function smartBot(q,o,dt){
 let b=botBrains.get(q)
 if(!b||b.profile!==q.profile||b.life!==q.profile.deaths||b.clock>time||Math.hypot(q.x-b.x,q.y-b.y)>220){
  const surveyOffset=time<.3?Math.max(0,units.indexOf(q)-1)*.008:0
  b={profile:q.profile,life:q.profile.deaths,style:botStyle(q),
     history:[],tried:new WeakSet(),cues:new WeakMap(),checkAt:0,itemAt:0,lookAt:0,surveyAt:time+surveyOffset,routeAt:0,dodgeAt:0,side:simulationRandom()<.5?-1:1}
  botBrains.set(q,b)
 }
 b.x=q.x;b.y=q.y;b.clock=time
 if(crater.on&&time>=(b.lavaAt||0)){b.lava=crater.botLava(q);b.lavaAt=time+.25}
 if(!b.marginAt||time>=b.marginAt||q.hp!==b.lastHp){
  if(Number.isFinite(b.lastHp)&&q.hp<b.lastHp)b.damagedAt=time
  b.margin=botHealthMargin(q);b.lastHp=q.hp;b.marginAt=time+.2
 }
 const healNeed=.44-b.style.nerve*.13+.13*(1-q.stamina/maxStamina(q))+(b.recover ? .17:0)
 const recover=b.margin<healNeed
 if(b.recover!==recover||b.aid&&(b.aid.taken||b.aid.kind===0&&!items.includes(b.aid)||b.aid.id==='fruit-tree'&&!b.aid.hp||b.aid.landed&&time-b.aid.start>=15)){
  if(b.recover!==undefined)b.surveyAt=b.lookAt=0
  b.recover=recover
 }
 if(b.farmGoal&&(botSq(q,b.farmGoal)<100**2||time>=b.surveyAt)&&!loot.includes(b.farmGoal)){
  if(b.goal===b.farmGoal&&b.mode==='scout'&&!b.recover&&Number.isFinite(b.walkHeading)&&time-b.walkAt<.24){
   const next={x:q.x+Math.cos(b.walkHeading)*46,y:q.y+Math.sin(b.walkHeading)*46}
   if(botLane(q,next,b)){b.farmThrough=next;b.farmThroughUntil=time+.16}
  }
  b.farmGoal=null;b.surveyAt=0
 }
 if(time<b.surveyAt&&b.goal&&!safe(b.goal))b.surveyAt=0
 if(time>=b.surveyAt){
  const previous=b.aid
  botScout(q,b)
  if(b.aid!==previous)b.lookAt=0
 }
 if(b.foe&&(!b.foe.hp||!visible(b.foe,q))){
  botLostSight(q,b)
  b.lastSeenUntil=0
  b.lookAt=0
 }
 if(time>=b.lookAt)botLook(q,b)
 const seen=v=>v&&v.hp>0&&botSq(q,v)<=390**2&&visible(v,q)&&clearPath(q,v)
 const rival=seen(b.foe)?b.foe:null
 const threat=b.threat===b.foe?rival:seen(b.threat)?b.threat:null
 if(rival){
  const mark=b.lastSeen||(b.lastSeen={})
  b.brush=null
  if(mark.v!==rival){mark.v=rival;mark.vx=0;mark.vy=0}
  else{
   const dx=rival.x-mark.x,dy=rival.y-mark.y,l=Math.hypot(dx,dy)
   if(l>.01){mark.vx=dx/l;mark.vy=dy/l}
  }
  mark.x=rival.x;mark.y=rival.y;mark.time=time;b.lastSeenUntil=b.lookAt
 }else if(b.foe&&(!b.foe.hp||!visible(b.foe,q)))b.lastSeenUntil=0
 const track=botTrack(q,b,rival)
 const defense=threat===rival?track:botTrack(q,b,threat,'threatTrack')
 if(threat===rival)b.threatTrack=null
 botIncoming(q,b,threat)
 if(crater.on&&botCraterEscape(q,b,rival,dt))return
 if(wild.ai(q,b,rival,dt))return
 if(botOwnBombEscape(q,b,rival,dt))return
 if(b.incoming){
  const cue=b.incoming;b.incoming=null;b.guardDangerUntil=time+.55
  if(simulationRandom()<cue.chance&&botDodge(q,b,cue.a+Math.PI*.5*b.side,true))return
 }
 if(jackpot.active(q)&&!q.win777&&track?.ready&&skillAvailable(q,1))castHeroSkill(q,1,track.a)
 if(jackpot.active(q)&&q.win777==='magnet'&&b.foraging&&!rival&&skillAvailable(q,1)&&q.magnet<=time)castHeroSkill(q,1,q.a)
 if(jackpot.active(q)&&q.win777==='chicken'&&q.hp/maxHp(q)<.62&&skillAvailable(q,1)&&castHeroSkill(q,1,q.a))return
 if(!rival){
  b.feint=null
  b.travel=time;b.foe=null;b.flee=false
  if(b.brush&&botCheckBrush(q,b,dt))return
  b.escape=null
  const cover=botCoverStep(q,b)
  let goal=cover||(time<b.lastSeenUntil?b.lastSeen:b.goal)
  if(!cover&&!b.recover&&b.farmThrough&&time<b.farmThroughUntil&&botLane(q,b.farmThrough,b)&&(!b.goal||b.goal===b.farmGoal||b.goal===b.patrol)){
   if(!b.farmGoal||Math.cos(aim(q,b.farmGoal)-b.walkHeading)<.75)goal=b.farmThrough
  }
  botWalk(q,b,goal,dt)
  return
 }
 if(!track){
  if(b.travel&&time-b.travel<.4&&b.goal&&b.goal!==rival)botWalk(q,b,b.goal,dt)
  return
 }
 const d=dist(q,rival),angle=track.a,move=botBasic(q),range=botReach(q,move)
 const lined=track.ready&&clearPath(q,track)
 if(!lined)q.a=angle
 if(lined&&!b.flee&&time<q.pokerSpadeAttackUntil&&time>=q.next&&d<=range*2&&clearPath(q,rival)){
  attack(q,angle);q.next=time+q.dur+.1;return
 }
 if(b.flee&&b.cover)b.escape=botCoverStep(q,b)
 if(b.flee&&threat&&(!b.escape||botSq(q,b.escape)<18**2||!safe(b.escape)))b.escape=botRetreat(q,threat,b)
 const dangerDist=threat?dist(q,threat):Infinity
 const defend=defense?.ready&&clearPath(q,defense)
 const marksman=botMarksman(q)&&move.projectileRange&&threat&&defense?.point
 if(marksman&&threat.act===5&&botNotice(b,threat.contacts))b.lastRush=time
 if(marksman&&!b.finish&&!botBasic(threat).projectileRange&&q.stamina>=1&&time>=(b.escapeAt||0)){
  const seen=dist(q,defense.point),risk=botRangeDanger(threat)
  if(seen<Math.min(196,risk+50)&&dangerDist<192&&(b.flee||seen<Math.max(115,risk*.74)||b.pressure||time-b.lastRush<.45)){
   const exit=botRetreat(q,defense.point,b)
   if(exit&&dist(exit,defense.point)>seen+50&&botLane(q,exit,b)&&botDodge(q,b,aim(q,exit),true))return
  }
 }
 if(marksman&&b.windup?.v===threat&&time>=b.windup.at&&time<b.windup.until&&dangerDist<b.windup.reach+35&&q.stamina>=1){
  const a=defense.a+Math.PI+b.side*(b.windup.arc<.9?1.05:.44)
  if(botDodge(q,b,a,true))return
 }
 if(marksman&&botAvoidWarning(q,b,threat,defense,dt))return
 if(b.flee&&threat&&b.escape){
  if(marksman&&defend&&time>=q.next&&dangerDist<(q.profile.heroClass===windHero?228:167)&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.25;return}
  if(marksman&&defend&&b.margin>.36&&!b.aid&&b.closeFoes.length<=1&&!botBasic(threat).projectileRange&&dangerDist>range*.96&&dangerDist<range+85){
   const a=defense.a+b.side*(dangerDist>range+20?.48:1.36)
   const pos={x:q.x+Math.cos(a)*55,y:q.y+Math.sin(a)*55}
   if(botLane(q,pos,b)&&botWalk(q,b,pos,dt,true))return
  }
  if(marksman&&botShootBack(q,b,threat,defense,move,range,dangerDist))return
  if(time>=b.escapeAt&&dangerDist<165&&botSq(q,b.escape)>65**2&&dist(b.escape,threat)>dangerDist+32&&botDodge(q,b,aim(q,b.escape),true))return
  if(!marksman&&defend&&time>=q.next&&dangerDist<135&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.3;return}
  if(time>=b.escapeAt&&botHuntEscape(q,b,threat))return
  if(botWallPull(q,b,b.escape))return
  botWalk(q,b,b.escape,dt);return
 }
 const chase=b.chase
 if(!marksman&&threat&&(!move.projectileRange||dangerDist>range*.76)&&botAvoidWarning(q,b,threat,defense,dt))return
 if(botFeint(q,b,rival,track,d,move,dt))return
 if(lined&&botEngage(q,b,rival,track,move,range,d))return
 if(marksman&&!b.finish&&!chase&&q.next>time&&dangerDist<range*.93){
  if(!b.rangeExit||time>=b.rangeAt){
   b.rangeExit=botRetreat(q,defense.point,b);b.rangeAt=time+.23
  }
  if(b.rangeExit&&botLane(q,b.rangeExit,b)&&botWalk(q,b,b.rangeExit,dt,true))return
 }
 if(marksman&&!chase&&!b.finish&&!botBasic(threat).projectileRange&&dangerDist<148&&time>=q.next&&defend){
  if(botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.29;return}
 }
 if(!chase&&!b.finish&&move.projectileRange&&threat){
  const enemy=botBasic(threat),enemyReach=botReach(threat,enemy)||110
  const advantage=enemy.projectileRange&&range>enemyReach+10
  if(!advantage&&b.escape&&dangerDist<range*.49){
   if(time>=(b.kiteAt||0)){b.kiteUntil=time+.40;b.kiteAt=time+.95}
   if(time<b.kiteUntil){
    if(defend&&time>=q.next&&dangerDist<155&&botCast(q,b,threat,dangerDist,defense.a,true)){q.next=time+.29;return}
    botWalk(q,b,b.escape,dt);return
   }
  }
  if(advantage&&dangerDist<Math.min(range*.80,enemyReach+18)&&q.next>time+.08&&time>=(b.kiteAt||0)&&defense?.point){
   const goal=botRetreat(q,defense.point,b)
   b.kiteGoal=goal&&botLane(q,goal,b)?goal:null
   b.kiteAt=time+1.10;b.kiteUntil=b.kiteGoal?time+.25:time
  }
  if(advantage&&time<b.kiteUntil&&q.next>time+.03&&b.kiteGoal&&botLane(q,b.kiteGoal,b)&&botWalk(q,b,b.kiteGoal,dt))return
 }
 if(lined&&time>=q.next&&!(marksman&&rival.inv>0)){
  if(botCast(q,b,rival,d,angle)){q.next=time+(q.act===1 ? .20:.29);return}
  if(d<range*(move.projectileRange ? .95 : .97)&&(!botGuarded(q,rival)||botCoreAttack(q,rival)&&has(q,'shield_break'))){
   if(q.shield>time&&botCanFinishFromShield(q,b,rival,track,move))wild.lowerShield(q)
   if(!(q.shield>time)){
    const error=simulationRandom()<(b.rolls ? .08:.14) ? .38:.08
    if(attack(q,angle+(simulationRandom()*2-1)*error)){
     q.next=time+q.dur+.06+(1-b.style.tempo)*.10+simulationRandom()*.13;return
    }
   }
  }
 }
 if(!chase&&move.projectileRange&&threat&&b.escape&&dist(q,threat)<range*.54){botWalk(q,b,b.escape,dt);return}
 if(!botPosition(q,b,rival,track,move,range,dt))q.a=angle
}


const vfxSlashes=[],VFX_LIMITS={slashes:48};const shakeX=0,shakeY=0;
function pushCapped(pool,item,limit){if(item?.style==='spentArrow')emitEvent('spentArrow',item,null,projectFields(item,['angle','color','life']))}
function resetVfx(){for(const q of controllers.keys())eventBook.delete(q)}
function vfxSlash(q,move){emitEvent('slash',q,q,{angle:q.a,move:projectFields(move,moveFields)})}
function vfxSlam(q,move){emitEvent('slam',q,q,{angle:q.a,move:projectFields(move,moveFields)})}
function vfxSpinSpark(q){emitEvent('spinSpark',q,q,{angle:q.a})}
function vfxHeal(q,n,rush){emitEvent('heal',q,q,{amount:n,rush:!!rush})}
function vfxLungeTrail(q,color){emitEvent('lungeTrail',q,q,{color})}
function vfxLifesteal(o,q,healed){emitEvent('lifesteal',q,q,{healed:!!healed})}
function wolfRushStart(q){emitEvent('wolfRush',q,q,{angle:q.a})}
function vfxMorph(q,formId){emitEvent('morph',q,q,{form:formId})}
function venomFx(kind,x,y,r,target=null){emitEvent('venom',{x,y},target?.profile?target:null,{effect:kind,radius:r})}
function vfxPoisonSplash(x,y,radius){emitEvent('poisonSplash',{x,y},null,{radius})}
function vfxThornCast(x,y,angle,kind,sound,local,source){emitEvent('thornCast',{x,y},null,{angle,type:kind},source)}
function vfxPull(src,target){emitEvent('pull',target,target?.profile?target:null,{},src)}
function vfxWindPush(x,y,angle,source){emitEvent('windPush',{x,y},null,{angle},source)}
function vfxArrowImpact(x,y,angle,kind,source){emitEvent('arrowImpact',{x,y},null,{angle,type:kind},source)}
function vfxStatusTick(q,type){emitEvent('statusTick',q,q,{type})}
function vfxBuff(q,color){emitEvent('buff',q,q,{color})}
function vfxDash(q){emitEvent('dash',q,q,{angle:q.a})}
function vfxStepDust(q,boosted){/* derived from motion on client; do not broadcast high-frequency dust */}
function vfxHit(q,o,dealt,opts={}){
 // Only publish victim location to viewers who can see victim at impact. An unseen hit can still confirm damage privately to the attacker without coordinates.
 emitEvent('hit',o,o,{amount:dealt,...projectFields(opts,['angle','launch','ambush','execute','isTrap','isDot','bearAct','wolfAct','bladeAct','bowAct','clubAct','swordBasic','electricArrow','twin','crimson'])},q);
 if(q!==o&&controllers.has(q)&&!visible(o,q))emitPrivate(q,'hitConfirm',{amount:dealt});
}
function vfxKill(o,killer){emitEvent('kill',o,o);if(killer&&controllers.has(killer))emitPrivate(killer,'killConfirm',{banner:projectFields(battleRecord(killer).banner,['title','multi','streak','shutdown','at'])})}
function vfxLevelUp(q){if(q.profile.level===15)q.ascendUntil=time+1.45;emitEvent('levelUp',q,q,{level:q.profile.level})}
function vfxPickup(x,y,color,count=8,label=null,silent=false){emitEvent('pickup',{x,y},null,{color,count,silent:!!silent})}
function vfxExplosion(x,y){emitEvent('explosion',{x,y})}
function vfxMuzzle(x,y,angle,color,tier=0,source){emitEvent('muzzle',{x,y},null,{angle,color,tier},source)}
function vfxArrowWall(x,y,angle,color,height=26,shown=true,source){if(shown)emitEvent('arrowWall',{x,y},null,{angle,color,height},source)}
function vfxRespawn(q){q.arrivedAt=time;q.ascendUntil=0;emitEvent('respawn',q,q)}
function vfxLand(q){emitEvent('land',q,q)}
function coreBurst(kind,q,x=q.x,y=q.y-29,angle=0){emitEvent('core',{x,y},q,{type:kind,angle})}
function bowBurst(x,y,angle,tier,contact,source){emitEvent('bowBurst',{x,y},null,{angle,tier,contact:!!contact},source)}
function electricPulse(x,y,angle,contact,source){emitEvent('electricPulse',{x,y},null,{angle,contact:!!contact},source)}
function twinFlash(x,y,angle,offset,hit,source){emitEvent('twinFlash',{x,y},null,{angle,offset,hit:!!hit},source)}
function spawnFloat(){/* derived from typed hit/heal/etc events; generic text may leak hidden actors */}
function spawnParticle(){/* client derives projectile trails from projectile state */}
function twinColor(offset){return offset<0?'#57ffc2':offset>0?'#ffe766':'#d1ff89'}
const arenaBossSize = Object.freeze({
  'wild-boar': Object.freeze({scale:79*1.5/130,radius:29*1.5,halfSegment:55,detect:240}),
  'mushroom-king': Object.freeze({scale:79*3/196,radius:29*3,halfSegment:0})
})

function arenaBossTouches(id,x,y,angle,targetX,targetY,targetRadius=0,travel=0){
  const {radius,halfSegment}=arenaBossSize[id]
  const dx=targetX-x,dy=targetY-y,ux=Math.cos(angle),uy=Math.sin(angle)
  const projected=Math.max(-halfSegment,Math.min(halfSegment+travel,dx*ux+dy*uy))
  return (dx-projected*ux)**2+(dy-projected*uy)**2<=(radius+targetRadius)**2+1e-8
}

const FruitTree=(()=>{
 const {sin,cos,PI}=Math,spots=[[-55,-98],[54,-106],[2,-145]]
 function create(x,y){return {x,y,hp:3,last:-Infinity,fruit:[]}}
 function hit(o,t,play=()=>{},destinations=[[ -117,24],[117,24],[0,101]]){
  if(!o.hp)return false
  o.last=t
  o.hp--
  if(!o.hp)o.fruit=spots.map(([sx,sy],i)=>({sx:o.x+sx,sy:o.y+sy,x:o.x+destinations[i][0],y:o.y+destinations[i][1],start:t,duration:.62+.07*i,taken:false,landed:false}))
  play(['break','hit-2','hit-1'][o.hp])
  return true
 }
 function update(o,t,play=()=>{}){
  for(const f of o.fruit)if(!f.landed&&t>=f.start+f.duration){f.landed=true;play('land')}
 }
 function collect(f,q,maxHp,t,play=()=>{}){
  if(!f||f.taken||!f.landed||q.hp<=0||q.hp>=maxHp)return 0
  const amount=Math.min(maxHp-q.hp,maxHp*.12)
  q.hp+=amount
  f.taken=true;f.picked=t;f.owner=q;f.amount=amount
  play('heal')
  return amount
 }
 return {create,hit,update,collect}
})()
const wild=(()=>{
 const king='mushroom-king',boar='wild-boar',tree='fruit-tree',giant='giant-mushroom',morph='morph-charm',banana='banana-peel',boarTravel=560
 const names={magnet:'Nam châm',shield:'Khiên',[banana]:'Vỏ chuối',[giant]:'Nấm khổng lồ',sword:'Kiếm',[morph]:'Bùa biến hình'}
 const swordBaseRange=480,swordRange=q=>swordBaseRange*(jackpot.active(q)?1.5:1)
 const bananaRadius=110,itemDetails={[banana]:'Tầm kích hoạt 110 đv × kích thước địch · Hất tung 0,8s · Tồn tại 25s',sword:()=> 'Tầm ném '+swordRange(p)+' đv · '+(jackpot.active(p)?'22,5':'15')+'% máu tối đa · Dừng ở mục tiêu đầu hoặc tường'}
 const itemTitle=id=>(id==='bomb'?'Bom đại bác':names[id]||'Trống')+(itemDetails[id]?' · '+(typeof itemDetails[id]==='function'?itemDetails[id]():itemDetails[id]):'')

 const ids=Object.keys(names);
 let actors=[],drops=[],effects=[],blades=[],traps=[],next=0,owner;
 const itemSound=noop;
 const volume=()=>0;
 function sound(o,id){emitEvent('bossSound',o,null,{type:id})}
 const fruitAudio=o=>id=>emitEvent('fruitSound',o,null,{type:id});
 function effect(o,id,event,angle=0,subject=o.profile?o:null){
  const fx={x:o.x,y:o.y,id,event,angle,t:time};
  if(subject){
   fx.subject=subject;fx.life=wireLife(subject);
   fx.seen=new Set(units.filter(viewer=>ctrl(viewer)&&(subject===viewer||visible(subject,viewer))&&insideAt(fx,cameraFor(viewer),380)));
  }
  effects.push(fx);
 }
 function effectVisible(fx,viewer){
  if(!fx.subject)return true;
  if(wireLife(fx.subject)!==fx.life||fx.subject!==viewer&&!visible(fx.subject,viewer))fx.seen.delete(viewer);
  return fx.seen.has(viewer);
 }
 const offset=(o,a,d)=>({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d})
 const nearby=(o,a,d)=>{
  for(let i=0;i<12;i++){
   const v=offset(o,a+i*2.4,d*(1-i/15))
   if(safe(v)&&clearPath(o,v))return v
  }
  return {x:o.x,y:o.y}
 }
 function bossNearby(v,self){
  return actors.some(o=>o!==self&&o.hp>0&&!o.remove&&(o.id===king||o.id===boar)&&Math.abs(o.x-v.x)<1200&&Math.abs(o.y-v.y)<800)
 }
 function spot(r,id){
  for(let i=0;i<90;i++){
   const x=left+rnd(W-2*left),y=topRow+rnd(H-2*topRow),v=center(y*W+x)
   if(id==="rex"&&(units.some(q=>q.hp&&dist(q,v)<290)||actors.some(o=>o.id==="rex"&&!o.remove&&dist(o,v)<Math.min(1100,(W-2*left)*T*.28))))continue
   if((id===king||id===boar)&&bossNearby(v))continue
   if(id===king&&units.some(u=>u.hp&&dist(u,v)<arenaBossSize[king].radius+29*bodyScale(u)))continue
   if(tiles[cell(v)]>=5||units.some(u=>dist(u,v)<r+60)||actors.some(u=>dist(u,v)<r+u.r+50)||drops.some(u=>dist(u,v)<55)||items.some(u=>cell(u)===cell(v)))continue
   if(r>30&&Array.from({length:8},(_,k)=>offset(v,k*Math.PI/4,r)).some(z=>!safe(z)))continue
   if(crater.on&&id){if(id==="egg"&&!craterEggFits(v,r))continue;const neutral={...v,id,r};if(loot.some(m=>craterCrystalOverlap(neutral,m))||items.some(m=>!m.air&&craterCrystalOverlap(neutral,m)))continue}
   return v
  }
 }
 function spawn(id){
  const r=id===king?87:id===tree?46:44,v=spot(r,id)
  if(!v)return
  actors.push({...FruitTree.create(v.x,v.y),id,r,hp:id===king?12:id===tree?3:Infinity,state:'idle',a:0,t:time,until:time+simulationRandom(),ready:time,seen:new Set(),keys:Array.from({length:6},()=>({}))})
  if(id===king){keepGroundReachable();encounterCue('king',v,.58,600,1350)}
 }
 const lootScales=[1,1/.9,1.6*1.6],buriedPulls=new Map()
 function lootBlocker(m,q){
  if(owner!==units)return null
  const R=arenaBossSize[king].radius
  for(const o of actors){
   if(o.id!==king||!o.hp||o.remove||Math.abs(o.x-m.x)>R+29*lootScales[2]+1||Math.abs(o.y-m.y)>R+29*lootScales[2]+1||!safe(o))continue
   const d=dist(o,m),a=d?aim(o,m):q?aim(o,q):0
   const blocked=s=>{
    const edge=R+29*s+.001
    if(d>=edge)return false
    const base=m.v!==undefined?38*Math.max(1,s*.9):m.duration!==undefined?34:(m.id?32:29)*s
    const extra=q&&supportPickup(m)?q.magnet>time?(jackpot.active(q)?240:160):directPickupBonus(q):0
    if(d+base+extra<edge)return true
    const stand=offset(o,a,edge)
    return !safe(stand)||!clearPath(stand,m)
   }
   if(q?blocked(bodyScale(q)):lootScales.some(blocked))return o
  }
  return null
 }
 function placeGround(m,unique=false){
  const o=lootBlocker(m)
  if(!o)return m
  const fits=v=>safe(v)&&(!unique||tiles[cell(v)]<5&&!items.some(u=>u!==m&&!u.air&&cell(u)===cell(v))&&!loot.some(u=>u!==m&&cell(u)===cell(v))&&!drops.some(u=>u!==m&&cell(u)===cell(v)))&&!lootBlocker({...m,...v})
  const dir=aim(o,m),r=arenaBossSize[king].radius+29*lootScales[2]+1
  for(let i=0;i<32;i++){
   const v=offset(o,dir+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,r)
   if(fits(v)&&clearPath(o,v))return Object.assign(m,v)
  }
  const cx=Math.floor(m.x/T),cy=Math.floor(m.y/T)
  for(let n=0;n<Math.max(W,H);n++)for(let y=Math.max(topRow,cy-n);y<=Math.min(H-topRow-1,cy+n);y++)for(let x=Math.max(left,cx-n);x<=Math.min(W-left-1,cx+n);x++){
   if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==n)continue
   const v=center(y*W+x)
   if(fits(v))return Object.assign(m,v)
  }
  return m
 }
 function keepGroundReachable(zoneChange=false){
  if(owner!==units)return
  const keep=(m,unique)=>{
   if(!safe(m))return
   if(zoneChange){
    if(buriedPulls.has(m))return
    if(m.pulledBy?.hp&&m.pulledBy.magnet>time&&m.pulledAt>=time-.04&&lootBlocker(m)){
     buriedPulls.set(m,{x:m.x,y:m.y});return
    }
   }
   placeGround(m,unique)
  }
  for(const m of loot)keep(m,true)
  for(const m of items)if(!m.air)keep(m,true)
  for(const m of drops)keep(m,true)
  for(const a of actors)if(a.id===tree)for(const f of a.fruit)if(!f.taken)keep(f,false)
 }
 function supply(id){
  const v=spot(18)
  if(v)drops.push(placeGround({...v,id,t:time},true))
 }
 function silence(){
  for(const o of actors)if(o.loop){o.loop.stop();o.loop=null}
 }
 const supplyCounts=[6,5,6,4,5,4],neutralCounts={[king]:3,[boar]:3,[tree]:6}
 function reset(){
  silence()
  buriedPulls.clear();owner=units;actors=[];drops=[];effects=[];traps=[];blades=[];next=0
  if(matchMode!=='ffa')return
  if(crater.on)crater.reset(actors,spot);else for(const [id,n] of Object.entries(neutralCounts))for(let i=0;i<n;i++)spawn(id)
  ids.forEach((id,i)=>{for(let k=0;k<supplyCounts[i];k++)supply(id)})
 }
 function state(o,s,d){
  o.loop?.stop();o.loop=null;o.state=s;o.until=time+d;o.t=time
 }
 function damage(o,q){
  if(o.volcanic)return crater.hit(o,q,nearby)
  if(!o.hp)return
  if(o.id===boar){o.flash=time+.12;encounterCue('boarHit',o,.52);return}
  if(q)q.lastCombat=time
  const before=o.hp
  if(o.id===tree){
   FruitTree.hit(o,time,fruitAudio(o),[0,2.1,4.2].map(a=>{const v=nearby(o,a,104);return [v.x-o.x,v.y-o.y]}))
   if(q&&Number.isFinite(before)&&o.hp<before)wolfDrain(q,before-o.hp)
   if(!o.hp){o.respawn=time+35;for(const f of o.fruit)placeGround(f)}
   return
  }
  o.hp--
  if(q&&Number.isFinite(before)&&o.hp<before)wolfDrain(q,before-o.hp)
  effect(o,king,'mushroom')
  state(o,!o.hp?'death':o.hp%3?'hit':'drop',!o.hp?1:o.hp%3?.32:.72)
  if(!o.hp){o.respawn=time+45;encounterCue('kingDeath',o)}
  if(o.hp%3===0){
   encounterCue('drop',o,.42);
   const n=o.hp?3+rnd(3):12+rnd(7)
   for(let i=0;i<n;i++)loot.push(placeGround({...nearby(o,i*2*Math.PI/n,85+rnd(116)),t:time,v:values[rnd(o.hp?3:4)]}))
  }
 }
 function targets(){return owner===units?actors:[]}
 const capHeight=106
 function hitZones(o){
  return o.id===king?[o,{x:o.x,y:o.y-capHeight,r:o.r}]:o.id===tree?[o,{x:o.x-40,y:o.y-92,r:55},{x:o.x+41,y:o.y-92,r:53},{x:o.x,y:o.y-130,r:56}]:[o]
 }
 function melee(q,range,arc,a,lap=0,path=clearPath){
  for(const o of targets()){
   const key=o.keys[lap]
   if(!o.hp||q.contacts.has(key)||dist(q,o)>range+(o.id===tree?186:o.r+(o.id===king?capHeight:0)))continue
   if(!hitZones(o).some(z=>{
    const d=dist(q,z)
    if(d>range+z.r)return false
    if(o.id!==king&&z===o)return Math.cos(aim(q,o)-a)>=Math.cos(arc)&&path(q,o)
    if(z!==o&&!safe(z))return false
    const delta=Math.max(0,Math.acos(clamp(Math.cos(aim(q,z)-a),-1,1))-arc)
    const projection=clamp(d*Math.cos(delta),0,range)
    return d*d+projection*projection-2*d*projection*Math.cos(delta)<=z.r*z.r+1e-6&&path(q,z)&&path(q,o)
   }))continue
   q.contacts.add(key);damage(o,q)
  }
 }
 function reveal(q){
  if(q.disguise){q.disguise=false;effect(q,morph,'end')}
 }
 function heal(q,ratio){
  if(!q.hp)return
  const amount=Math.min(maxHp(q)-q.hp,Math.round(maxHp(q)*ratio))
  if(amount>0){applyRecovery(q,q.hp+amount);vfxHeal(q,amount,false)}
 }
 function reward(q,gap,top){
  if(!q.hp)return
  heal(q,(gap>3?.18:gap< -3?.10:.12)+(top?.05:0))
  if(top)q.stamina=Math.min(maxStamina(q),q.stamina+1)
 }
 const canStore=q=>!q.held||(has(q,'resupply')&&!q.heldNext)
 function takeHeld(q){
  const id=q.held
  q.held=q.heldNext||null;q.heldNext=null
  return id
 }
 function dropHeld(q){
  if(owner!==units||matchMode!=='ffa'||!q.hp||!['shield',banana,'sword',morph].includes(q.held)||!safe(q))return false
  drops.push(placeGround({x:q.x,y:q.y,id:takeHeld(q),t:time+.4}))
  return true
 }
 function clear(q){
  for(const id of [q.held,q.heldNext])if(id&&id!=='bomb')drops.push(placeGround({x:q.x,y:q.y,id,t:time+.4}))
  Object.assign(q,{held:null,heldNext:null,shield:0,large:0,magnet:0,disguise:false,lastCombat:time,landSound:0})
 }
 function block(q,angle,src,ward=q,quiet=false,attacker=src){
  if(crater.held(q)||!(ward.shield>time)||Math.cos(angle-ward.guardAngle)<.5)return false
  if(quiet)return true
  if(attacker?.profile&&attacker!==q)q.duelAt=time
  q.blockedAt=time;effect(offset(q,ward.guardAngle,50),'shield','hit',ward.guardAngle,q)
  if(src?.hp&&!controlImmuneAt(src))shift(src,aim(q,src),65)
  return true
 }
 function launch(q,a,push,d){
  if(!q.hp||crater.held(q)||q.inv>0||controlImmuneAt(q))return false
  reveal(q);action(q,7,d,a+Math.PI);q.v=push;q.dir=a;q.pendingSkill=null;q.inv=Math.max(q.inv,.3)
  if(controlled(q))clearQueue(q)
  return true
 }
 function lowerShield(q){
  if(!(q.shield>time))return
  q.shield=0
  effect(q,'shield','end')
 }
 function itemCue(q,id){emitEvent('itemCue',q,q,{type:id})}
 function use(q,a,reward=null){
  if(crater.held(q))return false
  if(controlled(q)&&q.shield>time){lowerShield(q);return}
  if(!q.hp||(!q.held&&!reward)||q.act!==1||q.shield>time||time<q.stunUntil)return
  if(!reward&&q.held==='bomb')return
  const id=reward||takeHeld(q);reveal(q);jackpot.buff(q,id)
  itemCue(q,id)
  if(id==='shield'){q.shield=time+5;q.guardAngle=a;q.pendingSkill=null;if(controlled(q))clearQueue(q)}
  if(id===morph){q.disguise=true;q.changed=time}
  if(id===giant){q.largeFromE=!!reward;q.large=time+(jackpot.active(q)?4:3);q.launched=new Set()}
  if(id===banana)traps.push({x:q.x,y:q.y,t:time,owner:q,fromSkill:!!reward})
  if(id==='sword')blades.push({x:q.x,y:q.y,owner:q,a,dx:Math.cos(a),dy:Math.sin(a),travel:0,t:time})
 }
 const directPickupBonus=q=>q.magnet>time?0:(has(q,'small_magnet')?20:0)
 const supportPickup=m=>m.kind===undefined||m.kind<2
 function reach(q,m,r){
  const dx=q.x-m.x,dy=q.y-m.y,d2=dx*dx+dy*dy
  const extra=q.magnet>time?(jackpot.active(q)?240:160):(supportPickup(m)?directPickupBonus(q):0)
  return d2<=(r+extra)**2&&clearPath(q,m)
 }
 const accepts=(q,m)=>canStore(q)||m.id==='magnet'
 function collectable(q,m,r,dt){
  if(m.id&&ids.includes(m.id)&&!accepts(q,m))return false
  if(!reach(q,m,r))return false
  const distance=dist(q,m)
  if(distance<=r+(supportPickup(m)?directPickupBonus(q):0))return true
  if(q.magnet<=time)return false
  if(m.pulledAt===time)return false
  const step=Math.min(distance,(420+260*(1-distance/(r+(jackpot.active(q)?240:160))))*dt)
  if(distance){
   const next={x:m.x+(q.x-m.x)*step/distance,y:m.y+(q.y-m.y)*step/distance}
   if(!safe(next))return false
   if(lootBlocker({...m,...next})){
    if(!buriedPulls.has(m))buriedPulls.set(m,{x:m.x,y:m.y})
   }else buriedPulls.delete(m)
   m.x=next.x;m.y=next.y
  }
  m.pulledAt=time;m.pulledBy=q
  return distance-step<=Math.min(12,r)
 }
 function collector(m,radius,dt,eligible,mask=(2**units.length-1)>>>0,attract=true){
  const pocketItem=m.id&&ids.includes(m.id)
  let nearest=null,nearestDist=Infinity,nearestR=0
  for(;mask;mask&=mask-1){
   const i=31-Math.clz32(mask&-mask),q=units[i]
   if(!q?.hp||crater.held(q)||(pocketItem&&!accepts(q,m)))continue
   const r=radius(q,i),dx=q.x-m.x,dy=q.y-m.y,d2=dx*dx+dy*dy
   const direct=r+(attract&&supportPickup(m)?directPickupBonus(q):0)
   if(d2<=direct*direct){if(eligible(q)&&clearPath(q,m))return q;continue}
   if(attract&&q.magnet>time&&d2<nearestDist&&d2<=(r+(jackpot.active(q)?240:160))**2&&eligible(q)&&clearPath(q,m)){
    nearest=q;nearestR=r;nearestDist=d2
   }
  }
  return nearest&&collectable(nearest,m,nearestR,dt)?nearest:null
 }
 function collected(q,m){
  buriedPulls.delete(m)
  if(supportPickup(m)&&directPickupBonus(q))coreBurst('magnet',q,m.x,m.y-8)
  if(q===p&&m.pulledBy===q&&q.magnet>time&&m.pulledAt>=time-.1)itemSound?.('magnet','pull',.65)
 }
 function pickup(q,m){
  if(m.id==='magnet'){q.magnet=time+10;jackpot.buff(q,m.id)}
  else if(!canStore(q))return false
  else if(!q.held)q.held=m.id
  else {q.heldNext=m.id;if(q===p)coreBurst('stock',q)}
  collected(q,m)
  effect(q,m.id,'pickup')
  if(m.id==='magnet')itemCue(q,m.id)
  if(q===p)notify(names[m.id]+(m.id==='magnet'?'':q.heldNext?' · Ô kế tiếp':touchActive?' · Đồ':' · Chuột phải'))
  return true
 }
 function fighter(q,dt){
  if(!q.hp)return
  if(time-(q.lastCombat??0)>=5&&q.hp<maxHp(q)*7/10){
   q.recovery=(q.recovery||0)+maxHp(q)*(has(q,'quick_recovery')?.045:.03)*dt
   const points=Math.floor(q.recovery+1e-9)
   if(points){applyRecovery(q,Math.min(maxHp(q)*7/10,q.hp+points));q.recovery-=points}
  }else q.recovery=0
  if(q.landSound&&time>=q.landSound){itemSound?.(banana,'land',volume(q));q.landSound=0}
  if(q.shield>time)q.guardAngle=isServerHuman(q)?(ctrl(q).rawAim??serverAim(q)):q===p?aim(q,touchActive?{x:mouse.x+camX,y:mouse.y+camY}:pointerWorldPoint()):q.guardAngle
  if(q.shield&&time>=q.shield){
   if(q.shieldEndedAt!==q.shield){q.shieldEndedAt=q.shield;effect(q,'shield','end')}
   if(time-dt>=q.shield)q.shield=0
  }
  if(q.large&&time>=q.large){q.large=0;effect(q,giant,'end')}
  if(q.large>time)for(const u of units)if(u!==q&&u.hp&&!q.launched.has(u)&&dist(u,q)<=110&&clearPath(q,u)&&launch(u,aim(q,u),145,q.largeFromE?.76:jackpot.resist(u,.76,'item'))){
   markDuel(q,u);reveal(q);q.launched.add(u)
  }
 }
 function blade(s,dt){
  const step=Math.min(swordRange(s.owner)-s.travel,680*dt),wall=arrowWallDistance(s,step)
  let d=Math.min(wall,step),victim
  for(const u of [...units,...actors]){
   if(u===s.owner||!u.hp||u.inv)continue
   const dx=u.x-s.x,dy=u.y-s.y,r=(u.r||29*bodyScale(u))+(jackpot.active(s.owner)?12:0),along=dx*s.dx+dy*s.dy,side=dx*s.dy-dy*s.dx
   if(Math.abs(side)>r)continue
   const chord=Math.sqrt(Math.max(0,r*r-side*side))
   if(along+chord<0)continue
   const entry=Math.max(0,along-chord)
   if(entry<=d){d=entry;victim=u}
  }
  Object.assign(s,offset(s,s.a,d));s.travel+=d
  if(victim?.r)damage(victim,s.owner)
  else if(victim)hit(s.owner,victim,{isItem:true,exact:true,damage:maxHp(victim)*(jackpot.active(s.owner)?.225:.15),kick:0},false,true,null,1,s.a)
  if(victim||wall<=step||s.travel>=swordRange(s.owner)){effect(s,'sword',victim?'hit':'end',s.a);return false}
  return true
 }
 function boarWall(o,limit){
  const dx=Math.cos(o.a),dy=Math.sin(o.a),nose=offset(o,o.a,55)
  let edge=Infinity
  for(const x of [o.x-18,o.x+18])for(const y of [o.y-18,o.y+18]){
   edge=Math.min(edge,arrowWallDistance({x,y,dx,dy},Math.min(limit,edge),true))
   if(!edge)return 0
  }
  for(const side of [0,1,-1]){
   const tip=offset(nose,o.a+side*1.15,side?26:40)
   for(const x of [tip.x-18,tip.x+18])for(const y of [tip.y-18,tip.y+18]){
    edge=Math.min(edge,arrowWallDistance({x,y,dx,dy},Math.min(limit,edge),true))
    if(!edge)return 0
   }
  }
  return edge
 }
 function charge(o,dt){
  if(o.state==='windup'){
   if(time<o.until)return
   state(o,'charge',.8);o.seen.clear();o.travel=0;sound(o,'charge');o.loop=sound(o,'gallop')
  }
  if(o.state==='charge'){
   const step=Math.min(boarTravel-o.travel,700*dt)
   const wall=boarWall(o,step),d=Math.min(step,Number.isFinite(wall)?Math.max(0,wall-1e-5):wall)
   if(wall!==0)for(const u of [...units,...actors,...traps]){
    if(u===o||o.seen.has(u)||u.id===boar||u.hp===0||u.inv||!arenaBossTouches(boar,o.x,o.y,o.a,u.x,u.y,u.r||(u.profile?29*bodyScale(u):15),d)||!splashPath(o,u))continue
    o.seen.add(u)
    if(!u.profile&&!u.r){u.gone=true;state(o,'stun',2);o.ready=time+5;effect(u,banana,'hit');return}
    if(u.r)damage(u)
    else if(!block(u,o.a+Math.PI)){
     itemDamage(u,Math.round(maxHp(u)*.15),null,"Lợn rừng");launch(u,o.a,310,.7)
    }
    effect(u,boar,'ram',o.a)
   }
   Object.assign(o,offset(o,o.a,d));o.travel+=d
   if(wall<=step){state(o,'stun',2);o.ready=time+5;effect(offset(o,o.a,55),boar,'wall',o.a);return}
   if(o.travel>=boarTravel||time>=o.until){state(o,'idle',.4);o.ready=time+5}
   return
  }
  if(o.state==='stun'&&time<o.until)return
  if(time>=o.ready){
   let best=241,v
   for(const u of units)if(u.hp&&!u.disguise&&tiles[cell(u)]!==5&&dist(o,u)<best&&dist(o,u)<=240&&clearPath(o,u)){v=u;best=dist(o,u)}
   if(v){o.a=aim(o,v);state(o,'windup',.8);sound(o,'snort');return}
  }
  if(time>=o.until){state(o,'walk',1+simulationRandom()*2);o.a=simulationRandom()*6.283}
  if(o.state==='walk'){
   const v=offset(o,o.a,65*dt)
   if(!bossNearby(v,o)&&safe(v)&&safe(offset(v,o.a,85)))Object.assign(o,v)
   else o.until=0
  }
 }
 function tick(dt){
  if(owner!==units)return
  for(const [m,last] of buriedPulls)if(!m.pulledBy?.hp||!(m.pulledBy.magnet>time)||m.pulledAt<time-dt-1e-7){
   if(safe(m)&&lootBlocker(m)){if(safe(last)&&!lootBlocker({...m,...last}))Object.assign(m,last);else placeGround(m)}
   buriedPulls.delete(m)
  }
  for(const q of units)fighter(q,dt)
  effects=effects.filter(e=>time-e.t<.5)
  blades=blades.filter(s=>blade(s,dt))
  traps=traps.filter(m=>{
   if(m.gone||time-m.t>25||!safe(m))return false
   const u=units.find(q=>q!==m.owner&&q.hp&&!q.inv&&dist(q,m)<bananaRadius*bodyScale(q)&&clearPath(q,m))
   if(!u)return true
   const base=jackpot.active(m.owner)?1.2:.8,d=m.fromSkill?base:jackpot.resist(u,base,'item');effect(m,banana,'hit');if(launch(u,u.a,0,d)){markDuel(m.owner,u);u.landSound=time+d};return false
  })
  if(matchMode!=='ffa')return
  if(crater.on)crater.tick(dt,actors,spot,launch,true)
  for(const o of actors){
   if(o.volcanic)continue
   if(o.id===boar&&time>=240){o.loop?.stop();o.remove=true;continue}
   if(!safe(o)){o.loop?.stop();o.remove=true;continue}
   if(o.id===boar)charge(o,dt)
   else if(o.id===tree){
    FruitTree.update(o,time,fruitAudio(o))
    for(const f of o.fruit)if(f.landed&&!f.taken&&time-f.start<15){
     const q=collector(f,()=>34,dt,q=>q.hp<maxHp(q))
     if(q){const before=q.hp;if(FruitTree.collect(f,q,maxHp(q),time,fruitAudio(o))){battleRecord(q).healing+=q.hp-before;collected(q,f)}}
    }
    o.fruit=o.fruit.filter(f=>time-f.start<15)
   }else if(o.hp&&o.state!=='idle'&&time>=o.until)state(o,'idle',Infinity)
   if(!o.hp&&time>=o.respawn)o.remove=true
  }
  actors=actors.filter(o=>!o.remove)
  if(time>=next){
   next=time+1
   for(const [id,n] of [[king,Math.ceil(neutralCounts[king]*area()/(W*H))],[tree,Math.max(1,Math.ceil(neutralCounts[tree]*area()/(W*H)))],[boar,time<240?neutralCounts[boar]:0]]){
    const list=actors.filter(o=>o.id===id)
    if(!crater.on&&list.length<n)spawn(id)
   }
   const missing=ids.filter((id,i)=>drops.filter(m=>m.id===id).length<Math.ceil(supplyCounts[i]*area()/(W*H)))
   if(missing.length)supply(missing[rnd(missing.length)])
  }
  drops=drops.filter(m=>{
   if(!safe(m))return false
   if(time<m.t)return true
   const q=collector(m,q=>32*bodyScale(q),dt,()=>true)
   return !q||!pickup(q,m)
  })
 }
 function spawnHazard(point,radius=29,q=null){
  if(owner!==units)return 0
  let danger=0
  for(const t of traps)if(t.owner!==q&&!t.gone&&time-t.t<25&&dist(t,point)<bananaRadius*Math.max(1,radius/29)+18&&clearPath(t,point))danger++
  for(const o of actors){
   if(!o.hp||o.remove||!safe(o))continue
   if(o.id===king&&dist(o,point)<arenaBossSize[king].radius+radius+42)danger++
   if(o.id!==boar)continue
   const travel=o.state==='windup'?boarTravel:o.state==='charge'?Math.max(0,boarTravel-o.travel):0
   if(dist(o,point)<arenaBossSize[boar].detect+radius||arenaBossTouches(boar,o.x,o.y,o.a,point.x,point.y,radius,travel)&&clearPath(o,point))danger++
  }
  for(const s of blades)if(s.owner!==q&&spawnRayNear(s,point,radius,Math.min(swordRange(s.owner)-s.travel,340)))danger++
  return danger
 }
 function activeKing(o){return o.id===king&&o.hp>0&&!o.remove&&safe(o)}
 function kingFits(q,point=q){
  if(owner!==units||!q.profile)return true
  const r=arenaBossSize[king].radius+29*bodyScale(q)
  return !actors.some(o=>activeKing(o)&&Math.hypot(point.x-o.x,point.y-o.y)<r-1e-7)
 }
 function kingContact(q,from,to){
  if(owner!==units||!q.profile)return null
  const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)
  if(d<=1e-9)return null
  const ux=dx/d,uy=dy/d,r=arenaBossSize[king].radius+29*bodyScale(q)
  let nearest=null,limit=d
  for(const o of actors){
   if(o.id!==king||!o.hp||o.remove||Math.abs(o.x-from.x)>r+d||Math.abs(o.y-from.y)>r+d||!safe(o))continue
   const x=o.x-from.x,y=o.y-from.y,along=x*ux+y*uy,cross=x*uy-y*ux
   if(along<=1e-9)continue
   const disc=r*r-cross*cross
   if(disc<=1e-8)continue
   const entry=Math.max(0,along-Math.sqrt(disc))
   if(entry<limit-1e-9){nearest=o;limit=entry}
  }
  return nearest?{o:nearest,distance:limit}:null
 }
 function stopAtKing(q,x,y,slide,walking){
  if(owner!==units||!q.profile||!q.hp||!units.includes(q))return
  const from={x,y},dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy)
  const hit=kingContact(q,from,q)
  if(!hit)return
  const t=Math.max(0,hit.distance-1e-4)/d
  q.x=x+dx*t;q.y=y+dy*t
  if(!safe(q)){q.x=x;q.y=y;return}
  if(!slide)return
  const sx=q.x,sy=q.y,nx=sx-hit.o.x,ny=sy-hit.o.y,r=Math.hypot(nx,ny)
  if(r<=1e-8)return
  const ux=nx/r,uy=ny/r,vx=dx*(1-t),vy=dy*(1-t),inward=Math.min(0,vx*ux+vy*uy)
  const tx=vx-inward*ux,ty=vy-inward*uy,length=Math.hypot(tx,ty)
  if(length<=1e-8)return
  const candidate={x:sx+tx,y:sy+ty},next=kingContact(q,{x:sx,y:sy},candidate),u=next?Math.max(0,next.distance-1e-4)/length:1
  q.x=sx+tx*u;q.y=sy+ty*u
  if(!safe(q)||!safe({x:(q.x+sx)/2,y:(q.y+sy)/2})){q.x=sx;q.y=sy;return}
  if(walking){
   slidePastBoar(q,sx,sy)
   if(!safe(q)||kingContact(q,{x:sx,y:sy},q)){q.x=sx;q.y=sy}
  }
 }
 function kingWaypoint(q,goal,b){
  if(owner!==units||!q.profile||!q.hp||!goal)return null
  const hit=kingContact(q,q,goal)
  if(!hit){b.kingBypass=null;return null}
  const o=hit.o,r=arenaBossSize[king].radius+29*bodyScale(q)
  if(dist(o,goal)<=r+1)return null
  const a=aim(o,q),target=aim(o,goal),between=Math.atan2(Math.sin(target-a),Math.cos(target-a))
  const preferred=b.kingBypass?.o===o?b.kingBypass.side:(Math.abs(Math.sin(target-a))<1e-7?(b.side||1):Math.sign(between)||1)
  for(const side of [preferred,-preferred])for(const turn of [.40,.25,.65,.90]){
   const angle=a+side*turn,point={x:o.x+Math.cos(angle)*(r+28),y:o.y+Math.sin(angle)*(r+28)}
   if(!safe(point)||!clearPath(q,point)||kingContact(q,q,point))continue
   b.kingBypass={o,side}
   return point
  }
  return null
 }
 function slidePastBoar(q,x,y){
  if(owner!==units||matchMode!=='ffa'||!q.hp||q.act!==1||q.shield>time)return
  const {halfSegment,radius}=arenaBossSize[boar]
  for(const o of actors){
   if(o.id!==boar||o.state==='charge'||Math.abs(q.x-o.x)>200||Math.abs(q.y-o.y)>200)continue
   const limit=radius+29*bodyScale(q)
   const ux=Math.cos(o.a),uy=Math.sin(o.a)
   const along=clamp((x-o.x)*ux+(y-o.y)*uy,-halfSegment,halfSegment)
   const dx=x-o.x-along*ux,dy=y-o.y-along*uy,d=Math.hypot(dx,dy)
   if(d<1e-6||d>=limit+Math.hypot(q.x-x,q.y-y))continue
   const inward=((x-q.x)*dx+(y-q.y)*dy)/d-Math.max(0,d-limit)
   if(inward<=0)continue
   q.x+=dx*inward/d;q.y+=dy*inward/d
   if(!safe(q)){q.x=x;q.y=y}
  }
 }
 function botGoal(q,consider){
  if(owner!==units)return
  for(const m of drops)if(accepts(q,m))consider(m,1.8)
  for(const o of actors){
   if(o.id===king&&o.hp&&(q.profile.level<15||q.profile.reserveXp<150))consider(o,2.5,true)
   if(o.id===tree&&q.hp<maxHp(q)*.8){
    if(o.hp)consider(o,2,true)
    for(const f of o.fruit)if(f.landed&&!f.taken)consider(f,4)
   }
  }
 }
 function ai(q,b,rival,dt){
  if(owner!==units)return false
  const risk=actors.find(o=>o.id===boar&&['windup','charge'].includes(o.state)&&arenaBossTouches(boar,o.x,o.y,o.a,q.x,q.y,32,340)&&clearPath(o,q))
  if(risk&&botSidestep(q,b,risk,dt))return true
  if(!risk){
   b.boar=null
   if(time<b.boarExitUntil&&b.boarExit&&botLane(q,b.boarExit,b)){botWalk(q,b,b.boarExit,dt);return true}
  }
  if(botMorph(q,b,rival,dt))return true
  if(botItem(q,b,rival))return true
  if(!risk&&botLure(q,b,rival,actors,dt))return true
  if(!rival&&(b.cover||b.brush))return false
  const o=b.goal
  if(o?.id===king&&(!o.hp||o.hp!==b.kingHp&&b.king===o&&o.hp%3===0)){
   b.gatherUntil=time+1.4;b.goal=null;b.surveyAt=0;b.king=null
   return false
  }
  if(!rival&&o?.r&&o.hp&&clearPath(q,o)){
   if(o.id===king){b.king=o;b.kingHp=o.hp}
   const move=basicKit(q)[time>q.until?0:q.combo]
   const reach=move.projectileRange ? .9*move.projectileRange : move.range*1.78*bodyScale(q)*.9
   const point=hitZones(o).find(z=>dist(q,z)<=z.r+reach&&safe(z)&&clearPath(q,z))
   if(!point)return false
   if(time>=q.next){attack(q,aim(q,point));q.next=time+q.dur+.06}
   return true
  }
  return false
 }
 return {netObjects:(within,viewer)=>({drops:drops.filter(v=>within(v,235)).map(v=>({id:entityId(v),key:v.id,...projectFields(v,['x','y','t'])})),traps:traps.filter(v=>within(v,235)).map(v=>({id:entityId(v),...projectFields(v,['x','y','t'])})),blades:blades.filter(v=>within(v,220)).map(v=>({id:entityId(v),...projectFields(v,['x','y','a','t','travel']),boost:jackpot.active(v.owner)})),effects:effects.filter(v=>effectVisible(v,viewer)&&within(v,380)&&time-v.t<.48).map(v=>({id:entityId(v),key:v.id,...projectFields(v,['x','y','event','angle','t'])}))}),takeHeld,itemCue,reset,silence,pickup,tick,melee,targets,hitZones,damage,heal,reward,clear,dropHeld,block,lowerShield,reveal,reach,directPickupBonus,collectable,collector,collected,slidePastBoar,stopAtKing,kingFits,kingWaypoint,spawnHazard,placeGround,lootBlocker,keepGroundReachable,use,botGoal,ai,swordRange}
})()

function dealBotHeroes(count){
 if(matchMode!=='ffa')return Array(count).fill(heroClasses.frontliner)
 const roster=[]
 while(roster.length<count){
  const bag=HERO_LIST.slice()
  for(let i=bag.length-1;i>0;i--){
   const j=rnd(i+1);[bag[i],bag[j]]=[bag[j],bag[i]]
  }
  roster.push(...bag.slice(0,count-roster.length))
 }
 return roster
}
function stepCombatFrame(dt){
 let rest=dt,count=0
 const end=time
 try{
  while(rest>0){
   time=end-rest
   let maxSlice=returnWaveSlice(rest);
   for(const q of units){const wait=(q.basicDashPending?.releaseAt??Infinity)-time;if(wait>CONTACT_EPS)maxSlice=Math.min(maxSlice,wait)}
   for(const q of serverMode?controllers.keys():[p])if(q?.hp&&(isServerHuman(q)?ctrl(q).held||ctrl(q).tap||ctrl(q).queue>0:mouseAttackHeld||basicTapPending||queue>0)){
    const wait=q.act===1?q.basicWalkReadyAt-time:q.act>=2&&q.act<=4&&!q.activeMove?q.dur-q.t:q.act===5&&!q.activeMove?.dashRange?Math.max(q.basicWalkReadyAt-time,q.dur*.55-q.t):Infinity;
    if(wait>CONTACT_EPS)maxSlice=Math.min(maxSlice,wait)
   }
   const start=time,fighters=fighterEventTimes(maxSlice),projectiles=arrowEventTimes(maxSlice),times=[...fighters,...projectiles]
   const slice=count++<48?contactSlice(maxSlice,times):maxSlice
   const first=Math.min(...times),atFirst=at=>Math.abs(at-first)<=CONTACT_EPS
   const shared=first<=slice+CONTACT_EPS&&projectiles.some(atFirst)&&times.filter(atFirst).length>1
   const batch=shared?contactBatch(first,start):null
   time=end-rest+slice
   beginPoisonSeedMotion(start,time);
   if(batch){
    clashRedirectedLaps=null
    const prepared=prepareMeleeBatch(dueMelee(slice),slice,batch),remainder=new Map()
    advanceArrows(slice,batch);applyMeleeBatch(prepared);completeContactBatch(batch,slice,remainder);stepUnitsSlice(slice,remainder)
   }else{
    advanceArrows(slice);stepUnitsSlice(slice)
   }
   finishPoisonSeedMotion();
   for(const q of serverMode?controllers.keys():[p])if(q?.hp&&q.activeMove?.lance==='e'&&!q.activeMove.rideStopped&&q.t<lancerRideEnd){
    const [x,y]=moveInput(q)
    if(x||y){const desired=Math.atan2(y,x),diff=Math.atan2(Math.sin(desired-q.a),Math.cos(desired-q.a));q.a=q.lastMoveHeading=q.a+clamp(diff,-Math.PI*4/3*slice,Math.PI*4/3*slice)}
   }
   if(bot)for(const q of units)if(!controlled(q)&&q.hp&&q.activeMove?.lance==='e'&&!q.activeMove.rideStopped&&q.t<lancerRideEnd)botSteerLancer(q,Math.min(slice,q.t))
   for(const q of serverMode?controllers.keys():[p])if(controlled(q)){const bufferedDash=releasedBasicDash(q);if(bufferedDash!==null)remoteDash(q,bufferedDash);}
   if(serverMode)for(const q of controllers.keys())if(controlled(q))serviceRemoteHeld(q);else serviceHeldAttack();
   rest-=slice
  }
 }finally{time=end}
}
function stepMatch(dt){
 if(touchActive&&(!p.hp||pause||matchMode==='ffa'&&time>=360))clearTouch();
 if((mouseAttackHeld||basicTapPending)&&!canAutoAttack())clearMouseAttack();
 if(matchMode==='practice'||time<360){
  time=matchMode==='ffa'?Math.min(360,time+dt):time+dt;
  if(matchMode==='ffa'&&matchWall===360&&360-time<WALL_EPS)time=360;
  if(matchMode==='ffa')shrink();
  for(const q of units)if(time>=q.dead)revive(q);
  wild.tick(dt);forage(dt);updateItems(dt);
  stepCombatFrame(dt);
  pirateArt.tick();jackpot.tick()
  beginPoisonSeedMotion(time,time);
  for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){
   const a=units[i],b=units[j]
   if(!a.hp||!b.hp||crater.held(a)||crater.held(b))continue
   const sep=29*(bodyScale(a)+bodyScale(b))
   if(Math.abs(a.x-b.x)>=sep||Math.abs(a.y-b.y)>=sep)continue
   const d=dist(a,b)
   if(d<sep&&!swordPassing(a)&&!swordPassing(b)){
    const angle=aim(a,b)
    shift(a,angle,(d-sep)/2);shift(b,angle,(sep-d)/2);bound(a);bound(b)
   }
  }
  finishPoisonSeedMotion();pruneQuakeZones();
  for(const q of controllers.keys())if(controlled(q))getOffer(q);
  camera()
 }
}


const windGameplay=(()=>{const paths=[]; function path(a){
  const q=a.owner
  if(!q.hp||q.profile.deaths!==a.windLife)return
  if(!a.refund&&(q.act===5||q.stompDashDur>0)&&dist(q,a)<46&&has(q,'wind_ngu')){
   q.stamina=Math.min(maxStamina(q),q.stamina+1);a.refund=true
  }
  if(has(q,'wind_du')&&(!a.lastWind||dist(a,a.lastWind)>=18)){
   a.lastWind={x:a.x,y:a.y,until:time+1.5,owner:q,angle:a.angle,phase:a.windStart}
   paths.push(a.lastWind)
   if(paths.length>320)paths.shift()
  }
 }
 function tick(){
  while(paths.length&&paths[0].until<=time)paths.shift()
  for(const v of paths)for(const q of units)if(q!==v.owner&&q.hp&&dist(q,v)<35&&!controlImmuneAt(q,time))q.windSlowUntil=Math.min(v.until,time+.05)
 }
return {path,tick,netPaths:within=>paths.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','phase','until'])})),reset:()=>{paths.length=0},impact:(a,q)=>emitEvent("windImpact",q,q,{angle:a.angle,type:a.move.wind},a.owner),sound:(q,key)=>emitEvent("heroSound",q,q,{key})}})();windArt=windGameplay;
simulationRandom=randomStream(seed);
const cancelAnimationFrame=()=>{};
function resetGame(){arrows.length=poisonSeeds.length=0;newWorld();const chosen=serverMode?options.humans.map(h=>{const hero=HERO_LIST.find(v=>v.id===h.hero);if(!hero)throw Error("unknown hero");return hero;}):[heroClasses.frontliner];if(chosen.length>10||serverMode&&(chosen.length<2||options.humans.some(h=>typeof h.id!=="string"||!h.id||h.id.length>64)||new Set(options.humans.map(h=>h.id)).size!==chosen.length))throw Error("invalid real-player count");profiles=[...chosen,...dealBotHeroes(10-chosen.length)].map(makeProfile);units=profiles.map((pf,i)=>Object.assign(unit(0,pf),{a:i?Math.PI:0,dead:Infinity,inv:1.2}));p=units[0];b=units[1];if(serverMode)for(let i=0;i<chosen.length;i++)controllers.set(units[i],{id:options.humans[i].id,seq:0,x:0,y:0,aim:units[i].a,aimRevision:0,pointerRev:-1,connected:true,held:false,tap:false,queue:0,lastClick:-1});placeEntrants();wild.reset();jackpot.reset();windArt.reset();}
function createCraterCaptureInput({active,clock,isHuman,randomInt,setState,onPress,onCapture}){
 const held=q=>!!(active()&&q?.rexHold)
 function pressEscape(q){
  const o=q?.rexHold
  if(!active()||!o||o.state!=='chew'||!q.hp)return false
  o.pulse=clock()
  onPress(q)
  if(++o.clicks===18)setState(o,'release')
  return true
 }
 function autoStruggle(o,q){
  if(!isHuman(q)&&clock()>=o.botClick){
   o.botClick=clock()+.16+randomInt(11)*.01
   pressEscape(q)
  }
 }
 return {held,pressEscape,autoStruggle,captured:onCapture}
}
function createCraterRuntime({headless=false,isHuman,onCapture,onSound,onPrivateSound}={}){
let D=['S','SE','E','NE','N','NW','W','SW'],{sin,cos,PI}=Math,sm=x=>x<0?0:x>1?1:x*x*(3-2*x)
const half=PI/3,R=340,aspect=.74,windup=1.5,active=2.7,spread=.6
const reach=t=>R*sm(t/spread)
function sector(c,r,h,progress){
 c.save()
 c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-h,h);c.closePath()
 c.fillStyle='rgba(255,70,12,'+(.25+.22*progress)+')';c.fill()
 c.strokeStyle='#551423';c.lineWidth=8;c.stroke()
 c.strokeStyle='#ffe679';c.lineWidth=4;c.stroke()
 c.beginPath();c.arc(0,0,r*progress,-h,h);c.strokeStyle='#fff5cf';c.stroke()
 c.restore()
}
const edge='#38132b',fire='#ed3431',sun='#ffae22',white='#fffee4'
const layers=headless?[]:[
 ['M39 0L-3 -12L2 -7Q-37 -11 -66 -26L-47 -10L-96 -14L-66 -5L-118 0L-62 6L-88 13L-42 10L-55 20Q-21 10 1 8L-3 13Z',edge],
 ['M36 0L-1 -9L5 -4Q-24 -6 -55 -19L-39 -7L-77 -10L-53 -4L-104 0L-49 4L-71 10L-36 7L-48 15L6 4L1 9Z',fire],
 ['M33 0L-17 -6L-5 -2L-54 -6L-37 -2L-92 0L-42 3L-53 6L-3 2L-12 6Z',sun],
 ['M38 0L-10 -2L-1 -1L-84 0L-25 1L-4 3Z',white]
].map(([s,c])=>[new Path2D(s),c])
const glint=headless?null:new Path2D('M-1 -21L2 -3L16 0L2 2L0 21L-2 3L-15 0L-2 -2Z')
const tongues=headless?[]:[
 new Path2D('M-62 0 Q-22 -3 -12 -17 Q-13 -11 -17 -8 C7 -13 7 -35 48 -29 Q27 -23 30 -12 Q36 -1 51 -7 Q41 9 20 4 Q25 11 34 10 C14 30 0 6 -19 10 Z'),
 new Path2D('M-68 0 C-32 -5 -18 -21 0 -15 Q17 -12 24 -24 Q23 -17 17 -11 Q36 -16 53 0 Q29 -6 22 9 Q7 27 -13 9 Q-8 15 -9 19 Q-27 4 -68 0Z'),
 new Path2D('M-55 0 Q-37 -4 -21 -12 C8 -32 19 1 49 -21 Q44 -4 21 2 Q29 3 35 1 C12 29 -3 8 -26 7 Z')]
const flameLayers=[edge,'#e52b30','#ff6717','#ffbc24','#fff4bb']
const flameScale=[1.10,1,.84,.64,.34],flameFade=[0,0,.12,.36,1.04]
const flameParts=[]
if(!headless)for(let j=0;j<10;j++)for(let k=-5;k<=18;k++){
 const id=k*37+j*13,start=k*3.1+j*1.52%3.1
 if(start<=50)flameParts.push({id,start,life:14+2*sin(id*3.3),angle:(j-4.5)*.209,width:.17*cos(id),shape:tongues[Math.abs(id)%3]})
}
const flameDust=Array.from({length:28},(_,j)=>({start:j*13.61,a:sin(j*7.13)*1.04}))
function breath(c,t,n,r){
 c.save()
 c.scale(r/R,r/R*aspect)
 const m=c.getTransform(),sx=Math.hypot(m.a,m.c),sy=Math.hypot(m.b,m.d)
 const visible=(x,y,radius)=>{
  const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f,dx=sx*radius+2,dy=sy*radius+2
  return px+dx>=0&&px-dx<=c.canvas.width&&py+dy>=0&&py-dy<=c.canvas.height
 }
 const coreVisible=visible(0,0,180)
 const alpha=sm((54-t)/4)
 c.globalAlpha=alpha;let parts=[]
 for(const part of flameParts){
   const u=(t-part.start)/part.life
   if(u<0||u>=1)continue
   const a=part.angle+.058*sin(part.id*77+u*4)
   const d=342*(1-(1-u)**1.24),w=(.64+.41*sin(PI*u)+part.width)*sm((1-u)/.34)
   const maxScale=1.10*w,rad=Math.hypot(68*Math.min(d/70,maxScale),35*maxScale*(1.27+u*.49))
   if(!visible(d*cos(a),d*sin(a),rad))continue
   parts.push({u,d,a,w,turn:.18*sin(part.id+u*5),stretch:(part.id%2?-1:1),shape:part.shape})
 }
 for(let [i,col] of flameLayers.entries()){
   c.fillStyle=col
   if(t<=51&&coreVisible){c.save();c.scale(1-i*.118,1-i*.15);c.beginPath();c.moveTo(-3,-8);c.quadraticCurveTo(40,-27,82,-98);c.lineTo(63,-36);c.lineTo(152,-53);c.lineTo(89,-13);c.lineTo(171,0);c.lineTo(83,16);c.lineTo(123,69);c.lineTo(57,39);c.lineTo(80,92);c.lineTo(-3,9);c.fill();c.restore()}
   for(let {d,a,w,u,turn,stretch,shape} of parts){
    let s=w*flameScale[i]*sm((1-u*(1+flameFade[i]))*4)
    if(s<.01)continue
    c.save();c.rotate(a);c.translate(d,0)
    c.rotate(turn);c.scale(Math.min(d/70,s),s*stretch*(1.27+u*.49))
    c.fill(shape);c.restore()
   }
 }
 c.globalAlpha=alpha
 for(const particle of flameDust){
 let u=(t+particle.start)%17/17,a=particle.a,d=145+212*u,y=-17*u*u
 if(!visible(d*cos(a)-y*sin(a),d*sin(a)+y*cos(a),28))continue
 c.save();c.rotate(a);c.translate(d,y);let s=sin(u*PI)
 c.scale(s*.18,s*.24);for(let [p,col] of layers){c.fillStyle=col;c.fill(p)}c.restore()}
 c.restore()
}
const rexShapes=new Map()
function rexFX(c,type,x,y,t,angle=0,press=false){
const pi=Math.PI,tau=2*pi,{cos,sin}=Math
c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'
function shape(d,color,stroke,w=2){let path=rexShapes.get(d);if(!path){path=new Path2D(d);rexShapes.set(d,path)}if(color){c.fillStyle=color;c.fill(path)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function line(r,a,b,col,w){c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
if(type==='anger'){
let scale=Math.min(1,t*7,(1-t)*5)*(1+.13*sin(t*5*pi));c.scale(scale,scale);c.rotate(-.17+.08*sin(25*t))
for(let i=0;i<4;i++){c.rotate(pi/2);shape('M4 -22 Q4 -4 22 -5 L22 -12 Q12 -10 12 -22Z','#ff3926','#461020',5);shape('M4 -22 Q4 -4 22 -5 L22 -12 Q12 -10 12 -22Z','#ff3926','#ffe18e',1.6)}
}
if(type==='dust'){
c.rotate(angle)
for(let n=0;n<9;n++){let u=(t+n*5/9)%1,X=-12-85*u,Y=(n%2?1:-1)*(8+12*u)-11*u
c.globalAlpha=.78*sin(u*pi);circle(X,Y,4+10*u,'#8b695a');circle(X-3,Y-4,3+9*u,'#c8a489');circle(X-5,Y-7,2+5*u,'#ead2ab');circle(X-11,Y-21*sin(u*pi),2.5,'#e1b68a')}
}
if(type==='escape'){
circle(0,0,34,'#180f22ed');line(29,0,tau,'#544954',5)
if(t>0)line(29,-pi/2,-pi/2+tau*t,t>=1?'#84ffca':'#ffbe42',5)
if(t>=1)shape('M-13 0L-4 9L14 -10',null,'#84ffca',5)
else{shape('M-11 -6 A11 11 0 0 1 11 -6 L11 6 A11 11 0 0 1 -11 6Z','#302639','#fff9dc',2.5);shape('M-10 -6 Q-9 -15 -1 -16 V-1 H-10Z',press?'#fffbd5':'#ff7721');shape('M0 -16 V0 H-11 M0 0H11',null,'#fff9dc',1.7)
if(press)shape('M-17 -9L-21 -10M-14 -15L-18 -19M-8 -20V-23',null,'#ffcb5a',2)}
}
c.restore()}
const tracks={"S":[null,null,null,null,null,null,{"x":0,"y":-141,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":0,"y":-141,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":0,"y":-131.04142011834318,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":0,"y":-118.85798816568047,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":0,"y":-104.44970414201185,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":0,"y":-87.81656804733728,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":0,"y":-68.95857988165682,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":0,"y":-47.875739644970395,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":0,"y":-24.56804733727813,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":0,"y":0.9644970414200884,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":0,"y":28.721893491124263,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":0,"y":58.704142011834335,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":0,"y":90.91124260355025,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":0,"y":125.34319526627223,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":154.92893218813458,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":152,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":154.92893218813447,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"SE":[null,null,null,null,null,null,{"x":96,"y":-103,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":96,"y":-103,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":107.85681844353707,"y":-112.53472213007353,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":119.40133357765149,"y":-117.85642650866777,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":130.61446770096416,"y":-118.96511313578264,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":141.47397372192665,"y":-115.86078201141834,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":151.95350086160795,"y":-108.54343313557473,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":162.02123417189887,"y":-97.01306650825177,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":171.63782456225238,"y":-81.26968212944962,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":180.75305821468964,"y":-61.31327999916806,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":189.30008655562858,"y":-37.14386011740726,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":197.18434594428345,"y":-8.761422484167156,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":204.25869897077825,"y":23.834032900552245,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":210.25014587893565,"y":60.64250603675089,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":214.25335469952392,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":215.35820904512786,"y":94.59292911256335,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":217.7888886054567,"y":91.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":220.2195681657854,"y":94.59292911256335,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"E":[null,null,null,null,null,null,{"x":135,"y":-87,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":135,"y":-87,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":151.84472718406732,"y":-108.97041420118342,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":168.24577176719424,"y":-126.72781065088753,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":184.17603046897227,"y":-140.2721893491124,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":199.60389732448266,"y":-149.60355029585799,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":214.49193634832227,"y":-154.72189349112426,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":228.79494872735017,"y":-155.6272189349112,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":242.45703205415748,"y":-152.31952662721892,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":255.40684863653337,"y":-144.79881656804736,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":267.54942814242804,"y":-133.06508875739644,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":278.7504260393557,"y":-117.11834319526622,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":288.8008073707864,"y":-96.95857988165682,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":297.31272724932217,"y":-72.58579881656806,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":303,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":304.5625,"y":-51.071067811865476,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":308,"y":-54,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":311.4375,"y":-51.071067811865476,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"NE":[null,null,null,null,null,null,{"x":90,"y":-127,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":90,"y":-127,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":102.45841584296807,"y":-157.09841396460104,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":114.58868256933692,"y":-182.98381017772277,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":126.3707545034274,"y":-204.65618863936524,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":137.78125576922957,"y":-222.11554934952835,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":148.79249858833373,"y":-235.36189230821225,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":159.37105376930424,"y":-244.39521751541682,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":169.47557570704362,"y":-249.21552497114212,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":179.05330280885153,"y":-249.82281467538814,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":188.03399470357238,"y":-246.21708662815485,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":196.3182897314033,"y":-238.39834082944225,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":203.75158494830634,"y":-226.36657727925035,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":210.04702899498284,"y":-210.1217959775792,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":214.25335469952392,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":215.35820904512786,"y":-196.73506473629425,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":217.7888886054567,"y":-199.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":220.2195681657854,"y":-196.73506473629425,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"N":[null,null,null,null,null,null,{"x":0,"y":-211,"scale":0.45,"rot":0.55,"behind":true,"front":false},{"x":0,"y":-211,"scale":0.5925925925925926,"rot":0.55,"behind":true,"front":false},{"x":0,"y":-229.94082840236686,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":true,"front":false},{"x":0,"y":-247.22485207100593,"scale":1,"rot":1.0462885804393263,"behind":true,"front":false},{"x":0,"y":-262.8520710059172,"scale":1,"rot":1.2519802458779172,"behind":true,"front":false},{"x":0,"y":-276.8224852071006,"scale":1,"rot":1.4094990631363014,"behind":true,"front":false},{"x":0,"y":-289.1360946745562,"scale":1,"rot":1.507231841818307,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-299.79289940828403,"scale":1,"rot":1.5370399387764138,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-308.79289940828403,"scale":1,"rot":1.4947322464687214,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-316.1360946745562,"scale":1,"rot":1.3803087648952301,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-321.8224852071006,"scale":1,"rot":1.19796060159784,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-325.85207100591714,"scale":1,"rot":0.955826399724071,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328.2248520710059,"scale":1,"rot":0.6655193496700954,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328.94082840236683,"scale":1,"rot":0.3414522726671394,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-335.0710678118655,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-338,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-335.0710678118655,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false}],"NW":[null,null,null,null,null,null,{"x":-90,"y":-127,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-90,"y":-127,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-102.45841584296807,"y":-157.09841396460104,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-114.58868256933692,"y":-182.98381017772277,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-126.3707545034274,"y":-204.65618863936524,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-137.78125576922957,"y":-222.1155493495284,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-148.7924985883337,"y":-235.3618923082123,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-159.37105376930418,"y":-244.39521751541685,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-169.47557570704362,"y":-249.21552497114214,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-179.05330280885153,"y":-249.82281467538814,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-188.03399470357238,"y":-246.21708662815485,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-196.31828973140324,"y":-238.39834082944228,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-203.75158494830634,"y":-226.3665772792504,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-210.04702899498275,"y":-210.12179597757927,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-214.25335469952387,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-215.35820904512784,"y":-196.7350647362943,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-217.7888886054566,"y":-199.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-220.21956816578538,"y":-196.7350647362943,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}],"W":[null,null,null,null,null,null,{"x":-135,"y":-87,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-135,"y":-87,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-151.84472718406732,"y":-108.97041420118342,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-168.24577176719424,"y":-126.72781065088759,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-184.17603046897224,"y":-140.2721893491124,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-199.60389732448266,"y":-149.60355029585799,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-214.49193634832227,"y":-154.72189349112426,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-228.79494872735023,"y":-155.62721893491127,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-242.45703205415742,"y":-152.31952662721892,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-255.4068486365333,"y":-144.79881656804736,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-267.54942814242804,"y":-133.0650887573965,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-278.7504260393558,"y":-117.11834319526633,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-288.8008073707864,"y":-96.95857988165682,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-297.31272724932217,"y":-72.58579881656811,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-303,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-304.5625,"y":-51.07106781186553,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-308,"y":-54.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-311.4375,"y":-51.07106781186553,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}],"SW":[null,null,null,null,null,null,{"x":-96,"y":-103,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-96,"y":-103,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-107.85681844353707,"y":-112.53472213007353,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-119.40133357765143,"y":-117.85642650866777,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-130.6144677009641,"y":-118.96511313578276,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-141.47397372192665,"y":-115.8607820114184,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-151.95350086160795,"y":-108.54343313557473,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-162.02123417189887,"y":-97.01306650825188,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-171.63782456225235,"y":-81.26968212944962,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-180.75305821468967,"y":-61.31327999916812,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-189.30008655562858,"y":-37.143860117407314,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-197.18434594428345,"y":-8.76142248416727,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-204.2586989707783,"y":23.83403290055213,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-210.25014587893563,"y":60.642506036750774,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-214.25335469952395,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-215.35820904512792,"y":94.59292911256324,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-217.7888886054567,"y":91.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-220.21956816578546,"y":94.59292911256324,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}]}
const sizes={idle:16,walk:16,rage:29,run:16,bite:20,chew:24,release:30,snap:2,jaw:4,fire:40,tail:26,hit:14,cool:15}
let images={}
const selector=headless?null:document.querySelector('input[value=crater]')
let on=false,list=[],next=0,storms=[],check=0
let wireIds=new WeakMap(),wireSeq=0
const silent=()=>{},play=headless?(...args)=>onSound?.(...args):(...args)=>encounterSfx.play(...args)
const captureInput=createCraterCaptureInput({
 active:()=>on,clock:()=>time,isHuman:headless?(isHuman??(()=>false)):q=>q===p,randomInt:n=>rnd(n),setState:(o,state)=>set(o,state),
 onPress:q=>{if(headless)onPrivateSound?.(q,'struggle',.28,75);else if(q===p)play('struggle',q,.28,75)},
 onCapture:q=>{if(headless)onCapture?.(q);else if(q===p){clearMouseAttack();clearTouch();queue=0}}
})
const held=captureInput.held
function select(mode){
 on=prepared&&(mode==='ffa'&&!practicePrepared||mode==='practice'&&practicePrepared)
 }
const artKeys=[...Object.keys(sizes),'tWalk','tIdle','Yawn-1','Yawn-2','Yawn-3','Soft19','List16','List17','Volcano-Grid','Meat','List11A','List11B','List11C','List12',...Array.from({length:9},(_,i)=>'List'+String(i+2).padStart(2,'0')).filter(key=>key!=='List08')]
let artJob
async function loadArt(target){
 let cursor=0
 async function worker(){
  while(target===images&&cursor<artKeys.length){
   const key=artKeys[cursor++]
   if(target[key])continue
   const file=key+(/^(List0|List1[012]|Volcano|Meat)/.test(key)?'.png':'.webp')
   for(let attempt=0;attempt<3;attempt++){
    if(target!==images)return
    const im=new Image()
    im.src='assets/crater/'+file+(attempt?'?retry='+Date.now():'')
    try{
     await im.decode()
     if(target!==images)return
     target[key]=im
     break
    }catch{
     if(target!==images)return
     if(attempt===2)return file
     await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)))
    }
   }
  }
 }
 const failed=(await Promise.all([worker(),worker()])).find(Boolean)
 if(target===images&&failed)throw Error('Không tải được ảnh Miệng Núi Lửa ('+failed+').')
}
if(!headless&&location.search.includes('crater'))selector.checked=true
const meteorPeriod=30,releaseProtection=2
const types={rex:[6,12,66],turtle:[5,15,100],egg:[18,3,38],rock:[10,2,36],pool:[16,0,42],vent:[10,0,44]}
function add(id,spot){
 let [,hp,r]=types[id],v=spot(r,id)
 if(!v)return false
 list.push({...v,id,hp,r,volcanic:true,keys:Array.from({length:8},()=>({})),a:0,state:'idle',t:time,ready:time+2,tail:-10,turn:time+1+rnd(3),phase:rnd(80)/10,until:0})
 return true
}
function reset(actors,spot,populate=true){
 terrain=null;list=actors;storms=[];next=meteorPeriod;check=1
 wireIds=new WeakMap();wireSeq=0
 if(!populate)return
 for(let id in types)for(let i=0;i<types[id][0];i++)add(id,spot)
 const eggs=list.filter(o=>o.id==='egg')
 for(const boss of list){
  if(boss.id!=='rex')continue
  for(let i=0;i<3&&eggs.length;i++){
   const a=i*2*PI/3,point={x:boss.x+cos(a)*245,y:boss.y+sin(a)*245}
   const r=types.egg[2],candidate={...point,id:'egg',r}
   if(!craterEggFits(point,r)||loot.some(m=>craterCrystalOverlap(candidate,m))||items.some(m=>!m.air&&craterCrystalOverlap(candidate,m))||list.some(o=>dist(o,point)<o.r+88)||units.some(q=>dist(q,point)<120))continue
   Object.assign(eggs.pop(),point)
  }
 }
}
function set(o,state){o.t=time;o.state=state;o.beat=-1
 if(state==='bite')o.biteResolved=false
 if(o.id==='rex'){
  if(state==='rage')play('rage',o,.72,850,1200)
  if(state==='fire')play('inhale',o,.48,500)
  if(state==='release')play('release',o)
 }else if(o.id==='turtle'&&state==='spin')play('shell',o)
}
function free(o){
 o.land=null
 const q=o.victim
 if(!q)return
 q.rexHold=null
 o.victim=null
 if(q.hp){
  bound(q)
  q.inv=Math.max(q.inv,releaseProtection)
  q.volleyInv=0
 }
}
function hit(o,q,nearby){
 if(!o.hp)return
 o.hp--;o.flash=time+.14
 if(q){q.lastCombat=time;wolfDrain(q,1)}
 if(o.id==='rex')play(o.hp?'rexHit':'rexDeath',o)
 if(o.id==='egg')play(o.hp?'eggHit':'egg',o)
 if(o.id==='rock')play(o.hp?'rockHit':'rock',o)
 if(o.id==='turtle'&&!o.hp)play('turtleDeath',o)
 if(o.id==='rex'&&q&&o.hp&&time-o.tail>1.1&&dist(o,q)<180&&cos(aim(o,q)-o.a)<-.44){
 o.tail=time;o.swung=false;o.rear=o.a}
 if(o.id==='turtle'&&o.hp&&o.state!=='spin'){set(o,'spin');o.seen=new Set();o.a=q?aim(q,o):o.a}
 if(o.hp)return
 free(o);set(o,'dead')
 if(o.id==='egg'){
 o.food=true
 for(let r of list)if(r.id==='rex'&&r.hp&&dist(r,o)<650&&!r.victim){
 if(r.angry>time&&['rage','run','bite'].includes(r.state))continue
 r.target=q?.hp?q:null;r.angry=time+12;r.bitesLeft=3;set(r,'rage')}
 }else if(o.id==='turtle'){
  for(let i=0;i<26;i++){
   const point=nearby(o,i*2.4,46+26*Math.sqrt(i))
   const tier=i%7===0?3:i%2===0?2:1
   placeCraterDrop({...point,t:time,v:values[tier]})
  }
 }else if(o.id==='rock'){explode(o,136,32)}
 else{
 for(let i=0;i<(o.id==='rex'?20:6);i++){
 let z={x:o.x+cos(i*2.4)*(42+i*3),y:o.y+sin(i*2.4)*(42+i*3)}
 placeCraterDrop({...z,v:values[1+rnd(3)],t:time})}}
}
function hurt(q,n,label){if(q.hp&&!held(q))itemDamage(q,n,null,label)}
function explode(o,r,n,hitTargets=null){
 if(!headless)vfxExplosion(o.x,o.y)
 for(let q of units)if(dist(q,o)<r){
  if(hitTargets){
   if(hitTargets.has(q)||!q.hp||q.inv||held(q))continue
   hitTargets.add(q)
  }
  hurt(q,n,'Nổ núi lửa')
 }
}
function move(o,a,s,dt){
 for(let da of [0,.9,-.9,1.65,-1.65]){
 let x=o.x+cos(a+da)*s*dt,y=o.y+sin(a+da)*s*dt
 if(safeXY(x,y)&&safeXY(x+cos(a+da)*o.r*.72,y+sin(a+da)*o.r*.72)){o.x=x;o.y=y;o.a=a+da
 if(o.id==='rex'&&time>=(o.sfxStep||0)){
  const fast=o.state==='run'
  play(fast?'run':'step',o,.38,225,610)
  o.sfxStep=time+(fast?.42:.78)
 }
 return}}
}
if(!headless)window.addEventListener('pointerdown',e=>{
 if(ready&&!pause&&!choosing&&(matchMode==='practice'||time<360)&&held(p)&&e.button===0&&e.target===c){e.preventDefault();e.stopImmediatePropagation();captureInput.pressEscape(p)}
},true)
const dir=o=>(Math.round(2-o.a*4/PI)+80)%8
const mouths=[[0,-92],[79,-77],[98,-62],[72,-86],[0,-120],[-72,-86],[-98,-62],[-79,-77]]
function cone(o){
 let d=dir(o),[x,y]=mouths[d]
 return {x:o.x+x,y:o.y+y,a:PI/2-d*PI/4}
}
function rex(o,dt,launch){
 const t=time-o.t,heldFor=time-o.tail
 if(!o.swung&&heldFor>=.28&&heldFor<.9){
 o.swung=true;play('tail',o)
 for(let q of units)if(q.hp&&!held(q)&&dist(o,q)<166&&cos(aim(o,q)-o.rear)<-.44&&clearPath(o,q)){
 hurt(q,maxHp(q)*.15,'Quẫy đuôi');launch(q,aim(o,q),480,.63)}}
 let q=o.victim
 if(q){
 if(!q.hp){free(o);set(o,'cool');return}
 const a=dir(o)
 q.x=o.x;q.y=o.y;q.stunUntil=time+.15;q.inv=0
 if(o.state==='release'){
 let pos=tracks[D[a]][Math.min(29,Math.floor(t*20))]
 if(pos){let x=o.x+pos.x*.64,y=o.y+pos.y*.64+28;if(safeXY(x,y)&&clearPath(o,{x,y})){o.land={x,y}}}
 if(t>=1.45){if(o.land&&safe(o.land))Object.assign(q,o.land);free(o);set(o,'cool')}
 return}
 captureInput.autoStruggle(o,q)
 if(o.state!=='chew')return
 while(time+1e-8>=o.damageAt&&q.hp){
 o.damageAt+=.25;play('chew',o,.36,190);q.inv=0;itemDamage(q,.035*maxHp(q),null,'T-Rex ngoạm')
 if(!q.hp){free(o);set(o,'cool');return}}
 return}
 if(o.state==='bite'){
 if(o.biteResolved){
  if(t>=1){
   if(o.angry>time&&o.bitesLeft>0)set(o,'run')
   else{set(o,'cool');o.angry=0;o.bitesLeft=0}
  }
  return
 }
 if(o.angry>time&&t<.25&&o.target&&exposed(o.target)&&clearPath(o,o.target))o.a=aim(o,o.target)
 if(t>=.5){
 play('bite',o)
 q=o.target
 if(q?.hp&&!held(q)&&dist(q,o)<170&&cos(aim(o,q)-o.a)>.38&&!q.inv&&!controlImmuneAt(q)&&clearPath(o,q)){
 o.angry=0;o.bitesLeft=0
 o.victim=q;q.rexHold=o;o.clicks=0;o.botClick=time+.25;o.damageAt=time+.25
 action(q,7,.1,q.a);q.v=0;q.pendingSkill=null;q.pokerLeap=q.pokerHeartVolley=null;q.inv=0
 captureInput.captured(q);set(o,'chew')
 }else if(Number.isFinite(o.bitesLeft)&&o.angry>0)o.biteResolved=true
 else set(o,'cool')}
 return}
 if(o.state==='rage'){if(t>=1.45)set(o,'run');return}
 if(o.state==='cool'){if(t>1.5){set(o,'idle');o.angry=0;o.bitesLeft=0;o.ready=time+2}return}
 if(o.state==='fire'){
 let f=t-windup,m=cone(o)
 if(f>=0&&f<active&&Math.floor(f*5)>o.beat){
 if(o.beat<0)play('flame',o,.54,650)
 o.beat=Math.floor(f*5)
 for(let u of units){
 let x=u.x-m.x,y=(u.y-m.y)/aspect
 if(u.hp&&!held(u)&&!u.inv&&dist(o,u)>75&&Math.hypot(x,y)<=reach(f)&&x*cos(m.a)+y*sin(m.a)>=Math.hypot(x,y)*.5&&clearPath(o,u)){
 if(!wild.block(u,aim(u,m)))hurt(u,5,'Khạc lửa')
 }}}
 if(t>windup+active+.5){o.ready=time+5;set(o,'idle')}return}
 if(heldFor<.78)return
 let best=o.angry>time?Infinity:415**2
 for(const u of units){
  const d=(u.x-o.x)**2+(u.y-o.y)**2
  if(d>=best||u.inv||!exposed(u))continue
  best=d;q=u
 }
 if(o.angry>time&&o.bitesLeft>0){
 if(o.target&&exposed(o.target))q=o.target
 if(q){
 o.target=q
 if(!q.inv&&dist(o,q)<96&&clearPath(o,q)){o.a=aim(o,q);o.bitesLeft--;set(o,'bite');return}
 move(o,aim(o,q),260,dt)
 return}}
 if(o.state==='run'){set(o,'cool');return}
 if(q&&dist(o,q)<415&&clearPath(o,q)&&time>o.ready){
 o.a=aim(o,q);set(o,'fire');return}
 roam(o,dt,64)
}
function roam(o,dt,s){
 if(time>o.turn){o.turn=time+2+rnd(3);o.a=rnd(8)*PI/4;set(o,o.state==='walk'?'idle':'walk')}
 if(o.state==='walk')move(o,o.a,s,dt)
}
const meteorRadius=160,tracking=.65,locked=1,impactAt=tracking+locked
function exposed(q){
 return q.hp&&!held(q)&&!q.disguise&&!(time<q.pokerStealthUntil)&&tiles[cell(q)]!==5
}
function practiceAdd(id,actors,spot){
 if(!on||matchMode!=='practice'||!Object.hasOwn(types,id))return false
 list=actors;return add(id,spot)
}
function meteorWave(){
 const hitTargets=new Set()
 for(const q of units)if(exposed(q))storms.push({x:q.x,y:q.y,target:q,t:time+rnd(5)*.18,hitTargets})
}
function practiceMeteor(){
 if(!on||matchMode!=='practice'||storms.length)return false
 meteorWave();return storms.length>0
}
function tick(dt,actors,spot,launch,ambient=true){
 list=actors
 if(Math.floor(time/14)!==Math.floor((time-dt)/14)){if(headless){for(const q of units)if(isHuman?.(q))onPrivateSound?.(q,'rumble',.21,3000)}else play('rumble',p,.21,3000)}
 for(const o of actors){
 if(!safe(o)){free(o);o.remove=true;continue}
 let age=time-o.t
 if(o.id==='pool'||o.id==='vent'){
 let f=(time+o.phase)%8
 if(o.id==='vent'&&f>=6&&f-dt<6)play('vent',o,.44,500,620)
 if(o.id==='pool'&&f<dt)play('pool',o,.32,1300,480)
 if((o.id==='pool'||f>6)&&time>=o.ready){
 o.ready=time+.35
 for(let q of units)if(dist(q,o)<53){
  const hp=q.hp
  hurt(q,o.id==='pool'?4:12,'Dung nham')
  if(q.hp<hp)play('burn',q,.36,480)
 }}
 continue}
 if(!o.hp){
 if(age>=18)o.food=false
 if(o.food)for(let q of units)if(q.hp&&!held(q)&&q.hp<maxHp(q)&&dist(q,o)<53&&clearPath(q,o)){
 let n=Math.min(maxHp(q)-q.hp,maxHp(q)*.22);q.hp+=n;battleRecord(q).healing+=n;play('eat',q);o.food=false;break}
 if(age>(o.id==='rex'?45:32))o.remove=true
 continue}
 if(o.id==='rex')rex(o,dt,launch)
 if(o.id==='turtle'){
 if(o.state==='spin'){
 const travel=Math.min(age,2.25)-Math.max(age-dt,.55)
 if(travel>0){
  if(age-dt<=.55)play('spin',o,.42,420)
  move(o,o.a,60/1.7,travel)
  for(const q of units)if(q.hp&&!held(q)&&!o.seen.has(q)&&dist(o,q)<96&&clearPath(o,q)){
   o.seen.add(q);play('bash',q);launch(q,aim(o,q),275,.34)
  }
 }
 if(age>=2.25){set(o,'idle');o.turn=time+1.5}
 }else roam(o,dt,32)}
 }
 if(ambient&&time>=check&&time<325){
  check=time+1
  const counts=Object.create(null),fraction=area()/(W*H)
  for(const o of actors)if(!o.remove)counts[o.id]=(counts[o.id]||0)+1
  for(const id in types)if((counts[id]||0)<Math.ceil(types[id][0]*fraction))add(id,spot)
 }
 if(ambient&&time+1e-8>=next&&time<360){
 next+=meteorPeriod
 meteorWave()
 }
 if(!storms.length)return
 storms=storms.filter(o=>{
 const age=time-o.t,q=o.target
 if(age>=0&&!o.warned){o.warned=true;if(headless&&q)onPrivateSound?.(q,'warn',.54,800,550);else if(!headless)play('warn',q===p?p:o,.54,800,550)}
 if(age>=tracking&&!o.falling){o.falling=true;play('fall',o,.46,580,720)}
 if(q){
  if(!exposed(q)||age>=tracking)o.target=null
  else{o.x=q.x;o.y=q.y}
 }
 if(age>=impactAt&&!o.hit){o.hit=true;play('meteor',o,.52,270);explode(o,meteorRadius,26,o.hitTargets)}
 return age<impactAt+.5})
}
function img(key,...args){if(images[key]?.naturalWidth)g.drawImage(images[key],...args)}
function sheet(key,i,x,y,s,cols=1,w=128){
 img(key,(i%cols)*w,Math.floor(i/cols)*w,w,w,x-s/2,y-s/2,s,s)}
let terrain=null
function screenBounds(o,l,t,r,b){
 const v=worldScreenOffset(),x=o.x+v.x,y=o.y+v.y
 return x+r>=0&&x-l<=1200&&y+b>=0&&y-t<=800
}
function floor(){
 if(!terrain||terrain.left!==left||terrain.top!==topRow||camX<terrain.x+T||camY<terrain.y+T||camX+1200>terrain.x+21*T||camY+800>terrain.y+16*T){
  const i0=Math.floor(camX/T)-3,j0=Math.floor(camY/T)-3
  const layer=terrain?.layer||document.createElement('canvas')
  if(!terrain){layer.width=22*T;layer.height=17*T}
  const ctx=layer.getContext('2d')
  ctx.imageSmoothingEnabled=false
  ctx.fillStyle='#392f40';ctx.fillRect(0,0,layer.width,layer.height)
  for(let j=j0;j<j0+17;j++)for(let i=i0;i<i0+22;i++){
   const x=(i-i0)*T,y=(j-j0)*T,k=i+j*W
   if(i<left||j<topRow||i>=W-left||j>=H-topRow){
    ctx.drawImage(images.List12,0,0,128,128,x-1,y-1,82,82);continue
   }
   const f=k*9311%47<2?5:k*9173%5
   ctx.drawImage(images['Volcano-Grid'],f%3*128,Math.floor(f/3)*128,128,128,x,y,T,T)
   if(tiles[k]>0&&tiles[k]<5)ctx.drawImage(images.List04,k%3*128,Math.floor(k%9/3)*128,128,128,x+16,y+16,49,49)
  }
  terrain={layer,x:i0*T,y:j0*T,left,top:topRow}
 }
 g.drawImage(terrain.layer,terrain.x,terrain.y)
 for(const o of list)if((o.id==='pool'||o.id==='vent')&&screenBounds(o,68,96,68,68))drawMagma(o)
 for(const o of storms)if(time>=o.t&&screenBounds(o,meteorRadius*1.1+4,impactAt-(time-o.t)<.65&&impactAt>time-o.t?410:meteorRadius*1.1+4,meteorRadius*1.1+4,meteorRadius*1.1+4))drawStorm(o,time-o.t)
}
const calm=!headless&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function ring(r,color,width){
 g.beginPath();g.arc(0,0,r,0,PI*2);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function drawStorm(o,age){
 const remain=impactAt-age
 g.save();g.translate(o.x,o.y)
 if(remain>0){
  const fixed=age>=tracking
  g.fillStyle=fixed?'#ff381332':'#ffb42221'
  ring(meteorRadius,'#41152e',8);g.fill()
  if(!fixed)g.setLineDash([14,9])
  ring(meteorRadius,fixed?'#ff623a':'#ffcf60',4)
  g.setLineDash([])
  if(fixed)ring(meteorRadius*remain/locked,'#fff49b',3)
  sheet('List11A',Math.floor(age*8/impactAt),0,0,135,1,192)
  g.textAlign='center';g.font='bold 16px system-ui';g.lineWidth=5
  const label=fixed?'LƯỚT!':'THIÊN THẠCH'
  g.strokeStyle='#431528';g.strokeText(label,0,-101)
  g.fillStyle='#fff6bf';g.fillText(label,0,-101)
  if(remain<.65){
   const t=1-remain/.65
   sheet('List11B',Math.min(7,Math.floor(t*8)),0,-320*(1-t*t),165,1,192)
  }
 }else{
  const t=-remain*2
  g.globalAlpha=1-t
  ring(meteorRadius*(.62+.38*sm(t*3)),'#ffb338',8*(1-t)+1)
  g.globalAlpha=1
  sheet('List11C',Math.min(7,Math.floor(t*8)),0,0,meteorRadius*2.2,1,192)
 }
 g.restore()
}
function drawMagma(o){
 const vent=o.id==='vent',t=time+o.phase,f=t%8
 g.save();g.translate(o.x,o.y)
 const frame=vent?(f<5?0:f<6?(f-5)*2:f<7?2+(f-6)*4:6+(f-7)*2):t*8%8
 const base=Math.floor(frame),mix=sm(frame-base),key=vent?'List10':'List06'
 const size=calm?125:125+sin(t*5)*2
 sheet(key,base,0,-26,size)
 g.globalAlpha=mix
 sheet(key,(base+1)%8,0,-26,size)
 g.globalAlpha=1
 if(!calm&&!vent){
  for(let i=0;i<6;i++){
   const u=(t*.9+i*.37)%1
   const x=sin(i*13+o.phase)*31,h=19
   circle(x+u*7,-6-4*h*u*(1-u),3*sin(PI*u),'#ffe479')
  }
 }
 g.restore()
}
function drawEgg(o,age){
 const hit=Math.max(0,(o.flash||0)-time)
 const cycle=(time+o.phase)%3.2
 const tilt=calm?0:sin(cycle*16)*sm(1-cycle/.85)*.09+sin(hit*55)*hit
 g.save();g.translate(o.x,o.y+3)
 if(o.hp){
  g.save();g.rotate(tilt);g.scale(1+hit*.5,1-hit*.6)
  sheet('List07',3-o.hp,0,-22,88,4)
  g.restore()
  wild.healthSegments(0,-78,o.hp,types.egg[1])
 }else if(age<2){
  g.globalAlpha=sm((2-age)*3)
  sheet('List07',3,0,-22,88,4)
 }
 if(!calm&&(hit>0||(!o.hp&&age<.48))){
  const t=o.hp?1-hit/.14:age/.48
  g.fillStyle='#ffebbc';g.globalAlpha=1-t
  for(let i=0;i<(o.hp?4:10);i++){
   g.save();g.translate(cos(i*2.4)*t*44,-23-(60+i*6)*t+117*t*t)
   g.rotate(i+t*7);g.fillRect(-2,-3,4,6);g.restore()
  }
 }
 g.restore()
}
function gem(m,tier,bob){
 sheet('List05',tier,m.x,m.y-6-bob,54+tier*5,2)
}
function tile(id,k,x,y){
 if(id<5)return
 g.save();if(id===5&&cell(p)===k)g.globalAlpha=.52
 sheet(id===5?'List03':'List02',k%6,x+40,y+33,102,3);g.restore()
}
function circle(x,y,r,col){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,r*.74,0,0,7);g.fill()}
function sprite(o,key,i){
 let slot=dir(o)*sizes[key]+Math.min(sizes[key]-1,Math.max(0,Math.floor(i)))
 img(key,slot%10*224,Math.floor(slot/10)*196,224,196,-143,-182,287,251)
}
let bend=t=>-1.04*sm(t/7)+2.26*sm((t-7)/5)-1.4*sm((t-12)/6)+.18*sm((t-18)/5)
let masks=headless?[]:['','M0 0H138L146 141Q122 169 125 192H0Z','M0 0H163V173Q153 196 166 233H0Z','M0 0H95L99 163L131 162L163 166L183 222L146 251L107 264L69 290H0Z','M166 198L236 199L229 242L225 300L170 300L170 240Z'].map(path=>new Path2D(path))
function drawTail(c,k,i){
let [x,y]=[[200,188],[166,173],[186,203],[164,193],[201,198]][k],pts=[]
for(let n=0;n<=40;n++){
let u=n/40,a=k*PI/4+bend(i-u*2)*(.47+1.02*u),r=31*(1-u**1.36)+1
pts.push({x,y,r})
x-=4.12*sin(a);y-=2.14*cos(a)+.27*sin(PI*u)
}
const poly=(p,col,w=0)=>{c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(w){c.lineWidth=w;c.strokeStyle='#35102a';c.stroke()}}
function seg(n,m,w,color){
c.beginPath();for(let z=n;z<=m;z++){let {x,y,r}=pts[z];c.moveTo(x+r+w,y);c.arc(x,y,r+w,0,7)}c.fillStyle=color;c.fill()}
seg(0,40,2.4,'#2d0c23')
for(let z=0;z<8;z++){
let n=k>=3?z*5:35-z*5
seg(n,n+5,0,'#611c2b')
for(let [dy,col,sc] of [[.32,'#dba477',.59],[0,'#842936',.85],[-.28,'#ac3d34',.64],[-.51,'#ce5944',.36]]){
c.beginPath();for(let p=n+1;p<=n+5;p++){let {x,y,r}=pts[p];c.moveTo(x+r*sc,y+dy*r);c.ellipse(x,y+dy*r,r*sc,r*sc,0,0,7)}c.fillStyle=col;c.fill()}
}
for(let z=0;z<7;z++){
let {x,y,r}=pts[k>=3?4+z*5:34-z*5];y-=r*.72;let a=r*.57
let v=(u,v)=>[x+u*a,y+v*a],T=v(0,-1.42),B=v(.04,.54),M=v(0,-.65),R=v(1,-.48),Q=v(-1,-.48)
poly([T,R,v(.72,.16),B,v(-.8,.14),Q],'#46184f',2.2)
poly([Q,T,M,v(-.65,.05)],'#99469e');poly([T,R,v(.7,.05),M],'#6a297a');poly([Q,T,M],'#c072ca');poly([T,v(.12,-.58),M],'#ffbcff')
}
}
const patch=headless?null:document.createElement('canvas')
if(patch){patch.width=400;patch.height=320}
function dual(o,i){
 const d=dir(o),k=Math.min(d,8-d),image=images.fire
 if(!image?.naturalWidth)return
 const a=patch.getContext('2d'),slot=d*40+i
 a.clearRect(0,0,400,320);a.save()
 if(d>4){a.translate(400,0);a.scale(-1,1)}
 a.drawImage(image,slot%10*224,Math.floor(slot/10)*196,224,196,-24,-16,448,392);a.restore()
 if(k){a.globalCompositeOperation='destination-out';a.fill(masks[k]);a.globalCompositeOperation='source-over'}
 g.save();g.scale(d>4?-.64:.64,.64);g.translate(-200,-268)
 if(k<3)drawTail(g,k,(time-o.tail)*24)
 if(k===3){g.fillStyle='#702335';g.beginPath();g.ellipse(133,194,30,32,0,0,7);g.fill()}
 g.drawImage(patch,0,0)
 if(k>=3)drawTail(g,k,(time-o.tail)*24)
 g.restore()
}
function flameVisible(o,t){
 if(t<0||t>=windup+active)return false
 const m=cone(o)
 const radius=t<windup?R+8:480
 return screenBounds(m,radius,radius,radius,radius)
}
function flame(o,t){
 if(!flameVisible(o,t))return
 let m=cone(o)
 g.save();g.translate(m.x-o.x,m.y-o.y);g.scale(1,aspect);g.rotate(m.a)
 if(t<windup)sector(g,R,half,t/windup)
 else if(t<windup+active){g.scale(1,1/aspect);breath(g,(t-windup)*20,0,reach(t-windup))}
 g.restore()
}
function draw(o){
 if(o.id==='vent'||o.id==='pool')return
 let t=time-o.t,d=dir(o),f=Math.floor(t*20),s=o.state
 if(o.id==='egg'||o.id==='rock'){
 if(!screenBounds(o,78,112,78,70))return
 if(o.id==='egg')drawEgg(o,t)
 else if(o.hp||t<2)sheet('List09',o.hp?Math.min(2,types[o.id][1]-o.hp):3,o.x,o.y-19,88,4)
 if(o.food&&t<18)sheet('Meat',0,o.x,o.y-18-40*sin(PI*Math.min(1,t*2)),53,3)
 return}
 if(!o.hp&&t>=.9)return
 const bodyVisible=o.id==='turtle'?screenBounds(o,226,300,226,152):screenBounds(o,o.victim?740:260,o.victim?740:260,o.victim?740:260,o.victim?740:260)
 if(!bodyVisible){
  if(s==='fire'&&flameVisible(o,t)){
   g.save();g.translate(o.x,o.y)
   if(o.flash>time)g.filter='brightness(1.65)'
   flame(o,t);g.restore()
  }
  return
 }
 g.save();g.translate(o.x,o.y)
 if(o.flash>time)g.filter='brightness(1.65)'
 if(o.id==='turtle'){
 let k='tIdle',i=Math.floor(time*10)%8
 if(s==='dead'){k='Soft19';i=Math.min(7,f>>1);d=0}
 else if(s==='spin'){k=t<.55?'List16':'List17';if(t>=.55)d=0;else i=Math.min(7,Math.floor(t*14))}
 else if(s==='walk')k='tWalk'
 else if(f>=8&&f<56){k='Yawn-'+(1+Math.floor((f-8)/16));i=(f>>1)%8}
 g.imageSmoothingEnabled=false
 img(k,140*i,d*140,140,140,-224,-298,448,448)
 }else{
 let key=s,i=f
 if(s==='idle'||s==='walk'){i=Math.floor(t*14)%16;if(o.flash>time-.31){key='hit';i=Math.floor((time-o.flash+.14)*28)}}
 if(s==='run'){i=f%16;rexFX(g,'dust',0,0,t*2.5,o.a)}
 if(s==='fire'){const elapsed=t-windup
 i=elapsed<0?Math.floor(12*t/windup):elapsed<active?12+Math.floor(elapsed*20)%18:30+Math.floor((elapsed-active)*20)
 if(d>=3&&d<=5)flame(o,t)}
 if(s==='chew'){if(f<10){key='bite';i=f+10}else i=(f-10)%24}
 if(s==='dead'){for(let k=0;k<9;k++){let u=sm((t-.25)/.6);circle(cos(k*2.4)*(24+69*u),-30-sin(k*2.4)*42*u-u*32,18*sin(PI*u),k%2?'#c68256':'#674255')}key='hit';i=Math.min(f,13);g.globalAlpha=1-sm((t-.4)*2);g.translate(0,15*sm(t*3));g.rotate(.72*sm(t*2)*(cos(o.a)>0?1:-1))}
 if(time-o.tail<1.08&&['idle','walk','run'].includes(s)&&o.hp) {key='tail';i=(time-o.tail)*24}
 if(o.hp)circle(0,0,62,'#180f2855')
 if(key==='fire'&&time-o.tail<1.08)dual(o,i);else sprite(o,key,i)
 if(s==='fire'&&(d<3||d>5))flame(o,t)
 if(s==='fire'&&t<windup){
  g.save();g.textAlign='center';g.font='900 19px system-ui';g.lineWidth=5
  g.strokeStyle='#451022';g.fillStyle='#fff3a0'
  g.strokeText('⚠ PHUN LỬA',0,-174);g.fillText('⚠ PHUN LỬA',0,-174);g.restore()
 }
 if(s==='rage'||s==='run'){let m=cone(o);for(let j=0;j<4;j++){let u=(t+j*.05)%1.1;if(u<.37){u/=.37;circle(m.x+cos(m.a)*(20+32*u),m.y-21-28*u,9*sin(PI*u),'#fff1d9c9')}}}
 if(s==='rage')rexFX(g,'anger',44,-159,Math.min(1,t*.8))
 if(time-o.tail<.56&&o.hp){
 let a=sm((time-o.tail-.1)/.42)
 g.save();g.scale(1,.74);chiefTrail(g,151,o.rear+PI-1.1+a*2.2,1,Math.min(1.6,a*2.2),25,true);g.restore()}
 if(o.victim){
 if(s==='chew'&&f<7||s==='release'&&f>=8&&f<16){
 let z=s==='chew'?f/7:(f-8)/8,m=cone(o)
 for(let j=0;j<8;j++){let a=m.a+(j-3.5)*.44,l=20+z*(45+j%3*15)
 g.save();g.translate(m.x+cos(a)*l,m.y+sin(a)*l*.74);g.rotate(a)
 g.fillStyle=s==='chew'?'#ffe288':'#c7edfa';g.beginPath();g.ellipse(0,0,12*(1-z),3*(1-z),0,0,7);g.fill();g.restore()}}
 let q=o.victim,pos=s==='release'?tracks[D[d]][Math.min(29,f)]:f<2?grab[D[d]][f]:null
 if(pos&&!pos.behind){
 if(s==='release'&&f>=20&&o.land)pos={...pos,x:(o.land.x-o.x)/.64,y:(o.land.y-o.y-28)/.64}
 g.save();g.translate(pos.x*.64,pos.y*.64+28*pos.scale);g.rotate(pos.rot);g.scale(pos.scale,pos.scale)
 let keep=[q.x,q.y,q.rexHold];q.x=q.y=0;q.rexHold=null
 try{drawCaptured(q)}finally{[q.x,q.y,q.rexHold]=keep;g.restore()}
 if(pos.front)sprite(o,s==='release'?'jaw':'snap',s==='release'?f-6:f)}
 if(q===p&&(s==='chew'||f<6)){
 rexFX(g,'escape',0,-200,o.clicks/18,0,time-o.pulse<.07)
 g.fillStyle='#20251f';g.fillRect(-32,-251,64,10);g.fillStyle='#75ffad';g.fillRect(-30,-249,60*q.hp/maxHp(q),6)}
 }
 }
 g.restore()
 if(o.hp){
  const rex=o.id==='rex'
  wild.healthSegments(o.x,o.y-(rex?(o.victim?286:156):216),o.hp,types[o.id][1],rex?12:14)
 }
}
let prepared=false,practicePrepared=false
function cancelPrepare(){
 prepared=practicePrepared=false;images={};artJob=null;terrain=null
}
async function prepare(mode,map){
 prepared=(mode==='ffa'||mode==='practice')&&map==='crater'
 practicePrepared=prepared&&mode==='practice'
 if(!prepared){
  cancelPrepare()
  return
 }
 if(headless)return
 const target=images
 artJob??=loadArt(target).catch(error=>{if(target===images)artJob=null;throw error})
 await artJob
}
const botMeteorTokens=new WeakMap()
function botMeteors(q){
 return storms.filter(m=>time>=m.t&&time-m.t<impactAt&&dist(q,m)<meteorRadius+420).map(m=>{
  let token=botMeteorTokens.get(m)
  if(!token){token={};botMeteorTokens.set(m,token)}
  return {token,x:m.x,y:m.y,r:meteorRadius,locked:time-m.t>=tracking,left:impactAt-(time-m.t)}
 })
}
function botLava(q){
 return list.filter(o=>!o.remove&&(o.id==='pool'||o.id==='vent')&&Math.abs(o.x-q.x)<680&&Math.abs(o.y-q.y)<680)
}
function danger(q,meteors=true){
 if(meteors)for(const m of storms){
  const age=time-m.t
  if(age>=tracking&&age<impactAt&&(q.x-m.x)**2+(q.y-m.y)**2<(meteorRadius+22)**2)return m
 }
 for(const o of list){
  if(o.remove||Math.abs(q.x-o.x)>440||Math.abs(q.y-o.y)>440)continue
  if(o.state==='fire'){
   const m=cone(o),x=q.x-m.x,y=(q.y-m.y)/aspect,d=Math.hypot(x,y)
   if(d<R+24&&x*cos(m.a)+y*sin(m.a)>=d*.45&&clearPath(o,q))return m
  }
  if(!meteors&&o.id==='rex'&&['rage','run','bite'].includes(o.state)&&dist(q,o)<235&&clearPath(q,o))return o
  if(!meteors&&o.id==='turtle'&&o.state==='spin'&&dist(q,o)<140&&clearPath(q,o))return o
  if((o.id==='pool'||o.id==='vent'&&(time+o.phase)%8>5.4)&&(q.x-o.x)**2+(q.y-o.y)**2<82**2)return o
 }
 return null
}
function spawnHazard(point,radius){
 let count=0
 for(const m of storms){
  const age=time-m.t
  if(age>=tracking&&age<impactAt&&!m.hit&&dist(point,m)<meteorRadius+radius)count++
 }
 for(const o of list){
  if(o.remove||!o.hp||o.id!=='rex'||o.state!=='fire'||time<o.t||time-o.t>=windup+active||Math.abs(point.x-o.x)>R+radius+130||Math.abs(point.y-o.y)>R+radius+130)continue
  const m=cone(o),x=point.x-m.x,y=(point.y-m.y)/aspect,d=Math.hypot(x,y),pad=radius/aspect
  if(d<R+pad&&x*cos(m.a)+y*sin(m.a)>=d*.5-pad&&clearPath(o,point))count++
 }
 return count
}
function radar(s){
 for(let o of list)if(o.hp&&o.id==='rex'){g.fillStyle='#ff542c';g.beginPath();g.arc(o.x*s/T,o.y*s/T,4,0,7);g.fill()}
}
const grab={"S":[{"x":0,"y":-141,"scale":0.46,"rot":0,"front":true},{"x":0,"y":-141,"scale":0.46,"rot":0,"front":true}],"SE":[{"x":96,"y":-103,"scale":0.46,"rot":0,"front":true},{"x":96,"y":-103,"scale":0.46,"rot":0,"front":true}],"E":[{"x":135,"y":-87,"scale":0.46,"rot":0,"front":true},{"x":134,"y":-86,"scale":0.46,"rot":0,"front":true}],"NE":[{"x":90,"y":-127,"scale":0.46,"rot":0,"front":true},{"x":90,"y":-127,"scale":0.46,"rot":0,"front":true}],"N":[{"x":44,"y":-199,"scale":0.46,"rot":0,"front":true},{"x":44,"y":-199,"scale":0.46,"rot":0,"front":true}],"NW":[{"x":-90,"y":-127,"scale":0.46,"rot":0,"front":true},{"x":-90,"y":-127,"scale":0.46,"rot":0,"front":true}],"W":[{"x":-135,"y":-87,"scale":0.46,"rot":0,"front":true},{"x":-134,"y":-86,"scale":0.46,"rot":0,"front":true}],"SW":[{"x":-96,"y":-103,"scale":0.46,"rot":0,"front":true},{"x":-96,"y":-103,"scale":0.46,"rot":0,"front":true}]}
function wireId(o){
 if(!wireIds.has(o))wireIds.set(o,++wireSeq)
 return wireIds.get(o)
}
function projectFor({viewer,includeActor,includeMeteor}={}){
 if(!on)return {actors:[],meteors:[]}
 const actors=[],meteors=[]
 for(const o of list){
  const id=wireId(o)
  if(o.remove||!Object.hasOwn(types,o.id)||![o.x,o.y,o.a,o.r,o.hp,o.t].every(Number.isFinite)||typeof o.state!=='string'||!includeActor?.(o))continue
  const result={id,kind:o.id,x:o.x,y:o.y,a:o.a,r:o.r,hp:o.hp,state:o.state,t:o.t}
  for(const key of ['phase','flash','tail','rear'])if(Number.isFinite(o[key]))result[key]=o[key]
  if(o.food)result.food=true
  if(viewer&&o.victim===viewer&&Number.isInteger(o.clicks)&&o.clicks>=0&&o.clicks<=18){
   result.ownEscape={clicks:o.clicks}
   if(Number.isFinite(o.pulse))result.ownEscape.pulse=o.pulse
   if(o.state==="release"&&Number.isFinite(o.land?.x)&&Number.isFinite(o.land?.y)){result.ownEscape.landingX=o.land.x;result.ownEscape.landingY=o.land.y}
  }
  actors.push(result)
 }
 for(const o of storms){
  const id=wireId(o),age=time-o.t
  if(![o.x,o.y,o.t].every(Number.isFinite)||age<0||age>=impactAt+.5||!includeMeteor?.(o)||age<tracking&&(!viewer||o.target!==viewer))continue
  meteors.push({id,kind:'meteor',x:o.x,y:o.y,t:o.t,r:meteorRadius,locked:age>=tracking,hit:!!o.hit})
 }
 return {actors,meteors}
}
return {get on(){return on},prepare,cancelPrepare,select,reset,practiceAdd,practiceMeteor,held,pressEscape:captureInput.pressEscape,hit,danger,spawnHazard,botMeteors,botLava,tick,projectFor,draw:headless?silent:draw,radar:headless?silent:radar,floor:headless?silent:floor,tile:headless?silent:tile,gem:headless?silent:gem}
}
const crater=createCraterRuntime({headless:true,isHuman:q=>controlled(q),onCapture:q=>{const c=ctrl(q);if(c){c.x=c.y=0;c.held=false;c.tap=false;clearQueue(q);q.dashAttack=false;q.basicDashPending=null;q.pendingSkill=null}},onSound:(key,o,level=.56,ms=110,range=840)=>emitEvent('craterSound',o,o?.profile?o:null,{type:key,level,ms,range}),onPrivateSound:(q,key,level=.56,ms=110,range=840)=>emitPrivate(q,'craterSound',{x:q.x,y:q.y,type:key,level,ms,range})})
function drawCaptured(q){q.craterSprite=true;try{draw(q)}finally{delete q.craterSprite}}

if(options.mapId==='crater'){if(!/^[a-f0-9]{32}$/.test(options.mapEpoch||''))throw Error('missing crater epoch');void crater.prepare('ffa','crater');crater.select('ffa')}
time=0;resetGame();

const actorId=q=>'f'+units.indexOf(q);
const wireLife=q=>Math.max(0,q.profile.deaths-(q.hp?0:1));
const viewActions=new WeakMap();
function viewBook(viewer){let b=viewActions.get(viewer);if(!b){b={next:0,seen:new Map(),props:new Map(),nextProp:0};viewActions.set(viewer,b)}return b}
function actionFor(viewer,q){const b=viewBook(viewer),old=b.seen.get(q);let record=old;if(!old||old.token!==q.contacts||old.life!==wireLife(q)){record={actionId:++b.next,token:q.contacts,life:wireLife(q),previous:old?{x:old.x,y:old.y,at:old.at}:null};b.seen.set(q,record)}return record}
function visibleHistory(viewer,q,point){if(q===viewer)return true;const b=viewBook(viewer),last=b.seen.get(q);if(!last||!point)return false;const prev=last.previous;return [last,prev].some(v=>v&&Number.isFinite(v.x)&&Math.hypot(v.x-point.x,v.y-point.y)<=45&&Math.abs(time-v.at)<=.75)&&!(tiles[cell(point)]===5&&cell(point)!==cell(viewer))}
function pruneView(viewer,seen,disguised){const b=viewBook(viewer);for(const q of b.seen.keys())if(q!==viewer&&!seen.has(q))b.seen.delete(q);for(const q of b.props.keys())if(!disguised.has(q))b.props.delete(q)}
const wireIds=new WeakMap();let nextWireId=0;
function entityId(o){if(!wireIds.has(o))wireIds.set(o,'e'+ ++nextWireId);return wireIds.get(o)}
function projectFields(obj,keys){const out={};for(const k of keys){const v=obj?.[k];if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))out[k]=v}return out}
const renderFields=['x','y','a','act','t','dur','moving','stride','walkBlend','dir','dashDistance','stompDashT','stompDashDur','stompDashA','hitFlash','inv','animSeed','arrivedAt','morphUntil','shield','guardAngle','blockedAt','large','magnet','speedUntil','rushUntil','frenzyUntil','surgeAuraUntil','ascendUntil','pokerSuit','pokerSpadeUntil','pokerHeartSpeedUntil','pokerClubUntil','pokerDiamondBuffShots','tripleShots','tripleShotsUntil','ambushUntil','ambushArmed','wolfHuntUntil'];
const moveFields=['act','duration','impact','blade','ninja','lance','wind','firearm','projectileKind','pokerCard','castSuit','chip','pokerSpade','pokerHeart','pokerStaff','crimsonSlash','dashRange','dashSpeed','mobileCast','mobileStomp','beat','rideStopped','range','arc','sweep','buffShots','quakeSkill'];

function actorState(q,self,viewer=q){
 const pf=q.profile,record=actionFor(viewer,q),m=q.activeMove||(q.act>=2&&q.act<=4?currentStrike(q):null);
 const dot=pendingDotHealth(q);
 const visual={...projectFields(q,['tripleShots','pokerSuit','pokerClubUntil','pokerSpadeAttackUntil','pokerHeartSpeedUntil'])};
 if(q.guard777)Object.assign(visual,{guardAt:q.guard777.at,guardKind:q.guard777.kind});
 if(q.buff777)Object.assign(visual,{buffAt:q.buff777.at,buffKind:q.buff777.id,buffAngle:q.buff777.a});
 if(pf.activeForm)visual.activeForm=pf.activeForm;
 if(q.ninjaMark){const mark=q.ninjaMark;if(visibleHistory(viewer,q,mark)||!mark.landed&&Math.hypot(mark.x-q.x,mark.y-q.y)<1)Object.assign(visual,{markX:mark.x,markY:mark.y,markStart:mark.start,markAngle:mark.angle,landed:!!mark.landed})}
 if(m?.lance){visual.unstoppable=!!m.unstoppable;visual.carriedVisible=[...(m.carried||[])].filter(o=>o.hp&&canSee(viewer,o)).map(actorId)}
 if(q.pokerPick&&time<q.pokerPick.until)Object.assign(visual,{shownSuit:pokerPickCurrent(q),pickingUntil:q.pokerPick.until});
 if(q.pokerBlinkFrom&&visibleHistory(viewer,q,q.pokerBlinkFrom))Object.assign(visual,{blinkAt:q.pokerBlinkFrom.at,blinkX:q.pokerBlinkFrom.x,blinkY:q.pokerBlinkFrom.y});
 if(q.pokerLeap)Object.assign(visual,{leapStart:q.pokerLeap.start,leapDur:q.pokerLeap.dur});
 if(q.pokerHeartVolley)Object.assign(visual,projectFields(q.pokerHeartVolley,['lastShotAt','shotAngle']));
 // swordFlash direction is emitted only when source visible, never infer source from raw victim field.
 let move=null;
 if(m){const k=pf.heroClass.skills.findIndex(sk=>sk===m||sk.name&&sk.name===m.name);move={...projectFields(m,[...moveFields,'hitboxHalfWidth','projectileRange','windup','unstoppable','pullToDistance','executeBonus','pierce']),key:k>=0?(k===0?'Q':'E'):q.activeMove?'active':'A'+(q.act-1),hit:!!q.hit};}
 const status={...projectFields(q,['stunUntil','rootUntil','paralyzeUntil','windSlowUntil','ninjaSlowUntil','speedUntil','rushUntil','surgeAuraUntil','shield','guardAngle','blockedAt','large','magnet','morphUntil','ambushUntil','ambushArmed']),...(q.bleed?{bleedHp:dot.bleed,bleedMark:true}:{}),...(q.venom?{venomHp:dot.venom,toxicMark:true}:{}),cycloneArmor:has(q,'cyclone_armor')&&q.act===8,spinPull:has(q,'jungle_spin_pull')&&q.act===8};
 const result={id:actorId(q),hero:pf.heroClass.id,baseHero:pf.activeForm?'druid':pf.heroClass.id,form:pf.activeForm||null,level:pf.level,scale:bodyScale(q),hp:q.hp,maxHp:maxHp(q),stamina:q.stamina,maxStamina:maxStamina(q),lead:leads(q),life:wireLife(q),actionId:record.actionId,since:time-q.t,...projectFields(q,renderFields),inBush:tiles[cell(q)]===5,disguise:self&&!!q.disguise,venom:!!q.venom,bleed:!!q.bleed,invUntil:q.inv>0?time+q.inv:0,move,status,visual};
 record.x=q.x;record.y=q.y;record.at=time;
 return result;
}
function slotState(q,skill,index){
 const recast=index===1&&swordTarget(q),readyAt=recast?0:q.profile.skillReady[index],remaining=Math.max(0,readyAt-time);
 const activeBuff=skill.buffShots&&q.tripleShots>0&&q.tripleShotSkillIndex===index,picking=skill.poker==='q'&&q.pokerPick&&time<q.pokerPick.until,spade=skill.poker==='e'&&q.pokerSpadeCdPending===index;
 const paralyzed=time<(q.paralyzeUntil||0)&&!pokerCanCleanseCast(q,index)&&!picking,bomb=canSpendPirateBomb(q,index);
 const state=q.spin777&&index===1||activeBuff||picking||spade?'active':(remaining>0&&!bomb)||paralyzed?'cooldown':'ready';
 const shown=jackpot.active(q)&&index===1?jackpot.shown(q,skill):skill.poker==='e'&&q.profile.heroClass===pokerManHero?pokerManHero.suitForms.find(s=>s.id===pokerSuit(q))?.eSkill||skill:skill;
 return {key:index?'E':'Q',name:shown.name,icon:shown.icon,readyAt,cooldown:Math.max(remaining,effectiveSkillCooldown(q,skill)),state,available:!skill.passiveSlot&&skillAvailable(q,index)&&!paralyzed,range:skill.dashRange?wolfDashRange(q,skill):skill.projectileRange??(skill.range||0)*1.78,count:activeBuff?q.tripleShots:0,until:activeBuff?q.tripleShotsUntil:0,hintKey:skill.passiveSlot?'passive':paralyzed?'paralyzed':recast?'recast':bomb?'bomb':q.spin777&&index===1?'roll':q.win777&&index===1?'reward':picking?'pick':spade?'spade':null,queued:q.pendingSkill?.index===index}
}

function selfState(q){
 const pf=q.profile,c=ctrl(q),offer=q.hp&&pf.skills.length<skillCount(pf)?pf.offer?.options||[]:[];
 const target=swordTarget(q),mark=target&&canSee(q,target)?actorId(target):null;
 const special={disguise:!!q.disguise,changed:q.changed??null,pokerStealthUntil:q.pokerStealthUntil??0,pickSuit:q.pokerPick?pokerPickCurrent(q):null,pickUntil:q.pokerPick?.until??0,spadePending:q.pokerSpadeCdPending>=0,rollAt:q.spin777?.at??null,win777:q.win777??null,drainAt:q.wolfDrainFeedback?.start??null,drainAmount:q.wolfDrainFeedback?.amount??0,hunt:wolfHuntCharge(q),scent:wolfScent(q,q.a),markedPid:mark,markUntil:target?q.swordMark?.until??0:0};
 return {...actorState(q,true,q),xp:pf.xp,xpLimit:pf.level===15?reserveCap:needed(pf),reserveXp:pf.reserveXp,skills:pf.skills.slice(),slots:pf.heroClass.skills.map((sk,i)=>slotState(q,sk,i)),respawnAt:Number.isFinite(q.dead)?q.dead:null,combatAt:battleRecord(q).combatAt??null,best:time>=360?battleRecord(q).best:null,special,offer:offer.map(o=>({id:o.id,name:o.name,minLevel:o.minLevel})),offerId:pf.offer?.slot===pf.skills.length&&offer.length?'offer-'+pf.skills.length+'-'+offer.map(o=>o.id).join('.') : null,offerSlot:pf.skills.length,stamina:q.stamina,maxStamina:maxStamina(q),ready:pf.skillReady.slice(),held:q.held,heldNext:q.heldNext,lastSeq:c.seq,pointerRev:c.pointerRev??-1,combo:q.combo,pending:q.pendingSkill?.index??null,rootUntil:q.rootUntil,stunUntil:q.stunUntil,paralyzeUntil:q.paralyzeUntil,rolling777:!!q.spin777,rollAt:q.spin777?.at??null,reward777:q.win777??null,banner:battleRecord(q).banner??null,recap:battleRecord(q).recap??null};
}
function cameraFor(q){return {x:Math.round(clamp(q.x-600,-80,W*T-1120)),y:Math.round(clamp(q.y-400,-80,H*T-720))}}
function insideAt(v,cam,pad=0){return Math.abs(v.x-cam.x-600)<=600+pad&&Math.abs(v.y-cam.y-400)<=400+pad}
function canSee(viewer,q){return q===viewer||visible(q,viewer)}
function view(id){
 const viewer=units.find(q=>ctrl(q)?.id===id);if(!viewer||!controlled(viewer))return null;
 const cam=cameraFor(viewer),within=(v,pad)=>insideAt(v,cam,pad);
 const seen=units.filter(v=>v!==viewer&&canSee(viewer,v));
 const drawable=seen.filter(v=>!crater.held(v)&&within(v,520)&&(v.hp||v.act===7&&v.t<v.dur*.65+.45));
 const disguised=units.filter(v=>v!==viewer&&v.hp&&v.disguise&&tiles[cell(v)]!==5&&within(v,230));pruneView(viewer,new Set(drawable),new Set(disguised));
 const actors=drawable.map(v=>actorState(v,false,viewer));
 // Disguise is shown as a map prop outside bushes; do not attach player identity, HP, skills, movement or session to that prop.
 const props=disguised.map(v=>{const b=viewBook(viewer);if(!b.props.has(v))b.props.set(v,'prop'+ ++b.nextProp);return {id:b.props.get(v),x:v.x,y:v.y,kind:jackpot.active(v)?'tree-disguise':'bush-disguise',since:v.changed??time}}).sort((a,b)=>a.x-b.x||a.y-b.y);
 const radar=seen.filter(v=>v.hp).map(v=>({x:v.x,y:v.y,lead:leads(v)})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const bosses=wild.targets(),kingRadar=bosses.filter(v=>v.id==='mushroom-king'&&v.hp).map(v=>({x:v.x,y:v.y})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const neutral=bosses.filter(v=>!v.volcanic&&(within(v,300)||v.id==='wild-boar'&&v.state==='windup'&&within(v,720))).map(v=>({id:entityId(v),kind:v.id,...projectFields(v,['x','y','a','r','hp','state','t','until','flash','last']),invulnerable:!Number.isFinite(v.hp),fruit:v.fruit?.filter(f=>!f.taken).map(f=>({id:entityId(f),...projectFields(f,['x','y','sx','sy','start','duration','landed'])}))||[]}));
 const mapItems=items.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','kind','air','angle','speed','age','flight','primed','boost'])}));
 const mushrooms=loot.filter(v=>within(v,65)).map(v=>({id:entityId(v),...projectFields(v,['x','y','t','v'])}));
 const projectiles=arrows.filter(v=>within(v,220)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','visualY','speed','remaining','comboStep','bowBasic','empowered','lateral','returning','windStart','jadeId']),move:{...projectFields(v.move,[...moveFields,'projectileRange','hitboxHalfWidth','waveWidth','electricArrow','kick','pierce','pullToDistance']),...(v.move.status?.type?{status:{type:v.move.status.type}}:{})}})); // No owner ID or historical trajectory of a hidden fighter.
 const seeds=poisonSeeds.filter(v=>poisonSeedValid(v)&&within(v,poisonSeedRadius+4)).map(v=>({id:entityId(v),...projectFields(v,['x','y','armedAt','expiresAt'])}));
 const zones=quakeZones.filter(v=>within(v,v.radius+40)).map(v=>({id:entityId(v),...projectFields(v,['x','y','angle','arc','radius','at','expiresAt'])}));
 const winds=windArt.netPaths(within),ropes=[];
 for(const q of [viewer,...drawable]){
  if(q.bearPull?.src&&canSee(viewer,q.bearPull.src)&&within(q.bearPull.src,520)){
   const src=q.bearPull.src,start=bowMuzzle(src,aim(src,q));ropes.push({id:entityId(q.bearPull),sx:start.x,sy:start.y,visualY:start.visualY,x:q.x,y:q.y-26+start.visualY});
  }
  if(q.wallPull?.anchor){const anchor=q.wallPull.anchor,start=bowMuzzle(q,aim(q,anchor));ropes.push({id:entityId(q.wallPull),sx:start.x,sy:start.y,visualY:start.visualY,x:anchor.x,y:anchor.y})}
 }
 const scoreboard=units.map(v=>({id:actorId(v),hero:v.profile.heroClass.id,level:v.profile.level,kills:v.profile.kills,deaths:v.profile.deaths,assists:v.profile.assists,rank:rankPlace(v),name:fighterName(v),alive:v.hp>0}));
 const projection=crater.on?crater.projectFor({viewer,includeActor:o=>within(o,300),includeMeteor:o=>within(o,160)}):null;
 const result=time>=360?{won:rankPlace(viewer)===1,winners:units.filter(q=>rankPlace(q)===1).map(actorId),rows:units.slice().sort(compareFighters).map(q=>({id:actorId(q),form:q.profile.heroClass.id,level:q.profile.level,kills:q.profile.kills,deaths:q.profile.deaths,assists:q.profile.assists,damage:battleRecord(q).damage,healing:battleRecord(q).healing,rank:rankPlace(q)}))}:null;
 return {version:2,time,phase:time>=360?'ended':'match',aliveCount:units.filter(q=>q.hp>0).length,result,zone:{left,topRow},self:{...selfState(viewer),...(crater.held(viewer)?{capture:{kind:'rex'}}:{})},...(projection?{mapEpoch:options.mapEpoch,craterActors:projection.actors,craterMeteors:projection.meteors}:{}),events:recentEvents(viewer),actors,props,radar,kingRadar,scoreboard,neutral,items:mapItems,mushrooms,projectiles,seeds,zones,winds,ropes,...wild.netObjects(within,viewer)};
}
function mapFor(id){return units.some(q=>ctrl(q)?.id===id&&controlled(q))?{version:2,build:'4b408fb-0cc826e-online-v2',mode:'ffa',duration:360,w:W,h:H,tile:T,terrain:Array.from(tiles),...(crater.on?{mapContract:1,mapId:'crater',mapEpoch:options.mapEpoch}:{})}:null}
function targetFor(q,target,point){
 if(typeof target!=='string')return null;
 const v=units.find(v=>actorId(v)===target);
 if(!v||v===q||!v.hp||!canSee(q,v)||!insideAt(v,cameraFor(q),520))return null;
 const scale=bodyScale(v),dx=(point.x-v.x)/scale,dy=(point.y-v.y)/scale;
 // Same broad envelope as browser's alpha-pixel hit test. Client needs exact draw hit; server never trusts unseen targets or a target outside envelope.
 if(Math.abs(dx)>140||dy < -230||dy>65)return null;
 return v;
}
function resolvePointer(q,point,target,type){
 const v=targetFor(q,target,point);
 if(v&&(type==='basic'||type==='Q'||type==='E'||type==='item'&&q.held==='sword'))return aim(q,v);
 if((type==='basic'||type==='Q'||type==='E')&&q.profile.heroClass===heroClasses.marksman)return bowAimAngle(q,point);
 return aim(q,point)
}
function submit(id,msg){
 const q=units.find(q=>ctrl(q)?.id===id),c=q&&ctrl(q);
 // Strict field whitelist: no health, damage, position, result, cooldown, nested object or forged session accepted.
 const fail=()=>({seq:null,received:false,status:'rejected'});
 if(!c||!controlled(q)||!msg||Object.getPrototypeOf(msg)!==Object.prototype||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000)return fail();
 const kind=msg.kind,type=msg.type;
 if(kind==='escape'){
  if(Object.keys(msg).length!==2||!crater.on)return fail();
  c.seq=msg.seq;const applied=crater.held(q)&&q.hp>0&&time<360&&crater.pressEscape(q);
  return {seq:msg.seq,received:true,status:applied?'processed':'blocked'};
 }
 const allowed=kind==='input'?['kind','seq','x','y','attack','point','target','pointerRev']:kind==='command'?['kind','seq','type','point','target','index','offerSlot','offerId','pointerRev']:null;
 if(!allowed||Object.keys(msg).some(k=>!allowed.includes(k)))return fail();
 if(!Number.isSafeInteger(msg.pointerRev)||msg.pointerRev<0||msg.pointerRev<(c.pointerRev??-1)||msg.pointerRev>(c.pointerRev??-1)+100000)return fail();
 const pt=msg.point;
 if(!pt||Object.getPrototypeOf(pt)!==Object.prototype||Object.keys(pt).length!==2||!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||pt.x < -160||pt.y < -160||pt.x>W*T+160||pt.y>H*T+160)return fail();
 if(msg.target!==undefined&&(typeof msg.target!=='string'||!/^f[0-9]$/.test(msg.target)))return fail();
 if(kind==='input'){
  if(![-1,0,1].includes(msg.x)||![-1,0,1].includes(msg.y)||typeof msg.attack!=='boolean')return fail();
  if(crater.held(q)){c.seq=msg.seq;return {seq:msg.seq,received:true,status:'blocked'}}
  const fresh=msg.pointerRev!==(c.pointerRev??-1)||msg.attack&&!c.held;const a=fresh?resolvePointer(q,pt,msg.target,'basic'):c.aim;c.rawAim=aim(q,pt);c.pointerRev=msg.pointerRev;
  return {seq:msg.seq,received:input(id,{seq:msg.seq,x:msg.x,y:msg.y,attack:msg.attack,aim:a}),status:'input'};
 }
 if(!['basic','dash','Q','E','item','pick'].includes(type))return fail();
 if(type==='pick'){
  if(!Number.isInteger(msg.index)||msg.index<0||msg.index>2||!Number.isInteger(msg.offerSlot)||msg.offerSlot!==q.profile.skills.length||msg.offerId!==selfState(q).offerId||typeof msg.offerId!=='string')return fail()
 }else if('index'in msg||'offerSlot'in msg||'offerId'in msg)return fail();
 if(crater.held(q)){c.seq=msg.seq;return {seq:msg.seq,received:true,status:'blocked'}}
 const a=resolvePointer(q,pt,msg.target,type);c.rawAim=aim(q,pt);c.pointerRev=msg.pointerRev;
 const applied=command(id,{seq:msg.seq,type,aim:a,index:msg.index});
 return {seq:msg.seq,received:true,status:applied?'processed':'blocked'};
}
function setAim(c,a){if(c.aim!==a){c.aim=a;c.aimRevision++}}
function remoteBasic(q){
 const c=ctrl(q),angle=c.aim,aimInput=captureAim(q,angle);c.lastClick=time;
 if(q.act===1){if(time+1e-7<q.basicWalkReadyAt){setTap(q,true);q.basicPendingAim=aimInput}else attack(q,angle)}
 else if(q.act===5&&!q.activeMove?.dashRange){if(q.t>=q.dur*.55)attackFromDodge(q,aimInput);else if(!q.dashAttack){q.dashAttack=true;q.dashPendingAim=aimInput}else queueBasicAim(q,aimInput)}
 else if(q.act>=2&&q.act<=4||q.act===8)queueBasicAim(q,aimInput);
}
function serviceRemoteHeld(q){
 const c=ctrl(q);
 if(!q.hp||time>=360){clearDeadController(q);return}
 if(!c.held&&!c.tap||q.pendingSkill||q.shield>time||q.stunUntil>time||time+1e-7<q.basicWalkReadyAt)return;
 if(q.act===1){const a=c.tap?q.basicPendingAim:null;setTap(q,false);attack(q,resolveAim(q,a))}
 else if(q.act===5&&!q.activeMove?.dashRange&&q.t>=q.dur*.55-CONTACT_EPS){const a=c.tap?q.basicPendingAim:q.dashAttack?q.dashPendingAim:null;setTap(q,false);attackFromDodge(q,a)}
}
function input(id,msg){
 const q=units.find(q=>ctrl(q)?.id===id),c=q&&ctrl(q);
 if(!c||!msg||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000||![-1,0,1].includes(msg.x)||![-1,0,1].includes(msg.y)||!Number.isFinite(msg.aim)||Math.abs(msg.aim)>Math.PI||typeof msg.attack!=='boolean')return false;
 const tap=msg.attack&&!c.held;
 c.seq=msg.seq;c.x=msg.x;c.y=msg.y;setAim(c,msg.aim);c.held=msg.attack&&q.hp>0&&time<360;
 if(tap&&c.held)remoteBasic(q);
 return true;
}
function remoteDash(q,bufferedAngle){if(!q.hp||time>=360||q.basicDashPending&&bufferedAngle==null)return false;const [x,y]=serverVector(q),angle=x||y?Math.atan2(y,x):(ctrl(q).rawAim??serverAim(q));if(q.activeMove?.ninja==='Q'){return ninjaDash(q,angle)===true}
 if(time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil||q.stamina<1)return false;
 if((q.activeMove?.mobileStomp||q.activeMove?.mobileCast)&&!q.hit&&!(q.stompDashDur>0)){if(!jackpot.active(q))wild.lowerShield(q);q.stompDashA=angle;q.stompDashT=0;q.stompDashDur=.27;if(!q.activeMove.mobileCast)q.a=angle;q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23);vfxDash(q);clearQueue(q);return true;}
 if(q.act>=2&&q.act<=4&&!q.activeMove&&!q.hit)return bufferBasicDash(q,angle);
 if(q.activeMove?.mobileCast&&q.stompDashDur>0||!(q.act===1||q.act>=2&&q.act<=4&&(q.hit&&!q.activeMove?.rapid)))return false;
 if(!jackpot.active(q))wild.lowerShield(q);q.pendingSkill=null;action(q,5,.27,bufferedAngle??angle);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23);clearQueue(q);return true;}
function command(id,msg){const q=units.find(q=>controllers.get(q)?.id===id),c=q&&controllers.get(q);if(!c||!msg||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000||!['dash','Q','E','item','pick','basic'].includes(msg.type)||!Number.isFinite(msg.aim)||Math.abs(msg.aim)>Math.PI)return false;
 if(msg.type==='pick'&&(!Number.isInteger(msg.index)||msg.index<0||msg.index>2))return false;
 c.seq=msg.seq;setAim(c,msg.aim);if(!q.hp||time>=360)return false;
 if(msg.type==='basic'){remoteBasic(q);return true}
 if(msg.type==='dash')return remoteDash(q);
 if(msg.type==='Q'||msg.type==='E'){const k=msg.type==='Q'?0:1,skill=q.profile.heroClass.skills[k];if(!skill||skill.passiveSlot)return false;requestSkill(q,k,c.aim,false);return true;}
 if(msg.type==='item'){wild.use(q,c.aim);return true;}
 const offer=getOffer(q);if(!offer||msg.index>=offer.length)return false;const selected=chooseSkill(q,offer[msg.index].id);if(selected)getOffer(q);return selected;}
function getOffer(q){if(!q.hp||q.profile.skills.length>=skillCount(q.profile))return null;const pf=q.profile;if(!pf.offer||pf.offer.slot!==pf.skills.length)pf.offer={slot:pf.skills.length,options:passiveOffer(q)};return pf.offer.options;}
function clearInput(id){const q=units.find(q=>ctrl(q)?.id===id);if(!q)return false;const c=ctrl(q);c.x=c.y=0;c.held=false;c.tap=false;clearQueue(q);q.dashAttack=false;q.basicDashPending=null;q.pendingSkill=null;return true}
function setConnected(id,connected){const q=units.find(q=>ctrl(q)?.id===id);if(!q||typeof connected!=='boolean'||time>=360)return false;const c=ctrl(q);if(c.connected===connected)return true;clearInput(id);q.pendingSkill=null;botBrains.delete(q);c.connected=connected;if(connected){c.aim=q.a;c.rawAim=q.a;c.aimRevision++;getOffer(q)}else while(q.hp&&q.profile.skills.length<skillCount(q.profile)){const offered=q.profile.offer?.slot===q.profile.skills.length?q.profile.offer.options:passiveOffer(q);const option=botChooseCore(q,offered);if(!option||!chooseSkill(q,option.id))break}return true}
return Object.freeze({step:dt=>{if(!Number.isFinite(dt)||dt<=0||dt>1/30)throw Error('invalid step');stepMatch(dt)},view,mapFor,submit,clearInput,setConnected});
}
