# BONKLAND ONLINE · Handoff v2 (QA)
Baseline gameplay: 86d84f123c710f1c3658283cd206a534479073b5. Không kéo bot IQ mới từ dev vào bản này. Không merge dev/main.
Đây là backend và transport adapter để làm UI Online. Không phải bản game trực tuyến phát hành. Renderer hình/âm hiện hữu chưa nối đầy đủ. QA Cloudflare cần chủ duyệt riêng; không tự nâng gói trả phí.

## Phân vai
- GitHub Pages / dev: bản PvE/thử nghiệm (chủ phát triển IQ bot trên dev).
- Cloudflare Pages / main: sau nghiệm thu chỉ Online, ghép nhanh hoặc tạo/join phòng riêng.
- Server authoritative Worker + Durable Objects: 2–10 người thật khi start, 10 slot tổng, bot tên ngẫu nhiên, trận 360s. Người rớt mạng bot điều khiển tạm; reconnect cùng phiên/actor với trạng thái đang có, không reset trận hoặc tạo slot mới.
- UI/renderer: dùng ảnh và engine vẽ hiện có; nhận snapshot chỉ đọc từ server. Không chạy stepMatch, hit, AI, hoặc RNG gameplay trên client khi Online.

## Các file chính
- server/room.mjs: API phòng, session opaque, WebSocket auth, rate limit, match lifecycle, clock, private view.
- server/server-runtime.mjs: sinh từ đúng mã gameplay dev; không chứa DOM, Proxy giả browser, API inject fixture, hoặc object gameplay thô public.
- server/lobby.mjs: quy tắc phòng, mã sáu ký tự, tên bot.
- shared/view-delta.mjs: keyframe + delta từng người nhận/khôi phục bản đầy đủ.
- client/bonk-online-client.mjs: transport browser JavaScript, reconnect, auth, input, callback cho UI.
- tools/build-engine.mjs: tái tạo runtime từ source gốc, kiểm SHA blob tất cả nguồn. Nếu nguồn dev khác, dừng; phải rebase generator, không force vượt gate.
- docs/ONLINE-API.md: hợp đồng kết nối và field actual v2 để chủ/Codex nối UI. Đã tích hợp nhiều field từ báo cáo afa5349; không tuyên bố schema tuyệt đối khớp mọi art effect.
- tests/render-runtime.test.mjs: fixture QA cục bộ, chỉ chạy với file sinh tests/generated-test-runtime.mjs (không xuất/serve test runtime).
- wrangler.jsonc: cấu hình đề xuất Worker riêng QA, không đụng Pages main hoặc Worker thử nghiệm cũ.

## Build và kiểm tra
Từ thư mục handoff:

    npm install
    node tools/build-engine.mjs --root /path/to/BonkLand-at-86d84f1 --test
    npm run test:render
    npm run dry-run

Không cần build lại nếu chỉ làm UI; server-runtime.mjs đã sinh, vẫn phải chạy kiểm thử khi thay đổi source.

## Đưa lên QA (chỉ sau phê duyệt của chủ)
QA Worker bonkland-online-qa đã được tạo riêng trên tài khoản Cloudflare của chủ, URL trung tính https://bonkland-online-qa.bonkland-network.workers.dev, khóa mời bắt buộc. PUBLIC_HOST phải đúng tên miền trung tính, preview URLs tắt. ALLOWED_ORIGIN phải là origin giao diện thử được chủ cho phép (hiện ví dụ đúng Pages main của chủ; không đặt wildcard). Dùng Free plan, không thêm paid services.
QA từ chối tạo/join khi REQUIRE_QA_ACCESS=1 và chưa có QA_ACCESS secret. RATE_PEPPER secret cần có trước khi chấp nhận yêu cầu hostname public. Không commit, log hoặc hardcode hai secret này vào JS client. Chỉ dùng quyền truy cập Cloudflare chủ đã duyệt; không đưa token OAuth vào zip. Khi QA cần cấp mã thử riêng, người thử nhập mã vào UI; token phiên tạo từ server, không phải mã QA. Không mở public gameplay hoặc thay main khi chưa có nghiệm thu thực tế.

## Trạng thái
- 84/84 ca gameplay hợp lệ khớp JSON reference độc lập, 4 ca malformed được chặn; không tuyên bố 100% gameplay mọi trường hợp.
- Engine server chạy thử local, phòng 2/4/10, WebSocket thật trong Workerd và Chromium, reconnect đã kiểm.
- Chính sách quick 5s sau đủ 2 người là mặc định kỹ thuật QA chưa khóa thiết kế; private host bấm start. Không cho người mới vào trận đã bắt đầu.
- Nếu quá trình máy chủ đang giữ trận bị crash/evict, không dựng trận giả hoặc reset; báo mất trận. Reconnect bình thường khi room còn sống đã kiểm. Trận không pause nếu một người mất mạng; khi tất cả mất mạng room vẫn chạy tối đa 6 phút cho tới kết thúc để cho phép trở lại.
- Cần nối renderer/HUD thật và chơi thử nhiều người qua Cloudflare, kiểm quota thực trước khi phát hành. Quota và lợi thế ping theo vị trí chưa được chứng nhận bằng local.
