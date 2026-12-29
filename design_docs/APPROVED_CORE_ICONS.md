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
