# Independent QA — 15 approved BonkLand upgrades & DOT HP forecast

Exact source tested: 2323cf0 (full hash recorded in source verification below), immutable detached checkout. Second-batch baseline e131115; original catalog reference 81c6334. Real HTTP index and Chromium 158 Linux, deterministic fixtures using actual game engine plus native input and rendered FFA. No source edits, publishing, CI, or media delivery.

**PASS_SCOPE, 1,211/1,211**:
- 590/590 independent new and retained scenarios, no JS/HTTP errors.
- 60/60 exact ±1 ms / simultaneous Wolf bite-melee contact cases across 30–144 FPS and both unit orders.
- 561/561 existing combat32, simultaneous288, timeline62, ranged41, ghost54, items84. All six groups pass with no browser errors.

## Confirmed
- Exact 15 new/changed card names, independent eligibility by level/class/branch, maximum slots and unchanged old passive/hero payloads excluding owner-approved new poison metadata and Q/E300, Bear Q260 reach.
- Previous ten mechanisms and interactions retained, including 16 simultaneous poison seed swept contacts consumed exactly16, 16 victims poisoned, no ghost/duplicate damage.
- Phá Thể Lực: actual third direct hit drains exactly1, clamps fractional stamina to0, first/skill/DOT/KO/miss no drain, zero-stamina victim does not consume successful proc; actual Canvas overhead text. Phá Khiên: directional shield intercept actual third and an actual Pen three-arrow empowered volley, shield broken once, no damage nor stamina drain from that action; 8s cooldown, later independent attack hits normally, overhead text actual Canvas.
- Tiếp Tế: actual two named HUD slots visible and non-overlap. Native K and right mouse use one item, correct FIFO and active shield lowering. Existing auto items unaffected, old one slot unchanged, Nam Châm Nhỏ capacity, both death drops retrievable only after .4, Đoạt Bảo drops first only and promotes second. Third party retrieves drop.
- Chấn Động: true 2s stationary Q footprint, 30% walking-only slow (no self slow, overlap no stack), Rung Chuyển radius, wall clipped, no slow outside sector/range or after expiry. Real path containment and Canvas pixel clipping; no dash slow.
- Phục Săn: native E actual true brush cast=300 (ignores stale flag); outside=160, entering/leaving after cast snapshot unchanged, 640 initial travel velocity, wall/body contact normal, root still blocks, cooldown unchanged, reaches far opponent only when authorized, Săn Đuổi second E snapshots its own cast, no chain, not slowed by Chấn Động.
- DOT HP forecast: independently computed chronological ticks with existing poison/bleed damage, including exact tie ordering, fractional lethal, fractional surviving, FFA deadline, dead owner, guard/inv. CSS red/green actual gradient proportions, Canvas overlay within current HP, no health/status mutation and match real tick damage exactly. Hidden grass/disguise excludes enemy overlay; death/respawn clears. Fractional lethal HUD denominator root correction verified.

## Performance/limitations
Real FFA 16, ~4.28s wall/game, actual controls; 56.25 FPS, p95 16.8 ms. Controlled 16 equipped participants logic p50 .7 ms/p95 2.1 ms, 120 ticks; seed sweep p95 .4 ms, 65 ticks. Short randomized headless smoke, not Windows or a paired FPS benchmark, not evidence of balance, does not prove all possible bugs absent. All15 implementation reviewed here; icon changes made afterwards by other owners need their own entry/cache check.

## Artifacts and rerun
- native.py, fixture.js, PLAN.md, all/result.json, all-timing.json, all-regression.jsonl.
- BONK_CHROMIUM=/tmp/chromium python /tmp/cis-core-qa15-proof/native.py --root /tmp/cis-core-qa15-all --out /tmp/recheck-core15 --phase all15
- cd /tmp/cis-core-qa15-all; BONK_CHROMIUM=/tmp/chromium python tools/qa/bot15/core-spinwolf-timing.py
- cd /tmp/cis-core-qa15-all; BONK_CHROMIUM=/tmp/chromium python tools/qa/bot15/run.py combat cis-simultaneous cis-timeline cis-ranged cis-ghost cis-items

Full SHA: 2323cf003a3ad24765f2b0b6cdffbdefbb53a7c5
