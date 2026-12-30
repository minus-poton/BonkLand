# BonkLand · Đấu trường FFA trên dev

## 30/12 · Sáu lõi chung, thử nghiệm dev — chủ duyệt 18:42 ICT

Baseline `bf558f668109dfe990d1cc90593586cd0d4d4251`. Thêm Vũ Lực +22% đòn thường, Bạo Pháp +18% Q/E (không Jackpot), Giáp Tiễn/Giáp Đao -28% damage trực tiếp tương ứng, Hồi Đà .75 vạch khi gây damage trực tiếp không hạ gục và thiếu ≥.75 vạch (CD5s), Hồi sức nhanh 4.5% HP/s ngoài giao tranh (giữ 5s/70%). Ba nhóm loại trừ: Sắc bén/Vũ Lực/Bạo Pháp, Da dày/Giáp Tiễn/Giáp Đao, Thoắt ẩn/Hồi Đà. Cơ chế ba thẻ, năm ô, Druid cấp 3 và chỉ số gốc giữ nguyên. 22 lõi chung, sáu icon PNG riêng và source SVG trong design_docs. Bot đánh giá tác dụng lõi mới, không đổi luật bot hay base stat.

Trước duyệt: 36 trận FFA mô phỏng đủ 360s, 10 bot; 12 baseline đối chứng 12 bản cuối cùng seed, class-first, top3 tỷ trọng lựa chọn 26,2% → 18,3%. Đây không phải cân bằng PvP đã xác nhận. Kiểm native Chromium bằng `python3 tools/qa/common-cores.py`, 441 ca bao gồm 304 điều kiện loại trừ, chọn thẻ thật, icon và HUD, không lỗi trang. Sync mô tả và hash script bằng `python3 tools/sync_repo.py sync`. Chỉ tích hợp dev/PvE; không tự ghép main hoặc bật Online trước kiểm đối chứng multiplayer và duyệt phát hành.

## 30/12 · Xạ thủ giữ khoảng cách và bắn trả

Nền dev 5101e78. Chỉ chỉnh cách bot di chuyển, chọn đòn, né, dùng E Jackpot và hướng bắn Penetrator. Không đổi chỉ số tướng, luật của người chơi hay mã Online. Chạy từ gốc với Node.js.

- `node tools/qa/bot15/decisions.cjs` và `node tools/qa/bot15/ffa-bots.cjs spec` kiểm quyết định, bắn trả, bom gần địch hoặc tường, hồi máu Jackpot, lõi Lancerlong và ba nhánh Druid.
- `node tools/qa/bot15/ffa-bots.cjs range` thử mỗi xạ thủ với Jungle Front, Kawakami, Lancerlong, Dark Slasher trên sân trống. Mỗi cặp dùng 12 seed, khoảng cách ban đầu 154–308, 30 bước mỗi giây, tối đa 60 giây, dừng khi có người bị hạ. Để đối chứng, dùng cùng tệp QA với bot.js và combat.js từ 5101e78.
- Thắng/thua/hết giờ trước và sau. Penetrator 2/39/7 → 9/25/14. Jackpot 2/35/11 → 3/32/13. Tiêu Dao 2/35/11 → 8/22/18. Tổng đòn thường bắt đầu lúc rút 0 → 145. Số lần chết còn ít nhất một thanh thể lực 49 → 19, kể cả đang bị khống chế. Không suy ra hiệu quả né chỉ từ số thanh còn lại.
- Chạy FFA 15 bot đủ 360 giây với seed 11, 42, 83. Chưa tái lập bộ thử 11.056 trận, chưa đánh giá FPS trình duyệt hay người thật. Jackpot vẫn cần theo dõi.

## 30/12 · Nhử đòn, giao tranh nhiều bên và phối hợp lõi

Nền dev df93ad0. Chỉ thay hành vi bot và phiên bản tải bot.js, cập nhật thiết kế và kiểm thử. Không thay Online, Worker, chỉ số, hình hoặc tiếng. Trí nhớ nằm trong trận. Khi nhiều địch ở gần, tăng độ trễ và sai số ngắm.

Chạy Node.js từ gốc với tools/qa/bot15/decisions.cjs và tools/qa/bot15/ffa-bots.cjs spec. Kiểm tra nhớ đòn, lùi chéo, phản công có độ trễ, hết hạn trí nhớ, ưu tiên kết liễu, bỏ mục tiêu không còn trong nhóm, và hai cách chọn chiêu Jungle Front. Ba lần chạy ffa-bots.cjs với seed 11, 42, 83 đủ 360 giây, 15 bot và một người đứng yên. Ghi nhận 11 lần bắt đầu nhử, 2 lần chuyển sang ưu tiên phản công và 129 lần nhận diện cơ hội tranh chấp. Không suy ra số đòn trúng hoặc FPS từ những số đếm này. Chưa đấu thử với người thật.

## 30/12 · Truy đuổi và thoát hiểm của bot

Nền dev 86d84f1. Bot dùng mẫu trễ để đón đường, ghi nhớ xu hướng lướt ngắn hạn, cân nhắc áp lực thay cho ngưỡng máu 38% và xét thứ hạng cuối trận. Giữ nguyên luật người chơi, Online và tài nguyên. Không thu thập dữ liệu người chơi.

