# Jungle Front (`frontliner`)

- **Vai trò:** Frontliner (máu cao nhất, trụ tuyến & ép góc).
- **Chỉ số gốc:** `140 HP` (+9%/cấp) · `+4% dame/cấp` · `3` thể lực · tốc chạy `140 đv/s`.
- **Đánh thường:** Dùng bộ cận chiến mặc định `att` (`moves.swing`, `moves.backhand`, `moves.upper`: `18 / 22 / 30` sát thương, tầm tâm-tâm `81,88–89 đv`).
- **Kỹ năng:**
  - `1` **Chấn Địa** (CD `8s`): đập chùy `range: 78` (`138,84 đv`), `30` sát thương, hất tung (`act: 4`).
  - `2` **Cuồng Phong** (CD `12s`): xoay 3 vòng trong `1,5s` (`act: 8`, đọc `spinMove` / `spinContactMove`), tăng 25% tốc chạy, mỗi vòng gây 120% sát thương đòn thường.
- **Bị động độc quyền (cấp 9+):** `cyclone_armor` (**Giáp Cuồng Phong**) — giảm 25% sát thương nhận vào khi xoay Cuồng Phong.
- **Nguồn art:** Dùng bộ Bonk legacy ở gốc repo (`pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`). Mũ Bonk thường giữ trắng đồng nhất; thân đen/mắt đỏ chỉ dành cho Top 1.
