# Penetrator: vòng tròn tầm đánh
Chủ dự án 04:16 ICT 27/12 yêu cầu chỉ báo tầm hình tròn, không vẽ quỹ đạo. Base dev `bbb1a864a8ba7a9b49de6cf71f9d6690de53144a`.

- Khôi phục vòng tròn tâm ở chân theo phong cách cũ. Bán kính danh nghĩa 285 + 28 × bodyScale; ở cỡ 100% là 313. Tầm bay 285 từ đầu cung giữ nguyên. Hướng dọc có đầu cung 16, tường/bo và biên cơ thể mục tiêu thay đổi điểm va chạm: vòng chỉ để ước lượng tầm xa nhất danh nghĩa, không phải vùng sát thương tròn.
- Không còn đường ngắm theo chuột hoặc cue hướng Q/E; vòng vẫn hiện khi đánh, lướt, trúng đòn. Không quét mục tiêu ẩn, không đổi vòng Druid. Giữ mũi tên, chớp tiếp xúc, hiệu ứng Q/E, va chạm và độ rộng, không thay sát thương/skill/CD/AI hay tối ưu mới của base.
- Cập nhật kiểm `bow-vfx` theo yêu cầu hình tròn mới, vẫn giữ các phép đo quỹ đạo, mép trúng/hụt, tường/bo, 2/3 tên, raster đầu tên và tia va. Kết quả Chromium: 1.394/1.394, 32/32 combat, 80 arena, 41/41 ranged, 288/288 simultaneous, 54/54 ghost; không lỗi trang. [Log](regression.jsonl). Không phát hành web, không nghiệm thu Windows/human.
