# BonkLand · Bảng tổng hợp nhân vật & nâng cấp (ROSTER)

Tệp này được sinh tự động bởi `python3 tools/sync_repo.py`. Không sửa tay trực tiếp; chỉnh trong `heroes/<slug>/hero.js` hoặc `src/passives/definitions.js` rồi chạy lại script.

## 1. Nhân vật đang hoạt động

| Nhân vật | ID / Class | HP gốc | HP/cấp | Dame/cấp | Thể lực | Tốc chạy | Đòn thường (dame) | Tầm đánh thường | Hồ sơ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| **Jungle Front** | `frontliner` · Frontliner | 130 | +8,5% | +4,5% | 3 | 140 đv/s | 16 / 20 / 26 | 81,88–89 đv | [hero.js](../heroes/jungle-front/hero.js) · [spec.md](../heroes/jungle-front/spec.md) |
| **Dark Slasher** | `assassin` · Assassin | 95 | +7% | +5,5% | 4 | 165 đv/s | 19 / 24 / 32 | 81,88–89 đv | [hero.js](../heroes/dark-slasher/hero.js) · [spec.md](../heroes/dark-slasher/spec.md) |
| **Penetrator** | `marksman` · Marksman | 82 | +6,5% | +6,5% | 2 | 154 đv/s | 13 / 15 / 20 | ≈ 333,33 đv | [hero.js](../heroes/penetrator/hero.js) · [spec.md](../heroes/penetrator/spec.md) |

## 2. Chi tiết kỹ năng & kho sprite theo nhân vật

### Jungle Front (`frontliner` · Frontliner)

- Thư mục: [`heroes/jungle-front/`](../heroes/jungle-front/) · Đặc tả: [spec.md](../heroes/jungle-front/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `1` | **Chấn Địa** | 8,5s | 128,16 đv | Đập chùy tầm xa gây 150% sát thương đòn thường và hất tung. |
| `2` | **Cuồng Phong** | 13s | — | Tăng 12% tốc độ chạy và xoay 3 vòng tầm rộng, mỗi vòng gây 105% sát thương đòn thường. |

**Tài sản sprite:** Dùng bộ Bonk legacy ở gốc repo (`pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`).

### Dark Slasher (`assassin` · Assassin)

- Thư mục: [`heroes/dark-slasher/`](../heroes/dark-slasher/) · Đặc tả: [spec.md](../heroes/dark-slasher/spec.md)

| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |
| --- | --- | ---: | --- | --- |
| `1` | **Huyết Hồi** | 9s | — | Hồi ngay 22% máu đã mất, +1 thể lực và tăng 15% tốc chạy trong 1,5 giây. |
| `2` | **Kết Liễu** | 11s | 174,44 đv | Lao chém hất tung gây 200% sát thương đòn thường, cộng 16 nếu mục tiêu còn tối đa 35% máu. |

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
| `1` | **Tiễn Đẩy** | 7,5s | ≈ 280 đv | Bắn mũi tên đẩy lùi mạnh (+50% lực đẩy), gây 125% sát thương đòn thường. |
| `2` | **Song Tiễn** | 11s | — | 3 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau, tăng 25% tốc độ bay. Hồi chiêu đếm sau khi bắn xong 3 đòn. |

**Tài sản sprite:**

| Slot | Tệp | Kích thước |
| --- | --- | --- |
| `base` (3×3) | [`heroes/penetrator/penetrator.png`](../heroes/penetrator/penetrator.png) | 1254×1254 |
| `1` (walk) | [`heroes/penetrator/penetrator-walk.png`](../heroes/penetrator/penetrator-walk.png) | 1024×1024 |
| `2` (atk1) | [`heroes/penetrator/penetrator-atk1.png`](../heroes/penetrator/penetrator-atk1.png) | 1024×1024 |
| `3` (atk2) | [`heroes/penetrator/penetrator-atk2.png`](../heroes/penetrator/penetrator-atk2.png) | 1024×1024 |
| `4` (atk3) | [`heroes/penetrator/penetrator-atk3.png`](../heroes/penetrator/penetrator-atk3.png) | 1024×1024 |

## 3. Danh sách nâng cấp bị động

| ID | Tên | Nhóm | Class | Cấp tối thiểu | Hiệu ứng |
| --- | --- | --- | --- | ---: | --- |
| `dodge` | **Thoắt ẩn** | Cơ động | `Chung` | 3+ | Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây thay vì 1,3 giây. |
| `guard` | **Da dày** | Phòng thủ | `Chung` | 3+ | Giảm 15% sát thương nhận từ đòn đánh, kỹ năng và giảm sát thương bẫy gai còn 14. |
| `vigor` | **Sinh lực** | Sinh tồn | `Chung` | 3+ | Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm. |
| `combo` | **Liên hoàn** | Tấn công | `Chung` | 3+ | Cửa sổ nối combo tăng từ 1,1 lên 1,8 giây và đòn thứ 3 gây thêm 20% sát thương. |
| `resolve` | **Kiên cường** | Phòng thủ | `Chung` | 3+ | Giảm 30% thời gian choáng đòn thường và giảm 30% lực đẩy lùi. |
| `haste` | **Tái kích** | Kỹ năng | `Chung` | 3+ | Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động. |
| `keen` | **Sắc bén** | Tấn công | `Chung` | 3+ | Tăng 12% sát thương cho mọi đòn thường và kỹ năng chủ động. |
| `ambush` | **Phục kích** | Chiến thuật | `Chung` | 3+ | Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây). |
| `bloodlust` | **Khát máu** | Giao tranh | `Chung` | 3+ | Hạ gục hồi 25% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 10% máu tối đa. |
| `swift` | **Nhẹ bước** | Cơ động | `Chung` | 3+ | Tăng 10% tốc độ chạy cơ bản. |
| `forager` | **Thợ săn nấm** | Kinh tế | `Chung` | 3+ | Tăng 25% XP từ nấm và tăng 25% hiệu quả vật phẩm hồi máu, tăng tốc. |
| `cyclone_armor` | **Giáp Cuồng Phong** | Độc quyền · Frontliner | `frontliner` | 9 | Giảm 25% sát thương nhận vào khi xoay Cuồng Phong. |
| `phantom_reset` | **Ám Ảnh** | Độc quyền · Assassin | `assassin` | 9 | Hạ gục đối thủ lập tức đặt lại hồi chiêu Huyết Hồi. |
| `gale_arrow` | **Tiễn Nhanh** | Độc quyền · Marksman | `marksman` | 9 | Tăng tốc độ mũi tên lên 1.150 đv/giây và tăng 15% tầm bay. |

## 4. Nhân vật nháp (`heroes/_drafts/`)

| Nhân vật | ID / Class | Có sẵn | Còn thiếu (theo khai báo) | Tài liệu |
| --- | --- | --- | --- | --- |
| **Druid** | `druid` · Marksman | `druid-idle.png`, `druid-walk.png` | 34 tệp (vd `druid.png`, `druid-atk1.png`, `druid-atk2.png`, `druid-atk3.png`…) | [hero.js](../heroes/_drafts/druid/hero.js) · [spec.md](../heroes/_drafts/druid/spec.md) |
