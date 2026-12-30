# BONKLAND — Rà soát hệ thống theo tầng
Mốc source main `61d213ad6418629bb051bd7a3b3d788040cbceff`, dev `3029dd1a1b86656d452114e6d65f045b7662d3f4`. Xem [bản đồ](ARCHITECTURE-MAP.md). Không trộn chứng cứ PvE và Online. Ký hiệu: **PASS phạm vi** = có test/evidence phù hợp; **RISK** = có nhược điểm chưa chứng minh lỗi; **NOT_RUN** = chưa test đúng môi trường. Độ ưu tiên P0 sự cố nghiêm trọng; P1 phá luồng hoặc hiệu năng người dùng rõ; P2 tiết kiệm/độ bền; P3 kỹ thuật dọn dẹp. Không coi mọi risk là bug.

## Kết luận tầng trên (đọc phần này trước)
| Tầng | Hiện trạng | Vấn đề / hành động |
|---|---|---|
| 0. Source, release | 8 role branches, prod/dev/QA độc lập, admin status đã trả 0 trên Cloudflare. Main/Dev code shared chỉ khác bot blob. | P1 giữ manifest, đừng merge whole branch. P2 thêm gate hash và cải thiện deploy window; trạng thái 0 không chặn start mới. |
| 1. Hạ tầng + quota | Worker authoritative, room isolated, caps, watchdog/expiry, heartbeat, bot takeover. | P1 10 người thật chưa soak WAN, đo CPU/DO duration/băng thông chính xác. P2 crash/eviction active không phục hồi toàn trận (chủ phải duyệt nếu thay luật); cần quan sát runtime. |
| 2. Bảo mật + protocol | 1354 ledger,22 public WS,38 QA, chuẩn bị/restore, privacy 33+97+21+16, 17 SQLite status; no client authority. | P1 giới hạn public Free không chống được mọi distributed flood. P2 fuzz dựa source khi schema đổi. Không log token/IP, không tạo public admin endpoint. |
| 3. Engine gameplay | V2+IQ runtime 360s actual native 2 browser, QA WAN authoritative 360s, 10 rows. | Không sửa luật; các tranh chấp canon/test cũ không được coi là lỗi hiện tại. Cần test đúng commit/hero fixture khi nhận feedback. |
| 4. Bot + balance | Main bot khác dev; IQ có 112 targeted & independent test, full FFA transport không đồng nghĩa bot giống người. | P1 chờ báo cáo class-first exact V2+IQ của Minus, xem retreat/dash thật. Không buff/nerf từ winrate đơn lẻ. |
| 5. UI + cold load | Sảnh mới, 11 hero idle chuẩn hóa, input code hiện, tìm/tạo/cancel PASS. | P1 cold lobby 82 tệp ~10.10MB, 71.4% là sheet/base portrait. Tối ưu atlas + selected-only lazy load trước. |
| 6. Hiệu năng | Canvas2D, snapshot 15Hz, 2s keyframe; low mode có adaptive; culling và asset bits có tối ưu lịch sử. | P1 chưa đo exact current on weak Windows user device; P2 server repeated per-view và client per-frame allocations; đo trước thay đổi. Không chuyển WebGL vì kết quả cũ bất lợi. |
| 7. Nghiệm thu | Có repeatable test suite, proof và release docs. | P2 thêm trace cold/warm/prepare, paired exact seeds, report phạm vi; không soak nặng máy user. |

## Tầng 0 — quản trị source và build
- GitHub compare ancestry diverged (main ahead30/behind1 tại thời điểm kiểm, merge-base 4b408fb), nhưng so full tree common src/heroes/assets có đúng một blob khác: main bot.js 5f727892, dev 32d57f7b. Jackpot art cùng blob. Không dùng merge-base diff để suy luận asset thay đổi khi hai nhánh cùng patch độc lập.
- Main repo index PvE (không được serve public) có đúng một stale content-hash script: bot.js stamp 54828b21afa8, bytes 0c37f4a07b21. Online-play và dist/index các stamp SHA12 khớp. **Không phải lỗi live**; future dev promotion phải chạy sync/check đúng source và tái tạo generator. Không chỉnh tay generated runtime.
- Các nguồn quyền: .vacp/ARCHITECTURE.md mô tả engine PvE cũ, tài liệu này bổ sung kiến trúc Online. .vacp/RULES.md & AGENTS.md ưu tiên owner, không sửa stats, art, VFX/âm thanh, main tùy ý.
- Risk: generator ghép chuỗi nguồn và manifest hash; fail-closed tốt, đổi source thường cần cập nhật lớp generator và kiểm lại contract. Gần đây public builder cũng dùng one() anchors. Không bỏ check để build cho qua. Duyệt generator trước deploy; về lâu dài module hóa monolithic global scripts theo đường đi thực tế, không rewrite toàn bộ khi game đang chạy.