Chạy Node.js từ gốc với tools/qa/bot15/decisions.cjs và tools/qa/bot15/ffa-bots.cjs spec. Nạp thêm logic Jackpot, kiểm riêng khiên di động của Jackpot và kiểm khiên cố định trên các tướng còn lại. Thử 30 seed mỗi ca với Jungle Front trên đất trống. Địch còn 20% máu chạy thẳng 120 đơn vị mỗi giây, xuất phát cách 310. Trúng ít nhất một đòn trong 3 giây ở 2 lượt, trong 4 giây ở 27 lượt. Ở cự ly 210, cả 30 lượt trúng trong 3 giây. Mô phỏng truy đuổi áp sát giữ khoảng cách 95 trong 3 giây tại 37% và 39% máu. Đây là thử nghiệm hành vi, chưa đo FPS trình duyệt hay thử người thật và kết nối lại.

## 30/12 · Chuột, vật thể, chuỗi mạng và AI giao tranh — duyệt phát hành

Nền dev `f179af7`. Chủ duyệt chuỗi nhanh 10 giây; bấm đúng pixel hình địch nhìn thấy thì quy về tâm va chạm một lần, không bám theo địch; bấm đất giữ hướng tự do. Chuột dùng nghịch đảo đúng camera/rung/resize. Bom thường chạm thì bật lên và rơi tại chỗ sau 0,85 s, bán kính nhận đòn ban đầu 48; chỉ đánh trúng góc đòn thật mới bay đúng hướng đánh, 330 đv/s trong 0,65 s, bán kính đang bay 15; giữ 40 sát thương và Hải Tặc. Tán cây nhận sát thương theo hình, quả cộng hồi máu thực, bom xét kích thước mục tiêu, chuối chỉ phát tiếng đáp khi hất thành công; chờ ảnh đồ trước trận, có dự phòng tải lỗi. Căn chỉ báo Gấu Q và hình đạn Hải Tặc theo đường va chạm thật, không đổi chỉ số tướng. Bot cân nhắc bỏ nhặt đồ để đánh khi khỏe, áp sát lúc sơ hở, lướt tiếp khi ít máu bị dí; giữ thể lực, khống chế, đường thoát và sai số người thường.

Đối chứng đòn/chiêu native: cận 264/264, xa 288/288, chiêu 90/90 và 108/108, kiểm không bám 34/34 + 5/5, quan sát chuột/tường/tầm, kiếm vật phẩm 8/8; góc quét bom 329/329, bom mới 116/116 + 8/8 click; tung thẳng tại chỗ đạt 5 mẫu hình. Chuỗi 10s 26/26. Áp lực bot 36 ca số tử trận 16→4, tử trận còn thể lực 16→0; 44/44 kiểm điều kiện lướt; hai FFA 120s ×10 người tổng đòn/chiêu 274→292, chết khi rút còn thể lực 6→2, không tọa độ/thể lực bất hợp lệ. Các số FFA là mô phỏng có điều kiện, không phải winrate/hardware FPS. Không thay luật Poker Bích và bom Hải Tặc rơi khi chết khi chưa có chốt riêng. `decisions.cjs` synthetic cũ lỗi mốc 38 trên cả nền và bản mới, không làm giả kỳ vọng. Chủ chốt phát hành 06:01 ICT; chưa kiểm Windows của chủ.

## 30/12 · Sửa âm báo hạ gục

Nền `dc525c4`. Ba tệp giọng Double Kill, Triple Kill, Rampage hiện hữu được tải lúc mở âm thanh bằng thao tác hợp lệ, thử lại tối đa một lần khi thất bại. Thông báo không có giọng riêng giữ âm báo sẵn có; không ngắt giọng trước đang chạy. Các hạ gục trùng thời điểm vẫn gộp, hạ gục khác thời điểm trong cửa 125ms vẫn có âm báo ngắn. Không thêm hoặc sao chép giọng mới, không thay luật hạ gục/chuỗi. Kiểm actual engine 13/13 và Chromium native bốn mạng, Triple không bị ngắt; không thử phần tối ưu tải ảnh khác.

## 30/12 · Bản thử vật phẩm V3 — CHƯA PHÁT HÀNH

Trên nền thử 10 người V2, chủ duyệt đúng bốn chỉ số: bom thường tốc120 thay45 đv/s, giữ 40/80 và redirect/Pirate; Kiếm15% HP tối đa thay10%; chuối110×kích thước địch thay80, giữ 0.8s/25s; bình tăng tốc25%/4s thay30%/5s (Thợ săn nấm thời lượng5s). Bot dùng khiên khi bị ép và hạ khiên khi có cơ hội, tướng tầm xa cân nhắc nấm khổng lồ khi có cửa bắn, tránh tự sát vì bom nếu yếu/không thể đổi hướng. Không đổi luật vật phẩm khác, chưa thêm nhận diện bụi di động. Chặn Khiên của chiêu xoay phát hiệu ứng đúng một lần mỗi vòng/đích, không đổi kiểm sát thương khi hạ hoặc xoay khiên; Q Lưu Ảnh Trảm trúng khiên chính diện dừng lướt tại tiếp xúc, đẩy lùi một lần, không gây sát thương sau chặn. 22/22 spin và 45/45 Q đối chứng bốn tần số đạt. 41/41 A/B vật phẩm, 224 tình huống AI và 288 kiểm AI cũ.

## 30/12 · Thử nghiệm FFA 10 người — CHƯA DUYỆT PHÁT HÀNH

