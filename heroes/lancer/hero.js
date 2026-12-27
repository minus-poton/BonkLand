const lancerHero=registerHero({
 id:'lancer',name:'Thương thủ',label:'Đấu sĩ',tone:'#da8340',color:'#ffc34a',
 ...classStats('frontliner',[
  {duration:.52,impact:.22,arc:.52,range:57,kick:68},
  {duration:.58,impact:.26,arc:1.18,range:52,kick:100},
  {duration:.72,impact:.34,arc:.48,range:61,kick:165}
 ],{hp:112,speed:147,combo:[16,19,26]}),
 skills:[
  {name:'Liên Thương',hint:'Đâm thẳng 5 nhát 6 sát thương và một nhát 12 sát thương, tầm 110. Hồi 8 giây.',icon:'heroes/lancer/q.png',act:2,lance:'q',duration:1.36,impact:.16,damage:6,range:62,arc:.5,kick:0,cooldown:8},
  {name:'Thiết Kỵ',hint:'Lên ngựa sau 0,6 giây. Phi 320 đơn vị, gây 24 sát thương một lần và liên tục đẩy địch. Miễn khống chế trên yên trong 1,5 giây. Hồi 14 giây.',icon:'heroes/lancer/e.png',act:2,lance:'e',duration:2.42,impact:.64,damage:24,range:38,arc:1,kick:0,cooldown:14}
 ],
 passives:[
  ['lance_point','Mũi nhọn',6,'Đòn thường thứ ba gây thêm 5 sát thương cơ bản.','tip'],
  ['lance_flurry','Phá trận',9,'Nhát cuối Liên Thương tăng từ 12 lên 20 sát thương.','q'],
  ['lance_horse','Kỵ binh',12,'Giảm 3 giây hồi Thiết Kỵ.','e']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Thương thủ',icon:'heroes/lancer/'+icon+'.png',accent:'#ffd56f',bg:['#783624','#290e22']})),
 sprites:{actions:{0:'heroes/lancer/idle.png',1:'heroes/lancer/run.png'}}
})
