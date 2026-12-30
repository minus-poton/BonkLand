# BonkLand · Bảng tổng hợp nhân vật & nâng cấp (ROSTER)

Tệp này được sinh tự động bởi `python3 tools/sync_repo.py`. Không sửa tay trực tiếp; chỉnh trong `src/heroes/registry.js`, `heroes/<slug>/hero.js` hoặc `src/passives/definitions.js` rồi chạy lại script.

## 1. Nhân vật đang hoạt động

| Nhân vật | ID / Class | HP gốc | HP/cấp | Dame/cấp | Thể lực | Tốc chạy | Đòn thường (dame) | Tầm đánh thường | Hồ sơ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| **Jungle Front** | `frontliner` · Frontliner | 130 | +8,5% | +4,5% | 3 | 145 đv/s | 16 / 20 / 26 | 81,88–89 đv | [hero.js](../heroes/jungle-front/hero.js) · [spec.md](../heroes/jungle-front/spec.md) |
| **Dark Slasher** | `assassin` · Assassin | 95 | +7% | +5,5% | 4 | 165 đv/s | 19 / 24 / 32 | 81,88–89 đv | [hero.js](../heroes/dark-slasher/hero.js) · [spec.md](../heroes/dark-slasher/spec.md) |
| **Penetrator** | `marksman` · Marksman | 88 | +6,5% | +6% | 2 | 155 đv/s | 13 / 15 / 20 | ≈ 260 đv | [hero.js](../heroes/penetrator/hero.js) · [spec.md](../heroes/penetrator/spec.md) |
| **Druid** | `druid` · Marksman | 85 | +7% | +6% | 3 | 150 đv/s | 13 / 13 / 20 | ≈ 190 đv | [hero.js](../heroes/druid/hero.js) · [spec.md](../heroes/druid/spec.md) |
| **Druid · Hóa Gấu** | `bear` · Frontliner | 120 | +8% | +4,5% | 3 | 140 đv/s | 18 / 21 / 26 | 81,88–89 đv | [hero.js](../heroes/druid/hero.js) · [spec.md](../heroes/druid/spec.md) |
| **Druid · Hóa Sói** | `wolf` · Assassin | 100 | +7% | +5,5% | 4 | 168 đv/s | 19 / 22 / 30 | 81,88–89 đv | [hero.js](../heroes/druid/hero.js) · [spec.md](../heroes/druid/spec.md) |
| **Jackpot** | `jackpot` · Marksman | 85 | +6,5% | +6% | 2 | 155 đv/s | 13 / 15 / 20 | ≈ 260 đv | [hero.js](../heroes/jackpot/hero.js) · [spec.md](../heroes/jackpot/spec.md) |
| **Lancerlong** | `lancer` · Đấu sĩ | 112 | +8,5% | +4,5% | 3 | 147 đv/s | 18 / 19 / 26 | 92,56–108,58 đv | [hero.js](../heroes/lancer/hero.js) · [spec.md](../heroes/lancer/spec.md) |
| **Kawakami** | `ninja` · Đấu sĩ | 105 | +8% | +5% | 3 | 160 đv/s | 18 / 21 / 27 | 81,88–89 đv | [hero.js](../heroes/ninja/hero.js) · [spec.md](../heroes/ninja/spec.md) |
| **Hải Tặc** | `pirate` · Đấu sĩ | 130 | +8,5% | +4,5% | 3 | 140 đv/s | 16 / 20 / 26 | 81,88–89 đv | [hero.js](../heroes/pirate/hero.js) · [spec.md](../heroes/pirate/spec.md) |
| **Poker-man** | `poker-man` · Assassin | 100 | +7% | +5,5% | 4 | 160 đv/s | 14 / 16 / 20 | ≈ 210 đv | [hero.js](../heroes/poker-man/hero.js) · [spec.md](../heroes/poker-man/spec.md) |
| **Lệnh Hồ Xung** | `swordsman` · Assassin | 95 | +7% | +5,5% | 4 | 165 đv/s | 19 / 24 / 26 | 81,88–89 đv | [hero.js](../heroes/swordsman/hero.js) · [spec.md](../heroes/swordsman/spec.md) |
| **Tiêu Dao** | `windwalker` · Marksman | 86 | +6,5% | +6% | 2 | 155 đv/s | 13 / 15 / 20 | ≈ 260 đv | [hero.js](../heroes/windwalker/hero.js) · [spec.md](../heroes/windwalker/spec.md) |

### Bảng HP & sát thương đòn thường theo mốc cấp (3 / 6 / 9 / 12 / 15)

