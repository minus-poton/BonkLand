# Handoff Spec · Druid (3 hướng: Druid Độc / Hóa Gấu / Hóa Sói)

## 1. Tổng quan chỉ số 3 dạng (1 ô = 80 đv)

| Dạng | Class | HP gốc | HP/cấp | Dame/cấp | Thể lực | Tốc chạy | Tầm đánh thường | Combo 3 đòn |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| **Druid** (mặc định) | Marksman | 85 | +7% | +6% | 3 | 150 | 190 đv (2,375 ô) | 13 / 13 / 20 (+Độc, nổ 80 đv) |
| **Gấu** (`bear`) | Frontliner | 120 | +8% | +4,5% | 3 | 140 | 81,9–89 đv | 18 / 21 / 26 (đòn 3 nhảy tối đa 80 đv theo hướng ngắm khi bắt đầu đòn, kể cả không có địch; dừng trước vật cản/thân địch) |
| **Sói** (`wolf`) | Assassin | 100 | +7% | +5,5% | 4 | 160 (+5% = 168) | 81,9–89 đv | 19 / 22 / 30 (+Chảy máu) |

---

## 2. Cơ chế chiến đấu cần nối vào `index.html` & `src/skills/projectiles.js`

### A. Hiệu ứng trạng thái (Status Effects)
- **Độc (`poison`):** gây `3 + 2% máu tối đa của nạn nhân` mỗi giây trong `3s` (4s với `Độc I`, 6s với `Độc Thâm`). Mỗi lần bình độc, Bụi Gai Độc hoặc Mầm Phục gây Độc hợp lệ tạo một lớp độc lập, không ghi đè lớp cũ. Từng tick ghi công `assistHits` và mạng hạ gục về chủ lớp tương ứng.
- **Chảy máu (`bleed`):** gây `3` sát thương cố định mỗi giây trong `3s` (lên `5s` với lõi `Chảy Máu` cấp 6). Mỗi lần đánh trúng hợp lệ tạo một lớp độc lập (không làm mới lớp cũ); mỗi tick ghi công về chủ lớp tương ứng.
- **Trói chân (`root`):** trong `1,0s`, nạn nhân không thể di chuyển (`WASD`) hoặc lướt (`Space`), nhưng vẫn được quay mặt và tung đòn/chiêu.
- **Choáng (`stun`):** trong `0,5s` (lên `1,5s` với `Dậm Choáng`), nạn nhân không thể di chuyển, lướt hoặc đánh/dùng chiêu.

### B. Đòn đánh & Chiêu theo từng dạng
1. **Dạng Druid:**
   - Từ Độc I, cả ba đòn thường có tầm 210 thay cho 190, kể cả điểm nổ cuối đường bay của bình độc. Q và E có tầm bay 300 đv; bán kính nổ bình độc giữ nguyên. Các số dưới đây áp dụng trước khi chọn nhánh.
   - Đòn 1, 2: bắn đạn lá cây (`projectileRange: 190`), `13` sát thương.
   - Đòn 3: ném bình độc (`projectileRange: 190`), nổ khi trúng địch **hoặc** khi bay hết `190 đv`. Vùng nổ bán kính `80 đv` (1 ô), gây `20` sát thương + áp **Độc** cho mọi địch trong vùng.
   - **Phím Q (`Bụi Gai Trói`, CD 10s):** phóng làn bụi gai tầm `300 đv` (3,75 ô), trúng gây **100% sát thương đòn thường thứ 1** (`13` gốc, tăng theo cấp) + **Trói chân `1,0s`**.
   - **Phím E (`Bụi Gai Độc`, CD 9s):** phóng làn bụi gai tầm `300 đv` (3,75 ô), trúng gây **100% sát thương đòn thường thứ 3** (`20` gốc, tăng theo cấp) + **Độc**.
