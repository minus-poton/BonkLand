# BONKLAND — Crater: sửa lỗi và thử cân bằng

**Nền chính xác:** `09a831360a54d7406eba4e569131f36e7ef2dcc5` (`dev`, cây `e22b9f10a753f703b330c01785d9754febd29473`). Người dùng duyệt thử riêng 01/01 16:09 ICT. Không thay `dev`, `main`, triển khai Pages/Worker, dữ liệu người chơi, hay art/audio.

## Thay đổi giữ lại

- `world/arena/crater`: tinh thể tự nhiên, thưởng Rex/Rùa và rơi khi chết không đặt trong vùng va chạm vật thể/dung nham nếu có điểm an toàn; giữ số lượng và giá trị khi có điểm hợp lệ. Trứng kiểm tra toàn bán kính với biên an toàn, không chỉ tâm. Bỏ cọc sắt riêng Crater. Giữ đá nổ 32 HP, bán kính 136, xuyên tường như bản gốc; không đổi luật đó.
- Thiên thạch: tối đa một lần tiếp xúc gây sát thương 26 HP cho mỗi thực thể trong một đợt đồng thời; miễn nhiễm, trạng thái bị giữ, mục tiêu chết và cơ chế biến hình được xử lý đúng; đợt sau có tập mục tiêu riêng. Rùa giữ 26 tinh thể, đổi loại (4 hồng, 11 vàng, 11 xanh), 1040→490 XP cơ bản dưới cấp 15, vẫn có thưởng lõi và bù cấp theo luật hiện hành. Không đổi XP Rex/tinh thể tự nhiên.
- Bot: phát hiện báo hiệu công khai, có độ trễ; đi bộ nếu đủ, dash nếu cần và có thể; tránh lava bằng đường đi an toàn; cân nhắc đánh Rex/Rùa lúc ít nguy hiểm, ưu tiên rút khi thiếu máu/thể lực. Không thay đổi bot map Rừng.
- Druid: fix góc âm nhiều vòng ở `jadeArt.origin`, không đổi hướng vật lý, sát thương, kỹ năng hay hoạt ảnh.
- Hiệu năng: cắt vẽ ngoài màn hình theo biên từng vật thể/particule lửa, giữ camera shake; giữ phần lửa còn lọt vào màn hình mà bản gốc có thể bỏ sót, tái dùng Path2D. Bỏ `List18` không dùng, nhả tham chiếu ảnh Crater khi chuyển khỏi map và chặn tác vụ tải cũ ghi lại cache. Không nén lại atlas vì biến thể thử không khớp pixel tuyệt đối.

## Kiểm thử và lựa chọn cân bằng

