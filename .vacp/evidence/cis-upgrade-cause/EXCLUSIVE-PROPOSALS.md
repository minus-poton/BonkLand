# BonkLand — phương án nâng cấp độc quyền (chờ chủ duyệt)
Không phải canon hay mã đã ghép. Mỗi lựa chọn cạnh tranh một trong 5 ô hiện tại; không tự mở ô, không thêm stat vào Class. Mốc, con số đều giả thuyết để đo. Giữ các nhánh Druid cấp 3.

| Tướng / mốc dự kiến | Tên | Lựa chọn thực chiến và giới hạn |
|---|---|---|
| Jungle / 9 | Hãm Xoáy | Sau vòng đầu E, nhấn E lần nữa kết thúc xoay. Bỏ mọi vòng sau, kể cả sát thương/hồi máu; không hoàn CD, thể lực, không tạo đòn mới. Dùng khi địch đã thoát để chuyển sang né bình thường. |
| Dark / 6 | Bộ Pháp Chéo | Khi dùng E, giữ trái/phải để đổi hướng giật lùi tối đa 45°; vẫn lùi 72, sóng theo hướng ngắm, va tường bình thường, không tính là lướt kích Phục Kích. |
| Dark / 9 | Hồi Kiếm | Nếu E đánh trúng địch còn dưới 35% HP mà địch sống, giảm hồi Q 2s một lần mỗi đòn E. Không thêm sát thương; không cộng nhiều lần theo số người. Nếu E kết liễu, Ám Ảnh hoạt động như cũ. |
| Pen / 9 | Cánh Én | E đổi tên song song thành quạt ±12°, ở giữa thêm tia thứ ba nếu có Liên Hoàn Tiễn. Mỗi mục tiêu chỉ nhận một mũi mỗi lượt kể cả nâng xuyên; không đổi tốc/tầm/CD. Đổi sát thương tập trung lấy khả năng phủ hai phía; xa giữa quạt có thể hụt. |
| Gấu / 6 | Bám Vách | Q trúng tường trước khi chạm địch kéo chính Gấu về mép gần tối đa 1 ô. Tốn đúng lượt Q; không xuyên tường/bo, không miễn đòn. Nếu trúng mục tiêu trước vẫn kéo địch như cũ. |
| Gấu / 9 | Tiếp Kình | Sau khi Q kéo thành công, E kế tiếp trong 2s có thời gian báo trước 0,60s thay 0,75s; không giảm CD, tầm, sát thương, không tăng thời gian choáng. Địch có thể né, ngắt Q trước chạm hoặc phá khoảng cách sau kéo. |
| Độc / 6 | Mầm Phục | E bay hết tầm mà không trúng gì để một hạt độc thấy được ở điểm rơi trong 2,5s. Người đầu giẫm nhận hiệu ứng độc E, không thêm 18 dame trực tiếp; tối đa một hạt, không cộng dồn, không gieo khi trúng tường. |
| Độc / 9 | Dẫn Độc | Q trúng địch đang nhiễm độc từ chính Druid làm nổ sớm đúng một tick độc còn nợ. Trừ tick đó khỏi số còn lại; không tăng tổng DOT, không tạo hai tick cùng lúc từ một lệnh. Một lần mỗi Q. |
| Sói / 9 | Vòng Săn | E cắn trúng địch đang chảy máu do chính Sói, giữ ngang để đáp lệch tối đa 0,5 ô sau cắn. Không thêm cú đánh, miễn đòn, lượt hút máu hay lướt kích Phục Kích; kiểm va tường như cũ. |

## Cách thử và ưu tiên
1. Gấu: Bám Vách hoặc Tiếp Kình, không tung cả hai cùng lúc. So cùng cấp/cùng đối thủ, tỷ lệ nối Q→E→đánh thường, khả năng tiếp cận Pen và thoát bo. Chốt cơ chế đáy tường/bo, độ dài và chi phí trước code.
2. Độc: Mầm Phục hoặc Dẫn Độc. Thử ở hành lang, đuổi/lùi, đi qua hạt, riêng 1v1/FFA, nhiều Druid cùng đánh (không lấy credit sai), giữ điều kiện ẩn thân. Ưu tiên thẻ không làm DOT mạnh gấp nhiều lần.
3. Pen: kiểm đối thủ tản hai phía và đứng hàng thẳng. Chỉ đáng thêm nếu nó là lựa chọn thực chất cạnh tranh Liên Hoàn Tiễn, không là phép nhân thêm trên 267 burst đã thấy. Nếu người dùng muốn chọn fan thay thế song song, cần duyệt luật một mục tiêu/mỗi lượt.
4. Dark/Jungle/Sói: kiểm hủy và recovery, timing/ngắt chiêu, tường, stamina, không cho tấn công hai lần hoặc kích nội tại né giả. Thử từng thẻ rồi so với chọn thẻ cũ cùng mốc.
5. Chỉ dùng test branch/fixture; giữ hai nhóm AI (chọn ngẫu nhiên và chọn bộ theo 3 đề xuất thật), test người biết né. Thêm lá vào pool làm xác suất nhận các lá cũ giảm, không được suy kết quả thắng do thẻ mới nếu không giữ cơ hội chọn tương đương. Chưa nerf stats gốc, chưa thêm các thẻ.
