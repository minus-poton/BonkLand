# BonkLand QA · 15 bot
Bộ mặc định gồm 9 nhóm. Song cuồng tiễn cường hóa 2 đòn trong 5 giây. Hồi chiêu 12 giây tính từ đòn thứ hai hoặc lúc hết hạn. Liên Hoàn Tiễn tăng số mũi mỗi đòn lên 3. Giữ combat-legacy-probe.js để đối chiếu lịch sử.

Các ca kiểm trình duyệt chạy trên trang thật của checkout qua HTTP loopback; không sửa dữ liệu người chơi. Các fixture mô phỏng chủ động đặt vị trí, trạng thái và đồng hồ trong tab thử riêng. Chúng bổ sung, không thay thế kiểm thử thời gian thực.

## Chạy lại

Cần Python 3, Playwright và Chromium đã cài đặt. Từ thư mục gốc dự án:

```sh
python3 tools/sync_repo.py check
python3 tools/qa/bot15/run.py
```

Nếu Chromium không phải trình duyệt do Playwright cài đặt, đặt biến môi trường `BONK_CHROMIUM` tới tệp thực thi tương ứng. Có thể chỉ định các ca để chạy một phần:

```sh
python3 tools/qa/bot15/run.py map:481:100 spawnParity wallFoe fixture clock combat arena stress
python3 tools/qa/bot15/run.py soak:481:360:grass soak:482:360:kite soak:483:360:cluster soak:484:360:edge soak:485:360:forage
```

Kết quả in dạng JSON, mã thoát khác 0 khi các bất biến kiểm tra không đạt hoặc có lỗi trình duyệt. Kiểm thử `soak` tăng tốc đồng hồ game qua các bước mô phỏng; không phải đo FPS hay một trận chơi đủ sáu phút theo đồng hồ thực.

- `map`: xuất phát hợp lệ, kết nối địa hình và kích thước bo theo thời gian.
- `spawnParity`: bảo hộ ban đầu thống nhất giữa người và bot.
- `wallFoe`, `fixture`: ẩn bụi, tường, đường đi, né bẫy, rút lui khi ít máu.
- `clock`: các mốc thực, tạm dừng, bắt kịp mô phỏng, chặn quá giờ và reset.
- `combat`: bẫy hồi sinh sớm do XP từ độc, kéo Gấu qua nhiều bước và chặn bởi tường, đòn Sói, phép, trạng thái, hỗ trợ, đòn đồng thời hai bên.
- `arena` kiểm tra bốn loại bot đánh Vua Nấm, tên chạm mũ và thân, vật phẩm, hút nấm và đồ tăng tốc, ô chứa đầy rồi trống, đứng sát và trượt dọc thân lợn, tường chắn, Top 5 và thao tác giữ/thả phím bảng hạng, hồi phục và XP dự phòng.
- `stress`: ép 16 đấu sĩ vào giao tranh, trộn tướng/dạng, thay đổi tốc độ bước mô phỏng.
- `soak`: chạy các lối chơi núp bụi, chạy trốn, dồn đám đông, bám bo, bám tường và chỉ nhặt nấm.

Không chứng minh game không còn bất kỳ lỗi nào. Thử trong Chromium headless không có người chơi thật, không giả định hiệu năng Windows hoặc phần cứng của chủ dự án.

## Quan sát trường hợp đang chờ chốt luật

`python3 tools/qa/bot15/run.py simultaneous-observation` chỉ in trường hợp ba đòn cận chiến chạm đúng cùng thời điểm, hai đòn cùng chạm một người và đòn trước/sau. Đây là ca chẩn đoán riêng, không nằm trong PASS mặc định; chờ chủ dự án duyệt luật tính mạng, XP và khống chế khi nhiều người trúng cùng lúc.

## Hồi quy sửa lỗi Cis R3

```sh
python3 tools/qa/bot15/run.py cis-boar cis-items cis-timeline cis-ranged cis-ai cis-simultaneous cis-ghost
python3 tools/qa/bot15/cis-ui.py
python3 tools/qa/bot15/cis-ui.py --fault
python3 tools/qa/bot15/cis-real-play.py
```

Các probe mới giữ riêng bộ mặc định. Kiểm cảnh báo và raster lợn, ưu tiên nam châm, đường đi vật phẩm, thời điểm giao tranh, bình độc sát tường, AI giữ khiên và biến hình. UI kiểm thao tác và giả lập riêng lỗi tải ảnh. Đặt `BONK_QA_OUT` để lưu log và ảnh UI vào thư mục cụ thể. Bộ cis-simultaneous xác nhận luật đồng thời và đòn kết liễu đã duyệt. Ca simultaneous-observation cũ giữ lịch sử chẩn đoán.

## Đối chứng cân bằng Class