| Nhân vật | Cấp 3 (HP · Dame) | Cấp 6 (HP · Dame) | Cấp 9 (HP · Dame) | Cấp 12 (HP · Dame) | Cấp 15 (HP · Dame) |
| --- | --- | --- | --- | --- | --- |
| **Jungle Front** | 152 HP · 17/22/28 | 185 HP · 20/25/32 | 218 HP · 22/27/35 | 252 HP · 24/30/39 | 285 HP · 26/33/42 |
| **Dark Slasher** | 108 HP · 21/27/36 | 128 HP · 24/31/41 | 148 HP · 27/35/46 | 168 HP · 30/39/51 | 188 HP · 34/42/57 |
| **Penetrator** | 99 HP · 15/17/22 | 117 HP · 17/20/26 | 134 HP · 19/22/30 | 151 HP · 22/25/33 | 168 HP · 24/28/37 |
| **Druid** | 97 HP · 15/15/22 | 115 HP · 17/17/26 | 133 HP · 19/19/30 | 150 HP · 22/22/33 | 168 HP · 24/24/37 |
| **Druid · Hóa Gấu** | 139 HP · 20/23/28 | 168 HP · 22/26/32 | 197 HP · 24/29/35 | 226 HP · 27/31/39 | 254 HP · 29/34/42 |
| **Druid · Hóa Sói** | 114 HP · 21/24/33 | 135 HP · 24/28/38 | 156 HP · 27/32/43 | 177 HP · 30/35/48 | 198 HP · 34/39/53 |
| **Jackpot** | 96 HP · 15/17/22 | 113 HP · 17/20/26 | 129 HP · 19/22/30 | 146 HP · 22/25/33 | 162 HP · 24/28/37 |
| **Lancerlong** | 131 HP · 20/21/28 | 160 HP · 22/23/32 | 188 HP · 24/26/35 | 217 HP · 27/28/39 | 245 HP · 29/31/42 |
| **Kawakami** | 122 HP · 20/23/30 | 147 HP · 23/26/34 | 172 HP · 25/29/38 | 197 HP · 28/33/42 | 223 HP · 31/36/46 |
| **Hải Tặc** | 152 HP · 17/22/28 | 185 HP · 20/25/32 | 218 HP · 22/27/35 | 252 HP · 24/30/39 | 285 HP · 26/33/42 |
| **Poker-man** | 114 HP · 16/18/22 | 135 HP · 18/20/26 | 156 HP · 20/23/29 | 177 HP · 22/26/32 | 198 HP · 25/28/35 |
| **Lệnh Hồ Xung** | 108 HP · 21/27/29 | 128 HP · 24/31/33 | 148 HP · 27/35/37 | 168 HP · 30/39/42 | 188 HP · 34/42/46 |
| **Tiêu Dao** | 97 HP · 15/17/22 | 114 HP · 17/20/26 | 131 HP · 19/22/30 | 147 HP · 22/25/33 | 164 HP · 24/28/37 |

## 2. Chi tiết kỹ năng & kho sprite theo nhân vật

### Jungle Front (`frontliner` · Frontliner)

