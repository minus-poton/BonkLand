# Independent existing range-harness check
Base: 1bc331d9bb23dcb29772250541c2a80a567d1c56 (bot blob 32d57f7b5e6d979c54e532197d277399f9f00f06).
Candidate: 5a42923fd60da062f4eff847af292f27af27b60c (bot blob c0eb16be647e46967eaeed410cf4dfe5d51f8f42).
GitHub compare confirmed only one runtime path, src/engine/bot.js; added evidence/hand-off files are not runtime. Exact existing runner ffa-bots.cjs blob 46857b0a44a8668d83f30e73a744d0fca15c72ad, exact compile-time imported cis-ai-probe.js c2d84cbd32dfbd26da61acc881d9d1462441c9cb.
No harness edits. Exact base mirror supplied by parent, local manifest A/B differs only bot. Node v24.24.0. Each command: node tools/qa/bot15/ffa-bots.cjs range.
144 duel fixtures per version (3 ranged × 4 melee × 12 seed/distance pairings); 60 seconds maximum simulated duel at 30 Hz. Two aggregate stdout logs; both exit 0, empty stderr. No further simulations run.

| Class/hero | Wins | Losses | Timeouts | Finished | Deaths with ≥1 dash | Successful basic shots | Of them retreating |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ranged aggregate | 20→19 | 79→80 |45→45|99→99|19→19|1045→1044|145→145|
| Penetrator marksman |9→9|25→25|14→14|34→34|3→3|310→310|46→46|
| Jackpot |3→2|32→33|13→13|35→35|6→6|426→425|67→67|
| Windwalker |8→8|22→22|18→18|30→30|10→10|309→309|32→32|

No broad ranged cohort improvement evidenced in this specific open-ground duel suite. Net Jackpot −1 win/+1 loss, one fewer basic shot, no change in retreat shot/dash-death counts; exact identity of changed pairs or cause cannot be inferred from aggregate-only existing logs. Same 99/144 finished, and death-with-dash count unchanged; not proof of no regressions. Marksman and Windwalker output identical field-for-field. No class/hero balance change recommended from this bounded result; compare the wider Minus evidence and targeted mechanics.
Scope: actual JS engine with DOM/audio stubs, neutral actors shifted away and terrain cleared by existing fixtures; not live client, not a full FFA, not human balance proof, not a per-pair transition matrix. No repo modifications, pushes, paid tasks, or user device work.

stdout SHA256:
- base 65045cafed5aedcabc4a10f7afeecf8cd84067f40d57f466f1c27f38741e2183
- candidate 9beb20c281607907224a0b404ff7f409b1efa316c21bca5a6a9c37ca24ac819a
