# Jackpot tree disguise — V2 Online visual-only increment

- Base QA `213ca4f45728eefe75d1c3b6e8373cb5a46d2c31`; exact dev visual source `3029dd1a1b86656d452114e6d65f045b7662d3f4`. Native source art/index blobs match dev `b139e858a58ae48686ec756d41b847709542490d` / `ca7856a456b1359fc6527b2482b76185b82cde2d`. Existing canonical FruitTree unchanged blob `f02906711384bf278626f1b4ff22ebb096f776d2`.
- Online source manifest and generator pins updated; generated Jackpot art uses `FruitTree.draw` with reusable visual-only `{hp:3,last:-Infinity,fruit:[]}` scratch. Only generated Jackpot HTML cache key changes. Existing public prop schema remains exact, no game/transport/audio source changes. Real tree path and fake tree path share same renderer and anchor.
- `node online/tools/build-online-ui.mjs .` and `node online/tools/build-engine.mjs --root . --test` repeatable; server runtime is byte-identical to QA baseline (312857 bytes; SHA256 `42cec72c1486b12f379740b52cf34f270fe0b2141d25e3f2397e33413f4330db`, Git blob `b576e1bd92e1a05f3640bbc1827a0047a3f475c5`). Generated test runtime also byte-identical (SHA256 `4b4993032472cb49b205999751f0521cd619a428f82eae61416f56b9f85c59c8`). The headless generator strips native visual functions, leaving combat untouched.
- 97/97 render-contract, 21/21 event-parity, 16/16 public cues, 17/17 dedicated actual server-engine item/visibility assertions PASS. The disguised HP1 actor is absent from observer's actor list and supplies only opaque `prop1`, position, kind, since; no real tree/fruit added. First hit absorbed then revealed, preserving HP.
- Native Chromium 158.0.8127.0 (local Online page boot, actual engine-projected frame, actual generated `wild.ground` and native FruitTree). At t=0,0.37,2.19, same coordinates: actual public fake vs genuine tree differ **0 pixels** each (alpha pixel counts 28942,28766,28865). All three health segment centers RGBA [255,98,80,255] in each frame. Observer's actor map has no hidden Jackpot; wire frame unchanged; no renderer/page errors. No full match, Worker or production deploy, real users, or user PC used.

Repeat from repository root:
```
node online/tools/build-online-ui.mjs .
node online/tools/build-engine.mjs --root . --test
node online/tests/render-runtime.test.mjs
node online/tests/event-parity.test.mjs
node online/tests/public-cues.test.mjs
node online/tests/jackpot-tree-render.test.mjs jackpot-tree-fixture.json
python online/tests/jackpot-tree-render-browser.py .
```
The Python test needs Playwright and Chromium (set `BONK_CHROMIUM`); it hosts the checkout locally and does not contact the real QA Worker. Fixture JSON and generated-test-runtime are temporary test products, not required tracked paths.
