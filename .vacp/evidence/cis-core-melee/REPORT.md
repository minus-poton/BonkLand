# Lõi riêng Gấu / Sói đã duyệt — kiểm bản riêng
Nền 81c6334257bd5e7fc795193a3a9a2a5f9f5774b9, tree c73ae50990cadef1abaf3ff2a33c6eb75c971656, đã chứa R4 4aa4b07 và Foley mới. Chỉ G2/S1/S2; không chỉnh Class, Q/E cơ bản, giáp, damage, luật thắng hoặc audio. Chưa đẩy lên repo.

- Bám Vách: lõi Gấu từ cấp 6. Q gặp tường đá trước địch, khiên hoặc neutral contact kéo Gấu tới tối đa 80 đv trong .25s. Bo/hết tầm không bám. Dừng trước tường/bo, thân địch và neutral; quét ray từng góc chân theo collision game, giao hình tròn/capsule. Không inv, không hoàn CD, không kéo thêm thân địch. Lưu token chiêu gốc, bị đánh gián đoạn/death/root/stun/dùng hành động khác hủy kéo. Dây dùng lại drawBearHook hiện có; không sửa asset, không dựng VFX mới. Bot chỉ thử khi thoát chạy, không còn đủ stamina, có threat nhìn thấy, hướng thoát có tường nằm tiếp và khoảng dịch chuyển đáng kể giúp xa threat.
- Chảy Máu: ID lưu dừng ở druid_bleed_1, tên bỏ số I, loại II/III khỏi pool. Với thẻ, 3→5 tick, mỗi tick 3, không cộng dồn/tự hút máu/đổi source. Kỹ năng Lao Cắn và đòn thứ 3 cùng hưởng.
- Mùi Máu: lõi Sói độc lập từ cấp 6. +8% tốc chạy nếu đi về phía địch đang có bleed do mình, thấy được, trong 240 đv và đường thông, góc chạy ≤45°. Không cộng nhiều địch. Không ảnh hưởng lướt hay Lao Cắn. MoveSpeed nhận hướng di chuyển thực khi đi bộ; có ở người/bot. Không tạo thông tin về đối thủ ẩn. Dùng icon có sẵn.
- Tài liệu Druid và mô tả thẻ được cập nhật. ROSTER/hash baseline chung do người ghép đồng bộ sau khi kết hợp Druid Độc.

## Kiểm exact source bản riêng
Chromium Linux headless tải trang thật, vào Luyện tập, dựng fixture kiểm thời gian chiến đấu qua stepMatch, 30/60/120FPS; bổ sung browser phím/chuột thật, không Windows/human PvP. [90/90 điều kiện](targeted.json): logic pool nhánh/cấp và bỏ thẻ cũ; trường hợp tường xa/gần/hụt/bo/địch/khiên/ngắt/root/phía sau; bleed thực đủ 3/5 ticks trên combo/E và cấp6/9/15; mùi máu đúng chủ/đường đi/ẩn/biên/tắt, kiểm vị trí người đi. Lượt đầu 6 fixture không phù hợp vì chồng thân lên tường/bo; sửa điểm xuất phát hợp lệ, giữ nguyên kỳ vọng. [5/5 UI thật](live.json): Bấm thẻ Hóa Gấu/Bám Vách, di chuyển chuột nhắm tường và Q phím; đo dịch 79,999px, inv 0, vị trí an toàn, Q vẫn CD; vào Sói, bấm Mùi Máu, giữ D thực đạt 181,44 đv/s =168×1,08. Không lỗi JS.
[R4 hồi quy](regression.jsonl): 80/80 Bear +218/218 combat matrix +180/180 inv +875/875 ranged boundary. Không đổi fixture hồi quy. Chưa có trận 6 phút full-kit tính trên bản tích hợp (root đang thực hiện sau ghép).

Lệnh tại repo:
    BONK_CHROMIUM=/path/chromium python tools/qa/bot15/core-melee.py
    BONK_CHROMIUM=/path/chromium python tools/qa/bot15/core-melee-live.py
    BONK_CHROMIUM=/path/chromium python tools/qa/bot15/r4-native.py r4-combat-bear r4-combat-matrix r4-combat-inv r4-ranged-boundary

Đặt BONK_MELEE_SCREENSHOT nếu cần lưu ảnh lúc bám. Đây là hoạt ảnh dây hiện có, không asset/VFX mới để phát hành. Chưa có bộ mẫu VFX của chủ trong máy thử. Không thay ảnh, không xuất video.
