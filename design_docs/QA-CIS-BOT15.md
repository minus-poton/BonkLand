# BonkLand · Đấu trường FFA trên dev

Mốc kiểm thử [8549ee8](https://github.com/minus-poton/BonkLand/commit/8549ee8570171a1d3a0ccd95094aaabbcb2e6f46) đã có nội dung đấu trường và thay đổi chiến thuật bot. Xem [luật chơi](../design_docs/GAME_DESIGN.md), [kiến trúc](../.vacp/ARCHITECTURE.md) và [lệnh chạy lại](../tools/qa/bot15/README.md).

[Nhật ký Chromium](../.vacp/evidence/dev-8549ee8/qa.jsonl) ghi nhận 9/9 nhóm đạt, 28/28 ca giao tranh, 43 ca đấu trường và không có lỗi trình duyệt được ghi nhận. Trận 360 giây dùng đồng hồ mô phỏng. Kết quả không đo FPS, chất lượng âm thanh hoặc độ cân bằng với người thật. Tình huống ba đòn đồng thời nằm ngoài bộ mặc định.

Song cuồng tiễn có 2 lượt bắn trong 5 giây và hồi chiêu 12 giây sau lượt thứ hai hoặc khi hết hạn. Khi đối chiếu lịch sử, dùng [bảng tướng hiện tại](../design_docs/ROSTER.md) cho thông số đang chạy.

## Lưu trữ · Kết quả dưới đây thuộc phiên bản trước

### Checkpoint cân bằng 15 bot

Ngày 26/12/2026, xây tiếp trên `Test-plan-1` tại `a82be24445850ba096179975310ff87d226d5e1a` (Druid đã có dạng Gấu/Sói). Chỉ là bản thử và bàn giao mã; không phát hành, không ghi main/develop/gh-pages, không bật CI. Giữ nguyên chỉ số, tài sản hình ảnh và kỹ năng đã duyệt.

## Thay đổi

- FFA 15 bot + 1 người chơi, ngẫu nhiên theo túi trộn từ bốn tướng hiện có: Jungle Front, Dark Slasher, Penetrator và Druid. Tỷ lệ 3–4 bot mỗi tướng, không có trận đồng loạt một tướng; Druid tự chọn nhánh hợp lệ, giữ nhánh sau chết. Luyện tập vẫn dùng 8 bot.
- 108 × 72 ô, tức 8.640 × 5.760 đơn vị (7,2 × 7,2 khung nhìn thay cho 8 × 8); diện tích mở giảm 19%, mật độ nấm giữ xấp xỉ cũ, 518 nấm và khoảng 62 vật phẩm ban đầu. Bo thu ở giây 120–300, cuối trận vẫn 30 × 20 ô. Trận vẫn đúng 360 giây thực.
- AI tìm đường có giới hạn tính toán, đổi mục tiêu khi không tiếp cận được, cân đối tìm nấm, hồi máu, tăng tốc, đánh, rút lui và né đòn/đạn quan sát được. Sử dụng tầm, kỹ năng, tốc độ hợp lệ của từng tướng/dạng; không được bám vào đấu sĩ ẩn trong cỏ hoặc sau tường. Cấp 15 vẫn tuần tra. Không cấp bot sát thương, thể lực hoặc hồi chiêu ngoài luật.
- Sửa hồi sinh bị dồn quanh người chơi; chọn ngẫu nhiên ô hợp lệ trong bo, không chồng người hoặc xuất hiện ngay trên bẫy/bom. Bảo hộ ban đầu 1,2 giây áp dụng đồng đều cho 16 đấu sĩ FFA (không còn hai slot khác biệt kế thừa từ đấu đôi).
- Sửa lỗi nâng cấp từ XP độc/chảy máu khi chết có thể hồi máu ngay trước lịch hồi sinh. Sói Lao Cắn chạm theo bán kính va chạm thật, không hụt do FPS hoặc kích thước. Gấu không tự lao về người ẩn trong bụi; đòn đánh vô tình chạm đúng hình học vẫn giữ nguyên.
- HUD đúng 16 đấu sĩ, minimap vừa nền, bảng hòa nhiều đấu sĩ không cắt tên, KDA không che minimap cửa sổ nhỏ. Tăng phiên bản cache cho các script engine đổi trong bản này.

## Kiểm thử

Chromium 158.0.8127.0 headless, Linux cloud, Canvas 1.200 × 800; không phải máy Windows/GPU của chủ dự án.

| Phạm vi | Kết quả |
|---|---|
| Map A/B 8 cặp hạt giống, 15 bot + người AFK | Đòn trúng bình quân 0–120 / 120–300 / 300–360 giây: 113/325/304 trên 120×80; 165/375/288 trên 108×72. Tần suất giao tranh đầu tăng 46%, cuối không tăng. Kết nối 512 trạng thái: 100%; 4.800 lượt xuất phát, 30.000 lượt hồi sinh không chồng người, rơi vào tường hoặc trên bẫy/bom. |
| Cân bằng hồi sinh | Với người chơi ở tâm, tỷ lệ điểm hồi sinh cũ ở vòng 350–850px quanh người chơi 96,45% đầu trận và 99,95% giữa trận. Mẫu chọn ngẫu nhiên mới 3,57% và 8,85%; cuối trận 46,38% do bo nhỏ tự nhiên. |
| Bể tướng | 56 đội hình Chromium, 840 lần bot lên cấp/chết/hồi sinh, tất cả có đủ 4 tướng và profile riêng. 600 bot × nhiều vòng cấp 1–15 trong Node, 90.302 điều kiện đạt; kiểm tra nhánh Druid giữ đúng. |
| AI | Kiểm thử thực trên trang: 5 ô vòng tường không xuyên; ẩn cỏ mất khóa; tránh bẫy; hồi máu trước nấm khi cần; Sói máu thấp rút lui không quay lại dùng Lao Cắn; né 24/40 đường đạn thử bằng thể lực hợp lệ; cấp tối đa có tuần tra. Ba trận mô phỏng 360s, 130/136/111 mạng; 11/12/11 mạng trong 90s đầu, 77/80/65 trong 90s cuối. Đây là dữ liệu hành vi, không phải nghiệm thu cân bằng tướng hay độ vui. |
| Phá game độc lập | 8 trận mô phỏng đủ 360s mỗi trận, 874 hồi sinh hợp lệ, núp bụi, thả diều, dồn 16 người một chỗ, bám biên/tường, chỉ nhặt nấm. Không phát hiện lỗi JS, lọt tường hay ngoài bo trong các kiểm tra. |
| Combat | 24/24 ca Chromium; 10/10 Lao Cắn ở 30/60/90/120/144 Hz × hai kích thước; 5 kịch bản ép giao tranh 20–144 Hz có cả Gấu/Sói. Kiểm lại bằng runner tích hợp: 1.041 đòn trúng, 407 lần dùng kỹ năng, 54 nhịp sát thương kéo dài, 127 hồi sinh và 24 xử lý đồng thời; không sai bất biến kiểm tra. |
| UI | 118 ca chức năng Chromium: cả bốn tướng, menu, phím, reset, pause/blur, Druid biến hình, lựa chọn kỹ năng, 16-way tie, minimap; thêm 7/7 kiểm tra trận thật cuối. |
| Trận thời gian thực | 359,998s thực / 360s engine, 21.307 khung hình, 59,19 FPS, P50 16,7ms, P95 16,8ms, P99 33,3ms, độ trễ mô phỏng tối đa 16,6ms. 783 đợt thao tác phím/chuột/chiêu/lướt, 118 mạng, 122 lần chết (gồm môi trường), 64 hỗ trợ, có Gấu/Sói tự nhiên, bo cuối đúng, kết quả và R/menu hoạt động, không JS/HTTP error hoặc tọa độ không hợp lệ trong mẫu. |
| Kiểm cuối sau đổi cache | Runner tích hợp 8 nhóm PASS; `python3 tools/sync_repo.py check` PASS (4 hero, 18 JS, 32 PNG, không comment), `git diff --check` PASS. Các blob engine trong trận thời gian thực khớp; sau trận chỉ đổi chuỗi version cache HTML. |

Kết quả chi tiết: [runner](../tools/qa/bot15/README.md), [mô phỏng tích hợp](../tools/qa/bot15/evidence/final-accelerated.jsonl), [trận thời gian thực](../tools/qa/bot15/evidence/real-six-minutes.json). `.vacp/check.py test` vốn báo baseline index.html lệch ngay tại commit nguồn a82be244 vì baseline thuộc develop cũ; không tự đổi lịch sử baseline chỉ để biến báo lỗi thành đạt.

## Một trường hợp chờ chủ dự án quyết định (chưa sửa luật)

Trong fixture ba đấu sĩ ra đòn cận chiến đúng cùng thời điểm, mỗi người trúng người kế tiếp theo vòng tròn và đều còn tầm, thứ tự duyệt mảng có thể làm mất một đòn (HP [122,122,140] hoặc hoán vị). Hai người cùng đánh mục tiêu 100 HP, 18 sát thương/đòn, hiện có thể chỉ trừ 18 thay cho 36; nếu mỗi người trúng cùng một mục tiêu chết thì quyền mạng, XP và khống chế cần quy tắc rõ. Ca hai đòn trước/sau vẫn xử lý đòn sớm trước. Không sửa luật tổng quát khi chưa được duyệt. Tài liệu [ca tái hiện](../tools/qa/bot15/evidence/simultaneous-observation.jsonl) giữ nguyên bằng chứng; thử bằng `python3 tools/qa/bot15/run.py simultaneous-observation`.

Bản thử map/AI không có lỗi mới được xác định sau các vòng trên, nhưng không được diễn giải là toàn bộ game đã hết lỗi. Không nghiệm thu tương tác ba đòn cùng lúc hay luật rộng hơn giữa đạn, độc và đòn cận chiến.
