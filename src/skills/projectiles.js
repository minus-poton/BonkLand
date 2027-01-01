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

function fireArrow(owner, move, spread=0) {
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
      owner, move, comboStep, bowBasic, jade, sx, sy, angle: baseAngle, x: sx, y: sy,
      dx, dy, visualY: muzzle.visualY,
      speed, remaining: range, hits: new Set(),
      sourceAct: owner.act, ambush: Boolean(owner.ambushArmed), actionToken: owner.contacts,
      wallHook: move.pullToDistance&&owner.profile.activeForm==='bear'&&has(owner,'druid_bear_wall')?owner.contacts:null,
      seedOnMiss: move === druidHero.skills[1] && has(owner, 'druid_poison_seed'),
      windLife:owner.profile.deaths,windStart:time,
      returnLife:canReturn?owner.profile.deaths:null,
      vine: !move.electricArrow && !move.projectileKind && (move.pullToDistance || move.status?.type === 'root' || move.status?.type === 'poison') ? {
        sx, sy, x: sx, y: sy, visualY: muzzle.visualY, trail: move.pullToDistance ? 'bear-skill1' : 'thorn', poison: move.status?.type === 'poison',
      } : null,
      empowered, volley, lateral, trail: [{ x: sx, y: sy }], trailFxAt: 0,
    });
  }

  if(move.pokerCard==='basic')encounterSfx.play('deal',owner)
  if(move.pokerCard==='diamond')encounterSfx.play('diamond',owner)
  if(move.pokerCard==='heart')encounterSfx.play('heart',owner,.54,650)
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
    vfxThornCast(jade?.x ?? muzzle.x, jade?.y ?? (muzzle.y - muzzle.visualY), baseAngle, castKind, move.projectileKind === 'poison_flask' ? 'flask' : castKind === 'leaf' && comboStep === 3 ? 'gold' : castKind,owner===p);
  } else {
    if (move.electricArrow) {
      electricPulse(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,false);
      sfxElectricArrow(owner.x,owner.y,'release',owner===p);
      return;
    }
    if (bowBasic) {
      bowBurst(muzzle.x,muzzle.y-muzzle.visualY,baseAngle,comboStep-2,false);
      sfxBowBasic(owner.x,owner.y,comboStep-2,false,owner===p);
      return;
    }
    if (!empowered) {
      const tier = move.kick ? 3 : comboStep === 4 ? 2 : comboStep === 3 ? 1 : 0;
      const color = move.kick ? '#7ce8ff' : comboStep === 4 ? '#ffda59' : comboStep === 3 ? '#c8ff6e' : '#e6f5b0';
      vfxMuzzle(muzzle.x, muzzle.y - muzzle.visualY + 28, baseAngle, color, tier, !move.pokerCard);
    }
  }

  if (empowered) {
    sfxTwinBow(owner.x,owner.y,'release',owner===p);
    for(const offset of offsets) twinFlash(muzzle.x+px*offset,muzzle.y-muzzle.visualY+py*offset,baseAngle,offset,false);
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

function drawPoisonSeeds() {
  for(const seed of poisonSeeds){
    if(!inView(seed,poisonSeedRadius+4)||!poisonSeedValid(seed))continue;
    const armed=time>=seed.armedAt,r=poisonSeedRadius;
    const remaining=clamp((seed.expiresAt-time)/poisonSeedLife,0,1);
    g.save();
    g.beginPath();
    for(let y=Math.floor((seed.y-r)/T);y<=Math.floor((seed.y+r)/T);y++)for(let x=Math.floor((seed.x-r)/T);x<=Math.floor((seed.x+r)/T);x++)if(valid(x,y))g.rect(x*T,y*T,T,T);
    g.clip();
    g.translate(seed.x,seed.y);
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);
    g.fillStyle=armed?'rgba(136,53,165,.19)':'rgba(173,144,52,.16)';g.fill();
    g.setLineDash(armed?[]:[5,5]);g.lineWidth=3.5;g.strokeStyle='#23331f';g.stroke();
    g.lineWidth=1.5;g.strokeStyle=armed?'#e0f778':'#ffe28e';g.stroke();
    g.setLineDash([]);
    g.save()
    const sprout=armed?1:clamp(1-(seed.armedAt-time)/poisonSeedArm,0,1)
    g.scale(.55+.45*sprout,.48+.52*sprout)
    g.lineJoin='round'
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);g.translate(9,3)
      g.rotate(.31);groveShape('thorn',armed?'#a2ef36':'#dda545','#351742',3);g.restore()
    }
    coreShape('bud',armed?'#9422bb':'#925413','#351342',armed?'#f579ff':'#ffc566')
    if(armed){g.translate(0,-4);drawStar4(5,'#f4ffae','#662584')}
    g.restore()
    g.beginPath();g.arc(0,0,r-4,-Math.PI/2,-Math.PI/2+2*Math.PI*remaining);
    g.lineWidth=2.5;g.strokeStyle=armed?'#b4ee64':'#ffd778';g.stroke();
    g.restore();
  }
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
          jadeArt.impact(2,origin.x,origin.y,arrow.angle);
          sfxPoisonSplash(origin.x,origin.y,nearPlayer(origin.x,origin.y,220));
        }else vfxPoisonSplash(origin.x, origin.y, arrow.move.splashRadius);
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
          if (arrow.bowBasic) bowBurst(x,y,arrow.angle,arrow.comboStep-2,true);
          else if (arrow.move.electricArrow) electricPulse(x,y,arrow.angle,true);
          else twinFlash(x,y,arrow.angle,arrow.lateral,true);
        } else if (arrow.move.kick) vfxWindPush(target.x, target.y, arrow.angle);
        else if (!arrow.move.blade && arrow.comboStep === 4 && !arrow.vine && !arrow.move.projectileKind) vfxArrowImpact(target.x, target.y, arrow.angle, 'heavy');
        else if (arrow.move.projectileKind === 'leaf') vfxArrowImpact(target.x, target.y, arrow.angle, 'leaf');
        if (arrow.move.projectileKind==='leaf'||arrow.vine&&!arrow.move.pullToDistance) {
          const kind=arrow.vine ? arrow.vine.poison?'poison':'root' : arrow.comboStep===3?'gold':'leaf';
          if(arrow.jade)jadeArt.impact(arrow.jade.id,target.x,target.y,arrow.angle);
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
      else vfxArrowWall(arrow.x + arrow.dx * wall, arrow.y + arrow.dy * wall, arrow.angle, arrow.move.crimsonSlash ? '#ff2358' : arrow.move.kick ? '#7ce8ff' : '#d5eeae', isBow ? arrow.visualY : undefined, !isBow || bowWall);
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

function drawArrows() {
  windArt.ground(g);
  g.save();
  g.lineCap = 'round';
  for (const target of units) {
    if (!target.bearPull) continue;
    const {src}=target.bearPull;
    const start=bowMuzzle(src,aim(src,target));
    drawBearHook({sx:start.x,sy:start.y,visualY:start.visualY,x:target.x,y:target.y-26+start.visualY},1);
  }
  for(const target of units)if(target.wallPull){
   const anchor=target.wallPull.anchor,start=bowMuzzle(target,aim(target,anchor));
   drawBearHook({sx:start.x,sy:start.y,visualY:start.visualY,x:anchor.x,y:anchor.y},1);
  }
  for (const v of bursts) if (v.trail && time - v.t < .26) drawThornTrail(v, 1 - (time - v.t) / .26);
  for (const arrow of arrows) {
    if(arrow.move.firearm)continue
    if(arrow.move.wind){windArt.projectile(g,arrow);continue}
    if(arrow.move.chip){jackpot.shot(arrow);continue}
    if(arrow.move.pokerCard){pokerManArt.drawCardProjectile(arrow);continue}
    if(arrow.move.blade){swordArt.projectile(g,arrow);continue}
    if (arrow.empowered) { drawTwinArrow(arrow); continue; }
    if (arrow.bowBasic) { drawBowBasic(arrow); continue; }
    if (arrow.move.crimsonSlash) { drawCrimsonWave(arrow); continue; }
    if (arrow.jade) { if(arrow.jade.id!==4)jadeArt.shot(arrow); continue; }
    if (arrow.vine) {
      arrow.vine.x = arrow.x;
      arrow.vine.y = arrow.y;
      drawThornTrail(arrow.vine);
      if (arrow.move.pullToDistance) continue;
    }
    const vy = arrow.visualY ?? 28;
    const px = -arrow.dy;
    const py = arrow.dx;
    if (!arrow.move.electricArrow && (arrow.move.projectileKind || arrow.move.pullToDistance || arrow.move.status)) {
      drawGroveShot(arrow);
      continue;
    }

    if (arrow.move.electricArrow) { drawElectricArrow(arrow); continue; }
    const isKnock = Boolean(arrow.move.kick);
    const isEmp = Boolean(arrow.empowered || arrow.move.pierce);
    const isHeavy = !isKnock && !isEmp && arrow.comboStep === 4;
    const isHelix = !isKnock && !isEmp && arrow.comboStep === 3;
    const glowColor = isKnock ? '#4ad4ff' : isEmp ? '#95ff3d' : isHeavy ? '#ffb72b' : isHelix ? '#75d63c' : '#3eb55e';
    const rimColor = isKnock ? '#0a526b' : isEmp ? '#1f5e24' : isHeavy ? '#8c3d08' : isHelix ? '#20521c' : '#15472a';
    const shaftColor = isKnock ? '#e8fbff' : isEmp ? '#f7ffe0' : isHeavy ? '#fff8d4' : '#f3eed1';
    const hx = arrow.x;
    const hy = arrow.y - vy;
    const tx = arrow.x - arrow.dx * (isHeavy ? 30 : isEmp ? 28 : 24);
    const ty = arrow.y - arrow.dy * (isHeavy ? 30 : isEmp ? 28 : 24) - vy;

    if (arrow.trail && arrow.trail.length > 1) {
      g.save();
      for (let t = 1; t < arrow.trail.length; t++) {
        const a0 = arrow.trail[t - 1];
        const a1 = arrow.trail[t];
        const u = t / arrow.trail.length;
        if (isHelix) {
          const w0 = Math.sin((t - 1) * 1.9 + time * 22) * 5.5;
          const w1 = Math.sin(t * 1.9 + time * 22) * 5.5;
          g.beginPath();
          g.moveTo(a0.x + px * w0, a0.y - vy + py * w0);
          g.lineTo(a1.x + px * w1, a1.y - vy + py * w1);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * 0.68;
          g.lineWidth = 6 * u;
          g.stroke();
          g.strokeStyle = '#e7ff6e';
          g.globalAlpha = u * 0.92;
          g.lineWidth = 3 * u;
          g.stroke();
        } else if (isHeavy) {
          g.beginPath();
          g.moveTo(a0.x, a0.y - vy);
          g.lineTo(a1.x, a1.y - vy);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * 0.56;
          g.lineWidth = 11 * u;
          g.stroke();
          g.strokeStyle = '#ff961f';
          g.globalAlpha = u * 0.85;
          g.lineWidth = 7 * u;
          g.stroke();
          g.strokeStyle = '#fff5b8';
          g.globalAlpha = u * 0.95;
          g.lineWidth = 3.2 * u;
          g.stroke();
        } else {
          g.beginPath();
          g.moveTo(a0.x, a0.y - vy);
          g.lineTo(a1.x, a1.y - vy);
          g.strokeStyle = rimColor;
          g.globalAlpha = u * (isKnock ? 0.72 : isEmp ? 0.68 : 0.52);
          g.lineWidth = (isKnock ? 9 : isEmp ? 8 : 5) * u;
          g.stroke();
          g.strokeStyle = glowColor;
          g.globalAlpha = u * (isKnock ? 0.94 : isEmp ? 0.92 : 0.78);
          g.lineWidth = (isKnock ? 5 : isEmp ? 4.4 : 2.6) * u;
          g.stroke();
        }
      }
      g.restore();
    }

    if (isKnock) {
      g.save();
      for (let c = 0; c < 3; c++) {
        const back = (6 + c * 9);
        const spread = (9.5 - c * 1.4);
        g.globalAlpha = 0.92 - c * 0.22;
        g.beginPath();
        g.moveTo(hx - arrow.dx * (back + 6) + px * spread, hy - arrow.dy * (back + 6) + py * spread);
        g.quadraticCurveTo(hx - arrow.dx * (back - 2), hy - arrow.dy * (back - 2), hx - arrow.dx * (back + 6) - px * spread, hy - arrow.dy * (back + 6) - py * spread);
        g.strokeStyle = rimColor;
        g.lineWidth = 4.5;
        g.stroke();
        g.strokeStyle = c === 0 ? '#e8fbff' : '#5de2ff';
        g.lineWidth = 2.4;
        g.stroke();
      }
      g.restore();
    }

    g.strokeStyle = '#293822';
    g.lineWidth = isHeavy ? 6 : isKnock || isEmp ? 5 : 4;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();
    g.strokeStyle = shaftColor;
    g.lineWidth = isHeavy ? 3.2 : isKnock || isEmp ? 2.6 : 2;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx - arrow.dx * 3, hy - arrow.dy * 3);
    g.stroke();

    const headLen = isHeavy ? 8 : isEmp ? 6 : 4;
    const headBack = isHeavy ? 10 : 7;
    const headW = isHeavy ? 6.5 : 4.5;
    g.fillStyle = glowColor;
    g.beginPath();
    g.moveTo(hx + arrow.dx * headLen, hy + arrow.dy * headLen);
    g.lineTo(hx - arrow.dx * headBack + px * headW, hy - arrow.dy * headBack + py * headW);
    g.lineTo(hx - arrow.dx * 4, hy - arrow.dy * 4);
    g.lineTo(hx - arrow.dx * headBack - px * headW, hy - arrow.dy * headBack - py * headW);
    g.closePath();
    g.fill();

    if (isEmp) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(hx + arrow.dx * 3, hy + arrow.dy * 3, 3.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    g.strokeStyle = isKnock ? '#b5f6ff' : isHeavy ? '#ffe794' : isEmp ? '#efff9e' : '#dfe7b2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(tx + arrow.dx * 5, ty + arrow.dy * 5);
    g.lineTo(tx + px * 4, ty + py * 4);
    g.moveTo(tx + arrow.dx * 5, ty + arrow.dy * 5);
    g.lineTo(tx - px * 4, ty - py * 4);
    g.stroke();
  }
  g.restore();
}

function drawBowBasic(a){
  const tier=a.comboStep-2,heavy=tier===2
  const color=['#49ffcf','#b7ff38','#ffa126'][tier]
  const length=Math.min(Math.hypot(a.x-a.sx,a.y-a.sy),72+tier*23)
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  g.scale(1,.62)
  const path=(d,fill,edge)=>{
    const p=new Path2D(d)
    if(edge){g.strokeStyle=edge;g.lineWidth=2.5;g.lineJoin='round';g.stroke(p)}
    g.fillStyle=fill;g.fill(p)
  }
  if(length>1){
    const glow=g.createLinearGradient(-length,0,-8,0)
    glow.addColorStop(0,color+'00');glow.addColorStop(1,color)
    const w=heavy?10:5
    path('M0 0 L-15 '+w+' L-'+length+' 0 L-15 '+(-w)+'Z',glow)
    for(const side of [-1,1]){
      g.beginPath()
      for(let i=0;i<=24;i++){
        const f=i/24
        const y=tier===1?Math.sin(f*10-time*32)*7:heavy?11*Math.sin(Math.PI*f):1
        g.lineTo(-f*length,side*y*Math.min(1,f*5))
      }
      g.strokeStyle=glow;g.lineWidth=heavy?3:2;g.stroke()
    }
  }
  if(heavy)g.scale(1.18,1.18)
  g.translate(-2.25,0)
  path('M-7 -1.4H-31V1.4H-7Z','#fff9df','#24312c')
  path('M-22 0L-29 -5H-37L-33 0L-37 5H-29Z',color,'#1b322b')
  path('M1 0L-16 -7L-12 0L-16 7Z',color,heavy?'#873809':'#133e33')
  path('M1 0L-15 -6L-10 0Z','#ffffeb')
  if(heavy)path('M-14 0L-21 -8L-18 0L-21 8Z','#ffe989')
  g.restore()
}

function drawElectricArrow(a){
  const length=Math.min(145,Math.hypot(a.x-a.sx,a.y-a.sy))
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  const side=a.move.hitboxHalfWidth;
  g.beginPath();g.rect(-Math.max(length+5,54),-side,Math.max(length+5,54)+1,2*side);g.clip();
  if(length>1){
    const beam=g.createLinearGradient(-length,0,0,0)
    beam.addColorStop(0,'#154aff00')
    beam.addColorStop(.74,'#008fffaa')
    beam.addColorStop(1,'#92ffff')
    g.fillStyle=beam
    g.beginPath()
    g.moveTo(-length,0)
    g.lineTo(-13,-11)
    g.lineTo(0,0)
    g.lineTo(-13,11)
    g.fill()
    for(const side of [-1,1]){
      g.save()
      g.rotate(side*.085)
      electricArc(-length*(side===1?1:.8),9,side*5+Math.floor(time*32),1.2)
      g.restore()
    }
  }
  g.lineJoin='round'
  g.translate(-4.5,0)
  const tip=new Path2D('M3 0L-24 -9 -17 -2 -37 -2 -49 -7 -42 0 -49 7 -37 2 -17 2 -24 9Z')
  g.strokeStyle='#072451'
  g.lineWidth=3
  g.stroke(tip)
  g.fillStyle='#2de6ff'
  g.fill(tip)
  g.fillStyle='#fff'
  g.fill(new Path2D('M2 0L-21 -7 -13 -1 -41 0 -13 1Z'))
  g.restore()
}

function twinColor(offset){
  return offset<0?'#57ffc2':offset>0?'#ffe766':'#d1ff89'
}

function drawTwinArrow(a){
  const len=Math.min(134,Math.hypot(a.x-a.sx,a.y-a.sy))
  const color=twinColor(a.lateral)
  g.save()
  g.translate(a.x,a.y-a.visualY)
  g.rotate(a.angle)
  if(len>2){
    const trail=g.createLinearGradient(-len,0,0,0)
    trail.addColorStop(0,color+'00')
    trail.addColorStop(.7,color+'bb')
    trail.addColorStop(1,'#ffffff')
    g.fillStyle=trail
    g.beginPath()
    g.moveTo(-len,0)
    g.lineTo(-13,-3)
    g.lineTo(0,0)
    g.lineTo(-13,3)
    g.fill()
    if(a.lateral){
      const side=Math.sign(a.lateral)
      g.beginPath()
      g.moveTo(-9,side*3)
      g.quadraticCurveTo(-len*.45,side*13,-len,side*4)
      g.strokeStyle=trail
      g.lineWidth=1.7
      g.stroke()
    }
  }
  g.translate(-3,0)
  const arrow=new Path2D('M2 0L-16 -5 -12 -1 -28 -1 -36 -4 -43 -4 -38 0 -43 4 -36 4 -28 1 -12 1 -16 5Z')
  g.strokeStyle='#122a29'
  g.lineWidth=2
  g.lineJoin='round'
  g.stroke(arrow)
  g.fillStyle=color
  g.fill(arrow)
  g.fillStyle='#ffffed'
  g.fill(new Path2D('M1 0L-15 -4 -10 -.7 -33 0Z'))
  g.restore()
}
