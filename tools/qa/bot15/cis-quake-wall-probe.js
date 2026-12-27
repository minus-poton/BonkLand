()=>{
 cancelAnimationFrame(matchFrame);const rows=[],check=(id,ok,info)=>rows.push({id,ok:Boolean(ok),info})
 function reset(hz,zone,wide,large){
  time=matchWall=20;left=topRow=0;tiles.fill(0);matchMode='practice';bot=false;pause=false;keys={};queue=0;previewRank=0
  items.length=loot.length=arrows.length=quakeZones.length=poisonSeeds.length=0;refill=itemRefill=Infinity;bursts=[];resetVfx()
  p=unit(0,makeProfile(jungleFrontHero));b=unit(0,makeProfile(jungleFrontHero));units=[p,b];profiles=[p.profile,b.profile]
  p.profile.level=b.profile.level=15
  if(zone)chooseSkill(p,'jungle_quake_zone')
  if(wide)chooseSkill(p,'jungle_quake_wide')
  if(large){p.large=time+4;p.launched=new Set();p.profile.kills=8;p.profile.deaths=1}
  p.hp=maxHp(p);b.hp=maxHp(b);p.inv=b.inv=0;wild.reset()
  return p.profile.heroClass.skills[0]
 }
 for(const hz of [30,60,90,120,144])for(const zone of [false,true])for(const wide of [false,true])for(const large of [false,true])for(const sign of [-1,1])for(const test of ['open','full','graze','tangent','near-open','near-block','range-in','range-out','arc-in','arc-out']){
  const m=reset(hz,zone,wide,large),radius=m.range*1.78*(wide?1.25:1)*bodyScale(p)
  let sx=2322,sy=2438,tx=2442,ty=2558,a=null
  if(test==='near-open')ty+=.00001
  if(test==='near-block')ty-=.00001
  if(test==='full'){sx=2360;sy=2440;tx=2520;ty=2440}
  if(test==='graze'){sx=2250;sy=2355;tx=2400;ty=2515}
  if(test==='range-in'||test==='range-out'){sx=2260;sy=2300;tx=sx+radius+(test==='range-in'?-.001:.001);ty=sy}
  if(test==='arc-in'||test==='arc-out'){sx=2260;sy=2300;a=0;tx=sx+150*Math.cos(m.arc+(test==='arc-in'?-.001:.001));ty=sy+150*Math.sin(m.arc+(test==='arc-in'?-.001:.001))}
  if(sign<0){sx=4880-sx;tx=4880-tx;if(a!==null)a=Math.PI-a}
  Object.assign(p,{x:sx,y:sy});Object.assign(b,{x:tx,y:ty})
  if(!['open','range-in','range-out','arc-in','arc-out'].includes(test))tiles[30*W+30]=6
  if(a===null)a=aim(p,b)
  const expected=['open','tangent','near-open','range-in','arc-in'].includes(test),hp=b.hp,cast=castHeroSkill(p,0,a)
  const fresh={x:sx,y:sy,radius,arc:m.arc,angle:a},foot=quakeZoneContains(fresh,b)
  for(let j=0;j<Math.ceil(hz*.38);j++)stepMatch(1/hz)
  const damaged=hp>b.hp,z=quakeZones[0],slowed=quakeWalkFactor(b,0)<1
  const stable=p.x===sx&&p.y===sy&&b.x===tx&&b.y===ty
  check([hz,zone,wide,large,sign,test].join('/'),cast&&stable&&foot===expected&&damaged===expected&&Boolean(z)===zone&&slowed===(zone&&expected)&&(!expected||b.stunUntil>time),{cast,stable,foot,expected,damaged,loss:hp-b.hp,slow:slowed,radius})
 }
 for(const hz of [30,60,120])for(const sign of [-1,1])for(const blocked of [false,true]){
  const m=reset(hz,true,true,false)
  const sx=sign>0?2322:2558,sy=2438,tx=sign>0?2442:2438,ty=2557.99999
  Object.assign(p,{x:sx,y:sy});Object.assign(b,{x:1700,y:1700})
  matchMode='ffa';wild.reset();const tree=wild.targets().find(o=>o.id==='fruit-tree')
  if(!tree){check('tree spawn',false,null);continue}
  for(const o of wild.targets())Object.assign(o,{x:7000,y:5000})
  Object.assign(tree,{x:tx,y:ty})
  const bomb={x:tx,y:ty,kind:3,air:true,age:0,flight:.85,angle:0,speed:0,owner:b}
  items.length=0;items.push(bomb)
  if(blocked)tiles[30*W+30]=6
  const hp=tree.hp,cast=castHeroSkill(p,0,aim(p,bomb))
  for(let j=0;j<Math.ceil(hz*.38);j++)stepMatch(1/hz)
  check(['objects',hz,sign,blocked].join('/'),cast&&(tree.hp<hp)===!blocked&&(bomb.owner===p)===!blocked,{cast,hp,after:tree.hp,bomb:bomb.owner===p,path:quakeZoneContains({x:sx,y:sy,angle:aim({x:sx,y:sy},{x:tx,y:ty}),arc:m.arc,radius:m.range*1.78*1.25},{x:tx,y:ty})})
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
