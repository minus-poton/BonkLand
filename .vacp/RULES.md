# Quy tắc
Chủ dự án quyết định luật, kỹ năng, gameplay lõi, mẫu tranh và đổi model. Giữ thiết kế đã duyệt. Không dùng tài nguyên Valdoria, không tự mở rộng tính năng. Không tự phát sinh phí, bật CI, phát hành, force push hay ghi main và gh-pages. Không thêm comment vào code mới, giải thích bằng Markdown. Kiểm comment và canon bằng đọc diff.

Nhận việc → đọc pack → làm trong phạm vi → tự kiểm → checkpoint → tự rà diff → sửa → kiểm bản ghép → nghiệm thu. Tách lỗi nền khỏi lỗi mới. Không sửa kỳ vọng theo kết quả thực tế. Giữ fixture gốc. Thiếu quyền thì ghi blocked và chuyển việc độc lập. Mỗi lỗi thử lại tối đa hai lần, đánh giá lại sau 15 phút mỗi lô.

Chỉ tái sử dụng kết quả khi hash, môi trường, phiên bản và lệnh khớp. Thay tài liệu kiểm cấu trúc. Đổi luật thử đúng, sai, biên, phục hồi. Đổi UI kiểm tải và thao tác. Khi ghép chạy lại toàn bộ ca liên quan. Lưu bằng chứng mới theo phiên, không ghi đè. Khi game đổi, điều phối kiểm diff và lưu baseline cũ trong Git trước khi duyệt hash mới.
