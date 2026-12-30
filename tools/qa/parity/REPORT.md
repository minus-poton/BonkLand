# BONKLAND · Đối chiếu gameplay online

Mốc dev `86d84f123c710f1c3658283cd206a534479073b5`. Đã chạy lặp lại 88 ca, 0 sai khác. Bản thử đổi một kết quả hitbox được phát hiện đúng và trả mã 1. Kiểm tra `.vacp/check.py test` báo cú pháp 51 script không lỗi, trạng thái REVIEW do hồ sơ hash cũ lệch với mã nguồn ngay trên mốc dev. Không cập nhật hồ sơ.

## Chạy từ gốc repo

Cần Python 3.12, gói playwright và Chromium tại /usr/bin/chromium hoặc đường dẫn trong biến CHROMIUM.

```sh
python3 tools/qa/parity/run.py
python3 tools/qa/parity/run.py --compare candidate.json
```

Lệnh đầu chạy một trang Chromium headless, chỉ cấp HTML, JS, CSS từ repo, tắt GPU và âm thanh, dừng vòng vẽ. Lệnh sau đọc kết quả mô phỏng multiplayer do bên tích hợp xuất cùng cấu trúc reference.json. Mã 1 khi khác, thiếu hoặc thừa ca. PROBE in cả bất thường đã biết dù khớp mốc. Khi sửa lỗi cần duyệt riêng từng thay đổi kỳ vọng.

## Kịch bản và dữ liệu

- 44 ca cho 11 tướng × đánh thường lần đầu, Q, E, dash sang phải. Gửi yêu cầu cả với ô bị động. Mỗi ca reset seed 86, FFA tắt bot, nền trống, thời điểm 3 giây, mục tiêu Frontliner cách 65. Mỗi bước 1/60 giây. Lưu ở frame 0, 15, 45, 90 theo thứ tự người đánh, mục tiêu, số đạn còn bay.
- Mỗi người có HP, stamina, x, y, góc, act, inv, thời điểm sẵn sàng Q và E, combo, tripleShots, pokerSuit, held, spin777.id, win777, cờ pokerPick, stealthUntil. Làm tròn số đến 5 chữ số thập phân. Xem cases.js để tái tạo thứ tự lệnh và các mảng còn lại.
- 27 ca với từng quy mô 2–10. Đánh đồng thời theo hàng cách nhau 65, lấy mẫu sau 18 frame. Trong lượt riêng, từng người hỗ trợ gây 2 sát thương cách nhau 10 frame rồi người đầu kết liễu hai lần liên tiếp. Kiểm đúng một mạng, một lần chết, mỗi người còn lại một hỗ trợ. Kiểm ngay trước và sau hạn hồi sinh cùng miễn sát thương lúc hồi sinh.
- 13 ca khác kiểm biên và phía sau cú vung, gà, tăng tốc, gai, bom hẹn giờ, bom thường và tăng cường tại bán kính ±0,01 và đúng biên, Guard và Forager cùng chọn trùng/sai, 13 lần gọi damage lên Vua Nấm và Heo Rừng, spam Q khi hồi chiêu, dash hết thể lực và chỉ số kỹ năng sai.
- 4 ca PROBE dưới đây dùng Frontliner đầy 130 HP, mỗi lần reset độc lập. Chạy lệnh đầu để tái hiện.

## Bất thường tái hiện tại API nội bộ

| Lệnh trong cases.js | Kết quả thực tế | Rủi ro cần kiểm khi tích hợp |
|---|---|---|
| itemDamage(p,-50,null) | 180 HP | Hồi vượt trần 50 HP |
| itemDamage(p,NaN,null) | HP NaN, deaths tăng 1 | Trạng thái máu hỏng và ghi nhận chết |
| itemDamage(p,Infinity,null) | 0 HP, deaths tăng 1 | Chết ngay với lượng sát thương không hữu hạn |
| requestSkill(p,0,NaN) | p.a thành NaN | Hướng không hợp lệ có thể lan sang mô phỏng |

Nên để máy chủ tự tính sát thương và từ chối góc không hữu hạn trước khi đổi trạng thái. NaN và Infinity không phải số JSON hợp lệ. Các ca trên tiêm trực tiếp vào hàm JS, chưa chứng minh đường khai thác từ client. Không dùng kết quả bất thường làm yêu cầu tái tạo lỗi.

Phạm vi là nhiều nhân vật trong một engine cục bộ. Chưa kiểm truyền mạng, độ trễ, mất gói, đồng bộ nhiều máy, mọi tổ hợp lõi, chuỗi combo hay toàn bộ AI boss. Không chạy tải hoặc triển khai.