2. **Dạng Gấu (`bear`):**
   - Đòn 1, 2: đánh trái/phải cận chiến (`18 / 21`).
   - Đòn 3 (`26` sát thương): nếu có địch trong tầm đánh (`81,9 đv` hoặc có mục tiêu trước mặt), tự rướn mạnh về phía mục tiêu khi vung đòn.
   - **Phím Q (`Bụi Gai Kéo`, CD 10s):** hiển thị vòng preview tầm kéo khi sẵn sàng và dải hướng khi tung chiêu; phóng làn bụi gai rộng hơn `+20%` chiều ngang, tầm `520 đv` (6,5 ô, `+25%` tốc độ bay), trúng gây `14` sát thương, **choáng `0,5s`** và kéo mục tiêu dọc dây gai trong 0,25 giây, giảm tốc dần về khoảng cách `~62 đv` trước mặt Gấu (dừng nếu đụng tường).
   - **Phím E (`Dậm Chân`, CD 10s):** di chuyển tự do, **không thể bị ngắt** và **có thể lướt (dash) khi đang vận** trong 0,75 giây khi vòng năng lượng co về chân Gấu, sau đó dậm tại vị trí hiện tại theo vòng tròn 360° bán kính `80 × 1,78 = 142,4 đv`, gây `18` sát thương + **Choáng `0,5s`** (`1,5s` khi có `Dậm Choáng`).
3. **Dạng Sói (`wolf`):**
   - Đòn 1, 2: cào trái/phải (`19 / 22`). Đòn 3: cắn (`30` sát thương + **Chảy máu**).
   - **Phím Q (`Huyết Lang` — Nội tại):** không cần bấm; tự động hồi máu bằng `70%` lượng máu thực trừ từ từng tick Chảy Máu do Sói gây và `20%` từ mọi nguồn sát thương khác do Sói gây, gồm đòn thường, Vồ mồi, Độc còn sót trước khi biến hình, vật phẩm có chủ và đánh trúng mục tiêu trung lập có HP hữu hạn; không tính hụt, bị chặn, sát thương vượt máu còn lại hoặc sát thương không do Sói gây. Sói không hồi máu khi đang chết. Nội tại còn tăng `+5%` tốc độ chạy.
   - **Phím E (`Vồ mồi`, CD 13s):** lao tới hướng chuột tối đa `200 đv` (2,5 ô, dừng khi đụng tường); hiện vòng tầm lao thực tế khi E sẵn sàng (350 đv trong bụi nếu có Phục Săn). Nếu chạm mục tiêu, dừng lao và lập tức tung **đòn thứ 3** (`30` sát thương cơ bản, tự tăng theo cấp + gây **Chảy Máu**).

### C. Lõi riêng mới đã duyệt
- **Bám Vách (Gấu, cấp 6):** Q chạm tường đá thật trước mục tiêu hoặc khiên kéo chính Gấu theo dây tới sát bề mặt tường đá hợp lệ trong 0,25s. Tốn CD Q đầy đủ. Dừng trước vật cản/thân địch, không bám bo mây hay khi hết tầm đạn, không có miễn đòn, bị ngắt hoặc dùng hành động khác thì dừng. Q trúng địch trước giữ nguyên kéo địch.
- **Chảy Máu (Sói, cấp 6):** gộp Chảy Máu I/II/III thành một thẻ tăng từ 3 lên 5 giây, vẫn 3 sát thương mỗi tick. Các lớp Chảy Máu cộng dồn độc lập theo từng lần trúng, không làm mới lớp cũ. Sói còn sống hút 70% máu thực trừ từ từng tick của chính mình theo Huyết Lang.
- **Mùi Máu (Sói, cấp 6):** +15% tốc chạy khi tiến về địch chảy máu do chính Sói (hướng chạy lệch tối đa 45°, trong 360 đv, thấy được và đường thông). Không cộng nhiều địch, không tăng tốc lướt/Vồ mồi, không chỉ vị trí địch ẩn. Chọn độc lập với Chảy Máu.
- **Phục Săn (Sói, cấp 6):** Vồ mồi bắt đầu trên ô bụi cỏ thật có tầm tối đa 350 thay 200. Chụp điều kiện lúc cast thực, ra khỏi cỏ giữa đường không đổi tầm; vào cỏ sau cast ngoài cỏ không được tăng. Mỗi lần E mới cũng xét cỏ riêng. Tốc lao 720 đv/s, hoạt ảnh cắn 0,27s và chạm đòn tại 0,085s; hiện vòng 350 đv khi Sói có lõi và đứng trong ô bụi hợp lệ. Sát thương, hồi chiêu và luật va chạm giữ nguyên.
- **Săn Đuổi (Sói, cấp 9):** Vồ mồi trực tiếp kết liễu bằng cú cắn lập tức hồi hoàn toàn E. Lượt mới dùng hồi chiêu bình thường, nếu tiếp tục trực tiếp kết liễu có thể hồi tiếp; không nhận từ DOT, hỗ trợ hay đòn thường.

