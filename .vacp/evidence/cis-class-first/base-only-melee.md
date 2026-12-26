# BONKLAND — thử chỉ số nền theo class, không sửa game
Căn cứ bản thành phẩm cây Git fa0cf223f56e2b621bdccc530a0f29e98d0c9c9e (HEAD local ed19d569, root xác nhận nội dung tương ứng bản remote 22c8435). Chromium Linux thực, môi trường Luyện tập condition fixture; không có replay người thật. Chỉ sửa tạm bản sao hồ sơ tướng trong trang chạy, không sửa repo, skill, art, CI hay phát hành.

## Điều kiện
F = Frontliner, A = Assassin, M = Marksman.
- F: 125 HP, 8%/cấp, tốc 140, 3 thể lực, 4.5% dame/cấp, 17/21/26.
- A: 95 HP, 7%/cấp, tốc 165, 4 thể lực, 5.5% dame/cấp, 19/23/31.
- M: 85 HP, 6.5%/cấp, tốc 150, 2 thể lực, 6% dame/cấp, 13/15/20, range đạn 260.
- Dùng windup/hitbox/hoạt ảnh và combo thường hiện hành; Q/E không sử dụng, thẻ nâng cấp/XP/vật phẩm/Druid form/boss/hồi ngoài giao tranh bị loại khỏi phép so sánh. Chỉ hai đấu sĩ thực chiến, một dummy ngoài sân đã chết. Không đo FFA giành mạng/hỗ trợ. Không biến kết quả AI điều khiển theo luật đơn giản thành tỷ lệ thắng người.
- 1,576 lượt (984 + 592), 18 giây tối đa mỗi lượt, 60Hz, cấp 1/6/12/15, khoảng đầu 65/240/420px, đảo ghế, nhóm tường 320px. Native damage/order/knockback/regen stamina, không nạp thêm chiêu. Điều khiển press (đuổi/đánh) và smart (né khi thấy đòn tới, bắn/rút); lượt 2 thêm advance (lướt né chéo hướng tiếp cận), skirmish (xạ thủ vẫn bắn nếu cách ≥100, thay vì rút ở <150), khóa quyết định lướt 1,25s. Không dùng controller sản phẩm mặc định; đọc trạng thái trực tiếp, phản ứng nhanh hơn người. Các biến thể không phải điều chỉnh production.

## Chỉ số ra thực tế
| Cấp | F HP / combo | A HP / combo | M HP / combo |
|---|---|---|---|
| 1 | 125 / 64 | 95 / 73 | 85 / 48 |
| 6 | 175 / 79 | 128 / 93 | 113 / 63 |
| 12 | 235 / 95 | 168 / 117 | 146 / 80 |
| 15 | 265 / 104 | 188 / 130 | 162 / 89 |

Combo là cộng ba dame, không phải DPS thực hoặc bảo đảm ba đòn nối được. Tầm đòn cận chiến trước dịch chuyển 81,88–89px, range đạn 260 + vị trí phát từ vũ khí và bán kính người đích; không lấy 260 là khoảng cách tâm đối tâm chính xác. Cận chiến DPS lý thuyết không khống chế Lv1 F ~35,2, A~40,1; M~27,6. F chịu đòn tốt hơn, A có tốc 165, 4 thể lực và dame combo cao hơn (~14% Lv1/~25% Lv15), đổi bằng HP thấp. M đánh từ xa nhưng máu và điểm lướt thấp nhất.

