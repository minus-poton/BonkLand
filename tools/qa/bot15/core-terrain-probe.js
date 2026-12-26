()=>{
const rows=[],J=jungleFrontHero,check=(id,ok,actual={})=>rows.push({id,ok:!!ok,actual});
function reset(hero,picks=[],lv=15,n=3){
 matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;poisonSeeds.length=quakeZones.length=0;bursts=[];resetVfx();
 units=Array.from({length:n},(_,i)=>Object.assign(unit(2440+800*i,makeProfile(i?J:hero)),{y:2440,inv:0,lastCombat:time,dead:Infinity}));p=units[0];b=units[1];profiles=units.map(q=>q.profile);p.profile.level=lv;
 for(const id of picks)if(!chooseSkill(p,id))throw Error('illegal '+id);
 p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina;p.morphUntil=0;action(p,1,0,0);
 for(const o of units.slice(1)){o.profile.level=15;o.hp=maxHp(o);o.a=Math.PI}
 wild.reset();return units
}
const run=(fps,seconds,fn)=>{for(let k=0;k<Math.round(fps*seconds);k++){stepMatch(1/fps);if(fn)fn(k);if(k%8===0)resetVfx()}};
for(const fps of [30,60,90,120,144])for(const mode of ['base','wide','size','hit','block','interrupted','nocard','multi','trade']){
 const picks=mode==='nocard'?[]:['jungle_quake_zone'];if(mode==='wide')picks.push('jungle_quake_wide');
 const [q,o,z]=reset(J,picks);let x=q.x,y=q.y,before=o.hp;
 if(mode==='size'){q.large=time+4;q.launched=new Set();q.profile.kills=8;q.profile.deaths=1}
 if(mode==='hit'||mode==='trade')o.x=q.x+65;
 if(mode==='block'){tiles[Math.floor(q.y/T)*W+Math.floor((q.x+40)/T)]=6;o.x=q.x+140}
 if(mode==='multi'){o.x=q.x+100;z.x=q.x+100;z.y=q.y+80}
 requestSkill(q,0,0);
 if(mode==='trade'){const m=basicKit(o)[0];action(o,2,m.duration,Math.PI);o.t=m.impact-q.activeMove.impact;}
 if(mode==='interrupted'){run(fps,.16);action(q,6,.35,0);q.v=0;q.dir=0;}
 run(fps,.8);
 const v=quakeZones[0],must=!['interrupted','nocard'].includes(mode);
 let ok=Boolean(v)===must&&quakeZones.length===+must;
 if(v)ok&&=Math.abs(v.at-8.36)<.041&&Math.abs(v.expiresAt-v.at-2)<1e-8&&v.owner===q.profile&&v.x===x&&v.y===y&&Math.abs(v.radius-108*1.78*(mode==='wide'?1.25:1)*(mode==='size'?2.16:1))<1e-5;
 if(mode==='block'&&v)ok&&=!quakeZoneContains(v,o);
 if(mode==='hit'||mode==='multi')ok&&=before>o.hp;
 check('quake cast '+mode+' '+fps,ok,{zones:quakeZones.length,v,damage:before-o.hp});
}
for(const mode of ['inside','outside','edge','behind','arcOutside','wall','bo','owner','other','overlap','partialExpiry']){
 const [q,o,z]=reset(J,['jungle_quake_zone']);requestSkill(q,0,0);run(60,.41);
 const v=quakeZones[0],r=v.radius;
 o.x=v.x+70;o.y=v.y;
 if(mode==='outside')o.x=v.x+r+.01;
 if(mode==='edge')o.x=v.x+r-.001;
 if(mode==='behind')o.x=v.x-80;
 if(mode==='arcOutside'){o.x=v.x+30;o.y=v.y+120}
 if(mode==='wall'){o.x=v.x+130;tiles[Math.floor(v.y/T)*W+Math.floor((v.x+40)/T)]=6}
 if(mode==='bo'){left=31;o.x=v.x+120}
 if(mode==='other'){o.x=v.x+70;o.y=v.y;z.x=v.x+70;z.y=v.y+60}
 if(mode==='overlap')quakeZones.push({...v,owner:z.profile});
 const target=mode==='owner'?q:o;
 if(mode==='partialExpiry')time=v.expiresAt+.01;
 const factor=quakeWalkFactor(target,0,mode==='partialExpiry'?.02:0);
 const expected=mode==='partialExpiry'?.85:['inside','edge','other','overlap'].includes(mode)?.7:1;
 check('quake factor '+mode,Math.abs(factor-expected)<1e-8,{factor,expected});
}
for(const fps of [30,60,120])for(const mode of ['walk','dash','spin','knock','expire']){
 const [q,o]=reset(J,['jungle_quake_zone']);requestSkill(q,0,0);run(fps,.41);
 const v=quakeZones[0];o.x=v.x+80;o.y=v.y;o.profile.skills=[];p=o;b=q;bot=false;action(o,1,0,0);let initial=o.x;
 if(mode==='walk'){keys={KeyD:true};run(fps,.20)}
 if(mode==='dash'){action(o,5,.27,0);run(fps,.20)}
 if(mode==='spin'){requestSkill(o,1,0);keys={KeyD:true};run(fps,.20)}
 if(mode==='knock'){action(o,6,.29,0);o.dir=0;o.v=105;run(fps,.20)}
 if(mode==='expire'){time=v.expiresAt+.1;keys={KeyD:true};run(fps,.20)}
 const dist0=o.x-initial;
 let expected=mode==='walk'?140*.7*.20:mode==='expire'?140*.20:null;
 if(expected===null){const old=dist0;quakeZones.length=0;o.x=initial;o.y=v.y;keys={};action(o,1,0,0);o.profile.skillReady=[0,0];
  if(mode==='dash'){action(o,5,.27,0);run(fps,.20)}
  if(mode==='spin'){requestSkill(o,1,0);keys={KeyD:true};run(fps,.20)}
  if(mode==='knock'){action(o,6,.29,0);o.dir=0;o.v=105;run(fps,.20)}
  expected=o.x-initial;check('forced equiv '+mode+' '+fps,Math.abs(old-expected)<.01,{old,expected});
 }else check('walk distance '+mode+' '+fps,Math.abs(dist0-expected)<.02,{actual:dist0,expected})
}
for(const fps of [30,60,90,120,144])for(const mode of ['bush','plain','stale','morph','leave','enter','wall','border','lateBody','hiddenBody','S4bush','S4plain','queued-leaves','queued-stays','nocard']){
 const picks=['druid_wolf_form',...(mode==='nocard'?[]:['druid_wolf_ambush']),...(mode.startsWith('S4')?['druid_wolf_hunt']:[])];
 const [q,o,z]=reset(druidHero,picks);
 if(mode==='queued-leaves')q.x=2472;
 if(['bush','leave','wall','border','lateBody','hiddenBody','S4bush','queued-leaves','queued-stays','nocard'].includes(mode))tiles[cell(q)]=5;
 if(mode==='stale')q.inBush=true;
 if(mode==='morph')q.disguise=true;
 if(mode==='enter')tiles[cell({x:q.x+80,y:q.y})]=5;
 if(mode==='wall')tiles[cell({x:q.x+200,y:q.y})]=6;
 if(mode==='border'){left=31;q.x=(W-left)*T-150;q.y=3400;tiles[cell(q)]=5}
 if(mode==='lateBody'||mode==='hiddenBody'){o.x=q.x+280;o.y=q.y;o.hp=285;if(mode==='hiddenBody')tiles[cell(o)]=5}
 let originalCd=0;
 if(mode.startsWith('S4')){q.wolfHuntUntil=time+3;q.profile.skillReady[1]=time+10;originalCd=q.profile.skillReady[1]}
 const x=q.x,y=q.y;
 if(mode.startsWith('queued')){attack(q,0);requestSkill(q,1,0,true);}
 else requestSkill(q,1,0);
 let snapshot=q.activeMove?.dashRange,rangeSeen=snapshot,travelTime=0,unsafe=false,hit=false,hp=o.hp,dashStart=snapshot?x:null;
 run(fps,.85,()=>{if(q.activeMove?.dashRange){rangeSeen=q.activeMove.dashRange;travelTime+=1/fps;if(dashStart===null)dashStart=q.x-q.dashDistance}if(q.act!==1)unsafe||=!safe(q);hit||=o.hp<hp;});
 const distance=q.x-(dashStart??x);
 const wide=['bush','leave','wall','border','lateBody','hiddenBody','S4bush','queued-stays'].includes(mode);
 let ok=rangeSeen===(wide?300:160)&&!unsafe&&distance<=(wide?300:160)+.05;
 if(!['wall','border','lateBody','hiddenBody'].includes(mode))ok&&=Math.abs(distance-(wide?300:160))<.01&&Math.abs(travelTime-(wide?300:160)/640)<=2/fps+1e-9;
 if(mode==='wall')ok&&=distance<200&&safe(q);
 if(mode==='border')ok&&=distance<150&&safe(q);
 if(mode==='lateBody'||mode==='hiddenBody')ok&&=hit&&distance<300;
 if(mode.startsWith('S4'))ok&&=q.profile.skillReady[1]===originalCd&&!wolfHuntCharge(q);
 if(mode.startsWith('queued'))ok&&=(tiles[cell({x:dashStart,y})]===5)===(mode==='queued-stays');
 check('wolf '+mode+' '+fps,ok,{distance,rangeSeen,snapshot,travelTime,hit,unsafe,cd:q.profile.skillReady[1]});
}
for(const turn of [0,1,2,3,4,5,6,7])for(const mode of ['open','wall','bo']){
 const [q,o]=reset(J,['jungle_quake_zone','jungle_quake_wide']);const a=turn*Math.PI/4;
 if(mode==='bo'){left=30;topRow=16;q.x=(W-left)*T-80;q.y=(H-topRow)*T-80}
 if(mode==='wall'){const col=Math.floor((q.x+130*Math.cos(a))/T),row=Math.floor((q.y+130*Math.sin(a))/T);tiles[row*W+col]=6}
 requestSkill(q,0,a);run(60,.42);const z=quakeZones[0],old=g.getTransform();g.setTransform(1,0,0,1,0,0);
 const path=quakeZoneOutline(z),again=quakeZoneOutline(z);let samples=0,mismatch=0,farMismatch=0;
 for(let dx=-240;dx<=240;dx+=16)for(let dy=-240;dy<=240;dy+=16){
  const point={x:z.x+dx,y:z.y+dy},actual=quakeZoneContains(z,point),shown=g.isPointInPath(path,point.x,point.y);samples++;
  if(actual!==shown){
   mismatch++;const r=dist(z,point),bearing=aim(z,point),angle=Math.atan2(Math.sin(bearing-z.angle),Math.cos(bearing-z.angle)),edge=quakeZoneReach(z,bearing);
   if(Math.abs(r-edge)>2&&Math.abs(Math.abs(angle)-z.arc)*r>2&&r>2)farMismatch++;
  }
 }
 g.setTransform(old);
 check('quake render clip '+mode+' '+turn,path===again&&farMismatch===0,{samples,mismatch,farMismatch,cache:path===again});
}
for(const fps of [30,60,120]){
 const [q,o]=reset(J,['jungle_quake_zone']);requestSkill(q,0,0);run(fps,.4);const z=quakeZones[0];
 o.x=z.x+z.radius-10;o.y=z.y;p=o;b=q;keys={KeyD:true};const start=o.x;run(fps,.3);
 const walked=o.x-start;check('quake exit '+fps,walked>140*.7*.3&&walked<140*.3&&quakeWalkFactor(o,0)===1,{walked});
 q.hp=0;action(q,7,.76,0);check('quake persists after impact owner death '+fps,quakeZones.length===1,quakeZones.length);
 time=z.expiresAt;pruneQuakeZones();check('quake expiry '+fps,quakeZones.length===0,quakeZones.length);
 const [u,v]=reset(druidHero,['druid_wolf_form','druid_wolf_ambush']);tiles[cell(u)]=5;v.x=u.x+280;v.y=u.y;
 const cast=botCast(u,{near:1},v,280,0),range=u.activeMove?.dashRange;
 check('S5 bot visible '+fps,cast&&range===300,{cast,range});
 const [w,h]=reset(druidHero,['druid_wolf_form','druid_wolf_ambush']);tiles[cell(w)]=5;h.x=w.x+280;h.y=w.y;tiles[cell(h)]=5;
 const blocked=botCast(w,{near:1},h,280,0);check('S5 bot hidden '+fps,!blocked,{blocked});
}
for(const fps of [30,60,120])for(const secondBush of [false,true]){
 const [q,o,z]=reset(druidHero,['druid_wolf_form','druid_wolf_ambush','druid_wolf_hunt']);
 o.x=q.x+(secondBush?130:270);o.y=q.y;o.hp=8;
 if(secondBush)tiles[cell({x:q.x+80,y:q.y})]=5;
 else tiles[cell(q)]=5;
 requestSkill(q,1,0);run(fps,.84);
 const at=q.x,cd=q.profile.skillReady[1],charge=wolfHuntCharge(q),actualBush=tiles[cell(q)]===5;
 requestSkill(q,1,Math.PI);const range=q.activeMove?.dashRange,extra=q.wolfRushExtra;run(fps,.65);
 check('S4 legitimate second cast '+secondBush+' '+fps,charge&&actualBush===secondBush&&range===(secondBush?300:160)&&extra&&Math.abs(at-q.x-range)<.01&&q.profile.skillReady[1]===cd&&!wolfHuntCharge(q),{charge,actualBush,range,extra,distance:at-q.x,cd,qCd:q.profile.skillReady[1]});
}
return {rows,fail:rows.filter(v=>!v.ok)}
}
