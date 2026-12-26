# BonkLand · Thiết kế nhân vật và kỹ năng

## Nhân vật

Sau khi chọn chế độ, người chơi chọn nhân vật ở màn **Pick Your Hero**. Mỗi nhân vật có class, hoạt ảnh và hai kỹ năng chủ động riêng. Các class dùng chung hệ thống cấp độ, nâng cấp bị động và quy tắc lướt.

| Nhân vật | Class | Tạo hình và hoạt ảnh |
| --- | --- | --- |
| **Jungle Front** | Frontliner | Đấu sĩ chibi đội mũ sừng, dùng chùy gỗ. Sử dụng bộ sprite Bonk legacy chính thức ở gốc repo (`pose1.js`..`spin-v1.js`). [Đặc tả](../heroes/jungle-front/spec.md) |
| **Dark Slasher** | Assassin | Thợ săn ma cà rồng với kính đỏ, áo khoác đen viền đỏ và kiếm bạc. Có sprite sheet đi bộ & chiến đấu 8 hướng × 8 khung hình. [Sprite cơ bản](../heroes/dark-slasher/da-kiem.png) · [Sprite đi bộ 8×8](../heroes/dark-slasher/da-kiem-walk.png) · [Đặc tả](../heroes/dark-slasher/spec.md) |
| **Penetrator** | Marksman | Cung thủ lấy cảm hứng từ Green Arrow, mặc áo choàng xanh rêu, đeo mặt nạ và dùng cung gỗ. Có sprite sheet đi bộ & tấn công trực diện 8 hướng × 8 khung hình. [Sprite cơ bản](../heroes/penetrator/penetrator.png) · [Sprite đi bộ 8×8](../heroes/penetrator/penetrator-walk.png) · [Đặc tả](../heroes/penetrator/spec.md) |

Dark Slasher và Penetrator dùng sprite sheet 8 hướng × 8 khung hình đồng bộ với bố cục của Jungle Front, kèm nội suy di chuyển 60 FPS. [Mã vẽ hoạt ảnh](../src/ui/spriteRenderer.js)

## Chỉ số khởi điểm theo class

| Class | Máu gốc | Tăng HP / cấp | Tăng dame cơ bản / cấp | Thể lực | Tốc độ chạy | Tầm đánh thường | Sát thương ba đòn hoặc ba phát |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Frontliner** | 140 HP | +9% / cấp | +4% / cấp | 3 vạch | 145 đv/giây | 81,88–89 đv | 18 / 22 / 30 |
| **Assassin** | 95 HP | +7% / cấp | +5% / cấp | 4 vạch | 165 đv/giây | 81,88–89 đv | 19 / 24 / 32 |
| **Marksman** | 85 HP | +6% / cấp | +7% / cấp | 2 vạch | 150 đv/giây | ≈ 333,33 đv | 12 / 14 / 18 |

### Bảng HP & sát thương đòn thường theo mốc cấp (3 / 6 / 9 / 12 / 15)

| Nhân vật | Cấp 3 (HP · Dame) | Cấp 6 (HP · Dame) | Cấp 9 (HP · Dame) | Cấp 12 (HP · Dame) | Cấp 15 (HP · Dame) |
| --- | --- | --- | --- | --- | --- |
| **Jungle Front** | 165 HP · 19/24/32 | 203 HP · 22/26/36 | 241 HP · 24/29/40 | 279 HP · 26/32/43 | 316 HP · 28/34/47 |
| **Dark Slasher** | 108 HP · 21/26/35 | 128 HP · 24/30/40 | 148 HP · 27/34/45 | 168 HP · 29/37/50 | 188 HP · 32/41/54 |
| **Penetrator** | 95 HP · 14/16/21 | 111 HP · 16/19/24 | 126 HP · 19/22/28 | 141 HP · 21/25/32 | 156 HP · 24/28/36 |

