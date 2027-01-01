# Crater independent boss interaction audit

Base: exact source snapshot of dev 33cdf9bd49480742cbf85a7201edfde63a63315c (Rex flame shield fix). Candidate changes only 5 small hunks in src/engine/crater.js:

- Capture uses existing controlImmuneAt; normal bite capture unchanged. No new damage, timings, shield or escape mechanics.
- Rex tail & turtle spin use the same clearPath obstacle rule as other directional attacks; do not damage or launch a player behind a wall.
- All 20 intended Rex death crystal positions call the existing safe placement helper even if the initial radial position lies in terrain; only legal placements accepted. No new values/count.
- A living Crater neutral's actual 1 HP hit performs existing ordinary neutral-hit lastCombat and wolfDrain(1); dead objects never award a second hit.

## Native A/B
Run `python3 boss-interactions-native.py BASE TRIAL --chromium /path/to/chromium`.
Real page: FFA → hero → Crater; controlled game fixtures with genuine wild.tick, wild.damage, controlImmuneAt, lancerBegin, placement helper and damage code. Both zero JS errors. `native.jsonl` evidence.
- Normal bite still grabs. Cuồng phong, Lancer Q, mounted E, and Poker Bích immunity: 4/4 erroneously grabbed & canceled on base → 0/4; all act/active move preserved.
- Tail across wall: 19.5HP + launch → 0HP/no launch. Open:19.5HP + launch both.
- Turtle through diagonal corner: launch → no launch. Open: launch both.
- Near-wall Rex death: 11 → all 20 legal crystals; repeated attacks on corpse do not add XP. Open:20→20.
- Wolf Lv6: each of Rex/Turtle/Egg/Rock 1HP neutral hit yields 0 → .2HP + correct healing record; lastCombat updates each. Dead hits unchanged.
- Existing boss-check.cjs integrated 188/188, crater-bots.cjs, old native crater-check.py all PASS (42% chew after 3s, 18 clicks, 2s release immunity, boss death frees, meteor waves30/60).

Decision-only/unmodified: direction shield coverage for boss bite/tail or turtle spin needs explicit design preference; lava/meteor/rock retain approved ground-hazard behavior. Turtle spin windup resets when hit repeatedly; no confirmed rule authorizes changing its recovery, damage or cadence. Boss body footprint/roaming radius unchanged to avoid a balance redesign.

Further decision-only observation: full cone + actual projected source makes reach anisotropic by facing. When target stands directly on boss-facing axis, source calculation gives approximately S 80–155, SE/SW 80–235, E/W 150–415, NE/NW 120–400, N 125–370 units (5-unit samples, centered target, within existing trigger limit415). Boss's idle trigger accepts targets <415 independently; certain stationary targets can provoke breath without ever entering cone. Do not change aim/trigger/geometry without design approval since threat incidence and directional visual reach may be intentional.
