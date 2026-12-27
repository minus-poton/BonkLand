()=>{
const out=[]
const prog=t=>{const u=clamp((t-.64)/1.46,0,1);return 320*u*u*(2-u)}
for(const hz of [30,60,90,120,144])for(const reverse of [false,true])for(const d of [-.001,0,.001]){
 matchMode='practice';time=matchWall=3;pause=false;bot=false;left=topRow=0;tiles.fill(0);queue=0;keys={};items.length=loot.length=arrows.length=0;
 const pos=center(Math.floor(H/2)*W+Math.floor(W/2))
 p=Object.assign(unit(pos.x,makeProfile(lancerHero)),pos)
 b=Object.assign(unit(pos.x+600,makeProfile(jungleFrontHero)),{y:pos.y})
 units=reverse?[b,p]:[p,b];profiles=units.map(x=>x.profile);wild.reset();
 castHeroSkill(p,1,0)
 const adv=(sec)=>{for(let rem=sec;rem>1e-10;){let dt=Math.min(rem,1/hz);time+=dt;stepCombatFrame(dt);rem-=dt}}
 adv(.85)
 const off=.003,px=p.x,contact=prog(p.t+off)-prog(p.t)
 b.x=p.x+58+contact;b.y=p.y;b.hp=10;p.hp=10
 attack(b,Math.PI);b.t=basicKit(b)[0].impact-(off+d)
 adv(1/hz)
 const ko=[p.profile.kills,b.profile.kills],expect=[+(d>=0),+(d<=0)];out.push({hz,reverse,d,ko,expect,ok:ko.every((x,i)=>x===expect[i]),gap:contact,px:p.x-px})
}
return {rows:out,fail:out.filter(v=>!v.ok)}
}
