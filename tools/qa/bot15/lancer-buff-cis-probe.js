()=>{
 const rows=[],add=(id,ok,actual)=>rows.push({id,ok:Boolean(ok),actual});
 const org=center(Math.floor(H/2)*W+Math.floor(W/2));
 function reset(coords=[[72,0]],reverse=false){time=3;bot=false;pause=false;queue=0;left=topRow=0;tiles.fill(0);arrows.length=0;practiceLog=[];p=unit(org.x,makeProfile(lancerHero));p.y=org.y;p.inv=0;const ts=coords.map(([dx,dy])=>{const a=unit(org.x+dx,makeProfile(heroClasses.frontliner));a.y=org.y+dy;a.inv=0;return a});units=reverse?[...ts,p]:[p,...ts];return ts}
 function adv(secs,hz,fn=()=>{}){let l=secs;while(l>1e-8){const d=Math.min(l,1/hz);time+=d;stepCombatFrame(d);fn();l-=d}}
 for(const hz of [30,60,90,120,144])for(const reverse of [false,true]){
   let [o]=reset(undefined,reverse);castHeroSkill(p,0,0);adv(1.45,hz);add(['Q',hz,reverse],battleRecord(p).damage===49,battleRecord(p).damage);
   [o]=reset(undefined,reverse);p.profile.skills=['lance_flurry'];castHeroSkill(p,0,0);adv(1.45,hz);add(['Q core',hz,reverse],battleRecord(p).damage===57,battleRecord(p).damage);
   for(let i=0;i<3;i++){[o]=reset(undefined,reverse);p.combo=i;p.until=10;attack(p,0);adv(.46,hz);add(['basic',hz,reverse,i],battleRecord(p).damage===[18,19,26][i],battleRecord(p).damage)}
   const ts=reset([[70,40],[145,-40],[220,40],[295,-40]],reverse),hp=ts.map(x=>x.hp);castHeroSkill(p,1,0);const m=p.activeMove;const seen=new Map();adv(2.1,hz,()=>{for(let i=0;i<ts.length;i++)if(ts[i].hp<hp[i]&&!seen.has(i))seen.set(i,{act:ts[i].act,delta:hp[i]-ts[i].hp})});const arr=[...seen.values()];add(['E cap',hz,reverse],arr.length===4&&arr.every(x=>x.delta===28)&&arr.filter(x=>x.act===7).length===3&&m.rideKnockups===3,{seen:[...seen],cap:m.rideKnockups,move:p.x-org.x});
   adv(.45,hz);p.profile.skillReady[1]=0;p.x=org.x;p.y=org.y;for(let i=0;i<ts.length;i++){ts[i].hp=hp[i];ts[i].x=org.x+70+i*75;ts[i].y=org.y+(i%2?-40:40);ts[i].inv=0;action(ts[i],1,0,0)};castHeroSkill(p,1,0);let m2=p.activeMove;add(['recast reset',hz,reverse],m2!==m&&m2.rideKnockups===0,m2?.rideKnockups);adv(2.1,hz);add(['recast cap',hz,reverse],m2.rideKnockups===3,m2.rideKnockups);
   [o]=reset([[210,0]],reverse);tiles[cell(p)+2]=6;castHeroSkill(p,1,0);const mw=p.activeMove;adv(2.1,hz);add(['wall',hz,reverse],o.hp===maxHp(o)&&mw.rideKnockups===0,{hp:o.hp,cap:mw.rideKnockups});
 }
 return {total:rows.length,fail:rows.filter(r=>!r.ok),sample:rows.filter(r=>r.id[0]==='E cap')};
 }