Nền `1fe1166`. 10 đấu sĩ trên map 86×58, bo cuối 24×16, giữ 6 phút và 0–15 cấp; tướng có thể trùng theo túi ngẫu nhiên của bot. XP sát thương 50% cộng phần lẻ, +40 khi hạ, mất 15% tổng XP tối đa một cấp sau khi trừ dự phòng; nấm +25% nếu kém trung vị 2 cấp, cộng với kỹ năng hiện hành. Mật độ tài nguyên gần cũ, 2 nấm bổ sung mỗi .7s; ưu tiên nấm ngoài nguy hiểm, hồi sinh ưu tiên khoảng cách và an toàn, giữ inv1.2s. Bot tránh chênh lệch cấp/HP thực tế khi bất lợi, không né theo KDA. Không chỉnh art, VFX, âm thanh, luật xếp hạng hay chỉ số tướng.

Bản v1 2 seed×360s: 52/52 hồi sinh hợp lệ, khoảng cách địch trung vị 535→885; chết tiếp trước hồi cấp 15.7→4.9%; farm XP 51.7→65.3%; giao tranh/đấu sĩ giảm 12.1%; số cặp kiểm tra giảm 62.5%; thời gian VM giảm ~34.5%, không phải FPS. Lượt Chromium Full 1200×800 10 người hiện đủ, không lỗi; hiệu năng có dao động cloud, không kiểm máy người dùng. Kiểm luật 30/30 +45 biên XP/80 hồi sinh; kiểm chéo 38 nhóm; 120 tình huống Top1/KDA và 48 xung quanh giao tranh. Bản thử cuối ít nhân vật đạt cấp 15 hơn, không kết luận cân bằng từng tướng.

V2 tinh chỉnh bot sau phản hồi chủ: dùng ước lượng máu theo nhóm 10%, sát thương theo nhóm 5 từ cấp/class nhìn thấy và mức tự tin riêng ổn định; không dùng lõi ẩn, không né theo KDA, không tăng phản xạ. 272 tình huống mỗi bản; cấp 1 gặp cấp 7 đầy máu số chủ động đánh 1/16→5/16, ngang cấp và kết liễu giữ nguyên; 96 tình huống nhóm và 120 cặp KDA, 288 kiểm AI cũ đạt. Hai seed thực thi 360s v2: giao tranh/đấu sĩ/phút 4.287 (gốc4.900, v1 4.306), farm XP 69.5%, 53/53 hồi sinh hợp lệ, trung vị khoảng cách địch836, 32/41 hồi cấp (gốc62/89), chết tiếp3/41 (gốc14/89), hồi cấp trung vị13.42s, 3/18 bot cuối cấp15. Thời gian sau hồi sinh đến đợt sát thương tiếp theo trung bình16.19s (gốc11.92; chỉ đối tượng có giao tranh, 6/53 bị kiểm duyệt bởi chết/hết trận); khoảng giữa đợt gộp trong1s 13.64s (gốc11.99). Chromium v2 smoke actual gameplay không báo lỗi, không có đo FPS phần v2.

## 30/12 · Sửa lỗi hướng hoạt ảnh vượt vòng tròn

Trên nền `827909d`, chỉ chuẩn hóa chỉ số hướng về 0–7 tại render chung, Hải Tặc và VFX Ninja; không chuẩn hóa góc vật lý hoặc sửa hành vi chiến đấu. Chromium FFA: 721/721 hướng/trạng thái đạt (bản gốc 636/721, tái hiện đúng lỗi undefined is not iterable). Kiểm chéo 1.118/1.118 tình huống và 49.536/49.536 hướng tương đương qua nhiều vòng. Không đổi tài sản, kỹ năng, chỉ số hoặc hiệu năng dự kiến.

## 30/12 · Bot ứng biến và tận dụng địa hình

Trên nền `107c3928`, bot có xu hướng riêng, cân nhắc giao tranh, nối đòn, dùng đồ và chọn lõi trong tối đa ba lựa chọn. Bám mục tiêu nhìn thấy bằng mẫu ngắm trễ, giới hạn góc xoay và phản ứng né. Bot có thể chờ khi hóa bụi, đánh dò ô cỏ hoặc tránh ô nghi có địch, chạy vòng đá, nhử heo rồi né ngang, đánh Vua Nấm và tranh nhặt. Giữ nguyên chỉ số, luật chiến đấu, tài nguyên hình và âm thanh.

Đã chạy `decisions.cjs` và `ffa-bots.cjs spec` theo [hướng dẫn QA](../tools/qa/bot15/README.md). Qua 288 kiểm tra khiên và bùa, các ca chiến thuật và thử nhịp 30/60/120 bước mỗi giây. Trong mẫu kiểm thử, bot nhận vị trí ngắm đầu tiên sau 208–358 ms. Năm trận FFA 360 giây với 15 bot và người chơi đứng yên, seed 11, 42, 83, 101, 147, ghi nhận 17 đòn đánh dò bụi và 3 lần bắt đầu nhử heo. Ca riêng xác nhận heo húc trúng đối thủ và không trúng bot nhử.

Node.js kiểm tra cú pháp 49 script của trang và hai tệp kiểm thử. `.vacp/check.py test` báo thiếu 7 tệp âm thanh và một tệp ghi nguồn tại bản cục bộ. Cả 8 có trên GitHub, khớp mã blob của baseline. Baseline cũ còn chênh với dev, không cập nhật hash phê duyệt. Chưa kiểm tra hiển thị, FPS hay độ khó khi đấu với người thật trong trình duyệt.

## 30/12 · Quyết định giao tranh của bot

Ưu tiên hồi phục, thoát hiểm, kết liễu và giữ mục tiêu theo mức rủi ro. Bỏ thời gian chờ cố định khi quan sát giao tranh và khoảng ngắt rút lui bắt buộc. Giữ cơ chế phục kích của bùa biến hình. Không đổi chỉ số hay kỹ năng tướng.

