# AI rảnh tự nhận việc
Đọc queue.json trên dev. Chọn một hàng queued có phụ thuộc accepted và phù hợp công cụ. Chạy pack với ID. Làm việc trên bản sao cục bộ của dev, kiểm tra HEAD và phạm vi trước khi cập nhật. Không tự tạo nhánh từ xa. Điều phối là người duy nhất cập nhật queue, agents và trạng thái accepted.

Chỉ ghi trong scope, kiểm bản sao riêng khớp baseline của base. Không có quyền ghi thì báo ID qua kênh chung trước lô dài và trả ZIP theo đúng đường dẫn. Nếu không có kênh, chỉ kiểm tĩnh và báo giới hạn. Không giả định AI khác thấy tin nhắn riêng.

Trong thư mục phiên, trả REPORT.md ghi SHA, môi trường, lệnh, mã thoát, bước tái hiện, kỳ vọng, thực tế, PASS/FAIL/BLOCKED từng ca, lỗi nền, tự kiểm và bước kế. Kèm log, ảnh thật khi cần và SHA256SUMS trừ chính nó. Không kèm bí mật. Trả nhánh và commit hoặc ZIP cùng SHA-256. Không tự xóa nhánh.
