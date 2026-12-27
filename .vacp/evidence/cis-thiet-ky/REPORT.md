# Thiết Kỵ — kiểm sửa theo yêu cầu chủ, 27/12 ICT

Nền dev: 0e4f33c052c494663816be9bef116298624befc7. Runtime hợp nhất exact d563fd4719d8878c56f44562f4ebd419235b8427; 514b5ce0bb3739846f42c03dd29c952e7c603528 thêm xác nhận vị trí kết thúc joust, runtime không đổi. Tên Thiết Kỵ duyệt 22:46, chỉ đổi tên tướng và nhãn lõi riêng tương ứng; tên chiêu E Thiết Kỵ giữ nguyên. Giữ ID lancer, mọi thông số, kỹ năng, hình, âm thanh và tên tướng khác.

## Lỗi đã sửa
- Đòn thường tự bước qua bom vừa nhặt dưới chân trước thời điểm đánh. Giới hạn bước tự tiến khi bom đang trong cung đánh; không mở tầm hoặc góc. Q/E bỏ qua hàm hất bom: dùng cùng xử lý bom bay, không xuyên tường, một lần/động tác, lần đổi hướng thật ghi chủ mới. Bom nổ vẫn theo luật cũ.
- Q bỏ xử lý chung thứ tự va chạm; từng nhát được tính đúng mốc .16/.32/.48/.64/.80/1.00, đúng hỗ trợ 10 giây, cả đòn hợp lệ đồng thời. E đối kháng đòn thường và E/E tính va chạm cùng thời điểm vật lý, không cho điểm dựa trên thứ tự duyệt nhân vật.
- E húc tướng to đẩy nhưng không gây 24 HP; bán kính va đúng hai kích thước. Va Nấm Vương khi sát thân đăng ký trước xuống ngựa. Miễn khống chế đúng [0.600,2.100) hoặc đến khi địa hình chặn trước; sát thương vẫn tính.
- Mũi nhọn +5 không còn bật cờ Kết liễu; Q/E hover hiện đúng lõi đã học và 320 quãng phi thay vì tầm chung gây hiểu nhầm.

## Kiểm
- Chromium 158 Linux, actual lobby/practice/FFA + điều khiển thật và fixture có kiểm soát. Integration 4376/4376 predicates, 1153/1153 bom + 8/8 chuột/phím. Combat reviewer độc lập 2932/2932 (có thể trùng integration); E reviewer 398/398 (chi tiết MOUNT-REVIEW.md). UI 52/52 sau sửa; 21/21 native, 2912/2912 atlas kiểm biên/tám hướng trên nền. 0 JS errors trong phạm vi kiểm. Q 42 (nâng Phá trận 50), đòn đầu 16, đòn ba Mũi nhọn 31, E 24 một lần, đường mở 320. 
- Bốn FFA trước sửa (424 KO), chiến thuật AFK/chạy góc/bám/săn; sau sửa trận 360s wallcamp 111 KO, chase 118 KO=118 deaths, AFK 104 KO + 1 death môi trường. 16 đấu sĩ, mỗi trận 3 bot lancer, không lỗi hữu hạn/ra ngoài vùng, không ghi nhận chủ động target khuất/sau tường; 512 spawn, 1728/1728 eligibility. Đo thời gian mô phỏng, không phải tỉ lệ thắng người hay FPS thật. Bot E có telegraph, mục tiêu chạy ngang/xa có thể né; không tự buff AI/cân bằng.
- Baseline metadata đồng bộ với asset scripts đã có tại base, bao gồm các file Lancer chưa được liệt kê; không thay nội dung art/audio/bot/render ở base. Bump cache cho script thay đổi. Không main/gh-pages/CI/force; không tuyên bố sạch mọi lỗi hay đã nghiệm thu Windows/human PvP.
