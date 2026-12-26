# Independent BonkLand regression — guide overlays / Mushroom King physical body

Before b872dbff2898789f2053f6a688ad029156298c1b. Final exact detached source 7d2c6ead44431b2d126846426f471084dcbbafc4. Linux Chromium 158, actual HTTP game entry and FFA control, plus controlled native engine fixtures. No reviewer game code changes, push, or media delivery.

## Baseline reproductions
- 71/71 observations: actual native D moves through spawned King, minimum ground-center distance 0.662 for legal combined radius116. Actual Space dash entered to60.676. Forced random revive candidate accepted exactly at King center (distance0). All seven hero/form and four directions reproduce overlap. Actual q render instruments eight long dashed preimpact line/rectangle segments across Dark E, untransformed Druid Q/E and Bear Q.
- Legitimate full circles, sector/stomp and actual shot VFX already existed. Upper cap-only region and dead boss traversable, actual attack damage intact.

## Final PASS_SCOPE
- 75/75 exact final native battery + 1/1 isolated growth escape check, all no JS/HTTP errors.
- Actual D now stops at minimum116.0000, actual Space at116.0001; King HP unchanged by body. Seven forms/four directions, giant dash, forced displacement, Bear stomp, Wolf E, spin, tangent walking all respect live physical ground circle. Dead boss and top region outside grounded disc traverse normally. Loose nonfighter objects unchanged.
- Actual bot walks around King on both chosen sides, reaches goal within1 world unit; closest116.066, lateral detour133.9. Respawn forced inside candidate rejects and chooses legal alternative; bound recovery outside live body. Wall and current bo clipping remain safe. Actual melee from outside body and Pen projectile at upper cap each still decrement King HP once.
- Size growth is explicit exception owner approved: at d116.5 while ordinary size legal, Giant Mushroom increases required radius133.4. No teleport upon growth, inward input cannot reduce distance, outward input exits overlap normally.
- Actual preimpact guidance segments zero. Legitimate Bear stomp circle and Jungle Q sector remain, full Pen/Druid/Poison reach circle remains. Dark, Pen, Druid and Bear released projectiles all render actual nontransparent trails. Guide-only checkpoint fb582e8 independently 23/23.
- Separately, all eight prior stock groups PASS on b3537c8, identical game source to final (between commits only index cache keys and .vacp/baseline changed): combat32, arena80, boar356, ranged41, simultaneous288, items84, bow-VFX1394, AI16 sets ×18 assertions. No browser errors. Root also running stock on exact final source.

Screenshots/video not delivered. This review confirms scoped mechanics and regressions, not full human or Windows acceptance.

## Evidence
- before/result.json, guide/result.json, final/result.json, exact/result.json, growth/result.json, final-stock.jsonl.
- native.py and fixture.js support --baseline, --guide-only, --growth-only, and normal full suite.
- Reproduce: BONK_CHROMIUM=/tmp/chromium python /tmp/cis-guide-boss-proof/native.py --root /tmp/cis-guide-boss-exact --out /tmp/recheck-guide-boss
