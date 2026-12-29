# Cis · Gấu, Thiết Kỵ, vật phẩm, Sói · 28/12 21:10–21:18 ICT

Base dev exact e4008e85ae812985e4a5d63477792131b8e6ac67. Chỉ sửa luật chủ duyệt trong tin nhắn 21:10–21:18.

- Gấu Q tầm bay 260 → 390 (+50%), 14 dame, kéo 0,25s về khoảng 62, không đổi tường/bo. Đánh thường từ range 48/50/46 → 53/55/51, tương ứng 94,34 / 97,90 / 90,78 đv; dame và góc giữ nguyên.
- Thiết Kỵ Q 5×14, không bị khống chế ngắt (vẫn nhận HP damage, chết dừng). E hất tung 0,76→1,14s; đẩy ngang và miễn đòn nạn nhân 0,68s giữ, 10 mỗi húc/tối đa 3 mỗi nạn nhân, 420/16s/WASD/240°/s.
- Nấm Khổng Lồ vào ô FIFO, chuột phải/khiển vật phẩm kích hoạt 3s; +15% sát thương trực tiếp đòn thường/kỹ năng, không đổi sát thương cố định của bẫy/vật phẩm/tick, kích thước+60%, tốc chạy−15%, hất một lần trong vòng 110; ô đầy không nhặt, chết rơi, Đoạt Bảo áp dụng ô đầu, Nam châm vẫn tự kích hoạt.
- Vỏ chuối bán kính 32→80 đv nhân kích thước đối phương, không đổi 0,8s hất tung, miễn đòn, sát thương, owner, tường, hết hạn25s hoặc ngưỡng boar riêng. Thực nghiệm bán kính 48 không đủ do va chạm thân tối thiểu 58 đv; 80 cho phép combo với một bước nhỏ sau lướt, chờ miễn đòn cũ hết.
- Sói E tầm lao160→200, lõi Phục Săn350 khi trong bụi; vòng hiện đúng 200/350 khi E sẵn sàng, tắt khi hồi. Giữ tốc720, damage/độc/chảy máu, hồi13s và luật tường.
- Không chỉnh file ảnh/âm thanh, không đổi XP/boss hoặc cân bằng xạ thủ ngoài yêu cầu.

## Evidence
Exact local native Chromium game entry, FFA actual trusted right-click Nấm từ ô, 3s + scale 1,6. Controlled actual engine 47/47 across 30/60/144Hz plus existing updated contracts: Phục Săn 58/58 (native ring/dash), Tiếp Tế FIFO405/405, item/wall85/85, arena81/81, Lancer 100/100 at 30/60/90/120/144Hz. 776 scoped assertions total, no page errors. Test source and raw result included. Actual combo third hit→requestPlayerDash→move 0,033–0,242s→use banana→wait exact existing inv expiry→attack hit, witnesses Gấu, Thiết Kỵ, Jungle Front. 3 accelerated Chromium FFA 360s/16 entrants + 3 opening 27 seconds, no unsafe/nonfinite sampled live state or page errors. Not 6 minutes real wall time, not human Windows acceptance. The 3 short samples are not a win-rate/balance claim. Public build to verify after push.
