# BonkLand — Kiểm cân bằng lớp cơ sở: tầm bắn và cận chiến

Run on Chromium/Linux using native published-game entry loaded from local final source HEAD ed19d569c9ee0d8dc61a89d407527b802f942db2 (parent verified game source matches remote 22c8435). No repo edits. All common-stat candidates applied only to runtime clone of each hero class during fixtures. No class skill, passive, transformation, XP progression, items or bosses. Engine basic combo and dodge/damage/wall logic retained. All 3 classes retain original basic move geometry/timing except requested marksman range. HP and combo damage use exact game per-level formula and round each hit.

## Method

384 baseline duels (2 opponents × 4 levels 1/6/12/15 × 2 terrain layouts × 3 opening distances 75/190/360 × 4 seed/order pairs × 2 policies), 30 simulation frames/s, up to 30 seconds each. Native loaded engine, not rendered human PvP. The stock AI is used for both actors with skills removed. A separate symmetric tactical policy uses legal engine attack, movement and dodge; marksman retreats from melee, melee chases and dashes to close. Open arena interior 18×11 tiles; horizontal corridor interior 18×2 tiles, both bounded by walls. We record wins, timeouts separately, end HP as fraction of each initial HP, and position validity at end. Seed parity switches unit order. No JS error or unsafe endpoint across 1,440 trials (384 baseline + 288 range/down-damage + 384 individual buff + 384 combined variants). This does not prove human winrate or absence of errors.

## Base class stat arithmetic

HP / sum of three basic hits (ignores miss/mitigation, use only for comparison):

| Class | Lv1 | Lv6 | Lv12 | Lv15 |
|---|---:|---:|---:|---:|
| Frontliner 125/.08;17/21/26, dmg growth .045 |125 / 64|175 / 79|235 / 95|265 / 104|
| Assassin 95/.07;19/23/31, dmg growth .055 |95 / 73|128 / 93|168 / 117|188 / 130|
| Marksman 85/.065;13/15/20, dmg growth .06|85 / 48|113 / 63|146 / 80|162 / 89|
| Marksman candidate 90/.065;14/16/22|90 / 52|119 / 68|154 / 87|172 / 95|

Marksman starts much squishier than both melee classes, has less stamina than both, and has slower movement than Assassin. Advantage in tầm bắn only exists while maintaining distance (range 260). It should lose close-range duels but needs a credible opening/kiting advantage before it is caught. Do not tune using only equal isolated close-range fights.

## Base evidence
- Stock AI Marksman vs either melee: 17 wins/175 losses (192).
- Tactical both: 15 wins, 111 losses, 66 timeouts (192).
- Tactical corridor: 8/96 wins, 88 losses; open: 7/96 wins, 23 losses, 66 timeouts.
- Tactical start 75: 0 wins/47 losses/17 timeout; 190: 4/34/26; 360: 11/30/23.
- Tactical vs Frontliner 96: 0/56/40; vs Assassin 15/55/26.
- Tactical mean normalized ending HP difference (Marksman minus opponent) −28.8 percentage points. Policy is deterministic/limited; timeouts are not wins.

## A/B (same seed/order, 96 trials per variant/policy)
Candidate 90 HP and 14/16/22 damage, keep range260, speed150, stamina2, health growth .065, damage growth .06.
| Variant | Stock wins/loss | Stock mean normalized HP margin | Tactical W/L/timeout | Tactical HP margin |
|---|---:|---:|---:|---:|
| 85HP,13/15/20,260 range |9/87|−41.7|7/52/37|−30.2|
| 90HP,14/16/22,260 range |20/76|−25.9|10/48/38|−21.2|
| 90HP,14/16/22,285 range |21/75|−25.3|5/51/40|−14.9|

Individual variants tactical 48 per opponent:
- HP90 improved margin vs Frontliner −35.1→−32.0, Assassin −25.2→−21.1; no additional wins.
- Damage14/16/22: margins −30.9/−18.6, wins1/9 vs baseline0/7.
- Range235 worsened both margins −41.1/−36.4. Range285 isolated yields 0/96 wins, more timeouts, Frontliner margin −20.1 and Assassin −25.6. Changing range changes meaningful positioning choice as well.
- Stamina3 improved vs Frontliner margin −27.7 but worsened vs Assassin −39.0. Speed158 raised aggregate wins 7→9 but improved Frontliner more than Assassin and changes class identity.
- Down-damage12/14/19 worsened both margins and reduced wins.

Recommendation: if choosing numerical class-only reference, prefer **90 HP; 14/16/22; range260; speed150; stamina2; HP growth6.5%, attack growth6%**, as the modest combined HP/damage candidate moves toward parity in both tested policies while retaining clear class distinctions. Not a claim of balance yet. Avoid further range/DPS nerfs on basic-only evidence, keep role-specific abilities out of this initial pass. Next real mixed FFA/PvP measurement important because Penetrator E and bosses create additional actual hero advantages. Separate design decision if common class basic attacks should permit easier kiting/move-cancel: no data from here justifies changing controls.

Raw JSON and scripts here. Local source untouched; no commit/push.
