function createCraterCaptureInput({active,clock,isHuman,randomInt,setState,onPress,onCapture}){
 const held=q=>!!(active()&&q?.rexHold)
 function pressEscape(q){
  const o=q?.rexHold
  if(!active()||!o||o.state!=='chew'||!q.hp)return false
  o.pulse=clock()
  onPress(q)
  if(++o.clicks===18)setState(o,'release')
  return true
 }
 function autoStruggle(o,q){
  if(!isHuman(q)&&clock()>=o.botClick){
   o.botClick=clock()+.16+randomInt(11)*.01
   pressEscape(q)
  }
 }
 return {held,pressEscape,autoStruggle,captured:onCapture}
}
function createCraterRuntime({headless=false,isHuman,onCapture}={}){
let D=['S','SE','E','NE','N','NW','W','SW'],{sin,cos,PI}=Math,sm=x=>x<0?0:x>1?1:x*x*(3-2*x)
const half=PI/3,R=340,aspect=.74,windup=1.5,active=2.7,spread=.6
const reach=t=>R*sm(t/spread)
function sector(c,r,h,progress){
 c.save()
 c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-h,h);c.closePath()
 c.fillStyle='rgba(255,70,12,'+(.25+.22*progress)+')';c.fill()
 c.strokeStyle='#551423';c.lineWidth=8;c.stroke()
 c.strokeStyle='#ffe679';c.lineWidth=4;c.stroke()
 c.beginPath();c.arc(0,0,r*progress,-h,h);c.strokeStyle='#fff5cf';c.stroke()
 c.restore()
}
const edge='#38132b',fire='#ed3431',sun='#ffae22',white='#fffee4'
const layers=headless?[]:[
 ['M39 0L-3 -12L2 -7Q-37 -11 -66 -26L-47 -10L-96 -14L-66 -5L-118 0L-62 6L-88 13L-42 10L-55 20Q-21 10 1 8L-3 13Z',edge],
 ['M36 0L-1 -9L5 -4Q-24 -6 -55 -19L-39 -7L-77 -10L-53 -4L-104 0L-49 4L-71 10L-36 7L-48 15L6 4L1 9Z',fire],
 ['M33 0L-17 -6L-5 -2L-54 -6L-37 -2L-92 0L-42 3L-53 6L-3 2L-12 6Z',sun],
 ['M38 0L-10 -2L-1 -1L-84 0L-25 1L-4 3Z',white]
].map(([s,c])=>[new Path2D(s),c])
const glint=headless?null:new Path2D('M-1 -21L2 -3L16 0L2 2L0 21L-2 3L-15 0L-2 -2Z')
const tongues=headless?[]:[
 new Path2D('M-62 0 Q-22 -3 -12 -17 Q-13 -11 -17 -8 C7 -13 7 -35 48 -29 Q27 -23 30 -12 Q36 -1 51 -7 Q41 9 20 4 Q25 11 34 10 C14 30 0 6 -19 10 Z'),
 new Path2D('M-68 0 C-32 -5 -18 -21 0 -15 Q17 -12 24 -24 Q23 -17 17 -11 Q36 -16 53 0 Q29 -6 22 9 Q7 27 -13 9 Q-8 15 -9 19 Q-27 4 -68 0Z'),
 new Path2D('M-55 0 Q-37 -4 -21 -12 C8 -32 19 1 49 -21 Q44 -4 21 2 Q29 3 35 1 C12 29 -3 8 -26 7 Z')]
