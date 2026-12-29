# Hải Tặc trong sân tập

Chạy `python3 -m http.server 8000 --bind 127.0.0.1` tại thư mục gốc BonkLand rồi mở [sân tập Hải Tặc](http://127.0.0.1:8000/?pirate). Mở đường dẫn gốc để trở về bản thường. Chỉ trang có `?pirate` tải mô-đun và tài nguyên Hải Tặc. Tướng không nằm trong danh sách chọn hoặc đội hình bot FFA.

## Thử hai phát đại bác

1. Đi sang trái nhặt quả bom đặt cách điểm xuất phát 86 đơn vị. Bom chỉ vào ô cầm đang trống. Đi sang phải trở về vị trí bắn.
2. Bấm E khi sẵn sàng. Bom vẫn còn và ô E hiển thị số giây đang hồi.
3. Sau khi thu pháo, bấm E lần nữa trước khi hết hồi. Một bom được tiêu hao, vật phẩm dự trữ chuyển lên nếu có. Mốc hồi của lần đầu giữ nguyên. Bấm thêm khi hết bom phải chờ hồi.
4. Khi E sắp hồi, thử bấm Q rồi bấm E trong lúc Q đang diễn ra. Game kiểm tra lại khi bắt đầu thi triển E. Nếu đã hồi xong, E dùng lượt thường và giữ bom. Lệnh bị từ chối không tiêu hao bom.

Bom dùng qua E. Bắt đầu lại bài tập để đặt lại bom. Quy tắc bom của những tướng khác giữ nguyên.

## Thông số thử để duyệt

| Động tác | Sát thương gốc | Mốc đánh | Tầm cơ bản | Hồi |
|---|---:|---:|---:|---:|
| Móc 1, 2, 3 | 16, 20, 26 | Khung 14, 11, 18 tính từ đầu mỗi đòn ở 60 FPS | Theo bộ cận chiến đấu sĩ | Theo combo |
| Q · Súng hỏa mai | 18 | 0,15 giây | 360 | 6 giây |
| E · Đại bác | 30 | 0,55 giây | 400 | 12 giây |

Q và E bắn theo góc ngắm khi thi triển. Thân có tám góc nhìn. Nòng xoay liên tục, không có tia báo hướng. Đạn dùng cơ chế va chạm của game. Vụ nổ E là hiệu ứng tại điểm va chạm, sát thương áp dụng cho mục tiêu trực tiếp. Độ giật pháo là chuyển động hình ảnh.

## Kiểm tra

Cần Python Playwright và Chromium. Khi máy chủ đang chạy, dùng `python3 tools/qa/pirate-practice.py`. Đặt biến môi trường `BONKLAND_URL` nếu đổi cổng và `CHROMIUM` nếu dùng trình duyệt hệ thống.
