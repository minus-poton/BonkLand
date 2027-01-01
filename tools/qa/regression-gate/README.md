# BONKLAND — Cổng hồi quy cục bộ

Mốc đối chiếu ban đầu: dev `2ba3d0fd83b066f7951fbf90d7773311a8a0ce38`, tree `ba7f45f943e10a487acbd89cfa542d05fdc5f3ee`. Gate không sửa nguồn game, không triển khai web, không bật CI, không tải thêm tài nguyên. Chạy trên máy Cloud từ gốc checkout mới nhất. Cần Python 3.12 và Node.js; Chromium + Playwright chỉ cần trong lane native.

```sh
python3 -B tools/qa/regression-gate/selftest.py
python3 -B tools/qa/regression-gate/run.py --out /tmp/bonk-quick-01
python3 -B tools/qa/regression-gate/run.py --full --out /tmp/bonk-full-01
python3 -B tools/qa/regression-gate/run.py --native --chromium /path/to/chromium --out /tmp/bonk-native-01
```

Thư mục kết quả phải mới, không ghi đè kết quả cũ. Bỏ `--out` để tạo thư mục riêng trong temp. Mỗi nhóm có stdout/stderr nguyên gốc, thời lượng, trạng thái, lệnh và chỉ số trong `REPORT.json`. Nếu bất kỳ nhóm được yêu cầu nào lỗi, quá giờ (90–240 giây/lệnh) hoặc thiếu điều kiện, gate trả mã khác 0; vẫn chạy nhóm độc lập còn lại. Không có PASS giả khi native không được yêu cầu: báo `nativeRequested=false`.

| Nhóm mặc định (9) | Kiểm tra |
|---|---|
| entry | Script từ HTML thật: tồn tại, cache key SHA-256 hiện hành và cú pháp Node; báo hash chính xác từng script và HTML. Không đổi baseline VACP cũ. |
| boss | 188 kiểm tra boss, vùng nổ thiên thạch, lời thưởng Rùa/Rex và phòng thủ. Dùng mode `integrated` để đọc đúng checkout, không tham chiếu overlay cũ. |
| placement | 60 seed trên mỗi map; kiểm số vật thể theo luật hiện tại, 3.000 lượt sinh lại, chặn vùng nguy hiểm Crater, trứng gần tường, rơi đồ và đá nổ. |
| respawn | 12 điều kiện an toàn hồi sinh, thiên thạch thấy/ẩn và điểm thay thế. |
| loader | 7 nhóm điều kiện tải tài nguyên Crater (kể cả luyện tập), hủy/đổi map, retry lỗi decode. |
| capture-input | 32 kiểm tra adapter thoát ngậm Rex, số lần bấm, trạng thái và RNG bot. |
| headless-crater | 124 kiểm tra Crater không cần DOM/Image/Canvas/audio, dữ liệu mỗi người nhận, 18 bấm thoát và meteor. |
| sim forest + crater | Mỗi map một trận 360 giây logic tại 30 bước/s, seed 10991, 10 đấu sĩ có một người AFK. Kiểm trạng thái hữu hạn, lõi, thời gian, XP/kills/deaths và roster. |

`--full` tăng lên ba seed 10991, 85108, 159225 mỗi map (13 nhóm). `--native` thêm sáu nhóm: 441 kiểm tra lõi trên trình duyệt, và luồng thật FFA từ HTML (chọn/hủy Crater → Classic → Crater → pause/resume → 360 giây logic, có vẽ định kỳ → chơi lại → menu). Thêm 19 trạng thái thông tin tướng thật, kiểm cache Crater khi về sảnh/Chơi lại, input thoát Rex, 38 ca chọn map/ngẫu nhiên và công cụ luyện tập. Có thể kết hợp hai cờ. Đây là gate cơ bản, không phải chứng nhận hết lỗi, FPS trên PC, cân bằng người thật, Online/mạng, kiểm tất cả Q/E/VFX hoặc chiến đấu trong thời gian thực.

## Phần lịch sử không được coi là PASS

```sh
python3 -B tools/qa/regression-gate/run.py --legacy --out /tmp/bonk-legacy-01
```

`--legacy` thêm hai harness bot đời cũ; giữ nguyên kỳ vọng, nếu lỗi thì toàn lệnh trả khác 0. Đã tái hiện trước khi sửa ngữ cảnh harness trên baseline: `decisions.cjs` thiếu biến `crater`; `ffa-bots.cjs spec` báo `encounterSfx is not defined`. Đây là lỗi ngữ cảnh harness (trước khi có thể kiểm hành vi), không đủ bằng chứng kết luận AI trong game hỏng và không được che giấu. Mặc định dùng mô phỏng hoàn chỉnh hơn trong `crater-trial/sim.cjs`. Bản sửa chỉ nối module Crater, combat/state và encounterSfx thật vào ngữ cảnh kiểm thử, giữ nguyên kỳ vọng. Chạy `--legacy` để xác nhận; vẫn không thay cho kiểm native, PvP hoặc FPS thật.

`.vacp/check.py test` trên mốc hiện hành trả lỗi vì baseline lịch sử báo 22 file mất (ảnh/pose cũ), 35 blob khác, 18 script mới, nhưng 0 lỗi cú pháp. Gate mới đọc URL script trong HTML hiện tại và kiểm SHA-256 theo quy trình `tools/sync_repo.py`. Nó không quyết định những file cũ có nên phục hồi hay cập nhật `.vacp/baseline.json`; việc cập nhật hồ sơ dự án cần đối chiếu và duyệt riêng.

## Khi thay đổi game

Chạy gate trên mốc trước và sau mỗi thay đổi. Một lần thay đổi thiết kế được chủ dự án duyệt có thể cần cập nhật hợp đồng của fixture tương ứng; không chỉnh kết quả mong đợi chỉ vì thấy kiểm thử fail. Các điều kiện số lượng vật thể/ảnh là kỳ vọng của bản hiện tại, không phải giới hạn kiến trúc tương lai. Chạy lại kiểm native liên quan khi thay đổi UI/ảnh/âm hoặc lifecycle; bổ sung thử Online khi ghép sang main, không coi cổng offline là chứng nhận server.
