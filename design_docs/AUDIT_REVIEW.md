# BonkLand · Các điểm cần chủ dự án duyệt

Đối chiếu nhánh `dev` ở `c09a8b2` ngày 29/12/2026. Bản tối ưu giữ nguyên chỉ số, công thức, số bot và thời lượng trận. Các giá trị dưới đây mô tả mã đang chạy. Chúng chưa thay thế quyết định thiết kế của chủ dự án.

## Luật chơi

| Hạng mục | Bản đang chạy | Điểm cần chốt |
| --- | --- | --- |
| Gấu Q | [Khai báo kỹ năng](../heroes/druid/hero.js) đặt tầm 520 | [CANON](../.vacp/CANON.md) ghi 390. Chọn tầm chính thức trước khi đổi mã hoặc tài liệu. |
| XP khi chết | [Hàm spill](../src/engine/world.js) dùng `ceil(lost / 8)` làm tổng mệnh giá nấm. Ở cấp nhận XP thường, nấm cho gấp đôi mệnh giá. Ví dụ mất 9 XP có thể tạo nấm cho 4 XP. | Xác nhận tỷ lệ rơi, cách làm tròn khi XP lẻ và thứ tự trừ XP dự phòng. CANON nói trả toàn bộ, thiết kế nói một phần tư. |
| Druid | [Tướng và nhánh Độc](../heroes/druid/hero.js) có tầm đánh 190 và 210. E có sát thương cơ bản 20. | Bài kiểm đấu trường dùng 160 và 180. Bài kiểm giao tranh dùng 18 cho E. Xác nhận giá trị chuẩn của cả ba trước khi cập nhật kỳ vọng. |
| Penetrator | [Chỉ số](../src/heroes/registry.js) gồm 80 HP và tầm thường 260. [Q](../heroes/penetrator/hero.js) có tầm 285. [Tốc tên](../src/skills/projectiles.js) là 830 trước nâng cấp. Mũi thứ hai cùng loạt trúng cùng mục tiêu gây 50% sát thương. | Tài liệu cũ ghi 82 HP, tầm thường 285 và tốc tên 950. Bài kiểm hai tên yêu cầu cả hai gây đủ sát thương. |
| Xếp hạng | [compareFighters](../src/engine/state.js) xếp theo số mạng trước, sau đó so KDA. | Xác nhận tiêu chí chính, thứ tự phá hòa và trường hợp đồng hạng. |
| Hải Tặc | [Điều kiện dùng bom](../src/engine/combat.js) chỉ cho E dùng bom ở ô chính khi đang hồi. [Xử lý rơi đồ](../src/engine/arena.js) loại bom khỏi đồ rơi. | Xác nhận ngoại lệ giữ, rơi và cướp theo loại vật phẩm và theo từng ô trước khi sửa. |

## Cách đọc kết quả QA

- Bộ [combat](../tools/qa/bot15/combat-probe.js) còn hai ca cần duyệt, `single-target projectile poison` và `parallel volley both arrows strike`. Cả hai đã lỗi tại mốc gốc.
- Bộ [giao tranh đồng thời](../tools/qa/bot15/cis-simultaneous-probe.js) đạt 198/288 ở cả hai bản. Trong 5 tình huống × 6 thứ tự × 3 tốc độ, HP của Penetrator là 80 so với 82 trong bài kiểm, hoặc còn 64 so với 66 sau khi nhận đòn. Kết quả trước và sau trùng nhau. Cần chốt HP chuẩn trước khi cập nhật bài kiểm.
- Bộ [arena](../tools/qa/bot15/arena-probe.js) từng dừng ở sát thủ đánh Vua Nấm trong 42 bước. Sau khi tách số ngẫu nhiên, lần chạy mới đi qua ca này và dừng ở `base druid range`. Không coi đây là bằng chứng AI luôn đánh được boss trong 42 bước. Các ca phía sau điểm dừng chưa được xác nhận bằng lượt chạy này.
- [VACP](../.vacp/check.py) báo riêng mọi tệp lệch, tệp thiếu và script ngoài [baseline](../.vacp/baseline.json). `REVIEW` vẫn trả mã lỗi. Chỉ cập nhật baseline sau khi điều phối duyệt nội dung thay đổi. Không dùng kết quả kiểm cú pháp thay cho kết quả chạy game.
- Để tái kiểm, chạy `python3 -B tools/qa/audit.py --full`. Dùng `python3 -B tools/qa/media.py manifest.json` để xuất SHA-256 của từng tệp media đã đọc. Chọn tên mới cho mỗi lần xuất.
