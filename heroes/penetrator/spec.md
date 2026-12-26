# Penetrator (`marksman`)

- **Vai trò:** Marksman (đánh xa, tăng sát thương cơ bản theo cấp cao nhất).
- **Chỉ số gốc:** `82 HP` (+6,5%/cấp) · `+6,5% dame/cấp` · `2` thể lực · tốc chạy `154 đv/s`.
- **Đánh thường:** Bắn tên `13 / 15 / 20` sát thương, tầm `marksmanRange(500)` ≈ `333,33 đv`, tốc bay `950 đv/s` (kèm vệt sáng & tia đầu cung).
- **Kỹ năng:**
  - `1` **Tiễn Đẩy** (CD `7,5s`): bắn tên đẩy lùi mạnh (`kick: 290`), gây `125%` sát thương đòn thường (`16` ở cấp 1, tự tăng theo cấp), tầm `marksmanRange(420)` ≈ `280 đv` (kèm vệt gió xanh).
  - `2` **Song Tiễn** (CD `11s`): 3 đòn đánh thường kế tiếp bắn 2 mũi tên song song (`parallelOffset: 7`, tốc bay `×1,25`, hiển thị các cầu năng lượng bay quanh nhân vật). Hồi chiêu đếm sau khi bắn xong 3 đòn.
- **Bị động độc quyền (cấp 9+):** `gale_arrow` (**Tiễn Nhanh**) — tăng tốc bay mũi tên lên `1.150 đv/s` và tăng `15%` tầm bay.
- **Nguồn art (trong cùng thư mục):** `penetrator.png` (`3×3`), `penetrator-walk.png`, `penetrator-atk1.png`, `penetrator-atk2.png`, `penetrator-atk3.png` (`8×8`). Chưa có `actions[0]` (`idle`), `hit` (`6`), `knockup` (`7`).