- 60 seed x mỗi map: 24.960 tinh thể đầu trận Crater giữ nguyên tọa độ và giá trị từng seed, chồng vật thể 409→0, dung nham 140→0; 1.500 tinh thể bổ sung hợp lệ, chồng vật thể 8→0. Trứng giao tường 45→0 khi kiểm chu vi; 360→0 cọc sắt, không giảm 65 vật thể trung lập. 60 seed Forest giống hệt. Ca Rex/thưởng chết giữ số lượng và giá trị; bản đồ giả lập hoàn toàn không còn điểm hợp lệ bỏ điểm rơi thay vì tạo tinh thể bất khả thi.
- Boss 188/188 ở hai bản, gồm thiên thạch 1–10 người chồng vòng, hai đợt, miễn nhiễm và đá độc lập; Rùa cấp 1→10+95 XP cũ, cấp 1→6+115 XP mới nếu một mình nhặt toàn bộ và không có cộng thêm. 1040 là tình huống thu toàn bộ, không phải lượng thực tế người chơi nào cũng nhận.
- Bot kiểm soát: 20/27 bị thiên thạch ở baseline→0/27 bản thử, giữ khả năng né bằng đi bộ/miễn nhiễm không hao dash; không dash nếu bị trói/choáng/đang ra đòn/hết thể lực. Ba seed tinh thể trong lava có đường thay thế an toàn, không quay đầu liên tục. Các kiểm soát không thay thế kết quả thực trận.
- Druid: tái hiện crash thật ở t=269.33s, góc -10.998455219972477. 20.005/20.005 lượt kiểm trực tiếp 5 loại anchor, 11.920 case vốn đúng giữ nguyên, 8.085 case lỗi chỉ số âm được sửa.
- 3 seed `10991,85108,159225` × 6 phút, 9 bot + 1 người AFK, engine thật Node 30 Hz, cùng roster và seed. Crater cũ→bản chọn: cấp cuối TB 10.37→12.07 (Forest 11.48), bot đạt cấp15 trong trận 0→6 (Forest6), chết môi trường 7→1, sát thương môi trường 4941.82→2041.70 (-58.7%), K98→84 (Forest93), D76→66. Natural XP 21090→17892, boss 1598→15545, chết rơi 2546→2613, combat 15080→14186; tổng40314→50236 (Forest47070). Boss XP 3.96→30.94%, combat37.41→28.24%; Forest23.98%/33.32%. Đây là XP được ghi nhận tại sự kiện, gồm hiệu ứng bù cấp/lõi và XP có thể vượt trần cấp, không phải XP còn giữ cuối trận. Điều chỉnh lại phép đo trước: baseline đã có 1 Rex và 1 Rùa bị hạ, không phải 0 boss. Cơ chế `Nổ núi lửa` dùng chung nhãn đá và thiên thạch nên tổng hit nổ trong trận là chung.
- Hai biến thể bot ưu tiên boss thấp hơn: V2 cấp TB11.56, XP46887, K87; V3 cấp TB11.44, XP47475, K93, nhưng xạ thủ có K44/50 và đấu sĩ K20/18 (original K33/25; cùng n11/9), lệch hơn Forest K34/30. Chọn bản original vì khoảng cách lớp tốt hơn; vẫn cần theo dõi XP boss và đấu sĩ, chưa kết luận cân bằng PvP với chỉ ba seed. Không giảm XP Rùa thêm bằng suy đoán.
- Chromium 152.0.7977 trên Cloud: actual menu→chọn tướng→Crater/play, bài native T-Rex thoát 18 click + miễn 2s/meteor qua; Classic→Crater→Classic vào lại được. 6 lượt đo 1200×800/Full (4 giây mỗi lượt) Crater A/B/B/A 46.1/54.3/56.8/57.8 FPS, TB51.94→55.53; p95 33.4/33.3/16.8/16.8 ms; thời gian nút vào trận→ready TB8.16→7.62 s. Classic 56.5→56.5 FPS. Không JS/HTTP lỗi; 2 audio request bị abort lúc chuyển map (không claim audio playback). Mẫu ngắn, không suy FPS laptop Windows hay cam kết mức tăng.
- 11/11 cảnh cull Chromium khớp pixel tuyệt đối với baseline vẽ tất cả. Tổng thao tác vẽ được đếm 34.898→17.459 (-49.97%), drawImage610→372; không tương đương trực tiếp giảm 50% thời gian khung hình. Bỏ một ảnh 219.240 B transfer / 5.017.600 B RGBA lý thuyết (4.79 MiB); không đo RAM tiến trình. Loader 7/7 (lỗi decode/retry, stale job, map switch). Atlas packing thử bị loại do pixel sai. Native so sánh FPS trước fix 1 dòng Druid; cull và bài native chạy lại trên bản ghép cuối.
- VACP bản gốc `_state`/baseline cũ đã báo sẵn 22 tệp thiếu và hash thay đổi; không tự sửa baseline, không coi structural baseline check là PASS. Tất cả 52 script trang kiểm cú pháp và hash version riêng; các kiểm thử mới kiểm syntax.

## Chạy lại

Từ repo đã checkout trúng base và trial (thay `BASE`, `TRIAL` bằng đường dẫn tuyệt đối). Node 24.24.0; Python 3.12/Playwright/Chromium headless. Không dùng máy người dùng.

```
node TRIAL/tools/qa/crater-trial/placement-test.cjs BASE > old.json
node TRIAL/tools/qa/crater-trial/placement-test.cjs TRIAL > new.json
node TRIAL/tools/qa/crater-trial/compare-placement.cjs old.json new.json
node TRIAL/tools/qa/crater-trial/boss-check.cjs BASE baseline
node TRIAL/tools/qa/crater-trial/boss-check.cjs TRIAL integrated
node TRIAL/tools/qa/crater-bots.cjs TRIAL
node TRIAL/tools/qa/crater-trial/check-jade-direction.cjs BASE TRIAL
node TRIAL/tools/qa/crater-trial/crater-perf-lifecycle.cjs TRIAL/src/engine/crater.js
node TRIAL/tools/qa/crater-trial/sim.cjs TRIAL crater 10991 360
python TRIAL/tools/qa/crater-trial/crater-perf-native.py BASE TRIAL --chromium /path/to/chromium
CHROMIUM=/path/to/chromium python TRIAL/tools/qa/crater-trial/native_compare.py BASE TRIAL --out sample.json --seconds 4
```

24 trận mô phỏng đầy đủ (6 baseline, 6 bản chọn, 3+3 biến thể, 6 bản tích hợp cuối) và một lần lặp baseline. Bản tích hợp cuối gồm performance + Druid, kết quả 6/6 giống hệt bản chọn khi bỏ trường sourceHash, mọi trận đủ 360 giây. Engine SHA256 cuối `20f8edc15e2bac18920d1ab672fc7d1449b63ed9f84585146a8f508051b9b8f6`.

Không đưa kết quả mô phỏng bot thành chứng minh PvP. Chỉ đề xuất tích hợp dev sau khi chủ duyệt; không ghép Online tự động.
