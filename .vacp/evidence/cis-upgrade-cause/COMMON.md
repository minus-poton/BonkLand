# BonkLand: nâng cấp chung, lựa chọn và vòng lăn cầu tuyết

Nguồn: dev `6735d6e578b01f9e75a440a28b8c18356ca1082d`, tree `7a475f8915e0d5922a16c2b9578e4c50e72210e2`. Không đổi mã nguồn, chỉ ghi kết quả ngoài checkout. Chromium Linux thật, mở index.html qua HTTP, nút FFA→Chơi. Trận mô phỏng 6 phút tăng tốc, không đo người thật/PvP hay FPS. Kiểm cơ chế trong fixture cài đặt trạng thái, không coi là 1v1 người chơi.

## Đối chiếu lại đúng 16 trận gốc
Luồng dữ liệu: raw 8 seed R3 fix và 8 seed holdout đã dùng trong QA Class; cùng payload gameplay đã kiểm đồng nhất trước/sau tách Class. Trong 8 lần Pen thắng, có 5 lần không sở hữu bất kỳ độc quyền nào. Chỉ 1 lần có Liên Hoàn Tiễn, 3 có Giật Điện, không lần nào có Tiễn Nhanh (các nhóm có thể chồng). Ở 60 Pen hoạt động: 1/5 bot sở hữu Liên Hoàn Tiễn thắng, 7/55 bot không có cũng thắng. Đây là tương quan chọn lọc, không phải hiệu ứng nguyên nhân.

Ví dụ: seed 381576: 2:00 đã hạng 1 (5 mạng, Giật Điện + Da dày + Sắc bén); 3:00 vẫn hạng 1 (7 mạng, +Liên hoàn, **chưa có Liên Hoàn Tiễn**); 4:00 hạng 1 với 8 mạng và mới quan sát thấy Liên Hoàn Tiễn; cuối trận 16/2. Nâng cấp có thể khuếch đại nhưng không thể là nguyên nhân tạo thế dẫn đầu trước đó. Seed10991 thắng 16/3 bằng Sinh lực, Thợ săn nấm, Da dày, Kiên cường, Sắc bén.

Trong 16 trận, sau hai phút, 14/16 người cuối cùng thắng đã ở top 4, kể cả các hạng đồng điểm. Số mạng trung bình 2,19 so với 1,06 toàn bộ 240 bot; cấp 9,4 so với 7,7; không ai mở ô thứ năm. Cuối trận cả 16 đều từng đạt cấp 15 trong khi chỉ 110/240 bot đạt. Bởi thế so sánh người có độc quyền cuối trận với tất cả người không có sẽ trộn sức mạnh nâng cấp với lợi thế XP đã có từ trước. Xem historical.json, progress.json.

## Đối chứng chọn hai nâng cấp chung sớm
32 trận FFA đủ 360 giây / 8 seed độc lập × 4 vòng đổi chỗ, 480 lượt bot hoạt động. Mỗi seed luôn 4 cá thể mỗi tướng gồm một chỗ AFK chung cho cả trận (bỏ khỏi bảng); cùng đội hình, vị trí chính xác và mỗi chỗ bot nhận mỗi phương án đúng một lần trong 4 vòng. Toàn trận giữ chiêu, địa hình, đồ, luật XP, bot và các nâng cấp về sau. Hai lựa chọn đầu của người không phải Druid tương ứng cấp 3/6; Druid chọn nhánh tự nhiên ở cấp 3 rồi áp hai nâng cấp cấp 6/9. Chỉ can thiệp hai quyết định của bot trong tab test: chọn trong pool hợp lệ thật, bỏ qua xác suất được ba lá cụ thể như người thật. Các ô còn lại bốc như bot thật. Mọi người khác trong trận cũng đổi nhóm; đây là hiệu ứng gói lựa chọn trong đấu trường cố định tỷ lệ, không phải giữ nguyên mọi sự kiện hay xác suất người chơi nhận bộ.

| Hai lựa chọn theo thứ tự | Lượt bot | Thắng | Top 4 | Mạng/chết | Cấp TB | XP từ nấm (cả dự phòng) | XP giao tranh trước cấp 15 | Hồi HP từ kết liễu thực tế |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Thợ săn nấm → Nhẹ bước | 120 | 9 | 37 | 7.61/6.58 | 9.29 | 1554 | 1636 | 139.0 |
| Sắc bén → Liên hoàn | 120 | 9 | 29 | 6.90/6.98 | 8.30 | 1267 | 1603 | 115.4 |
| Da dày → Sinh lực | 120 | 7 | 39 | 7.65/5.19 | 9.13 | 1296 | 1631 | 157.5 |
| Khát máu → Tái kích | 120 | 7 | 23 | 6.55/6.86 | 8.32 | 1240 | 1593 | 164.9 |

