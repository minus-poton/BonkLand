const pirateHero=registerHero({
  id:'pirate',name:'Hải Tặc',label:'Đấu sĩ',tone:'#eda441',color:'#ffcc57',
  ...classStats('frontliner',[
   {duration:26/60,impact:14/60,arc:1.24,kick:45},
   {duration:24/60,impact:11/60,arc:1.34,kick:55},
   {duration:45/60,impact:18/60,arc:1.18,kick:85}
  ]),
  sprites:{actions:{0:'heroes/pirate/idle.webp',1:'heroes/pirate/walk.webp'}},
  skills:[
   {name:'Súng hỏa mai',hint:'Bắn thẳng gây 140% sát thương đòn đánh thứ nhất.',icon:'heroes/pirate/icon-q.webp',firearm:'Q',act:2,duration:28/60,impact:.15,damage:22.4,basicDamageMult:1.4,projectileRange:360,speedMult:1350/950,hitboxHalfWidth:4,kick:0,cooldown:6},
   {name:'Đại bác',hint:'Bắn đạn pháo gây 200% sát thương đòn đánh thứ nhất. Khi đang hồi, dùng một bom để bắn thêm mà vẫn giữ thời điểm hồi ban đầu.',icon:'heroes/pirate/icon-e.webp',firearm:'E',act:3,duration:1.6,impact:.55,damage:32,basicDamageMult:2,projectileRange:400,speedMult:760/950,hitboxHalfWidth:14,kick:0,cooldown:12}
  ]
 })
