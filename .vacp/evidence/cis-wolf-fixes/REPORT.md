# BonkLand — Huyết Lang và lỗi tái kiểm 27/12

Nền dev `8db36c04a5c027cac7a9ab8cbdc98f067f1bdf58` (giữ cấu hình Luyện tập, art, nhạc và hiệu ứng mới). Phạm vi chủ giao: sửa lỗi, tăng hút máu Sói; xác nhận 13:22 ICT nội tại hút máu từ mọi nguồn sát thương và 13:25 ICT tường chặn cả Q Jungle lẫn Chấn Động. Không đổi class, thời lượng Chảy Máu/Độc, tầm/hồi chiêu, quy tắc XP/ranking, hạ gục, Khát Máu hoặc art/VFX/audio. Không đụng prototype 1v1 nhánh main.

## Huyết Lang

Trước: 15% lượng HP mất do đòn trực tiếp đủ điều kiện; tick Chảy Máu, vật phẩm và mục tiêu trung lập không tính. Không phải lỗi làm tròn. Sau: 20% HP thực mất từ mọi nguồn sát thương do Sói gây, bao gồm từng lớp trạng thái và vật phẩm có chủ, cả HP hữu hạn của Vua Nấm/cây. Sát thương hụt, chặn, quá lượng HP còn lại, vô chủ, tự gây cho mình và bất tử không cấp hồi. Sói đang chết không hồi; hoàn tất các đòn cùng thời điểm trước khi hồi để không tự xóa tử vong. Q báo đúng số HP đã hồi, kể cả số lẻ và khi nhiều nhịp gần nhau, không tạo hiệu ứng giả. Giữ hồi riêng Khát Máu/thưởng hạ/hỗ trợ.

- Kiểm thực qua chuột/phím trong Luyện tập: đòn 21 -> hồi 4,2; Lao Cắn 35 -> 7; mỗi tick 3 -> 0,6. Bom sở hữu 40 -> 8, hai đối thủ 80 -> 16; kiếm 15 -> 3. Vua Nấm/cây mất 1 HP -> 0,2. Lợn Rừng bất tử -> 0. Đầy HP không hiện số giả.
- Cấp 15, không lõi kéo dài, đòn 3 + E cùng trúng 51+51 và hai lớp Chảy Máu 18: cũ 15,3 HP, mới 24 HP. Nếu có Chảy Máu (5 tick/lớp), đủ 30 DOT: 26,4 HP. Không tính phần riêng khi hạ gục/lên cấp; địch phải sống đủ lâu để ăn hết tick và Sói phải thiếu đủ HP.
- Tổng bốn cấu hình × 384 tình huống đấu logic cùng tướng/lõi/cấp/đối thủ: 15% trực tiếp 231 thắng, 15% mọi nguồn 237, 20% mọi nguồn 249, 25% mọi nguồn 281. Đối chứng độc lập 4 × 256: 150, 154, 164, 181; đối chứng đúng runtime 20% đạt lại 164/256. 25% nghiêng mạnh ở các kèo áp sát Gấu/Jungle; giữ 20%. Đây không phải winrate người thật hoặc FFA.
- Kiểm chéo 69/69 ca nguồn sát thương/hồi, 63 tình huống combo, 37/37 ca quy tắc gồm đồng thời và lệch 1ms; fixture hồi máu mới giữ trong `tools/qa/bot15/wolf-lifesteal-probe.js`.

## Sửa lỗi cụ thể

- Trợ công 10 giây: xét timestamp đòn trúng thực, không dùng cuối khung mô phỏng. Cũ lỗi 60/120 ca sát biên; mới 120/120 và 270/270 từ cận chiến, cung, bleed ở 5 tần số. Giữ đúng một mạng cho đòn kết liễu, không nới cửa sổ.
- Vua Nấm: với 160 seed, 49 nấm + 12 vật phẩm kẹt -> 0 + 0; 3.840 hồi sinh hợp lệ, tổng XP/lượng vật phẩm giữ. Bản sửa đặt lại loot bị chôn, bot không đuổi đồ không thể nhặt; 168/168 kiểm có hút Nam Châm giữ hợp lệ, rơi khi chết, nhặt. Native A: nhặt đúng nấm 40 XP từ ngoài boss đang còn 12 HP, không xuyên thân.
- Lõi khi lag: sáu nhận sai trong ba ca chuột native -> 0. Phím chọn gắn chính thẻ/slot đã hiển thị; không bốc thẻ của lượt kế do input cũ. 24/24 kiểm, 96 scope theo seed/tướng; 37/37 phòng luyện cấu hình, không đổi RNG chọn lõi FFA hay điều kiện prerequisite.
- Góc tường: 568/630 -> 630/630 tia hình học; 18/54 cặp phản chiếu chiêu bất đối xứng -> 0/54, góc kín hai tường vẫn chặn. Chuột/Q thực ở cả Cung và Druid. Không đổi phạm vi hoặc thời gian bay.
- Q Jungle/Chấn Động: theo chủ duyệt, dùng chung phạm vi và đường chắn liên tục. Ca cũ trúng 49 sau góc tường nhưng không chậm -> 0 HP, không chậm khi có tường; giữ 49 HP và giảm tốc 30% khi đường trống. Không đổi các chỉ số. Bom thật nổ xuyên tường theo luật đã duyệt vẫn giữ nguyên.

Môi trường: Chromium Linux headless, entry thật qua HTTP loopback. Tách các tình huống đồng hồ mô phỏng và các lần bấm chuột/phím thực khỏi chơi thật của người dùng Windows. Những lô renderer crash vì thử đồng thời được chạy lại độc lập, chỉ tính kết quả hoàn thành. Chưa kiểm Windows hoặc multiplayer. Không kết luận hết mọi lỗi; các phát hiện VFX riêng không nằm phạm vi chỉnh art đã duyệt.

## Kiểm chéo bản ghép
Bản trước bước bo cuối đạt 4.100/4.100 xác nhận trong 14 nhóm, 4 FFA mô phỏng đủ 360 giây. Heavy seed 240611 thấy thêm một nấm tồn tại 208 khung (~6,93 giây) bị Vua Nấm và hàng mây mới chắn; không phải bị kéo Nam Châm. Chỉ khi bo thay đổi, đặt lại đồ còn ở trong vùng và thực sự không thể nhặt, không cứu đồ ngoài bo/không chặn Nam Châm đang kéo. Ca tái lập 360 giây đúng seed hết sự cố; 174/174 ca gồm sáu kiểm biên bo mới.
Một trận chuột/phím thật trên runtime `ea5283b` trước lần ghép Q và sửa mép bo: đạt đúng 360 giây, 16 người, 49 lần HUD báo hồi, 15 lượt Lao Cắn thực thi, chơi lại sạch. 31,72 FPS trung bình khi tải chung nhiều phiên kiểm, không đại diện Windows hoặc benchmark riêng; chính sách chuột/phím thử thua 2/13/2, không dùng làm chứng cứ cân bằng.

Bản runtime cuối `4884293f05c2af1399adc7108376d2a82ff8c09a`: 4.106/4.106 kiểm tra tích hợp (14 nhóm, Chromium 158, 0 lỗi JS). Bốn lượt 360 giây chạy lại sau sửa biên bo (wallcamp, bossfarm, killsteal và heavy): 475 mạng hạ gục được ghi đúng, 0 nấm/vật phẩm bị kẹt, 0 bot đình trệ, 0 lỗi trạng thái/va chạm mới; heavy kiểm lại đúng cây runtime cuối. Dữ liệu `result.json`.
