# Dark Slasher (`assassin`)

- **Vai trò:** Assassin (tốc chạy cao nhất, cơ động 4 lượt lướt, dồn sát thương kết liễu).
- **Chỉ số gốc:** `95 HP` (+7%/cấp) · `+5,5% dame/cấp` · `4` thể lực · tốc chạy `165 đv/s`.
- **Đánh thường:** Cận chiến `19 / 24 / 32` sát thương, tầm `48 / 50 / 46` (`81,88–89 đv`).
- **Kỹ năng:**
  - `Q` **Cuồng sát** (9s, —) · Hồi ngay 22% máu đã mất, +1 thể lực và tăng 15% tốc chạy trong 1,5 giây.
  - `E` **Sát kiếm** (11s, ≈ 246 đv) · Phóng sóng trảm 246 đv và lùi 72 đv. Sóng hất tung, gây 180% sát thương đòn thường, cộng 16 nếu mục tiêu còn tối đa 35% máu.
- **Nâng cấp riêng**
  - Cấp 9 · **Hồi Trảm** · Sóng Sát kiếm quay về sau khi bay hết tầm không vướng tường, đường về tối đa 246 đv, gây 50% sát thương gốc và không hất tung/kết liễu cộng thêm. Vẫn bị tường, bo, khiên và miễn đòn chặn; chủ chết trước tiếp xúc thì dừng.
  - Cấp 9 · **Ám Ảnh** · Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát.
  - Cấp 6 · **Huyết Cuồng** · Khi dùng Cuồng sát, tăng 20% tốc độ chạy trong 3 giây và hồi thêm 5% máu đã mất (tổng 27%).
  - Cấp 12 · **Lưỡi Hái Tử Thần** · Ngưỡng kết liễu của Sát kiếm tăng từ 35% lên 50% máu và sát thương cộng thêm tăng từ 16 lên 26.
- **Lưu ý tích hợp:** Không đổi thứ tự `skills[0]` và `skills[1]` khi `phantom_reset` còn hardcode `skillReady[0]`.
- **Nguồn art (trong cùng thư mục):** `da-kiem.png` (`3×3`), `da-kiem-walk.png`, `da-kiem-atk1.png`, `da-kiem-atk2.png`, `da-kiem-atk3.png`, `da-kiem-hit.png`, `da-kiem-knockup.png` (`8×8`). Chưa có `actions[0]` (`idle`) nên đứng yên dùng hô hấp thủ tục trên cột `0` của `walk`.
