# Nhật ký
Chủ dự án yêu cầu áp dụng VACP. Bản chuyển từ minus-poton/Myriad-paths develop effa470e4548e9fae3728205485cd10236eb00ad, dựa trên AGENTS.md và .vacp. Giữ cơ chế nhận việc, khóa đường dẫn, kiểm theo thay đổi, checkpoint và G0–G6. Thay kiểm Godot bằng đối chiếu Git blob và Node cho Web. Không mang theo người được phân công, kết quả cũ hoặc luật game nguồn.

Điều phối chọn develop từ gh-pages 36fd7ca2cb244fc137e717cc4500b3b7d68e248f vì main 16c9ad8d4b2de6cdd9820d7bd0f1d6510b84d82b là bản đấu tập. Chọn 4 việc QA chưa gán. Không cấp quyền triển khai.

## Hợp nhất dev
Theo yêu cầu chủ dự án, dev là nhánh phát triển duy nhất. Không thay đổi main. Nền e583edc giữ hiệu ứng, tướng và hình hiện hành. Ghép AI, bản đồ, sinh lại và kiểm thử của 294cc8b. Giữ các thay đổi dọn sprite của develop và gh-pages. Lịch sử fix/playtest-polish được giữ qua commit cha 9f323da. Trang đấu tập 1v1 và các tính năng riêng của trang cũ không thay thế game FFA. Không nạp lại bộ art 0.js–7.js.

## 27/12 · Sửa lỗi từ Swarm R3
Chủ dự án xác nhận lúc 01:57 ICT: vụ nổ bom có thể xuyên tường; các đấu sĩ thật sự tiếp xúc đồng thời, kể cả từ ba người trở lên, được tính các đòn hợp lệ. Lúc 02:00 ICT xác nhận phải có đòn sát thương kết liễu đưa máu về 0 để ghi mạng. Không chia nhiều mạng cho một lần chết. Các đòn đến trước/sau được xử lý theo thời điểm; đúng bằng nhau tại mốc mô phỏng vẫn trừ máu lần lượt. Đòn sau bị hụt do khống chế/ra khỏi tầm không được tính. Không thay đổi chỉ số tướng hay chốt luật chưa được hỏi.
