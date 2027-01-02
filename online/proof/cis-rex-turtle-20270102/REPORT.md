# Crater: Rex hit rendering and turtle spin restart (2027-01-02)
Exact release baseline d3c2a8c9d583108d6e605474d3449b2eb135bf12, pinned generator crater-runtime-source.js SHA256 unchanged. Dev counterpart based on 17d97f2f064b87132a52c0f779848456cd280daf. No changes to main, dev or deployments in this candidate.

## Defects and narrow fix
- Every turtle hit called set(o,'spin') and replaced seen plus aim. Hits during windup or an active spin restarted time, direction, and contacts. Start spin only when alive and not already spinning. Keep the same 0.55s windup, 1.7s movement, speed, single launch per target per spin, 15 hit-point segments, reward and death. Hits always subtract HP exactly as before; dying while spinning still dies. New hit after spin completes can trigger a new spin.
- Rex hit flash applied Canvas2D brightness(1.65) to the entire boss painter, including hundreds of individual flame/tail/trail paths and overlays. Each filtered path can force an expensive offscreen compositing operation. Scope the same brightness and duration to the sprite and the single composited body patch only, and to turtle sprite. Normal body/flame shape, animation timing, textures, trails, fire warning, exposure, audio, hit detection, damage and physics are unchanged. Flame/trail/tail shadow/telegraph/captured-player rendering now retains its usual brightness while the boss body flashes. No art or audio assets changed. Rendering only, not a ping/RTT fix.
- Server source pin retained; one exact overlay anchor added in crater-gen.mjs. Deterministic regenerated server-runtime differs by one condition, +18 bytes; SHA256 b9bcaeeddc7c31e4e79d9b03e162ce2a288bb0103de21bfbc0eb0d2723cb1018. Existing QA/frontdoor/auth/quotas, map and other boss rules unchanged.

## Evidence
Original and candidate actual generated engine (same seed, native damage/tick, controlled turtle position):
- Baseline hit at 10.2 and 10.8s changed active start 10→10.2→10.8, direction reversed, seen reset; at 12.26 state still spin.
- Candidate both hits preserve start 10.0, initial direction and seen set, original active contact recorded; at 12.26 state idle. Next hit at 13 starts a new spin. Damage in both versions: HP 15→14→13→12→11; lethal hit 0, 26 crystals, repeated lethal event still 26. Same comparison reproduced via actual dev FFA entry in native Chromium.
- Online actual painter and source assets, native Chromium headless isolated 1200×800 canvas: same frame, same camera and animation, continuous flash controlled to reproduce bug. 10 per condition with one-pixel readback to force rendering; p95 (ms; 10 samples, max at this sample size): idle 133.1→13.7, tail 66.4→15.6, fire 1851.8→27.1, fire+tail 2841.1→27.7. Two normal non-hit full pixel readbacks for each of four conditions matched exactly (8/8).
- Separate no-readback visible canvas RAF test, 12 samples/condition. Fire p50 1750→16.7 ms, p95 2716.5→33.4 ms; fire+tail p50 2333.3→16.7 ms, p95 4066.4→16.8 ms. No JavaScript errors. Extreme synthetic flush/continuous-hit on this cloud renderer; **not actual in-match FPS, player PC/Windows measurements or network RTT**.
- Exact engine capture 64, held parity 9/9, audio/privacy 109; fresh actual Workerd 2/5/10 human smoke 21 cumulative checks, public map 31/31, QA map 28/28, session 76. Local public packaging and real two independent Chromium clients both Forest/Crater start, move/cast, track, same-player reconnect; Crater dispose, no page/network/console errors. Not a full hosted match or actual WAN.
- Dev loading lifecycle 7/7, native FFA baseline/current turtle comparison page errors 0. Verified all 694 files in dev runtime source/assets/styles/entry matched Git baseline before edits. VACP legacy manifest itself reports outdated paths on baseline; syntax 52 scripts, no syntax errors. No fabricated clean VACP pass.

## Reproduce
From separate baseline checkout generate a test-only runtime: `cd online && node tools/build-engine.mjs --root .. --test`. Repeat in candidate.
```sh
cd online
node tests/turtle-spin-hit.test.mjs /path/to/baseline/online/tests/generated-test-runtime.mjs tests/generated-test-runtime.mjs
BONK_CHROMIUM=/path/to/chromium python tests/crater-hit-render-native.py /path/to/baseline /path/to/candidate
BONK_CHROMIUM=/path/to/chromium python tests/crater-hit-raf-native.py /path/to/baseline /path/to/candidate
BONK_CHROMIUM=/path/to/chromium node tests/run-public-full-soak.mjs --map-smoke
```
Scope limited to candidate branch. Await owner approval and idle preflight for production release. Do not deploy or update release branch automatically. User's actual machine FPS and RTT remain unverified.