Chạy `node tools/qa/bot15/decisions.cjs` từ gốc để kiểm tra quyết định qua nhiều tình huống. Bài thử dùng bot, tường và kiểm tra đường đi thật, mô phỏng các dịch vụ đấu trường và hành động. Chưa kiểm chứng nhịp trận 16 người trên trình duyệt. Giữ baseline cũ.

## 30/12 · Tìm đường và va chạm

Dùng lại bộ đệm tìm đường theo lượt, giữ thứ tự duyệt và giới hạn 240 ô. Kiểm tra va chạm chỉ xét mỗi ô góc một lần. Giữ khoảng cách lấy mẫu đường đánh 12 px và biên 18 px.

Từ gốc dự án chạy `node tools/qa/bot15/spatial.cjs /path/to/old/src/engine` với thư mục engine của 41f922d0. Trên Node 24.24.0, kết quả trùng 10.000 đường đi và 200.000 phép kiểm tra. Trung vị 11 lượt, mỗi lượt 1.000 truy vấn, tìm đường 9,064 → 2,637 ms và đường đánh 0,689 → 0,368 ms. Chưa đo FPS trình duyệt. Kiểm cú pháp 49 script đạt. Bản sao cục bộ thiếu 8 tệp âm thanh và ghi nguồn, đã đối chiếu đủ 8 mã Git trên dev với baseline. Giữ nguyên baseline cũ.

## Hải Tặc · Đấu sĩ

[Hồ sơ tướng](../heroes/pirate/spec.md). Chọn ở sảnh chung, FFA, bot và đối thủ luyện tập. Chạy `tools/qa/pirate.py` với máy chủ cục bộ. Giữ nguyên baseline cũ.

## 27/12 · Cảm ứng và bố cục màn hình hẹp (Minus)

[Báo cáo](evidence/minus-touch/REPORT.md): dùng joystick 360°, kéo hướng đánh/Q/E/Đồ, lướt, giữ BXH. Kiểm 40/40 Chromium ở 4 khung cảm ứng và PC; không đổi luật hoặc art. Chưa kiểm thiết bị thật.

## 27/12 · Tối ưu bản ghép VFX 15 lõi và Druid Độc

[Báo cáo cục bộ](evidence/fx-perf/REPORT.md). Dùng lại ảnh, bảng hạng và nhãn, gom thao tác vẽ hạt, điều chỉnh kích thước bộ đệm theo màn hình khi tiết kiệm. Đã thử cảnh 16 nhân vật và boss trên Chromium. Chưa đẩy GitHub.

## 27/12 · Bài tập tùy chọn (Minus)

[Báo cáo](evidence/minus-practice/REPORT.md). Chọn đối thủ thật theo tướng/nhánh, 1 hoặc 8, cấp hai bên và AI ngay trong Luyện tập. Duyệt lõi hợp lệ theo trang, giữ chọn thật; FFA không đổi. Kiểm 37/37 Chromium sau ghép Độc/Chảy Máu và nhạc. Không đổi combat, art, VFX hoặc âm thanh.


## 27/12 · Chọn tướng và hướng phát triển (Minus)

[Báo cáo](evidence/minus-hero-guide/REPORT.md). Xem trước ba nhánh Druid ở sảnh bằng dữ liệu và art hiện hành; chỉ chọn nhánh thật ở cấp 3. Lối đánh, lõi riêng và mục tiêu FFA rõ hơn. Kiểm 38/38 trên Chromium, không đổi gameplay, âm thanh, VFX hoặc các bài kiểm cũ.

## 27/12 · Đường định vị và thân Vua Nấm

[Báo cáo](evidence/cis-guideboss/REPORT.md). Bỏ đường định vị chiêu thừa, giữ hiệu ứng thật và vòng tầm; thêm va chạm vật lý thân Vua Nấm sống, giữ vùng trúng đòn thân/mũ. 76/76 độc lập; kiểm native R4 và 4 trận chiến thuật đạt.


## 27/12 · Lõi nâng cấp đợt 15 đã được chủ duyệt

[Bản kiểm](evidence/cis-core15/REPORT.md), [kiểm độc lập cuối](evidence/cis-core15/FINAL-INDEPENDENT.md), [hướng dẫn ghép icon](../design_docs/APPROVED_CORE_ICONS.md). 15 lõi, tầm Druid Độc Q/E 300, Gấu Q 260, thanh HP dự báo đỏ/xanh. Chỉ phạm vi được duyệt; các đề xuất khác không nhập game. Không có thay asset hình hoặc âm thanh. Hai lỗi phát hiện qua kiểm chéo (chạm đồng thời giữa bước ở 30/90Hz, hai ô Tiếp Tế tràn màn hình thấp) được sửa; thêm bảo vệ tàng hình của Mầm Phục và mép bo Hồi Trảm.


## 27/12 · Swarm R4

[Báo cáo và bằng chứng](evidence/cis-r4/REPORT.md): sửa input repeat/đóng mở màn hình, Phục kích nối lướt, thời điểm hết miễn đòn/khiên, đạn mép tầm, heo/tường, AI mép bo và nhận biết địch, dấu bom và cache VFX/cull. Giữ luật/chỉ số, ghép trên nền `56aa237` gồm VFX Sói mới. Xem log kiểm tích hợp, không tuyên bố không còn lỗi/Windows/human PvP.

## 27/12 · Xung đột UniKey với Backspace lướt

