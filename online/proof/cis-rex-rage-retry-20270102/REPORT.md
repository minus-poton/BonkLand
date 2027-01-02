# T-Rex angry bite sequence (Cis, 02/01/2027)

Owner reported that the angry T-Rex stopped after its first missed bite, and asked for several bites with precise dash counterplay. Candidate only on current Online base f1957accc4559333c43d82d8b3eff0985f99cc4f; corresponding dev 5bc67808992955199812fd5bf95ea51867ae3227. Existing turtle and Rex-hit renderer fixes retained. No live deployment yet.

## Proposed behavior tested
- Destroying a nearby egg provokes a 12-second rage, with up to three bite starts instead of finishing on first miss. Repeated egg breaks during the same rage/run/bite do not refresh timer, reset animation, or refill attempt count. A successful capture ends the sequence; no rage re-capture after release, normal 2-second release protection.
- Existing rage animation 1.45s, chase speed 260 units/s, bite impact at 0.5s, radius 170 and cone cos>0.38 unchanged. Angry Rex now starts bite inside 96 units rather than 126. It tracks its visible target during the first 0.25s of windup, then fixes direction for last 0.25s. A missed bite plays out the complete existing 1.0s animation (0.5s recovery after impact), then resumes running if timer and attempts remain. Otherwise normal cool-down. A bite already started before the 12s deadline can finish; no new starts after deadline. If no legal visible target or target escapes range, there need not be three bites.
- While rushing, brief invulnerability does not cause Rex to change away from its already visible target; it does not initiate bite during invulnerability. Old visibility/target fallback, safe/clear path and impact checks remain. Hit capture still requires alive, unheld, legal cone/range, no invulnerability, no control immunity and clear path. Positional escape is legal; no guaranteed or undodgeable hit. No changes to dash duration/charges/0.23s invulnerability, tail/fire, bite damage, chewing cadence, escape press count, release, loot, HP, map layout, art, audio, DTO, bots or hosting configuration.
- Pinned crater-runtime-source remains unchanged; seven exact overlay anchors generate only this state/behavior delta. Generated server SHA256 04aee8f00cc04e4e9c03c64791b3d4cf5a7ecebbd4c013bfdac1bbc4613bed11. No client protocol/store changes.

## Tests
Actual generated engine, real on-map egg destruction, actual 60Hz engine step and submit dash/input on seed 10991, controlled geometry (no artificial immunity). Baseline missed first bite → cool; patch starts bites at 11.4667, 12.7833, 14.1167 seconds (provocation time 10), 3 correct dashes survive and cool at 15.1167. Stam after three misses 2, 1.0256, 0.0641; no resets or fake charges. Additional egg during first bite did not restart or extend. Target begins ~90–95 units away.
- Jungle Front: stationary, ordinary retreat straight away, and too-early dash toward Rex caught; dash toward Rex at windup age 0.34s avoided while still in range, 0.08s actual inv remaining. Not claiming early dash geometrically outside the cone must fail.
- All 11 level-1 heroes: walking backwards from 90 units in directly exposed geometry 11/11 captured, same fixture with late dash 11/11 avoided. Other builds, directions and obstacles can differ.
- Range/timeout fixture: target safely far, no permanent pursuit; cool at t=22.0167, 12.0167s since provocation. Native dev Chromium actual FFA entry and actual requestPlayerDash repeated the 1→3 attempts and 3 misses; zero page errors.
- Existing capture 64 checks, held safeguards 9/9, audio/privacy 109, dev image lifecycle 7/7. Seeded native headless 3 pairs ×180s, no invalid units, deaths 4/8/8 each; no natural egg-provoked rage in those six runs, so this is a general regression, NOT proof of boss balance or encounter frequency. Retain controlled actual egg fixture for causal test.
- Tests runnable from repository root (make exact baseline and candidate generated fixtures first with `cd online && node tools/build-engine.mjs --root .. --test`):
```sh
node online/tests/crater-rex-rage-retry.test.mjs /path/to/baseline/online/tests/generated-test-runtime.mjs online/tests/generated-test-runtime.mjs
node online/tests/crater-rex-rage-soak.mjs /path/to/baseline/online/tests/generated-test-runtime.mjs online/tests/generated-test-runtime.mjs
```
Player feedback on timing over real WAN still needed; no guaranteed perfect dodge on high ping, no unapproved production release. User requests a stronger but avoidable boss chase, not arbitrary instant capture. Test data and base branches preserved.

Local production-shaped build + actual Workerd and two independent Chromium clients per Forest/Crater map: start, movement/cast, correct music, reconnect, Crater dispose; both maps diagnostics page/network/console errors empty; exit 0. Not full hosted match.
