# BonkLand · Cân bằng Class trước khi chỉnh riêng tướng

Chủ dự án yêu cầu cân bằng chỉ số chung của Class trước rồi chỉnh từng nhân vật (27/12 02:10 ICT), đồng ý thử và so tỷ lệ thắng (02:16 ICT). Base chính xác: commit dev `22c843508f16f7b5e64d18bbc6653af2d2613a01`, tree `fa0cf223f56e2b621bdccc530a0f29e98d0c9c9e`.

## Phép thử

- Tách ba Class Frontliner/Assassin/Marksman; Gấu/Sói/Độc thuộc từng Class theo dạng. Bài basic-only loại kỹ năng tướng để xem HP, tốc, thể lực, reach, combo. Cặp điều khiển ở nhiều cấp, sân mở và góc tường cho thấy kết quả phụ thuộc chiến thuật, không bắt mọi kèo bằng 50/50. [Kiểm basic-only FFA](base-only-ffa.md), [1.576 kèo cận chiến](base-only-melee.md) và [1.440 kèo xạ thủ](base-only-ranged.md).
- Giao tranh đủ bộ chiêu, vật phẩm, nhánh Druid và nội tại: 16 trận FFA đối chứng cho base/A/D/E, 8 cho B. 15 bot + người AFK luân phiên các tướng, seed/đội hình/vị trí bắt đầu giống nhau. Chạy logic 360s/trận trong Chromium; không phải mẫu người thật, RNG phân kỳ. [Báo cáo đầy đủ](CLASS-TEST-REPORT.md), [dữ liệu 16](paired16.json), [dữ liệu 8](paired8.json), [4.320 duel có bộ chiêu](full-kit-ranged.md).

| 16 trận, số thắng | Jungle | Dark | Penetrator | Druid |
|---|---:|---:|---:|---:|
| Base | 5 | 2 | 8 | 1 |
| A | 9 | 2 | 3 | 2 |
| D | 6 | 1 | 7 | 2 |
| E | 3 | 2 | 10 | 1 |

A chuyển ưu thế sang Jungle, D giảm Top4 Dark 19→10/60, E tăng HP Assassin nhưng Pen thắng 10/16. B ở 8 trận làm Pen Top4 tăng từ 10 (A) lên 16/30, đòn E cuối cấp đạt 186 sát thương trong điều kiện đứng yên đủ tiếp xúc; không cứu Độc đủ. Không ứng viên nào được chốt. Độc và Gấu vẫn cần cân riêng sau khi đo đúng vai trò; không tăng cả Druid vì Sói đang tốt hơn.

## Bản tích hợp: cấu trúc Class, chưa áp số thử

Dùng `CLASS_BASE_STATS` và `classStats` chung, các tướng/dạng có giá trị bù trừ rõ trong `heroes/*/hero.js`. Mẫu tham chiếu là số của Jungle/Dark/Pen đang chơi; ngoại lệ Gấu, Sói, Độc giữ nguyên. Không đổi chỉ số, bộ chiêu, cách tính damage/HP, hành vi game, hình ảnh hoặc luật. Sau này có thể thử một tham số Class mà không sửa nhiều vị trí, rồi cân riêng tướng bằng bù trừ. [Đối chiếu payload toàn bộ](runtime-equality.json) digest trước/sau giống hệt (bao gồm mọi trường bộ đòn, kỹ năng, sprite và nội tại), [bằng chứng](template-proof.md). Kiểm cấu trúc/JS, sync roster và 16/16 nhóm Chromium đều đạt, gồm 9 nhóm gốc và 1.141 xác nhận gameplay R3. Không sửa các kỳ vọng số học của bản neutral. Không phát hành web chính.

[Ca đối chứng ngẫu nhiên](same-seed-control.json): cả ba lượt cùng seed có đội hình/vị trí đầu giống nhau và không lỗi; hai lần chạy lại trên chính source cũ cũng cho kết quả trận khác. Vì vậy chỉ coi phép đối chứng là cùng điều kiện khởi đầu, không hứa tái diễn kịch bản giống tuyệt đối. Số thắng của cấu trúc giữ nguyên payload không được diễn giải như thay đổi balance.

Lệnh thử lại: `BONK_CHROMIUM=/path/to/chromium python tools/qa/bot15/class-balance.py --variants base A B D E`. Các phương án A/B/D/E chỉ thay dữ liệu trong bộ fixture và khôi phục sau khi xong. Không nạp chúng vào game thật. Các script và báo cáo gốc giữ lại để phát triển tiếp.
