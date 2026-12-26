# BONKLAND: tách nguồn thắng theo nâng cấp thực tế

Source: bonkland dev `6735d6e578b01f9e75a440a28b8c18356ca1082d`. Xem method.md và JSON để tái lập. Đây là kết quả bot trong Chromium chạy nhanh 6 phút game/trận, không phải quan sát người chơi online; không đổi game.

## 1. 16 trận cũ: chính xác Pen đã lấy gì?

Trong 8 trận Pen thắng, 5 Pen không có độc quyền nào, 3 có Giật Điện, 1 trong số đó có cả Liên Hoàn Tiễn. 0 có Tiễn Nhanh. 🡒 Liên Hoàn Tiễn không thể là điều kiện bắt buộc cho 8 thắng đã báo. Trong 60 lượt Pen thi đấu có 5 người lấy Liên Hoàn, chỉ 1 người Top4 (chính người vô địch đó). Trong 5 Jungle thắng, 3 không hề có độc quyền, 2 có Rung Chuyển. Dark 2 thắng chia đều một Huyết Cuồng và một Ám Ảnh. Druid thắng một lần ở nhánh Sói dùng Sắc Bén, Phục Kích, Da Dày, Thoắt Ẩn. Tương quan theo tướng/slot/Lv không chứng minh OP.

## 2. Cùng một vị trí thay đổi khả năng hưởng loại nâng cấp

16 seed × 4 phép hoán đổi, 15 bot + 1 AFK. Số W/Top4/K/D mỗi ô. Giữ nguyên kit cơ bản và nhánh Druid, chỉ tắt tác dụng chứ không rút thẻ khác. Trong từng trận đối thủ thuộc các ô khác nhau; không phải bỏ nâng cấp cho toàn máy chủ.

| Tướng, số lượt bot mỗi ô | Không tác dụng | Chỉ chung | Chỉ độc quyền | Cả hai |
| --- | --- | --- | --- | --- |
| ALL (240) | 5 / 42 / 6.51 / 7.03 | 22 / 78 / 7.84 / 5.95 | 11 / 55 / 6.79 / 7.09 | 26 / 81 / 8.06 / 5.90 |
| marksman (60) | 1 / 16 / 7.32 / 6.40 | 11 / 34 / 9.55 / 5.12 | 3 / 17 / 7.50 / 6.97 | 11 / 27 / 9.27 / 5.27 |
| frontliner (60) | 3 / 15 / 7.13 / 6.02 | 6 / 27 / 8.82 / 4.62 | 5 / 23 / 8.07 / 5.47 | 3 / 31 / 8.98 / 4.22 |
| assassin (60) | 0 / 8 / 6.68 / 7.37 | 4 / 14 / 7.88 / 6.28 | 3 / 11 / 6.72 / 7.55 | 10 / 18 / 8.82 / 5.98 |
| druid (60) | 1 / 3 / 4.92 / 8.32 | 1 / 3 / 5.10 / 7.78 | 0 / 4 / 4.87 / 8.38 | 2 / 5 / 5.17 / 8.13 |

Chênh lệch gộp theo 16 block seed [khoảng bootstrap 95%, mô tả]. Mỗi actor tự đổi đủ 4 nhóm nên vai tướng, chỗ spawn và thiên hướng bản đồ không bị thay giữa nhóm. XP lên từ sát thương/hạ gục thay đổi theo kết quả trận; không coi cấp cuối là nguyên nhân độc lập. Bot chọn ngẫu nhiên từ cả danh sách hợp lệ, không chủ động ghép bài như người.
| Tướng | Bật chung: K/trận | Bật riêng: K/trận | Tương tác thêm: K/trận | Bật chung: Top4 điểm % | Bật riêng: Top4 điểm % |
| --- | --- | --- | --- | --- | --- |
| ALL | +1.30 [+0.81, +1.82] | +0.25 [-0.17, +0.61] | -0.05 [-0.86, +0.68] | +12.9 [+7.5, +18.8] | +3.3 [-1.2, +7.5] |
| marksman | +2.00 [+0.98, +3.07] | -0.05 [-0.84, +0.75] | -0.47 [-1.84, +0.84] | +23.3 [+12.7, +34.7] | -5.0 [-18.3, +8.3] |
| frontliner | +1.30 [+0.69, +1.91] | +0.55 [-0.30, +1.41] | -0.77 [-2.39, +0.90] | +16.7 [+4.3, +29.3] | +10.0 [-0.0, +21.6] |
| assassin | +1.65 [+0.70, +2.65] | +0.48 [-0.19, +1.19] | +0.90 [-0.75, +2.50] | +10.8 [-1.6, +22.0] | +5.8 [-3.4, +15.3] |
| druid | +0.24 [-0.53, +1.15] | +0.01 [-0.47, +0.49] | +0.12 [-1.12, +1.34] | +0.8 [-5.2, +6.7] | +2.5 [-3.3, +8.3] |

## 3. Thử riêng Sắc Bén × Liên Hoàn Tiễn

