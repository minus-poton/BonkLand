const windHero=registerHero({
 id:'windwalker',name:'Tiêu Dao',label:'Marksman',tone:'#74eacc',color:'#82ffdb',
 ...classStats('marksman',[.72,.76,.86].map((duration,i)=>({
  duration,impact:[.4,.35,.55][i],kick:0,wind:'A'+(i+1),speedMult:.8,hitboxHalfWidth:9
 })),{hp:86,speed:155}),
 skills:[
  {name:'Phong kích',hint:'Phẩy lốc gây 90% sát thương đòn đánh cơ bản, đẩy lùi và hất tung đối thủ trong 1,01 giây. Lốc tan khi chạm tường.',wind:'Q',mobileCast:true,act:2,duration:.75,impact:.4,damage:11.7,basicDamageMult:.9,kick:106,projectileRange:320,speedMult:.43,hitboxHalfWidth:21,pierce:true,cooldown:9,icon:'heroes/windwalker/icon-skill1.png'},
  {name:'Bạch thiết phiến',hint:'Quạt gây 130% sát thương đòn đánh cơ bản, xuyên địch, đẩy lùi lượt đi và kéo về lượt về. Quay lại khi hết tầm hoặc chạm tường. Mỗi lần trúng tướng, sát thương còn lại giảm 20% cho các lần trúng sau.',wind:'E',mobileCast:true,act:2,duration:.75,impact:.4,damage:16.9,basicDamageMult:1.3,kick:170,projectileRange:300,speedMult:.49,hitboxHalfWidth:14,pierce:true,cooldown:12,icon:'heroes/windwalker/icon-skill2.png'}
 ],
 passives:[
  ['thuan','Thuận',6,'Bắt lại quạt E tăng 25% tốc chạy trong 2 giây.'],
  ['xuyen','Xuyên',6,'Đòn thường xuyên thêm một mục tiêu với 60% sát thương.'],
  ['ngu','Ngự',9,'Lướt qua lốc của mình hồi 1 vạch thể lực, tối đa một lần mỗi Q.'],
  ['du','Dư',9,'Q để lại đường gió trong 1,5 giây, làm chậm 20% khi đi qua.'],
  ['song','Song',12,'Đòn thứ ba bắn thêm hai lưỡi gió chéo, mỗi lưỡi gây 35% sát thương.'],
  ['nghich','Nghịch',12,'Hết tầm, Q bay về gây đủ sát thương, giảm một nửa lực đẩy và thời gian hất tung.']
 ].map(([id,name,minLevel,desc])=>({id:'wind_'+id,name:name+' Phong',minLevel,desc,tag:'Độc quyền · Tiêu Dao',icon:'heroes/windwalker/icon-'+id+'-phong.png',accent:'#8effdc',bg:['#145143','#0b2425']})),
 sprites:{actions:Array.from({length:9},(_,i)=>'heroes/windwalker/'+i+'.webp')}
})
