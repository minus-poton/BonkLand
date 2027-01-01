# BONKLAND — hoàn thiện bản hiện có (01/01/2027)

Chủ dự án duyệt thực hiện phần hoàn thiện game hiện tại lúc 18:15 ICT. Các tính năng mới (tài khoản, hệ thống thưởng, rank, trang phục, chế độ mới, mở rộng nền tảng) còn nghiên cứu, không phải điều kiện phát hành hoặc phạm vi triển khai được duyệt. Tài liệu là hướng điều phối, không thay canon hay khóa thiết kế.

## Nền đối chiếu
- Dev/PvE/GitHub Pages: `2ba3d0fd83b066f7951fbf90d7773311a8a0ce38`.
- Main/Online/Cloudflare: `3b2e1bf5ae977d9ee6b2f8130ebcdd6f0166a83a`.
- 15 tệp JS gameplay/giao diện dùng chung có nội dung khác nhau tại hai pin. Main còn thiếu Crater. Không merge toàn bộ dev vào main; bảo tồn tính năng mạng, UI Online, độ tin cậy và quota.

## Các gói làm theo kết quả (có thể song song nếu phạm vi không chồng)

| Gói | Thay đổi được phép | Điều kiện nghiệm thu | Không tự làm |
|---|---|---|---|
| A. QA | Tái dùng, bổ sung bộ kiểm hồi quy có thể chạy lại; ghi pin, kết quả và giới hạn | Bản chuẩn và bản sửa cùng ca; lỗi thật không được bỏ qua | Không đổi kỳ vọng để cho pass |
| B. Hiệu năng | Giảm tải, RAM giữ thừa, thao tác render dư, lỗi cache; đo trước/sau | Phân biệt mô phỏng, render, mạng; giữ cảnh báo, khung va chạm, luật; cùng cấu hình và không khẳng định FPS máy người dùng qua Cloud | Không dừng mô phỏng ngoài màn hình, giảm thông tin chiến đấu, đổi engine hàng loạt hoặc hạ chất lượng ảnh mặc định |
| C. Gameplay/UI/AI/map | Sửa lỗi tái hiện được; mô tả và hiển thị đúng luật hiện có; kiểm 11 tướng, các dạng, lõi, vật phẩm và cả hai map | Kiểm đúng/sai/biên và trận 360 giây; khác biệt tướng, bản đồ và cách chơi được bảo tồn | Đổi thông số, hành vi cân bằng/cơ chế mới, tiêu chuẩn hóa tướng thành giống nhau; các đề xuất phải trình chủ |
| D. Online | Tách luật chung có kiểm thử và ghép từng delta; hỗ trợ Crater qua QA: vòng đời map, boss/bot, snapshot/delta, input, visibility và kết nối lại | Máy chủ xác định gameplay, client không mô phỏng quyền quyết định; kiểm 2/5/10 người, ngắt/kết nối, mạng xấu, riêng tư, tải/chi phí | Không đổi pin/luật để vượt gate, bỏ bảo mật/quota, merge toàn bộ hoặc deploy sản xuất khi chưa nghiệm thu |
| E. Polish | Độ đọc HUD, lỗi font, hiển thị/animation hiện có; danh sách tài nguyên cần duyệt | Thao tác thật; bản sắc và kích thước như mẫu đã duyệt | Vẽ lại model, gửi/push art/VFX/âm thanh chưa duyệt |

## Báo cáo cho chủ mỗi gói
- Base/tag, tệp **thêm / bớt / chỉnh**, lý do, thay đổi nào thấy được khi chơi và luật nào giữ nguyên.
- Mốc nghiệm thu thực tế, chỉ số cùng điều kiện so sánh hoặc giới hạn chưa đo được. Nếu không tốt thì cô lập hoặc hoàn tác delta, không xoá tiến triển khác.
- Khi mất phương hướng, chậm đáng kể so với dự kiến, phụ thuộc người khác hoặc cần quyết định thiết kế: báo sớm, xin chủ chọn hướng hoặc phân việc cho Codex khác. Không kéo dài vô thời hạn; giữ checkpoint nhánh riêng khi cần.
- Đưa thay đổi kỹ thuật vào dev sau khi được chấp thuận theo scope, Online sản xuất chỉ sau duyệt. Giữ nhánh bạn chủ và các quyền truy cập hiện có; không thêm phí.

## Các quyết định chỉ nghiên cứu
Sức hấp dẫn mỗi trận, thêm/bớt tính năng dài hạn, các luật boss mới, cân bằng số liệu, thiết kế hình ảnh và âm thanh mới. Nghiên cứu theo lợi ích/chi phí và thử riêng; không mặc nhiên phê duyệt bởi kế hoạch này.
