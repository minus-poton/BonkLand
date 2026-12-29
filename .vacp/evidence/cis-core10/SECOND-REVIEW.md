# Independent integration QA — ten approved upgrades

**PASS_SCOPE** on exact commit 3f852ab5d7b7dabeb987892b55c06150a3a8e677, independently detached. Baseline 81c6334257bd5e7fc795193a3a9a2a5f9f5774b9. Current review does not claim human/Windows/network balance acceptance or all game bugs eliminated. No game-code edit by reviewer; no publish/merge/CI.

## Evidence
- 389/389 independent Chromium actual-entry checks, zero JS/HTTP errors recorded. Exact ten new/changed names; IDs unique, removed obsolete bleed/poison tiers not offered. Existing passive JSON unchanged except legacy Độc I declarative poisonTicksExtra:1 (behavior verified 4 ticks); stats/kits unchanged except approved Druid Q/E=300 and Bear Q=260 with updated hint. Actual new reach contacts verified while Pen basic remains285.
- 60/60 independent rerun of exact contact timing matrix: 30/60/90/120/144 FPS, ±1ms and exactly equal contacts, array order swapped, with/without Wolf passive. All kill/charge outcomes correct.
- 561/561 original scoped cases: combat32, simultaneous288, timeline62, ranged41, ghost54, items84. Six original groups pass; zero browser errors.
- Total 1,010/1,010 across these three batteries. They cover the approved scope, not all possible game states.

## Independent scenarios
- Bám Vách Q true wall first, misses/cloud/no-card/shield/enemy-before-wall; actual ≤80 movement, no immunity/extra damage, original pull ~62, interruption and body clearance.
- Chảy Máu normal third + Lao Cắn, base3 ticks vs5, no stacking, no DOT lifesteal, attribution refresh and death/revive.
- Mùi Máu own visible target toward within240, +8%, no away/perpendicular/wrong owner/hidden/wall/morph/dead/too-far stacks, no dash bonus, root and bot walk.
- Độc Thâm E/flask four vs six ticks, Độc I unchanged regular range180; Mầm Phục natural E expiry only, arm/life/radius, owner excluded, first eligible enters, replacement, poison-only, hidden victim not revealed until tick. Sixteen concurrent casters build sixteen traps and traverse sixteen different traps: sixteen consume, sixteen poisoned, legal finite state.
- Nam Châm Nhỏ direct pickup extra20, no bomb/stake/trap buff, no active magnet stacking, full-HP/reserve/occupied pocket/bucket crossing, one XP award with two collectors.
- Lốc Xoáy first lap pull, later-lap push, equal first-hit damage. Hồi Trảm exact natural end returns, no wall/cloud return, no additional return, half-damage and no launch/execute. Đoạt Bảo one per action/CD, not Q/early basic/failed contact, third-party actually collects dropped item. Săn Đuổi one bonus direct E kill within3s and initial cooldown unchanged, no chain, DOT, expiry or death grant.
- 160 actual random bot leveling paths legal and covered all original six core cards. Extended cards level and branch minimum/eligibility; no wrong branch. Choice UI and retention tested.

## Performance smoke (not benchmark)
- 16 equipped actors real simulation, 120 update ticks: p50 0.5ms, p95 1.5ms, all finite/legal.
- All 16 active poison traps, swept-contact motion checks: after stress all16 consumed and16 actors poisoned, 65 ticks p95 0.3ms.
- Actual rendered FFA entry (Chromium headless Linux; native keyboard/mouse): 16 actors, 4.55 game seconds, no freeze, 54.49FPS, p95 33.3ms. Baseline 3.85 seconds, 59.48FPS, p95 16.7ms. Different random game and brief sample: not evidence of causal performance regression or proof of balance.

## Reproduce
    BONK_CHROMIUM=/tmp/chromium python /tmp/cis-core-qa-proof/native.py --root /tmp/cis-core-qa-all --out /tmp/recheck-core --phase all
    cd /tmp/cis-core-qa-all
    BONK_CHROMIUM=/tmp/chromium python tools/qa/bot15/core-spinwolf-timing.py
    BONK_CHROMIUM=/tmp/chromium python tools/qa/bot15/run.py combat cis-simultaneous cis-timeline cis-ranged cis-ghost cis-items
Main artifacts: native.py, fixture.js, all/result.json, all-timing.json, all-regression.jsonl. Baseline and six-core partial evidence retained separately.