## Tầng 1 — hạ tầng
- Production main Worker version 7980d26d-6445-4dc9-8828-ff025bac1b1a; Pages deployment ae2b6f88-3259-4648-ae8e-f1920ef0273d; public artifact 612 tệp/109.498.006B; index SHA256 cd918d47...; QA giữ riêng. Web live smoke sau deploy: quick timer/hủy, mã riêng hiện trước, join visible; không bắt đầu trận để khỏi phí. Data Studio query read-only trả 0 active_or_preparing. 
- Free giới hạn 3 active/preparing, 12 waiting, 65k weighted units/day; 5s quick, 10 phút waiting TTL, hard lease 8 phút. Ở 2 người/8 bot, lịch sử một QA hosted match 360s thật có ~12.284 messages gửi tới 2 client và 1.688 từ client (không có byte totals); ứng dụng không cần polling. Giới hạn không phải bảo đảm vận hành hết 50 trận ngày, do chung quota và khả năng traffic trước app guard.
- Runtime memory-only: nếu DO khởi động lại khi active/preparing, room đánh lost chứ không fake restart. User muốn ổn định thì P1 đo lỗi transport, CPU, duration real Cloudflare trong các trận thật; cân nhắc drain deployment (chặn trận mới, chờ trận cũ) chỉ khi thích hợp, không mặc định thêm state persistence mỗi tick (tốn rất nhiều write).
- Status mirror 1 row SQL khi active lease set thay đổi, không per-frame. Không có public admin route; đọc bằng Data Studio, không truy cập bảng internal.

## Tầng 2 — protocol và bảo mật
HTTP: strict profile, size giới hạn byte, exact Origin/host, QA secret riêng; room code 6 char, token random riêng. WS: unknown room rejected trước DO, verify token + generation, pending TTL 3s, reconnect token bucket được giữ, flood threshold, game action validates finite/range/monotonic seq, no client HP/damage commands. 
- Visibility: runtime view(id) tạo self riêng và projection của actor/boss/props/projectile/event nhìn thấy; đặc biệt hidden actor-bound FX đã lọc, không replay effect cũ khi lộ. Disguise prop không gắn actor identity. Delta chỉ nhận projection, không raw engine. Kết quả server authority.
- Kết quả test exact room source sau status mirror: 1354 budget,22 Workerd WS,38 QA, ready/reconnect,17 mirror SQL. Runtime SHA 99f0da4a... giữ nguyên từ full soak; 97 render/21 event/16 public-cue/33 privacy/17 Jackpot tree projection. Không lặp test không liên quan. Không chứng nhận chống mọi tấn công, đặc biệt volumetric edge/đoạn mạng nhà người chơi.
- Risk: Origin bảo vệ browser chứ không xác thực người dùng độc lập; cap IP/NAT và ledger kiểm front-door. Free traffic inbound có thể tốn quota trước app guard; cân nhắc bảo vệ edge nếu có dữ liệu abuse, không tự mua gói.

