# UniKey và phím lướt Backspace
Chủ xác nhận 04:34 ICT 27/12: bật UniKey làm giữ W/A/D gây lướt. Nền dev 57457f05d8453b28883884f80539dca464fe8abe.

Backspace là phím lướt phụ mặc định trước đây. Mô phỏng chuỗi phím W/A/D + Backspace + auto-repeat bằng sự kiện bàn phím native Chromium tái hiện 3/3: mỗi ca tạo đúng 1 action lướt, hao 1 vạch. Không khẳng định đã chạy UniKey thật trên Windows.

Thay mặc định lướt thành Shift trái, Space, L, Num3. Chuyển đúng hai danh sách mặc định cũ đã lưu (có Backspace) sang mặc định mới; nếu Space đã được người chơi gán cho chức năng khác thì không giành lại. Giữ phím tùy chỉnh chủ động khác mẫu mặc định, không xóa thiết lập âm thanh hoặc dữ liệu người chơi. Nếu chủ động gán Backspace vào Lướt, xung đột có thể còn. Không đổi cơ chế lướt, tốc độ, thể lực, điều khiển di chuyển hay asset. Chỉ cập nhật cache key của match, render, combat do bản sửa ngắm/cung đã ghép ở parent và trình duyệt có cache.

[3/3 tái hiện trước](before.json), [40/40 sau](after.json), [40/40 ở bản ghép](integrated.json), [19/19 UI cũ](ui-existing.json). W/A/D + Backspace chỉ di chuyển; Space, Shift, L, Num3 vẫn lướt; kiểm migrate hai mẫu cũ, Space chiếm riêng, custom Backspace chủ động, reload, reset UI, pause/cài đặt và key repeat. Không có lỗi JS. Đây là Chromium Linux, không nghiệm thu IME/UniKey thực trên Windows.