Chủ xác nhận UniKey khi giữ W/A/D. [Kiểm thử](evidence/cis-unikey/REPORT.md): bỏ Backspace khỏi phím lướt mặc định và migrate mẫu cũ; giữ phím tùy chỉnh thực sự, Space/Shift/L/Num3. 3/3 tái hiện cũ, 40/40 ca bản mới và 19/19 UI. Không đổi luật lướt; chưa kiểm UniKey thật trên Windows.

## 27/12 · Ngắm theo hình tướng và kiểm giữ A

[Báo cáo](evidence/cis-bow-aim/REPORT.md): Pen nhận điểm chuột chạm sprite đúng chân tướng, không đổi va chạm hay luật; giữ VFX/audio mới của 50fe561. 439/439 geometry và 19/19 kiểm native. Giữ A mặc định không lướt tại các fixture và web; không tự đổi binding. Cache key render/combat mới.

## 27/12 · Tải mới VFX cung trên trình duyệt

Sau ảnh chủ dự án vẫn thấy chỉ báo hướng ở client, đổi query phiên bản riêng render.js để tránh cache cũ. Mã render và toàn bộ gameplay giữ nguyên bản 09fb470. Kiểm entry Chromium 1.394/1.394 ca cung; không thay tầm thật.

## 27/12 · Vòng tròn tầm đánh Penetrator

Chủ dự án xác nhận tầm cung phải là vòng tròn quanh chân, không phải quỹ đạo. [Bản sửa và kiểm thử](evidence/cis-bow-circle/REPORT.md): 1.394/1.394 ca cung, giữ đường bay/va chạm hiện hữu; chỉ báo đường ngắm trong checkpoint cũ là lịch sử và đã được thay thế.

## 27/12 · Tối ưu dựng hình trên dev

- Giữ tối đa 256 khung sprite dùng gần đây theo ảnh, vùng cắt và hiệu ứng sáng. Dùng lại canvas theo thứ tự vào, xóa liên kết khi khôi phục ngữ cảnh. Chuẩn bị ảnh đấu sĩ song song với sân sau khi giải mã ảnh nền cần thiết.
- Khi tạm dừng, xóa trạng thái giữ phím cả sau khi xử lý xong lệnh cũ đang chờ.
- Mặc định Tự động nếu chưa chọn chất lượng. Tôn trọng lựa chọn Đầy đủ và Tiết kiệm đã lưu. Chỉ giảm hạt trang trí.
- Chạy `python3 tools/qa/bot15/smooth.py` bằng Playwright Chromium, có thể truyền đường dẫn thư mục bản cũ làm đối số. Dùng biến BONK_CHROMIUM để chọn trình duyệt. Đo ở 1280×800, hiệu ứng Đầy đủ, bỏ 15 khung đầu, lấy 120 khoảng giữa các khung, mỗi khung một bước 1/60 giây. Mỗi mảng thời gian ghi trung vị, p95 và lớn nhất theo ms.
- Một lượt so với 615eaeef trên Chromium headless. Đi trên sân trống 35,0 → 52,6 FPS, p95 54,8 → 31,5 ms. Đặt 16 đấu sĩ vào bo cuối 11,6 → 28,8 FPS, p95 197,9 → 67,2 ms. Cả hai lượt còn ít nhất 13 đấu sĩ. Một lượt khác trên bản trước khi sửa tạm dừng đạt 19,5 FPS ở cảnh đông. Kết quả phụ thuộc máy và diễn biến trận, chưa đại diện cho cả trận 6 phút trên PC.

## 27/12 · Thử cân bằng Độc I, Thịnh Nộ và Thợ săn nấm

Mốc gốc 3349ffd. Cả ba phương án đều áp dụng hồi máu theo vòng và tích lũy XP lẻ. [Dữ liệu đối chứng](evidence/balance-180/poison.json) ghi đội hình, vị trí ban đầu và kết quả của bot Độc. Mỗi mốc có ba trận 360 giây, 15 bot và một người đứng yên. Dùng các seed 10991, 85108 và 159225. Gán nhánh theo thứ tự Druid trong nhóm bot, luân phiên Sói, Gấu, Độc với độ lệch bằng phần dư của seed chia 3.

| Tầm | Lượt Độc | Hạ gục | Chết | Hỗ trợ | Hạng trung bình |
| --- | ---: | ---: | ---: | ---: | ---: |
| 160 | 4 | 20 | 42 | 31 | 11,75 |
| 180 | 4 | 19 | 41 | 25 | 12 |
| 190 | 4 | 11 | 29 | 24 | 12,5 |

Chọn thử 180 để giữ cả ba đòn trong tầm trói 186,67. Các tổng trên chưa cho thấy hạng tốt hơn. Mẫu nhỏ và diễn biến có thể phân kỳ ngay sau khi chọn nhánh. Cần kiểm tra thêm với người thật.

## 27/12 · Tách nguyên nhân thắng và sửa VFX Pen

[Báo cáo](evidence/cis-upgrade-cause/REPORT.md): đối chứng nâng cấp chung, riêng, kết hợp và bộ Q/E; chỉ chỉnh chỉ báo/đường tên/VFX Pen đúng va chạm hiện hữu. 1.147/1.147 kiểm cung và 17/17 nhóm hồi quy; không đổi Class, kỹ năng hoặc quy tắc. [Các thẻ độc quyền đề xuất](evidence/cis-upgrade-cause/EXCLUSIVE-PROPOSALS.md) chưa duyệt/chưa ghép.

## 27/12 · Chuẩn hóa Class trước cân bằng tướng

