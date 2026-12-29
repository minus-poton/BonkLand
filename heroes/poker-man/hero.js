const pokerSuits=['heart','diamond','spade','club']
const pokerSuitMeta={
 heart:{name:'Cơ',symbol:'♥',color:'#ff4b72',edge:'#4d0d20',ranged:true},
 diamond:{name:'Rô',symbol:'♦',color:'#42e3ff',edge:'#0a3d52',ranged:true},
 spade:{name:'Bích',symbol:'♠',color:'#b66bff',edge:'#290f45',ranged:false},
 club:{name:'Tép',symbol:'♣',color:'#38e88c',edge:'#0b2419',ranged:false}
}
const pokerRangedMoves=[
 {duration:.52,impact:.20,damage:14,projectileRange:220,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.56,impact:.22,damage:16,projectileRange:220,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.66,impact:.28,damage:20,projectileRange:220,speedMult:800/950,kick:0,pokerCard:'basic'}
]
const pokerMeleeBaseRange=95/1.78
const pokerMeleeMoves=[
 {duration:.50,impact:.20,damage:18,range:pokerMeleeBaseRange,arc:1.2,kick:90,pokerStaff:1},
 {duration:.56,impact:.24,damage:22,range:pokerMeleeBaseRange,arc:1.35,kick:115,pokerStaff:2},
 {duration:.68,impact:.30,damage:30,range:pokerMeleeBaseRange,arc:1.05,kick:180,pokerStaff:3}
]
const pokerManHero=registerHero({
 id:'poker-man',name:'Poker-man',label:'Assassin',tone:'#f5cb42',color:'#ff4fd8',
 hp:100,hpPerLevel:.07,dmgPerLevel:.055,stamina:4,speed:165,
 basic:pokerRangedMoves,
 meleeBasic:pokerMeleeMoves,
 skills:[
  {name:'Bốc Bài',hint:'Mặc định chất Cơ. Bấm Q quay lần lượt 3 chất còn lại trong 9 giây (1 giây/chất), bấm Q lần nữa để chốt chất. Hồi 9 giây sau khi chọn xong hoặc hết thời gian.',icon:'heroes/poker-man/q.png',poker:'q',cooldown:9},
  {name:'Thế Bài',hint:'Cơ: phi 3 lá thẳng hàng trong 0,9s (2/3 dame đòn 2, tầm 220). Rô: phi 1 lá (100% dame đòn 3, tầm 225) gây Tê liệt 2s. Bích: +100% tốc 1s, đòn kế nhảy tới mục tiêu trong tầm và là đòn 3. Tép: giải & miễn mọi hiệu ứng, +30% tốc, hồi 30% HP trong 3s.',icon:'heroes/poker-man/e.png',poker:'e',cooldown:9}
 ],
 passives:[
  ['poker_cunning','Xảo quyệt',6,'Khi dùng Q lập tức tăng 25% tốc chạy trong 1,5 giây.','p1'],
  ['poker_long_staff','Chày từ ta',9,'Đòn đánh từ gậy khi ở chất Tép/Bích tăng 25% tầm đánh (95 → 118,75 đv).','p2'],
  ['poker_card_god','Thần bài',12,'Tăng 20% sát thương của đòn đánh cơ bản khi ở dạng Cơ/Rô.','p3']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Poker-man',icon:'heroes/poker-man/'+icon+'.png',accent:'#ff4fd8',bg:['#4a1746','#1b0c22']})),
 sprites:{
  idleFps:6,
  actions:{
   0:'heroes/poker-man/idle.png',
   1:'heroes/poker-man/run.png',
   2:'heroes/poker-man/atk1.png',
   3:'heroes/poker-man/atk2.png',
   4:'heroes/poker-man/atk3.png',
   5:'heroes/poker-man/dash.png',
   6:'heroes/poker-man/hit.png',
   7:'heroes/poker-man/knockup.png'
  }
 }
})
