# BonkLand · kiểm độc lập 15 lõi, bản sửa giao diện

Exact d5218ab03ed7156ffd760cf0fdcd8bce86c8fe69, tree e3b8333ac14ee8cdf494ddb74cd1553ee2f3b7fe. 10-core base e131115, 15-core trước sửa UI 2323cf0. So delta runtime 2323cf0→d5218ab: chỉ CSS responsive ô đồ đôi, nhãn Dùng/Hủy, cache key. Không đổi cơ chế. [Diff](runtime-diff-2323cf0-d5218ab.patch). Mã nguồn detached sạch; Chromium Linux qua entry index.html, không Windows/human PvP.

**2621/2621 kiểm native độc lập đạt**, không JS/HTTP. Phạm vi chức năng, card, dự báo DoT, giao diện và ba chuột phải thật. Không gộp các kiểm đợt cũ vào số này; mọi log bên dưới đúng SHA.

| Nhóm | Đạt | Log |
|---|---:|---|
| cards15 | 337/337 | [cards15-exact-d5218ab.json](cards15-exact-d5218ab.json) |
| break-interactions | 143/143 | [break-interactions-exact-d5218ab.json](break-interactions-exact-d5218ab.json) |
| supply-interactions | 384/384 | [supply-interactions-exact-d5218ab.json](supply-interactions-exact-d5218ab.json) |
| terrain-cores | 91/91 | [terrain-cores-exact-d5218ab.json](terrain-cores-exact-d5218ab.json) |
| dot-forecast | 585/585 | [dot-forecast-exact-d5218ab.json](dot-forecast-exact-d5218ab.json) |
| prior core-moves | 181/181 | [prior-core-moves-exact-d5218ab-old.json](prior-core-moves-exact-d5218ab-old.json) |
| prior small-magnet | 673/673 | [prior-small-magnet-exact-d5218ab-old.json](prior-small-magnet-exact-d5218ab-old.json) |
| prior small-plunder | 169/169 | [prior-small-plunder-exact-d5218ab-old.json](prior-small-plunder-exact-d5218ab-old.json) |
| prior seed-order | 15/15 | [prior-seed-order-exact-d5218ab-old.json](prior-seed-order-exact-d5218ab-old.json) |
| prior seed-hidden | 18/18 | [prior-seed-hidden-exact-d5218ab-old.json](prior-seed-hidden-exact-d5218ab-old.json) |
| prior pickup-route | 4/4 | [prior-pickup-route-exact-d5218ab-old.json](prior-pickup-route-exact-d5218ab-old.json) |
| pocket UI | 21/21 | [pocket-ui-exact-d5218ab.json](pocket-ui-exact-d5218ab.json) |

## Kết luận
- 40 thẻ đúng 35 trước +5 bổ sung. 21.256 pool hợp lệ xác minh, 256 bot lên 5 mốc thực; các tầm Druid Q/E300, Gấu Q260, Wolf E160 base cùng 300 conditional giữ đúng. Không có lõi đề xuất nhưng chưa duyệt.
- Phá Khiên, Phá Thể Lực và Đoạt Bảo phối hợp đúng trên đòn cơ bản 3, không cho một lượt tên xuyên khiên đã phá; TL lẻ và 0, overhead khi thực proc, không proc Q/E. Tiếp Tế FIFO hai đồ; cả người và bot, chết rơi đúng hai, C12 rơi ô đầu và C6 nhặt vào ô trống theo delay .4s; magnet/giant tự kích.
- Chấn Động đúng sector (bao gồm Rung Chuyển/KDA), giảm 30% tốc đi bộ, không thêm sát thương, không cộng nhiều vùng, 2s. Sói E300 chỉ khi bắt đầu ô bụi thật, tường chặn, snapshot qua việc ra bụi giữa lượt; lượt Săn Đuổi thêm sau ra bụi về đúng160.
- Forecast đỏ bleed, xanh lá độc; trần HP, tick thực và giới hạn 360s, owner chết; CSS gradient và đoạn Canvas thật. Không đổi HP, không lộ thanh HP/forecast đối thủ ẩn. Mầm Phục không lộ trước tick thật; đầu vào/hồi quy của 10 lõi trước cũng đạt.
- C15 UI đã sửa: 21/21 ở 9 viewport cả khi nghỉ và khi khiên giơ (1280×800/720,960×540,900×500,800×500/451,721×451,700×451,390×844), cách mép arena ít nhất7,64px, không đè Q/E, không cắt chữ; ba chuột phải: bật khiên, hạ khiên giữ kiếm, bấm lại dùng kiếm.

## Hồ sơ lỗi đã khép lại
- 2323cf0: 2.600/2.600 chức năng đạt nhưng viewport 7/12; reserve chạy ra khỏi arena ở 900×500 (+13,75px), 800×451 (+36,25px),721×451(+26,06px), chữ Chuột phải cắt ở 700×451 và 390×844. Sau fix media/nhãn d5218ab đủ 21/21 UI. [Raw cũ](pocket-ui-exact-2323cf0.json).
- Terrain fixture biên lúc đầu dùng <= trong khi Q thật kiểm <; sửa oracle theo cùng phép đo/tính tầm Q, không sửa kỳ vọng học lõi/hiệu ứng. 85/91→91/91 trên 2323cf0, d5218ab 91/91. [Raw cũ](terrain-cores-exact-2323cf0.json).

## Chạy lại
BONK_QA_SOURCE=/tmp/bonk-core-review-d521 python run.py <mode> exact-d5218ab. Baseline e131115 native lưu kèm. Nhóm prior có tiền tố prior- ở tên script; dùng tên đó khi chạy. BONK_QA_SOURCE=... BONK_QA_LABEL=... python pocket-ui.py đo layout và click thật. Không đổi code để tạo fixture; không dùng kết quả này kết luận cân bằng người thật hoặc FPS.
