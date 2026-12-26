# Vì sao Pen thắng? Soát đúng 16 trận cũ và thử loại từng nâng cấp

**Nguồn:** BonkLand dev 6735d6e578b01f9e75a440a28b8c18356ca1082d, xác minh tree 7a475f8915e0d5922a16c2b9578e4c50e72210e2. Không sửa game, stats, AI, luật hay website. Các loại bỏ dưới đây là phương án thử trong trang Chromium riêng. Ưu tiên dữ liệu của chính 16 ván đã báo, không thay bằng tập kết quả khác.

## Chính 8 Pen vô địch
15 bot, một người AFK xoay đều, 60 lượt Pen điều khiển tự động qua 16 ván, 8 vô địch, 20 vào top 4. Chỉ 5/60 có Liên Hoàn Tiễn, 1/8 người vô địch có, và chỉ 1/20 top4 có. **Bảy chiến thắng kia chắc chắn không do nội tại này.** Kiểm code: mất cấp sau chết không xóa lựa chọn đã học; hợp của các snapshot mỗi phút khớp toàn bộ lựa chọn cuối trận 60/60. Người vô địch duy nhất có Liên Hoàn (seed 381576) đã hạ 8 và hạng 1 ở phút 4, lúc đầu tiên được thấy sở hữu nó; snapshot không xác định có học trước hay sau khi lên đầu.

Cả 8 người vô địch từng chạm cấp 15; 51/60 Pen từng lên 12. Trong 8 nhà vô địch: Sắc Bén 4, Da Dày 5, Sinh Lực 5, Giật Điện 3, Tái Kích 2. Trong tất cả 60: lần lượt 25/23/27/20/21. Số có không đều vì bot bốc ngẫu nhiên, ra nhiều lựa chọn nếu sống/kiếm XP tốt; không suy ra Da Dày hay Sinh Lực OP. Cùng cấp là điều kiện bắt buộc để kiểm sát thương.

## Nếu người chơi biết chọn đúng thì sao?
Luyện tập, mở vào game bản thật qua Chromium Linux, chọn bằng chooseSkill theo đúng mốc 3/6/9/12/15, hai bên bằng cấp. Không XP, nhặt đồ, boss xen vào; điều kiện khống chế chuẩn riêng của thử nghiệm, không phải ván FFA. Bốn địch cận chiến Jungle, Dark, Gấu, Sói; hai địa hình (hành lang/trống) × 3 khoảng cách ban đầu × 2 seed/thứ tự cập nhật, đối kháng dưới AI gốc hoặc cả hai cùng AI chiến thuật biết lùi/lướt. Còn kiểm kèo Pen–Độc ngoài các mẫu số dưới. 30 bước/s, kết thúc khi có hạ gục hoặc 30s; timeout không tính thắng. **4.320 đấu tay đôi, 176 cảnh kiểm sát thương/tầm, không lỗi JS và không ra ngoài vùng hợp lệ ở cuối.** Không phải 4.320 PvP người thật hay 4.320 mẫu ngẫu nhiên độc lập.

Ví dụ LV15: build Pen Sắc bén → Giật Điện → Nhẹ Bước → Liên Hoàn Tiễn → Tái Kích. Giữ thứ tự khác, chỉ đổi một lựa chọn sang Thợ Săn Nấm (không tác dụng trong thử nghiệm không nấm). Kết quả là thắng /48 trước bốn tướng cận chiến:

| LV15 | AI game | AI biết lùi/lướt |
|---|---:|---:|
| Đầy đủ |24|27|
| Không Liên Hoàn Tiễn |6|16|
| Không Sắc bén |18|23|
| Không Giật Điện |15|17|
| Không Nhẹ Bước |15|20|
| Không Tái Kích |21|25|

LV12 cùng điều kiện: đầy đủ 21/48 & 33/48; bỏ Liên Hoàn 7/48 & 16/48. LV15 dmg trung bình từ E khi có/bỏ Liên Hoàn 120,0/87,1 ở AI gốc và 139,3/95,5 ở AI chiến thuật. Mỗi ván kéo dài khác nhau; phép đo nguồn sát thương trên trận không phải DPS. Sát thương/khống chế/cơ động bổ trợ nhau; không cộng số wins để gán % công trạng.

