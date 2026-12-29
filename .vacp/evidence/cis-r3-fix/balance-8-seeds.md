# BonkLand · cân bằng bản ghép cuối sau sửa lỗi Cis R3

## Phạm vi kiểm

- Base 1adc83232ff73406cec3108ed3bd9b5dffb904e6, bộ runtime bản ghép cuối có 385 file; SHA256 của manifest chuẩn hóa: 20ace99d66260fe5f518baf9187d8213460219750cc02dc9a693aaf993b1d5dc. Đối chiếu file với repo bản ghép sau khi chạy: **khớp cả 385/385**.
- Mở đúng trang lobby FFA qua Chromium 158 headless Linux, chạy hàm stepMatch/updateVfx nguyên bản 60 bước/giây. 8 trận × 360 giây logic; không đo FPS hay thời gian thật trong phép này. Mỗi trận 15 bot bản mặc định và 1 người AFK, 4 đấu sĩ/lớp, 2 lượt AFK mỗi lớp. Không thay chỉ số, tướng, vị trí xuất hiện hoặc chọn nhánh.
- Seed chọn từ dữ liệu gốc trước khi xem kết quả mới: 10991, 85108, 159225, 233342, 381576, 529810, 974512, 1938033. **8/8 khớp chính xác đội hình và tọa độ xuất hiện từng slot** cả 16 nhân vật. Từ sau lúc bắt đầu, thay đổi mã gây khác diễn biến/chuỗi số ngẫu nhiên, không thể quy chênh cho một lỗi hoặc một chỉ số.
- 8/8 hoàn tất 360 giây, không pageerror hoặc bất thường hữu hạn trên mẫu từng giây. Đây là phép thử cân bằng mô phỏng, không thay bản kiểm trình duyệt thời gian thật hoặc PvP người thật.

## Chênh lệch trước → sau sửa

Mỗi lớp 30 lượt bot. Top4 = số lượt, không phải số trận. K/D/A, hạng và cấp cuối là trung bình.

|Tướng|Thắng|Top4|K trước→sau|D trước→sau|A trước→sau|Hạng trước→sau|Lv cuối trước→sau|
|---|---:|---:|---:|---:|---:|---:|---:|
|Jungle Front|3→2|10→9|7,33→7,77|5,07→5,30|5,40→5,47|7,40→7,37|12,73→13,00|
|Dark Slasher|2→1|8→9|7,03→7,23|6,07→6,67|5,00→4,87|8,03→7,87|11,93→12,10|
|Penetrator|3→5|13→11|8,13→8,90|5,33→6,23|5,23→5,23|6,30→5,87|13,03→12,57|
|Druid|0→0|1→3|5,13→5,63|8,00→8,40|4,77→4,97|10,23→10,80|10,23→10,00|

- Penetrator thắng 5/8 nhưng vào Top4 ít hơn và chết nhiều hơn, không đủ bằng chứng nerf rộng từ 8 trận. Kiểm bổ sung ≥24 seed, đặc biệt khi có người điều khiển thả diều hoặc bị ép góc; sửa lỗi và đo lại trước khi quyết định giảm tầm/dame.
- Jungle/Dark nhìn chung không có biến động nhất quán quá lớn. Druid vẫn thua; tỷ lệ đạt Lv15 chỉ 7/30, so Jungle19, Dark13 và Penetrator17.

## Druid: ba nhánh cần đánh giá riêng

|Nhánh cuối|n trước→sau|K/D trước→sau|Top4 trước→sau|Lv cuối bản sau|
|---|---:|---|---|---:|
|Gấu|17→10|4,53/8,00 → 3,90/7,50|0→0|9,90|
|Độc|5→9|4,40/11,00 → 4,44/11,89|0→0|8,33|
|Sói|8→11|6,88/6,12 → 8,18/6,36|1→3|11,45|

Bot tự chọn nhánh; thay đổi số lượng giữa hai bản có thể gây nhiễu. Không coi đó là A/B cùng nhánh hay suy nguyên nhân duy nhất. Bản trước 24 trận có cùng xu hướng; bản sau 8 trận xác nhận vẫn cần kiểm Độc/Gấu, không buff đồng loạt.

Phút 2 → 4 → 6 ở bản sau, K/D/cấp:

- Gấu: 0,50/1,10/7,10 → 1,20/2,50/9,70 → 3,90/7,50/9,90.
- Độc: 0,44/2,11/6,67 → 1,22/4,67/9,11 → 4,44/11,89/8,33.
- Sói: 1,09/0,45/8,18 → 3,27/2,00/11,00 → 8,18/6,36/11,45.

**Ưu tiên tiếp:**
1. Độc: tốc150 ngang Penetrator, HP85 vs82, nhưng tầm thường160 vs285. Tầm chủ động186,67, Độc I/II/III kéo thời gian độc chứ không giúp thoát cận ngay. Thử trước chiến thuật AI trói–độc–lùi để DoT hoạt động. Nếu người chơi cũng dễ chết dù thi triển đúng, thử A/B riêng tầm thường160→180, chưa tăng cùng lúc sát thương hoặc HP; đo số chết, cấp và tỷ lệ vào Top4. Không phủ nhận vai trò hỗ trợ/khống chế: Độc có 5,89 assist/lượt ở mẫu mới nhưng rất nhiều lần chết.
2. Gấu: tốc140, HP120 so Jungle tốc140 HP130. Kéo đến 225, Dậm Chân cần 0,75s lấy đà, phạm vi133,5. Trước khi sửa damage, thử AI phối hợp kéo→dậm và đo tỷ lệ mục tiêu vẫn trong vòng khi dậm. Nếu vẫn yếu cả khi trúng, đề xuất thử một thông số riêng như hồi Dậm Chân 10→9 giây, sau duyệt.
3. Sói: tốc168 và +5% nội tại kỹ năng, hút máu15%, 4 thể lực, lao cắn160. Cả 3 Top4 của Druid mẫu mới thuộc Sói (bản trước 24 trận cả 6 Top4 và 1 thắng). Giữ nguyên trước, chưa thấy lý do tăng cả tướng.

Không có thay đổi stats trong phép thử. Quyết định cân bằng chỉ sau xác nhận của chủ dự án. Không cam kết cân bằng PvP người thật dựa vào bot.
