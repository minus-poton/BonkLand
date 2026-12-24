# AI rảnh tự nhận việc
Đọc queue.json trên develop. Chọn một hàng queued có phụ thuộc accepted và phù hợp công cụ. Chạy pack với ID. Kiểm nhánh qa/<id viết thường> và khóa phạm vi. Tạo nhánh đó bằng thao tác tạo mới từ HEAD develop đã kiểm. Nếu đã tồn tại, bỏ qua kể cả khi queue chưa đổi. Không cập nhật ref để giành việc. Ghi CLAIM.md trong scope với ID phiên, SHA, giờ và công cụ, đọc lại trước khi làm. Điều phối là người duy nhất cập nhật queue, agents và trạng thái accepted.

Chỉ ghi trong scope, kiểm bản sao riêng khớp baseline của base. Không có quyền ghi thì báo ID qua kênh chung trước lô dài và trả ZIP theo đúng đường dẫn. Nếu không có kênh, chỉ kiểm tĩnh và báo giới hạn. Không giả định AI khác thấy tin nhắn riêng.

Trong thư mục phiên, trả REPORT.md ghi SHA, môi trường, lệnh, mã thoát, bước tái hiện, kỳ vọng, thực tế, PASS/FAIL/BLOCKED từng ca, lỗi nền, tự kiểm và bước kế. Kèm log, ảnh thật khi cần và SHA256SUMS trừ chính nó. Không kèm bí mật. Trả nhánh và commit hoặc ZIP cùng SHA-256. Không tự xóa nhánh.
