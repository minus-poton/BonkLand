# Cis R4: bot AI
Base dev e649c56072ad5f3b8e065f9ce6976d39675db52f; only game source changed in this worktree: src/engine/bot.js. No live push, CI, balance, rules or art changes.

## Independent fixtures
- At elapsed time 127–129s on 12 seeded, generated arenas with an unobstructed adjacent interior cell and no change of ring in that window, a disguised bot placed legally 40px from the edge stood still because its path query targeted the distant arena center and exhausted a 240-node local search. An additional 12 fixtures blocked direct entrance with one wall, allowing a real side route. Old: failed 24/24; patched: passed 24/24. Bot walks to a locally reachable interior cell using its normal motion/collision, stopping once the existing 100px margin is reached without breaking disguise.
- After establishing line of sight, shift a rival 5 px behind a wall corner, then begin a fresh attack, before the next acquisition scan. Fix the dodge coin flip in both worlds, allow ordinary stamina/cooldowns. The old bot reads the new unseen attack and dodges, even though no attack was started while visible. Each of 12 occluded cases failed before and passed after; 12 matched visible controls passed in both. After occlusion the bot turns only toward the last observed point until its next look; movement rates and dodge probability unchanged.
- Baseline 12/48; patched 48/48; zero page exceptions. Existing native AI suite 16 seeds ×18 (288/288) plus wallFoe and fixture pass in patched private tree. Native Chromium entered the FFA through mode and hero confirmation. Both initial seeded states and the high-level occurrence counts here are not field prevalence.

## Full FFA
Five reproducible, accelerated 360s matches before/after, with 1 human-controlled slot + 15 randomized bots: grass, edge, artificial starting pile, wall, kite. Baseline / final KO counts: 97/98, 100/102, 122/118, 86/99, 89/94. Earliest damaging interaction unchanged across paired runs (1.20–17.20 s). No non-finite/unsafe-unit violations, missing score clock or browser exception in these matches. Different KO totals are not balance evidence.
Four further patched accelerated 360s FFA matches (two seeds each): actively seek boar and fight (105/119 one-second samples within 190px), and try to follow one named bot while targeting others (23/45 one-second samples within 150px). Legal in-game controls only after initial selection; no forced item or bot cooperation. 104/99/102/117 KOs respectively. All four matched 360s, 16 entrants and no invalid tracked state or page errors. Max displacement <2.5px in 1-second samples while alive, idle, not disguised/shielded/rooted: 1/1/1/2 samples consecutively. Excludes legal shield holds/camouflage, not an exhaustive stuck detector. No wall-clock FPS or Windows compatibility inference.

## Rerun
`BONK_CHROMIUM=/tmp/chromium python3 -B tools/qa/bot15/r4-ai.py [ROOT]`
`BONK_CHROMIUM=/tmp/chromium python3 -B tools/qa/bot15/r4-ai.py ROOT strategies`
`BONK_CHROMIUM=/tmp/chromium python3 -B tools/qa/bot15/run.py cis-ai wallFoe fixture soak:4041:360:grass soak:4042:360:edge soak:4043:360:cluster soak:4044:360:wall soak:4045:360:kite`
Raw logs here: ai-before.jsonl, ai-after.jsonl, ai-before-soak.jsonl, ai-after-final-soak.jsonl, ai-strategies.jsonl. node --check and git diff --check pass. No final full VACP before integrator's authorized manifest update.

## Related independent witness, outside owned file
Bot automatic movement during Jungle Front spin / Druid Bear moving stomp chose nearest alive fighter, then rejected it if hidden. Keeping visible fighter 230px away and moving a concealed fighter 168→470px changed response from 0 to 11.4px/21.0px in nine 60Hz ticks, all four headings and no HP contacts. Referred to combat owner/root: do not filter physical/AoE hits by visibility. Raw output ai-hidden-auto.jsonl; rerun r4-combat-steer-probe.js in integrated R4 runner. Separate from these two bot.js fixes.

Các JSON/JSONL được tham chiếu ở đây nằm trong [raw-evidence.zip](raw-evidence.zip).
