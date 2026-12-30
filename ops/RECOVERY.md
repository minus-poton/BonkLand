# BONKLAND — Sổ tay khôi phục khi đổi hoặc mất AI

Cập nhật 30/12/2026, 15:17 ICT. **Bản chính Online beta đã mở; xem mục LIVE bên dưới và QUEUE.** **Đọc file này trước; đọc [QUEUE.json](QUEUE.json) để biết mốc mới nhất.** Đây là hướng dẫn tiếp quản, không phải phê duyệt đổi luật. GitHub là nguồn bàn giao; cuộc trò chuyện, workspace cục bộ, quota, tên AI có thể mất. Owner Robert là người chốt gameplay, art, balance và phát hành. Không nhập chung mã hoặc tài nguyên Vạn Đạo/Valdoria.

## 1. Bắt đầu trong 5 phút

1. Đọc [START-HERE.md](START-HERE.md) và [QUEUE.json](QUEUE.json); xác định đúng công việc, người đang làm, nhánh và exact SHA. Nếu HEAD khác, xem diff trước khi dùng lại kết quả; không tự lấy main làm nguồn mới nhất.
2. Luật dự án nằm trên dev: [.vacp/START.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/START.md), [.vacp/RULES.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/RULES.md), [.vacp/CANON.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/CANON.md), [.vacp/TASKS.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/TASKS.md), [AGENTS.md](https://github.com/minus-poton/BonkLand/blob/dev/AGENTS.md), [.vacp/CHECKPOINT.md](https://github.com/minus-poton/BonkLand/blob/dev/.vacp/CHECKPOINT.md). Đọc yêu cầu owner mới nhất. Nếu khác checkpoint lịch sử, không tự suy luận luật; kiểm source actual và hỏi owner nếu thay đổi quyết định.
3. Chọn nền đúng scope; `git status`, `git fetch origin`, `git rev-parse HEAD`, dùng checkout riêng. Không ghi đè thay đổi người khác. Ghi rõ source SHA trước/sau.
4. Chạy test nhẹ liên quan trước; test thật entry point khi thay UI. Đừng chạy lại mô phỏng lớn nếu mã và cấu hình không đổi; tránh soak nặng trên PC của owner. Báo PASS/FAIL/NOT_RUN rõ ràng, không sửa kỳ vọng cho vừa kết quả.
5. Cập nhật GitHub bằng báo cáo và exact commit, rồi bàn giao qua `QUEUE.json` (Cis/điều phối là writer của bảng). Không gửi dữ liệu riêng/token/mã QA lên repo công khai.

## 2. Tám nhánh hiện hành

| Nhánh | Ai làm/để làm gì |
|---|---|
| main | Bản production Cloudflare; không tự merge/deploy |
| dev | Mã PvE, engine, IQ, hero spec, cân bằng; owner giao scope |
| Test-plan-1 | Bạn của owner, **không đụng hoặc xóa** |
| qa/online-ui-polish | Bạn của owner chỉnh UI; chỉ đọc commit đã push để tích hợp, không ghi vào nhánh của họ |
| qa/online-render-cis | Cis tích hợp/test Online, preview Cloudflare; không đổi production |
| qa/iq-final-cis | Codex IQ + bằng chứng; giữ đến khi đo kiểm xong |
| ops/bonkland-coordination | Docs/bảng điều phối, không dùng mã đây làm baseline |
| archive/bonkland-checkpoints | Archive các refs cũ; [README và SHA](https://github.com/minus-poton/BonkLand/tree/archive/bonkland-checkpoints), phục hồi bằng checkout exact SHA. Không build. |

Không tự tạo/xóa thêm branch nếu không cần và không force-push; khi cần archive phải kiểm HEAD chính xác và lưu lịch sử trước.

## 3. Nguồn chuẩn gameplay và art

- Code chạy thực: [src/engine](https://github.com/minus-poton/BonkLand/tree/dev/src/engine), [src/heroes](https://github.com/minus-poton/BonkLand/tree/dev/src/heroes), [heroes](https://github.com/minus-poton/BonkLand/tree/dev/heroes), [src/passives](https://github.com/minus-poton/BonkLand/tree/dev/src/passives), [index.html](https://github.com/minus-poton/BonkLand/blob/dev/index.html). Hồ sơ [ROSTER.md](https://github.com/minus-poton/BonkLand/blob/dev/design_docs/ROSTER.md) sinh từ source bằng `python3 tools/sync_repo.py`; không sửa bảng sinh tự động để thay chỉ số. Mỗi `heroes/<slug>/spec.md` mô tả kit. Đối chiếu luật canon với bản thực tế và owner.
- `dev/README.md` hướng dẫn chạy và điều khiển, nhưng còn chỗ ghi 15 bot/16 người từ bản cũ. Tại dev `4b408fb` actual `src/engine/match.js` `dealBotHeroes(matchMode==='ffa'?9:8)`: FFA offline đang bắt đầu 1 người +9 bot; Online QA 10 slot, tối thiểu 2 người thật. Không sửa luật để "khớp README cũ".
- Trận 6 phút, ranking số mạng trước, so KDA khi bằng mạng; đồng thời chỉ tính đòn hợp lệ còn tầm tại lúc chạm. Chuỗi hạ gục nhanh 10 giây; hạ gục là đòn kết liễu. Bụi/cỏ che người từ bên ngoài; không bám mục tiêu khuất. Chọn nâng cấp mỗi 3 cấp, tối đa 5, trận vẫn chạy. Dash dùng thể lực thực tế theo class; không áp một con số lịch sử 3 cho mọi tướng, đọc roster hiện tại.
- Đã duyệt bấm đúng pixel địch nhìn thấy quy về tâm va chạm một lần, không lock-on theo địch; đánh đất theo hướng tự do. Bom chạm bật lên và rơi tại chỗ nếu không trúng góc đánh; nếu trúng đổi hướng đòn thực. Tham chiếu checkpoint 30/12 và owner; không thêm aim-bot.
- Bot phải giống người: phản ứng có độ trễ, sai số ngắm, có giới hạn tầm nhìn, không dùng thông tin ẩn/cooldown riêng không nhìn thấy, không buff stats ẩn. Tối ưu quyết định tấn công/rút/route/dash/vật phẩm; không cân bằng tướng bằng winrate đơn lẻ. Phân nhóm trước tướng, so KDA khi số mạng bằng nhau, tách bộ kit/lõi/vật phẩm/thiên lệch bot. Tính mẫu theo seed/trận, không coi các actor trong một trận độc lập. Giữ hướng art pixel chibi đã duyệt, native Canvas2D mặc định; không thay model, VFX/âm thanh hoặc phát hành khi chưa duyệt. Không dùng tài nguyên Valdoria, không mở rộng tính năng tự ý.
- AGENTS.md tham chiếu bộ mẫu VFX của owner `BonkLand-VFX.zip`. Đó là phụ thuộc ngoài GitHub được ghi tên, không đảm bảo bản gốc còn trong repo; nếu thiếu file gốc, yêu cầu owner cung cấp, không tái tạo art đã duyệt. Không coi workspace cũ là nguồn bắt buộc.

## 4. Mốc thực tế và việc đang chờ

Đọc Queue trước vì SHA bên dưới là checkpoint, không tự cho rằng mới nhất.

| Vai trò | SHA và trạng thái ngày 30/12 |
|---|---|
| Dev Balance V2 | [4b408fb4fe2bd77763fda02001487d57fb6905bf](https://github.com/minus-poton/BonkLand/commit/4b408fb4fe2bd77763fda02001487d57fb6905bf), owner đã sửa, không đổi bot.js ở riêng commit V2 |
| IQ mới | [0cc826ee0132d281333d3a8d5517f0e373fa4db3](https://github.com/minus-poton/BonkLand/blob/0cc826ee0132d281333d3a8d5517f0e373fa4db3/HANDOFF.md), QA cũ, V2 + bot mới được thử riêng; flank 66→30/72 ca tử vong, 112 targeted tests, FFA 45s smoke; **chưa FFA dài V2+IQ** |
| UI | [33c9775ba3026b810aec168ef86ba9311b822459](https://github.com/minus-poton/BonkLand/commit/33c9775ba3026b810aec168ef86ba9311b822459), đã tích hợp; bạn owner có thể push bản khác |
| QA Online đang chạy | [760b68b86d7f7c4d514fddb60b8503c83c030002](https://github.com/minus-poton/BonkLand/commit/760b68b86d7f7c4d514fddb60b8503c83c030002), pin gameplay IQ `5a42923-online-v2`; **chưa phải Balance V2 + IQ 0cc826e**. [Proof mới nhất của lần này](https://github.com/minus-poton/BonkLand/blob/03fc9e65869163de91946bd16989910c5ff317fe/online/proof/ui-polish-integration.md) |
| Main production | [7398cfd4875a6fc8ed0d3d36767dd4ecff6c3464](https://github.com/minus-poton/BonkLand/commit/7398cfd4875a6fc8ed0d3d36767dd4ecff6c3464), vẫn khác Online QA |

Pipeline: Minus đo V2 engine cố định, chỉ thay bot.js từ IQ mới, cùng seed/cấu hình; kèm raw, lý do cơ hội đánh/khiên/dash hợp lệ, full FFA. Dữ liệu 11.056 lượt trước kia đo dev 1bc331d, không phải V2. Báo cáo Excel trước đó được owner cung cấp cho Codex; nếu AI khác cần bảng gốc mà không có GitHub artifact, hỏi owner cung cấp, không giả định số liệu có thể khôi phục từ tóm tắt. Dot phân tích đề xuất (không sửa stats), Cis kiểm tương thích Online và release. [Bàn giao mới nhất](https://github.com/minus-poton/Myriad-paths/pull/1#issuecomment-8213681394) chỉ là kênh giao tiếp owner duyệt; tuyệt đối không dùng mã Vạn Đạo hoặc Valdoria. [Fallback 6 cặp FFA](https://github.com/minus-poton/BonkLand/tree/76875df458319138dbc720d1661ec2dda822dfa3/tools/qa/iq-cis-fallback) và [144 cặp duel](https://github.com/minus-poton/BonkLand/tree/dba48b2f201f379be7fba3189ad6b5523657226c/tools/qa/iq-independent/paired-range) là Cis trên IQ cũ, không phải Minus mới.

## 5. Chạy PvE và khôi phục Online

PvE: checkout dev theo SHA mong muốn, Python 3/Node.js, `python3 -m http.server 8000 --bind 127.0.0.1` tại root, mở localhost:8000. `python3 -B .vacp/check.py`, `python3 -B .vacp/check.py test`, `node tools/qa/bot15/decisions.cjs`; không đổi yêu cầu test chỉ để pass.

Online là trang riêng `online-play.html`; server Cloudflare Worker + Durable Objects xử lý toàn bộ luật, bot, thời gian, RNG, sát thương và visibility; client chỉ gửi input, render snapshot, không tự tính trạng thái hoặc nhận địch khuất. Tối thiểu 2 người thật, 10 slot, chỗ trống bot tên ngẫu nhiên; mã phòng 6 ký tự. QA access khác mã phòng, giữ khóa test để tránh người lạ tiêu hạn mức. Khi reconnect bot thay tạm tới lúc client sẵn sàng. Server 60Hz/snapshot15Hz, keyframe 2s, readiness barrier. Không tự mở wildcard origin, tăng quota/gói trả phí hoặc đưa mã QA vào public assets.

- URL QA: https://qa-online-render-cis.bonkland-play-1qo.pages.dev/online-play
- Cloudflare Pages project `bonkland-play`; production branch main, preview auto deploy None, chỉ retry đúng branch `qa/online-render-cis`. Worker `bonkland-online-qa`; neutral hostname `bonkland-online-qa.bonkland-network.workers.dev`. Bindings `DIRECTORY`, `ROOM`, SQLite migrations v1 trong `online/wrangler.jsonc`. Env names `PUBLIC_HOST`, `ALLOWED_ORIGIN`, `QA_PREVIEW_ORIGIN`, `REQUIRE_QA_ACCESS`; secrets `QA_ACCESS` và `RATE_PEPPER` đặt trực tiếp trong Cloudflare, không lưu giá trị vào GitHub. Người tiếp quản cần quyền account Cloudflare chính chủ để deploy/rollback; nếu mất bí mật, chủ đặt/rotate lại theo quy trình an toàn và phát lại code QA riêng, không công khai.
- [Cấu hình và lệnh build](https://github.com/minus-poton/BonkLand/blob/qa/online-render-cis/online/docs/RENDER-HANDOFF-VI.md) là hướng dẫn lịch sử; **xem SHA mới và proof ở mục 4 trước khi triển khai**. Build Pages copy dist theo script `online/tools/pages-preview-build.sh` đúng QA branch, không copy server/proofs/secrets. Chỉ thay generator/manifest theo baseline mới có diff được review, không sửa trực tiếp generated output. 
- From exact QA checkout: `node online/tools/build-online-ui.mjs .`; `cd online && npm ci` nếu lockfile tồn tại (hoặc npm install theo package pinned); `node tools/build-engine.mjs --root .. --test`; `npm run dry-run`; chạy `npm run test:render`, `npm run test:network`, `npm run test:prepare`, `npm run test:transport-opt`, `node tests/event-parity.test.mjs`, `node tests/public-cues.test.mjs`; Chromium/Playwright test UI native, fixtures và soak. `.qa-build`, node_modules, secrets không commit. Đọc entry test script để bundle Worker trước khi chạy native nếu cần.
- Trước production: exact source UI + server cùng version, privacy/auth, 2 browser real 360s, hosted smoke/soak và user playtest; xác minh Main/dev không đổi trong QA, không thông báo "hoàn chỉnh" nếu chưa có bằng chứng. Latest UI QA đã qua 134 render/event/cues, 2-context local native happy path/reconnect/result fixture, hosted create/auth/lobby; **exact full 360s chưa có**. Hai hosted 360s cũ chỉ cho version 86d84f1, không chuyển kết luận.
- [Cloudflare usage lịch sử](https://github.com/minus-poton/BonkLand/blob/20154c2e64fec2eb85ead60993247ae0d99bcb0c/online/docs/QA-DEPLOYMENT-VI.md): 2 scripted humans +8 bots ~21.03MB/match, ~46.15 GB-s, ~396 billed WS equivalents + overhead. Không suy đoán giới hạn cho 10 người; Free reset 07:00 ICT theo quota tại thời điểm đo. Kiểm chính sách hiện tại trên [Cloudflare pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) trước thay đổi.

## 6. Điều không nằm trong GitHub

Đừng ghi thông tin đăng nhập, token OAuth, API key, QA access, mã OTP, cookie vào bất kỳ nhánh nào. Owner cần giữ tài khoản GitHub và Cloudflare cùng phương thức khôi phục an toàn; các secret giá trị hiện tại ở Cloudflare, có thể rotate. Lưu bản art/VFX mẫu bên ngoài và Excel mô phỏng có thể cần vào một thư mục owner quản lý riêng; nếu muốn xuất bản dữ liệu không nhạy cảm thì phải chốt phạm vi. Mọi workspace tạm không được coi là backup. Mỗi AI trước lúc dừng phải push/ghi báo cáo đã xác minh hoặc nói rõ phần chưa push.

## 7. Prompt khôi phục cho AI mới

> Bạn tiếp quản BONKLAND repo minus-poton/BonkLand. Đọc ops/bonkland-coordination/ops/RECOVERY.md, START-HERE.md và QUEUE.json, rồi đọc .vacp/START.md, RULES.md, CANON.md, AGENTS.md trên dev. Xác minh nhánh và SHA hiện tại, báo phần đã chạy thật và chưa chạy. Chỉ làm task được owner giao, giữ nhánh của bạn owner và không dùng Valdoria/Vạn Đạo. Không tự sửa luật/stats, merge main/dev, deploy hoặc phát sinh phí. Đặt câu hỏi nếu canon xung đột; báo cáo exact SHA và lệnh test kèm PASS/FAIL/NOT_RUN. 

## 8. Bổ sung 14:38 ICT: ưu tiên Online ổn định trước cân bằng hoàn hảo
Owner xác nhận có thể cân bằng sau khi mở Online; không chờ winrate hoàn hảo mới thử game. Ưu tiên tạo/vào phòng, trận hoàn chỉnh 360s, reconnect, quyền riêng tư, lỗi nghiêm trọng và trải nghiệm người thật, rồi QA preview. Có thể cập nhật IQ và chỉ số giữa các trận theo owner duyệt, không thay phiên bản giữa trận đang chạy. Không đồng nghĩa đã duyệt bỏ QA access hoặc merge main.

Candidate V2 + IQ + Online chính xác [c76bfc9](https://github.com/minus-poton/BonkLand/tree/c76bfc9a47406d97f7798436e69ef76ea1693c47) với base4b408fb + bot0cc826e + UI33c9775, đã lưu làm parent của archive 298ef90c, 8 nhánh vẫn nguyên; [proof](https://github.com/minus-poton/BonkLand/blob/c76bfc9a47406d97f7798436e69ef76ea1693c47/online/proof/v2-iq-stage/README.md) có tất cả kết quả local/manifest. Đang test exact full 360s trước QA. Chưa deploy candidate, chưa có đầy đủ FFA độc lập. Xem QUEUE để cập nhật.

## 9. Bổ sung 14:53 ICT: Online V2 QA đã cập nhật
- Online QA đã chuyển exact code `213ca4f45728eefe75d1c3b6e8373cb5a46d2c31`, page `1ac4f9fe-81ac-44bc-8619-18b9b8c31179`, Worker `00e6c227-826a-4308-9bb8-6b2e679fb827`. [Proof deployment và 360s](https://github.com/minus-poton/BonkLand/blob/86f3e2c194e4df3bfb6a79b671ae5545ddc68714/online/proof/v2-iq-stage/README.md). Exact full 360s local two browsers +8 bots PASS; cloud browser tạo phòng thật PASS. Không claim full WAN/Windows/human. Giữ QA code; production main chưa thay.
- Dev [3029dd1](https://github.com/minus-poton/BonkLand/commit/3029dd1a1b86656d452114e6d65f045b7662d3f4) owner duyệt Jackpot biến hình vẽ cùng cây thật và 3 HP giả, chỉ visual; 12/12 native RGBA giống hệt, không đổi stats/hitbox/absorb/movement/fruit. GitHub Pages đã xác minh. Không có patch này trong deployed Online V2 ở trên; tích hợp Online visual theo lượt kế tiếp. V2 balance/measurement engine vẫn pin4b408fb như trước.

## LIVE — 30/12/2026 15:17 ICT
- Public beta: https://bonkland-play-1qo.pages.dev/; main `8ef770219b918daf76f95d14c0c7cc7eec5428fe`. Pages deployment `29a91df9-5967-4c7e-8610-fd26d3ee2404` success; build output exact index SHA256 28b1c6f715a3d005ef77701edbfde3ebef05e9797c5357c9e9666bb7e4f32c4e, 611 files, 109488597 bytes. Worker bonkland-online version `b864c4d5-e23e-4195-9c0c-2ad5a14b587d` after production secret added; separate QA unaffected.
- [Release proof](https://github.com/minus-poton/BonkLand/blob/8ef770219b918daf76f95d14c0c7cc7eec5428fe/online/proof/production-beta-release.md), [full native log](https://github.com/minus-poton/BonkLand/blob/8ef770219b918daf76f95d14c0c7cc7eec5428fe/online/proof/production-full-native-soak.log), [guardrails](https://github.com/minus-poton/BonkLand/blob/8ef770219b918daf76f95d14c0c7cc7eec5428fe/online/proof/public-beta-guardrails.md). Exact public-mode two Chromium +8 bots full 360s pass, 10/10 final result rows and same-actor reconnect, zero page/console/render/request errors. Prior hosted QA full 360s authoritative pass; final DOM selector old, scope only. Actual production root via two browser tabs: one created a 6-character invite with no QA field; second joined, both displayed 2 humans/8 bot slots, host-only start enabled. Both left without match start (conserve Free); player-hardware/human matches NOT_RUN. No raw secret in Git.
- Free shared/day: 65,000 weighted units/day, 400×humans+200 on admitted preparation, max 50 starts/day for 2 humans or 15 for 10-human groups, 3 concurrent preparing/active and 12 waiting. 30s abandoned waiting grace/host handoff; active bot takeover+return. Quick requires 2 humans, 5s countdown, 10 humans start immediately. Cap rejects rather than purchases; not proof against distributed ingress exhaustion. Reset 07:00 ICT. QA remains gated. Do not modify live Worker mid-match unless emergency; no paid upgrade without owner.
- Next: user and friends human Online playtest; monitor errors and Free quotas. Balance/bot/UI continue in proper dev/friend/QA branches; only owner-authorized tested promotions to main. Do not change matchmaking timing without owner input; use real wait/roster data before adjusting.

## 15:39 ICT — Lobby hotfix + admin status LIVE
Main `61d213ad6418629bb051bd7a3b3d788040cbceff`, Pages `ae2b6f88-3259-4648-ae8e-f1920ef0273d`, Worker `7980d26d-6445-4dc9-8828-ff025bac1b1a`. [Bản web](https://bonkland-play-1qo.pages.dev/?v=61d213a). Actual quick timer/hủy, invite-only card, join default verified; 11 hero portrait tests PASS, exact short native game/rejoin PASS. Account-only `ops_match_status` table verified in Data Studio returning 0 active/preparing. No public admin API or identifiers. Read [ops-match-status.md](https://github.com/minus-poton/BonkLand/blob/61d213ad6418629bb051bd7a3b3d788040cbceff/online/proof/ops-match-status.md) for the safe SELECT; no mutation, missing row UNKNOWN. New architecture map [ARCHITECTURE-MAP](ARCHITECTURE-MAP.md), [SYSTEM-AUDIT](SYSTEM-AUDIT.md), source & progress QUEUE.
