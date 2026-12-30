# BONKLAND Online — bản QA render Cis (30/12/2026)
Base: qa/online-integration a55ed9086079d6687cfd46683309706ed3e4f15f, dev 86d84f123c710f1c3658283cd206a534479073b5. Không sửa index.html, engine hoặc cân bằng PvE. Không merge main/dev. Đây là bản QA, chưa phải production; IQ bot đang được chủ phát triển độc lập trên dev, cần rebase và parity sau khi chốt IQ.

## Trang chơi Online
Entry: /online-play.html. Dùng nguyên Canvas2D, sprite, bản đồ, vật phẩm, boss và HUD vitals gốc. Lobby chỉ Ghép nhanh/Tạo phòng/Vào phòng, tên+tướng, mã QA nhập tay, phòng riêng 6 ký tự, 2–10 người thật, bot bù chỗ. Không tải match.js/bot.js offline, không có loop tự tính combat, XP hay RNG trận tại client. Render dựa trên projection được server lọc, nội suy vị trí đã thấy, không hồi sinh giả hoặc truy dấu địch khuất. Trận không pause; đổi tướng và restart bị ẩn. Tách trang Online khỏi index.html PvE. Không lưu QA code trong repo hoặc localStorage; phiên điều khiển lưu sessionStorage theo origin.

Các file nguồn render được tái tạo từ manifest SHA exact bằng `node online/tools/build-online-ui.mjs .`; runtime server vẫn dùng generator exact. Không thay mã nguồn gameplay gốc.

## Kết nối bổ sung
Server mới quảng bá {kind:"authRequired",preload:true}. Client hỗ trợ chuẩn bị hình gửi auth {kind:"auth",token,preload:true}; legacy auth không đổi. Server gửi prepare kèm map, roster, self, wall, resume, deadline. Sau khi art thật sẵn sàng, gửi {kind:"ready",build:"86d84f1-online-v2"}. Chỉ chạy đồng hồ sau khi mọi người sẵn sàng, hoặc sau 30s với tối thiểu hai người đã ready. Nếu không đủ hai, hủy trận và cho thử lại. Người chưa tải xong/reconnect do bot điều khiển đến lúc gửi ready. Server không nhận input hoặc gửi gameplay snapshot trước ready. Legacy clients vẫn chạy giao thức cũ. Thông tin projectile bổ sung chỉ là geometry/style công khai (không owner/nguồn ẩn).

## Tối ưu đã kiểm chứng
- Vẫn server 60Hz, snapshots 15Hz, keyframe định kỳ 2s thay 1s, resync ngay và keyframe khi start/rejoin. Đối chứng 60s actual engine: 2 người 1.800 frame 2.992.091 -> 2.561.162 bytes (-14,4%); 10 người 9.000 frame 15.823.862 -> 13.545.854 bytes (-14,4%). Decoder exact deep equality trên 10.800 frame; không thay trạng thái hoặc tốc độ mô phỏng.
- Chỉ gửi input khi có thay đổi ý định/chuột thật; lệnh/edge ngay. Probe 600 lần input hoàn toàn giống chỉ 1 gói, 4 edge sau đó vẫn đi. Đây không phải tỷ lệ tiết kiệm của trận người chơi rê chuột liên tục. Không suy số tiền tiết kiệm từ bytes vì Cloudflare tính duration/messages.
- Dashboard baseline hosted Worker a55ed90: 2 người +8 bot, đủ360s, 23.682.766 bytes xuống/1.085.902 lên; RTT trung vị80ms cloud, không phải Việt Nam. Cloudflare MatchRoom 8,03k raw requests, 46,2 GB-s, Directory 2/0,053 GB-s, 0 lỗi. Theo pricing, 20 incoming WS =1 billed, ước khoảng403 equivalents + overhead; Free 100k DO requests/day và13k GB-s/day. Khoảng 248 trận/ngày là trần lý thuyết mẫu 2 người, không đảm bảo.

## Xác minh
- Native Chromium hai context/browser, cross-origin Workerd WebSocket, room create/join, controls/Q/dash, same actor sau reload, không page/console/request failure.
- Server render contract 97; 38 mạng, 28 capacity, 6 gate, ready barrier: start clock0 sau cả 2 ready, reconnect bot đến ready. Native visual fixture46 trường hợp, 884 frame từ actual server engine (11 tướng × basic/Q/E/dash, mark/rope/carried/visibility/end), 0 JS errors. Đây là smoke/render checks, chưa chứng minh pixel/audio parity đầy đủ.
- Full 6 phút native soak đang chạy tại checkpoint này; báo cáo được cập nhật sau. Hosted Worker a55ed90 trước đó đạt 360s; candidate này chưa redeploy hoặc thử public entry. Windows FPS/ping VN/person PvP chưa kiểm.
- Cần kiểm độc lập mọi hiệu ứng chi tiết/SFX đặc trưng (nhất là vệt đạn, các cue hiếm), fairness load timeout, và test người thật. Không tuyên bố cân bằng hoàn tất.

## Chạy lại
Tại root: `node online/tools/build-online-ui.mjs .`. Sau đó `cd online; npm install; node tools/build-engine.mjs --root .. --test; npm run dry-run; npm run test:render; npm run test:network; npm run test:prepare; npm run test:transport-opt`. Cài Playwright Python + Chromium; đặt BONK_CHROMIUM nếu binary tùy chỉnh, mặc định test có thể dùng Chrome cài sẵn; `npm run test:ui-native; npm run test:ui-fixtures; npm run test:ui-soak`. Các fixture generated và .qa-build không commit. Không deploy thật bằng script test. 
