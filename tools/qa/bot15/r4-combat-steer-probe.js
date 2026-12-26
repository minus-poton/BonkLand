()=>{
 cancelAnimationFrame(matchFrame);
 const rows=[],J=heroClasses.frontliner,D=druidHero;
 const close=(a,b,e=1e-6)=>Math.abs(a-b)<e;
 for(const skill of ['spin','stomp'])for(const fps of [30,60,144])for(const path of ['open','closerHidden','onlyHidden','onlyDecoy','wall','noRival','farOff','visibleRival','incidental','playerIdle','playerMove']){
  resetGame();cancelAnimationFrame(matchFrame);matchMode='practice';time=matchWall=30;pause=false;bot=true;left=topRow=0;tiles.fill(0);keys={};queue=0;previewRank=0;
  const pap=unit(0,makeProfile(J)),a=unit(0,makeProfile(skill==='spin'?J:D)),v=unit(0,makeProfile(J)),h=unit(0,makeProfile(J));
  units=[pap,a,v,h];profiles=units.map(u=>u.profile);p=pap;b=a;pap.hp=0;Object.assign(a,{x:3240,y:1960,a:0,inv:0});
  if(skill==='stomp'){a.profile.level=6;chooseSkill(a,'druid_bear_form');a.hp=maxHp(a)}
  if(path.startsWith('player')){p=a;b=v;if(path==='playerMove')keys.KeyD=true;}
  Object.assign(v,{x:a.x+230,y:a.y,inv:0});Object.assign(h,{x:a.x,y:a.y+168,inv:0});
  if(['onlyHidden','onlyDecoy','noRival','wall'].includes(path))v.hp=0;
  if(['open','noRival','farOff','playerIdle','playerMove'].includes(path))h.hp=0;
  if(path==='onlyDecoy')h.disguise=true;
  if(['onlyHidden','closerHidden'].includes(path))tiles[cell(h)]=5;
  if(path==='wall')tiles[cell({x:a.x,y:a.y+80})]=6;
  if(path==='farOff')v.x=a.x+500;
  if(path==='incidental'){h.y=a.y+65;tiles[cell(h)]=5;v.hp=0}
  const m=skill==='spin'?J.skills[1]:druidHero.forms.bear.skills[1];
  action(a,m.act,m.duration,0);a.activeMove=m;a.t=skill==='spin'?.35:path==='incidental'?.74:.1;
  const x0=a.x,y0=a.y,h0=h.hp;for(let i=0;i<Math.max(1,Math.floor(.14*fps));i++){time+=1/fps;step(a,v,1/fps)}
  const x=a.x-x0,y=a.y-y0,dr=dist(a,{x:x0,y:y0});
  const yesX=['open','closerHidden','playerMove'].includes(path);
  const ok=path==='visibleRival'?close(x,0)&&y>0:path==='incidental'?h.hp<h0&&close(dr,0):yesX?x>0&&close(y,0):close(dr,0);
  rows.push({skill,fps,path,x,y,dealt:h0-h.hp,ok});
 }
 return {rows,fail:rows.filter(r=>!r.ok)}
}
