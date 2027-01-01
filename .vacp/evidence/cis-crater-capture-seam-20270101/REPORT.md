# Crater capture-input seam — isolated technical checkpoint

Exact base dev ec556af0d4a6da4b73fc897cd617a2ddab88080e, tree 72b22bcae3d8580e23d4d380f32f9f21befffbfe. Archive copied to distinct scratch dirs. No remote push, no main/Online deploy, no practice/lobby changes, no new features. Source change is confined to crater.js and its exact index cache version (merge the hash into any newer index, do not overwrite unrelated HTML).

## What changed

Extract the already existing capture input into standalone dependency-injected createCraterCaptureInput: active state, simulation clock, human-role predicate, integer RNG, state transition, press feedback and capture-local-input callbacks. The standalone function needs no DOM, image, canvas or browser globals. Browser adapter continues to treat only p as human, plays the existing local-only struggle sound, clears the same input state on local capture, and sends the same validated primary canvas pointer event to the input seam. Future authoritative server can supply the human-role predicate and callbacks in its own runtime, and invoke the explicit crater.pressEscape(q) method from validated sequenced input. Core still requires caller/server to authenticate commands, resolve actor, apply lifecycle/capture state validation, reject duplicate or malformed presses and enforce policy; this is not a network security gate. The current game never calls the direct method except through its local adapter. Bot auto-struggle checks the same role, uses same .16 + rnd(11)*.01 cadence and same random call order even in corner cases, then calls the same press transition. 18 accepted presses enter release; no other law touched. No source assets, art, audio, VFX, XP, stats, map count, timers, AI strategy, release protection or physics modified.

This is deliberately the first bounded capture/input seam, NOT full Crater simulation extraction. Map activation still uses the existing prepared browser flag (practice work is separate), and complete crater.js still creates presentation Path2D/canvas resources and depends on engine globals. Subsequent work: extract simulation-only encounter closure and state initialization, bind render adapter and assets independently, preserve Forest and Crater golden traces; build validated per-recipient projection, no raw target/references/Sets or unannounced meteor position. Then generator/server input, rooms, reconnection, Workerd 2/5/10 real-time capacity. No new allowed gameplay rule or multi-user herd policy decided.

## Evidence

- Headless standalone factory, with no browser globals: 32 checks. Null/unheld/inactive/dead input rejection; two distinct human roles don't auto-struggle; explicit presses at 17/18/+1; independent captured actor; deterministic bot schedule/order; hypothetical role switch back/forth uses same auto vs explicit behavior (no online reconnection claim). HEADLESS.json.
- Native Linux Chromium actual game entry FFA → hero → Crater. Base/candidate controlled bite fixtures on same assigned Frontliner opponent, deterministic RNG. 14 checks each, actual pointer down wrong button/wrong canvas target/pause/choosing ignored; human does not auto-struggle and takes 4.55HP before input; 17 still trapped, 18 enters release, extra ignored, release2s exact. Bot automatic 18 presses with exact timestamp, RNG-derived next time, HP per step, release position, health and inv2. Native outputs exactly equal except test root name; zero unexpected page errors or HTTP>=400. NATIVE.jsonl. Initial test attempt gave different randomized bot roster HP (timestamps, clicks, release position were exact); fixture fixed to assign same current real Frontliner profile for both, no production code changed after mismatch. Final pass exit0.
- Reused new exact source integrated boss regression 188/188, loader7/7, 35 images retained expected only, BOSS.json and LOADER.json.
- Four paired 360s engine simulations (8 actual runs): Forest seeds10991/85108, Crater seeds10991/85108, 10 actors one AFK, 30Hz. Every result field exactly equal excluding source hash (including roster, XP/kills/deaths, boss contacts, environment damage and generated loot), no invalid state, no balance inference. SIM.json.
- Node syntax pass, crater.js SHA256 8c8610230afe775eb789a3492fc4391c0a4c12b3ab460293976788d26fce89df; index cache 8c8610230afe. No smoke on public WAN or Workerd, no FPS/CPU measure.

## Reproduce

    node tools/qa/crater-trial/capture-input-seam.cjs src/engine/crater.js
    node tools/qa/crater-trial/boss-check.cjs . integrated
    node tools/qa/crater-trial/crater-perf-lifecycle.cjs src/engine/crater.js
    CHROMIUM=/path/to/chromium python3 -B tools/qa/crater-trial/capture-input-native.py BASE CANDIDATE
    node tools/qa/crater-trial/sim.cjs BASE forest 10991 360
    node tools/qa/crater-trial/sim.cjs CANDIDATE forest 10991 360

Repeat last pair for seeds10991/85108 and forest/crater, require exact JSON excluding sourceHash. Candidate independent of practice; after merge recompute cache and rerun gates.
