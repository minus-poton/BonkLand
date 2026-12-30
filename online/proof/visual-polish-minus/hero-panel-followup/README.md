# Hero chooser information follow-up
Owner request 2026-12-30 20:23 ICT: match offline class and skill information. Base 02d492944187080c93687e43faa77c0484c6548c, QA branch only. Comparison: offline src/ui/lobby.js uses per-hero labels, roles/filter, HP/growth, combo damage/growth, speed, stamina, range, Q/E icons/hint/cooldown, Druid branches and Poker-man suits, exclusive core descriptions. Online now exposes those same values directly from the already-loaded hero registry. Class label comes from hero.label (Druid Xạ thủ, Poker-man Sát thủ; Linh hoạt is an additional filter/tag). Form preview never changes the actual onlineHero selection.

Three viewport Chromium 131 Linux local public build checks: 1280x720, 1920x900, 360x800 mobile emulation. 33/33 hero detail panels, 9/9 Druid branch previews, 12/12 Poker-man suit previews, 15/15 role filters, Q/E actual definition name/hint/slot/icon paths and HP checks; mobile jump to visible play button; zero page errors and horizontal document overflow. All base skill icon source files verified present. No gameplay/server/transport/offline source changes. Original 11-hero gameplay unchanged. No native phone hardware / full match check in this UI-only follow-up; Cis owns existing 360s soak.

Reproduce from repository root:
```sh
node online/tools/build-online-ui.mjs .
BONK_ONLINE_API_URL=http://127.0.0.1:8765 node online/tools/pages-production-build.mjs --local-test --out online/.qa-build/hero-panel-release
BONK_CHROMIUM=/path/to/chromium python online/proof/visual-polish-minus/hero-panel-followup/check.py
```
Production-local build 624 files, 110466817 bytes, index SHA256 50d7fdf4b426acbcdcd94bc4fa565f0ea196d53db2de9bad3bb6ce3b9bcac523. Scope 4 modified source/generated files. No live publishing or CI.