Thắng có thể đồng hạng nếu tiêu chí trùng; hạ gục là tiêu chí thứ nhất. Không xem mỗi bot là quan sát độc lập; chỉ có số seed độc lập ở trên. Cùng seed giữ được đội hình và vị trí xuất phát; các hành động và chuỗi ngẫu nhiên tách ra sau khi thay lựa chọn.

| Tướng | Hai lựa chọn | Lượt bot | Thắng | Top 4 | Mạng/chết |
|---|---|---:|---:|---:|---:|
| frontliner | Thợ săn nấm → Nhẹ bước | 30 | 3 | 10 | 7.83/5.43 |
| frontliner | Sắc bén → Liên hoàn | 30 | 2 | 8 | 7.07/5.57 |
| frontliner | Da dày → Sinh lực | 30 | 3 | 14 | 8.63/3.83 |
| frontliner | Khát máu → Tái kích | 30 | 2 | 7 | 6.67/5.67 |
| assassin | Thợ săn nấm → Nhẹ bước | 28 | 1 | 7 | 7.50/6.29 |
| assassin | Sắc bén → Liên hoàn | 28 | 0 | 3 | 5.96/7.50 |
| assassin | Da dày → Sinh lực | 28 | 1 | 7 | 8.00/4.61 |
| assassin | Khát máu → Tái kích | 28 | 0 | 6 | 6.96/6.68 |
| marksman | Thợ săn nấm → Nhẹ bước | 32 | 4 | 15 | 8.75/6.53 |
| marksman | Sắc bén → Liên hoàn | 32 | 6 | 13 | 8.72/6.53 |
| marksman | Da dày → Sinh lực | 32 | 2 | 16 | 8.94/4.97 |
| marksman | Khát máu → Tái kích | 32 | 4 | 9 | 7.78/6.66 |
| druid | Thợ săn nấm → Nhẹ bước | 30 | 1 | 5 | 6.27/8.07 |
| druid | Sắc bén → Liên hoàn | 30 | 1 | 5 | 5.67/8.40 |
| druid | Da dày → Sinh lực | 30 | 1 | 2 | 4.97/7.33 |
| druid | Khát máu → Tái kích | 30 | 1 | 1 | 4.73/8.43 |

## Cơ chế đã định lượng (thay từng yếu tố)
- Trên 100 nấm với tỉ trọng nấm sinh tự nhiên 67/22/9/2 ở bốn cỡ, ăn đúng thứ tự giống nhau, từ cấp 3: không nội tại nhận 614 XP; có Thợ săn nấm 812 XP **(+32,25%)**. Cỡ nhỏ 2→3 (+50%), vừa 10→13 (+30%), hai cỡ lớn 20→25 và 40→50 (+25%): do làm tròn từng vật phẩm. Cấp 6 sau nấm thứ 64→46, cấp 9 ở nấm 91 chỉ ở nhánh có nội tại. Không suy rộng +32% cho tổng XP trận: phân phối thực nhặt còn thêm nấm boss, rơi khi chết và XP chiến đấu.
- Cấp 15: nấm 1/5 không cho dự phòng, 10/20 cho 10/20 hoặc 13/25 với Thợ săn nấm, cùng trần 150. Đầy dự phòng thì cả hai chết mất 249/1995 XP, về cấp 13, cách cấp 14 còn 9 XP; nếu không dự phòng mất 399, vẫn cấp 13 nhưng còn cách 159. Không có ưu thế giữ thêm điểm quá trần. Đã học đủ 5 rồi từ cấp 15 về 13→11→10→9 vẫn giữ đủ 5 không được bốc lại: đúng luật, tạo chênh giữa hai người cùng cấp hiện tại nhưng lịch sử thăng cấp khác.
- Da dày + Sinh lực có lợi thật: cùng bị đòn 1 của Jungle cấp 15, không né/không hồi, Jungle cấp 15 cần 11 đòn để bị hạ khi không có cặp, 15 đòn với cặp; Dark 8→10; Pen 7→9. Đây là số cú trúng chứ không phải thời gian sống FFA. Ngược lại, Da dày không giảm tick độc/chảy máu hay kiếm % máu chính xác; Sắc bén cũng không nhân tick. Đòn trực tiếp Dark: 34 gốc, Sắc bén 38, Da dày hạ 34→29 hoặc 38→32, tick 11 ở cả bốn tổ hợp. Cần làm rõ tooltip sát thương trực tiếp; không tự đổi quy tắc DOT.
- Cặp Sắc bén + Liên hoàn trên đòn 3 cấp 15: Jungle 42→57, Dark 57→76, Pen 37→49; nếu còn đúng cửa sổ Phục kích: 71/95/62. Đây là sát thương mỗi tiếp xúc đúng điều kiện; không phải tăng tương tự cho toàn bộ trận.
- Khát máu phụ thuộc **đã lấy được mạng**. Jungle cấp 15, 1 HP, hai người bằng cấp: không dẫn 34→57 HP hồi sau mạng, đang dẫn 48→71 và thể lực từ +1→+2; hỗ trợ 14→23. Có thêm Sinh lực: đã dẫn đầu hồi 79 HP. Không hồi quá trần; không tự giúp lấy mạng đầu. Không nhầm tổng 25% hồi kẻ đang dẫn với riêng 8% nội tại.
- Khi đạt 15, bộ bot bốc ngẫu nhiên chỉ nhận Liên Hoàn Tiễn ở 18,18% đường chọn; ưu tiên ở mọi lần nó hiện trong ba ô: 49,09%. Giật Điện + Liên Hoàn Tiễn khi ưu tiên cả hai (chọn Liên Hoàn Tiễn trước nếu cùng có) xuất hiện chung 30,92%, so với 4,66% khi chọn ngẫu nhiên (nhân chứng pair-odds.json). Độc III trong toàn Druid đạt 15: ~1,48% bốc ngẫu nhiên, hay ~4,44% tính riêng bot đã Hóa Độc; người chủ động chọn nhánh và săn chuỗi: 30,4%. Đây là phép đếm xác suất chính xác trên `availablePassives`, giả định đạt đủ mốc, ngoài các mục ưu tiên chọn ngẫu nhiên; không phải tỷ lệ lên cấp 15 hay tỷ lệ thắng.