16 seed × 4 trận FFA mới. Chỉ Pen: tại mốc hợp lệ thực lúc lên Lv3 chọn Sắc Bén, Lv12 chọn Liên Hoàn; các ô còn lại theo game. Bốn nhóm bật/tắt hai hiệu ứng nhưng tốn slot như nhau. Các tướng khác nguyên vẹn. Đây là kiểm tác dụng so với ô không hiệu lực, không phải so với hai lựa chọn thay thế mạnh khác.

| Hiệu lực | n | W | Top4 | Mạng | Chết | Sát thương riêng loạt E | Đã đạt slot Lv12 / tổng |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Không cả hai | 60 | 0 | 15 | 7.067 | 6.867 | 605.858 | 44/60 |
| Sắc Bén | 60 | 10 | 27 | 9.35 | 5.833 | 675.816 | 51/60 |
| Liên Hoàn | 60 | 6 | 20 | 8.267 | 6.667 | 737.594 | 45/60 |
| Cả hai | 60 | 15 | 30 | 10.2 | 5.567 | 828.294 | 51/60 |

Chênh lệch trung bình giữ yếu tố kia cân bằng:
| Chỉ tiêu | Sắc Bén | Liên Hoàn | Tác dụng vượt phần cộng |
| --- | --- | --- | --- |
| Số mạng mỗi bot | +2.11 [+1.18, +3.05] | +1.02 [+0.32, +1.71] | -0.35 [-1.75, +1.05] |
| Thắng, điểm % | +15.8 [+7.1, +23.7] | +9.2 [+2.6, +15.6] | -1.7 [-18.2, +14.8] |
| Top4, điểm % | +18.3 [+5.0, +32.0] | +6.7 [-1.7, +15.8] | -3.3 [-22.2, +16.4] |
| Sát thương riêng E | +80.3 [+10.1, +155.0] | +142.1 [+101.2, +186.8] | +20.7 [-58.4, +100.3] |

Đọc riêng tương tác: nếu khoảng chứa 0, không có bằng chứng đủ cho “hai thẻ kết hợp nhân sức mạnh vượt phần cộng”; không đồng nghĩa thẻ hay combo vô tác dụng. Với bot tự chọn, một số thẻ hiếm Lv12 rất ít có cơ hội xuất hiện; tần suất sở hữu và sức mạnh khi thực sự có là hai câu hỏi khác nhau.

## 4. Trận bình thường: ai/đòn nào thực sự kết liễu, khi nào?

Thêm 16 trận không tắt tác dụng, cùng tập seed và cách đo nhưng log mới. Không cộng dồn máy móc với 16 trận cũ thành 32 seed độc lập.
| Tướng | Số bot | Thắng | Top4 | Mạng trung bình | Chết trung bình | Thắng không có bất kỳ thẻ độc quyền |
| --- | --- | --- | --- | --- | --- | --- |
| marksman | 60 | 5 | 23 | 8.35 | 5.867 | 4 |
| frontliner | 60 | 9 | 21 | 8.233 | 5.217 | 2 |
| assassin | 60 | 2 | 16 | 7.733 | 7.083 | 0 |
| druid | 60 | 0 | 4 | 4.967 | 7.8 | 0 |

| Pen: nguồn sát thương | Đòn trúng gây sát thương | Sát thương đã trừ máu | Mạng kết liễu | Tỷ trọng mạng |
| --- | --- | --- | --- | --- |
| basic4 | 781 | 24423 | 163 | 32.5% |
| E_volley | 1848 | 40237 | 123 | 24.6% |
| basic3 | 834 | 19563 | 95 | 19.0% |
| basic2 | 999 | 20443 | 90 | 18.0% |
| Q_electric | 436 | 10813 | 30 | 6.0% |
| item | 75 | 1328 | 0 | 0.0% |

5 Pen vô địch trong lần đo này. Ở giây 240: Top4 2/5, trung bình 3 mạng; hết giây 360: 13.2 mạng. Liên hệ với bo/giao tranh đông là giả thuyết thời điểm, chưa cô lập nguyên nhân bằng thay luật bo.

## 5. Ranh giới kết luận

Kết quả thuộc mẫu bot, một nền bản đồ, một thuật toán nhận thức và một sân FFA hỗn hợp. Druid giữ nhánh khi tắt độc quyền. Khoảng ước lượng lấy block là seed, không tính 15 người như 15 trận độc lập. Không kết luận nên nerf toàn class hay thẻ dùng chung. Ưu tiên thử trong match: (1) nhánh nâng cấp gắn riêng Pen và đóng góp thực tế E thường/ba tên; (2) đối thủ thật thử né, giữ khoảng cách và tận dụng thời gian E hết; (3) nếu cần giảm sức mạnh, so đổi duy nhất một tham số riêng tướng với cơ hội phí của một thẻ khác, dùng seed giữ lại và test với người. Chưa áp dụng nerf. Xem JSON để tách thời điểm thăng cấp/học thẻ, nguồn đòn, đội hình, K/D/A và tình huống chết (không có video hay khẩu quyết thắng tuyệt đối).