`python3 tools/qa/bot15/class-balance.py --variants base A B D E` thử các bộ thông số trong bộ fixture, không sửa mã hoặc save. Mỗi trận dùng 360 giây logic, 15 bot và một người AFK luân phiên. Mặc định 8 seed; `--seeds` cho tập seed khác. Bản thử thay đổi đối tượng thông số bằng memory trong tab thử và khôi phục khi xong; không đưa các ứng viên thử nghiệm vào trận bình thường. Dùng `BONK_QA_OUT` cho thư mục lưu kết quả, `BONK_QA_SOURCE` để đối chứng một checkout khác. Không diễn giải tỷ lệ thắng bot là tỷ lệ thắng người thật.

## Kiểm VFX cung Penetrator

`python3 tools/qa/bot15/run.py bow-vfx` kiểm một vòng tầm quanh chân Xạ thủ, không kẻ đường ngắm; bán kính danh nghĩa bằng tầm bay cộng độ lệch đầu cung lớn nhất (285 + 28 × hệ số kích thước). Tách kiểm tường/bo, Q và 2/3 làn E, biên nhận sát thương, điểm lóe chạm và ảnh pixel 8 hướng/các kích thước. Vòng không tự đổi theo hướng, tường hoặc mục tiêu; tầm dọc thực ngắn hơn, mép cơ thể có thể chạm tên khi tâm đứng ngoài. Không đổi luật va chạm. Hồ sơ `.vacp/evidence/cis-upgrade-cause/` giữ kết quả cũ theo mốc.

## Penetrator ngắm theo sprite

`BONK_CHROMIUM=<browser> python3 tools/qa/bot15/bow-aim.py --out /tmp/bow.json`: qua điểm vào Luyện tập và chuột/phím thật, với đầu hai tướng xếp chồng góc nhìn. Phân biệt trúng hình hiển thị với điểm mặt đất; vẫn giữ tên bị chắn, tầm bay và va chạm. Kiểm 439 hình học, 19 xác nhận tổng và hash canvas. Xem `.vacp/evidence/cis-bow-aim/`.

`BONK_CHROMIUM=<browser> BONK_QA_OUT=<output> python3 tools/qa/bot15/held-a-observation.py` ghi nhận phím thật, tốc độ, action, thể lực và VFX để chẩn đoán A; không thay cấu hình người chơi bên ngoài tab kiểm.

## Xung đột bộ gõ tiếng Việt

`BONK_CHROMIUM=<browser> BONK_QA_OUT=<output> python3 tools/qa/bot15/unikey-dash.py` kiểm chuỗi W/A/D + Backspace giả lập, Space/Shift/L/Num3, migration lưu phím, thiết lập tùy chỉnh, reset/pause. Dùng `--source <checkout cũ> --reproduce-old` để tái lập lỗi. Không chạy UniKey thật trên Linux.

## R4: phá game và kiểm hồi quy
`BONK_CHROMIUM=<browser> python3 -B tools/qa/bot15/r4-native.py` chạy các probe combat, ranged, arena trên entry FFA. Chỉ định tên nhóm phụ nếu cần. `python3 -B tools/qa/bot15/r4-ai.py` kiểm bot và `python3 -B tools/qa/bot15/r4-ai.py . strategies` thử FFA chủ động. `python3 tools/qa/bot15/input-boundaries.py` kiểm phím/overlay. `python3 tools/qa/bot15/cis-render.py` kiểm khung effect/cache và cảnh đông, không phải đo FPS PC thật. Đối chiếu hồ sơ `.vacp/evidence/cis-r4/`.


## Mô phỏng quyết định của bot trên Node.js

Từ gốc dự án, chạy các lệnh sau với Node.js.

```sh
node tools/qa/bot15/decisions.cjs
node tools/qa/bot15/ffa-bots.cjs spec
for seed in 11 42 83 101 147; do node tools/qa/bot15/ffa-bots.cjs "$seed"; done
```

Lệnh đầu cô lập quyết định đánh, rút, hồi máu, đuổi và chọn đường. Chế độ `spec` kiểm tra khiên, ngụy trang, độ trễ ở 30/60/120 bước mỗi giây, mất dấu trong cỏ, vòng đá, dụ heo, đánh và nhặt nấm, ưu tiên hồi máu, dùng đồ, nối đòn và chọn lõi. Nếu bỏ `spec`, tham số đầu là seed, tham số tiếp theo là thời lượng tính bằng giây, mặc định 360 giây.

Mô phỏng dùng logic trận FFA ở 30 bước mỗi giây với 15 bot và một người chơi đứng yên. Vẽ, âm thanh, bàn phím và giao diện được mô phỏng. Kết quả không đo FPS hay cảm giác đấu với người thật. `cover` đếm đường vòng tìm được, `brush` đếm lần suy đoán ô cỏ, `probes` đếm đòn đánh dò và `lures` đếm lần bắt đầu nhử heo. Các số này không cho biết tỉ lệ thành công. `strings` đếm đòn cơ bản bắt đầu trong 1,6 giây sau khi dùng kỹ năng, tối đa một lần cho mỗi kỹ năng, không xác nhận cả hai đòn trúng đích.
