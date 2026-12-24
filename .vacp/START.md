# BONKLAND · VACP Universal 1.0
Dùng develop. Kiểm git status và git rev-parse HEAD. Đọc state.json, CHECKPOINT.md, RULES.md, CANON.md và TASKS.md. Chỉ mở phần liên quan đến ID nhận. Nếu HEAD đổi, xem git diff theo phạm vi và đối chiếu baseline trước khi dùng lại kết quả.

Từ gốc repo dùng Python 3.12 và Node.js.

    python3 -B .vacp/check.py
    python3 -B .vacp/check.py pack BL-COMBAT
    python3 -B .vacp/check.py test

Lệnh đầu kiểm hồ sơ và hash. Lệnh cuối kiểm thêm cú pháp script của trang. Để chơi, chạy python3 -m http.server 8000 --bind 127.0.0.1 rồi mở http://127.0.0.1:8000 trong trình duyệt. Không có tiến trình tự giao việc.
