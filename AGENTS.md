# BONKLAND
Đọc .vacp/START.md trước khi sửa. Tuân thủ phạm vi chủ dự án giao. Không thêm comment trong mã mới.

## Source art chính thức
- Chỉ làm tiếp từ nhánh `dev`, không lấy sprite từ `main`, `fix/playtest-polish` hay commit cũ.
- Bộ Bonk hiện hành: `pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`. Không khôi phục `0.js`–`7.js` (bộ cũ gây lẫn màu mũ/viền).
- Mũ Bonk thường phải đồng nhất màu trắng theo mẫu đứng/chạy; thân đen/mắt đỏ chỉ dành cho Top 1. Không đổi model, tạo hình hoặc gameplay khi sửa art. Các sprite hiện hành còn phải kiểm trực quan trước nghiệm thu.

## Tiêu chuẩn VFX BonkLand
- Áp dụng skill bonkland-vfx cho mọi thay đổi VFX. Đọc SKILL.md trong bộ BonkLand-VFX.zip của chủ dự án, xem ảnh và video liên quan trước khi thiết kế. Trong workspace hiện tại, bộ đã giải nén ở /workspace/vfx-kit/bonkland-vfx. Nếu thiếu bộ mẫu, ghi rõ phần chưa đối chiếu.
- Vẽ 2D stylized, cạnh sắc, viền tối có màu, thân bão hòa, lõi sáng ngắt đoạn và khoảng âm rõ trên cỏ. Giữ mặt, vũ khí, thanh máu và hướng đánh dễ đọc. Tránh sương sáng phủ rộng và hạt rải đều.
- Mỗi kỹ năng có hình, vật liệu, quỹ đạo và nhịp riêng theo nhân vật. Chùy nặng có cạnh khuyết và đá rơi, dao đâm để vệt hẹp, lá ngọc có đuôi theo hướng bay. Phân biệt cả các nhịp trong combo. Tham khảo chiefTrail, chiefRock, drawQuake, drawGroveShot và drawGroveBurst hiện hành.
- Khớp tay, vũ khí, tầm và thời điểm đánh thực. Tăng tốc, nhấn lực va chạm rồi thu đuôi mượt. Chỉ bật hiệu ứng trúng theo sự kiện thật. Tâm xoay ở thân, hiệu ứng mặt đất dưới nhân vật. Giữ gameplay, sprite và âm thanh trừ khi có yêu cầu khác.
- Dùng thời gian thực, giới hạn hạt, tái sử dụng tài nguyên. Kiểm tra trong game trên nền cỏ, khi di chuyển, đổi hướng, đánh hụt, đánh trúng và nhiều nhân vật cùng xuất chiêu. Kiểm tra cả chế độ giảm chuyển động.
- Mỗi lần giao VFX, gửi video demo trong game ở tốc độ thật 60 FPS và ảnh lúc va chạm để chủ dự án duyệt. Kiểm tra tệp xuất, phân biệt FPS video và hiệu năng thực. Ghi rõ phần chưa kiểm tra.

## Duyệt VFX và âm thanh
Giữ mọi thay đổi VFX và âm thanh ở bản cục bộ để chủ dự án duyệt. Chỉ đẩy lên remote khi chủ dự án yêu cầu đẩy rõ ràng cho phần tương ứng. Yêu cầu làm, thử, chỉnh sửa hoặc duyệt bản demo không tự cấp phép đẩy. Kiểm tra cả thay đổi cũ trước khi đẩy công việc khác.
