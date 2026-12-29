# Lancerlong
Đấu sĩ dùng thương. Bộ thông số thử nghiệm gồm 112 HP, 3 thể lực và tốc chạy 147. Mỗi cấp tăng 8,5% máu và 4,5% sát thương đánh thường theo chỉ số gốc.

| Đòn | Sát thương cấp 1 | Tầm | Mốc đánh | Thời lượng |
|---|---:|---:|---:|---:|
| Đâm |18|101,46|220 ms|520 ms|
| Quét ngang |19|92,56|260 ms|580 ms|
| Đâm hất tung |26|108,58|340 ms|720 ms|

Q Liên Thương khóa hướng trong 1,36 giây, tầm cơ bản 200 đơn vị; giảm 30% sát thương nhận vào trong khi đâm. Năm lần đâm ở 160, 320, 480, 640 và 800 ms, mỗi lần gây **60% sát thương đòn đánh thường thứ nhất** (`10,8` gốc ở cấp 1, tăng theo cấp). Mũi thứ năm đẩy nhẹ. Hồi 8 giây.

E Thiết Kỵ hồi 16 giây. Từ 350 đến trước 1850 ms người cưỡi miễn khống chế và vẫn chịu sát thương. Phi tối đa 420 đơn vị từ 390 ms, điều khiển WASD quay hướng tối đa 240°/s, nhả phím giữ hướng cuối. Mỗi lần húc hợp lệ gây **50% sát thương đòn đánh thường thứ nhất** (`9` gốc ở cấp 1, tăng theo cấp), hất tung 1,14 giây và đẩy nhẹ sang bên ngựa, tối đa 3 lần mỗi mục tiêu mỗi lượt cưỡi. Dừng khi vướng địa hình, hết miễn khống chế và xuống ngựa trong 320 ms. Không thể bắt đầu khi bị trói.

Ba lõi riêng có thể xuất hiện từ cấp 6, 9, 12. Mũi nhọn cộng 5 sát thương gốc cho đòn thứ ba. Phá trận tăng nhát Q đầu tiên thêm 25% sát thương. Kỵ binh giảm hồi E còn 13 giây.

## Tài nguyên
Ảnh PNG 8×8 dùng cho giao diện theo chuẩn registry. Bộ WebP chiến đấu dùng thứ tự S, SE, E, NE, N, NW, W, SW. art.js đổi hàng theo góc, đọc điểm neo khung ngựa và vẽ vệt theo thời gian. Bộ lướt và Q có vệt tích hợp trong sprite. Chế độ giảm chuyển động bỏ lớp bổ sung. Âm thanh dùng chung âm lượng trò chơi. contact.wav phát mỗi lần húc trúng hoặc hất tung tiếp hợp lệ. Bản hiện tại hỗ trợ luyện tập và FFA với bot cục bộ.
