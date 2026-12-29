const pokerSuits=['heart','diamond','spade','club']
const pokerSuitMeta={
 heart:{name:'Cơ',symbol:'♥',color:'#ff4b72',edge:'#4d0d20',ranged:true},
 diamond:{name:'Rô',symbol:'♦',color:'#42e3ff',edge:'#0a3d52',ranged:true},
 spade:{name:'Bích',symbol:'♠',color:'#b66bff',edge:'#290f45',ranged:false},
 club:{name:'Tép',symbol:'♣',color:'#38e88c',edge:'#0b2419',ranged:false}
}
const pokerRangedMoves=[
 {duration:.52,impact:.20,damage:14,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.56,impact:.22,damage:16,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'},
 {duration:.66,impact:.28,damage:20,projectileRange:210,speedMult:800/950,kick:0,pokerCard:'basic'}
]
const pokerMeleeBaseRange=95/1.78
const pokerMeleeMoves=[
 {duration:.50,impact:.20,damage:18,range:pokerMeleeBaseRange,arc:1.2,kick:90,pokerStaff:1},
 {duration:.56,impact:.24,damage:22,range:pokerMeleeBaseRange,arc:1.35,kick:115,pokerStaff:2},
 {duration:.68,impact:.30,damage:30,range:pokerMeleeBaseRange,arc:1.05,kick:180,pokerStaff:3}
]
const pokerManHero=registerHero({
 id:'poker-man',name:'Poker-man',label:'Assassin',tone:'#f5cb42',color:'#ff4fd8',
 hp:100,hpPerLevel:.07,dmgPerLevel:.055,stamina:4,speed:160,
 basic:pokerRangedMoves,
 meleeBasic:pokerMeleeMoves,
 skills:[
  {name:'Bốc Bài',hint:'Mặc định chất Cơ. Bấm Q quay ngẫu nhiên 3 chất còn lại trong 9 giây (1 giây/chất), bấm Q lần nữa để chốt chất. Hồi 9 giây sau khi chọn xong hoặc hết thời gian.',icon:'heroes/poker-man/q.png',poker:'q',cooldown:9},
  {name:'Liên Hoàn Cơ',hint:'Cơ: phi 3 lá thẳng hàng trong 0,75s (+25% tốc chạy, di chuyển & lướt được, 90% dame đòn 1, tầm 225, scale Thần bài). Rô: phi 1 lá tầm 250, 850 đv/s (100% dame đòn 3, scale Thần bài) gây Tê liệt 2s, 3 đòn kế +15% tốc bay & tốc đánh. Bích: miễn khống chế khi còn cường hóa, +100% tốc 1s, đòn kế nhảy áp sát & đánh đòn 3 +20% dame. Tép: giải khống chế, tàng hình 3s, +30% tốc & hồi 30% HP.',icon:'heroes/poker-man/e-heart.png',poker:'e',cooldown:9}
 ],
 suitForms:[
  {
   id:'heart',name:'♥ Cơ',accent:'#ff4b72',stamina:3,basic:pokerRangedMoves,
   playstyle:['Đánh xa · Phi bài dồn sát thương','Dạng mặc định khi vào trận. Phi bài tầm 210 đv (3 vạch lướt); dùng E tung 3 lá bài liên tiếp thẳng hàng.'],
   eSkill:{name:'Liên Hoàn Cơ',hint:'Phi 3 lá bài liên tiếp thẳng hàng trong 0,75 giây (tầm 225 đv, 800 đv/s), mỗi lá gây 90% sát thương đòn đánh thường thứ nhất (nhận thêm sát thương từ Thần bài). Tăng 25% tốc chạy và có thể di chuyển, lướt trong lúc tung chiêu.',icon:'heroes/poker-man/e-heart.png',cooldown:9}
  },
  {
   id:'diamond',name:'♦ Rô',accent:'#42e3ff',stamina:3,basic:pokerRangedMoves,
   playstyle:['Đánh xa · Khống chế Tê liệt','Phi bài tầm 210 đv (3 vạch lướt); dùng E phi lá bài Rô gây 100% sát thương đòn 3, Tê liệt 2s và cường hóa 3 đòn đánh kế.'],
   eSkill:{name:'Băng hoại rô',hint:'Phi 1 lá bài tầm 250 đv (850 đv/s, hitbox rộng 80% kéo Druid Gấu), gây 100% sát thương đòn đánh thường thứ 3 (nhận thêm sát thương từ Thần bài) và gây Tê liệt 2 giây. Sau khi dùng, 3 đòn đánh thường kế tiếp tăng 15% tốc độ bay và 15% tốc độ đánh.',icon:'heroes/poker-man/e-diamond.png',cooldown:9}
  },
  {
   id:'spade',name:'♠ Bích',accent:'#b66bff',stamina:4,basic:pokerMeleeMoves,
   playstyle:['Cận chiến · Nhảy áp sát miễn khống chế','Dùng gậy Bo tầm 95 đv (4 vạch lướt); bật E miễn khống chế, +100% tốc 1s và nhảy tới mục tiêu giáng đòn 3 (+20% dame).'],
   eSkill:{name:'Bích Ám Sát',hint:'Tăng 100% tốc chạy trong 1 giây; trong lúc còn hiệu lực đòn cường hóa được miễn mọi khống chế và hiệu ứng bất lợi. Đòn kế nhảy tới mục tiêu trong tầm ×2 (190 đv) và giáng đòn thứ 3 gây thêm 20% sát thương. Hồi 9 giây đếm sau khi đánh xong.',icon:'heroes/poker-man/e-spade.png',cooldown:9}
  },
  {
   id:'club',name:'♣ Tép',accent:'#38e88c',stamina:4,basic:pokerMeleeMoves,
   playstyle:['Cận chiến · Giải khống chế & tàng hình','Dùng gậy Bo tầm 95 đv (4 vạch lướt); bấm E giải khống chế, tàng hình 3s, tăng tốc và hồi 30% HP.'],
   eSkill:{name:'Tép Sinh Tồn',hint:'Giải mọi hiệu ứng bất lợi, tàng hình trong 3 giây (ẩn khỏi kẻ địch; mất tàng hình khi tấn công, dùng kỹ năng hoặc bị đánh trúng), tăng 30% tốc chạy và hồi 30% máu tối đa trong 3 giây (10%/giây).',icon:'heroes/poker-man/e-club.png',cooldown:9}
  }
 ],
 passives:[
  ['poker_cunning','Xảo quyệt',6,'Khi dùng Q lập tức tăng 25% tốc chạy trong 1,5 giây và hồi 10% máu tối đa.','p1'],
  ['poker_long_staff','Chày từ ta',9,'Đòn đánh từ gậy khi ở chất Tép/Bích tăng tầm đánh lên 110 đv (95 → 110 đv).','p2'],
  ['poker_card_god','Thần bài',12,'Tăng 10% sát thương của đòn đánh cơ bản khi ở dạng Cơ/Rô.','p3']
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
