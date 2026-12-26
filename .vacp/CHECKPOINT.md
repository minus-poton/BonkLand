# BonkLand · Đấu trường FFA trên dev

Mốc kiểm thử [8549ee8](https://github.com/minus-poton/BonkLand/commit/8549ee8570171a1d3a0ccd95094aaabbcb2e6f46) đã có nội dung đấu trường và thay đổi chiến thuật bot. Xem [luật chơi](../design_docs/GAME_DESIGN.md), [kiến trúc](ARCHITECTURE.md) và [lệnh chạy lại](../tools/qa/bot15/README.md).

[Nhật ký Chromium](evidence/dev-8549ee8/qa.jsonl) ghi nhận 9/9 nhóm đạt, 28/28 ca giao tranh, 43 ca đấu trường và không có lỗi trình duyệt được ghi nhận. Trận 360 giây dùng đồng hồ mô phỏng. Kết quả không đo FPS, chất lượng âm thanh hoặc độ cân bằng với người thật. Tình huống ba đòn đồng thời nằm ngoài bộ mặc định.

Song cuồng tiễn có 2 lượt bắn trong 5 giây và hồi chiêu 12 giây sau lượt thứ hai hoặc khi hết hạn. Khi đối chiếu lịch sử, dùng [bảng tướng hiện tại](../design_docs/ROSTER.md) cho thông số đang chạy.

## Lưu trữ · Kết quả dưới đây thuộc phiên bản trước

### dev · 20b4262

Mốc hợp nhất mã game là 20b4262162ea867c04f5e16216da2dfd797e8827. Dùng dev cho các sửa đổi tiếp theo. Không đưa trang đấu tập 1v1 cũ hoặc sprite 0.js đến 7.js vào bản chạy. Xem DECISIONS.md và lịch sử Git để đối chiếu.

Đã chạy python tools/sync_repo.py check, python3 -B .vacp/check.py test và python tools/qa/bot15/run.py với Chromium headless trên Linux. Xem [log kiểm thử](evidence/dev-20b4262/qa.jsonl). 8 nhóm đạt, gồm trận mô phỏng 360 giây và 24 ca giao tranh. Dùng thông số Song Tiễn trong heroes/penetrator/spec.md, lưu bản kiểm cũ tại tools/qa/bot15/combat-legacy-probe.js.

Các phép thử này chưa nghiệm thu tính công bằng khi ba đòn cùng chạm, chơi mạng hoặc cảm giác điều khiển thực tế. Giữ hàng đợi QA, không tự chuyển sang trạng thái accepted.
