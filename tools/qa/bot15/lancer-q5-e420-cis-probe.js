()=>{
 const contactSounds=[];const originalSound=lancerArt.sound;lancerArt.sound=(q,name)=>{if(name==='contact')contactSounds.push({q,name,t:time});return originalSound(q,name)};const rows=[],add=(id,ok,actual)=>rows.push({id,ok:Boolean(ok),actual});
 const org=center(Math.floor(H/2)*W+Math.floor(W/2));
 function reset(coords=[[72,0]],reverse=false){contactSounds.length=0;time=3;bot=false;pause=false;queue=0;left=topRow=0;tiles.fill(0);arrows.length=0;practiceLog=[];p=unit(org.x,makeProfile(lancerHero));p.y=org.y;p.inv=0;const ts=coords.map(([dx,dy])=>{const a=unit(org.x+dx,makeProfile(heroClasses.frontliner));a.y=org.y+dy;a.inv=0;return a});units=reverse?[...ts,p]:[p,...ts];return ts}
 function adv(secs,hz,fn=()=>{}){let l=secs;while(l>1e-8){const d=Math.min(l,1/hz);time+=d;stepCombatFrame(d);fn();l-=d}}
 for(const hz of [30,60,90,120,144])for(const reverse of [false,true]){
   let [o]=reset(undefined,reverse);castHeroSkill(p,0,0);adv(1.45,hz);add(['Q',hz,reverse],battleRecord(p).damage===70&&practiceLog.length===5,{total:battleRecord(p).damage,hits:practiceLog.length});
   [o]=reset(undefined,reverse);p.profile.skills=['lance_flurry'];castHeroSkill(p,0,0);adv(1.45,hz);add(['Q core',hz,reverse],battleRecord(p).damage===84&&practiceLog.length===5,{total:battleRecord(p).damage,hits:practiceLog.length});
   [o]=reset([[116,0]],reverse);castHeroSkill(p,0,0);adv(1.45,hz);add(['Q new range inside',hz,reverse],battleRecord(p).damage===70,battleRecord(p).damage);
   [o]=reset([[122,0]],reverse);castHeroSkill(p,0,0);adv(1.45,hz);add(['Q new range outside',hz,reverse],battleRecord(p).damage===0,battleRecord(p).damage);

   for(let i=0;i<3;i++){[o]=reset(undefined,reverse);p.combo=i;p.until=10;attack(p,0);adv(.46,hz);add(['basic',hz,reverse,i],battleRecord(p).damage===[18,19,26][i],battleRecord(p).damage)}
   const ts=reset([[70,40],[145,-40],[220,40],[295,-40]],reverse),hp=ts.map(x=>x.hp);castHeroSkill(p,1,0);const m=p.activeMove;adv(2.1,hz);const arr=ts.map((x,i)=>({damage:hp[i]-x.hp,knocks:m.rideKnockups.get(x)||0}));add(['E four independent',hz,reverse],arr.every(x=>x.damage===28&&x.knocks>=1&&x.knocks<=3)&&Math.abs(p.x-org.x-420)<.01,{arr,move:p.x-org.x});
   [o]=reset([[50,0]],reverse);let ohp=o.hp;castHeroSkill(p,1,0);let m2=p.activeMove;adv(2.1,hz);add(['E single 3 consecutive',hz,reverse],m2.rideKnockups.get(o)===3&&ohp-o.hp===28&&contactSounds.length===3,{knocks:m2.rideKnockups.get(o),damage:ohp-o.hp,sounds:contactSounds.length,move:p.x-org.x});
   adv(.45,hz);p.profile.skillReady[1]=0;p.x=org.x;p.y=org.y;o.hp=ohp;o.x=org.x+50;o.y=org.y;o.inv=0;action(o,1,0,0);castHeroSkill(p,1,0);let m3=p.activeMove;add(['recast reset',hz,reverse],m3!==m2&&!m3.rideKnockups.has(o),m3?.rideKnockups.get(o)||0);adv(2.1,hz);add(['recast three',hz,reverse],m3.rideKnockups.get(o)===3&&ohp-o.hp===28,{knocks:m3.rideKnockups.get(o),damage:ohp-o.hp});
   [o]=reset([[600,0]],reverse);castHeroSkill(p,1,0);const rt=p.activeMove;add(['E cooldown',hz,reverse],Math.abs(p.profile.skillReady[1]-(time+16))<1e-6,p.profile.skillReady[1]-time);adv(.34,hz);add(['E before mount',hz,reverse],Math.abs(p.x-org.x)<1e-6&&!controlImmuneAt(p,time),{pos:p.x-org.x,immune:controlImmuneAt(p,time)});adv(.08,hz);add(['E quicker start',hz,reverse],p.x>org.x&&controlImmuneAt(p,time),{pos:p.x-org.x,immune:controlImmuneAt(p,time)});[o]=reset([[600,0]],reverse);p.profile.skills=['lance_horse'];castHeroSkill(p,1,0);add(['E core cooldown',hz,reverse],Math.abs(p.profile.skillReady[1]-(time+13))<1e-6,p.profile.skillReady[1]-time);
   [o]=reset([[210,0]],reverse);tiles[cell(p)+2]=6;castHeroSkill(p,1,0);const mw=p.activeMove;adv(2.1,hz);add(['wall',hz,reverse],o.hp===maxHp(o)&&!mw.rideKnockups.has(o),{hp:o.hp,cap:mw.rideKnockups.get(o)||0});
   [o]=reset([[50,0]],reverse);o.shield=20;o.guardAngle=Math.PI;castHeroSkill(p,1,0);const ms=p.activeMove;adv(2.1,hz);add(['shield',hz,reverse],o.hp===maxHp(o)&&!ms.rideKnockups.has(o),{hp:o.hp,cap:ms.rideKnockups.get(o)||0});
   [o]=reset([[190,0]],reverse);o.profile=makeProfile(lancerHero);o.hp=maxHp(o);castHeroSkill(p,1,0);castHeroSkill(o,1,Math.PI);const mp=p.activeMove,mo=o.activeMove;adv(1.5,hz);add(['mounted immune duel',hz,reverse],p.hp===84&&o.hp===84&&!mp.rideKnockups.has(o)&&!mo.rideKnockups.has(p),{hp:[p.hp,o.hp],cap:[mp.rideKnockups.get(o)||0,mo.rideKnockups.get(p)||0]});

 }
 for(const index of [0,1]){reset([[50,0]]);castHeroSkill(p,index,0);try{for(let n=0;n<12;n++){adv(.15,60);resetCanvasFrame();world();drawArrows();drawAirVfx();wild.overlay();g.restore()}add(['render actual action',index],true,'12 frames')}catch(e){add(['render actual action',index],false,String(e))}}
 return {total:rows.length,fail:rows.filter(r=>!r.ok),sample:rows.filter(r=>r.id[0].startsWith('E '))};
 }
