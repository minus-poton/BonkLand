()=>{
 cancelAnimationFrame(matchFrame);if(typeof catchupJob!=='undefined'&&catchupJob!==null){clearTimeout(catchupJob);catchupJob=null}
 time=matchWall=20;ready=true;matchMode='ffa';pause=false;bot=false;queue=0;keys={};left=topRow=0;tiles.fill(0);arrows.length=poisonSeeds.length=quakeZones.length=0;items=[];loot.length=0;bursts=[];refill=itemRefill=99999;
 const q=unit(400,makeProfile(jackpotHero));q.y=430;q.a=0;q.inv=0;
 p=q;b=unit(470,makeProfile(heroClasses.frontliner));b.y=q.y;b.inv=0;units=[q,b];profiles=units.map(u=>u.profile);wild.reset();for(const o of wild.targets())Object.assign(o,{x:3500,y:3500,ready:99999,until:99999});
 q.held='morph-charm';wild.use(q,0);
 const targetCount=wild.targets().length,fruits=wild.targets().filter(o=>o.id==='fruit-tree').reduce((n,o)=>n+o.fruit.length,0);
 c.width=1200;c.height=800;g.setTransform(1,0,0,1,0,0);
 const area={x:190,y:150,w:420,h:330};
 function shot(drawer){
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);drawer();const i=g.getImageData(area.x,area.y,area.w,area.h),d=i.data;g.restore();
  let alpha=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,red=0,hash=2166136261;
  for(let y=0;y<area.h;y++)for(let x=0;x<area.w;x++){const j=(y*area.w+x)*4;for(let k=0;k<4;k++)hash=Math.imul(hash^d[j+k],16777619)>>>0;if(d[j+3]){alpha++;minX=Math.min(minX,x+area.x);minY=Math.min(minY,y+area.y);maxX=Math.max(maxX,x+area.x);maxY=Math.max(maxY,y+area.y)}if(d[j]===255&&d[j+1]===98&&d[j+2]===80&&d[j+3]===255)red++}
  const seg=[-32,1,34].map(off=>Array.from(g.getImageData(q.x+off,q.y-224+1,1,1).data));
  return {pixels:d,summary:{alpha,bounds:[minX,minY,maxX,maxY],red,hash,segments:seg}};
 }
 function delta(a,b){let diff=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])diff++;return diff}
 const rows=[];
 for(const t of [20,20.37,22.19])for(const hp of [1,maxHp(q)]){
  time=t;q.hp=hp;q.profile.kills=hp===1?20:0;q.profile.deaths=0;
  const pBefore={hp:q.hp,disguise:q.disguise,held:q.held,scale:bodyScale(q),x:q.x,y:q.y,act:q.act,visible:visible(q,b),targetCount:wild.targets().length};
  const genuine=shot(()=>FruitTree.draw(g,FruitTree.create(q.x,q.y),time));
  const fake=shot(()=>draw(q));
  const projected=shot(()=>jackpot.disguise({x:q.x,y:q.y,kind:'tree-disguise',since:t}));
  const pAfter={hp:q.hp,disguise:q.disguise,held:q.held,scale:bodyScale(q),x:q.x,y:q.y,act:q.act,visible:visible(q,b),targetCount:wild.targets().length};
  rows.push({t,hp,scale:bodyScale(q),genuine:genuine.summary,fake:fake.summary,projection:projected.summary,differentPixels:delta(genuine.pixels,fake.pixels),projectionDifferentPixels:delta(genuine.pixels,projected.pixels),unchanged:JSON.stringify(pBefore)===JSON.stringify(pAfter)});
 }
 time=24;q.profile.kills=0;q.hp=maxHp(q);q.inv=0;q.a=0;const hp=q.hp,x0=q.x;
 shift(q,0,10);const moved={distance:q.x-x0,disguise:q.disguise};
 const first=hit(b,q,{damage:13,exact:true,kick:0},false,true);
 const state1={result:first,hp:q.hp,disguise:q.disguise,visible:visible(q,b)};
 q.inv=0;const second=hit(b,q,{damage:13,exact:true,kick:0},false,true);
 const state2={result:second,hp:q.hp,disguise:q.disguise};
 action(q,1,0,0);q.held='morph-charm';wild.use(q,0);attack(q,0);
 const gameplay={initialHp:hp,moved,state1,state2,attackReveals:!q.disguise,actorCountStable:targetCount===wild.targets().length,fruitsStable:fruits===wild.targets().filter(o=>o.id==='fruit-tree').reduce((n,o)=>n+o.fruit.length,0)};
 return {rows,gameplay};
}
