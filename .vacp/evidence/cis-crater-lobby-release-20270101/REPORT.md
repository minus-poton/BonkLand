# BONKLAND — giải phóng tài nguyên Crater khi về sảnh
Nền dev chính xác `2ba3d0fd83b066f7951fbf90d7773311a8a0ce38`, cây `ba7f45f943e10a487acbd89cfa542d05fdc5f3ee`. Chủ dự án yêu cầu hoàn thiện hiệu năng; thay đổi thử cục bộ độc lập, không ghi remote, main, Cloudflare, luật, asset, âm thanh hoặc VFX.

## Lỗi và phạm vi

Trước đây `crater.cancelPrepare()` nhả hình Crater khi hủy tải/chuyển map, nhưng khi người chơi bấm Đổi tướng/Menu thật thì `requestExit()` không gọi nó. Tất cả 35 atlas vẫn được game giữ trong màn hình sảnh, kể cả sau khi vừa chơi lại. Chúng chứa tổng 14.674.239 byte tệp nguồn và kích thước pixel danh nghĩa RGBA = 401.320.960 byte (382,73 MiB); terrain cache 1760×1360 canvas thêm 9.574.400 byte RGBA (9,13 MiB). Đây là lượng pixel tham chiếu thuộc game, **không phải** RAM tiến trình đã đo, và Chromium có thể giữ cache nội bộ sau khi game nhả tham chiếu.

Thêm duy nhất một lệnh tại nhánh thoát thật sau khi dừng animation loop, tắt `ready` và ẩn sân: `if(crater.on)crater.cancelPrepare();`. Hủy tải, map Classic và chính sách retry cũ nguyên trạng; Replay/R ngay trong sân và tạm dừng vẫn giữ ảnh, không nạp lại. Chỉ dùng cơ chế giải phóng đã có, không thêm cấu trúc cache, không giảm cảnh báo/hoạt ảnh. `index.html` thay cache version đúng SHA256 cho match.js. Không xóa/tạo asset nào.

## Đối chứng thực Chromium

Linux Cloud Chromium 152.0.7977, viewport 1280×800. Hai browser context độc lập, mỗi bản một lượt, cùng bài UI. Route chỉ thêm getter QA trả metadata của cache Crater qua closure, không đổi logic hoặc giữ Image từ bên ngoài. Cả baseline và candidate vào sân thật qua menu → FFA → chọn tướng → Núi Lửa. Tạm dừng/tiếp tục thật; harness đặt thời gian kết thúc để kiểm riêng nút Chơi lại thật (không claim một trận 360 giây); vào lại qua Đổi tướng; về Menu; vào Classic. Mỗi lần vào sân chờ clock >0,2 s. Dữ liệu raw NATIVE.jsonl.

| Đo | Base | Candidate |
|---|---:|---:|
| Ảnh Crater tại menu trước trận | 0 | 0 |
| Ảnh lúc đang đánh / pause / kết trận / replay tại sân | 35/35/35/35 | 35/35/35/35 |
| Ảnh/terrain tại sảnh Đổi tướng | 35/có | 0/không |
| Ảnh/terrain tại sảnh Menu | 35/có | 0/không |
| Vào Núi Lửa lần đầu → ready | 8.235 ms | 7.038 ms |
| Vào lại Núi Lửa từ sảnh → ready | 304 ms | 2.247 ms |
| Request ảnh Crater được thấy trong Resource Timing khi vào lại | 0 | 0 |
| Vào Classic sau Núi Lửa → ready | 330 ms | 338 ms |
| Ảnh Crater trong Classic | 0 | 0 |
| JS/HTTP ≥400/request abort | 0/0/0 | 0/0/0 |

Mẫu lạnh một cặp chỉ minh họa, không nhận tăng tốc từ chênh lệch nhiễu. Đổi tướng/Menu rồi vào lại cùng map đánh đổi 1,943 s re-decode/chuẩn bị trong mẫu này để bỏ cache của game tại sảnh; vẫn <3 s trên máy Cloud cụ thể. Nút Chơi lại trong sân không có đánh đổi. Không cam kết FPS/RAM/độ trễ thực ở Windows, không giảm kích thước tải lạnh. Bản gốc bị giữ ảnh đã được tái hiện bằng luồng thao tác thực. Test test-output ban đầu sai số hằng kỳ vọng 512 byte do gõ nhầm, đã đối chiếu tổng byte RGBA từ ảnh thực và metadata Pillow rồi sửa harness, không sửa kỳ vọng logic hay game. Lần chấp nhận cuối exit 0.

## Chạy lại và kiểm tự rà

```
node --check src/engine/match.js
node tools/qa/crater-trial/crater-perf-lifecycle.cjs src/engine/crater.js
CHROMIUM=/path/to/chromium python tools/qa/crater-trial/lobby-release-native.py BASE TRIAL
```

Node syntax PASS; lifecycle cũ 7/7 (35 hình cần, không List18, stale job và retry); actual UI hai lượt PASS. Không phiên nghiệm FPS hoặc full soak mới. Chỉ đề xuất root phối hợp tích hợp khi test chung qua.
