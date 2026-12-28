# Thiết Kỵ Q5 và E420 · 28/12/2026

Nền a20836e75c9c3efdfc3c8951eeea34ee5d2054d9. Chủ yêu cầu Q đúng năm nhát 14 dame, tăng tầm nhẹ; E giảm delay lên ngựa, mỗi lần húc trúng phát tiếng ngựa sẵn có, phi 420 đơn vị và hồi 16 giây.

Q năm nhát tại 160/320/480/640/800ms, tổng 70; Phá trận nhát thứ năm 28, tổng 84. Tầm 120,15 so với 110,36. Giữ hồi Q 8s, khóa hướng 1,36s và đẩy nhẹ nhát cuối. Đồng bộ nhịp hình/hiệu ứng từ asset cũ, không vẽ lại. E lên ngựa sau 0,35s (trước 0,6), bắt đầu phi 0,39s, miễn CC đến 1,85s, xuống ngựa 0,32s, giữ thời gian trên yên; phi 420, hồi 16s (Kỵ binh 13s). Giữ 28 sát thương một lần mỗi địch, tối đa 3 hất tung nối tiếp nếu vẫn tiếp xúc hợp lệ. Gọi âm thanh contact.wav sẵn có mỗi lần húc/hất tiếp hợp lệ, không phát khi hụt/chặn; không tạo asset mới.

Chromium Linux entry Luyện tập chọn Thiết Kỵ: 182/182 ca, 30/60/90/120/144 Hz mô phỏng, hai thứ tự actor. Q chính xác 5 hit và 70/84, biên 116/122, thường 18/19/26, E 420, hồi 16/13, delay ngựa, từng địch hất 3 và 28 HP một lần, 3 lời gọi contact cho 3 húc; nhiều địch độc lập, tường/khiên, miễn CC, recast. Không page error, syntax và baseline đạt. Đã kiểm sự kiện gọi tiếng và khớp thời gian; chưa nghe/duyệt âm thanh người thật hoặc nghiệm thu Windows/FPS/PvP.
Ngoài ra render thực 12 khung Q và 12 khung E không lỗi.
