# Handoff Spec · Druid (3 hướng: Druid Độc / Hóa Gấu / Hóa Sói)

## 1. Tổng quan chỉ số 3 dạng (1 ô = 80 đv)

| Dạng | Class | HP gốc | HP/cấp | Dame/cấp | Thể lực | Tốc chạy | Tầm đánh thường | Combo 3 đòn |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| **Druid** (mặc định) | Marksman | 85 | +7% | +6% | 3 | 150 | 160 đv (2 ô) | 13 / 13 / 20 (+Độc, nổ 80 đv) |
| **Gấu** (`bear`) | Frontliner | 120 | +8% | +4,5% | 3 | 140 | 81,9–89 đv | 18 / 21 / 26 (đòn 3 rướn vồ) |
| **Sói** (`wolf`) | Assassin | 90 | +7% | +5% | 4 | 160 (+5% = 168) | 81,9–89 đv | 19 / 22 / 30 (+Chảy máu) |

---

## 2. Cơ chế chiến đấu cần nối vào `index.html` & `src/skills/projectiles.js`

### A. Hiệu ứng trạng thái (Status Effects — không cộng dồn, đánh lại sẽ làm mới thời gian)
- **Độc (`poison`):** gây `2 + 2% máu tối đa của nạn nhân` mỗi giây trong `3s` (+1/+2/+3s với `Độc I/II/III`). Ghi công `assistHits` và mạng hạ gục về `owner`.
- **Chảy máu (`bleed`):** gây `3` sát thương cố định mỗi giây trong `3s` (+1/+2/+3s với `Chảy Máu I/II/III`). Ghi công về `owner`.
- **Trói chân (`root`):** trong `1,0s`, nạn nhân không thể di chuyển (`WASD`) hoặc lướt (`Space`), nhưng vẫn được quay mặt và tung đòn/chiêu.
- **Choáng (`stun`):** trong `0,5s` (lên `1,0s` với `Dậm Choáng`), nạn nhân không thể di chuyển, lướt hoặc đánh/dùng chiêu.

### B. Đòn đánh & Chiêu theo từng dạng
1. **Dạng Druid:**
   - Từ Độc I, cả ba đòn thường có tầm 180 thay cho 160, kể cả điểm nổ cuối đường bay của bình độc. Q, E và bán kính nổ giữ nguyên. Các số dưới đây áp dụng trước khi chọn nhánh.
   - Đòn 1, 2: bắn đạn lá cây (`projectileRange: 160`), `13` sát thương.
   - Đòn 3: ném bình độc (`projectileRange: 160`), nổ khi trúng địch **hoặc** khi bay hết `160 đv`. Vùng nổ bán kính `80 đv` (1 ô), gây `20` sát thương + áp **Độc** cho mọi địch trong vùng.
   - **Phím Q (`Bụi Gai Trói`, CD 10s):** phóng làn bụi gai tầm `186,67 đv` (2,333 ô), trúng gây `12` sát thương + **Trói chân `1,0s`**.
   - **Phím E (`Bụi Gai Độc`, CD 9s):** phóng làn bụi gai tầm `186,67 đv` (2,333 ô), trúng gây `18` sát thương + **Độc**.
2. **Dạng Gấu (`bear`):**
   - Đòn 1, 2: đánh trái/phải cận chiến (`18 / 21`).
   - Đòn 3 (`26` sát thương): nếu có địch trong tầm đánh (`81,9 đv` hoặc có mục tiêu trước mặt), tự rướn mạnh về phía mục tiêu khi vung đòn.
   - **Phím Q (`Bụi Gai Kéo`, CD 10s):** phóng làn bụi gai tầm `225 đv` (2,8 ô), trúng gây `14` sát thương và kéo mục tiêu dọc dây gai trong 0,25 giây, giảm tốc dần về khoảng cách `~62 đv` trước mặt Gấu (dừng nếu đụng tường).
   - **Phím E (`Dậm Chân`, CD 10s):** di chuyển tự do và **không thể bị ngắt** khi vòng năng lượng co về chân Gấu trong 0,75 giây, sau đó dậm tại vị trí hiện tại theo vòng tròn 360° bán kính `75 × 1,78 = 133,5 đv`, gây `18` sát thương + **Choáng `0,5s`** (`1,0s` khi có `Dậm Choáng`).
3. **Dạng Sói (`wolf`):**
   - Đòn 1, 2: cào trái/phải (`19 / 22`). Đòn 3: cắn (`30` sát thương + **Chảy máu**).
   - **Phím Q (`Huyết Lang` — Nội tại):** không cần bấm; tự động hồi máu bằng `15%` sát thương gây ra (từ đòn đánh & chiêu) và tăng `+5%` tốc độ chạy.
   - **Phím E (`Lao Cắn`, CD 13s):** lao tới hướng chuột tối đa `160 đv` (2 ô, dừng khi đụng tường). Nếu chạm mục tiêu, dừng lao và lập tức tung **đòn thứ 3** (`30` sát thương cơ bản, tự tăng theo cấp + gây **Chảy Máu**).

