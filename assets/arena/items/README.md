# BonkLand · VFX vật phẩm
Nạp assets/arena/items/effects.js rồi gọi một lần
```js
const icons = await ArenaItems.load()
ArenaItems.draw(g,icons,'shield','active',q.x,q.y,time-start,{angle:q.a})
```
Dùng thời gian tính bằng giây từ lúc bắt đầu từng sự kiện. Không giữ trạng thái trong hàm vẽ. Dùng idle trên mặt đất, pickup tại chân người nhặt trong 0,42 giây, active khi dùng, hit ở điểm chạm và end khi kết thúc trong 0,44 giây. angle tính bằng radian, scale mặc định 1.

- magnet vẽ dưới chân, radius là bán kính hút thực tế tính cả phần cộng thêm.
- shield vẽ trên nhân vật, truyền angle theo hướng con trỏ, radius mặc định 55.
- banana-peel dùng vị trí bẫy trên đất. Khi trượt, thay active bằng hit.
- giant-mushroom vẽ dưới chân, radius theo phạm vi hất tung. Phần phóng to nhân vật do game quyết định.
- sword vẽ tại tâm kiếm đang bay, truyền angle và travel là quãng đường đã bay. Khi chạm dùng hit, hết tầm dùng end.
- morph-charm thay hình nhân vật bằng active, truyền {foliage} từ game để khớp bụi cỏ. Khi hiện hình dùng end tại thân.

Video và HTML mô phỏng các tình huống. Chuyển động, thời hạn, va chạm, sát thương và nhặt đồ do logic trận điều khiển. preview.html trong repo dùng chung tài nguyên game. Bản HTML độc lập trong gói có sẵn tài nguyên.

Khiên dùng duration mặc định 5 giây. Truyền sinceBlock là số giây kể từ lần chặn gần nhất, bỏ qua khi chưa chặn. Gọi hit tại điểm va với angle cùng hướng khiên.

## Âm thanh
Nạp sound.js. Sau khi tạo Web Audio dùng một lần
```js
const playItem = await loadArenaItemSounds(sfxCtx, sfxMaster)
playItem('shield','hit',1,0)
```
Gọi riêng khi sự kiện xảy ra, không gọi trong vòng vẽ. Hai tham số cuối là âm lượng 0–1 và vị trí stereo từ -1 đến 1. pickup dùng chung. active khi bắt đầu sử dụng. hit khi đỡ đòn, trượt chuối hoặc kiếm chạm đích. end khi khiên tan, thu nhỏ hoặc hiện hình. land lúc rơi xuống sau trượt chuối. pull lúc hút được đồ. Video items-sfx.mp4 phát từng món riêng.