const flameLayers=[edge,'#e52b30','#ff6717','#ffbc24','#fff4bb']
const flameScale=[1.10,1,.84,.64,.34],flameFade=[0,0,.12,.36,1.04]
const flameParts=[]
if(!headless)for(let j=0;j<10;j++)for(let k=-5;k<=18;k++){
 const id=k*37+j*13,start=k*3.1+j*1.52%3.1
 if(start<=50)flameParts.push({id,start,life:14+2*sin(id*3.3),angle:(j-4.5)*.209,width:.17*cos(id),shape:tongues[Math.abs(id)%3]})
}
const flameDust=Array.from({length:28},(_,j)=>({start:j*13.61,a:sin(j*7.13)*1.04}))
function breath(c,t,n,r){
 c.save()
 c.scale(r/R,r/R*aspect)
 const m=c.getTransform(),sx=Math.hypot(m.a,m.c),sy=Math.hypot(m.b,m.d)
 const visible=(x,y,radius)=>{
  const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f,dx=sx*radius+2,dy=sy*radius+2
  return px+dx>=0&&px-dx<=c.canvas.width&&py+dy>=0&&py-dy<=c.canvas.height
 }
 const coreVisible=visible(0,0,180)
 const alpha=sm((54-t)/4)
 c.globalAlpha=alpha;let parts=[]
 for(const part of flameParts){
   const u=(t-part.start)/part.life
   if(u<0||u>=1)continue
   const a=part.angle+.058*sin(part.id*77+u*4)
   const d=342*(1-(1-u)**1.24),w=(.64+.41*sin(PI*u)+part.width)*sm((1-u)/.34)
   const maxScale=1.10*w,rad=Math.hypot(68*Math.min(d/70,maxScale),35*maxScale*(1.27+u*.49))
   if(!visible(d*cos(a),d*sin(a),rad))continue
   parts.push({u,d,a,w,turn:.18*sin(part.id+u*5),stretch:(part.id%2?-1:1),shape:part.shape})
 }
 for(let [i,col] of flameLayers.entries()){
   c.fillStyle=col
   if(t<=51&&coreVisible){c.save();c.scale(1-i*.118,1-i*.15);c.beginPath();c.moveTo(-3,-8);c.quadraticCurveTo(40,-27,82,-98);c.lineTo(63,-36);c.lineTo(152,-53);c.lineTo(89,-13);c.lineTo(171,0);c.lineTo(83,16);c.lineTo(123,69);c.lineTo(57,39);c.lineTo(80,92);c.lineTo(-3,9);c.fill();c.restore()}
   for(let {d,a,w,u,turn,stretch,shape} of parts){
    let s=w*flameScale[i]*sm((1-u*(1+flameFade[i]))*4)
    if(s<.01)continue
    c.save();c.rotate(a);c.translate(d,0)
    c.rotate(turn);c.scale(Math.min(d/70,s),s*stretch*(1.27+u*.49))
    c.fill(shape);c.restore()
   }
 }
 c.globalAlpha=alpha
 for(const particle of flameDust){
 let u=(t+particle.start)%17/17,a=particle.a,d=145+212*u,y=-17*u*u
 if(!visible(d*cos(a)-y*sin(a),d*sin(a)+y*cos(a),28))continue
 c.save();c.rotate(a);c.translate(d,y);let s=sin(u*PI)
 c.scale(s*.18,s*.24);for(let [p,col] of layers){c.fillStyle=col;c.fill(p)}c.restore()}
 c.restore()
}
const rexShapes=new Map()
function rexFX(c,type,x,y,t,angle=0,press=false){
const pi=Math.PI,tau=2*pi,{cos,sin}=Math
c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'
function shape(d,color,stroke,w=2){let path=rexShapes.get(d);if(!path){path=new Path2D(d);rexShapes.set(d,path)}if(color){c.fillStyle=color;c.fill(path)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function line(r,a,b,col,w){c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
if(type==='anger'){
let scale=Math.min(1,t*7,(1-t)*5)*(1+.13*sin(t*5*pi));c.scale(scale,scale);c.rotate(-.17+.08*sin(25*t))
for(let i=0;i<4;i++){c.rotate(pi/2);shape('M4 -22 Q4 -4 22 -5 L22 -12 Q12 -10 12 -22Z','#ff3926','#461020',5);shape('M4 -22 Q4 -4 22 -5 L22 -12 Q12 -10 12 -22Z','#ff3926','#ffe18e',1.6)}
}
if(type==='dust'){
c.rotate(angle)
for(let n=0;n<9;n++){let u=(t+n*5/9)%1,X=-12-85*u,Y=(n%2?1:-1)*(8+12*u)-11*u
c.globalAlpha=.78*sin(u*pi);circle(X,Y,4+10*u,'#8b695a');circle(X-3,Y-4,3+9*u,'#c8a489');circle(X-5,Y-7,2+5*u,'#ead2ab');circle(X-11,Y-21*sin(u*pi),2.5,'#e1b68a')}
}
if(type==='escape'){
circle(0,0,34,'#180f22ed');line(29,0,tau,'#544954',5)
if(t>0)line(29,-pi/2,-pi/2+tau*t,t>=1?'#84ffca':'#ffbe42',5)
if(t>=1)shape('M-13 0L-4 9L14 -10',null,'#84ffca',5)
else{shape('M-11 -6 A11 11 0 0 1 11 -6 L11 6 A11 11 0 0 1 -11 6Z','#302639','#fff9dc',2.5);shape('M-10 -6 Q-9 -15 -1 -16 V-1 H-10Z',press?'#fffbd5':'#ff7721');shape('M0 -16 V0 H-11 M0 0H11',null,'#fff9dc',1.7)
if(press)shape('M-17 -9L-21 -10M-14 -15L-18 -19M-8 -20V-23',null,'#ffcb5a',2)}
}
c.restore()}
const tracks={"S":[null,null,null,null,null,null,{"x":0,"y":-141,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":0,"y":-141,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":0,"y":-131.04142011834318,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":0,"y":-118.85798816568047,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":0,"y":-104.44970414201185,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":0,"y":-87.81656804733728,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":0,"y":-68.95857988165682,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":0,"y":-47.875739644970395,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":0,"y":-24.56804733727813,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":0,"y":0.9644970414200884,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":0,"y":28.721893491124263,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":0,"y":58.704142011834335,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":0,"y":90.91124260355025,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":0,"y":125.34319526627223,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":154.92893218813458,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":152,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":154.92893218813447,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":0,"y":162,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"SE":[null,null,null,null,null,null,{"x":96,"y":-103,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":96,"y":-103,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":107.85681844353707,"y":-112.53472213007353,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":119.40133357765149,"y":-117.85642650866777,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":130.61446770096416,"y":-118.96511313578264,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":141.47397372192665,"y":-115.86078201141834,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":151.95350086160795,"y":-108.54343313557473,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":162.02123417189887,"y":-97.01306650825177,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":171.63782456225238,"y":-81.26968212944962,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":180.75305821468964,"y":-61.31327999916806,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":189.30008655562858,"y":-37.14386011740726,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":197.18434594428345,"y":-8.761422484167156,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":204.25869897077825,"y":23.834032900552245,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":210.25014587893565,"y":60.64250603675089,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":214.25335469952392,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":215.35820904512786,"y":94.59292911256335,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":217.7888886054567,"y":91.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":220.2195681657854,"y":94.59292911256335,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138934,"y":101.66399692442883,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"E":[null,null,null,null,null,null,{"x":135,"y":-87,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":135,"y":-87,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":151.84472718406732,"y":-108.97041420118342,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":168.24577176719424,"y":-126.72781065088753,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":184.17603046897227,"y":-140.2721893491124,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":199.60389732448266,"y":-149.60355029585799,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":214.49193634832227,"y":-154.72189349112426,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":228.79494872735017,"y":-155.6272189349112,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":242.45703205415748,"y":-152.31952662721892,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":255.40684863653337,"y":-144.79881656804736,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":267.54942814242804,"y":-133.06508875739644,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":278.7504260393557,"y":-117.11834319526622,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":288.8008073707864,"y":-96.95857988165682,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":297.31272724932217,"y":-72.58579881656806,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":303,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":304.5625,"y":-51.071067811865476,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":308,"y":-54,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":311.4375,"y":-51.071067811865476,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":313,"y":-44,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"NE":[null,null,null,null,null,null,{"x":90,"y":-127,"scale":0.45,"rot":0.55,"behind":false,"front":true},{"x":90,"y":-127,"scale":0.5925925925925926,"rot":0.55,"behind":false,"front":true},{"x":102.45841584296807,"y":-157.09841396460104,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":false,"front":true},{"x":114.58868256933692,"y":-182.98381017772277,"scale":1,"rot":1.0462885804393263,"behind":false,"front":true},{"x":126.3707545034274,"y":-204.65618863936524,"scale":1,"rot":1.2519802458779172,"behind":false,"front":false},{"x":137.78125576922957,"y":-222.11554934952835,"scale":1,"rot":1.4094990631363014,"behind":false,"front":false},{"x":148.79249858833373,"y":-235.36189230821225,"scale":1,"rot":1.507231841818307,"behind":false,"front":false},{"x":159.37105376930424,"y":-244.39521751541682,"scale":1,"rot":1.5370399387764138,"behind":false,"front":false},{"x":169.47557570704362,"y":-249.21552497114212,"scale":1,"rot":1.4947322464687214,"behind":false,"front":false},{"x":179.05330280885153,"y":-249.82281467538814,"scale":1,"rot":1.3803087648952301,"behind":false,"front":false},{"x":188.03399470357238,"y":-246.21708662815485,"scale":1,"rot":1.19796060159784,"behind":false,"front":false},{"x":196.3182897314033,"y":-238.39834082944225,"scale":1,"rot":0.955826399724071,"behind":false,"front":false},{"x":203.75158494830634,"y":-226.36657727925035,"scale":1,"rot":0.6655193496700954,"behind":false,"front":false},{"x":210.04702899498284,"y":-210.1217959775792,"scale":1,"rot":0.3414522726671394,"behind":false,"front":false},{"x":214.25335469952392,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":215.35820904512786,"y":-196.73506473629425,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":217.7888886054567,"y":-199.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":220.2195681657854,"y":-196.73506473629425,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false},{"x":221.32442251138946,"y":-189.66399692442877,"scale":1,"rot":1.1102230246251565e-16,"behind":false,"front":false}],"N":[null,null,null,null,null,null,{"x":0,"y":-211,"scale":0.45,"rot":0.55,"behind":true,"front":false},{"x":0,"y":-211,"scale":0.5925925925925926,"rot":0.55,"behind":true,"front":false},{"x":0,"y":-229.94082840236686,"scale":0.8574074074074074,"rot":0.806836888051755,"behind":true,"front":false},{"x":0,"y":-247.22485207100593,"scale":1,"rot":1.0462885804393263,"behind":true,"front":false},{"x":0,"y":-262.8520710059172,"scale":1,"rot":1.2519802458779172,"behind":true,"front":false},{"x":0,"y":-276.8224852071006,"scale":1,"rot":1.4094990631363014,"behind":true,"front":false},{"x":0,"y":-289.1360946745562,"scale":1,"rot":1.507231841818307,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-299.79289940828403,"scale":1,"rot":1.5370399387764138,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-308.79289940828403,"scale":1,"rot":1.4947322464687214,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-316.1360946745562,"scale":1,"rot":1.3803087648952301,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-321.8224852071006,"scale":1,"rot":1.19796060159784,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-325.85207100591714,"scale":1,"rot":0.955826399724071,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328.2248520710059,"scale":1,"rot":0.6655193496700954,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328.94082840236683,"scale":1,"rot":0.3414522726671394,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-335.0710678118655,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-338,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-335.0710678118655,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false},{"x":5.684341886080802e-14,"y":-328,"scale":1,"rot":1.1102230246251565e-16,"behind":true,"front":false}],"NW":[null,null,null,null,null,null,{"x":-90,"y":-127,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-90,"y":-127,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-102.45841584296807,"y":-157.09841396460104,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-114.58868256933692,"y":-182.98381017772277,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-126.3707545034274,"y":-204.65618863936524,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-137.78125576922957,"y":-222.1155493495284,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-148.7924985883337,"y":-235.3618923082123,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-159.37105376930418,"y":-244.39521751541685,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-169.47557570704362,"y":-249.21552497114214,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-179.05330280885153,"y":-249.82281467538814,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-188.03399470357238,"y":-246.21708662815485,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-196.31828973140324,"y":-238.39834082944228,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-203.75158494830634,"y":-226.3665772792504,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-210.04702899498275,"y":-210.12179597757927,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-214.25335469952387,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-215.35820904512784,"y":-196.7350647362943,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-217.7888886054566,"y":-199.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-220.21956816578538,"y":-196.7350647362943,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138934,"y":-189.66399692442883,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}],"W":[null,null,null,null,null,null,{"x":-135,"y":-87,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-135,"y":-87,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-151.84472718406732,"y":-108.97041420118342,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-168.24577176719424,"y":-126.72781065088759,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-184.17603046897224,"y":-140.2721893491124,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-199.60389732448266,"y":-149.60355029585799,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-214.49193634832227,"y":-154.72189349112426,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-228.79494872735023,"y":-155.62721893491127,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-242.45703205415742,"y":-152.31952662721892,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-255.4068486365333,"y":-144.79881656804736,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-267.54942814242804,"y":-133.0650887573965,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-278.7504260393558,"y":-117.11834319526633,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-288.8008073707864,"y":-96.95857988165682,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-297.31272724932217,"y":-72.58579881656811,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-303,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-304.5625,"y":-51.07106781186553,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-308,"y":-54.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-311.4375,"y":-51.07106781186553,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-313,"y":-44.00000000000006,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}],"SW":[null,null,null,null,null,null,{"x":-96,"y":-103,"scale":0.45,"rot":-0.55,"behind":false,"front":true},{"x":-96,"y":-103,"scale":0.5925925925925926,"rot":-0.55,"behind":false,"front":true},{"x":-107.85681844353707,"y":-112.53472213007353,"scale":0.8574074074074074,"rot":-0.806836888051755,"behind":false,"front":true},{"x":-119.40133357765143,"y":-117.85642650866777,"scale":1,"rot":-1.0462885804393263,"behind":false,"front":true},{"x":-130.6144677009641,"y":-118.96511313578276,"scale":1,"rot":-1.2519802458779172,"behind":false,"front":false},{"x":-141.47397372192665,"y":-115.8607820114184,"scale":1,"rot":-1.4094990631363014,"behind":false,"front":false},{"x":-151.95350086160795,"y":-108.54343313557473,"scale":1,"rot":-1.507231841818307,"behind":false,"front":false},{"x":-162.02123417189887,"y":-97.01306650825188,"scale":1,"rot":-1.5370399387764138,"behind":false,"front":false},{"x":-171.63782456225235,"y":-81.26968212944962,"scale":1,"rot":-1.4947322464687214,"behind":false,"front":false},{"x":-180.75305821468967,"y":-61.31327999916812,"scale":1,"rot":-1.3803087648952301,"behind":false,"front":false},{"x":-189.30008655562858,"y":-37.143860117407314,"scale":1,"rot":-1.19796060159784,"behind":false,"front":false},{"x":-197.18434594428345,"y":-8.76142248416727,"scale":1,"rot":-0.955826399724071,"behind":false,"front":false},{"x":-204.2586989707783,"y":23.83403290055213,"scale":1,"rot":-0.6655193496700954,"behind":false,"front":false},{"x":-210.25014587893563,"y":60.642506036750774,"scale":1,"rot":-0.3414522726671394,"behind":false,"front":false},{"x":-214.25335469952395,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-215.35820904512792,"y":94.59292911256324,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-217.7888886054567,"y":91.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-220.21956816578546,"y":94.59292911256324,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false},{"x":-221.32442251138943,"y":101.66399692442872,"scale":1,"rot":-1.1102230246251565e-16,"behind":false,"front":false}]}
const sizes={idle:16,walk:16,rage:29,run:16,bite:20,chew:24,release:30,snap:2,jaw:4,fire:40,tail:26,hit:14,cool:15}
let images={}
const selector=headless?null:document.querySelector('input[value=crater]')
let on=false,list=[],next=0,storms=[],check=0
let wireIds=new WeakMap(),wireSeq=0
const silent=()=>{},play=headless?silent:(...args)=>encounterSfx.play(...args)
const captureInput=createCraterCaptureInput({
 active:()=>on,clock:()=>time,isHuman:headless?(isHuman??(()=>false)):q=>q===p,randomInt:n=>rnd(n),setState:(o,state)=>set(o,state),
 onPress:q=>{if(!headless&&q===p)play('struggle',q,.28,75)},
 onCapture:q=>{if(headless)onCapture?.(q);else if(q===p){clearMouseAttack();clearTouch();queue=0}}
})
const held=captureInput.held
function select(mode){
 on=prepared&&(mode==='ffa'&&!practicePrepared||mode==='practice'&&practicePrepared)
 }
const artKeys=[...Object.keys(sizes),'tWalk','tIdle','Yawn-1','Yawn-2','Yawn-3','Soft19','List16','List17','Volcano-Grid','Meat','List11A','List11B','List11C','List12',...Array.from({length:9},(_,i)=>'List'+String(i+2).padStart(2,'0')).filter(key=>key!=='List08')]
let artJob
async function loadArt(target){
 let cursor=0
 async function worker(){
  while(target===images&&cursor<artKeys.length){
   const key=artKeys[cursor++]
   if(target[key])continue
   const file=key+(/^(List0|List1[012]|Volcano|Meat)/.test(key)?'.png':'.webp')
   for(let attempt=0;attempt<3;attempt++){
    if(target!==images)return
    const im=new Image()
    im.src='assets/crater/'+file+(attempt?'?retry='+Date.now():'')
    try{
     await im.decode()
     if(target!==images)return
     target[key]=im
     break
    }catch{
     if(target!==images)return
     if(attempt===2)return file
     await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)))
    }
   }
  }
 }
 const failed=(await Promise.all([worker(),worker()])).find(Boolean)
 if(target===images&&failed)throw Error('Không tải được ảnh Miệng Núi Lửa ('+failed+').')
}
if(!headless&&location.search.includes('crater'))selector.checked=true
const meteorPeriod=30,releaseProtection=2
const types={rex:[6,12,66],turtle:[5,15,100],egg:[18,3,38],rock:[10,2,36],pool:[16,0,42],vent:[10,0,44]}
function add(id,spot){
 let [,hp,r]=types[id],v=spot(r,id)
 if(!v)return false
 list.push({...v,id,hp,r,volcanic:true,keys:Array.from({length:8},()=>({})),a:0,state:'idle',t:time,ready:time+2,tail:-10,turn:time+1+rnd(3),phase:rnd(80)/10,until:0})
 return true
}
function reset(actors,spot,populate=true){
 terrain=null;list=actors;storms=[];next=meteorPeriod;check=1
 wireIds=new WeakMap();wireSeq=0
 if(!populate)return
 for(let id in types)for(let i=0;i<types[id][0];i++)add(id,spot)
 const eggs=list.filter(o=>o.id==='egg')
 for(const boss of list){
  if(boss.id!=='rex')continue
  for(let i=0;i<3&&eggs.length;i++){
   const a=i*2*PI/3,point={x:boss.x+cos(a)*245,y:boss.y+sin(a)*245}
   const r=types.egg[2],candidate={...point,id:'egg',r}
   if(!craterEggFits(point,r)||loot.some(m=>craterCrystalOverlap(candidate,m))||items.some(m=>!m.air&&craterCrystalOverlap(candidate,m))||list.some(o=>dist(o,point)<o.r+88)||units.some(q=>dist(q,point)<120))continue
   Object.assign(eggs.pop(),point)
  }
 }
}
function set(o,state){o.t=time;o.state=state;o.beat=-1
 if(o.id==='rex'){
  if(state==='rage')play('rage',o,.72,850,1200)
  if(state==='fire')play('inhale',o,.48,500)
  if(state==='release')play('release',o)
 }else if(o.id==='turtle'&&state==='spin')play('shell',o)
}
function free(o){
 o.land=null
 const q=o.victim
 if(!q)return
 q.rexHold=null
 o.victim=null
 if(q.hp){
  bound(q)
  q.inv=Math.max(q.inv,releaseProtection)
  q.volleyInv=0
 }
}
function hit(o,q,nearby){
 if(!o.hp)return
 o.hp--;o.flash=time+.14
 if(q){q.lastCombat=time;wolfDrain(q,1)}
 if(o.id==='rex')play(o.hp?'rexHit':'rexDeath',o)
 if(o.id==='egg')play(o.hp?'eggHit':'egg',o)
 if(o.id==='rock')play(o.hp?'rockHit':'rock',o)
 if(o.id==='turtle'&&!o.hp)play('turtleDeath',o)
 if(o.id==='rex'&&q&&o.hp&&time-o.tail>1.1&&dist(o,q)<180&&cos(aim(o,q)-o.a)<-.44){
 o.tail=time;o.swung=false;o.rear=o.a}
 if(o.id==='turtle'&&o.hp){set(o,'spin');o.seen=new Set();o.a=q?aim(q,o):o.a}
 if(o.hp)return
 free(o);set(o,'dead')
 if(o.id==='egg'){
 o.food=true
 for(let r of list)if(r.id==='rex'&&r.hp&&dist(r,o)<650&&!r.victim){
 r.target=q?.hp?q:null;r.angry=time+12;set(r,'rage')}
 }else if(o.id==='turtle'){
  for(let i=0;i<26;i++){
   const point=nearby(o,i*2.4,46+26*Math.sqrt(i))
   const tier=i%7===0?3:i%2===0?2:1
   placeCraterDrop({...point,t:time,v:values[tier]})
  }
 }else if(o.id==='rock'){explode(o,136,32)}
 else{
 for(let i=0;i<(o.id==='rex'?20:6);i++){
 let z={x:o.x+cos(i*2.4)*(42+i*3),y:o.y+sin(i*2.4)*(42+i*3)}
 placeCraterDrop({...z,v:values[1+rnd(3)],t:time})}}
}
function hurt(q,n,label){if(q.hp&&!held(q))itemDamage(q,n,null,label)}
function explode(o,r,n,hitTargets=null){
 if(!headless)vfxExplosion(o.x,o.y)
 for(let q of units)if(dist(q,o)<r){
  if(hitTargets){
   if(hitTargets.has(q)||!q.hp||q.inv||held(q))continue
   hitTargets.add(q)
  }
  hurt(q,n,'Nổ núi lửa')
 }
}
function move(o,a,s,dt){
 for(let da of [0,.9,-.9,1.65,-1.65]){
 let x=o.x+cos(a+da)*s*dt,y=o.y+sin(a+da)*s*dt
 if(safeXY(x,y)&&safeXY(x+cos(a+da)*o.r*.72,y+sin(a+da)*o.r*.72)){o.x=x;o.y=y;o.a=a+da
 if(o.id==='rex'&&time>=(o.sfxStep||0)){
  const fast=o.state==='run'
  play(fast?'run':'step',o,.38,225,610)
  o.sfxStep=time+(fast?.42:.78)
 }
 return}}
}
if(!headless)window.addEventListener('pointerdown',e=>{
 if(ready&&!pause&&!choosing&&(matchMode==='practice'||time<360)&&held(p)&&e.button===0&&e.target===c){e.preventDefault();e.stopImmediatePropagation();captureInput.pressEscape(p)}
},true)
const dir=o=>(Math.round(2-o.a*4/PI)+80)%8
const mouths=[[0,-92],[79,-77],[98,-62],[72,-86],[0,-120],[-72,-86],[-98,-62],[-79,-77]]
function cone(o){
 let d=dir(o),[x,y]=mouths[d]
 return {x:o.x+x,y:o.y+y,a:PI/2-d*PI/4}
}
function rex(o,dt,launch){
 const t=time-o.t,heldFor=time-o.tail
 if(!o.swung&&heldFor>=.28&&heldFor<.9){
 o.swung=true;play('tail',o)
 for(let q of units)if(q.hp&&!held(q)&&dist(o,q)<166&&cos(aim(o,q)-o.rear)<-.44&&clearPath(o,q)){
 hurt(q,maxHp(q)*.15,'Quẫy đuôi');launch(q,aim(o,q),480,.63)}}
 let q=o.victim
 if(q){
 if(!q.hp){free(o);set(o,'cool');return}
 const a=dir(o)
 q.x=o.x;q.y=o.y;q.stunUntil=time+.15;q.inv=0
 if(o.state==='release'){
 let pos=tracks[D[a]][Math.min(29,Math.floor(t*20))]
 if(pos){let x=o.x+pos.x*.64,y=o.y+pos.y*.64+28;if(safeXY(x,y)&&clearPath(o,{x,y})){o.land={x,y}}}
 if(t>=1.45){if(o.land&&safe(o.land))Object.assign(q,o.land);free(o);set(o,'cool')}
 return}
 captureInput.autoStruggle(o,q)
 if(o.state!=='chew')return
 while(time+1e-8>=o.damageAt&&q.hp){
 o.damageAt+=.25;play('chew',o,.36,190);q.inv=0;itemDamage(q,.035*maxHp(q),null,'T-Rex ngoạm')
 if(!q.hp){free(o);set(o,'cool');return}}
 return}
 if(o.state==='bite'){
 if(t>=.5){
 play('bite',o)
 q=o.target
 if(q?.hp&&!held(q)&&dist(q,o)<170&&cos(aim(o,q)-o.a)>.38&&!q.inv&&!controlImmuneAt(q)&&clearPath(o,q)){
 o.victim=q;q.rexHold=o;o.clicks=0;o.botClick=time+.25;o.damageAt=time+.25
 action(q,7,.1,q.a);q.v=0;q.pendingSkill=null;q.pokerLeap=q.pokerHeartVolley=null;q.inv=0
 captureInput.captured(q);set(o,'chew')
 }else set(o,'cool')}
 return}
 if(o.state==='rage'){if(t>=1.45)set(o,'run');return}
 if(o.state==='cool'){if(t>1.5){set(o,'idle');o.angry=0;o.ready=time+2}return}
 if(o.state==='fire'){
 let f=t-windup,m=cone(o)
 if(f>=0&&f<active&&Math.floor(f*5)>o.beat){
 if(o.beat<0)play('flame',o,.54,650)
 o.beat=Math.floor(f*5)
 for(let u of units){
 let x=u.x-m.x,y=(u.y-m.y)/aspect
 if(u.hp&&!held(u)&&!u.inv&&dist(o,u)>75&&Math.hypot(x,y)<=reach(f)&&x*cos(m.a)+y*sin(m.a)>=Math.hypot(x,y)*.5&&clearPath(o,u)){
 if(!wild.block(u,aim(u,m)))hurt(u,5,'Khạc lửa')
 }}}
 if(t>windup+active+.5){o.ready=time+5;set(o,'idle')}return}
 if(heldFor<.78)return
 let best=o.angry>time?Infinity:415**2
 for(const u of units){
  const d=(u.x-o.x)**2+(u.y-o.y)**2
  if(d>=best||u.inv||!exposed(u))continue
  best=d;q=u
 }
 if(o.angry>time){
 if(o.target&&!o.target.inv&&exposed(o.target))q=o.target
 if(q){
 o.target=q
 if(dist(o,q)<126&&clearPath(o,q)){o.a=aim(o,q);set(o,'bite');return}
 move(o,aim(o,q),260,dt)
 return}}
 if(o.state==='run'){set(o,'cool');return}
 if(q&&dist(o,q)<415&&clearPath(o,q)&&time>o.ready){
 o.a=aim(o,q);set(o,'fire');return}
 roam(o,dt,64)
}
function roam(o,dt,s){
 if(time>o.turn){o.turn=time+2+rnd(3);o.a=rnd(8)*PI/4;set(o,o.state==='walk'?'idle':'walk')}
 if(o.state==='walk')move(o,o.a,s,dt)
}
const meteorRadius=160,tracking=.65,locked=1,impactAt=tracking+locked
function exposed(q){
 return q.hp&&!held(q)&&!q.disguise&&!(time<q.pokerStealthUntil)&&tiles[cell(q)]!==5
}
function practiceAdd(id,actors,spot){
 if(!on||matchMode!=='practice'||!Object.hasOwn(types,id))return false
 list=actors;return add(id,spot)
}
function meteorWave(){
 const hitTargets=new Set()
 for(const q of units)if(exposed(q))storms.push({x:q.x,y:q.y,target:q,t:time+rnd(5)*.18,hitTargets})
}
function practiceMeteor(){
 if(!on||matchMode!=='practice'||storms.length)return false
 meteorWave();return storms.length>0
}
function tick(dt,actors,spot,launch,ambient=true){
 list=actors
 if(!headless&&Math.floor(time/14)!==Math.floor((time-dt)/14))play('rumble',p,.21,3000)
 for(const o of actors){
 if(!safe(o)){free(o);o.remove=true;continue}
 let age=time-o.t
 if(o.id==='pool'||o.id==='vent'){
 let f=(time+o.phase)%8
 if(o.id==='vent'&&f>=6&&f-dt<6)play('vent',o,.44,500,620)
 if(o.id==='pool'&&f<dt)play('pool',o,.32,1300,480)
 if((o.id==='pool'||f>6)&&time>=o.ready){
 o.ready=time+.35
 for(let q of units)if(dist(q,o)<53){
  const hp=q.hp
  hurt(q,o.id==='pool'?4:12,'Dung nham')
  if(q.hp<hp)play('burn',q,.36,480)
 }}
 continue}
 if(!o.hp){
 if(age>=18)o.food=false
 if(o.food)for(let q of units)if(q.hp&&!held(q)&&q.hp<maxHp(q)&&dist(q,o)<53&&clearPath(q,o)){
 let n=Math.min(maxHp(q)-q.hp,maxHp(q)*.22);q.hp+=n;battleRecord(q).healing+=n;play('eat',q);o.food=false;break}
 if(age>(o.id==='rex'?45:32))o.remove=true
 continue}
 if(o.id==='rex')rex(o,dt,launch)
 if(o.id==='turtle'){
 if(o.state==='spin'){
 const travel=Math.min(age,2.25)-Math.max(age-dt,.55)
 if(travel>0){
  if(age-dt<=.55)play('spin',o,.42,420)
  move(o,o.a,60/1.7,travel)
  for(const q of units)if(q.hp&&!held(q)&&!o.seen.has(q)&&dist(o,q)<96&&clearPath(o,q)){
   o.seen.add(q);play('bash',q);launch(q,aim(o,q),275,.34)
  }
 }
 if(age>=2.25){set(o,'idle');o.turn=time+1.5}
 }else roam(o,dt,32)}
 }
 if(ambient&&time>=check&&time<325){
  check=time+1
  const counts=Object.create(null),fraction=area()/(W*H)
  for(const o of actors)if(!o.remove)counts[o.id]=(counts[o.id]||0)+1
  for(const id in types)if((counts[id]||0)<Math.ceil(types[id][0]*fraction))add(id,spot)
 }
 if(ambient&&time+1e-8>=next&&time<360){
 next+=meteorPeriod
 meteorWave()
 }
 if(!storms.length)return
 storms=storms.filter(o=>{
 const age=time-o.t,q=o.target
 if(age>=0&&!o.warned){o.warned=true;if(!headless)play('warn',q===p?p:o,.54,800,550)}
 if(age>=tracking&&!o.falling){o.falling=true;play('fall',o,.46,580,720)}
 if(q){
  if(!exposed(q)||age>=tracking)o.target=null
  else{o.x=q.x;o.y=q.y}
 }
 if(age>=impactAt&&!o.hit){o.hit=true;play('meteor',o,.52,270);explode(o,meteorRadius,26,o.hitTargets)}
 return age<impactAt+.5})
}
function img(key,...args){if(images[key]?.naturalWidth)g.drawImage(images[key],...args)}
function sheet(key,i,x,y,s,cols=1,w=128){
 img(key,(i%cols)*w,Math.floor(i/cols)*w,w,w,x-s/2,y-s/2,s,s)}
let terrain=null
function screenBounds(o,l,t,r,b){
 const v=worldScreenOffset(),x=o.x+v.x,y=o.y+v.y
 return x+r>=0&&x-l<=1200&&y+b>=0&&y-t<=800
}
function floor(){
 if(!terrain||terrain.left!==left||terrain.top!==topRow||camX<terrain.x+T||camY<terrain.y+T||camX+1200>terrain.x+21*T||camY+800>terrain.y+16*T){
  const i0=Math.floor(camX/T)-3,j0=Math.floor(camY/T)-3
  const layer=terrain?.layer||document.createElement('canvas')
  if(!terrain){layer.width=22*T;layer.height=17*T}
  const ctx=layer.getContext('2d')
  ctx.imageSmoothingEnabled=false
  ctx.fillStyle='#392f40';ctx.fillRect(0,0,layer.width,layer.height)
  for(let j=j0;j<j0+17;j++)for(let i=i0;i<i0+22;i++){
   const x=(i-i0)*T,y=(j-j0)*T,k=i+j*W
   if(i<left||j<topRow||i>=W-left||j>=H-topRow){
    ctx.drawImage(images.List12,0,0,128,128,x-1,y-1,82,82);continue
   }
   const f=k*9311%47<2?5:k*9173%5
   ctx.drawImage(images['Volcano-Grid'],f%3*128,Math.floor(f/3)*128,128,128,x,y,T,T)
   if(tiles[k]>0&&tiles[k]<5)ctx.drawImage(images.List04,k%3*128,Math.floor(k%9/3)*128,128,128,x+16,y+16,49,49)
  }
  terrain={layer,x:i0*T,y:j0*T,left,top:topRow}
 }
 g.drawImage(terrain.layer,terrain.x,terrain.y)
 for(const o of list)if((o.id==='pool'||o.id==='vent')&&screenBounds(o,68,96,68,68))drawMagma(o)
 for(const o of storms)if(time>=o.t&&screenBounds(o,meteorRadius*1.1+4,impactAt-(time-o.t)<.65&&impactAt>time-o.t?410:meteorRadius*1.1+4,meteorRadius*1.1+4,meteorRadius*1.1+4))drawStorm(o,time-o.t)
}
const calm=!headless&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function ring(r,color,width){
 g.beginPath();g.arc(0,0,r,0,PI*2);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function drawStorm(o,age){
 const remain=impactAt-age
 g.save();g.translate(o.x,o.y)
 if(remain>0){
  const fixed=age>=tracking
  g.fillStyle=fixed?'#ff381332':'#ffb42221'
  ring(meteorRadius,'#41152e',8);g.fill()
  if(!fixed)g.setLineDash([14,9])
  ring(meteorRadius,fixed?'#ff623a':'#ffcf60',4)
  g.setLineDash([])
  if(fixed)ring(meteorRadius*remain/locked,'#fff49b',3)
  sheet('List11A',Math.floor(age*8/impactAt),0,0,135,1,192)
  g.textAlign='center';g.font='bold 16px system-ui';g.lineWidth=5
  const label=fixed?'LƯỚT!':'THIÊN THẠCH'
  g.strokeStyle='#431528';g.strokeText(label,0,-101)
  g.fillStyle='#fff6bf';g.fillText(label,0,-101)
  if(remain<.65){
   const t=1-remain/.65
   sheet('List11B',Math.min(7,Math.floor(t*8)),0,-320*(1-t*t),165,1,192)
  }
 }else{
  const t=-remain*2
  g.globalAlpha=1-t
  ring(meteorRadius*(.62+.38*sm(t*3)),'#ffb338',8*(1-t)+1)
  g.globalAlpha=1
  sheet('List11C',Math.min(7,Math.floor(t*8)),0,0,meteorRadius*2.2,1,192)
 }
 g.restore()
}
function drawMagma(o){
 const vent=o.id==='vent',t=time+o.phase,f=t%8
 g.save();g.translate(o.x,o.y)
 const frame=vent?(f<5?0:f<6?(f-5)*2:f<7?2+(f-6)*4:6+(f-7)*2):t*8%8
 const base=Math.floor(frame),mix=sm(frame-base),key=vent?'List10':'List06'
 const size=calm?125:125+sin(t*5)*2
 sheet(key,base,0,-26,size)
 g.globalAlpha=mix
 sheet(key,(base+1)%8,0,-26,size)
 g.globalAlpha=1
 if(!calm&&!vent){
  for(let i=0;i<6;i++){
   const u=(t*.9+i*.37)%1
   const x=sin(i*13+o.phase)*31,h=19
   circle(x+u*7,-6-4*h*u*(1-u),3*sin(PI*u),'#ffe479')
  }
 }
 g.restore()
}
function drawEgg(o,age){
 const hit=Math.max(0,(o.flash||0)-time)
 const cycle=(time+o.phase)%3.2
 const tilt=calm?0:sin(cycle*16)*sm(1-cycle/.85)*.09+sin(hit*55)*hit
 g.save();g.translate(o.x,o.y+3)
 if(o.hp){
  g.save();g.rotate(tilt);g.scale(1+hit*.5,1-hit*.6)
  sheet('List07',3-o.hp,0,-22,88,4)
  g.restore()
  wild.healthSegments(0,-78,o.hp,types.egg[1])
 }else if(age<2){
  g.globalAlpha=sm((2-age)*3)
  sheet('List07',3,0,-22,88,4)
 }
 if(!calm&&(hit>0||(!o.hp&&age<.48))){
  const t=o.hp?1-hit/.14:age/.48
  g.fillStyle='#ffebbc';g.globalAlpha=1-t
  for(let i=0;i<(o.hp?4:10);i++){
   g.save();g.translate(cos(i*2.4)*t*44,-23-(60+i*6)*t+117*t*t)
   g.rotate(i+t*7);g.fillRect(-2,-3,4,6);g.restore()
  }
 }
 g.restore()
}
function gem(m,tier,bob){
 sheet('List05',tier,m.x,m.y-6-bob,54+tier*5,2)
}
function tile(id,k,x,y){
 if(id<5)return
 g.save();if(id===5&&cell(p)===k)g.globalAlpha=.52
 sheet(id===5?'List03':'List02',k%6,x+40,y+33,102,3);g.restore()
}
function circle(x,y,r,col){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,r*.74,0,0,7);g.fill()}
function sprite(o,key,i){
 let slot=dir(o)*sizes[key]+Math.min(sizes[key]-1,Math.max(0,Math.floor(i)))
 img(key,slot%10*224,Math.floor(slot/10)*196,224,196,-143,-182,287,251)
}
let bend=t=>-1.04*sm(t/7)+2.26*sm((t-7)/5)-1.4*sm((t-12)/6)+.18*sm((t-18)/5)
let masks=headless?[]:['','M0 0H138L146 141Q122 169 125 192H0Z','M0 0H163V173Q153 196 166 233H0Z','M0 0H95L99 163L131 162L163 166L183 222L146 251L107 264L69 290H0Z','M166 198L236 199L229 242L225 300L170 300L170 240Z'].map(path=>new Path2D(path))
function drawTail(c,k,i){
let [x,y]=[[200,188],[166,173],[186,203],[164,193],[201,198]][k],pts=[]
for(let n=0;n<=40;n++){
let u=n/40,a=k*PI/4+bend(i-u*2)*(.47+1.02*u),r=31*(1-u**1.36)+1
pts.push({x,y,r})
x-=4.12*sin(a);y-=2.14*cos(a)+.27*sin(PI*u)
}
const poly=(p,col,w=0)=>{c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(w){c.lineWidth=w;c.strokeStyle='#35102a';c.stroke()}}
function seg(n,m,w,color){
c.beginPath();for(let z=n;z<=m;z++){let {x,y,r}=pts[z];c.moveTo(x+r+w,y);c.arc(x,y,r+w,0,7)}c.fillStyle=color;c.fill()}
seg(0,40,2.4,'#2d0c23')
for(let z=0;z<8;z++){
let n=k>=3?z*5:35-z*5
seg(n,n+5,0,'#611c2b')
for(let [dy,col,sc] of [[.32,'#dba477',.59],[0,'#842936',.85],[-.28,'#ac3d34',.64],[-.51,'#ce5944',.36]]){
c.beginPath();for(let p=n+1;p<=n+5;p++){let {x,y,r}=pts[p];c.moveTo(x+r*sc,y+dy*r);c.ellipse(x,y+dy*r,r*sc,r*sc,0,0,7)}c.fillStyle=col;c.fill()}
}
for(let z=0;z<7;z++){
let {x,y,r}=pts[k>=3?4+z*5:34-z*5];y-=r*.72;let a=r*.57
let v=(u,v)=>[x+u*a,y+v*a],T=v(0,-1.42),B=v(.04,.54),M=v(0,-.65),R=v(1,-.48),Q=v(-1,-.48)
poly([T,R,v(.72,.16),B,v(-.8,.14),Q],'#46184f',2.2)
poly([Q,T,M,v(-.65,.05)],'#99469e');poly([T,R,v(.7,.05),M],'#6a297a');poly([Q,T,M],'#c072ca');poly([T,v(.12,-.58),M],'#ffbcff')
}
}
const patch=headless?null:document.createElement('canvas')
if(patch){patch.width=400;patch.height=320}
function dual(o,i){
 const d=dir(o),k=Math.min(d,8-d),image=images.fire
 if(!image?.naturalWidth)return
 const a=patch.getContext('2d'),slot=d*40+i
 a.clearRect(0,0,400,320);a.save()
 if(d>4){a.translate(400,0);a.scale(-1,1)}
 a.drawImage(image,slot%10*224,Math.floor(slot/10)*196,224,196,-24,-16,448,392);a.restore()
 if(k){a.globalCompositeOperation='destination-out';a.fill(masks[k]);a.globalCompositeOperation='source-over'}
 g.save();g.scale(d>4?-.64:.64,.64);g.translate(-200,-268)
 if(k<3)drawTail(g,k,(time-o.tail)*24)
 if(k===3){g.fillStyle='#702335';g.beginPath();g.ellipse(133,194,30,32,0,0,7);g.fill()}
 g.drawImage(patch,0,0)
 if(k>=3)drawTail(g,k,(time-o.tail)*24)
 g.restore()
}
function flameVisible(o,t){
 if(t<0||t>=windup+active)return false
 const m=cone(o)
 const radius=t<windup?R+8:480
 return screenBounds(m,radius,radius,radius,radius)
}
function flame(o,t){
 if(!flameVisible(o,t))return
 let m=cone(o)
 g.save();g.translate(m.x-o.x,m.y-o.y);g.scale(1,aspect);g.rotate(m.a)
 if(t<windup)sector(g,R,half,t/windup)
 else if(t<windup+active){g.scale(1,1/aspect);breath(g,(t-windup)*20,0,reach(t-windup))}
 g.restore()
}
function draw(o){
 if(o.id==='vent'||o.id==='pool')return
 let t=time-o.t,d=dir(o),f=Math.floor(t*20),s=o.state
 if(o.id==='egg'||o.id==='rock'){
 if(!screenBounds(o,78,112,78,70))return
 if(o.id==='egg')drawEgg(o,t)
 else if(o.hp||t<2)sheet('List09',o.hp?Math.min(2,types[o.id][1]-o.hp):3,o.x,o.y-19,88,4)
 if(o.food&&t<18)sheet('Meat',0,o.x,o.y-18-40*sin(PI*Math.min(1,t*2)),53,3)
 return}
 if(!o.hp&&t>=.9)return
 const bodyVisible=o.id==='turtle'?screenBounds(o,226,300,226,152):screenBounds(o,o.victim?740:260,o.victim?740:260,o.victim?740:260,o.victim?740:260)
 if(!bodyVisible){
  if(s==='fire'&&flameVisible(o,t)){
   g.save();g.translate(o.x,o.y)
   if(o.flash>time)g.filter='brightness(1.65)'
   flame(o,t);g.restore()
  }
  return
 }
 g.save();g.translate(o.x,o.y)
 if(o.flash>time)g.filter='brightness(1.65)'
 if(o.id==='turtle'){
 let k='tIdle',i=Math.floor(time*10)%8
 if(s==='dead'){k='Soft19';i=Math.min(7,f>>1);d=0}
 else if(s==='spin'){k=t<.55?'List16':'List17';if(t>=.55)d=0;else i=Math.min(7,Math.floor(t*14))}
 else if(s==='walk')k='tWalk'
 else if(f>=8&&f<56){k='Yawn-'+(1+Math.floor((f-8)/16));i=(f>>1)%8}
 g.imageSmoothingEnabled=false
 img(k,140*i,d*140,140,140,-224,-298,448,448)
 }else{
 let key=s,i=f
 if(s==='idle'||s==='walk'){i=Math.floor(t*14)%16;if(o.flash>time-.31){key='hit';i=Math.floor((time-o.flash+.14)*28)}}
 if(s==='run'){i=f%16;rexFX(g,'dust',0,0,t*2.5,o.a)}
 if(s==='fire'){const elapsed=t-windup
 i=elapsed<0?Math.floor(12*t/windup):elapsed<active?12+Math.floor(elapsed*20)%18:30+Math.floor((elapsed-active)*20)
 if(d>=3&&d<=5)flame(o,t)}
 if(s==='chew'){if(f<10){key='bite';i=f+10}else i=(f-10)%24}
 if(s==='dead'){for(let k=0;k<9;k++){let u=sm((t-.25)/.6);circle(cos(k*2.4)*(24+69*u),-30-sin(k*2.4)*42*u-u*32,18*sin(PI*u),k%2?'#c68256':'#674255')}key='hit';i=Math.min(f,13);g.globalAlpha=1-sm((t-.4)*2);g.translate(0,15*sm(t*3));g.rotate(.72*sm(t*2)*(cos(o.a)>0?1:-1))}
 if(time-o.tail<1.08&&['idle','walk','run'].includes(s)&&o.hp) {key='tail';i=(time-o.tail)*24}
 if(o.hp)circle(0,0,62,'#180f2855')
 if(key==='fire'&&time-o.tail<1.08)dual(o,i);else sprite(o,key,i)
 if(s==='fire'&&(d<3||d>5))flame(o,t)
 if(s==='fire'&&t<windup){
  g.save();g.textAlign='center';g.font='900 19px system-ui';g.lineWidth=5
  g.strokeStyle='#451022';g.fillStyle='#fff3a0'
  g.strokeText('⚠ PHUN LỬA',0,-174);g.fillText('⚠ PHUN LỬA',0,-174);g.restore()
 }
 if(s==='rage'||s==='run'){let m=cone(o);for(let j=0;j<4;j++){let u=(t+j*.05)%1.1;if(u<.37){u/=.37;circle(m.x+cos(m.a)*(20+32*u),m.y-21-28*u,9*sin(PI*u),'#fff1d9c9')}}}
 if(s==='rage')rexFX(g,'anger',44,-159,Math.min(1,t*.8))
 if(time-o.tail<.56&&o.hp){
 let a=sm((time-o.tail-.1)/.42)
 g.save();g.scale(1,.74);chiefTrail(g,151,o.rear+PI-1.1+a*2.2,1,Math.min(1.6,a*2.2),25,true);g.restore()}
 if(o.victim){
 if(s==='chew'&&f<7||s==='release'&&f>=8&&f<16){
 let z=s==='chew'?f/7:(f-8)/8,m=cone(o)
 for(let j=0;j<8;j++){let a=m.a+(j-3.5)*.44,l=20+z*(45+j%3*15)
 g.save();g.translate(m.x+cos(a)*l,m.y+sin(a)*l*.74);g.rotate(a)
 g.fillStyle=s==='chew'?'#ffe288':'#c7edfa';g.beginPath();g.ellipse(0,0,12*(1-z),3*(1-z),0,0,7);g.fill();g.restore()}}
 let q=o.victim,pos=s==='release'?tracks[D[d]][Math.min(29,f)]:f<2?grab[D[d]][f]:null
 if(pos&&!pos.behind){
 if(s==='release'&&f>=20&&o.land)pos={...pos,x:(o.land.x-o.x)/.64,y:(o.land.y-o.y-28)/.64}
 g.save();g.translate(pos.x*.64,pos.y*.64+28*pos.scale);g.rotate(pos.rot);g.scale(pos.scale,pos.scale)
 let keep=[q.x,q.y,q.rexHold];q.x=q.y=0;q.rexHold=null
 try{drawCaptured(q)}finally{[q.x,q.y,q.rexHold]=keep;g.restore()}
 if(pos.front)sprite(o,s==='release'?'jaw':'snap',s==='release'?f-6:f)}
 if(q===p&&(s==='chew'||f<6)){
 rexFX(g,'escape',0,-200,o.clicks/18,0,time-o.pulse<.07)
 g.fillStyle='#20251f';g.fillRect(-32,-251,64,10);g.fillStyle='#75ffad';g.fillRect(-30,-249,60*q.hp/maxHp(q),6)}
 }
 }
 g.restore()
 if(o.hp){
  const rex=o.id==='rex'
  wild.healthSegments(o.x,o.y-(rex?(o.victim?286:156):216),o.hp,types[o.id][1],rex?12:14)
 }
}
let prepared=false,practicePrepared=false
function cancelPrepare(){
 prepared=practicePrepared=false;images={};artJob=null;terrain=null
}
async function prepare(mode,map){
 prepared=(mode==='ffa'||mode==='practice')&&map==='crater'
 practicePrepared=prepared&&mode==='practice'
 if(!prepared){
  cancelPrepare()
  return
 }
 if(headless)return
 const target=images
 artJob??=loadArt(target).catch(error=>{if(target===images)artJob=null;throw error})
 await artJob
}
const botMeteorTokens=new WeakMap()
function botMeteors(q){
 return storms.filter(m=>time>=m.t&&time-m.t<impactAt&&dist(q,m)<meteorRadius+420).map(m=>{
  let token=botMeteorTokens.get(m)
  if(!token){token={};botMeteorTokens.set(m,token)}
  return {token,x:m.x,y:m.y,r:meteorRadius,locked:time-m.t>=tracking,left:impactAt-(time-m.t)}
 })
}
function botLava(q){
 return list.filter(o=>!o.remove&&(o.id==='pool'||o.id==='vent')&&Math.abs(o.x-q.x)<680&&Math.abs(o.y-q.y)<680)
}
function danger(q,meteors=true){
 if(meteors)for(const m of storms){
  const age=time-m.t
  if(age>=tracking&&age<impactAt&&(q.x-m.x)**2+(q.y-m.y)**2<(meteorRadius+22)**2)return m
 }
 for(const o of list){
  if(o.remove||Math.abs(q.x-o.x)>440||Math.abs(q.y-o.y)>440)continue
  if(o.state==='fire'){
   const m=cone(o),x=q.x-m.x,y=(q.y-m.y)/aspect,d=Math.hypot(x,y)
   if(d<R+24&&x*cos(m.a)+y*sin(m.a)>=d*.45&&clearPath(o,q))return m
  }
  if(!meteors&&o.id==='rex'&&['rage','run','bite'].includes(o.state)&&dist(q,o)<235&&clearPath(q,o))return o
  if(!meteors&&o.id==='turtle'&&o.state==='spin'&&dist(q,o)<140&&clearPath(q,o))return o
  if((o.id==='pool'||o.id==='vent'&&(time+o.phase)%8>5.4)&&(q.x-o.x)**2+(q.y-o.y)**2<82**2)return o
 }
 return null
}
function spawnHazard(point,radius){
 let count=0
 for(const m of storms){
  const age=time-m.t
  if(age>=tracking&&age<impactAt&&!m.hit&&dist(point,m)<meteorRadius+radius)count++
 }
 for(const o of list){
  if(o.remove||!o.hp||o.id!=='rex'||o.state!=='fire'||time<o.t||time-o.t>=windup+active||Math.abs(point.x-o.x)>R+radius+130||Math.abs(point.y-o.y)>R+radius+130)continue
  const m=cone(o),x=point.x-m.x,y=(point.y-m.y)/aspect,d=Math.hypot(x,y),pad=radius/aspect
  if(d<R+pad&&x*cos(m.a)+y*sin(m.a)>=d*.5-pad&&clearPath(o,point))count++
 }
 return count
}
function radar(s){
 for(let o of list)if(o.hp&&o.id==='rex'){g.fillStyle='#ff542c';g.beginPath();g.arc(o.x*s/T,o.y*s/T,4,0,7);g.fill()}
}
const grab={"S":[{"x":0,"y":-141,"scale":0.46,"rot":0,"front":true},{"x":0,"y":-141,"scale":0.46,"rot":0,"front":true}],"SE":[{"x":96,"y":-103,"scale":0.46,"rot":0,"front":true},{"x":96,"y":-103,"scale":0.46,"rot":0,"front":true}],"E":[{"x":135,"y":-87,"scale":0.46,"rot":0,"front":true},{"x":134,"y":-86,"scale":0.46,"rot":0,"front":true}],"NE":[{"x":90,"y":-127,"scale":0.46,"rot":0,"front":true},{"x":90,"y":-127,"scale":0.46,"rot":0,"front":true}],"N":[{"x":44,"y":-199,"scale":0.46,"rot":0,"front":true},{"x":44,"y":-199,"scale":0.46,"rot":0,"front":true}],"NW":[{"x":-90,"y":-127,"scale":0.46,"rot":0,"front":true},{"x":-90,"y":-127,"scale":0.46,"rot":0,"front":true}],"W":[{"x":-135,"y":-87,"scale":0.46,"rot":0,"front":true},{"x":-134,"y":-86,"scale":0.46,"rot":0,"front":true}],"SW":[{"x":-96,"y":-103,"scale":0.46,"rot":0,"front":true},{"x":-96,"y":-103,"scale":0.46,"rot":0,"front":true}]}
function wireId(o){
 if(!wireIds.has(o))wireIds.set(o,++wireSeq)
 return wireIds.get(o)
}
function projectFor({viewer,includeActor,includeMeteor}={}){
 if(!on)return {actors:[],meteors:[]}
 const actors=[],meteors=[]
 for(const o of list){
  const id=wireId(o)
  if(o.remove||!Object.hasOwn(types,o.id)||![o.x,o.y,o.a,o.r,o.hp,o.t].every(Number.isFinite)||typeof o.state!=='string'||!includeActor?.(o))continue
  const result={id,kind:o.id,x:o.x,y:o.y,a:o.a,r:o.r,hp:o.hp,state:o.state,t:o.t}
  for(const key of ['phase','flash','tail','rear'])if(Number.isFinite(o[key]))result[key]=o[key]
  if(o.food)result.food=true
  if(viewer&&o.victim===viewer&&Number.isInteger(o.clicks)&&o.clicks>=0&&o.clicks<=18){
   result.ownEscape={clicks:o.clicks}
   if(Number.isFinite(o.pulse))result.ownEscape.pulse=o.pulse
  }
  actors.push(result)
 }
 for(const o of storms){
  const id=wireId(o),age=time-o.t
  if(![o.x,o.y,o.t].every(Number.isFinite)||age<0||age>=impactAt+.5||!includeMeteor?.(o)||age<tracking&&(!viewer||o.target!==viewer))continue
  meteors.push({id,kind:'meteor',x:o.x,y:o.y,t:o.t,r:meteorRadius,locked:age>=tracking,hit:!!o.hit})
 }
 return {actors,meteors}
}
return {get on(){return on},prepare,cancelPrepare,select,reset,practiceAdd,practiceMeteor,held,pressEscape:captureInput.pressEscape,hit,danger,spawnHazard,botMeteors,botLava,tick,projectFor,draw:headless?silent:draw,radar:headless?silent:radar,floor:headless?silent:floor,tile:headless?silent:tile,gem:headless?silent:gem}
}
const crater=createCraterRuntime({headless:typeof window==='undefined'||typeof document==='undefined'})
function drawCaptured(q){q.craterSprite=true;try{draw(q)}finally{delete q.craterSprite}}
