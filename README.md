# BONKLAND — Kho lưu mốc QA và nhánh cũ

Chủ dự án duyệt dọn các nhánh thừa ngày 30/12/2026. Không thay code `main`, `dev`, `Test-plan-1` (nhánh bạn của chủ), UI hoặc bản triển khai. Commit archive này có tất cả mốc cũ bên dưới là commit cha, vì vậy toàn bộ lịch sử, mã và bằng chứng vẫn được Git giữ. Không dùng để build/deploy hoặc trộn các prototype cũ vào game. Muốn phục hồi, tạo nhánh từ SHA chính xác.

| Nhánh cũ | Mốc commit | Nội dung |
|---|---|---|
| `perf/dev-audit` | [`16d0fbc`](https://github.com/minus-poton/BonkLand/tree/16d0fbcf856d23b4075b496e4e42f36f543cc8bf) | Merge dev Kawakami Hoành Đao update and refresh script versions |
| `qa/cloudflare-room-poc` | [`faf49e8`](https://github.com/minus-poton/BonkLand/tree/faf49e85dbaa9bd5cb31f203875c74374400e986) | Restrict test Worker to owner-approved neutral hostname; turn off version previews |
| `qa/iq-ffa-cis-fallback` | [`76875df`](https://github.com/minus-poton/BonkLand/tree/76875df458319138dbc720d1661ec2dda822dfa3) | [skip ci] Add Cis supplemental paired FFA evidence (not Minus) |
| `qa/iq-independent-audit` | [`dba48b2`](https://github.com/minus-poton/BonkLand/tree/dba48b2f201f379be7fba3189ad6b5523657226c) | [skip ci] Record independent paired range duel IQ countercheck |
| `qa/online-gameplay-parity` | [`56f7648`](https://github.com/minus-poton/BonkLand/tree/56f764852f66a38212beb32096e7db560b962ba1) | QA: capture 88 headless BonkLand gameplay parity cases and input anomalies |
| `qa/online-integration` | [`a55ed90`](https://github.com/minus-poton/BonkLand/tree/a55ed9086079d6687cfd46683309706ed3e4f15f) | [skip ci] Add isolated Online QA backend and UI transport v2 |
| `qa/online-render-contract` | [`afa5349`](https://github.com/minus-poton/BonkLand/tree/afa5349c42c15674e18a8598828c6f740581f540) | QA: document server-authoritative FFA render contract and probe visibility and gameplay dependencies |
| `qa/online-with-iq` | [`33c9775`](https://github.com/minus-poton/BonkLand/tree/33c9775ba3026b810aec168ef86ba9311b822459) | Brighten online lobby and waiting room with mint and cream palette |

## Báo cáo đang dùng
- [FFA dự phòng Cis (không phải Minus)](https://github.com/minus-poton/BonkLand/tree/76875df458319138dbc720d1661ec2dda822dfa3/tools/qa/iq-cis-fallback)
- [Duel IQ đối chứng](https://github.com/minus-poton/BonkLand/tree/dba48b2f201f379be7fba3189ad6b5523657226c/tools/qa/iq-independent/paired-range)
- [Online UI tích hợp](https://github.com/minus-poton/BonkLand/tree/33c9775ba3026b810aec168ef86ba9311b822459)
- [Bản QA live + bằng chứng](https://github.com/minus-poton/BonkLand/tree/qa/online-render-cis)

Giữ `main`, `dev`, `Test-plan-1`, `ops/bonkland-coordination`, `qa/online-ui-polish`, `qa/online-render-cis`, `qa/iq-final-cis` (Minus đang chờ đo). `qa/online-render-cis` thay nhánh staging dư `qa/online-with-iq`; Codex tiếp tục UI ở `qa/online-ui-polish`.

## Mốc làm việc phục hồi 30/12 14:37 · V2 + IQ + Online

- [Candidate c76bfc9](https://github.com/minus-poton/BonkLand/tree/c76bfc9a47406d97f7798436e69ef76ea1693c47): exact dev Balance V2 `4b408fb` + duy nhất bot.js của `0cc826e` + UI polish/Online generated. Tree `8c678a20079e43ea6e0645d26e64b40d781d6c18`, token `4b408fb-0cc826e-online-v2`. [QA proof](https://github.com/minus-poton/BonkLand/blob/c76bfc9a47406d97f7798436e69ef76ea1693c47/online/proof/v2-iq-stage/README.md) + manifest, 607 source/art/style exact, render/event/cue, V2 assertions, readiness, network/capacity/gate, native two-context smoke, bot takeover; **chưa full FFA/360s hosted, không deploy**. Lưu exact commit làm parent của archive, không tạo branch thêm và không thay main/dev/preview. Code sống vẫn xem ops QUEUE. Khi tiếp tục, checkout exact commit, kiểm diff từ base, không build archive HEAD.

## Mốc incremental Online visual 30/12 14:55

- [a4ea5cc](https://github.com/minus-poton/BonkLand/tree/a4ea5ccaff010960292b1790fe0b05f932f7bc1c), sole parent exact QA evidence HEAD86f3e2c194e4df3bfb6a79b671ae5545ddc68714, 10 authorized files. Jackpot tree disguise from dev3029dd1, full genuine same art/three fake bars, no hidden identity or collectible fruit. [Proof](https://github.com/minus-poton/BonkLand/blob/a4ea5ccaff010960292b1790fe0b05f932f7bc1c/online/proof/jackpot-tree-visual.md), 151 focused checks +3 native time pixel matches, runtime byte-identical. Pending next QA/production batch; no deployed ref change. No new branch.
