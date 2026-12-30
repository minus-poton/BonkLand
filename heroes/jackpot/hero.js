const jackpotHero=registerHero({
 id:'jackpot',name:'Jackpot',label:'Marksman',tone:'#e79c42',color:'#ffce63',
 ...classStats('marksman',[.22,.24,.38].map((impact,i)=>({duration:[.64,.64,.92][i],impact,kick:0,chip:i+1,hitboxHalfWidth:7})),{hp:85,speed:155}),
 sprites:{actions:Object.fromEntries(['idle','walk','atk1','atk2','atk3','dash','hit','airborne'].map((k,i)=>[i,'heroes/jackpot/'+k+'.webp']))},
 skills:[
 {name:'Gian Lận Vận May',passiveSlot:true,icon:'heroes/jackpot/q.svg',hint:'Giảm 50% hiệu ứng bất lợi từ tướng, giảm một nửa sát thương và hiệu ứng vật phẩm bản đồ. Cường hóa vật phẩm sử dụng. Không giảm sát thương vũ khí hoặc vật phẩm do chiêu tướng tạo ra.'},
 {name:'Trúng Độc Đắc',icon:'heroes/jackpot/e.svg',cooldown:12,hint:'Quay 777 trong 2,2 giây. Ưu tiên Nam châm và Khiên khi an toàn, Bom và Kiếm khi giao tranh, Khiên, Nấm và Chuối khi bị vây, Đùi gà khi ít máu. Nhấn E lần nữa để dùng thưởng và bắt đầu hồi chiêu. Mất thưởng khi bị hạ.'}
 ]
})

const jackpotOdds={
 items:['bomb','sword','chicken','shield','giant-mushroom','banana-peel','morph-charm','magnet'],
 fullIdle:[10,10,0,20,10,10,15,25],
 healthy:{
  idle:[18,20,6,16,8,6,5,21],
  combat:[30,35,5,8,12,5,3,2],
  crowded:[15,18,5,22,20,15,4,1]
 },
 low:{
  idle:[12,15,30,12,7,5,7,12],
  combat:[20,25,25,10,9,5,5,1],
  crowded:[9,11,25,20,16,13,5,1]
 },
 critical:{
  idle:[7,10,45,12,6,5,8,7],
  combat:[12,18,38,12,8,5,6,1],
  crowded:[5,8,38,20,12,10,6,1]
 }
}
function jackpotWeights(q){
 const ratio=q.hp/maxHp(q)
 const band=ratio<.25?'critical':ratio<=.5?'low':'healthy'
 let mode=time-q.duelAt<=4?'combat':'idle'
 let count=0
 for(const other of units){
  if(other===q||!other.hp||dist(q,other)>320||!visible(other,q)||!clearPath(q,other))continue
  if(++count===2){mode='crowded';break}
 }
 const weights=(mode==='idle'&&ratio>=1?jackpotOdds.fullIdle:jackpotOdds[band][mode]).slice()
 if(q.shield-time>2.5)weights[3]*=.2
 if(q.large-time>2)weights[4]*=.2
 if(q.magnet-time>5)weights[7]*=.2
 return weights
}
function rollJackpot(q){
 const weights=jackpotWeights(q)
 let pick=simulationRandom()*weights.reduce((a,b)=>a+b,0)
 for(let i=0;i<weights.length;i++){
  pick-=weights[i]
  if(pick<0)return jackpotOdds.items[i]
 }
 return jackpotOdds.items.at(-1)
}