## Tầng 3–4 — engine, hero, bot
- Tick `pump` 60Hz, frame every 4 steps. 21600 steps/360s; catch up tối đa 8 mỗi pump, state thời gian/wall riêng. Native full exact runtime 2 clients+8 bots kết thúc 360, 10 result rows, rejoin cùng actor. Tách WAN prior QA PASS_SCOPE. Không có human 10-player full evidence. 
- Nguồn authoritative: state.js, world.js, arena.js, combat.js, match.js, skills/projectiles.js, hero scripts, passives. art.js đặc biệt có gameplay hooks (Jackpot/Pirate/Windwalker/HUD/boss/fruit); đừng bỏ chức năng khi tách renderer. 
- Kiểm trước user yêu cầu code hitbox/aim/dash/bom, bot retreat và skill. Bằng chứng cũ có mâu thuẫn spec Gấu/Druid/Penetrator/XP, cần chủ chốt tại đúng commit, không tự đổi test kỳ vọng. Các phép đo prior bot class 6 matched seeds không đủ cân bằng mới; exact main bot IQ 0cc826e, dev chưa merge. Xem board và [audit lịch sử](https://github.com/minus-poton/BonkLand/blob/dev/design_docs/AUDIT_REVIEW.md), không lặp kết luận old version.
- Ưu tiên kiểm người thật: điều khiển/chuột đúng trên mạng, perception khác RTT, độ khớp hình/hitbox, skill + đồ + mất mạng/rejoin, trận đủ đông. Không đổi hero/rules khi tối ưu hệ thống.

## Tầng 5 — cold lobby: dữ liệu đo được
Native Chromium cloud local, root artifact chính xác, cold cache, không join hoặc gọi API: **82 request/82 tệp, 10.101.927B encoded file bytes**, full 11 portrait visible sau 2.897 ms (~2,9 giây) trên cloud local; không phải WAN download hay thời gian máy user. 53 scripts 1.764.171B; 25 images 8.262.289B; 3 CSS 63.039B; HTML 12.428B. 14 idle/base/walk/variant ảnh hero: 7.217.408B (71,4% tổng). Largest: Penetrator base825k, Dark Slasher base771k, sword idle747k, Pirate idle730k, Poker711k, Lancer685k, hai walk fallback635–641k. Sảnh đang request toàn bộ nhóm `portraits` trong loading.js, kể cả Druid forms; không cần thiết khi người chơi mới chưa chọn.
- **P1 hướng tối ưu có căn cứ**: atlas thumbnail nhỏ từ art đã duyệt, lazy idle chỉ hero đang chọn, render selected khi ready, sau đó prepareRoster tải đúng roster trước trận. Không giảm texture combat, không bỏ tướng, không thay gameplay. Giữ reduced motion/nearest pixel, so avatar tỷ lệ, fallback nếu mất asset, lazy cache khi đổi tướng. Đo paired exact cold vs candidate; so tổng byte, ready, ảnh đúng và game prep. Ghi tách nếu chưa đo WAN.
- P2 tiếp theo: item icon eager ~1 MB; pose1/pose5 base64, sfx.js nặng (~431k). Chỉ defer loading sau khi xác minh tất cả legacy dependencies và audio unlock; không đẩy tối ưu làm chậm prepare barrier mà không đo.
- Không coi 109MB artifact là user tải toàn bộ. Đóng gói 612 files, cache và chỉ tải theo request.

## Tầng 6 — CPU/RAM/transport, tái lập trước khi sửa
- Existing runtime shared source; Canvas2D native default, WebGL từng chậm hơn trên Vega10 user. Culling, asset decode selection, spriteFrame pool, adaptive effects đã có. So cùng seed/tướng/map/renderer và p95, p99; không lấy FPS cloud/headless làm thiết bị người dùng.
- Server `view(id)` lặp visible filter, loot/world scan và scoreboard per viewer; `rankPlace` lặp so sánh O(N²); `makeDelta` dùng nested JSON equality. Với 10 người/15Hz phần này là điểm cần profile, không kết luận bottleneck khi chưa đo. Có thể cache scoreboard/rank theo tick, precompute camera-independent fields, nhưng giữ exact tie rule và visibility. Chỉ dùng parity snapshot/packet equality cho đổi tối ưu thuần.
- Client `onlinePaint` tạo Map previous actors mỗi RAF và lặp camera/HUD/radar/render; `onlineApplyFrame` clone/push arrays mỗi frame mạng. Candidate giảm allocation/lặp lookup hoặc cull offscreen nếu byte/pixel/gameplay equality, đo FPS/draw calls trước/sau. Không đổi 60Hz sim hoặc 15Hz frames vì cảm tính.
- Memory: loader `spriteJobs` WeakMap nhưng registry giữ references, decodedSheets WeakMap giữ cache đến khi sheet mất refs; spriteFrame pool cap256, bitmap budget 8/20MP. Roster loading chỉ hero có mặt, nhưng tích lũy sheet qua nhiều trận có thể giữ bộ nhớ. Cần đo consecutive-match retained decode/menu-return; đừng giải phóng ảnh của hero còn trong match hoặc cut visual.
- Audio unlock, sfx and VFX dense layers cần kiểm thời gian first sound, cap hạt. Không đổi thiết kế VFX/audio khi thiếu owner duyệt. 
- Exact runtime transport test 60 giây mô phỏng, seed10991, 2 người/8 bot: 1.800 projection packets, keyframe 15→30 giảm encoded JSON từ 3.007.795B xuống 2.558.074B (−14,95%); 10 người 9.000 packets, 16.620.371→14.227.789B (−14,40%). Mọi delta reconstruct exact. Kiểm 600 input giống nhau chỉ 1 wire input, giữ edges. Đây là byte snapshot trong simulation, không gồm mọi ACK/WS overhead, không phải billing hoặc WAN 6 phút. Actual billed duration/GB-s chỉ đo Cloudflare đúng trận, không suy từ CPU local.

## Tầng 7 — nghiệm thu và thứ tự sửa
1. Đóng gói bản không truất quyền người chơi; status 0 trước release, guarded tests, main/QA separate.
2. Giảm cold lobby payload P1 (candidate local, ảnh và game prepare phải pass).
3. Đo exact runtime projection + 2/10 client payload/cost; nếu cần tối ưu cache chung không đổi packet.
4. Đo cold/warm prepare & late-game p95 on target browser; chọn một hot loop có bằng chứng; paired replay+native.
5. Các khóa game, bot balance và UI bạn owner trong scope riêng. Bàn giao rõ source, metric, risk.
6. Tối ưu incremental, không đẩy tự động khi chưa duyệt; mỗi patch có baseline/after, rollback; không mở rộng feature.

**Giới hạn:** audit này đã xem top-level tree đầy đủ, luồng chính, các bằng chứng và cold lobby; chưa test mọi kết hợp 11 tướng/lõi/vật phẩm và chưa thực hiện full Windows, 10-human WAN, distributed-abuse stress. Các điểm cần đo được liệt kê thay vì đánh dấu PASS giả.

## Checkpoint 16:01 ICT — bản sửa production đã xác minh
- main `78e4c97fa3c8e9e4ecc88b5fbb7ebec4c7fff9b0`, Pages `60834c89-ad42-4275-ad90-8de547fa6424`, Worker `1994c415-be09-4c95-a43a-d55029acd7f0`; Data Studio xác nhận 0 active/preparing ngay trước deploy; public root create/leave PASS, không tiêu tốn trận.
- 69 cold requests / 3.05 MB so với 82 / 10.10 MB, −69.8% encoded file bytes; atlas static thumbnails và idle selected lazy, 22 portrait checks +11 avatar sizes; exact real WAN cold time NOT_VERIFIED. Font heading tiếng Việt system-ui, loading barrier đợi first authoritative frame; native 2-browser normal/rejoin PASS. Druid 270 checks, 55 cast grid, Canvas crossing pixels 34/34/44→0/0/0 (presentation only); no stats changed. See main `online/proof/lobby-load-latency-hotfix.md` and `druid-projectile-audit.md`.
- Room locationHint `apac-se` for new MatchRooms is best effort. Current Vietnam player RTT NOT_VERIFIED, user had reported 238ms before deployment.
- 15:54 ICT production MatchRoom dashboard: 78 successful requests, 3 client disconnected, 0 CPU/memory/Worker/internal errors, ~3k outgoing WS, 370 incoming, 47.02 GB-s billable duration. Payload byte transfer not surfaced by dashboard; current 2/10 human simulation extrapolations are not actual match billing. Free tier shared with QA + Directory; guard remains 65k units, 50 starts, 3 concurrent until next validated patch.
- Next: actual per-match UTF-8 counters (no public endpoint, no per-frame storage), conservative settlement of completed-match reservation, exact projection allocation improvements; native 10-human public-mode local soak in progress. Pending release, no change to deployed quotas yet.
