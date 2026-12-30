# BONKLAND — Bản đồ kiến trúc từ trên xuống

**Mục đích:** một bản đồ để chủ dự án và AI mới biết toàn hệ thống đi từ đâu đến đâu, phần nào có quyền làm gì, trước khi tối ưu. Đây là bản kiểm kê kỹ thuật, không thay luật gameplay. Mốc 30/12/2026, main `61d213ad6418629bb051bd7a3b3d788040cbceff`, dev `3029dd1a1b86656d452114e6d65f045b7662d3f4`. [Sổ tay khôi phục](RECOVERY.md) · [Bảng điều phối](QUEUE.json) · [Audit theo tầng](SYSTEM-AUDIT.md).

## 1. Nhìn toàn bộ trong một sơ đồ

```mermaid
flowchart TD
    Owner["Robert: thiết kế, luật, phê duyệt"]
    Dev["GitHub dev: PvE / test / source art & engine"]
    IQ["QA IQ: bot thay đổi có kiểm"]
    UI["QA UI: bạn owner"]
    Stage["QA Online: generator + renderer + test"]
    Main["main: bản công khai đã duyệt"]
    Ops["ops: kiến trúc, nhiệm vụ, bằng chứng, khôi phục"]
    Archive["archive: mốc phục hồi, không deploy"]
    GitHub["GitHub Pages: PvE"]
    Pages["Cloudflare Pages: Online-only"]
    Worker["Worker bonkland-online"]
    Directory["Directory: phòng, mã, hàng chờ và quota"]
    Room["MatchRoom: mô phỏng chính thức"]
    Net["WebSocket: input → server; snapshot/delta ← server"]
    Client["Browser: lobby, Canvas 2D, HUD, âm thanh"]
    Owner --> Dev
    Owner --> UI
    Dev --> GitHub
    Dev --> IQ --> Stage
    UI --> Stage
    Stage --> Main
    Main --> Pages
    Main --> Worker
    Pages --> Client
    Client <--> Net
    Net <--> Worker
    Worker --> Directory
    Directory --> Room
    Room --> Net
    Ops --> Stage
    Ops --> Main
    Stage --> Archive
```

**Hai bản không trùng quyền:** dev/PvE tự mô phỏng. Online chỉ nhận ý định phím/chuột; server quyết định hit, HP, XP, vật phẩm, bot, tầm nhìn, kết quả. Cloudflare Pages là nơi phát tệp, không phải máy tính trận. Worker + Durable Objects chạy trận. QA dùng Worker và preview riêng, không dùng bí mật/namespace production.

## 2. Cấu trúc repo (đã đối chiếu hai Git tree đầy đủ)