[Báo cáo thử A/B/D/E](evidence/cis-class-first/REPORT.md): không ứng viên nào cải thiện toàn diện, chưa đổi thông số thật. Tách `CLASS_BASE_STATS` và sai biệt hero/form; payload tướng trước/sau trùng khớp, 16/16 nhóm Chromium đạt, không đổi bộ hồi quy. Không phá luật hoặc phát hành. Số thắng trong các bảng là trận logic bot, không phải tỷ lệ thắng người.

## 27/12 · Sửa lỗi Cis R3

Bản sửa trên nền `1adc83232ff73406cec3108ed3bd9b5dffb904e6`. [Báo cáo, hạn chế và hồ sơ kiểm](evidence/cis-r3-fix/REPORT.md), [hồi quy mới](evidence/cis-r3-fix/regression.jsonl), [9 nhóm gốc](evidence/cis-r3-fix/native.jsonl), [trận thật 360 giây](evidence/cis-r3-fix/real-play.json). Kết quả 9/9 nhóm gốc, 1.168 xác nhận mới, 58,36 FPS Chromium Linux, không lỗi JS trong các ca đã chạy; chơi lại đạt. Chủ dự án xác nhận vụ nổ bom xuyên tường, tính đủ các đòn hợp lệ thật sự đồng thời, mỗi lần chết chỉ tính mạng cho đòn kết liễu. Giữ nguyên chỉ số và roster; không tuyên bố Windows/human/PvP online hoặc cân bằng class đã hoàn tất. Các checkpoint cũ bên dưới thuộc phiên bản trước.

