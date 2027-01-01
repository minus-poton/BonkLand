const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'src/engine/crater.js','utf8')
const humans=new Set(),captures=[]
let checks=0
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++}
const context=vm.createContext({time:0,matchMode:'ffa',loot:[],items:[],units:[],T:80,W:9600,H:6400,area:()=>9600*6400,rnd:()=>0,safe:()=>true,cell:()=>0,tiles:[0],dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),aim:(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),bound:()=>{},action:()=>{},controlImmuneAt:()=>false,maxHp:q=>q.maxHp,itemDamage:(q,n)=>{if(!q.inv)q.hp-=n},wild:{block:()=>false},placeCraterDrop:()=>{},wolfDrain:()=>{},battleRecord:()=>({healing:0}),craterEggFits:()=>false,craterCrystalOverlap:()=>false,clearPath:()=>true,safeXY:()=>true,values:[0,5,10,20],isHuman:q=>humans.has(q),onCapture:q=>captures.push(q)})
const rt=vm.runInContext(src+'\ncreateCraterRuntime({headless:true,isHuman,onCapture})',context)
const visible=()=>true
const projection=viewer=>JSON.parse(JSON.stringify(rt.projectFor({viewer,includeActor:visible,includeMeteor:visible})))
const step=(t,actors,ambient=false)=>{const dt=t-context.time;context.time=t;rt.tick(dt,actors,()=>null,()=>{},ambient)}
const hero=(x,y)=>({x,y,hp:100,maxHp:100,inv:0,a:0})
;(async()=>{
 for(const global of ['document','window','location','Path2D','Canvas','Image','Audio','encounterSfx','vfxExplosion','p'])eq(global in context,false,global+' missing')
 await rt.prepare('ffa','forest');rt.select('ffa');eq(rt.on,false,'forest remains inactive')
 await rt.prepare('ffa','crater');rt.select('ffa');eq(rt.on,true,'explicit Crater selection')
 let actors=[],i=0;rt.reset(actors,()=>({x:1000+300*(i++),y:1000}))
 eq(actors.length,65,'real population')
 const initial=projection();eq(initial.actors.length,65,'public actor population')
 eq(initial.actors.map(a=>a.kind).sort(),actors.map(a=>a.id).sort(),'real actor kinds')
 eq(JSON.parse(JSON.stringify(rt.projectFor())),{actors:[],meteors:[]},'default closed')
 eq(projection(),initial,'stable wire ids')
 const only=JSON.parse(JSON.stringify(rt.projectFor({includeActor:a=>a.id==='rex'})))
 eq(only.actors.length,6,'filter exact')
 eq(only.actors.map(a=>a.id),initial.actors.filter(a=>a.kind==='rex').map(a=>a.id),'independent viewer ids')
 for(const a of initial.actors)eq(Object.keys(a).every(k=>['id','kind','x','y','r','a','hp','state','t','phase','flash','tail','rear','food','ownEscape'].includes(k)),true,'only public fields')
 rt.draw();rt.radar();rt.floor();rt.tile();rt.gem()
 const player=hero(1060,1000),other=hero(5000,5000);humans.add(player);humans.add(other);context.units=[player,other]
 const rex=actors[0];actors=[rex];rt.reset(actors,()=>null,false);rex.state='bite';rex.target=player;rex.a=0;rex.t=0
 step(.51,actors);eq(rt.held(player),true,'real capture');eq(captures[0],player,'injected capture input handler')
 eq(projection(player).actors[0].ownEscape.clicks,0,'own progress')
 eq(projection(other).actors[0].ownEscape,undefined,'private progress absent')
 for(let i=0;i<17;i++)eq(rt.pressEscape(player),true,'escape press '+i)
 eq(rex.state,'chew','17 not enough');eq(projection(player).actors[0].ownEscape.clicks,17)
 eq(rt.pressEscape(player),true);eq(rex.state,'release');eq(rt.pressEscape(player),false)
 step(2.1,actors);eq(rt.held(player),false);eq(player.inv,2,'native release protection')
 player.inv=0;actors=[];rt.reset(actors,()=>null,false);step(30,actors,true)
 eq(projection(player).meteors.length,1,'own warning');eq(projection(other).meteors.length,1)
 eq(projection().meteors.length,0,'unlocked other warning withheld')
 const id=projection(player).meteors[0].id
 step(30.7,actors);eq(projection().meteors.length,2,'locked public if visible')
 eq(projection(player).meteors[0].id,id,'meteor id stable')
 const meteor=projection().meteors[0];eq(Object.keys(meteor).sort(),['id','kind','x','y','t','r','locked','hit'].sort(),'no target or hitTargets or references')
 eq(JSON.parse(JSON.stringify(rt.projectFor({includeMeteor:()=>false}))).meteors.length,0,'per-recipient visibility applies after lock')
 step(31.7,actors);eq(player.hp,74,'real meteor impact');eq(other.hp,74);eq(projection().meteors[0].hit,true)
 step(32.2,actors);eq(projection().meteors.length,0,'expired cue removed')
 context.time=0;actors=[];rt.reset(actors,()=>null,false);await rt.prepare('ffa','forest');rt.select('ffa');eq(projection(),{actors:[],meteors:[]})
 console.log(JSON.stringify({checks,missingBrowserGlobals:true,capture:true,meteorPrivacy:true}))
})().catch(e=>{console.error(e);process.exit(1)})
