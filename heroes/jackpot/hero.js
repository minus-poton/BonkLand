const jackpotHero=registerHero({
 id:'jackpot',name:'Jackpot',label:'Marksman',tone:'#e79c42',color:'#ffce63',
 ...classStats('marksman',[.22,.24,.38].map((impact,i)=>({duration:[.64,.64,.92][i],impact,kick:0,chip:i+1,hitboxHalfWidth:7}))),
 sprites:{actions:Object.fromEntries(['idle','walk','atk1','atk2','atk3','dash','hit','airborne'].map((k,i)=>[i,'heroes/jackpot/'+k+'.webp']))},
 skills:[
 {name:'Gian Lận Vận May',passiveSlot:true,icon:'heroes/jackpot/q.svg',hint:'Giảm 50% hiệu ứng bất lợi từ tướng, giảm một nửa sát thương và hiệu ứng vật phẩm bản đồ. Cường hóa vật phẩm sử dụng. Không giảm sát thương vũ khí hoặc vật phẩm do chiêu tướng tạo ra.'},
 {name:'Trúng Độc Đắc',icon:'heroes/jackpot/e.svg',cooldown:12,hint:'Quay máy 777 khi đang chiến đấu. Nhấn E lần nữa để dùng phần thưởng riêng rồi bắt đầu hồi chiêu.'}
 ]
})
