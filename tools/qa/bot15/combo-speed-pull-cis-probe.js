()=>{
 const rows=[],J=jungleFrontHero,check=(id,ok,actual)=>rows.push({id,ok:Boolean(ok),actual});
 function reset(hero,card,gap,reverse=false,form=null){matchMode='practice';left=topRow=0;tiles.fill(0);time=matchWall=8;bot=false;pause=false;keys={};queue=0;previewRank=0;refill=itemRefill=Infinity;loot.length=items.length=arrows.length=0;bursts=[];practiceLog=[];resetVfx();p=Object.assign(unit(2440,makeProfile(hero)),{x:2440,y:2440,inv:0,dead:Infinity});const o=Object.assign(unit(2440+gap,makeProfile(J)),{x:2440+gap,y:2440,inv:0,dead:Infinity});b=o;units=reverse?[o,p]:[p,o];profiles=units.map(q=>q.profile);if(form){p.profile.level=3;if(!chooseSkill(p,'druid_'+form+'_form'))throw Error('form');p.morphUntil=0;p.profile.level=1}if(card)p.profile.skills.push('combo');p.hp=maxHp(p);p.stamina=p.profile.heroClass.stamina;p.act=1;o.hp=maxHp(o);o.a=Math.PI;wild.reset();return [p,o]}
 function run(hz,sec,fn=()=>{}){let r=sec;while(r>1e-8){const dt=Math.min(1/hz,r);stepMatch(dt);fn();r-=dt}}
 for(const hz of [30,60,120])for(const reverse of [false,true])for(const [hero,gap,form] of [[J,75,null],[heroClasses.assassin,75,null],[heroClasses.marksman,180,null],[druidHero,130,null],[lancerHero,102,null],[druidHero,75,'bear'],[druidHero,75,'wolf']]){
  const name=form||hero.id;
  for(let i=0;i<3;i++){
   const attackGap=i===2?gap:Math.min(gap,72);let [q,o]=reset(hero,false,attackGap,reverse,form);const baseKit=basicKit(q)[i],dur=baseKit.duration,impact=baseKit.impact;q.combo=i;q.until=time+20;attack(q,0);run(hz,.85);const dmg=battleRecord(q).damage,baseGap=dist(q,o);
   [q,o]=reset(hero,true,attackGap,reverse,form);const kit=basicKit(q)[i];q.combo=i;q.until=time+20;let initial=o.x;attack(q,0);const d=q.dur,wind=kit.impact;run(hz,.85);let delta=initial-o.x;
   check([name,'speed/damage',i,hz,reverse],Math.abs(d-dur/1.12)<1e-8&&Math.abs(wind-impact/1.12)<1e-8&&dmg===battleRecord(q).damage&&dmg>0,{base:dmg,new:battleRecord(q).damage,d,dur,wind,impact,delta});
   if(i===2)check([name,'pull',hz,reverse],name==='bear'?dist(q,o)<baseGap&&dist(q,o)>=57.99&&safe(q)&&safe(o):delta>1&&delta<=36.1,{delta,finalGap:dist(q,o),baseGap,pos:o.x,damage:battleRecord(q).damage});else check([name,'not pull',i,hz,reverse],delta<.01,{delta});
  }
 }
 for(const hz of [30,60,120]){
  let [q,o]=reset(heroClasses.marksman,true,180);o.profile.skills=['resolve'];const x=o.x;q.combo=2;q.until=time+20;attack(q,0);run(hz,.85);check(['resolve',hz],Math.abs(x-o.x-25.2)<.15,x-o.x);
  [q,o]=reset(heroClasses.marksman,true,180);o.guardAngle=Math.PI;o.shield=20;let y=o.x;q.combo=2;q.until=time+20;attack(q,0);run(hz,.85);check(['shield',hz],o.x===y&&battleRecord(q).damage===0,{pull:y-o.x,dmg:battleRecord(q).damage});
  [q,o]=reset(druidHero,true,125,false,'wolf');let x0=o.x;requestSkill(q,1,0);run(hz,.75);check(['wolf E no pull',hz],o.x>=x0&&!o.comboPull,{before:x0,after:o.x});
  [q,o]=reset(lancerHero,true,72);castHeroSkill(q,0,0);run(hz,1.3);check(['lancer Q not changed',hz],battleRecord(q).damage===70&&!o.comboPull,{dmg:battleRecord(q).damage});
  [q,o]=reset(heroClasses.marksman,true,180);q.profile.skills.push('penetrator_storm_volley');castHeroSkill(q,1,0);q.combo=2;q.until=time+20;let v0=o.x;attack(q,0);run(hz,.85);check(['volley single pull',hz],v0-o.x>1&&v0-o.x<=36.1&&practiceLog.length>=2,{pull:v0-o.x,damage:battleRecord(q).damage,hits:practiceLog.length});
  [q,o]=reset(lancerHero,true,102);const origX=o.x;const success=hit(q,o,basicKit(q)[2],true,false,null,4,null,null,0,{angle:0,immuneCc:true,act:8,shield:0},q.contacts,time);run(hz,.3);check(['immune no pull',hz],success&&o.x===origX&&!o.comboPull,{x:o.x,original:origX,damage:battleRecord(q).damage});

 }
 return {total:rows.length,fail:rows.filter(r=>!r.ok),sample:rows.filter(r=>r.id[0]==='lancer'&&r.id.includes(60)&&!r.id.includes(true))};
 }
