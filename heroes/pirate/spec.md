# Hải Tặc · Đấu sĩ

Chọn Hải Tặc trực tiếp ở Đấu trường FFA hoặc Luyện tập. Bot có thể chọn Hải Tặc. Khi luyện tập có thể chọn Hải Tặc làm đối thủ.

## Bom và đại bác

Đi qua bom trên bản đồ khi ô cầm trống để nhặt. Bom được dùng bằng phím kỹ năng thứ hai, mặc định là E. Khi đang cầm vật phẩm khác, bom ở lại trên đất. Không đặt thêm bom tại điểm xuất phát.

1. Bấm E khi sẵn sàng. Bom vẫn còn và ô E hiển thị số giây đang hồi.
2. Sau khi thu pháo, bấm E lần nữa trước khi hết hồi. Một bom được tiêu hao, vật phẩm dự trữ chuyển lên nếu có. Mốc hồi của lần đầu giữ nguyên. Bấm thêm khi hết bom phải chờ hồi.
3. Khi E sắp hồi, thử bấm Q rồi bấm E trong lúc Q đang diễn ra. Game kiểm tra lại khi bắt đầu thi triển E. Nếu đã hồi xong, E dùng lượt thường và giữ bom. Lệnh bị từ chối không tiêu hao bom.

Quy tắc bom của những tướng khác giữ nguyên.

## Thông số cơ bản

| Động tác | Sát thương gốc | Mốc đánh | Tầm cơ bản | Hồi |
|---|---:|---:|---:|---:|
| Móc 1, 2, 3 | 16, 20, 26 | Khung 14, 11, 18 tính từ đầu mỗi đòn ở 60 FPS | Theo bộ cận chiến đấu sĩ | Theo combo |
| Q · Súng hỏa mai | 140% đòn 1 | 0,15 giây | 360 | 6 giây |
| E · Đại bác | 200% đòn 1 | 0,55 giây | 400 | 12 giây |

Q và E bắn theo góc ngắm khi thi triển. Thân có tám góc nhìn. Nòng xoay liên tục, không có tia báo hướng. Đạn dùng cơ chế va chạm của game. Vụ nổ E là hiệu ứng tại điểm va chạm, sát thương áp dụng cho mục tiêu trực tiếp. Độ giật pháo là chuyển động hình ảnh.

## Kiểm tra

Cần Python Playwright và Chromium. Khi máy chủ đang chạy, dùng `python3 tools/qa/pirate.py`. Đặt biến môi trường `BONKLAND_URL` nếu đổi cổng và `CHROMIUM` nếu dùng trình duyệt hệ thống.
