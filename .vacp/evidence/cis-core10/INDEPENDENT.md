# Kiểm độc lập 10 lõi Bonus BonkLand

Base 81c6334257bd5e7fc795193a3a9a2a5f9f5774b9; exact final 3f852ab5d7b7dabeb987892b55c06150a3a8e677, tree 0d10e90a8568c94b95bae5cfbeb99f5fd160085f. Chromium 158.0.8127.0 Linux, Playwright mở index.html qua HTTP, bấm FFA và Chơi. Các fixture dùng logic thật của trang; không phải PvP/Windows/người thật, không đo FPS. Không ghi checkout nguồn cuối.

**Tổng 1404/1404 nhóm/bước kiểm native đạt; không JS/HTTP error.**

| Phạm vi | Kết quả | Log |
|---|---:|---|
| Registry, 35 lõi đúng 10 thay đổi được duyệt; 10.364 pool trạng thái reachable, 256 bot tự học, menu, học trùng, chết vẫn giữ; cả 3 tầm được duyệt đúng, Class và toàn bộ bộ chiêu/lõi cũ khác nguyên vẹn (Độc I chỉ thêm trường số tick 1 tương đương cũ) | 344/344 | [cards-exact-3f852ab.json](cards-exact-3f852ab.json) |
| Bám Vách/Chảy Máu/Mùi Máu/Độc Thâm/Mầm Phục; tường/bo/thân/giáp/né/gián đoạn, 3/5 bleed, 4/6 độc, 240 và hướng chạy, hạt thật | 181/181 | [core-moves-exact-3f852ab.json](core-moves-exact-3f852ab.json) |
| C6: 4 hero/form × nấm, đùi gà, bình tăng tốc, quả, 6 loại đồ rơi, biên +20, tường, KDA/giant, bo/XP15, đầy HP/ô đồ, bom/cọc/bẫy, biến hình, chết/restart | 673/673 | [small-magnet-exact-3f852ab.json](small-magnet-exact-3f852ab.json) |
| C6 × C12: combo 3 melee/Pen lấy rơi đúng bốn loại đồ, delay 0,4s, +20 direct, Nam châm lớn kéo thay vì nhặt trực tiếp, không trùng vật phẩm | 169/169 | [small-plunder-exact-3f852ab.json](small-plunder-exact-3f852ab.json) |
| Hạt độc: 30/60/120, đảo thứ tự index, người đến sớm nhất trong bước thực; trước arming; thu bo 37→38; thường thứ 3 không gieo | 15/15 | [seed-order-exact-3f852ab.json](seed-order-exact-3f852ab.json) |
| Đo nhặt theo đường đi kiểm soát; nấm nhỏ cố định bên cạnh tuyến đi, không suy toàn trận | 4/4 | [pickup-route-exact-3f852ab.json](pickup-route-exact-3f852ab.json) |
| Không hiện hiệu ứng độc từ Mầm Phục khi địch vẫn trong bụi/biến hình trước tick thật; visible control; 30/60/120, 285→277 tick đầu | 18/18 | [seed-hidden-exact-3f852ab-corrected.json](seed-hidden-exact-3f852ab-corrected.json) |

## C6 thí nghiệm cơ chế
100 nấm nhỏ tại độ lệch 0,25–80,25 đv cạnh đường đi thẳng cố định, Pen cấp6, không chạy vòng qua nấm. Không lõi 47 nấm/94XP; C6 72/144; Thợ săn nấm 47/117; cả hai 72/180. Sức mạnh nhặt của C6 thật nhưng phụ thuộc có đồ ở ngoài bán kính bình thường, không phải +53% XP mọi trận. Không kết luận cân bằng hoặc đề nghị chỉnh số nếu chưa đối chứng đầy đủ.

## Lịch sử fixture và giới hạn
- Phiên C6 ban đầu có một lỗi test tự gắn đầy ô trước lúc lấy danh sách cung cấp; sửa bước lấy reference, không đổi expected/nguồn. Test lại exact commit đạt 673/673.
- Tuyến farm ban đầu tại độ lệch đúng 58 gặp 2 tiếp điểm tiếp tuyến nằm giữa hai lần lấy mẫu; chuyển mẫu sang độ lệch 0,25 để kiểm tập hợp đi qua không nằm đúng tiếp tuyến, raw cũ vẫn lưu (không đổi độ rộng game).
- Hidden test phiên đầu có 16/18 đạt; hai control visible bị sai fixture do quay đồng hồ nhưng chưa reset statusFxAt, không có leak trước damage. Fixture sửa reset và sao chép metadata gồm các callback VFX, không đổi kỳ vọng hoặc code game; exact rerun 18/18. Trước tick: visible 2/3/3 callback, grass/disguise 0/0/0 ở mọi tần số. Sau >=1s, tick thật vẫn 8 HP; bùa biến hình hiện theo luật nhận damage cũ.
- J2/A3/S4 chỉ kiểm gate, lựa chọn và payload trong nhóm độc lập này. Các ca chức năng nâng cấp đó do tác giả và QA held_a phụ trách; không gộp điểm nhóm khác vào số 1404.

## Chạy lại
Mỗi nhóm: `BONK_APPROVED_STAGE=final BONK_QA_SOURCE=/tmp/bonk-core-review-exact BONK_CHROMIUM=/tmp/chromium python run.py <mode> <label>`. Dữ liệu baseline từ `base-cards.js` tại exact 81c6334, giữ file JSON baseline. Tham số BONK_QA_SOURCE có thể trỏ checkout khác đúng SHA. Không cần sửa mã nguồn hoặc cài flags vào game.
