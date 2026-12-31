const FruitTree=(()=>{
 const {sin,cos,PI}=Math,spots=[[-55,-98],[54,-106],[2,-145]]
 function create(x,y){return {x,y,hp:3,last:-Infinity,fruit:[]}}
 function hit(o,t,play=()=>{},destinations=[[ -117,24],[117,24],[0,101]]){
  if(!o.hp)return false
  o.last=t
  o.hp--
  if(!o.hp)o.fruit=spots.map(([sx,sy],i)=>({sx:o.x+sx,sy:o.y+sy,x:o.x+destinations[i][0],y:o.y+destinations[i][1],start:t,duration:.62+.07*i,taken:false,landed:false}))
  play(['break','hit-2','hit-1'][o.hp])
  return true
 }
 function update(o,t,play=()=>{}){
  for(const f of o.fruit)if(!f.landed&&t>=f.start+f.duration){f.landed=true;play('land')}
 }
 function collect(f,q,maxHp,t,play=()=>{}){
  if(!f||f.taken||!f.landed||q.hp<=0||q.hp>=maxHp)return 0
  const amount=Math.min(maxHp-q.hp,maxHp*.12)
  q.hp+=amount
  f.taken=true;f.picked=t;f.owner=q;f.amount=amount
  play('heal')
  return amount
 }
 function paint(c,kind,x,y,t,hp=3,dt=Infinity){
  c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'
  const ink='#281a21'
  function shape(d,color,w=0){let p=new Path2D(d);c.fillStyle=color;c.fill(p);if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)}}
  function oval(x,y,r,h,color,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,7);c.fillStyle=color;c.fill()}
  function at(x,y,a,k,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
  function leaf(){shape('M-10 0 Q-5 -12 11 -3 Q4 10 -10 0','#92d839',1.8);shape('M-9 0 L7 -2 Q1 5 -9 0','#409437')}
  function plus(){shape('M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z','#fffbe0',1)}
  function apple(){
   shape('M0 -8 L-5 -21 L0 -22 L3 -8Z','#91522a',2)
   at(8,-18,-.32,.88,leaf)
   shape('M0 -10 C-24 -22 -22 8 -9 15 Q-6 17 0 15 Q9 19 15 7 C24 -11 11 -18 0 -10','#b81f3b',3)
   oval(-1,-1,14,12,'#ff4934');oval(-9,-6,4,2,'#ffe490',-.62);at(1,3,0,.78,plus)
  }
  function glint(){shape('M0 -12 L3 -3 11 0 3 3 0 12 -3 3 -11 0 -3 -3Z','#fff5a1')}
  function bush(){
   shape('M-46 0 Q-54 -22 -31 -27 Q-18 -49 4 -36 Q29 -44 36 -22 Q57 -16 44 8 Q46 28 19 28 Q3 43 -13 30 Q-45 36 -46 0','#176443',3.6)
   shape('M-44 -5 Q-48 -25 -26 -25 Q-19 -44 5 -33 Q31 -41 34 -16 Q46 -14 43 2 Q29 -4 24 9 Q9 3 0 17 Q-12 2 -24 12 Q-30 -5 -44 -5','#55b33d')
   shape('M-42 -11 Q-39 -24 -25 -23 Q-14 -44 4 -31 Q24 -37 31 -20 Q19 -25 11 -16 Q-3 -24 -12 -12 Q-24 -20 -42 -11','#a7da3c')
   oval(-12,-26,7,3,'#e5f788',-.45);oval(-23,-19,3,2,'#e5f788')
   for(let j of [-1,1])oval(20*j,-3,7,3,'#268747',-.5*j)
  }
  if(kind==='apple')apple()
  if(kind==='fruit'){
   oval(0,0,19,6,'#0e271d77')
   oval(0,-23,25,24,'#d9ff6725')
   at(0,-23+3*sin(5*t),.08*sin(t*4),1,apple)
   at(21,-35,0,.42+.24*sin(t*6),glint)
  }
  if(kind==='bar'){
   shape('M-50 -6H50V6H-50Z','#281a21',2)
   for(let i=0;i<3;i++){c.fillStyle=i<hp?'#ff6250':'#624045';c.fillRect(-48+33*i,-4,30,8);if(i<hp){c.fillStyle='#ffbd82';c.fillRect(-48+33*i,-4,30,2)}}
  }
  if(kind==='tree'){
   oval(0,0,hp?76:44,hp?18:11,'#10251c66')
   at(0,0,hp?.012*sin(t*3)+.105*sin(dt<.36?dt*35:0)*Math.max(0,1-dt/.36):0,1,()=>{
    shape('M-46 3 Q-17 -8 -24 -31 L25 -31 Q17 -10 47 3 L21 2 14 8 0 3 -20 9 -23 2Z','#9c4d26',4)
    if(hp){
     shape('M-24 -21 Q-12 -61 -54 -84 L-45 -97 -11 -72 -14 -117 15 -110 12 -74 50 -100 53 -85 Q14 -60 24 -22 L10 -6 3 -19 -14 -5Z','#ad5426')
     shape('M-20 -16 Q-13 -49 -24 -58 L-10 -50 -1 -70 -3 -28 -13 -12 -11 -32Z','#ec9947')
     shape('M-26 -28 Q-12 -58 -55 -84 L-46 -98 -11 -74 -14 -117 15 -110 12 -74 50 -100 53 -85 Q14 -60 25 -28','transparent',3.7)
     shape('M6 -21 Q18 -53 6 -51 Q-3 -48 6 -32 Q2 -45 7 -45 Q11 -43 6 -21','#663524')
     if(hp<3)shape('M-22 -37 L-3 -33 -10 -29 1 -21 -17 -27 -12 -31 -23 -30Z',ink)
     if(hp===1)shape('M23 -41 L3 -37 10 -33 -7 -28 19 -32 13 -36 23 -35Z',ink)
     for(let [i,j,k] of [[-40,-122,1.12],[41,-122,1.08],[0,-160,1.15],[0,-111,1],[-64,-101,.65],[66,-106,.62]])at(i,j+2*sin(3*t+i),.06*sin(i+t*3),k,bush)
     for(let [i,j] of spots)at(i,j+sin(t*3+i)*2,.1*sin(t*4+i),.98,apple)
    }else{
     oval(0,-30,27,10,ink);oval(0,-30,24,7,'#ffca73');oval(0,-30,16,5,'#ac5828');oval(0,-30,13,4,'#ffc378')
    }
   })
   for(let i of [-1,1])at(i*30,0,i*.54,1,leaf)
  }
  if(kind==='hit'||kind==='break'){
   let big=kind==='break',u=Math.min(1,t/(big?.76:.39))
   if(u<.45)at(-14,-39,u,1-u*2,()=>{for(let i=0;i<9;i++)at(0,0,i*.698,1,()=>shape('M-11 0 L0 -51 11 0Z','#ffb128'));at(0,0,.35,2.8,glint)})
   for(let i=0;i<(big?43:10);i++){
    let a=i*2.4,r=(big?131:83)*(.35+.65*u),v=i%3!==0
    at(cos(a)*r,(v?-124:-40)+sin(a)*r*.43-180*u*(1-u)+104*u*u,a+u*8,(1-u**3)*(v?1:.74),v?leaf:()=>shape('M-9 -4 L10 -2 7 4 -11 1Z','#ffb759',2))
   }
   if(big)for(let i=0;i<10;i++)oval(88*cos(i*2.4)*u,-100+sin(i*2.4)*54*u,33*(1-u),27*(1-u),'#fff4b990')
  }
  if(kind==='heal'){
   const u=Math.min(1,t/.65)
   c.globalAlpha*=1-u*u
   oval(0,-7,44,14,'#7aff8780')
   for(let i=0;i<7;i++)at(39*cos(i*2.4),-9-u*(72+i*5)+12*sin(i),u*.35,.85*sin(PI*u),i%2?plus:glint)
   c.fillStyle='#a2ff78';c.font='bold 17px sans-serif';c.textAlign='center';c.strokeStyle=ink;c.lineWidth=4
   const text='+'+Number(hp.toFixed(2))
   c.strokeText(text,0,-86-35*u);c.fillText(text,0,-86-35*u)
  }
  c.restore()
 }
 function draw(c,o,t){
  const dt=t-o.last
  if(o.hp||dt<=2)paint(c,'tree',o.x,o.y,t,o.hp,dt)
  else if(dt<3){
   c.save();c.globalAlpha*=3-dt
   paint(c,'tree',o.x,o.y,t,0,dt)
   c.restore()
  }
  if(o.hp)paint(c,'bar',o.x,o.y-224,t,o.hp)
  if(dt>=0&&dt<(o.hp?.39:.76))paint(c,o.hp?'hit':'break',o.x,o.y,dt)
  for(const f of o.fruit){
   if(f.taken){if(t-f.picked<.65)paint(c,'heal',f.owner.x,f.owner.y,t-f.picked,f.amount);continue}
   const u=Math.min(1,(t-f.start)/f.duration)
   if(u<1)paint(c,'apple',f.sx+(f.x-f.sx)*u,f.sy+(f.y-23-f.sy)*u-328*u*(1-u),t)
   else paint(c,'fruit',f.x,f.y,t-f.start)
  }
 }
 return {create,hit,update,collect,draw,paint}
})()

async function loadFruitSounds(ctx,output,base='assets/arena/fruit-tree/sfx/'){
 const buffers=new Map()
 await Promise.allSettled(['hit-1','hit-2','break','land','heal'].map(async key=>{
  const res=await fetch(base+key+'.wav')
  if(!res.ok)throw new Error(res.url)
  buffers.set(key,await ctx.decodeAudioData(await res.arrayBuffer()))
 }))
 return key=>{
  if(!buffers.has(key))return
  const node=ctx.createBufferSource()
  node.buffer=buffers.get(key)
  node.connect(output)
  node.start()
 }
}
