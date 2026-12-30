const lancerMountDelay=.35,lancerRideStart=.39,lancerRideEnd=1.85,lancerRideFinish=2.17,lancerRideDistance=420
const lancerHero=registerHero({
 id:'lancer',name:'Lancerlong',label:'Đấu sĩ',tone:'#da8340',color:'#ffc34a',
 ...classStats('frontliner',[
  {duration:.52,impact:.22,arc:.52,range:57,kick:68},
  {duration:.58,impact:.26,arc:1.18,range:52,kick:100},
  {duration:.72,impact:.34,arc:.48,range:61,kick:165}
 ],{hp:112,speed:147,combo:[18,19,26]}),
 skills:[
  {name:'Liên Thương',hint:'Đâm thẳng 5 nhát, mỗi nhát gây 60% sát thương đòn đánh thường thứ nhất (10,8 gốc, tăng theo cấp), tầm 200; giảm 30% sát thương nhận vào khi đang đâm. Hồi 8 giây.',icon:'heroes/lancer/icon-q.webp',act:2,lance:'q',duration:1.36,impact:.16,damage:10.8,basicDamageMult:.6,range:112.36,arc:.5,kick:0,cooldown:8},
  {name:'Thiết Kỵ',hint:'Lên ngựa sau 0,35 giây. Phi 420 đơn vị, điều khiển WASD quay mượt 240°/s, nhả phím vẫn lao hướng cũ; húc mỗi lần gây 50% sát thương đòn đánh thường thứ nhất (9 gốc, tăng theo cấp), hất tung và đẩy nhẹ sang bên, tối đa 3 lần mỗi mục tiêu. Miễn khống chế trên yên trong 1,5 giây. Hồi 16 giây.',icon:'heroes/lancer/icon-e.webp',act:2,lance:'e',duration:lancerRideFinish,impact:lancerRideStart,damage:9,basicDamageMult:.5,range:38,arc:1,kick:0,cooldown:16}
 ],
 passives:[
  ['lance_point','Mũi nhọn',6,'Đòn thường thứ ba gây thêm 5 sát thương cơ bản.','tip'],
  ['lance_flurry','Phá trận',9,'Nhát đầu tiên của Liên Thương gây thêm 25% sát thương.','q'],
  ['lance_horse','Kỵ binh',12,'Giảm 3 giây hồi Thiết Kỵ.','e']
 ].map(([id,name,minLevel,desc,icon])=>({id,name,minLevel,desc,tag:'Độc quyền · Lancerlong',icon:'heroes/lancer/'+(icon==='tip'?'tip.png':'icon-'+icon+'.webp'),accent:'#ffd56f',bg:['#783624','#290e22']})),
 sprites:{actions:{0:'heroes/lancer/idle.png',1:'heroes/lancer/run.png'}}
})