Mốc kiểm thử [8549ee8](https://github.com/minus-poton/BonkLand/commit/8549ee8570171a1d3a0ccd95094aaabbcb2e6f46) đã có nội dung đấu trường và thay đổi chiến thuật bot. Xem [luật chơi](../design_docs/GAME_DESIGN.md), [kiến trúc](ARCHITECTURE.md) và [lệnh chạy lại](../tools/qa/bot15/README.md).

[Nhật ký Chromium](evidence/dev-8549ee8/qa.jsonl) ghi nhận 9/9 nhóm đạt, 28/28 ca giao tranh, 43 ca đấu trường và không có lỗi trình duyệt được ghi nhận. Trận 360 giây dùng đồng hồ mô phỏng. Kết quả không đo FPS, chất lượng âm thanh hoặc độ cân bằng với người thật. Tình huống ba đòn đồng thời nằm ngoài bộ mặc định.

Song cuồng tiễn có 2 lượt bắn trong 5 giây và hồi chiêu 12 giây sau lượt thứ hai hoặc khi hết hạn. Khi đối chiếu lịch sử, dùng [bảng tướng hiện tại](../design_docs/ROSTER.md) cho thông số đang chạy.

## Lưu trữ · Kết quả dưới đây thuộc phiên bản trước

### dev · 20b4262

Mốc hợp nhất mã game là 20b4262162ea867c04f5e16216da2dfd797e8827. Dùng dev cho các sửa đổi tiếp theo. Không đưa trang đấu tập 1v1 cũ hoặc sprite 0.js đến 7.js vào bản chạy. Xem DECISIONS.md và lịch sử Git để đối chiếu.

Đã chạy python tools/sync_repo.py check, python3 -B .vacp/check.py test và python tools/qa/bot15/run.py với Chromium headless trên Linux. Xem [log kiểm thử](evidence/dev-20b4262/qa.jsonl). 8 nhóm đạt, gồm trận mô phỏng 360 giây và 24 ca giao tranh. Dùng thông số Song Tiễn trong heroes/penetrator/spec.md, lưu bản kiểm cũ tại tools/qa/bot15/combat-legacy-probe.js.

Các phép thử này chưa nghiệm thu tính công bằng khi ba đòn cùng chạm, chơi mạng hoặc cảm giác điều khiển thực tế. Giữ hàng đợi QA, không tự chuyển sang trạng thái accepted.

## 27/12 · Chảy Máu và Độc cộng dồn
Chủ duyệt mỗi lần gây hiệu ứng tạo lớp độc lập; Độc tăng gốc +1 mỗi nhịp, giữ 2% HP tối đa, thời lượng và dame trực tiếp. [Báo cáo và kiểm độc lập](evidence/cis-dot-stack/REPORT.md) tại runtime exact 0c7704a, 737/737 và 618/618 kiểm chéo, 8 FFA logic đủ 360s. Không đổi luật khác, không đánh giá cân bằng cuối từ mẫu bot.

## 27/12 · Huyết Lang mọi nguồn và sửa lỗi tái kiểm
Chủ xác nhận hút máu từ mọi nguồn sát thương do Sói gây (13:22 ICT) và tường chặn Q Jungle lẫn Chấn Động (13:25 ICT). Nền `8db36c0`, đời sau giữ art/VFX/audio và cấu hình Practice hiện hành. Huyết Lang 20% HP thực trừ, HUD báo số hồi thật; sửa mốc assist 10 giây, nhận lõi sai khi lag, vật phẩm Vua Nấm, góc tia, Q/Chấn Động. [Báo cáo](evidence/cis-wolf-fixes/REPORT.md) và kết quả kiểm. Không merge main/gh-pages/CI, không kết luận cân bằng người thật/Windows.

## 27/12 · Huyết Lang 70% riêng Chảy Máu
Chủ duyệt 13:47 ICT. 70% lượng HP thực trừ của từng tick Chảy Máu của Sói, mọi nguồn khác giữ 20%. [Báo cáo](evidence/cis-wolf70/REPORT.md): 3.299/3.299 tích hợp, hai FFA 360s, chuột/phím Luyện tập xác minh combo 33/41,4 HP. Không đổi nguồn khác/roster/luật.

## 27/12 · Jungle E không tự lao
13:54 ICT chủ duyệt bỏ tự lao theo chuột, điều khiển WASD ngay khi E kích hoạt. Giữ mọi chỉ số, xoay và bot, không chỉnh VFX. [Báo cáo](evidence/cis-jung-e-motion/REPORT.md): 2.009/2.009 tích hợp, 27/27 native và 11/11 kiểm chéo, một FFA 360s.

## 27/12 · Thiết Kỵ: bom, va chạm, tên
[Báo cáo](evidence/cis-thiet-ky/REPORT.md) · [E kiểm chéo](evidence/cis-thiet-ky/MOUNT-REVIEW.md). Runtime d563fd4: 4376/4376 hồi quy, 1153/1153 bom, 398/398 E kiểm chéo, FFA mô phỏng đủ 360s. Tên tướng Thiết Kỵ duyệt, giữ tên chiêu E và các tướng khác. Không sửa art/audio, không đổi thông số.


## 28/12 · Thiết Kỵ tăng Q/E và combo
[Kiểm thử và bằng chứng](evidence/cis-thiet-ky-buff/REPORT.md) từ `1fb14eed`: 90/90 ca Chromium Luyện tập. Đòn thường 18/19/26; Q 49 (57 Phá trận), E 28 mỗi mục tiêu, tối đa 3 hất tung mỗi lượt. Không đổi tướng khác, asset, âm thanh hoặc luật ngoài chỉ đạo.


## 28/12 · Thiết Kỵ hất tung liên tiếp, tăng tốc
[Kiểm thử mới](evidence/cis-thiet-ky-chain/REPORT.md) 120/120. E tối đa 3 lần hất tung riêng mỗi đối thủ nếu tiếp tục húc trúng, 28 sát thương một lần, ngựa phi 380 thay 320. Phá trận nhát cuối Q 28, đủ 63. Đòn thường 18/19/26, Q thường 49. Thay bản giới hạn 3 mục tiêu cũ.


## 28/12 · Thiết Kỵ Q5 / E420
[Kiểm thử](evidence/cis-thiet-ky-q5-e420/REPORT.md) 182/182, không page error. Q 5×14=70, Phá trận84, tầm120,15 đv; E delay0,35s, 420 đv, hồi16/13s, gọi tiếng contact mỗi lần húc hợp lệ. Giữ combo18/19/26, sát thương E28 và đếm hất tung mỗi địch 3.


## 28/12 · 5 lõi Gấu/Sói
[Bằng chứng](evidence/cis-druid-five-cores/REPORT.md) 120/120 Chromium. Dậm Choáng 1,5s tổng, Phục Săn 350, Săn Đuổi reset E trực tiếp, Mùi Máu +15% /360, Bám Vách tới sát tường đá đúng va chạm. Giữ Thiết Kỵ ở 90c8320b và các tướng/lõi khác.


## 28/12 · Liên Hoàn
[Kiểm thử](evidence/cis-lienhoan/REPORT.md) 270/270 thực Chromium. +12% tốc đánh thường, đòn3 kéo tối đa36 đv, no +20% dame, giữ Q/E. Các lõi Gấu/Sói 7332e922 và Thiết Kỵ 90c8320b đã kiểm trước.


## 28/12 · Phục Săn tầm hiện và phản ứng nhanh
[Kiểm thử](evidence/cis-phuc-san-range/REPORT.md) 57/57, vòng350 khi có lõi trong bụi thật, lựa chọn cấp6, Lao Cắn720 đv/s và nhịp cắn nhanh hơn.


## 28/12 · Thiết Kỵ E lái hướng và húc10
[Kiểm thử](evidence/cis-lancer-steer/REPORT.md) 100/100. Húc hợp lệ mỗi lần10 (tối đa3 mỗi địch), đẩy bên trái/phải không kéo dọc. WASD đổi hướng dần240°/s, nhả giữ hướng cuối; 420/16s/.35 chờ giữ nguyên.


## 28/12 · Sửa vòng kiểm swarm, giữ chuột đánh và hit-and-run
[Kiểm thử](evidence/cis-swarm-hold/REPORT.md) từ exact 8a51bff: sửa nhịp đánh chạy/click, giữ chuột trái, Liên Hoàn từ đòn tiếp, FFA khóa AI, HUD ngoài sân, Tái Kích hiện gốc/thực và Thiết Kỵ AI điều hướng E qua tầm nhìn hợp lệ. Giữ luật combat, XP, art/âm thanh; 3 FFA đủ 360s mô phỏng, 6 seed đo XP 27s, chưa đổi cân bằng.

## 28/12 · Gấu, Thiết Kỵ, Nấm, Chuối và Sói
[Kiểm thử](evidence/cis-bear-lancer-items/REPORT.md) từ exact e4008e85: 776/776 ca Chromium và nhấn chuột phải thật, 3 FFA mô phỏng 360s/16 người, không page error. Gấu Q390; tầm đòn 90,78–97,9; Thiết Kỵ Q không bị ngắt vẫn chịu dame, E hất1,14s; Nấm ô chứa +15% dame trực tiếp trong3s; chuối80; Sói E200/350 có vòng khi sẵn sàng. Không đổi art/audio, XP/boss.

## 30/12 · Cis — ứng viên sửa AI và combat (CHƯA ĐẨY WEB)
Base dev `4d0fec33ceb16884a9279f2eb20b4795619b450d`, giữ nguyên chỉ số tướng, luật XP, hình ảnh và âm thanh. Sửa đòn Gấu Q khóa tự di chuyển/đánh trong stun; bảo hộ dash/hồi sinh trước hất Nấm Khổng Lồ; phân thời điểm tiếp xúc Sword Q theo luật đòn đồng thời; Kawakami Q tính từng beat boss; Poker Tép mất ẩn khi chịu sát thương thật và giải chậm, Bích chặn thân Vua Nấm, Cơ đang bắn phá ngụy trang. Bot có quyết định áp sát/đổi đường khi truy đuổi, phòng thủ theo mối đe dọa thực, nhận biết độ rộng đạn, Hải Tặc tìm bom, di chuyển khi Tiêu Dao Q/E được phép và chạy qua nấm liên tục. Bỏ quét khoảng cách dư thừa; đối chứng CPU-only một seed 360s đồng nhất 12/12 hash, không có claim FPS. Kiểm riêng 938/938 combat,117/117 nhịp,172 ca Sword,41/41 vật phẩm/Poker,35/35 AI; bộ spec 288/288. Bản ghép 2 trận FFA đủ360s,130/130 hồi sinh hợp lệ, 124/124 lựa chọn lõi hợp lệ, không trạng thái bất thường; 18 ca Chromium Q/E và 6 ca tường,4 tuyến nấm,2 lượt UI thật không lỗi trang. 3 tuyến nấm đối chứng 76/78/57→0/0/0 khung đứng khi còn nấm, XP không đổi. Chưa đo FPS Windows, không khẳng định hết lỗi; 2 probe Lancer lịch sử không đạt đã tồn tại nguyên trạng ở base, không tự thay luật. Bản ghép và báo cáo nằm ở gói bàn giao riêng, không merge/publish.

## 30/12 · Cis — chỉnh vị trí theo tầm đánh và dấu hiệu ra chiêu (CHƯA ĐẨY WEB)
Ứng viên tích lũy tiếp trên bản sửa 4d0fec33, không phải patch chồng lên bản thử d7bd2. Bot cận chiến cân nhắc tầm đòn đối thủ và khả năng đánh trả trước khi lao vào đòn đang ra; tướng có tầm bắn dài hơn tận dụng khoảng cách khi hồi đòn, giữ hành vi kiting đã kiểm chứng trong nhóm khác. Chỉ dùng đối thủ lộ diện và tín hiệu ra đòn hợp lệ, giữ phản ứng 205–355ms cộng bước cập nhật/sai số. Không đổi chỉ số, không đọc cooldown ẩn của địch. 144 ca đòn báo trước 71→8 lần tự bước vào sát thương không phản công; 48/48 ca ít máu rút lui an toàn, 288/288 guard/disguise đạt. 12 duel có kịch bản cùng seed giữ nguyên sát thương/kết quả, không có vị trí sai hay đứng đơ; cung dài vs Druid tầm ngắn khoảng cách TB 186→234 và220→226, nhưng không chứng minh an toàn với mọi chiêu. Bỏ bản thử lùi quá thường xuyên do gây thua thêm. Giữ thử nghiệm nhỏ và không diễn giải kết quả thành cân bằng tướng hoặc FPS. Không push.

## 30/12 · Cis — cổng phát hành bản tổng hợp trên dev
Chủ duyệt đẩy sau kiểm thử; base `4d0fec33`. Bổ sung guard `if(!sfxReady())return` ở sfxWolfTear: đánh đổi hướng bom khi WebAudio chưa mở/treo/tắt tiếng không còn làm ngắt trận; không đổi nội dung âm thanh hoặc vật lý bom. Tái hiện crash cũ do createBuffer null; actual cold fixture exact release và 4 chế độ Chromium (cold/null, muted, âm lượng0, ready) đều chuyển bom đúng, không ngoại lệ. Hai FFA360s với đúng guard chứng minh 115/115 respawn,126/126 lựa chọn lõi, không tọa độ/số bất thường; 8 cờ đứng yên đều được phân loại giữ khiên/chờ bám lại. Native combat tích hợp 568/568 +172/172 Sword, Bear20/20, Ninja16/16 và giant/Poker đạt. Browser Chromium actual entry đủ16 nhân vật/10 hero, ảnh đã decode; bắn đầu trúng cây, accelerated330→360 900 bước/180 lần draw, không mất context/lỗi trang, end/replay hoạt động. Không kiểm FPS máy chủ. Tối ưu CPU đã loại quét khoảng cách dư thừa (CPU-only seed10991 360s 10,008,892→0, 12/12 hash và rank giống); thử 60s seed10991 đảo thứ tự A/B trên cloud: wall trung bình4.81→4.28s, CPU quá trình8.13→7.52s, AI và diễn biến khác nên không suy ra tốc độ FPS. Không giảm chất lượng art hoặc đổi thống kê. Hạn chế: không thể chứng minh mọi lỗi đã hết, chưa có Windows FPS; không thay luật/nhánh main. 
Hai probe Thiết Kỵ cũ dùng thông số hành trình/HP/hướng điều khiển đã lỗi thời; fixture hiện hành dựa trên lancerTravel và heading di chuyển, HP5, không chướng ngại giả: 60/60 PASS (joust đối xứng và ±1ms giao tranh, 30/60/90/120/144Hz/đảo thứ tự), không sửa mã Thiết Kỵ. 