### C. Luật chọn nhánh ở cấp 3 & không mất khi chết
- Khi Druid đạt **cấp 3** (ô nâng cấp đầu tiên), ưu tiên/bắt buộc hiển thị 3 thẻ chọn nhánh: **`Hóa Gấu`**, **`Hóa Sói`**, **`Độc I`**.
- Khi đã chọn 1 nhánh:
  - Khóa vĩnh viễn 2 nhánh còn lại (`excludesBranches`).
  - Lưu trạng thái `profile.lockedBranch` và `profile.activeForm` (`'bear'` hoặc `'wolf'`).
  - Trong `loseLevel(q)`: **không xóa** nâng cấp có `persistOnDeath: true` và **không đưa Druid về dạng gốc** khi tụt dưới cấp 3.
  - Khi biến sang Gấu hoặc Sói giữa trận: cập nhật `maxHp` theo form mới và cộng phần chênh lệch máu tối đa vào `q.hp` hiện tại (giống `vigor`), gọi `initActiveHud()` để đổi hiển thị 2 chiêu.
- Lọc `availablePassives(q)`: kiểm tra thêm `requires` (chỉ ra `Độc II` sau khi có `Độc I`, `Chảy Máu I` sau `Hóa Sói`, `Dậm Choáng` / `Da Gấu` sau `Hóa Gấu`) và `excludesBranches`.

---

## 3. Bộ Prompt chuẩn AI để vẽ Druid (dùng ghép 5→8 hướng trong `tools/hero-studio.html`)

### A. Dạng Druid (5 dải hướng S, SW, W, NW, N · đúng 8 frames/dải · `1024×128`)
> `2D top-down 3/4 arena brawler chibi sprite strip for "Druid" (Marksman). CHARACTER: Chibi woodland druid wearing a white-and-moss deer antler hood helmet, forest green cloak with leaf trim, warm leather tunic, carrying a gnarled wooden druid staff topped with glowing emerald leaf crystal. COLORS: forest green #3d7a47, leaf lime #9be37d, antler bone #efe7d6, wood brown #6e492c, dark ink outline #1b1714. STYLE: Crisp 2D cel-shaded chibi brawler matching BonkLand proportions, big expressive head (~45% height), compact body, 2-3px uniform dark ink outline. Output 1024x128 px single horizontal row, EXACTLY 8 equal 128x128 square cells (NO 9th frame). Center X=64, plant lowest foot pixel on EXACT baseline y=113 in every cell. Transparent PNG background, NO grid lines, NO borders, NO ground shadow, NO text.`

### B. Dạng Gấu (`bear` · Frontliner · 5 dải hướng · đúng 8 frames)
> `2D top-down 3/4 arena brawler chibi sprite strip for "Druid Bear Form" (Frontliner). CHARACTER: Sturdy chibi forest bear wearing broken moss-covered antler crown and vine bracers, thick warm brown fur, fierce golden eyes, heavy clawed paws. COLORS: warm chestnut brown #7a4c2a, moss green #4e8747, antler bone #efe7d6, golden amber #f3ba60, dark ink outline #1c130c. STYLE: Crisp 2D cel-shaded chibi brawler matching BonkLand proportions, bold readable silhouette, 2-3px dark outline. Output 1024x128 px single horizontal row, EXACTLY 8 equal 128x128 cells (NO 9th frame). Center X=64, plant lowest paw pixel on EXACT baseline y=113 in every cell. Transparent PNG, NO grid lines, NO borders, NO ground shadow, NO text.`

### C. Dạng Sói (`wolf` · Assassin · 5 dải hướng · đúng 8 frames)
> `2D top-down 3/4 arena brawler chibi sprite strip for "Druid Wolf Form" (Assassin). CHARACTER: Agile chibi shadow forest wolf with sleek dark slate-silver fur, glowing crimson-green predator eyes, ragged moss scarf, sharp fangs and claws. COLORS: dark slate #2e3842, silver fur #b8c4cf, crimson accent #d96b7c, forest green #4e8747, dark ink outline #14171c. STYLE: Crisp 2D cel-shaded chibi brawler matching BonkLand proportions, dynamic low-slung assassin posture, 2-3px dark outline. Output 1024x128 px single horizontal row, EXACTLY 8 equal 128x128 cells (NO 9th frame). Center X=64, plant lowest paw pixel on EXACT baseline y=113 in every cell. Transparent PNG, NO grid lines, NO borders, NO ground shadow, NO text.`

### D. Vật thể phụ (`1×8` · `1024×128`)
- **Lá cây (`leaf`):** glowing razor forest leaf spinning smoothly across 8 frames, centered at `(64,64)`.
- **Bình độc (`poison_flask`):** round glass vial filled with bubbling neon-green venom tumbling in air across 8 frames, plus an 8-frame circular green poison splash burst.
- **Làn bụi gai (`thorn_wave`):** surging thorny vine bramble wave with sharp green-brown spikes erupting forward across 8 frames.