## Kết luận có thể hành động
Không thể quy cả tám lần Pen thắng cho riêng một nội tại nhiều tên, và không nên suy rằng nó cân bằng chỉ vì bot hiếm khi chọn. Dùng hai bài bổ sung cho playtest: đối thủ thích nghi/biết né và chọn trong **chính ba lá thực sự hiện ở mỗi mốc**; cùng seed/nhánh/điểm xuất phát, đo tốc độ có mạng **trước và sau thời điểm** nâng cấp. Tách sức mạnh hai đòn E cơ bản khỏi lá độc quyền. Nếu ý đồ Thợ săn nấm đúng +25% dài hạn thì xem xét tích phần lẻ XP qua nhiều nấm; vẫn cần chủ quyết trước khi đổi quy tắc làm tròn. Không đổi chỉ số Class từ một bộ mô phỏng.

## Chạy lại
- Đặt `BONK_QA_SOURCE` tại checkout tree ở trên, `BONK_CHROMIUM` tại Chromium, cài Playwright Python. `python run.py` chạy/hồi tiếp từng trận 6 phút; `python run-mech.py` kiểm fixture và cây xác suất; `python summarize.py` chỉ tổng hợp seed đủ bốn vòng và kiểm 15 chỗ đổi đủ bốn phương án, không NaN/JS error. `historical.py` đọc các log base Class/R3 cũ được ghi tên cụ thể; historical.json lưu phần đã trích. Trước khi đóng gói rà toàn bộ log lỗi: phiên đầu renderer bị áp lực bộ nhớ trong một lượt không hoàn tất, lượt đó bị loại khỏi số liệu và chạy lại trong context mới. Các JSON trận hợp lệ đều đủ 360 giây, không lỗi trang hoặc giá trị không hữu hạn. Không kiểm Windows/PvP người thật.

## Tách riêng phần XP và tốc chạy (2×2)
Đường thẳng trống, Pen khởi đầu cấp 6, phím đi phải, 100 nấm xếp cách 64 đơn vị, cùng thứ tự và thành phần, không giao tranh. Trình duyệt chạy vòng stepMatch thật và cơ chế nhặt thật; vô hiệu tác động NPC/vật phẩm khác để cô lập. Tại giây 30: không nâng cấp 416 XP (69 nấm); chỉ Thợ săn nấm 551 (69); chỉ Nhẹ bước 466 (77); cả hai 617 (77), +48,3% so với không có cả hai trên chính đường này. Đến khi nhặt hết, 42,817 giây nếu không Nhẹ bước, 38,917 nếu có; tổng XP theo Thợ săn nấm vẫn 614/812. Không suy ra +48% cho cả trận. Dữ liệu route.json; lệnh python run-route.py.

## Đọc kết quả FFA
Thắng 9/9/7/7 không chỉ ra một gói thống trị. Da dày→Sinh lực chết ít hơn Khát máu→Tái kích ở cả 8/8 nhóm seed, đạt 39/120 Top 4 so với 23/120 mặc dù hai nhóm cùng thắng 7 trận. Thợ săn nấm→Nhẹ bước có cấp trung bình cao hơn Sắc bén→Liên hoàn và Khát máu→Tái kích ở cả 8/8 nhóm seed; 60/120 đạt cấp 15 so với 43 và 44/120. Cặp thủ tuy không tăng XP mỗi nấm nhưng vẫn có tới 74/120 đạt 15: giữ XP khi ít chết cũng là đường tiến cấp. Riêng Pen, cặp thủ đạt Top 4 16/32 nhưng chỉ thắng 2, trong khi cặp công Top 4 13/32 nhưng thắng 6. Mẫu này không chứng minh cặp công là tối ưu cho con người; RNG và đối thủ cùng thích ứng.
