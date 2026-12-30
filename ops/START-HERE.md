# BONKLAND — Điều phối chung

Chủ dự án: Robert. Cis điều phối chính và phụ trách Online. Quyết định tính năng, luật, chỉ số và cân bằng cuối cùng thuộc chủ dự án.

**Nhánh này chỉ là bảng điều phối; không dùng mã ở đây làm nền phát triển.** Đọc `QUEUE.json` trước khi làm việc và dùng đúng SHA nguồn được ghi trong mỗi bàn giao. Không tự merge `main` hoặc `dev`, không tự deploy; chỉ Codex IQ bot được tiếp tục chỉnh dev theo phạm vi chủ đã giao. Mọi quyết định đổi luật/skill/chỉ số gameplay chờ chủ duyệt.

| Người | Phạm vi | Đầu ra |
|---|---|---|
| Cis | Online kỹ thuật, QA tích hợp, điều phối | nhánh QA riêng, báo cáo và kế hoạch release |
| Codex của chủ | IQ bot, đối kháng tự nhiên, không aim-bot | dev; commit SHA, thay đổi, kiểm thử |
| Minus | Mô phỏng, swarm test, phân lớp trước từng tướng | đề xuất nhánh qa/bot-sim, dữ liệu thô + phương pháp, SHA dev chính xác |
| Dot / Codex của Dot | Phân tích cân bằng từ dữ liệu Minus đã nghiệm thu | đề xuất nhánh qa/balance-proposals, nguyên nhân + phương án; không tự chỉnh chỉ số |
| Codex Online cũ | Bảo toàn phần UI dở dang nếu còn lưu | qa/online-ui-v2 riêng; chỉ checkpoint, không sửa tiếp trước khi Cis điều phối |

- Đừng chạy lại bộ test lớn nếu SHA nguồn và cấu hình không đổi. Không dùng PC chủ để soak nặng.
- Sau mỗi mốc, ghi commit đầy đủ, phạm vi, lệnh chạy, kết quả, NOT_RUN, lỗi/tái hiện, phụ thuộc và việc tiếp theo vào `HANDOFF.md` trên **nhánh của mình**. Không đưa token hoặc mã QA vào repo.
- Minus đánh giá phân lớp cận/xa trước; nêu tỉ lệ thắng với số mẫu, seed, cấu hình có/không lõi và vật phẩm, cơ hội đánh bị bỏ lỡ, thời gian rút lui, dash, lý do thua. Không suy ra buff/nerf chỉ từ win rate; nếu nguyên nhân do IQ bot, chuyển lại Codex IQ trước khi cân bằng.
- Dot chờ dữ liệu đúng phiên bản, kiểm tra nguyên nhân thực sự; đưa đề xuất có số liệu + tác động và đối sách, không chốt thay chủ.
- Cis chốt checkpoint, kiểm chứng bản mặt web, bảo toàn dev/main; chỉ tích hợp các nhánh sau khi QA đạt và chủ duyệt.

Cập nhật 30/12/2026 08:29 ICT: Codex IQ đang làm dev; Minus đang mô phỏng; Dot bị giới hạn ngày, Codex Online cũ hết hạn 5h dự kiến 11:13. Cis đã nối renderer gốc tới WebSocket trên local với 2 trình duyệt, đang QA toàn bộ 11 tướng, không thay main/dev. Máy chủ QA Free thử 360s thành công.