**Điều khiển cố định kiểm cơ chế**: LV15 bắn E rồi hai đánh thường liên tiếp từ combo 1 ở đường trống, địch hợp lệ đứng yên. Mục tiêu đầu 285 HP (Jungle). Chỉ thay một nâng cấp:
- Không Liên Hoàn, có Sắc Bén: 116 lên mục tiêu đầu, 0 lên hai người đứng ngay sau. Có cả hai: 174/174/174, ba mục tiêu thẳng hàng, cùng tia, cách nhau 70. Một mục tiêu +50%, tổng 116→522 (4,5 lần) ở thế hàng thẳng lý tưởng, không phải bảo đảm trúng hay sát thương FFA trung bình. Có Liên Hoàn nhưng bỏ Sắc Bén: 156 mỗi người. Liên Hoàn vừa tăng số tên từ 2 lên 3, vừa cho xuyên; không cơ chế bí mật.
- Giật Điện + Tái Kích đưa hồi Q xuống 5,74s thay vì 7,38s chỉ có Tái Kích hoặc 7s chỉ có Giật Điện. Q đánh cùng 33 nếu giữ Sắc Bén; phần khác biệt của Giật là choáng 0,5s và có lại chiêu sớm, không phải tăng sát thương một phát.
- Druid Độc LV15, bắn E đúng một lần vào Jungle 285 HP: giữ Sắc Bén, sát thương vào ngay 20; Độc I/II/III gây lần lượt 32/40/48 sau 4/5/6 tick đủ. Hai ô nâng từ I lên III chỉ thêm 16 và phải trụ/chờ đủ lâu. Q+E không kéo thêm hệ số sát thương chủ động theo cấp như Q Pen. Độc III + Sắc Bén/Tái Kích thắng 0/48 stock và 2/48 chiến thuật vs cận chiến ở LV15; thay 2 slot Độc II/III bằng Da Dày/Sinh Lực 0/48 & 4/48 (không phải biến Druid thành tướng OP). Có thể để Độc III hữu dụng trong giao tranh dài hoặc lên kẻ nhiều máu chứ không suy rộng thành yếu mọi lúc.

## Ý nghĩa cân bằng
Không nerf class Marksman hay giảm tầm bằng chứng này: Liên Hoàn là điểm tăng mạnh có điều kiện, còn bộ cung bắn điện/đẩy lùi, tầm đánh thường và E hai tên hoạt động kể cả khi không có nó. Muốn xử lý nội tại, ưu tiên thử riêng lợi thế sáu mũi dồn một người so với khả năng xuyên hàng; không bỏ cả hai trước khi có owner quyết. Tách kỹ năng/AI/kinh tế khỏi chỉ số nền. Hạn chế: bot chọn nâng cấp ngẫu nhiên, test đấu tay đôi không nấm/đồ, chỉ 2 seed điều khiển/thế đấu; cần riêng người chơi biết ghép build, đấu tay đôi không đo được tất cả giá trị xếp hạng FFA.

Dữ liệu: `historical-pens.json`, `stationary.json`, `SUMMARY.json`, JSON từng build. `BONK_QA_SOURCE=/duong/dan/BonkLand BONK_CHROMIUM=/duong/dan/chromium python3 run.py probe marksman poison`, sau đó `python3 summary.py`; các script chỉ ghi trong thư mục bằng chứng. Thử nghiệm chủ động FFA theo bảng riêng sau khi đủ cặp seed.

## Combo hợp thật, không chỉ hai chỉ số cộng vào nhau

128 ca kiểm thứ tự đòn 1 hoặc đòn 3 × có/không lướt × có/không 4 nội tại ở cấp12,15. Bộ hợp lệ: Sắc Bén (lv3), Liên Hoàn (lv6), Phục Kích (lv9), Liên Hoàn Tiễn (lv12), Tái Kích (lv15). Để chuẩn bị đòn 3, bắn trượt hai lần ra phía ngược, lướt theo hướng tới mục tiêu, bật E rồi mới bắn. Tất cả dùng hàm hành động thật, trúng liên tục mục tiêu đứng yên có ít nhất 285 HP; không tính hai đòn chuẩn bị là sát thương trúng. LV15:

| Cấu hình và động tác | Click đầu | Click tiếp |
|---|---:|---:|
| Đủ nội tại nhưng bắt đầu ở đòn 1, không lướt |81|93|
| Đủ, giữ đòn 3, không lướt |147|81|
| Đủ, giữ đòn 3, lướt để bật Phục Kích |186|81|
| Giống hàng trên nhưng không Liên Hoàn Tiễn |124|54|
| Giữ đòn 3 và lướt nhưng không có cả bốn nội tại trên |74|48|

267 sát thương trong ~1,08s tính **từ sau** khi đã chuẩn bị 2 đòn và lướt. Giữ nguyên art/luật; Phục Kích chỉ nhân đòn đầu, nhưng cả ba mũi của đòn đó được lợi. Có thể né/đỡ, không hứa trúng đủ mũi; **0/8** Pen thắng cũ có cả bộ. `combo-matrix.json`, `combo-matrix.py`, `combo-probe.js`.

**Kiểm thêm qua thao tác thực:** mở Luyện tập, chọn Penetrator trên giao diện, chuẩn bị cấp/5 nội tại bằng lựa chọn hợp lệ và một Jungle 285 HP đứng yên. Dùng chuột + bàn phím của trình duyệt (2 click trượt → giữ D + Space → E → 2 click), không gọi trực tiếp attack/cast. Nhật ký nhận 62×3 rồi 27×3, HP 285→99→18. Đầu đòn 3 và kết thúc hai cụm sát thương phù hợp; mục tiêu không đỡ hay lướt. `input-combo.py`, `input-combo.json`.

