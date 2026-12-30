# 15 lõi chủ dự án duyệt · brief icon

Các file mới do chủ dự án vẽ. Đặt trong `assets/passives/` với tên cột PNG. Sau khi có file, gán `icon` đúng ID trong cột nguồn và chạy `python3 tools/sync_repo.py sync`. Trước lúc có ảnh thật, mã giữ icon tạm có sẵn để không gây lỗi tải. Chưa duyệt lõi nào ngoài danh sách.

| Nhóm | Tên | ID | PNG | Nguồn khai báo | Hình gợi ý |
| --- | --- | --- | --- | --- | --- |
| Chung | Nam Châm Nhỏ | `small_magnet` | `small-magnet.png` | `src/passives/definitions.js` | Nam châm kéo nấm/vật phẩm |
| Chung | Đoạt Bảo | `plunder` | `plunder.png` | `src/passives/definitions.js` | Túi đồ văng khỏi tay địch |
| Chung | Phá Thể Lực | `stamina_break` | `stamina-break.png` | `src/passives/definitions.js` | Vạch thể lực bị bẻ gãy |
| Chung | Tiếp Tế | `resupply` | `resupply.png` | `src/passives/definitions.js` | Túi hai ngăn |
| Chung | Phá Khiên | `shield_break` | `shield-break.png` | `src/passives/definitions.js` | Khiên nứt vỡ |
| Jungle Front | Lốc Xoáy | `jungle_spin_pull` | `spin-pull.png` | `heroes/jungle-front/hero.js` | Chùy xoay; gió cuộn vào tâm |
| Jungle Front | Chấn Động | `jungle_quake_zone` | `quake-zone.png` | `heroes/jungle-front/hero.js` | Chùy đập đất nứt |
| Dark Slasher | Hồi Trảm | `slasher_return_wave` | `return-wave.png` | `heroes/dark-slasher/hero.js` | Sóng kiếm đi-về |
| Gấu | Bám Vách | `druid_bear_wall` | `bear-wall.png` | `heroes/druid/hero.js` | Móc dây gai bám đá |
| Sói | Chảy Máu | `druid_bleed_1` | `bleed.png` | `heroes/druid/hero.js` | Vết cào đỏ, có thể tái dùng icon cũ |
| Sói | Mùi Máu | `druid_wolf_scent` | `wolf-scent.png` | `heroes/druid/hero.js` | Sói ngửi dấu máu |
| Sói | Săn Đuổi | `druid_wolf_hunt` | `wolf-hunt.png` | `heroes/druid/hero.js` | Sói cắn kết liễu, dấu lao thứ hai |
| Sói | Phục Săn | `druid_wolf_ambush` | `wolf-ambush.png` | `heroes/druid/hero.js` | Sói lao ra khỏi bụi |
| Độc | Độc Thâm | `druid_poison_deep` | `poison-deep.png` | `heroes/druid/hero.js` | Bình độc xanh đậm |
| Độc | Mầm Phục | `druid_poison_seed` | `poison-seed.png` | `heroes/druid/hero.js` | Hạt cây gai trong độc |

Không thay icon của thẻ khác cùng đang dùng tạm chung PNG. Chỉ thay trường `icon` của 15 ID trên. Chỉnh tầm Q/E và thanh HP dự báo không cần icon riêng.


## 30/12 · 6 lõi chung mới (chủ duyệt thử trên dev)

Icon PNG 192×192 nền trong suốt, đồng bộ hệ icon hiện tại. Mỗi ID dùng hình riêng; không thay icon cũ. SVG chỉnh sửa được lưu trong [passive-icon-source](passive-icon-source/).

| Tên | ID | PNG | Hình |
| --- | --- | --- | --- |
| Vũ Lực | `basic_focus` | `basic-focus.png` | Găng tay đấm, va chạm |
| Bạo Pháp | `spellcraft` | `spellcraft.png` | Tinh thể tím bốc lửa |
| Giáp Tiễn | `ranged_mail` | `ranged-mail.png` | Giáp xanh chặn mũi tên |
| Giáp Đao | `duel_mail` | `duel-mail.png` | Giáp đỏ và lưỡi kiếm |
| Hồi Đà | `battle_momentum` | `battle-momentum.png` | Vạch thể lực, mũi tên hồi và tia sét |
| Hồi sức nhanh | `quick_recovery` | `quick-recovery.png` | Trái tim xanh có dấu cộng, vệt tốc độ |

Chạy `python3 tools/sync_repo.py sync` và `python3 tools/qa/common-cores.py` (Python Playwright + Chromium) khi cập nhật. Ảnh PNG gốc nằm trong `design_docs/passive-icon-source`. Game dùng bản thu vừa 184×184, căn giữa trên nền trong suốt 192×192 ở `assets/passives`. SVG trong thư mục nguồn là bản cũ.
