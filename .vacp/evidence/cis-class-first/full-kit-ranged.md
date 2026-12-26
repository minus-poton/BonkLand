# BonkLand — full-kit class reference A/B and HP-only diagnostic

Native Chromium/Linux entry on local final source HEAD ed19d569c9ee0d8dc61a89d407527b802f942db2 (parent confirmed same game source as remote 22c8435). No repo changes. Runtime-only hero objects altered and restored after each variant. Active laws, projectiles, skill modifiers, cooldowns, transforms, passives, and attack geometry remain as implemented. Only requested basic stat candidates differ.

## Setup
- Baseline actual current game data. A: Frontliner 125/.08/140/3/.045/17-21-26; Gấu 125/.08/140/3/.045/18-21-26; Assassin 95/.07/165/4/.055/19-23-31; Sói 90/.07/168/4/.05/19-22-30; Penetrator 85/.065/150/2/.06/13-15-20, basic range260; Druid 85/.065/150/3/.06/13-15-20, range160. B modifies both Xạ thủ HP90 and 14/16/22. HP-only diagnostic modifies A to 90 HP both Xạ thủ, retaining13/15/20.
- Penetrator and Druid poison each tested vs Frontliner, Assassin, Gấu, Sói and the other ranged class at equal LV3/9/15. All legal builds, locked XP and no item/boss interference. Poison selects Độc I→II→III, then keen/haste. Pen selects keen, shock, swift, storm volley, haste. Other heroes get corresponding branch/active passives and sensible generic build. Full loadouts in scripts.
- Starts 75/190/360, open 18×11 tile interior or corridor 18×2, 4 seed/order pairs for stock AI, two for alternate symmetric tactical policy. 30Hz accelerated native engine, up to 30s per duel. Both sides use same policy family; tactical moves/dodges/skills via the actual engine, does not model human play.
- 720 stock plus360 tactical each for baseline, A, B, HP-only = 4,320 tests; no browser JS errors and no unsafe **final** positions. No claim of Windows/human PvP/FFA win rates. Druid-Pen appears both ways; use melee-only table so an easy opponent does not inflate Pen.

## Actual rates against the four melee opponents
Entries are wins per96 stock (each hero × level), or per48 tactical. Ties not counted as wins.

| Variant | Pen stock L3/9/15 | Pen tactical L3/9/15 | Độc stock L3/9/15 | Độc tactical L3/9/15 |
|---|---:|---:|---:|---:|
| Current |26 / 26 / 44|9 / 17 / 27|0 / 2 / 1|2 / 2 / 2|
| A |25 / 30 / 42|9 / 18 / 26|1 / 1 / 1|2 / 2 / 2|
| B |33 / 36 / 54|21 / 23 / 31|4 / 3 / 2|4 / 2 / 2|
| HP-only |25 / 33 / 43|12 / 21 / 26|2 / 2 / 3|2 / 2 / 2|

All five rivals stock per hero × level (120): Druid baseline 2/3/1; A3/2/1; B5/4/2. Pen baseline49/50/67; A49/53/65; B57/59/77. B strongly improves Pen compared with Độc; no class stat candidate brings pure poison close to other forms.

Mean relative HP difference after each level vs melee at LV15 (normalize HP fraction independently):
- Pen A stock +3.5%, B +16.7%, HP-only +5.6%; tactical A +7.7, B +21.6, HP-only +9.7.
- Poison A stock −65.4 pp, B −62.5, HP-only −63.8; tactical A −64.1, B −59.5, HP-only −62.7. Opportunity to improve poison remains, class-only changes do not fix it.

## Pen E empowered burst stationary, level15
With legal 5-passive build, E and two shots (three arrows each) against stationary valid target:
| Target | A target HP | A damage | B target HP | B damage | B remaining |
|---|---:|---:|---:|---:|---:|
| Frontliner |265|174|265|186|79|
| Assassin |188|174|188|186|2|
| Gấu |265|174|265|186|79|
| Sói |178|174|178|178 (cap)|0|
| Độc |162|162 (cap)|172|172 (cap)|0|

HP-only retains 174 raw full-target burst like A (damage capped to remaining HP). These are controlled stationary target cases, not guaranteed two-shot damage in actual moving PvP.

## Recommendation
Start from A or HP-only (90 base HP for both Marksman, 13/15/20 combo). HP-only provides modest opening survival/duel benefit without increasing Pen's triple-volley damage or changing its range/stamina. Do not ship B as a cure for poison: it benefits Pen much more and compounds the level12/15 empowered volley. Select the common class frame, then separately evaluate poison mechanics/kit and Pen active-passive offsets rather than inflating class-wide DPS. No changes implemented by this review. B does not prove Pen overpowered in full FFA; observed ratio and near-lethal stationary two-shot burst establish risk requiring separate evaluation.

Raw JSON baseline/A/B and HP-only, -tact files, reproducible JS/Python plus logs. Separate snapshots saved as main-probe.js/py, probe.js/py includes HP-only. No commits/push.