- **Frontliner (Jungle Front)** có lượng máu cao nhất và tăng **+9% HP / cấp**, chuyên trụ tuyến và ép góc bằng **Địa chấn** (hất tung tầm xa) kết hợp **Công lý rừng xanh** (tăng 25% tốc độ chạy, xoay 3 vòng tầm rộng gây 120% sát thương đòn thường).
- **Assassin (Dark Slasher)** có tốc độ chạy cao nhất (**165 đv/giây**) và nhiều lượt lướt nhất (**4 vạch thể lực**), duy trì giao tranh bằng **Cuồng sát** (hồi 10% máu đã mất + 1 thể lực) và dồn sát thương hạ gục bằng **Sát kiếm** (lao chém 200% sát thương đòn thường + sát thương kết liễu).
- **Marksman (Penetrator)** đánh xa khoảng **3,7–4,1 lần** tầm đánh thường của hai class cận chiến và tăng **+7% sát thương cơ bản / cấp**. Tên bay **950 đv/giây** xuất phát từ đầu cung, bị tường và biên bo chặn; giữ khoảng cách bằng **Tên điện** (+50% lực đẩy, choáng 0,5 giây) và dồn sát thương đôi bằng **Song cuồng tiễn** (2 mũi tên song song ×2 sát thương, +25% tốc bay cho 3 đòn kế tiếp).