### D. Luật chọn nhánh ở cấp 3 & không mất khi chết
- Khi Druid đạt **cấp 3** (ô nâng cấp đầu tiên), ưu tiên/bắt buộc hiển thị 3 thẻ chọn nhánh: **`Hóa Gấu`**, **`Hóa Sói`**, **`Độc I`**.
- Khi đã chọn 1 nhánh:
  - Khóa vĩnh viễn 2 nhánh còn lại (`excludesBranches`).
  - Lưu trạng thái `profile.lockedBranch` và `profile.activeForm` (`'bear'` hoặc `'wolf'`).
  - Trong `loseLevel(q)`: **không xóa** nâng cấp có `persistOnDeath: true` và **không đưa Druid về dạng gốc** khi tụt dưới cấp 3.
  - Khi biến sang Gấu hoặc Sói giữa trận: cập nhật `maxHp` theo form mới và cộng phần chênh lệch máu tối đa vào `q.hp` hiện tại (giống `vigor`), gọi `initActiveHud()` để đổi hiển thị 2 chiêu.
- Lọc `availablePassives(q)`: kiểm tra thêm `requires` (chỉ ra `Mầm Phục` cấp 6 và `Độc Thâm` cấp 9 sau khi có `Độc I`, `Chảy Máu` / `Mùi Máu` / `Săn Đuổi` sau `Hóa Sói`, `Dậm Choáng` / `Da Gấu` / `Bám Vách` sau `Hóa Gấu`) và `excludesBranches`.


### D. Nâng cấp nhánh Độc
- Độc I giữ tầm cả ba đòn thường 180 và 4 tick độc (một tick mỗi giây). Độc Thâm cấp 9, yêu cầu Độc I, tăng lên 6 tick với cùng sát thương mỗi tick. Một lựa chọn thay hai lựa chọn kéo dài cũ; không bắt buộc chọn Mầm Phục. Mỗi lớp Độc có thời lượng riêng; lần trúng sau không ghi đè lớp trước.
- Mầm Phục cấp 6, yêu cầu Độc I: duy nhất Bụi Gai Độc trượt hết quãng bay mà không va tường, bo, địch, khiên hoặc vật thể trung lập mới đặt hạt tại đầu cuối đường bay. Hạt thấy được dưới chân tướng, có bán kính tâm 32 đv, chờ 0,35 giây và tồn tại tổng 2,5 giây từ lúc rơi; hạt mới hợp lệ thay hạt cũ của chính chủ.
- Khi tâm kẻ địch không miễn sát thương đi vào bán kính (hoặc ở trong đó khi hạt kích hoạt), hạt đặt hiệu ứng độc như E lên một người ở cuối bước xử lý di chuyển; xác định người đến trước từ các đoạn di chuyển được chấp nhận (kiểm vị trí cuối đối với tách hai thân); không thêm sát thương trực tiếp/choáng/trói, không hút bởi nam châm. Khi trùng thời điểm, thứ tự đấu sĩ cố định quyết định người nhận; tường và bo chặn lây, không chạm trung lập. Không miễn độc cho người đang giữ khiên định hướng khi bước vào bẫy mặt đất (giống quy tắc bẫy hiện có).
- Không lập tức làm lộ người ngụy trang chỉ bằng đặt trạng thái; hạt độc không vẽ hạt hiệu ứng trên người đối phương đang ẩn khỏi tầm nhìn. Tick độc gây sát thương áp dụng quy tắc hiện có. Hạt hết hạn vẫn tự biến mất; chết không làm mất thẻ đã chọn. Xóa hạt khi đổi trận/thoát hoặc hồi chiêu Luyện tập.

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
