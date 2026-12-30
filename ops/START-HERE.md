# BONKLAND — Điều phối chung

**Nếu đổi người/AI hoặc mất cuộc trò chuyện: bắt đầu từ [Sổ tay khôi phục](RECOVERY.md), sau đó [QUEUE.json](QUEUE.json).** Bảng này chỉ điều phối, không dùng mã ở đây làm nền phát triển. Chủ dự án Robert quyết định gameplay, kỹ năng, art, chỉ số, cân bằng và phát hành.

| Vai trò | Phạm vi |
|---|---|
| Cis | Online kỹ thuật, QA tích hợp, release và điều phối; giữ main/dev không bị tác vụ QA làm thay đổi |
| Codex IQ | Bot quyết định tự nhiên và theo luật, không aim-bot; bàn giao exact SHA + test |
| Bạn owner | UI trên `qa/online-ui-polish`, và `Test-plan-1` là nhánh bạn của owner; người khác không ghi/xóa |
| Minus | Đo mô phỏng class-first, dữ liệu thô, seed và nguyên nhân; dùng đúng baseline/candidate |
| Dot / Codex-Dot | Phân tích cân bằng từ số liệu đo, đề xuất và đối sách; không tự đổi stats |

- Phải đọc luật [.vacp/RULES.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/RULES.md), [.vacp/CANON.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/CANON.md), [AGENTS.md](https://github.com/minus-poton/BonkLand/blob/dev/AGENTS.md) và checkpoint đúng scope. Owner quyết định khi lịch sử xung đột. Không dùng tài nguyên Vạn Đạo/Valdoria.
- Đọc trạng thái/commit trong QUEUE trước; không duplicate Codex hoặc test lớn khi không đổi SHA/cấu hình. Không test nặng PC chủ. Không tự thêm feature, trả phí, tạo/xóa nhánh, merge main/dev hay deploy production.
- Sau mỗi mốc ghi exact SHA, phạm vi, lệnh, kết quả, NOT_RUN, lỗi, phụ thuộc và cách khôi phục vào Markdown. Không đưa secrets hoặc QA access vào repo.
- Xem [archive 8 mốc cũ](https://github.com/minus-poton/BonkLand/tree/archive/bonkland-checkpoints); không chạy build từ archive, không trộn code lịch sử.
- Minus phân lớp trước từng tướng, đo có/không lõi/vật phẩm, cơ hội hợp lệ thật, rút lui/dash, nguyên nhân và giới hạn; không suy diễn buff/nerf từ winrate. Dot kiểm nguyên nhân và đưa đề xuất có điều kiện. Cis kiểm đúng entry web, ghi proof mới thay vì gộp nhầm dữ liệu phiên bản. 
- Kênh giao tiếp dự phòng qua PR #1 Myriad-paths đã được chủ cho phép **chỉ signal BonkLand**, không chuyển code/luật của dự án khác.

Mốc 15:17 ICT 30/12: public Online beta LIVE tại https://bonkland-play-1qo.pages.dev/; main 8ef770219b918daf76f95d14c0c7cc7eec5428fe. QA vẫn riêng và yêu cầu mã; dev/PvE, nhánh bạn owner giữ nguyên. [Release gate và bản ghi triển khai](PRODUCTION-RELEASE.md), [QUEUE](QUEUE.json).

## 15:39 ICT — Lobby hotfix + admin status LIVE
Main `61d213ad6418629bb051bd7a3b3d788040cbceff`, Pages `ae2b6f88-3259-4648-ae8e-f1920ef0273d`, Worker `7980d26d-6445-4dc9-8828-ff025bac1b1a`. [Bản web](https://bonkland-play-1qo.pages.dev/?v=61d213a). Actual quick timer/hủy, invite-only card, join default verified; 11 hero portrait tests PASS, exact short native game/rejoin PASS. Account-only `ops_match_status` table verified in Data Studio returning 0 active/preparing. No public admin API or identifiers. Read [ops-match-status.md](https://github.com/minus-poton/BonkLand/blob/61d213ad6418629bb051bd7a3b3d788040cbceff/online/proof/ops-match-status.md) for the safe SELECT; no mutation, missing row UNKNOWN. New architecture map [ARCHITECTURE-MAP](ARCHITECTURE-MAP.md), [SYSTEM-AUDIT](SYSTEM-AUDIT.md), source & progress QUEUE.