## Quan sát từ bản đề xuất
Sân trống, mỗi cặp/kiểu điều khiển 24 lượt (4 cấp ×3 khoảng cách ×2 ghế).
- F–A cùng áp sát trực diện: 16 F/4 A/4 song sát. Cùng né: 17 F/3 A/4 song sát. Trong đấu kỹ thuật class, F đáng thắng lúc đọ cứng; Assassin cần không gian lướt/chọn nhịp, chưa nên cố làm A thắng ngang F bằng dame thường. Cấp 6 riêng có nhiều song sát (4/6 khi hai bên né): ngưỡng HP + combo rời rạc, không hẳn là mất cân bằng.
- F–M/A–M cùng đánh thẳng: 24/24 F thắng; 22/24 A thắng. Nếu xạ thủ khôn rút, cận chiến lại chạy thẳng, F thua 10/24 và 14 hết giờ, F chỉ 7% HP trung bình so với M 100%. A–M chạy thẳng/rút: hết giờ 24/24; HP A64%/M96%. Hai bên smart: tất cả cặp F–M và A–M hết giờ; F52%/M74%, A85%/M88%. Không suy ra M chắc chắn thắng vì hết giờ không có KO; khả năng né và quyết định bắn-rút là nguyên nhân trọng yếu.
- Thí nghiệm sát hơn chơi: melee advance + marksman skirmish (bắn chủ động ở >=100px, khóa lướt 1,25s): F thắng 24/24, A thắng 21/24. Nếu A né ngang thay lướt chéo về địch, chỉ thắng 8/24, M thắng16. Nếu M vẫn chạy rút dưới150suốt thì cả F/M và A/M 24/24 hết giờ dù melee advance. 8 lượt tường mỗi cặp F/M và A/M: melee advance thắng 8/8 trước skirmish. Controller quá dè dặt ở baseline có A/M không chạm nhau ở tường; không ghi đây là lỗi bot thật. Điều này cho thấy hành vi di chuyển tạo chênh lớn hơn 1–5 điểm chỉ số.

## Cảm biến điều chỉnh
Nhóm số sau cố định đối thủ/tactic, chỉ đổi thông số test.
- +5 HP nền F: F/A cùng smart giữ 17/3/4, F HP cuối tăng 17%→20%; F/M advance vs skirmish vẫn 24/24, HP F44→47%. Không lý do tăng HP F ngay.
- F speed 140→145: đối đầu A smart 17/3/4→14/10/0; đối đầu M advance/skirmish 24 thắng→12 thắng/12 hết giờ. Thay đổi tốc có phản ứng không đơn điệu do khoảng cách/khung đòn; không dùng để chốt buff hoặc nerf.
- A +1 mỗi đòn: F/A cùng smart thành 8 F/4 A/12 song sát thay vì 17/3/4; tăng nhỏ đã đổi nhiều kết quả rời rạc, chưa cần.
- M range260→285: F/M cùng smart vẫn 24 hết giờ nhưng HP M74%→81%; M khi skirmish đôi lúc bất lợi vì bắn sớm bị đóng khoảng trống. Chọn 260 làm mốc đầu để giảm bắn xa nhưng tầm đạn chưa phải câu trả lời duy nhất.

## Kết luận
Giữ **template đầu đề xuất** như baseline class thử; chưa tăng dame/máu nào. F có chỗ đứng trong cận chiến, A đổi máu lấy tốc/nhịp và thể lực tham gia/thoát, M đổi máu/thể lực lấy range. Khi tiếp tục, thử tối thiểu 2 lối né áp sát của melee và 2 mức bắn/rút của M trên thực chiến, tránh chỉ buff HP/dame để sửa AI hoặc lợi thế map. Đặc biệt đừng cho M có thêm công cụ thoát hoàn hảo khi đã được tiếp cận và chưa có chi phí. Sau đó mới điều chỉnh bộ chiêu riêng tướng; không thay cấp tăng HP chung cho riêng một hero vì một duel.

Tệp bằng chứng: run.py/duels.js/raw.json/run.log và approach.py/approach.js/approach.json/approach.log. Hai phiên Chromium đều 0 lỗi JS, lượt evaluate ~5.89s /3.95s (không phải FPS hay thời gian chơi thật). Tất cả lưu ở thư mục QA tạm, chưa sửa game.