- Thư mục: [`heroes/jungle-front/`](../heroes/jungle-front/) · Đặc tả: [spec.md](../heroes/jungle-front/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Địa chấn** | 8,5s | 192,24 đv | Đập chùy tầm xa gây 150% sát thương đòn thường và gây choáng tại chỗ 0,5 giây. |
| `E` | **Công lý rừng xanh** | 13s | — | Tăng 20% tốc độ chạy và xoay 3 vòng tầm rộng, mỗi vòng gây 105% sát thương đòn thường. Di chuyển theo WASD, thả phím đứng yên. |

**Tài sản sprite:** Dùng bộ Bonk legacy ở gốc repo (`pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`).

### Dark Slasher (`assassin` · Assassin)

- Thư mục: [`heroes/dark-slasher/`](../heroes/dark-slasher/) · Đặc tả: [spec.md](../heroes/dark-slasher/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Cuồng sát** | 9s | — | Hồi ngay 22% máu đã mất, +1 thể lực và tăng 15% tốc chạy trong 1,5 giây. |
| `E` | **Sát kiếm** | 11s | ≈ 246 đv | Phóng sóng trảm 246 đv và lùi 72 đv. Sóng hất tung, gây 180% sát thương đòn thường, cộng 16 nếu mục tiêu còn tối đa 35% máu. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `base` (3×3) | [`heroes/dark-slasher/da-kiem.png`](../heroes/dark-slasher/da-kiem.png) | 1254×1254 |
| `1` (walk) | [`heroes/dark-slasher/da-kiem-walk.png`](../heroes/dark-slasher/da-kiem-walk.png) | 1024×1024 |
| `2` (atk1) | [`heroes/dark-slasher/da-kiem-atk1.png`](../heroes/dark-slasher/da-kiem-atk1.png) | 1024×1024 |
| `3` (atk2) | [`heroes/dark-slasher/da-kiem-atk2.png`](../heroes/dark-slasher/da-kiem-atk2.png) | 1024×1024 |
| `4` (atk3) | [`heroes/dark-slasher/da-kiem-atk3.png`](../heroes/dark-slasher/da-kiem-atk3.png) | 1024×1024 |
| `6` (hit) | [`heroes/dark-slasher/da-kiem-hit.png`](../heroes/dark-slasher/da-kiem-hit.png) | 1024×1024 |
| `7` (knockup) | [`heroes/dark-slasher/da-kiem-knockup.png`](../heroes/dark-slasher/da-kiem-knockup.png) | 1024×1024 |

### Penetrator (`marksman` · Marksman)

- Thư mục: [`heroes/penetrator/`](../heroes/penetrator/) · Đặc tả: [spec.md](../heroes/penetrator/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Tên điện** | 9s | ≈ 285 đv | Bắn mũi tên điện rộng hơn 50% chiều ngang, đẩy lùi mạnh (+50% lực đẩy) và gây 125% sát thương đòn thường. |
| `E` | **Song cuồng tiễn** | 12s | — | Trong 5 giây, 2 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau (+25% tốc bay); trúng cả 2 mũi lên cùng mục tiêu thì mũi thứ 2 gây 50% sát thương. Hồi chiêu đếm sau khi bắn xong hoặc hết 5 giây. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `base` (3×3) | [`heroes/penetrator/penetrator.png`](../heroes/penetrator/penetrator.png) | 1254×1254 |
| `1` (walk) | [`heroes/penetrator/penetrator-walk.png`](../heroes/penetrator/penetrator-walk.png) | 1024×1024 |
| `2` (atk1) | [`heroes/penetrator/penetrator-atk1.png`](../heroes/penetrator/penetrator-atk1.png) | 1024×1024 |
| `3` (atk2) | [`heroes/penetrator/penetrator-atk2.png`](../heroes/penetrator/penetrator-atk2.png) | 1024×1024 |
| `4` (atk3) | [`heroes/penetrator/penetrator-atk3.png`](../heroes/penetrator/penetrator-atk3.png) | 1024×1024 |

### Druid (`druid` · Marksman)

- Thư mục: [`heroes/druid/`](../heroes/druid/) · Đặc tả: [spec.md](../heroes/druid/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Bụi Gai Trói** | 10s | ≈ 300 đv | Phóng làn bụi gai tầm 300 đv (3,75 ô), gây 100% sát thương đòn thường thứ 1 và trói chân 1,0 giây. |
| `E` | **Bụi Gai Độc** | 9s | ≈ 300 đv | Phóng làn bụi gai độc tầm 300 đv (3,75 ô), gây 100% sát thương đòn thường thứ 3 và một lớp Độc (3 + 2% máu tối đa/giây trong 3 giây), cộng dồn độc lập. |

#### Dạng Hóa Gấu (`bear` · Frontliner)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Bụi Gai Kéo** | 10s | ≈ 520 đv | Phóng làn bụi gai rộng hơn 20% tầm 520 đv (6,5 ô, +25% tốc bay), kéo địch dọc dây gai trong 0,25 giây về cách Gấu khoảng 62 đv và gây choáng 0,5 giây. |
| `E` | **Dậm Chân** | 10s | 142,4 đv | Vòng năng lượng co theo Gấu trong 0,75 giây (không thể bị ngắt, có thể lướt khi đang vận). Khi vòng khép lại, địch trong bán kính 142,4 đv bị choáng 0,5 giây. |

#### Dạng Hóa Sói (`wolf` · Assassin)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Huyết Lang** | Nội tại | — | Nội tại: Hồi 70% lượng máu thực trừ do Chảy Máu của Sói gây ra, 20% từ mọi nguồn sát thương khác của Sói (kể cả vật phẩm). Tăng 5% tốc chạy. |
| `E` | **Vồ mồi** | 13s | 200 đv (lao) | Lao tối đa 200 đv (2,5 ô) theo hướng chuột; chạm địch tung đòn thứ 3, gây thêm một lớp Chảy Máu (cộng dồn). |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/druid/idle.png`](../heroes/druid/idle.png) | 1024×1024 |
| `1` (walk) | [`heroes/druid/walk.png`](../heroes/druid/walk.png) | 1024×1024 |
| `2` (atk1) | [`heroes/druid/atk1.png`](../heroes/druid/atk1.png) | 1024×1024 |
| `3` (atk2) | [`heroes/druid/atk2.png`](../heroes/druid/atk2.png) | 1024×1024 |
| `4` (atk3) | [`heroes/druid/atk3.png`](../heroes/druid/atk3.png) | 1024×1024 |
| `5` (dodge) | [`heroes/druid/dodge.png`](../heroes/druid/dodge.png) | 1024×1024 |
| `6` (hit) | [`heroes/druid/hit.png`](../heroes/druid/hit.png) | 1024×1024 |
| `7` (knockup) | [`heroes/druid/airbone.png`](../heroes/druid/airbone.png) | 1024×1024 |
| `9` (9) | [`heroes/druid/skillQ.png`](../heroes/druid/skillQ.png) | 1024×1024 |
| `10` (10) | [`heroes/druid/skillE.png`](../heroes/druid/skillE.png) | 1024×1024 |

### Jackpot (`jackpot` · Marksman)

- Thư mục: [`heroes/jackpot/`](../heroes/jackpot/) · Đặc tả: [spec.md](../heroes/jackpot/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Gian Lận Vận May** | 0s | — | Giảm 50% hiệu ứng bất lợi từ tướng, giảm một nửa sát thương và hiệu ứng vật phẩm bản đồ. Cường hóa vật phẩm sử dụng. Không giảm sát thương vũ khí hoặc vật phẩm do chiêu tướng tạo ra. |
| `E` | **Trúng Độc Đắc** | 12s | — | Quay 777 trong 2,2 giây. Ưu tiên Nam châm và Khiên khi an toàn, Bom và Kiếm khi giao tranh, Khiên, Nấm và Chuối khi bị vây, Đùi gà khi ít máu. Nhấn E lần nữa để dùng thưởng và bắt đầu hồi chiêu. Mất thưởng khi bị hạ. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/jackpot/idle.webp`](../heroes/jackpot/idle.webp) | 3072×1024 |
| `1` (walk) | [`heroes/jackpot/walk.webp`](../heroes/jackpot/walk.webp) | 3072×1024 |
| `2` (atk1) | [`heroes/jackpot/atk1.webp`](../heroes/jackpot/atk1.webp) | 4096×1024 |
| `3` (atk2) | [`heroes/jackpot/atk2.webp`](../heroes/jackpot/atk2.webp) | 4096×1024 |
| `4` (atk3) | [`heroes/jackpot/atk3.webp`](../heroes/jackpot/atk3.webp) | 5888×1024 |
| `5` (dodge) | [`heroes/jackpot/dash.webp`](../heroes/jackpot/dash.webp) | 2304×1024 |
| `6` (hit) | [`heroes/jackpot/hit.webp`](../heroes/jackpot/hit.webp) | 1792×1024 |
| `7` (knockup) | [`heroes/jackpot/airborne.webp`](../heroes/jackpot/airborne.webp) | 4096×1024 |

### Lancerlong (`lancer` · Đấu sĩ)

- Thư mục: [`heroes/lancer/`](../heroes/lancer/) · Đặc tả: [spec.md](../heroes/lancer/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Liên Thương** | 8s | 200 đv | Đâm thẳng 5 nhát, mỗi nhát gây 60% sát thương đòn đánh thường thứ nhất (10,8 gốc, tăng theo cấp), tầm 200; giảm 30% sát thương nhận vào khi đang đâm. Hồi 8 giây. |
| `E` | **Thiết Kỵ** | 16s | 67,64 đv | Lên ngựa sau 0,35 giây. Phi 420 đơn vị, điều khiển WASD quay mượt 240°/s, nhả phím vẫn lao hướng cũ; húc mỗi lần gây 50% sát thương đòn đánh thường thứ nhất (9 gốc, tăng theo cấp), hất tung và đẩy nhẹ sang bên, tối đa 3 lần mỗi mục tiêu. Miễn khống chế trên yên trong 1,5 giây. Hồi 16 giây. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/lancer/idle.png`](../heroes/lancer/idle.png) | 1024×1024 |
| `1` (walk) | [`heroes/lancer/run.png`](../heroes/lancer/run.png) | 1024×1024 |

### Kawakami (`ninja` · Đấu sĩ)

- Thư mục: [`heroes/ninja/`](../heroes/ninja/) · Đặc tả: [spec.md](../heroes/ninja/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Tam Liên Trảm** | 7s | 100 đv | Không bị ngắt, có thể lướt một lần tốn 1 thể lực. Di chuyển và đổi hướng giữa 3 nhát: 2 nhát đầu tầm 100 gây 80% sát thương đòn đánh cơ bản; nhát bổ cuối dài 250, rộng 44, gây 90% sát thương đòn đánh cơ bản và choáng 0,75 giây. |
| `E` | **Hoành Đao** | 12s | 210 đv | Có thể di chuyển khi quét 145° tầm 210 đv gây 180% sát thương đòn đánh cơ bản, giảm 20% tốc chạy trong 1 giây. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/ninja/idle.webp`](../heroes/ninja/idle.webp) | 160×1280 |
| `1` (walk) | [`heroes/ninja/run.webp`](../heroes/ninja/run.webp) | 3840×1280 |

### Hải Tặc (`pirate` · Đấu sĩ)

- Thư mục: [`heroes/pirate/`](../heroes/pirate/) · Đặc tả: [spec.md](../heroes/pirate/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Súng hỏa mai** | 6s | ≈ 360 đv | Bắn thẳng gây 140% sát thương đòn đánh thứ nhất. |
| `E` | **Đại bác** | 12s | ≈ 400 đv | Bắn đạn pháo gây 200% sát thương đòn đánh thứ nhất. Khi đang hồi, dùng một bom để bắn thêm mà vẫn giữ thời điểm hồi ban đầu. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/pirate/idle.webp`](../heroes/pirate/idle.webp) | 3072×1024 |
| `1` (walk) | [`heroes/pirate/walk.webp`](../heroes/pirate/walk.webp) | 3072×1024 |

### Poker-man (`poker-man` · Assassin)

- Thư mục: [`heroes/poker-man/`](../heroes/poker-man/) · Đặc tả: [spec.md](../heroes/poker-man/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Bốc Bài** | 9s | — | Mặc định chất Cơ. Bấm Q quay ngẫu nhiên 3 chất còn lại trong 9 giây (1 giây/chất), bấm Q lần nữa để chốt chất. Hồi 9 giây sau khi chọn xong hoặc hết thời gian. |
| `E` | **Liên Hoàn Cơ** | 9s | — | Cơ: phi 3 lá thẳng hàng trong 0,75s (+20% tốc chạy, di chuyển & lướt được, 85% dame đòn 1, tầm 225, scale Thần bài). Rô: phi 1 lá tầm 250, 850 đv/s (100% dame đòn 3, scale Thần bài) gây Tê liệt 2s, 3 đòn kế +15% tốc bay & tốc đánh. Bích: miễn khống chế khi còn cường hóa, +100% tốc 1s, đòn kế nhảy áp sát & đánh đòn 3 +20% dame. Tép: giải khống chế, tàng hình 3s, +30% tốc & hồi 15% HP. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/poker-man/idle.png`](../heroes/poker-man/idle.png) | 1024×1024 |
| `1` (walk) | [`heroes/poker-man/run.png`](../heroes/poker-man/run.png) | 1024×1024 |
| `2` (atk1) | [`heroes/poker-man/atk1.png`](../heroes/poker-man/atk1.png) | 1024×1024 |
| `3` (atk2) | [`heroes/poker-man/atk2.png`](../heroes/poker-man/atk2.png) | 1024×1024 |
| `4` (atk3) | [`heroes/poker-man/atk3.png`](../heroes/poker-man/atk3.png) | 1024×1024 |
| `5` (dodge) | [`heroes/poker-man/dash.png`](../heroes/poker-man/dash.png) | 1024×1024 |
| `6` (hit) | [`heroes/poker-man/hit.png`](../heroes/poker-man/hit.png) | 1024×1024 |
| `7` (knockup) | [`heroes/poker-man/knockup.png`](../heroes/poker-man/knockup.png) | 1024×1024 |

### Lệnh Hồ Xung (`swordsman` · Assassin)

- Thư mục: [`heroes/swordsman/`](../heroes/swordsman/) · Đặc tả: [spec.md](../heroes/swordsman/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Lưu Ảnh Trảm** | 8s | 220 đv | Lướt xuyên 220 đơn vị, gây 100% sát thương đòn đánh cơ bản thứ nhất cho mỗi địch trên đường đi. Nếu trúng khiên chính diện, dừng lướt ngay và bị đẩy lùi. Hồi 8 giây. |
| `E` | **Truy Phong Kiếm** | 11s | ≈ 360 đv | Ném kiếm gây 50% sát thương đòn đánh cơ bản thứ nhất, đánh dấu 3 giây. Nhấn E lần nữa để lao tới, chạm đích gây 21,33 sát thương gốc, tăng theo cấp và hồi ngay Q. Hồi 11 giây. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/swordsman/idle.webp?pose=4`](../heroes/swordsman/idle.webp?pose=4) | 2304×1536 |
| `1` (walk) | [`heroes/swordsman/walk.webp?pose=4`](../heroes/swordsman/walk.webp?pose=4) | 2304×1536 |

### Tiêu Dao (`windwalker` · Marksman)

- Thư mục: [`heroes/windwalker/`](../heroes/windwalker/) · Đặc tả: [spec.md](../heroes/windwalker/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `Q` | **Phong kích** | 9s | ≈ 320 đv | Phẩy lốc gây 90% sát thương đòn đánh cơ bản, đẩy lùi và hất tung đối thủ trong 1,01 giây. Lốc tan khi chạm tường. |
| `E` | **Bạch thiết phiến** | 12s | ≈ 300 đv | Quạt gây 130% sát thương đòn đánh cơ bản, xuyên địch, đẩy lùi lượt đi và kéo về lượt về. Quay lại khi hết tầm hoặc chạm tường. Mỗi lần trúng tướng, sát thương còn lại giảm 20% cho các lần trúng sau. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `0` (idle) | [`heroes/windwalker/0.webp`](../heroes/windwalker/0.webp) | 128×1024 |
| `1` (walk) | [`heroes/windwalker/1.webp`](../heroes/windwalker/1.webp) | 1536×1024 |
| `2` (atk1) | [`heroes/windwalker/2.webp`](../heroes/windwalker/2.webp) | 2400×1024 |
| `3` (atk2) | [`heroes/windwalker/3.webp`](../heroes/windwalker/3.webp) | 2240×1024 |
| `4` (atk3) | [`heroes/windwalker/4.webp`](../heroes/windwalker/4.webp) | 4160×1024 |
| `5` (dodge) | [`heroes/windwalker/5.webp`](../heroes/windwalker/5.webp) | 1280×1024 |
| `6` (hit) | [`heroes/windwalker/6.webp`](../heroes/windwalker/6.webp) | 1280×1024 |
| `7` (knockup) | [`heroes/windwalker/7.webp`](../heroes/windwalker/7.webp) | 1280×1024 |
| `8` (8) | [`heroes/windwalker/8.webp`](../heroes/windwalker/8.webp) | 1120×1024 |

## 3. Danh sách nâng cấp bị động

| ID | Tên | Nhóm | Class | Cấp tối thiểu | Hiệu ứng |
| --- | --- | --- | --- | ---: | --- |
| `dodge` | **Thoắt ẩn** | Cơ động | `Chung` | 3+ | Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây thay vì 1,3 giây. Không kết hợp Hồi Đà. |
| `battle_momentum` | **Hồi Đà** | Chiến thuật | `Chung` | 3 | Gây sát thương trực tiếp lên tướng địch còn sống sau đòn đánh khi thiếu ít nhất 0,75 vạch thể lực hồi 0,75 vạch (hồi 5 giây). Không tính vật phẩm hay sát thương theo thời gian. Không kết hợp Thoắt ẩn. |
| `guard` | **Da dày** | Phòng thủ | `Chung` | 3+ | Giảm 15% sát thương nhận từ đòn đánh, kỹ năng và giảm sát thương bẫy gai còn 14. Không kết hợp Giáp Tiễn/Giáp Đao. |
| `ranged_mail` | **Giáp Tiễn** | Phòng thủ | `Chung` | 3 | Giảm 28% sát thương trực tiếp từ đạn bay; không giảm sát thương cận chiến. Không áp dụng vật phẩm hoặc sát thương theo thời gian. Không kết hợp Da dày/Giáp Đao. |
| `duel_mail` | **Giáp Đao** | Phòng thủ | `Chung` | 3 | Giảm 28% sát thương trực tiếp cận chiến; không giảm sát thương từ đạn bay. Không áp dụng vật phẩm hoặc sát thương theo thời gian. Không kết hợp Da dày/Giáp Tiễn. |
| `vigor` | **Sinh lực** | Sinh tồn | `Chung` | 3+ | Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm. |
| `combo` | **Liên hoàn** | Tấn công | `Chung` | 3+ | Tăng 12% tốc độ đánh thường; đòn thường thứ 3 kéo nhẹ địch về phía bản thân. |
| `resolve` | **Kiên cường** | Phòng thủ | `Chung` | 3+ | Giảm 30% thời gian choáng đòn thường và giảm 30% lực đẩy lùi. |
| `haste` | **Tái kích** | Kỹ năng | `Chung` | 3+ | Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động. |
| `keen` | **Sắc bén** | Tấn công | `Chung` | 3+ | Tăng 12% sát thương đòn thường và kỹ năng chủ động. Không kết hợp Vũ Lực/Bạo Pháp. |
| `basic_focus` | **Vũ Lực** | Tấn công | `Chung` | 3+ | Tăng 22% sát thương trực tiếp đánh thường. Không tăng sát thương Q/E, độc, chảy máu hoặc vật phẩm. Không kết hợp Sắc Bén/Bạo Pháp. |
| `spellcraft` | **Bạo Pháp** | Kỹ năng | `Chung` | 3+ | Tăng 18% sát thương trực tiếp từ Q/E. Không tăng đòn đánh thường, độc, chảy máu hoặc vật phẩm. Không kết hợp Sắc Bén/Vũ Lực. |
| `ambush` | **Phục kích** | Chiến thuật | `Chung` | 3+ | Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây). |
| `bloodlust` | **Khát máu** | Giao tranh | `Chung` | 3+ | Hạ gục hồi 8% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 3% máu tối đa. |
| `swift` | **Nhẹ bước** | Cơ động | `Chung` | 3+ | Tăng 10% tốc độ chạy cơ bản. |
| `forager` | **Thợ săn nấm** | Kinh tế | `Chung` | 3+ | Tăng 25% XP từ nấm, lượng hồi máu của đùi gà và thời gian tăng tốc (4 → 5 giây). |
| `quick_recovery` | **Hồi sức nhanh** | Sinh tồn | `Chung` | 3 | Ngoài giao tranh hồi 4,5% máu tối đa mỗi giây thay vì 3%. Vẫn bắt đầu sau 5 giây và dừng ở 70% máu tối đa. |
| `small_magnet` | **Nam Châm Nhỏ** | Kinh tế | `Chung` | 3 | Tăng 20 đv tầm nhặt trực tiếp nấm và vật phẩm hỗ trợ. Không áp dụng bom hoặc bẫy đã đặt, không cộng thêm khi Nam châm đang hút. |
| `plunder` | **Đoạt Bảo** | Chiến thuật | `Chung` | 6 | Đòn thường thứ 3 gây sát thương lên đối thủ còn sống làm rơi một vật phẩm chưa dùng (Khiên, Vỏ chuối, Kiếm hoặc Bùa biến hình). Ai cũng có thể nhặt. Hồi 10 giây, tối đa một món mỗi đòn. |
| `stamina_break` | **Phá Thể Lực** | Chiến thuật | `Chung` | 6 | Đòn thường thứ 3 gây sát thương làm đối thủ còn sống mất tối đa 1 vạch thể lực. Chỉ kích hoạt một lần mỗi đòn khi thực sự trừ được thể lực; hồi 6 giây. |
| `shield_break` | **Phá Khiên** | Chiến thuật | `Chung` | 6 | Khi đòn thường thứ 3 bị Khiên đang giơ chặn, phá Khiên mà không gây sát thương lên người được Khiên chặn trong đòn đó. Hồi 8 giây; tối đa một Khiên mỗi đòn. |
| `resupply` | **Tiếp Tế** | Kinh tế | `Chung` | 3 | Giữ tối đa 2 vật phẩm chưa dùng. Dùng từng món theo thứ tự nhặt. Chỉ Nam châm tự kích hoạt, không chiếm ô. |
| `cyclone_armor` | **Giáp Cuồng Phong** | Độc quyền · Frontliner | `frontliner` | 9 | Giảm 25% sát thương nhận vào khi xoay Công lý rừng xanh. |
| `phantom_reset` | **Ám Ảnh** | Độc quyền · Assassin | `assassin` | 9 | Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát. |
| `gale_arrow` | **Tiễn Nhanh** | Độc quyền · Marksman | `marksman` | 9 | Tăng tốc độ mũi tên lên 1.150 đv/giây. |
| `jungle_quake_wide` | **Rung Chuyển** | Độc quyền · Frontliner | `frontliner` | 6 | Tăng 25% tầm đánh và 25% sát thương cho chiêu Địa chấn. |
| `jungle_spin_pull` | **Lốc Xoáy** | Độc quyền · Frontliner | `frontliner` | 9 | Trong vòng xoay đầu tiên của Công lý rừng xanh, lần chạm đầu kéo địch về phía Jungle thay vì đẩy lùi. Giữ nguyên lực và sát thương. |
| `jungle_quake_zone` | **Chấn Động** | Độc quyền · Frontliner | `frontliner` | 9 | Địa chấn để lại vùng đất nứt theo phạm vi thực trong 2 giây; địch chạy qua chậm 30%. Không gây thêm sát thương, không cộng dồn. |
| `jungle_titan_fury` | **Thịnh Nộ Rừng Xanh** | Độc quyền · Frontliner | `frontliner` | 12 | Giảm 3 giây hồi chiêu Công lý rừng xanh và mỗi vòng xoay trúng địch hồi 4% máu tối đa. |
| `slasher_blood_frenzy` | **Huyết Cuồng** | Độc quyền · Assassin | `assassin` | 6 | Khi dùng Cuồng sát, tăng 20% tốc độ chạy trong 3 giây và hồi thêm 5% máu đã mất (tổng 27%). |
| `slasher_return_wave` | **Hồi Trảm** | Độc quyền · Assassin | `assassin` | 9 | Sát kiếm bay hết tầm không bị chặn sẽ quay về phía Dark Slasher, tối đa thêm 246 đv. Lượt về gây 50% sát thương cơ bản của Sát kiếm, không hất tung hay cộng sát thương kết liễu. |
| `slasher_reaper_edge` | **Lưỡi Hái Tử Thần** | Độc quyền · Assassin | `assassin` | 12 | Ngưỡng kết liễu của Sát kiếm tăng từ 35% lên 50% máu và sát thương cộng thêm tăng từ 16 lên 26. |
| `penetrator_shock_arrow` | **Giật Điện** | Độc quyền · Marksman | `marksman` | 6 | Tên điện bổ sung hiệu ứng choáng 0,5 giây và giảm 2 giây hồi chiêu. |
| `penetrator_storm_volley` | **Liên Hoàn Tiễn** | Độc quyền · Marksman | `marksman` | 12 | Song cuồng tiễn bắn ra 3 mũi tên song song mỗi đòn và mũi tên cường hóa xuyên qua nhiều mục tiêu. |
| `druid_bear_form` | **Hóa Gấu** | Độc quyền · Druid (Cấp 3) | `druid` | 3 | Biến vĩnh viễn thành Gấu (Frontliner): 120 HP (+8%/cấp), bộ chiêu Bụi Gai Kéo & Dậm Choáng. Giữ nguyên khi chết tụt cấp. |
| `druid_wolf_form` | **Hóa Sói** | Độc quyền · Druid (Cấp 3) | `druid` | 3 | Biến vĩnh viễn thành Sói (Assassin): 100 HP, nội tại Huyết Lang (70% hút máu từ Chảy Máu, 20% từ mọi nguồn sát thương khác, +5% tốc chạy), chiêu Vồ mồi & Chảy Máu. Giữ nguyên khi chết tụt cấp. |
| `druid_poison_1` | **Độc I** | Độc quyền · Druid (Cấp 3) | `druid` | 3 | Tăng tầm cả 3 đòn thường từ 190 lên 210 và kéo dài Độc thêm 1 giây (tổng 4 giây). Giữ nguyên nhánh khi chết tụt cấp. |
| `druid_poison_seed` | **Mầm Phục** | Độc quyền · Druid | `druid` | 6 | Bụi Gai Độc bay hết tầm mà không va chạm để lại một hạt độc thấy được trong 2,5 giây, kích hoạt sau 0,35 giây. Kẻ địch đầu tiên bước vào bán kính 32 đv nhận Độc, không nhận sát thương tức thời. Tối đa một hạt. |
| `druid_poison_deep` | **Độc Thâm** | Độc quyền · Druid | `druid` | 9 | Mỗi lớp Độc kéo dài 6 giây thay vì 4 giây (Độc I), không tăng sát thương mỗi nhịp. |
| `druid_bleed_1` | **Chảy Máu** | Độc quyền · Sói | `druid` | 6 | Mỗi lớp Chảy Máu kéo dài 5 giây thay vì 3, gây 3 sát thương/giây; các lớp cộng dồn độc lập. |
| `druid_wolf_scent` | **Mùi Máu** | Độc quyền · Sói | `druid` | 6 | Tăng 15% tốc chạy khi tiến về địch trong 360 đv đang chảy máu do chính Sói, nhìn thấy và không bị tường cản. |
| `druid_wolf_hunt` | **Săn Đuổi** | Độc quyền · Sói | `druid` | 9 | Vồ mồi trực tiếp hạ gục địch lập tức hồi hoàn toàn chiêu Vồ mồi. |
| `druid_wolf_ambush` | **Phục Săn** | Độc quyền · Sói | `druid` | 6 | Vồ mồi khi bắt đầu trong ô bụi cỏ lao tối đa 350 đv thay 200. Giữ tốc lao của Vồ mồi, dame, va chạm và hồi chiêu; hiện vòng tầm chiêu khi ở bụi. |
| `druid_bear_wall` | **Bám Vách** | Độc quyền · Gấu | `druid` | 6 | Bụi Gai Kéo trúng tường trước địch kéo chính Gấu tới sát bề mặt tường đá hợp lệ trong 0,25 giây. Không xuyên vật cản, không miễn đòn. |
| `druid_bear_stun` | **Dậm Choáng** | Độc quyền · Gấu | `druid` | 6 | Kéo dài thời gian choáng của chiêu Dậm Chân thêm 1 giây (tổng 1,5 giây). |
| `druid_bear_hide` | **Da Gấu** | Độc quyền · Gấu | `druid` | 9 | Giảm 15% sát thương nhận vào khi máu dưới 40% máu tối đa. |
| `lance_point` | **Mũi nhọn** | Độc quyền · Lancerlong | `lancer` | 6 | Đòn thường thứ ba gây thêm 5 sát thương cơ bản. |
| `lance_flurry` | **Phá trận** | Độc quyền · Lancerlong | `lancer` | 9 | Nhát đầu tiên của Liên Thương gây thêm 25% sát thương. |
| `lance_horse` | **Kỵ binh** | Độc quyền · Lancerlong | `lancer` | 12 | Giảm 3 giây hồi Thiết Kỵ. |
| `poker_cunning` | **Xảo quyệt** | Độc quyền · Poker-man | `poker-man` | 6 | Khi dùng Q lập tức tăng 25% tốc chạy trong 1,5 giây và hồi 10% máu tối đa. |
| `poker_long_staff` | **Chày từ ta** | Độc quyền · Poker-man | `poker-man` | 9 | Đòn đánh từ gậy khi ở chất Tép/Bích tăng tầm đánh lên 110 đv (95 → 110 đv). |
| `poker_card_god` | **Thần bài** | Độc quyền · Poker-man | `poker-man` | 12 | Tăng 10% sát thương của đòn đánh cơ bản khi ở dạng Cơ/Rô. |
| `wind_thuan` | **Thuận Phong** | Độc quyền · Tiêu Dao | `windwalker` | 6 | Bắt lại quạt E tăng 25% tốc chạy trong 2 giây. |
| `wind_xuyen` | **Xuyên Phong** | Độc quyền · Tiêu Dao | `windwalker` | 6 | Đòn thường xuyên thêm một mục tiêu với 60% sát thương. |
| `wind_ngu` | **Ngự Phong** | Độc quyền · Tiêu Dao | `windwalker` | 9 | Lướt qua lốc của mình hồi 1 vạch thể lực, tối đa một lần mỗi Q. |
| `wind_du` | **Dư Phong** | Độc quyền · Tiêu Dao | `windwalker` | 9 | Q để lại đường gió trong 1,5 giây, làm chậm 20% khi đi qua. |
| `wind_song` | **Song Phong** | Độc quyền · Tiêu Dao | `windwalker` | 12 | Đòn thứ ba bắn thêm hai lưỡi gió chéo, mỗi lưỡi gây 35% sát thương. |
| `wind_nghich` | **Nghịch Phong** | Độc quyền · Tiêu Dao | `windwalker` | 12 | Hết tầm, Q bay về gây đủ sát thương, giảm một nửa lực đẩy và thời gian hất tung. |

## 4. Nhân vật nháp (`heroes/_drafts/`)

Chưa có nhân vật nháp.
