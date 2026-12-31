# BonkLand · Boss
PNG 320 × 320 nền trong suốt. Điểm đặt chân (160, 240). Mỗi thư mục chứa khung từ 00.png. clips.json ghi số khung, thời lượng gợi ý (ms) và cờ lặp. Lật ngang để quay trái. Giữ chung điểm neo khi đổi trạng thái.

Có thể dùng trực tiếp art.js thay cho PNG. Ví dụ tại vị trí (x, y) trên Canvas 2D

```js
ctx.save()
ctx.translate(x - 160, y - 240)
drawArenaBoss(ctx, 'wild-boar', 'charge', progress, facingLeft)
ctx.restore()
```

progress chạy từ 0 đến 1, lấy phần lẻ cho clip lặp. Thời lượng có thể bám theo logic trận. Nếu Lợn Rừng va tường, chuyển từ charge sang stun. Với Vua Nấm, drop và death đã có nấm trang trí bay ra. Vật phẩm nhặt được, thanh máu, bóng, vị trí và va chạm do game quản lý.

## Hiệu ứng và âm thanh
Nạp effects.js cùng art.js. Vẽ drawBossFX(ctx, type, x, y, t, angle, scale) với t là số giây từ đầu hiệu ứng, angle tính bằng radian từ hướng phải và scale mặc định 1. Vẽ windup và charge tại chân trước khi vẽ boss. Vẽ ram, wall hoặc mushroom tại điểm va sau khi vẽ boss. Dừng ram và mushroom sau 0,28 giây, wall sau 0,48 giây.

Phát WAV trong sfx qua bộ trộn game theo sự kiện. Phát snort khi lấy đà, charge và gallop cùng lúc khi lao. Dừng gallop khi hết lao. Dùng ram khi trúng mục tiêu, wall khi va tường. Luân phiên mushroom-hit-1 đến mushroom-hit-3 mỗi khi Vua Nấm mất một vạch máu. Không phát lại âm thanh theo từng khung hình.

## Kích thước trong trận
Nạp art.js, effects.js rồi sizing.js. Dùng drawSizedBoss(ctx,id,state,progress,x,y,angle,elapsed) với điểm chân thế giới x,y, hướng radian và elapsed tính bằng giây. Hàm đã vẽ bóng và hiệu ứng lấy đà, lao. Tại điểm va gọi drawSizedBossImpact(ctx,id,type,x,y,t,angle). PNG dùng cùng hệ số arenaBossSize[id].scale cho cả khung và điểm neo.

Mốc Bonk đứng 79 px. Lợn dùng mốc cao 118,5 px, thân dạng viên nang bán kính 43,5, nửa đoạn trục 55 theo hướng di chuyển. Vùng húc rộng 87 và vươn 98,5 từ tâm. Phát hiện 240 đơn vị từ tâm. Vua Nấm cao 237 px, bán kính nhận đòn 87. Đây là vùng trên mặt đất, không tính hiệu ứng trang trí.

Gọi arenaBossTouches(id,x,y,angle,targetX,targetY,targetRadius,travel) với vị trí đầu bước và quãng đường lao trong bước để quét va chạm, tránh xuyên mục tiêu. Truyền 29*bodyScale(target) cho nhân vật hoặc bán kính đòn đánh khi thử trúng boss. Đặt travel bằng 0 khi đứng yên. Tường và quy tắc sát thương do logic trận xử lý.

Lợn Rừng dùng 8 hướng qua drawSizedBoss. Giữ boar-coat.png và boar-views.png cạnh art.js. PNG trong wild-boar là bản xem ngang. Hướng chéo và dọc được dựng khi chạy game. Cảnh báo húc 0,8 giây, quãng đường tối đa 720 đơn vị, tốc độ 875 đơn vị/giây.
