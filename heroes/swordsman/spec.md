# Lệnh Hồ Xung

ID `swordsman`. Không có nội tại riêng. Chọn được trong Luyện tập và FFA. Bot dùng cùng bộ chiêu với người chơi.

| Thao tác | Hành vi |
| --- | --- |
| Đánh thường | 19 / 24 / 26. Hai nhát cận chiến, nhát ba kéo dài 0,90 giây và phóng kiếm khí xuyên địch |
| Q · Lưu Ảnh Trảm | Lướt 220 đơn vị, gây 100% sát thương đòn đánh cơ bản thứ nhất (`19` gốc, tăng theo cấp) một lần cho mỗi mục tiêu. Nếu trúng khiên chính diện, dừng lướt ngay và bị đẩy lùi một lần. Hồi 8 giây |
| E · Truy Phong Kiếm | Ném kiếm 360 đơn vị, gây 50% sát thương đòn đánh cơ bản thứ nhất (`9,5` gốc, tăng theo cấp). Dấu tồn tại 3 giây. Hồi 11 giây tính từ lần ném |
| E lần hai | Lao về địch mang dấu, gây 2/3 sát thương đòn 3 chuẩn của lớp Sát thủ (`≈ 21,33` gốc, tăng theo cấp) khi trúng và hồi ngay Q |

## Bàn giao cân chỉnh

- `hero.js` dùng chỉ số Assassin với sát thương đòn 3 riêng, tầm kiếm khí 240, giới hạn truy kích 480. Chỉnh thông số và thời điểm va chạm tại đây.
- `art.js` đọc atlas WebP 8 hướng, tệp WAV và vẽ đạn, dư ảnh, dấu E. Ô chiến đấu 208 px, neo khi vẽ (104,142). Idle và walk dùng ô 192 px.
- Khi trúng đòn (act 6), hit.webp phát 13 khung theo thời gian phản ứng, tối đa 0,29 giây. Khi hất tung (act 7), launch.webp phát 31 khung, chạm đất ở 84% rồi khuỵu gối. Cả hai dùng 8 hàng như bộ chiến đấu. Độ cao và bóng do render.js xử lý.
- `src/engine/combat.js` xử lý lệnh và hồi chiêu. `src/engine/match.js` cho phép Q đi xuyên người. `src/skills/projectiles.js` xử lý va chạm kiếm khí và kiếm ném. `src/engine/bot.js` chọn chiêu cho bot.
- Khi thử lại, bật Luyện tập, dùng Q xuyên bot rồi ném E, quan sát dấu E và bấm lại trước khi hết dấu. Kiểm tra Q chỉ hồi ngay khi lần lao trúng. Thử thêm khi mục tiêu rời xa, có tường và khi hết dấu.