**Đà đầu trận:** ở phút 2 của 16 ván ban đầu, 6/8 Pen cuối cùng vô địch đã trong Top4 và 4/8 đang hạng 1, TB cấp9,9, K/D 2,2/0,5. Các Pen không vô địch (n=52) lúc đó cấp7,3 và K/D 0,9/1,0. Đây là dấu hiệu đà có trước nhiều nâng cấp cuối, không xác định XP, địa hình, cơ hội lấy mạng hay chọn kỹ năng nào gây ra chênh lệch.

## Tắt riêng Q/E gốc của Pen: 64 FFA mới, 16 seed đủ 4 điều kiện

Cùng map, hero/tọa độ ban đầu 16/16 slot, cùng luật tiến triển và 15 bot; giữ mọi nâng cấp và buff khác tự do. 360 giây logic mỗi ván, 60 bước/s, bot thật FFA trong Chromium (tua nhanh, không đo FPS). Chỉ đánh dấu Q hoặc E riêng của Pen là ô không thể bấm trong tab thử, bot vẫn có thể bốc nâng cấp liên quan; đây là ước lượng tác động gói chiêu-in-game, không phải hiệu ứng thuần của một hệ số hay một đề xuất xóa chiêu. Vật phẩm/XP, đòn thường và tướng khác không sửa. Tính hạ gục theo hit thật làm HP về 0; độc/bleed của Druid không lẫn. 60 lượt Pen / điều kiện.

| Pen | Nhất riêng (+ đồng hạng 1) | Vào Top4 | Hạ / chết / hỗ trợ TB | Sát thương từ E / Q / thường |
|---|---:|---:|---:|---:|
| Bình thường | 4 (+1) | 19/60 | 7.88 / 6.07 / 5.65 | 35.6% / 10.3% / 53.1% |
| Không E | 2 (+0) | 8/60 | 6 / 7.15 / 5.93 | 0.0% / 12.2% / 86.3% |
| Không Q | 2 (+0) | 13/60 | 6.77 / 6.8 / 5.13 | 41.5% / 0.0% / 57.3% |
| Không cả hai | 1 (+0) | 13/60 | 6.2 / 7.28 / 4.97 | 0.0% / 0.0% / 98.7% |

Đối chứng đang bật: 473 mạng thật (= tổng phân loại); 127 kết liễu bằng tên E, 27 bằng Q, 318 bằng đòn thường ngoài E, 1 bằng vật phẩm. Sát thương từ E đã tách khỏi thường. Khi không có E tất cả counter E bằng 0, tương tự cho Q. Cùng seed ban đầu không cố ép RNG/diễn biến giống nhau sau khi hành vi khác. Số lần nhất của đối chứng mới không cần trùng 8 ở 16 ván trước: phải so trong **cùng đợt**.

- on/noE: trung bình chênh hạ gục mỗi Pen 1.922, ước lượng bootstrap 95% theo 16 seed [0.984, 2.781]. Seed tốt/ngang/xấu [13, 0, 3]. Chênh lượt vào Top4/trận 0.688, chênh lượt hạng nhất/trận 0.188 [-0.125, 0.5]. Khoảng chỉ mô tả nhiễu ở mẫu bot này, không suy ra người thật hay threshold nerf.
- on/noQ: trung bình chênh hạ gục mỗi Pen 1.176, ước lượng bootstrap 95% theo 16 seed [0.114, 2.275]. Seed tốt/ngang/xấu [9, 0, 7]. Chênh lượt vào Top4/trận 0.375, chênh lượt hạng nhất/trận 0.188 [-0.125, 0.5]. Khoảng chỉ mô tả nhiễu ở mẫu bot này, không suy ra người thật hay threshold nerf.
- on/neither: trung bình chênh hạ gục mỗi Pen 1.631, ước lượng bootstrap 95% theo 16 seed [0.527, 2.699]. Seed tốt/ngang/xấu [11, 2, 3]. Chênh lượt vào Top4/trận 0.375, chênh lượt hạng nhất/trận 0.25 [0, 0.5]. Khoảng chỉ mô tả nhiễu ở mẫu bot này, không suy ra người thật hay threshold nerf.

Bằng chứng trên template này cho biết E gốc giúp sát thương và cơ hội tranh hạng, trước khi tính riêng bộ Liên Hoàn có điều kiện. Q có giá trị khống chế và giữ khoảng cách, không phải cứ ít dame là vô ích. Không nên xóa Q/E hoặc nerf lớp dựa trên thử nghiệm loại bỏ toàn bộ chiêu. Nếu cần cân bằng, thử phương án nhỏ riêng cho lợi thế của E khi dồn cùng một mục tiêu, giữ khả năng xuyên; kiểm FFA, 1v1, phản ứng người chơi rồi mới quyết định.

Tái hiện: `ability-ffa.py --workers 2`, `ability-analysis.py`, `bootstrap.py`. Raw match-by-match nằm trong `ability-ffa/`, kết quả `ability-result.json`, `ability-paired-uncertainty.json`.
