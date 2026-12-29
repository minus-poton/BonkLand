# BonkLand · Cảm ứng FFA và Luyện tập

Nền dev: c317dc0a5dc6abc879cca7e3f36b0fcb5be70692. Tham khảo cơ chế kéo và thả 360° trong client/touch.js ở main 18857959c311ada0107aea3660e98a7644969476; không merge main.

- Sửa header không tràn ngang trên màn hẹp, giữ tỷ lệ sân 3:2. Khi ngang, cần và nút nằm hai bên sân; khi dọc, nằm dưới sân.
- Dùng hướng joystick thật (đơn vị hóa độ lớn), kéo Q/E/Đánh/Đồ để xác định góc; thả tay thi triển bằng các hàm nhập lệnh, hồi chiêu, sát thương, vật phẩm và lướt hiện hữu. Không thêm tự ngắm, thay sát thương, đổi thời gian hoặc tốc độ.
- Nút BXH giữ/thả, dừng, toàn màn hình nếu trình duyệt hỗ trợ. Xóa capture và hướng khi mất tiêu điểm, tạm dừng, đổi hướng màn hình, chết, hết trận hoặc reset.
- Chuột và phím PC giữ luồng cũ. Không nhập art, VFX, nhạc hoặc mã Codex đang mắc rebase.

## Kiểm thử

Linux Chromium 158.0.8127.0 (headless), Playwright; cảm ứng giả lập CDP có hai pointer ID. Chạy từ gốc repo:

- `BONK_CHROMIUM=<chromium> python -B tools/qa/bot15/minus-touch.py`: 40/40. 390×844, 360×640, 844×390 FFA 16 người, 640×360 và 1280×800 PC. Kiểm tỷ lệ canvas, chiều rộng tài liệu, drag đồng thời, Q/E, lướt, vật phẩm, BXH, pause/resume và chuột/phím. Test cố định một số điều kiện (HP, cooldown, vật phẩm) để tái hiện; không phải đánh trọn 6 phút hoặc đo FPS.
- `python -B .vacp/check.py test`, `python -B tools/sync_repo.py check`: kiểm cấu trúc, hash và cú pháp.
- `BONK_CHROMIUM=<chromium> python -B tools/qa/bot15/run.py combat arena cis-timeline`: 32/32 combat, 80/80 arena, 62/62 timeline; không lỗi trình duyệt.

Chưa kiểm điện thoại Android/iOS thật, độ mượt trên điện thoại, hành vi fullscreen/khóa xoay của từng trình duyệt hoặc cân bằng với người thật. Không phát hành main/gh-pages.
