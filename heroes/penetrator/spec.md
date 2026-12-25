# Penetrator (`marksman`)

- **Vai trò:** Marksman (đánh xa, tăng sát thương cơ bản theo cấp cao nhất).
- **Chỉ số gốc:** `75 HP` (+6%/cấp) · `+7% dame/cấp` · `2` thể lực · tốc chạy `150 đv/s`.
- **Đánh thường:** Bắn tên `12 / 14 / 18` sát thương, tầm `marksmanRange(500)` ≈ `333,33 đv`, tốc bay `950 đv/s`.
- **Kỹ năng:**
  - `1` **Tiễn Đẩy** (CD `8s`): bắn tên đẩy lùi mạnh (`kick: 278`), `15` sát thương, tầm `marksmanRange(380)` ≈ `253,33 đv`.
  - `2` **Song Tiễn** (CD `12s`): 3 đòn đánh thường kế tiếp bắn 2 mũi tên song song (`parallelOffset: 7`, tốc bay `×1,25`). Hồi chiêu đếm sau khi bắn xong 3 đòn.
- **Bị động độc quyền (cấp 9+):** `gale_arrow` (**Tiễn Nhanh**) — tăng tốc bay mũi tên lên `1.150 đv/s` và tăng `15%` tầm bay.
- **Nguồn art (trong cùng thư mục):** `penetrator.png` (`3×3`), `penetrator-walk.png`, `penetrator-atk1.png`, `penetrator-atk2.png`, `penetrator-atk3.png` (`8×8`). Chưa có `actions[0]` (`idle`), `hit` (`6`), `knockup` (`7`).