Mỗi cú lướt tốn 1 vạch. Các class dùng chung quãng lướt và hồi 1 vạch mỗi 1,3 giây sau thời gian chờ 1,3 giây kể từ lần lướt cuối. Cửa sổ nối combo cơ bản là 1,1 giây sau khi hoạt ảnh đòn đánh kết thúc. [Bảng tổng hợp](ROSTER.md) · [Registry](../src/heroes/registry.js) · [Quy ước khoảng cách](GAME_DESIGN.md#quy-ước-khoảng-cách-và-tốc-độ)

## Kỹ năng chủ động

Hai kỹ năng sẵn sàng từ cấp 1. Trỏ chuột rồi nhấn `1` để dùng kỹ năng chính hoặc `2` để dùng chiêu cuối. Kỹ năng có hồi chiêu riêng tính từ lúc bấm. Có thể thi triển khi đang tự do di chuyển hoặc sau thời điểm ra đòn thường. [Bảng tổng hợp](ROSTER.md) · [Registry](../src/heroes/registry.js)

| Phím | Jungle Front | Hồi chiêu | Dark Slasher | Hồi chiêu |
| --- | --- | ---: | --- | ---: |
| `1` | **Địa chấn** · Đập chùy tầm xa (`range: 78`, +40% tầm), 30 sát thương và hất tung. | 8 giây | **Cuồng sát** · Hồi ngay 10% lượng máu đã mất và 1 vạch thể lực. | 9 giây |
| `2` | **Công lý rừng xanh** · Tăng 25% tốc độ chạy, xoay 3 vòng tầm rộng (`range: 63,375`, +30% tầm) trong 1,5 giây. Mỗi vòng gây 120% sát thương đòn thường (tự tăng theo cấp), lần trúng đầu có thể đẩy lùi. | 12 giây | **Sát kiếm** · Lao chém (`lungeSpeed: 280`) tầm cơ bản 186,9 đơn vị (`range: 105`). Hất tung và gây 200% sát thương đòn thường (`38` ở cấp 1, tự tăng theo cấp), cộng 12 nếu mục tiêu còn tối đa 35% máu. | 12 giây |

### Penetrator

| Phím | Kỹ năng | Sát thương | Tầm bay | Hồi chiêu |
| --- | --- | ---: | ---: | ---: |
| `1` | **Tên điện** · Bắn mũi tên điện đẩy lùi mạnh (+50% lực đẩy, `kick: 278`), gây choáng 0,5 giây. | 15 | ≈ 253,33 đv | 8 giây |
| `2` | **Song cuồng tiễn** · Cường hóa 3 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau và tăng 25% tốc độ bay; hồi chiêu bắt đầu đếm sau khi bắn hết 3 đòn. | Theo đòn thường × 2 mũi | ≈ 333,33 đv | 12 giây |

## Cấp độ và nâng cấp bị động

Nhân vật bắt đầu ở cấp 1 và đạt tối đa **cấp 15 mỗi trận**. Các mốc **3, 6, 9, 12 và 15** mở một ô nâng cấp bị động. Người chơi nhấp vào một trong tối đa ba lựa chọn. Bot tự chọn. Mỗi nâng cấp chỉ chọn được một lần. Khi bị hạ và mất cấp, đấu sĩ mất các nâng cấp vượt quá số ô còn mở.

| Kỹ năng | Nhóm | Hiệu ứng |
| --- | --- | --- |
| **Thoắt ẩn** | Cơ động | Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây (thay vì 1,3 giây). |
| **Da dày** | Phòng thủ | Giảm 15% sát thương từ đòn đánh & kỹ năng; giảm sát thương bẫy gai còn 14. |
| **Sinh lực** | Sinh tồn | Tăng 15% + 10 HP tối đa theo máu gốc của class và hồi ngay lượng HP tăng thêm. |
| **Liên hoàn** | Tấn công | Tăng cửa sổ nối combo từ 1,1 lên 1,8 giây; đòn thứ 3 gây thêm 20% sát thương. |
| **Kiên cường** | Phòng thủ | Giảm 30% thời gian choáng đòn thường (0,21 → 0,15 giây) và giảm 30% lực đẩy lùi. |
| **Tái kích** | Kỹ năng | Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động. |
| **Sắc bén** | Tấn công | Tăng 12% sát thương cho mọi đòn thường và kỹ năng chủ động. |
| **Phục kích** | Chiến thuật | Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây). |
| **Khát máu** | Giao tranh | Hạ gục hồi 25% HP tối đa và 1 vạch thể lực; hỗ trợ hồi 10% HP tối đa. |
| **Nhẹ bước** | Cơ động | Tăng 10% tốc độ chạy cơ bản. |
| **Thợ săn nấm** | Kinh tế | Tăng 25% XP từ nấm và tăng 25% hiệu quả vật phẩm hồi máu, tăng tốc. |
| **Rung Chuyển** | Độc quyền · Frontliner (Cấp 6+) | Tăng 25% tầm đánh và 25% sát thương cho chiêu Địa chấn. |
| **Giáp Cuồng Phong** | Độc quyền · Frontliner (Cấp 9+) | Giảm 25% sát thương nhận vào khi xoay Công lý rừng xanh. |
| **Thịnh Nộ Rừng Xanh** | Độc quyền · Frontliner (Cấp 12+) | Giảm 3 giây hồi chiêu Công lý rừng xanh và mỗi vòng xoay trúng địch hồi 4% máu tối đa. |
| **Huyết Cuồng** | Độc quyền · Assassin (Cấp 6+) | Khi dùng Cuồng sát, tăng 20% tốc độ chạy trong 3 giây và hồi thêm 5% máu đã mất (tổng 15%). |
| **Ám Ảnh** | Độc quyền · Assassin (Cấp 9+) | Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát. |
| **Lưỡi Hái Tử Thần** | Độc quyền · Assassin (Cấp 12+) | Ngưỡng kết liễu của Sát kiếm tăng từ 35% lên 50% máu và sát thương cộng thêm tăng từ 12 lên 22. |
| **Giật Điện** | Độc quyền · Marksman (Cấp 6+) | Tên điện kéo dài thời gian choáng thêm 0,5 giây (tổng 1,0 giây) và giảm 2 giây hồi chiêu. |
| **Tiễn Nhanh** | Độc quyền · Marksman (Cấp 9+) | Tăng tốc độ mũi tên lên 1.150 đv/giây và tăng 15% tầm bay. |
| **Liên Hoàn Tiễn** | Độc quyền · Marksman (Cấp 12+) | Song cuồng tiễn tăng từ 3 lên 5 đòn cường hóa và mũi tên cường hóa xuyên qua nhiều mục tiêu. |

## Tham chiếu

- [Bảng tổng hợp tự sinh](ROSTER.md) · [Bản đồ repo & bất biến](INDEX.md) · [Quy chuẩn tích hợp hero](HERO_INTEGRATION.md)
- [Registry hero](../src/heroes/registry.js): [Jungle Front](../heroes/jungle-front/hero.js) · [Dark Slasher](../heroes/dark-slasher/hero.js) · [Penetrator](../heroes/penetrator/hero.js)
- [Vẽ sprite 3×3/8×8 và nội suy di chuyển](../src/ui/spriteRenderer.js)
- [Đường bay và va chạm của mũi tên](../src/skills/projectiles.js)
- [Khai báo nâng cấp bị động & fallback splash art](../src/passives/definitions.js)
- [Menu chọn hero](../src/ui/lobby.js)
- [Thiết kế trận đấu và cấu trúc mã nguồn](GAME_DESIGN.md)
