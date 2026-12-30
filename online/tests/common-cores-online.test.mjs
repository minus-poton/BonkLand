import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMatch} from './generated-test-runtime.mjs';
import {makeMatch as makeLive} from '../server/server-runtime.mjs';
import {makeDelta,applyDelta} from '../shared/view-delta.mjs';
const common=['basic_focus','spellcraft','ranged_mail','duel_mail','battle_momentum','quick_recovery'];
const families=[['keen','basic_focus','spellcraft'],['guard','ranged_mail','duel_mail'],['dodge','battle_momentum']];
const heroes=['frontliner','assassin','marksman','druid','jackpot','lancer','ninja','pirate','poker-man','swordsman','windwalker'];
let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++},eq=(a,b,m)=>{assert.equal(a,b,m);checks++};
const step=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
const setup=(hero='frontliner',other='frontliner',seed=23)=>{const g=makeMatch(seed,{humans:[{id:'a',hero},{id:'b',hero:other}]});g.arrangeDuel();return g};
const grant=(g,id,cores,fixture={})=>g.testGrant(id,{level:9,cores,fixture});
const cmd=(g,type,seq=1)=>g.command('a',{seq,type,aim:0});
function run(hero,type,dist,a=[],b=[],hp=1000){
 const g=setup(hero);grant(g,'a',a,{stamina:.25,regen:99,inv:0});grant(g,'b',b,{x:2500+dist,hp,rootUntil:99,inv:0});ok(cmd(g,type),'cast '+hero+' '+type);step(g,70);return {g,damage:hp-g.inspect('b').hp,stamina:g.inspect('a').stamina};
}
for(const [hero,type,distance,isProjectile,isSkill] of [['frontliner','basic',55,false,false],['marksman','basic',175,true,false],['frontliner','Q',70,false,true],['windwalker','Q',130,true,true]]){
 const base=run(hero,type,distance).damage;ok(base>0,'direct damage');
 const basic=run(hero,type,distance,['basic_focus']).damage,spell=run(hero,type,distance,['spellcraft']).damage;
 if(isSkill){eq(basic,base,'basic no Q');ok(spell>base,'spell Q bonus')}else{ok(basic>base,'basic bonus');eq(spell,base,'spell no basic')}
 const ranged=run(hero,type,distance,[],['ranged_mail']).damage,melee=run(hero,type,distance,[],['duel_mail']).damage;
 eq(isProjectile?melee:ranged,base,'opposite armor unaffected');ok(Math.abs((isProjectile?ranged:melee)-base*.72)<=1,'matching armor 28%');
 eq(run(hero,type,distance,['battle_momentum']).stamina,1,'momentum .75');
}
for(const [src,dst] of [[['basic_focus'],[]],[['spellcraft'],[]],[[],['ranged_mail']],[[],['duel_mail']],[['battle_momentum'],[]]]){
 const g=setup();grant(g,'a',src,{stamina:.25,regen:99});grant(g,'b',dst,{hp:1000,inv:0});g.testDamage('a','b',40);eq(g.inspect('b').hp,960,'item damage unchanged');eq(g.inspect('a').stamina,.25,'item no stamina gain');
}
const killed=run('frontliner','basic',55,['battle_momentum'],[],1);eq(killed.stamina,.25,'lethal does not proc');
{
 const {g}=run('frontliner','basic',55,['battle_momentum']);grant(g,'a',[],{x:2500,y:2440,stamina:.25,regen:99,combo:0,act:1,basicWalkReadyAt:0});grant(g,'b',[],{x:2555,y:2440,inv:0,hp:1000});ok(cmd(g,'basic',2),'second legal basic');step(g,70);eq(g.inspect('a').stamina,.25,'cooldown prevents burst');g.testTime(8);grant(g,'a',[],{x:2500,y:2440,stamina:.25,regen:99,combo:0,act:1,basicWalkReadyAt:0});grant(g,'b',[],{x:2555,y:2440,inv:0,hp:1000});ok(cmd(g,'basic',3),'after cooldown basic');step(g,70);eq(g.inspect('a').stamina,1,'cooldown expires');
}
for(const id of heroes)for(const f of families)for(const first of f){
 if(id==='jackpot'&&first==='spellcraft')continue;
 const g=setup(id);if(id==='druid')grant(g,'a',['druid_poison_1']);grant(g,'a',[first]);eq(g.inspect('a').skills.includes(first),true,'legal family first');
 for(const second of f.filter(x=>x!==first)){assert.throws(()=>grant(g,'a',[second]),/illegal test core/);checks++;ok(!g.view('a').self.offer.some(x=>x.id===second),'not offered after family choice')}
}
{
 const g=setup('druid');g.testGrant('a',{level:3});eq(g.view('a').self.offer.length,3,'Druid branches exactly three');ok(g.view('a').self.offer.every(v=>['druid_bear_form','druid_wolf_form','druid_poison_1'].includes(v.id)),'Druid branch only');
 const j=setup('jackpot');assert.throws(()=>grant(j,'a',['spellcraft']),/illegal test core/);checks++;
}
function heal(cores,seconds){const g=setup();grant(g,'a',cores,{hp:25,lastCombat:0});step(g,Math.round(seconds*60));return g.inspect('a').hp}
eq(heal([],4.9),25,'base wait');eq(heal(['quick_recovery'],4.9),25,'new wait');ok(heal(['quick_recovery'],9)>heal([],9),'faster recovery');eq(heal([],40),heal(['quick_recovery'],40),'unchanged 70% cap');
const offered=new Map(),frames=[];
for(let seed=1;seed<=128&&offered.size<common.length;seed++){
 const g=setup('frontliner','marksman',seed);g.testGrant('a',{level:3});const a=g.view('a'),b=g.view('b');ok(a.self.offer.length===3,'exact three offers');ok(!b.actors.some(v=>v.id==='f0'&&'offer'in v),'private offers');
 const idx=a.self.offer.findIndex(v=>common.includes(v.id)&&!offered.has(v.id));if(idx<0)continue;
 const id=a.self.offer[idx].id,msg={kind:'command',seq:1,pointerRev:1,type:'pick',point:{x:2500,y:2440},index:idx,offerSlot:a.self.offerSlot,offerId:a.self.offerId};
 ok(!g.submit('a',{...msg,offerId:'stale'}).received,'stale offer denied');ok(g.submit('a',msg).received,'server accepted correct offer');const picked=g.view('a');eq(picked.self.skills.includes(id),true,'skill selected');ok(!g.view('b').actors.some(v=>v.id==='f0'&&'skills'in v),'private skills');
 offered.set(id,seed);frames.push({id,idx,seed,map:g.mapFor('a'),roster:[{id:'f0',hero:'frontliner',name:'A',kind:'human'},{id:'f1',hero:'marksman',name:'B',kind:'human'}],before:a,after:picked});
}
eq(offered.size,6,'all six real offers picked');
const live=makeLive(23,{humans:[{id:'a',hero:'frontliner'},{id:'b',hero:'windwalker'}]});ok(!('testGrant'in live)&&!('arrangeDuel'in live),'no test API in production');
for(let i=0;i<600;i++)live.step(1/60);
ok(live.view('a').self.hp>=0&&live.view('b').self.hp>=0,'production runtime valid');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(frames));
console.log(JSON.stringify({checks,offered:Object.fromEntries(offered),sixPicked:true}));
