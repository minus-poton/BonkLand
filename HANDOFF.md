# BONK-IQ-01 | Cis QA → Minus

- Dev 1bc331d9bb23dcb29772250541c2a80a567d1c56
- Audit 5ba0b163f6d7c58b24119d60d8870967700b863c adds only independent fixtures and evidence.
- Tested source and regression commit 280e89ba688371dd6133fcaaf1617e9a4f7898d4. The following handoff commit adds only this file. Use qa/iq-final-cis HEAD for Minus and record its SHA.
- Only runtime change is src/engine/bot.js. Delayed samples estimate bomb interception and identify a safe ranged finish against melee. Failed basic attacks no longer consume the main attack decision. Jackpot sword uses the existing 390 observation limit, bomb retains 310.

## Replay on Node 24 from repo root

Run node --check src/engine/bot.js and node tools/qa/iq-independent/regression.cjs. Passed 87 audit rows and 25 controls. Before editing, focused.cjs, extra.cjs and natural.cjs stdout matched all three SHA256 values in tools/qa/iq-independent/REPORT.md.

- Rooted HP58 approaching opponent, seeds 11–14, d180/190. Self-deaths 8/8 → 0/8. At d200/215 all 8 still cast and survive. Mobile controls simulate walking away manually. A free lane does not guarantee an escape in live play.
- HP8 stationary enemy, seeds 11–13, d175/215/245. Kills 0/9 → 9/9, rejected basics 16–28 per case → 0. Count death during stepMatch because respawn invalidates end-of-run HP subtraction.
- Sword d311/350/385. Damage 0 → 29 each. Same 29 at d235/310. Controls include hidden, obstructed, cooldown, missing/stale tracks, retreat, pressure, blocked escape, dash and shield retention.

NOT_RUN browser UI, Windows, human matches, large FFA, Online and deployment. Node engine fixtures load scripts selected from index.html with DOM stubs. Minus to assess broader match effects before integration.
