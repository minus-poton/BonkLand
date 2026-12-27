# Đo hiệu năng khi 16 đấu sĩ giao tranh

Bản thử cục bộ dùng nền `f7fb83b30297cb778b9cb1831babc123b7e4f586`. Mốc so sánh là bản đã ghép VFX 15 lõi và Druid Độc trước khi tối ưu, có cùng luật cộng dồn độc và chảy máu. Hai phiên chạy trên Chromium 156.0.8078.79 headless, Playwright Linux, 2 CPU, khung trình duyệt 1280 × 720. Mỗi cấu hình chỉ có một lượt đo trong bài thử có boss. Không suy rộng ra FPS máy thật.

## Bài thử có boss

Chạy `python3 -m http.server 8118 --bind 127.0.0.1` tại gốc dự án, vào Luyện tập và xác nhận tướng. Trong Playwright, hủy vòng vẽ tự động bằng `cancelAnimationFrame(matchFrame)`, đặt `matchMode='ffa'`, gọi `resetGame()`, sau đó truyền nội dung `tools/qa/bot15/cis-crowd-render-probe.js` cho `page.evaluate`. Kiểm tra đủ 16 đấu sĩ, một lợn rừng, không đọc điểm ảnh khi đang vẽ. Bài thử di chuyển camera, giữ các hiệu ứng cùng lúc và lấy 80 khoảng cách khung hình sau 24 khung khởi động.

| Chế độ | Hạt | FPS trước → sau | Thời gian khung P95 trước → sau |
|---|---:|---:|---:|
| Đầy đủ | 320 | 12,78 → 14,19 | 107,5 → 90,9 ms |
| Tiết kiệm | 128 | 11,49 → 15,56 | 143,0 → 106,5 ms |

Khung hiển thị rộng 872 pixel CSS tại DPR 1. Đầy đủ giữ 1200 × 800. Tiết kiệm và Tự động khi đã giảm hạt tối đa dùng bộ đệm theo bề rộng vật lý, làm tròn lên bội số 60, tối thiểu 900 × 600 và tối đa 1200 × 800. Trong cảnh này Tiết kiệm dùng 900 × 600. Độ nét có thể giảm nhẹ ở chế độ này. Tọa độ game vẫn là 1200 × 800.

## Kiểm tra bổ sung

Cảnh giao tranh có seed 124 dùng lưới 4 × 4, khoảng cách 83 × 78, đánh mỗi 35 bước nếu rảnh, bước mô phỏng 1/60 giây, lấy 120 khoảng cách khung sau 30 khung đầu. HP cuối của cả 16 đấu sĩ giống nhau ở bốn lượt đối chiếu. Thời gian gửi lệnh vẽ trung bình lượt đầu giảm từ 31,73 xuống 20,93 ms. Hai lượt có HUD cho kết quả FPS dao động, lần lượt 14,65 và 13,07 trước tối ưu, 12,28 và 14,91 sau tối ưu. Phép đo này thực hiện trước thay đổi cuối về lớp màu ở rìa màn hình và kích thước bộ đệm. Xem số liệu thô ở [metrics.json](metrics.json).

Bộ nhớ đệm ảnh chiến đấu có hạn mức 8 triệu điểm ảnh (8 MiPixel) trên thiết bị báo RAM đến 4 GB, 20 MiPixel nếu cao hơn hoặc không có báo cáo. Bộ đệm chữ nổi có tối đa 64 nhãn. Chỉ số heap của trình duyệt trong tệp đo không bao gồm toàn bộ bộ nhớ ảnh và GPU.

## Kiểm tra sau khi ghép

- `python -B .vacp/check.py test` và `python -B tools/sync_repo.py check` cùng trả mã 0.
- Playwright chạy các probe trong `tools/qa/bot15` trên trang game thật. Đạt 80 kiểm tra đấu trường, 60 kiểm tra dự báo máu, 191 trường hợp cộng dồn độc, 367 trường hợp cộng dồn chảy máu và 182 trường hợp lõi Độc. Kiểm tra cache vệt kiếm cũng đạt.
- [Nhật ký](qa.log) ghi nhận các sự kiện của 15 lõi, chuyển chế độ đồ họa, giới hạn nhãn, đổi tên/cấp, thay đổi điểm số, giảm chuyển động và tọa độ tâm chuột. Chưa thử thiết bị di động thật hoặc đo bộ nhớ GPU.
