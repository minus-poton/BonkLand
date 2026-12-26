# dev · 20b4262

Mốc hợp nhất mã game là 20b4262162ea867c04f5e16216da2dfd797e8827. Dùng dev cho các sửa đổi tiếp theo. Không đưa trang đấu tập 1v1 cũ hoặc sprite 0.js đến 7.js vào bản chạy. Xem DECISIONS.md và lịch sử Git để đối chiếu.

Đã chạy python tools/sync_repo.py check, python3 -B .vacp/check.py test và python tools/qa/bot15/run.py với Chromium headless trên Linux. Xem [log kiểm thử](evidence/dev-20b4262/qa.jsonl). 8 nhóm đạt, gồm trận mô phỏng 360 giây và 24 ca giao tranh. Dùng thông số Song Tiễn trong heroes/penetrator/spec.md, lưu bản kiểm cũ tại tools/qa/bot15/combat-legacy-probe.js.

Các phép thử này chưa nghiệm thu tính công bằng khi ba đòn cùng chạm, chơi mạng hoặc cảm giác điều khiển thực tế. Giữ hàng đợi QA, không tự chuyển sang trạng thái accepted.