| Khu vực | Tệp trọng tâm | Trách nhiệm |
|---|---|---|
| Gốc | [index.html](https://github.com/minus-poton/BonkLand/blob/dev/index.html), README, AGENTS | Entrypoint PvE; nạp các script theo thứ tự; luật làm việc. |
| Quy tắc | [.vacp/START.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/START.md), RULES, CANON, ARCHITECTURE, DECISIONS, baseline.json | Quyền, luật đã duyệt, checkpoint, hash; không tự sửa luật cho khớp test. |
| Thiết kế | [design_docs](https://github.com/minus-poton/BonkLand/tree/dev/design_docs), hero specs | Roster, nhiệm vụ, art và luật; ROSTER sinh tự động, nguồn số là code. |
| Tướng | [heroes](https://github.com/minus-poton/BonkLand/tree/dev/heroes), [registry.js](https://github.com/minus-poton/BonkLand/blob/dev/src/heroes/registry.js) | 11 hero: hero.js, combat.js (nếu có), art.js, sprite/âm thanh, spec. Nguồn PvE/dev, không gộp art từ dự án khác. |
| Mô phỏng | [src/engine](https://github.com/minus-poton/BonkLand/tree/dev/src/engine) | state, match, world, arena, combat, bot, HUD/XP, render/VFX/audio. |
| Kỹ năng/lõi | [src/skills](https://github.com/minus-poton/BonkLand/tree/dev/src/skills), [src/passives](https://github.com/minus-poton/BonkLand/tree/dev/src/passives) | Projectile/poison/va chạm; definitions và hình mở rộng. |
| UI PvE | src/ui/lobby.js, touch.js, spriteRenderer.js; styles | Chọn tướng, điều khiển, canvas sprite. |
| Tài nguyên | assets/arena, assets/ready, heroes, pose*/combo*/spin | Bản đồ, vật thể, ảnh & sheet, fallback legacy. Không phải mọi tệp tải lúc mở. |
| Online | [online](https://github.com/minus-poton/BonkLand/tree/61d213ad6418629bb051bd7a3b3d788040cbceff/online), online-play.html | Worker authoritative, generator, Delta, client renderer/lobby, test, bằng chứng. |
| QA/đóng gói | tools/qa; tools/sync_repo.py; online/tools; online/tests | Kiểm chức năng, art, cân bằng, hash, UI thật, transport. |
| Điều phối | [ops/bonkland-coordination](https://github.com/minus-poton/BonkLand/tree/ops/bonkland-coordination/ops) | Nhiệm vụ, exact SHA, lịch sử phát hành, tài liệu này. |

Git tree main 1.104 blob/116.838.505B; dev 998 blob/115.791.210B. Tài nguyên giống nhau giữa hai tree; mọi common file trong src/heroes/assets trùng blob **trừ src/engine/bot.js** (IQ đã tích hợp main khác dev). Main có 109 file online riêng. Không đánh đồng số liệu bot hai nhánh. Đây là kích thước source Git, **không** phải download trang.

## 3. Vòng đời một trận Online

```mermaid
stateDiagram-v2
    [*] --> Lobby
    Lobby --> Queue: Chơi ngay
    Lobby --> Invite: Tạo phòng / nhập mã
    Queue --> Lobby: Hủy hoặc hết hạn
    Invite --> Lobby: Rời hoặc hết hạn
    Queue --> Preparing: >=2, 5s gom thêm / 10 ngay
    Invite --> Preparing: Chủ phòng bắt đầu, >=2
    Preparing --> Running: Ready barrier
    Preparing --> Lobby: Thất bại / hạn mức
    Running --> Running: mất mạng → bot; trở lại đúng actor
    Running --> Result: tick 21600 (360s)
    Result --> Lobby
```

**Quota chỉ giữ chỗ khi admission vào chuẩn bị**, không tính mở phòng đơn; chuẩn bị có thể thất bại vẫn giữ phần quota đã đặt, không có tự trả phí. 10 phút room waiting TTL, chuẩn bị tối đa khoảng 30s; 3 trận chuẩn bị/active đồng thời, 12 phòng chờ, hạn mức 65k đơn vị theo ngày, tối đa 50 trận 2 người, 15 trận 10 người. 07:00 ICT reset UTC. Tách phòng chờ và trận; server code [room.mjs](https://github.com/minus-poton/BonkLand/blob/61d213ad6418629bb051bd7a3b3d788040cbceff/online/server/room.mjs). Admin status [ops-match-status.md](https://github.com/minus-poton/BonkLand/blob/61d213ad6418629bb051bd7a3b3d788040cbceff/online/proof/ops-match-status.md) dùng Data Studio read-only; 0 xác nhận tại thời điểm query, không phải khóa chặn trận mới.

## 4. Vòng lặp engine và quyền dữ liệu

```mermaid
flowchart LR
  Input["Input hợp lệ / bot quyết định"] --> Step["match: 60 bước/s"]
  Step --> Arena["arena/world: nấm/đồ/boss/vòng"]
  Step --> Combat["combat/projectiles: đòn, CC, va chạm"]
  Step --> State["state/HUD: HP, XP, lõi, KDA, kết quả"]
  Arena --> State
  Combat --> State
  State --> View["Projection theo người xem: ẩn bụi, props, events, self"]
  View --> Delta["makeDelta: tối đa 15 lần/s; keyframe 2s"]
  Delta --> Client["applyDelta, onState, onlineApplyFrame"]
  Client --> Render["Canvas 2D: nội suy hình nhìn thấy; HUD/VFX/SFX"]
```

- PvE: index → match.js `stepMatch`, `stepCombatFrame`, `loop`; bot.js `smartBot`, botLook, botReadFight, botTrack, botPosition, botEngage; arena/world `wild.tick`, item/neutral.
- Online: Worker nhận HTTP create/quick/join → Directory reserve → MatchRoom WebSocket auth token → `start/beginActive` → `pump` fixed step 1/60, mỗi batch tối đa 8 step bù, projection riêng mỗi người, keyframe/delta. Không raw state ở client và không có bước PvE local. Bản đồ gửi một lần, input là ý định không phải kết quả.
- Client: bonk-online-client.mjs quản phiên/heartbeat/reconnect/input, shared/view-delta.mjs khôi phục snapshot; online-render.js onlineBoot/onlineApplyFrame/onlinePaint/onlineCommand vẽ. presentation.js quản lobby/room/result; production builder tạo lớp sảnh public và portrait helper. Không cho client tính kết quả sát thương.
- Server runtime sinh từ source dev+IQ exact hash qua `online/tools/build-engine.mjs` và 7 generator module có manifest; không chỉnh tay runtime. UI generator `build-online-ui.mjs` tạo lớp tương thích render, production builder `pages-production-build.mjs` tạo dist offline-free riêng. 
- VFX/âm thanh chỉ nhận event thật, không chạy gameplay. Các hook gameplay nằm trong art.js của một số hero/vật thể legacy; generator phải giữ phần gameplay cần thiết, không bỏ chỉ vì tên file art.

## 5. Kiểm từ trên xuống: ai duyệt phần nào

| Thứ tự | Tầng | Điều phải chứng minh |
|---|---|---|
| 0 | Quy tắc, branch, release | Exact SHA; quyền giữa dev/main/QA; không deploy giữa trận; rollback. |
| 1 | Hạ tầng/ngân sách | Hạn mức, độ sẵn sàng, runtime room, mất kết nối, quá tải, chi phí đo thực. |
| 2 | An toàn/dữ liệu mạng | Không giả stats, không leak người ẩn, token/đột nhập phòng, đồ/event, giới hạn input và retry. |
| 3 | Engine/luật gameplay | Tick 360s, hitbox chuột, bom, boss, respawn, KDA, lõi, tướng; đọc canon, không tự đổi. |
| 4 | Bot & cân bằng | AI nhìn thấy thật, sai số/độ trễ, dash/retreat/hồi phục, đo class-first theo seed; không buff bằng winrate đơn lẻ. |
| 5 | UI, tải trang | Chọn tướng sảnh, tìm trận, mời riêng, lỗi rõ, tải tối thiểu trước ready, giảm hình nhòe. |
| 6 | Hiệu năng & bộ nhớ | Cold/warm lobby, ready, bước sim, view/delta, FPS p95/p99, heavy scene, RAM, audio; cùng fixture. |
| 7 | Nghiệm thu | Code test → native actual entry → 2 browser full match → WAN smoke → human; ghi NOT_RUN, không dùng máy yếu user chạy soak. |

Mỗi mục nhận PASS/FAIL/RISK/NOT_RUN theo bằng chứng đúng SHA. Ưu tiên lỗi phá trận, lộ dữ liệu, nghẽn và giảm tải có đo được. Các chỉnh rule, hero balance, model hoặc thay renderer phải chủ duyệt. Chỉ lấy lại kết quả cũ nếu exact scope/hashes phù hợp.

## 6. Cấu trúc giữ lâu dài

- main hiện Cloudflare Pages + Worker, dev PvE. Bạn owner giữ Test-plan-1, qa/online-ui-polish. QA kỹ thuật qa/online-render-cis / IQ qa/iq-final-cis. Ops chỉ docs. Archive không build. 
- Đọc [audit thực tế](SYSTEM-AUDIT.md) để biết vấn đề và thứ tự xử lý. Không tự đồng bộ main/dev chỉ vì diverged ancestry; so blob và chỉ merge phạm vi đã duyệt.
