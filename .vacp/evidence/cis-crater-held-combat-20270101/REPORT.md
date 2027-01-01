# Crater — combat during T-Rex capture

Scope base: dev 33cdf9bd49480742cbf85a7201edfde63a63315c (directional fire shield fix).
Native A/B loaded real game HTML via Playwright Chromium, selected FFA → Poker-man → Crater, captured actual player through Crater boss bite. No mocks of combat, shield, projectiles, or escape input. Exact staged parent runtime. Fixtures use deterministic position/time and existing public gameplay functions.

## Reproduced and fixed
- Poker-man Tép E bypassed stun and reset captured action from 7 to idle, activated stealth/cooldown; dash spent one stamina. Q pending-pick confirm bypassed stun and changed suit/cooldown. Both direct cast and input requests now reject while captured; do not change other heroes' CC rules.
- Held actor could be considered auto-attack/touch ready; blocked input during capture (canvas escape clicks unchanged).
- Guard intercept happened before the existing held check in hit(). Held shield generated effect; arrows listed invisible victim even though damage failed. Ignore held actors in guard, projectile contacts, melee contact planning and actor enemy selection; boss remains target.
- Already-active bear and combo pulls displaced anchored victim by 74.93 and 20 units respectively inside one update; captured caster could pull someone else 74.93 units. Cancel these physical pulls on capture, not suspend them and yank on release.
- Existing poison seed at boss coordinates was consumed and applied poison to held immune player. Ignore held entrants; leaf/poison status application itself rejects held target. Do not alter life or damage rules of already-fired projectiles / previously applied DoTs.

## Proof
Native baseline and candidate: 22 direct assertions each (plus Python matrix assertions). Baseline E cd=19.01, act1, stealth=true; fixed cd=0, act7, no stealth; dash spent1→0. Q pending confirmed→retained; both direct casts true→false. Auto/touch true→false. Held shield true/effect→false; held arrow contact true→false, boss contact stays true; direct held hit already false both. Poison consumed/attached→false; pull displacements 74.9339,20,−74.9339→0; pulls cleared. Held melee due true→false. Escape through 17/18 actual canvas pointer events, two-second post-release invulnerability, normal Poker E/shield after release all pass. Zero JS errors. See NATIVE.jsonl.

Existing boss check 188/188, crater-bots.cjs pass. Exact paired 360-second Forest engine test seed10991 preserves JSON state/result equality after removing sourceHash. No claims about all maps/seeds/Windows/human gameplay. No stat, art, audio, boss implementation, XP or Online edits. No push.

Reproduction:
- `python tools/qa/crater-trial/rex-held-combat-native.py BASE TRIAL --chromium /path/to/chromium`
- `node tools/qa/crater-trial/boss-check.cjs TRIAL integrated`
- `node tools/qa/crater-bots.cjs TRIAL`
- `node tools/qa/crater-trial/sim.cjs BASE forest 10991 360` and same for TRIAL; compare JSON except sourceHash.
