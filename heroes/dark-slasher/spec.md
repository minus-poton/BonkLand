# Dark Slasher (`assassin`)

- **Vai trò:** Assassin (tốc chạy cao nhất, cơ động 4 lượt lướt, dồn sát thương kết liễu).
- **Chỉ số gốc:** `95 HP` (+7%/cấp) · `+5,5% dame/cấp` · `4` thể lực · tốc chạy `165 đv/s`.
- **Đánh thường:** Cận chiến `19 / 24 / 32` sát thương, tầm `48 / 50 / 46` (`81,88–89 đv`).
- **Kỹ năng:**
  - `1` **Huyết Hồi** (CD `9s`): hồi ngay `22%` lượng máu đã mất, `+1` vạch thể lực và tăng `15%` tốc chạy trong `1,5` giây (`rushUntil` / `rushMult`).
  - `2` **Kết Liễu** (CD `11s`): phóng sóng trảm xuyên địch 246 đv và lùi 72 đv trong 0,22 giây, sóng hất tung, gây `200%` sát thương đòn thường (tự tăng theo cấp) + `16` nếu mục tiêu còn ≤ `35%` máu (kèm VFX chém chữ X đỏ).
- **Bị động độc quyền (cấp 9+):** `phantom_reset` (**Ám Ảnh**) — hạ gục đối thủ đặt lại ngay hồi chiêu `skillReady[0]` (Huyết Hồi).
- **Lưu ý tích hợp:** Không đổi thứ tự `skills[0]` và `skills[1]` khi `phantom_reset` còn hardcode `skillReady[0]`.
- **Nguồn art (trong cùng thư mục):** `da-kiem.png` (`3×3`), `da-kiem-walk.png`, `da-kiem-atk1.png`, `da-kiem-atk2.png`, `da-kiem-atk3.png`, `da-kiem-hit.png`, `da-kiem-knockup.png` (`8×8`). Chưa có `actions[0]` (`idle`) nên đứng yên dùng hô hấp thủ tục trên cột `0` của `walk`.
