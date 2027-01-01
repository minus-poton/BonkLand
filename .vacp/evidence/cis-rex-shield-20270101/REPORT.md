# Crater — khiên chặn Khạc lửa T-Rex
Base dev `0e1893c282381d8c17b87b2c845ebac2346ace00`. Phản hồi chủ 01/01 17:34 ICT.

Lỗi: nhánh Khạc lửa gọi thẳng `itemDamage` (qua `hurt`), không gọi
`wild.block` như đòn lợn rừng/bom/đòn đánh. Khiên bật đúng trước mặt vẫn mất máu.
Sửa riêng luồng này: xét góc hướng từ mục tiêu tới miệng Rex thực tế,
dùng cùng quy tắc cung khiên ±60°, hiệu ứng chặn có sẵn. Bỏ mục tiêu
chết/bị ngoạm/miễn nhiễm trước chặn; giữ vùng phun/từng nhịp, 5 HP/nhịp,
thời gian khiên 5s, không tiêu thụ thêm hoặc đẩy boss. Lửa sau lưng,
ngoài cung, sau khi khiên hết vẫn gây sát thương. Không đổi cơ chế
ngoạm/quẫy đuôi/Rùa, lava/thiên thạch, XP, art/audio, main/Online.

## QA
- Chromium thật, menu → chọn tướng → map Crater → vào FFA, sau đó
  fixture có kiểm soát dùng đối tượng Rex thật và kích hoạt vật phẩm
  bằng `wild.use`, không giả lập hàm sát thương/khiên. 8 hướng, mỗi
  hướng 3 góc trong và 3 góc ngoài cung, 10 nhịp trúng (50 HP).
  Base: tất cả góc mất50. Sửa: chính diện và ±59° mất0; ±61° và sau
  lưng mất50; không khiên mất50. Xoay khiên khi đang phun: 0→5→5 HP
  thay vì 5→10→15; hết hạn đúng: 0→5 thay vì 5→10.
  Không đẩy boss, không kéo dài thời gian, miễn nhiễm/bị ngoạm/chết
  không phát block, người khác vẫn mất50, lava vẫn mất4.
  164 baseline /188 candidate kiểm trực tiếp trong JS; các assert
  Python ma trận; JS page errors 0. `NATIVE.jsonl` (controlled, không
  phải trận người thật).
- 188/188 hồi quy boss/XP/meteor của bộ Crater đã có; bot hazard/XP
  fixture đạt. Không khẳng định đã hết mọi lỗi trong game.
- Chạy lại:
  `python3 tools/qa/crater-trial/rex-shield-native.py BASE TRIAL --chromium /path/to/chromium`
  `node tools/qa/crater-trial/boss-check.cjs TRIAL integrated`
  `node tools/qa/crater-bots.cjs TRIAL`
