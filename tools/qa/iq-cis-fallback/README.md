# Cis fallback FFA paired measurement (NOT Minus)
This is a test-local wrapper around the existing exact `tools/qa/bot15/ffa-bots.cjs` bootstrap, not a new gameplay simulator. The wrapper asserts the existing runner Git blob 46857b0a44a8668d83f30e73a744d0fca15c72ad and only admits exact already-materialized runtime bot blobs 32d57f7b5e6d979c54e532197d277399f9f00f06 (base 1bc331d9bb23dcb29772250541c2a80a567d1c56) and c0eb16be647e46967eaeed410cf4dfe5d51f8f42 (candidate 5a42923fd60da062f4eff847af292f27af27b60c). Other runtime files are identical to the verified base mirror as previously checked, and the candidate GitHub compare confirms only bot.js runtime differs.
No game source files edited, no publishing; output refuses known source-fixture destinations.

Default setup: current web restart count (9 bots + 1 fixed AFK human Frontliner) and initial 1.2s invulnerability from actual restart(). Human is present in official ranking and affects play but excluded from class and hero cohort summaries. Legacy comparison available with --bots 15 --legacy (old harness start: 15 bots, no initial inv).
Normal production engine runs 30Hz for exactly requested wall-clock simulation ticks, with engine-provided event slicing. Usual map, spawn, XP, cores, neutral actors, pickups, shrinking zone and rules remain active; no random draws added by instrumentation. DOM/audio/media are stubs; this is NOT browser FPS, Windows, human play or live online multiplayer.
Paired initial roster, terrain, playable spawn positions, initial field loot, items, neutral actor state hash must match exactly. Simulation random stream seeded identically, but actions legitimately consume RNG differently as play diverges; no causal isolation claimed from a single pair.

## Command
Smoke-default (already done, do not rerun unless needed):
```sh
node /tmp/bonk-iq-ffa-fallback/pair.cjs --seed 10991 --seconds 5 --out /tmp/bonk-iq-ffa-fallback/smoke
```
A 360s pair is NOT launched unless explicitly authorized using --allow-full:
```sh
node /tmp/bonk-iq-ffa-fallback/pair.cjs --seed 10991 --seconds 360 --allow-full --out /tmp/bonk-iq-ffa-fallback/run10991
```
Pass a distinct output directory or retain separate seed names. Each version writes its full raw JSON with actor rows/events, stderr and a paired class-first summary. `--seconds` defaults to 5; anything above 5 hard-fails without the allow-full flag. No-core/no-item toggle is NOT implemented: existing runner's range test clears terrain/objects and is not a valid FFA control arm. Current FFA has no naturally exposed no-core/item variant in this harness. Record core selections and ordinary/reward items; correlate cautiously, do not claim effects without controlled counterfactuals.

## Metrics and limitations
- Base class uses starting hero identities: Frontliner = Jungle, Pirate, Lancer, Ninja; Assassin = Dark, Sword, Poker-man; Marksman = Penetrator, Druid, Windwalker, Jackpot. Druid and Poker can change style mid-match (forms/suits separately tracked); don't regroup initial exposure by a post-outcome form. Actor rows preserve starting and ending identifiers.
- K/D/A, official rank and tie-aware winner use engine profile values/rankPlace. No win labeled if less than 360 seconds. The event count asserts per-actor K/D/A equals recorded profile fields. Forms attribute kill/death/assist to the form at the engine callback; this may be after XP/form change in a same-event kill or delayed projectile, so not exact weapon/source form. Alive/form time sampled after each 30Hz update; ±1 slice timing tolerance. 
- Actual successful botDodge calls, escape/commit flags, spent stamina, and deaths with >=1 stamina captured at elimination callback. This latter count is NOT proof dash was possible (root/stun/etc flags recorded) or optimal; not an omniscient missed-opportunity score.
- Ranged starts means successful basic attack that has projectileRange; not projectile hit count. Ranged while fleeing means bot brain flee flag at attack. Shoot-back calls and successes are actual botShootBack returns, include Jackpot cast success as designed, not hypothetical shot opportunities. Own-bomb escape true returns are sampled decisions, not distinct escapes.
- Jackpot roll started, reward ready, reward consumption, held/spinning on death, actual botCast calls with a reward, and successes. Reward consumed is actual win777 state transition, not guarantee effect hit enemy. Bomb guard and shield-finisher guard actual calls/pass. Finisher guard exists only in candidate (availability field), not a comparable base denominator. Ordinary item slot consumption observed via real wild.use state and heldNext change.
- Events and outcomes are not replayed on user PC. Per-run metrics, no gameplay change, no claim class balance or a single seed causal effect.

## Smoke result
Seed 10991, both versions exact 5.0s/150 ticks/10 actors, same initial SHA-256 ce9f5c6ffcf94608f4b821c147b3a90dcd733f1776ffafd85514142c4aa1508a. Empty stderr. Roster same. Bots class exposures 3 Frontliner, 4 Marksman, 2 Assassin. All actors have 5 sampled form seconds; winner null (not concluded). This short seed had no combat deaths or Jackpot roll during the smoke, so event counter fields/schema validate but actual combat-producing code paths need the authorized long run or separate targeted fixture. No full simulations were started.
