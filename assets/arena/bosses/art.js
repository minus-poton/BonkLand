function drawArenaBoss(c,boss,state,t,left=false){
const ink='#301620',gold='#ffb21c',sun='#fff298',red='#e52135',dark='#92142b',milk='#fff4d0',tan='#da925c',fur='#a74324',mane='#56212a',pink='#fe8370',pi=Math.PI,{sin,cos}=Math
function part(x,y,r,f,s=1,v=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,v);f();c.restore()}
function fill(p,a,w=3){if(a){c.fillStyle=a;c.fill(p)}if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}}
function p(d,a,w){fill(new Path2D(d),a,w)}
function e(x,y,r,h,a,w,r0=0){let q=new Path2D();q.ellipse(x,y,r,h,r0,0,2*pi);fill(q,a,w)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function star(x,y,s,r=0){part(x,y,r,()=>p('M0 -12 L3 -4 12 0 3 4 0 12 -3 4 -12 0 -3 -4Z',sun,1.2),s,s)}
function crown(){p('M-30 -29 L-12 -18 0 -37 12 -18 30 -29 23 0 Q0 -7 -23 0Z',grad(-33,0,sun,gold,'#da6513'))
for(let i of [-1,0,1])e(i*29,i?-29:-38,4,4,sun,2)
p('M-24 -5 Q0 -12 24 -5 L24 2 Q0 -4 -24 2Z',gold,2)
p('M0 -27 L9 -16 0 -6 -9 -16Z',red,2);e(-2,-19,2,3,'white',0)}
function spore(x,y,r,s){part(x,y,r,()=>{e(0,2,6,8,milk,2);p('M-12 0 Q-12 -13 0 -13 Q12 -13 12 0 Q0 4 -12 0Z',red,2);e(-3,-8,4,3,milk,0)},s,s)}
c.save();c.lineJoin=c.lineCap='round';c.translate(160,240);if(left)c.scale(-1,1)
let a=t*2*pi,b=sin(a),h=sin(t*pi),hit=state==='hit',drop=state==='drop',dead=state==='death'
if(boss==='mushroom-king'){
let u=dead?Math.max(0,(t-.38)/.62):drop?Math.max(0,(t-.24)/.76):0
let jump=dead?0:drop?-21*sin(pi*u):0
if(!dead||!u)part(hit?8*sin(a*2)*h:drop?5*sin(a*3)*h:0,jump,0,()=>{
let lift=dead?18*sin(t*10):hit?19*h:drop?8*sin(a*3):4*b
p('M-40 -71 Q-53 -19 -86 -8 Q-54 6 0 -5 Q54 6 86 -8 Q53 -19 40 -71Z',grad(-65,0,red,dark),4)
for(let i of [-1,1])part(0,0,0,()=>{
p('M36 -47 Q46 -14 79 -12 Q93 -10 84 -3 Q48 4 33 -13Z',milk)
e(25,-9,18,9,'#8c4230',3,-.15)
},i,1)
p('M-36 -90 C-29 -46 -56 -36 -37 -17 Q0 5 37 -17 C56 -36 29 -46 36 -90Z',grad(-73,-12,tan,milk,'#efbc7d'),4)
for(let i of [-1,1])part(0,0,0,()=>{
e(36,-42,9,9,gold);e(36,-42,5,5,red,1.5)
part(54,-31-lift*.25+(drop?-24*h:3*b),-.3,()=>{e(0,0,14,14,tan);e(1,-3,12,10,milk,1.7);p('M-6 -9 L-6 -5 M1 -11 L1 -6',null,1.5);e(-9,2,6,5,milk,2)})
},i,1)
part(0,lift*.44,0,()=>{
for(let i of [-1,1])part(0,0,0,()=>{
if(hit||dead)p('M21 -60 L9 -55 21 -52',null,4)
else{e(14,-54,6,9,ink,0);e(12,-56,2,3,'white',0);p('M4 -57 L24 -66',null,5)}
e(25,-47,5,2,'#ee8870',0)
},i,1)
if(hit||drop||dead){e(0,-36,10,10,ink,2);e(0,-31,7,4,red,0)}else p('M-9 -35 Q0 -43 9 -35',null,3)
})
part(0,-86+lift,hit?-.24*h:drop?.12*sin(a*3):.025*b,()=>{
e(0,0,83,16,'#b4593c',4)
for(let i=-4;i<=4;i++)p('M'+(i*11)+' -5 L'+(i*18)+' '+(14-Math.abs(i)*2),null,1.5)
p('M-85 1 C-97 -26 -54 -75 0 -73 C54 -75 97 -26 85 1 Q0 -19 -85 1Z',grad(-70,0,'#ff8753',red,dark),4)
for(let i of [-1,1])part(0,0,0,()=>{e(47,-42,16,10,milk,0,.49);e(71,-21,6,4,milk,0,.6)},i,1)
e(0,-28,17,10,milk,0);e(-31,-56,12,3,'#fff9cf',0,-.45)
part(0,-65-(hit?23*h:0),hit?.42*h:.04*b,crown)
})
})
if(u>0){if(dead){c.globalAlpha=1-u;part(0,-110-94*u+174*u*u,5*u,crown);for(let i=0;i<10;i++)e(75*cos(i*2.4)*u,-71+49*sin(i*2.4)*u,27*(1-u),24*(1-u),milk,0)}
for(let i=0;i<(dead?12:4);i++){let d=i%2?1:-1,k=(i*7%13)/13;spore(d*(20+(20+88*k)*u),-75-(300-215*k)*u+(369-215*k)*u*u,d*u*4,(1-u**6)*(1+k*.45))}
}
}else{
let run=state==='charge',walk=state==='walk',paw=state==='windup',diz=state==='stun',move=run||walk
let y=move?-Math.abs(b)*(run?12:6):paw?6:3*b
let tilt=run?.2:paw?.31:diz?.19*sin(a):.03*b
function leg(i,j){
let z=a+(i===j?pi:0)+(i<0?.45:0),s=move?sin(z):0,l=move?Math.max(0,cos(z)):0
let x=i*40+j*10,dx=move?s*(run?28:14):paw&&i===1&&j===1?19*b:0,dy=move?-l*17:paw&&i===1&&j===1?-14*Math.max(0,cos(a)):0
part(x,-39+y,0,()=>{
let end=37-y+dy
p('M-16 -8 Q-15 7 '+(dx-9)+' '+(end-5)+' L'+(dx+9)+' '+(end-5)+' Q13 5 16 -7',j<0?mane:fur,3)
part(dx,end,dx*.009,()=>p('M-10 -10 L7 -12 14 -2 Q6 2 -12 0Z',ink,2))
})}
for(let i of [-1,1])leg(i,-1)
part(0,y,0,()=>{
part(-65,-62,.18*b,()=>p('M0 0 C-44 14 -40 -28 -25 -17 C-17 -7 -38 -2 -44 -23',null,5))
e(-12,-58,68,43,grad(-88,-22,'#e68136',fur,mane),4)
p('M-72 -63 Q-77 -80 -59 -96 L-63 -83 Q-44 -115 -15 -114 L-24 -103 Q-3 -124 33 -117 L26 -109 Q49 -112 61 -85 L13 -39 -1 -62 -23 -56 -16 -74 -43 -66 -37 -78Z',grad(-115,-54,'#91312a',mane,ink),4)
p('M-47 -91 Q-37 -104 -23 -106 L-36 -95 -24 -98Z','#cc5533',0)
})
for(let i of [-1,1])leg(i,1)
part(38,-66+y+(paw?16:run?13:diz?12:0),tilt,()=>{
p('M18 -30 Q55 -67 45 -26 L34 -9Z',mane)
p('M-31 -24 Q-6 -59 30 -33 Q48 -22 51 10 Q51 38 10 41 Q-18 42 -30 24 L-42 29 -37 8 -49 12Z',grad(-45,39,'#ea7835',fur,mane),4)
p('M-24 -10 Q-48 -20 -43 -49 Q-18 -48 -8 -28Z',mane)
p('M-25 -19 L-37 -41 Q-25 -38 -16 -29Z',pink,0)
p('M-20 -34 Q-27 -53 -39 -62 Q-9 -62 6 -46 L-2 -62 Q23 -57 28 -27 L16 -35 20 -19 -2 -30 -5 -19Z',mane)
p('M42 18 Q64 16 54 -8 Q76 13 52 27Z',milk)
if(diz)p('M-1 -12 L15 3 M0 3 L15 -12 M33 -10 L42 0 M33 0 L42 -10',null,4)
else{e(9,-3,11,9,gold,3);e(14,-3,5,7,ink,0);e(12,-6,2,2,'white',0);p('M-8 -18 L21 -6 M31 -6 L40 -17',null,6)}
e(28,21,19,12,ink,1);e(28,27,12,4,red,0)
e(38,12,23,16,grad(-3,27,'#ffb082',pink,'#ca4a48'),3,-.18)
for(let i of [31,48])e(i,11,4,7,ink,0,.23)
p('M16 20 Q-12 20 -14 -9 Q-34 29 7 34Z',grad(0,34,'white',milk,tan),3)
p('M-6 11 Q-2 19 8 22',null,1.5)
if(paw||run)for(let i of [0,1,2])e(64+i*8,13-i*4+3*b,5-i,3,milk,0)
})
if(diz)for(let i=0;i<3;i++){let z=a+i*2*pi/3;star(38+47*cos(z),-131+12*sin(z),.86+.2*sin(z),z)}
if(paw)for(let i=0;i<5;i++){let u=(t+i/5)%1;e(40-84*u,-4-14*sin(pi*u),6*(1-u),4*(1-u),tan,0)}
}
c.restore()
}
