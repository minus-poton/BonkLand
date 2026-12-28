const lancerMountDelay=.35,lancerRideStart=.39,lancerRideEnd=1.85,lancerRideFinish=2.17,lancerRideDistance=420
const lancerHero=registerHero({
 id:'lancer',name:'Lancerlong',label:'Đấu sĩ',tone:'#da8340',color:'#ffc34a',
 ...classStats('frontliner',[
  {duration:.52,impact:.22,arc:.52,range:57,kick:68},
  {duration:.58,impact:.26,arc:1.18,range:52,kick:100},
  {duration:.72,impact:.34,arc:.48,range:61,kick:165}
 ],{hp:112,speed:147,combo:[18,19,26]}),
 skills:[
  {name:'Liên Thương',hint:'Đâm thẳng 5 nhát, mỗi nhát 12 sát thương, tầm 200; giảm 30% sát thương nhận vào khi đang đâm. Hồi 8 giây.',icon:'heroes/lancer/q.png',act:2,lance:'q',duration:1.36,impact:.16,damage:12,range:112.36,arc:.5,kick:0,cooldown:8},
  {name:'Thiết Kỵ',hint:'Lên ngựa sau 0,35 giây. Phi 420 đơn vị, điều khiển WASD quay mượt 240°/s, nhả phím vẫn lao hướng cũ; húc mỗi lần gây 10 sát thương và hất tung, đẩy nhẹ sang bên, tối đa 3 lần mỗi mục tiêu. Miễn khống chế trên yên trong 1,5 giây. Hồi 16 giây.',icon:'heroes/lancer/e.png',act:2,lance:'e',duration:lancerRideFinish,impact:lancerRideStart,damage:10,range:38,arc:1,kick:0,cooldown:16}
 ],
 passives:[
  ['lance_point','Mũi nhọn',6,'Đòn thường thứ ba gây thêm 5 sát thương cơ bản.','tip'],
  ['lance_flurry','Phá trận',9,'Nhát cuối Liên Thương tăng từ 12 lên 28 sát thương.','q'],
  ['lance_horse','Kỵ binh',12,'Giảm 3 giây hồi Thiết Kỵ.','e']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Lancerlong',icon:'heroes/lancer/'+icon+'.png',accent:'#ffd56f',bg:['#783624','#290e22']})),
 sprites:{actions:{0:'heroes/lancer/idle.png',1:'heroes/lancer/run.png'}}
})
