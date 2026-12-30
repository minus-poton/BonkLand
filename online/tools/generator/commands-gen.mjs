import fs from 'node:fs';const d=new URL('./',import.meta.url);let s=fs.readFileSync(new URL('multi-human-candidate.mjs',d),'utf8');
function replace(a,b){if(s.split(a).length!==2)throw Error('ambiguous: '+a.slice(0,100));s=s.replace(a,b)}
replace('if(q===p&&skill.lance===\'e\'){const [x,y]=vector();', 'if(controlled(q)&&skill.lance===\'e\'){const [x,y]=isServerHuman(q)?serverVector(q):vector();');
replace('if(q===p){let [x,y]=vector();if(x||y)shift(q,Math.atan2(y,x),spinSpd*dt)}','if(controlled(q)){let [x,y]=isServerHuman(q)?serverVector(q):vector();if(x||y)shift(q,Math.atan2(y,x),spinSpd*dt)}');
replace("if(q===p&&q.shield>time){lowerShield(q);return}","if(controlled(q)&&q.shield>time){lowerShield(q);return}");
replace('function arrangeDuel(){',`function remoteDash(q,bufferedAngle){if(!q.hp||time>=360||q.basicDashPending&&bufferedAngle==null)return false;const [x,y]=serverVector(q),angle=x||y?Math.atan2(y,x):serverAim(q);if(q.activeMove?.ninja==='Q'){ninjaDash(q,angle);return true}
 if(time<q.rootUntil||time<q.stunUntil||time<q.paralyzeUntil||q.stamina<1)return false;
 if((q.activeMove?.mobileStomp||q.activeMove?.mobileCast)&&!q.hit&&!(q.stompDashDur>0)){wild.lowerShield(q);q.stompDashA=angle;q.stompDashT=0;q.stompDashDur=.27;if(!q.activeMove.mobileCast)q.a=angle;q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23);vfxDash(q);return true;}
 if(q.act>=2&&q.act<=4&&!q.activeMove&&!q.hit)return bufferBasicDash(q,angle);
 if(q.activeMove?.mobileCast&&q.stompDashDur>0||!(q.act===1||q.act>=2&&q.act<=4&&(q.hit&&!q.activeMove?.rapid)))return false;
 wild.lowerShield(q);q.pendingSkill=null;action(q,5,.27,bufferedAngle??angle);q.stamina--;q.regen=time+(has(q,'dodge')?1.1:1.3);q.inv=Math.max(q.inv,.23);return true;}
function command(id,msg){const q=units.find(q=>controllers.get(q)?.id===id),c=q&&controllers.get(q);if(!c||!msg||!Number.isSafeInteger(msg.seq)||msg.seq<=c.seq||msg.seq>c.seq+1000||!['dash','Q','E','item','pick'].includes(msg.type)||!Number.isFinite(msg.aim)||Math.abs(msg.aim)>Math.PI)return false;
 if(msg.type==='pick'&&(!Number.isInteger(msg.index)||msg.index<0||msg.index>2))return false;
 c.seq=msg.seq;c.aim=msg.aim;if(!q.hp||time>=360)return false;
 if(msg.type==='dash')return remoteDash(q);
 if(msg.type==='Q'||msg.type==='E'){const k=msg.type==='Q'?0:1,skill=q.profile.heroClass.skills[k];if(!skill||skill.passiveSlot)return false;requestSkill(q,k,c.aim,true);return true;}
 if(msg.type==='item'){wild.use(q,c.aim);return true;}
 const offer=getOffer(q);if(!offer||msg.index>=offer.length)return false;return chooseSkill(q,offer[msg.index].id);}
function getOffer(q){if(!q.hp||q.profile.skills.length>=skillCount(q.profile))return null;const pf=q.profile;if(!pf.offer||pf.offer.slot!==pf.skills.length)pf.offer={slot:pf.skills.length,options:passiveOffer(q)};return pf.offer.options;}
function inspect(id){const q=units.find(q=>controllers.get(q)?.id===id);if(!q)return null;return {hp:q.hp,stamina:q.stamina,act:q.act,x:q.x,y:q.y,shield:q.shield,held:q.held,ready:q.profile.skillReady.slice(),level:q.profile.level,skills:q.profile.skills.slice(),offer:getOffer(q)?.map(x=>x.id)||[]};}
function testGrant(id,{held,level}){const q=units.find(q=>controllers.get(q)?.id===id);if(!q)throw Error('test fixture');if(held)q.held=held;if(level)q.profile.level=level;}
function arrangeDuel(){`);
replace('snapshot,input,arrangeDuel,validate:', 'snapshot,input,command,inspect,testGrant,arrangeDuel,validate:');
fs.writeFileSync(new URL('commands-candidate.mjs',d),s);
