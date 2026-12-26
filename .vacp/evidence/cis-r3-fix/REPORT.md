# BonkLand · Sửa lỗi Swarm R3

Base dev: `1adc83232ff73406cec3108ed3bd9b5dffb904e6`. Chủ dự án yêu cầu sửa các lỗi đã kiểm chứng sau báo cáo R3. Sáu phạm vi kỹ thuật và kiểm chéo trên Chromium Linux; không sửa roster, hệ số sát thương, hồi chiêu, kích thước, thời gian trận hoặc điều kiện xếp hạng.

## Thay đổi

- Lợn rừng: tối ưu hiệu ứng sáng khi nhận đòn bằng hai canvas tái sử dụng, giữ thời lượng và tạo hình; cảnh báo húc theo hình capsule va chạm của người chơi. Đánh lợn bất tử không làm mới thời điểm gây sát thương, nên không ngăn hồi máu ngoài giao tranh. Giữ nguyên tốc độ, sát thương 15%, 560 đơn vị húc và quy tắc đâm tường.
- Vật phẩm: ưu tiên nhặt trực tiếp trước hút xa, chọn nam châm đủ điều kiện gần nhất; nếu bằng nhau giữ thứ tự hiện có. Xét đường đi ở góc tường với đồ nhặt, bẫy và đòn đổi hướng bom. Hất tung của nấm khổng lồ và kích hoạt bom làm hiện hình. Kiếm bỏ tiếp xúc giả sau gốc đoạn bay. Hút đồ chỉ phát tiếng khi người dùng thực sự thu được vật phẩm đã hút.
- Giao tranh: chia bước giao tranh khi có các thời điểm tiếp xúc khác nhau trong cùng khung; kiểm lại tầm sau đẩy/khống chế; giữ cách xử lý nhóm tiếp xúc bằng thời điểm. Không chia lặp bước vật phẩm, bo và sinh nấm. Bình độc xét đường thẳng từ tâm nổ để vẫn trúng đúng người cùng phía gần tường; phía sau tường được bảo vệ. Luyện tập không giới hạn Q/E ở phút thứ sáu.
- AI: bot giữ khiên xoay về mối đe dọa nhìn thấy, có trễ quan sát và giới hạn tốc độ xoay, hạ khiên nếu nguy hiểm qua đi. Bùa biến hình dùng để tiếp cận hoặc rút lui, không dùng vô nghĩa khi không có mục tiêu, không tự đánh ngay khung tiếp theo. Không cho bot đọc đối thủ ẩn hoặc thêm chỉ số.
- Giao diện: cô lập điều khiển tạm dừng, giữ focus; biểu tượng lỗi tải thử lại có giới hạn và dùng biểu tượng dự phòng khi không thiết yếu, lỗi sprite thiết yếu vẫn báo lỗi. Hiện số sát thương nguyên (không làm tròn máu hay XP nội bộ), Size khi bật/tắt nấm lớn, vòng hồi chiêu theo thời lượng thực, bố trí vật phẩm và bảng hạng.

## Phạm vi chưa quyết định

Chủ dự án chốt 27/12 01:57 ICT: bom gây sát thương xuyên tường với đấu sĩ như luật hiện tại; cả ba đòn cùng chạm hợp lệ phải tính. Chủ dự án chốt 02:00 ICT: đòn kết liễu đưa máu về 0 ghi một mạng; không chia hoặc chọn theo sát thương lớn nhất. Thay luật nấm lớn và kỹ năng đánh quái, quy tắc hồi phục quả cây với Thợ săn nấm, các buff Druid Độc/Gấu: giữ nguyên; cần chủ duyệt trước. Không nhận định mọi tương tác vật lý liên tục đã đúng; va chạm kiếm với mục tiêu di chuyển ở mép bán kính còn phụ thuộc tần số mô phỏng. Cảnh báo húc là vùng nguy hiểm có thể tới, không dự đoán chính xác việc chặn bởi tường trong tương lai. Không có kiểm thử Windows/human/PvP online.

## Chạy lại

```sh
python tools/sync_repo.py check
python -B .vacp/check.py test
BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/run.py
BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/run.py cis-boar cis-items cis-timeline cis-ranged cis-ai cis-simultaneous cis-ghost
BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/cis-ui.py
BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/cis-ui.py --fault
```

Các bài kiểm có fixture định vị/trạng thái để tái hiện lỗi; ca thực chơi qua menu, chuột, bàn phím, không can thiệp trạng thái game. Kết quả tổng hợp trên Linux ghi trong phần nghiệm thu sau khi chạy bản ghép.

## Nghiệm thu bản ghép

Fingerprint SHA-256 danh sách SHA-256 file chạy (xem `source.sha256`): `8b0271ac8f30fab814903469c5c1200c395073914db6440c808d9de73f046ec4`. Kiểm trước/sau chạy không đổi.

- `native.jsonl`: 9/9 nhóm, combat 32/32, arena 65/65, 5 trận ép giao tranh (1.292 lượt trúng, 463 lần dùng chiêu, 99 tick trạng thái, 131 hồi sinh, 50 lần trao đổi đồng thời), không lỗi trình duyệt.
- `regression.jsonl`: 1.141 kiểm mới qua 7 nhóm (356 boar, 84 items, 62 chronology, 41 ranged, 256 AI, 288 simultaneous, 54 ghost), không lỗi trình duyệt. `ui.json` 19/19, `ui-fault.json` 8/8. Tổng 1.168 xác nhận mới, không coi là toàn bộ không gian trạng thái.
- `real-play.json`: một trận FFA 16 đấu sĩ bằng chuột/phím qua trình duyệt Linux, người điều khiển Druid Độc, 1.359 vòng nhập; không ép HP, XP hay tọa độ. 360 giây simulation/360 giây đồng hồ, 359,996 giây đo thực, 21.005 khoảng frame, trung bình 58,36 FPS, p95 16,8ms. 112 click, 21 Q, 20 E, 50 lần lướt, 3 chọn nâng cấp. K/D/A 4/12/5, rank14, không JS/HTTP error, giá trị mẫu hữu hạn, nút chơi lại reset đúng. Không khẳng định hiệu năng Windows hoặc mọi trận sẽ không lỗi.
- `boar-visual.json`: 270 pose, 0 cắt hình hoặc rò filter. Ở phép đối chứng ép flash liên tục của pipeline cũ và mới, median 550ms→16,7ms; đây là stress điểm cố định, không phải số FPS cả trận. `magnet-sound.json`: chỉ phát khi có thu vật phẩm do người chơi hút, không phát lúc còn đang bay.

Chạy lại trận thực (tối thiểu 6 phút) bằng `BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/cis-real-play.py`. Kiểm song song bằng fixture trên trình duyệt riêng. Hai lần chơi trước đã dừng có chủ đích khi chủ chốt luật/gộp thêm thay đổi; không dùng chúng làm nghiệm thu bản cuối.
- [8 trận đối chứng cân bằng](balance-8-seeds.md): 8/8 cùng đội hình và vị trí ban đầu với bản gốc; RNG phân kỳ sau hành động. Không đổi thông số. Số lần thắng Jungle 3→2, Dark 2→1, Penetrator 3→5, Druid 0→0; Top4 Druid 1→3, chỉ ở Sói. Gấu/Độc vẫn cần đánh giá theo chuẩn chung từng Class trước khi chỉnh riêng tướng, không buff toàn Druid. Mẫu 8 nhỏ, không suy ra cân bằng PvP người thật.
