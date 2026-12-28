# Penetrator (`marksman`)

- **Vai trò:** Marksman (đánh xa, tăng sát thương cơ bản theo cấp cao nhất).
- **Chỉ số gốc:** `80 HP` (+6,5%/cấp) · `+6% dame/cấp` · `2` thể lực · tốc chạy `150 đv/s`.
- **Đánh thường:** Bắn tên `13 / 15 / 20` sát thương, tầm ≈ `280 đv`, tốc bay `825 đv/s` (kèm vệt sáng & tia đầu cung).
  - **Khoảng cách giữa các đòn đánh (nhịp đánh):**
    - Đòn 1 → Đòn 2: `0,62s` (`impact: 0,22s`).
    - Đòn 2 → Đòn 3: `0,66s` (`impact: 0,24s`).
    - Đòn 3 → Đòn 1: `0,76s` (`impact: 0,30s`).
    - Trung bình `0,68s / phát` (`2,04s` cho cả chuỗi 3 đòn); cửa sổ nối combo `1,1s` sau mỗi đòn.
    - Khi có nâng cấp **Liên hoàn** (`+12%` tốc đánh): giảm còn `0,55s / 0,59s / 0,68s` (trung bình `0,61s / phát`).
- **Kỹ năng:**
  - `Q` **Tên điện** (9s, ≈ 285 đv) · Bắn mũi tên điện rộng hơn 50% chiều ngang, đẩy lùi mạnh (+50% lực đẩy) và gây 125% sát thương đòn thường.
  - `E` **Song cuồng tiễn** (12s, —) · Trong 5 giây, 2 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau (+25% tốc bay); trúng cả 2 mũi lên cùng mục tiêu thì mũi thứ 2 gây 50% sát thương. Hồi chiêu đếm sau khi bắn xong hoặc hết 5 giây.
- **Nâng cấp riêng**
  - Cấp 9 · **Tiễn Nhanh** · Tăng tốc độ mũi tên lên 1.150 đv/giây.
  - Cấp 6 · **Giật Điện** · Tên điện bổ sung hiệu ứng choáng 0,5 giây và giảm 2 giây hồi chiêu.
  - Cấp 12 · **Liên Hoàn Tiễn** · Song cuồng tiễn bắn ra 3 mũi tên song song mỗi đòn và mũi tên cường hóa xuyên qua nhiều mục tiêu.
- **Nguồn art (trong cùng thư mục):** `penetrator.png` (`3×3`), `penetrator-walk.png`, `penetrator-atk1.png`, `penetrator-atk2.png`, `penetrator-atk3.png` (`8×8`). Chưa có `actions[0]` (`idle`), `hit` (`6`), `knockup` (`7`).
