# BonkLand · Tải ảnh và độ mượt

Bản so sánh ban đầu là dev tại `9f4b1fd17ae334f391b1f44801ab5e0e45e1f6e2`. Các phép đo sau dùng bản sửa đi cùng báo cáo này. Máy Linux có hạn mức 2 CPU Intel Xeon Platinum 8573C. Trình duyệt Chromium headless 156.0.8078.79, cửa sổ 1280 × 800, HTTP loopback. Đặt `BONK_CHROMIUM=/usr/bin/chromium` khi dùng Chromium hệ thống.

## Kiểm tra

- PASS (mã 0). `python3 -B .vacp/check.py test` và `python3 -B tools/sync_repo.py check` kiểm tra hash, cú pháp, tướng và tài nguyên nguồn. Xem checks.txt.
- PASS (mã 0). `python3 -B tools/qa/bot15/run.py map:481:100 spawnParity wallFoe fixture clock combat arena stress soak:481:360:grass soak:482:360:kite soak:483:360:cluster`. Xem qa.jsonl. Cả ba trận tăng tốc đều kết thúc ở giây 360, đủ 16 đấu sĩ, không ghi nhận vi phạm. Đạt 28 ca giao tranh và 43 ca đấu trường. Năm lượt ép giao tranh không phát hiện chỉ số bất hợp lệ.
- PASS. Chặn yêu cầu tới assets/ready bằng Playwright, tải lại, vào FFA. Game dùng bộ gốc và vào được trận 16 người. So sánh 26 bảng sprite trên nền đặc #678946 với chế độ `?sourceArt` cho sai khác nhiều nhất 1/255 trên từng kênh màu sau khi trình duyệt ghép nền. Đây là sai khác nhỏ khi làm tròn kênh màu có alpha.
- PASS. Trong luyện tập, dùng P, chọn Tự động, tiếp tục. Mô phỏng khung hình chậm rồi nhanh đưa bước lấy mẫu hạt từ 1 lên 3 rồi về 1. Mười lượt tạo 450 hạt và 450 số nổi giữ giới hạn 320 và 80, không còn phần tử hoạt động sau khi hết hạn. Kiểm tra 50 lần tạo lại sân, không mất đối tượng trong tầm hút nấm khi xét lưới.
- FAIL khi máy quá tải (mã 1). Chạy `python3 -B tools/qa/bot15/frames.py` đồng thời với các bài mô phỏng và một Chromium chạy kiểm tra khác. Lượt thứ hai chỉ tiến được 24,85 giây game trong 60 giây. Xem concurrent.jsonl. Mô phỏng xử lý bù từng bước, nên máy không đủ CPU có thể tích lũy độ trễ. Không dùng phép đo đồng thời làm chuẩn FPS.

## Đo riêng

Một lần đo đối chiếu 5 giây đầu FFA trên từng bản, cùng seed 42 và đo thời gian của các hàm bằng performance.now(). Mốc sẵn sàng là lúc nút Vào trận được bật. Số liệu phụ thuộc tải máy và cache.

| Chỉ tiêu | Trước | Sau |
| --- | ---: | ---: |
| Mở lần đầu (ms) | 10631 | 7151 |
| Tải lại (ms) | 6000 | 1879 |
| Số khung trong khoảng 5 giây | 121 | 258 |
| Khoảng cách p95 giữa hai khung (ms) | 104,9 | 32,6 |
| Tổng thời gian kiểm tra nhặt nấm (ms) | 210,1 | 50,0 |
| Tổng thời gian vẽ nhân vật (ms) | 473,7 | 143,7 |

Để kiểm tra trên thiết bị thật, thử mở link với cache trống, chọn tướng ngay, vào giao tranh đông và đối chiếu từng chế độ hiệu ứng. Đặc biệt theo dõi giải mã ảnh trên máy ít bộ nhớ và thời gian truyền gần 24,4 MB qua mạng.

PASS (mã 0). Chạy riêng `python3 -B tools/qa/bot15/frames.py` ở chế độ Đầy đủ trong ba lượt 60 giây, nhân vật người chơi đứng yên. Cả ba lượt đều tiến đủ 60 giây và không báo lỗi trình duyệt. Xem frames.jsonl. Chưa đạt 60 FPS ổn định.

| Lượt | Sẵn sàng (ms) | FPS trung bình | Trung vị (ms) | p95 (ms) | Chậm nhất (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mở mới | 4991 | 52,7 | 17 | 33,8 | 166,6 |
| Tải lại 1 | 2601 | 53,0 | 16,9 | 32,0 | 114,8 |
| Tải lại 2 | 3752 | 50,9 | 17,3 | 35,2 | 134,5 |
