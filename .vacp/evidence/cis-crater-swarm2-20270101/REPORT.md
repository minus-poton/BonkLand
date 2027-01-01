# BONKLAND — Crater residual bug swarm (01/01/2027)

Exact base dev `33cdf9bd49480742cbf85a7201edfde63a63315c`,
tree `59c36fc2210528660e476193c4f3b5504e07a834` (T-Rex directional fire
shield already shipped). Owner 17:38 ICT requested carefully find and fix
remaining bugs. Independent boss, placement/respawn, held-combat agents;
root load/cancel/lifecycle and integrated regression. Existing art/audio,
hero stats, XP denomination, match length, shield arc/duration, main/Online
unchanged. No claim every bug in the game is exhausted.

## Actual bugs and fixes
1. T-Rex bite ignored existing CC immunity (spin, Lancer Q/E, Poker Bích).
   Preserve immune actions; normal bite/18 clicks/2s immunity still works.
   Quẫy đuôi and Rùa spin passed obstacle corners; require actual clear path.
   Same damage/push in open space, no new guard rule.
2. Rex crystal ring silently discarded unsafe positions before safe
   relocation. Near wall controlled 11→20 valid crystals, no repeated loot.
   Every real neutral 1HP hit now follows existing lastCombat/Wolf drain
   logic (4 object types +0.2HP instead of 0, no repeated dead healing).
3. Held players exploited Q/E Poker Tép/other skill paths, dash, auto/touch,
   phantom guard, invisible arrow/melee contacts and poisoned seeds; active
   bear/combo pulls could displace them or pull someone else. Reject held
   inputs/contacts and clear physical pulls, not suspend until release.
   Actual 18 pointer clicks still escape; 2s protection and normal skills
   after release preserved. Input and damage from already-fired projectiles
   and existing applied DoT outside held target contact not redefined.
4. Aim picked invisible held target, Bích initiated/continued leap toward
   held target; filter held actors including bot skill steering. Interrupted
   Heart volley emitted two delayed cards on release; clear only unfinished
   Poker leap/Heart volley when actually captured. Keep existing fired
   card, cooldown and unrelated passive/mark semantics.
5. Ground items spawned inside boss/egg/lava/vents or newly spawned boss
   overlapped existing item. 60 seeds initial buffered overlaps23→0;
   1500 runtime attempts43→0, including lava/vent; forced unsafe spawn
   declines and later refill may retry. Spawn safety ignored visible locked
   meteor or fire cone; rank legal safer location, preserve unavoidable
   fallback, no extra immunity or hidden-future avoidance.
6. Canceling Crater loading left workers loading all remaining images.
   Native delayed HTTP: in 3s after cancel baseline 15 new requests,
   fixed 0; existing in-flight requests may finish. Fresh retry and
   switching Classic work. No image compression/art replacement.

## Tests
- Independent native A/B logs plus final integrated proofs in this folder
  and `../cis-crater-held-combat-20270101`: all relevant actual Chrome
  game entry points, controlled game states (not network or human PvP).
- Final 188/188 prior boss and XP checks, 27/27 bot meteor avoided, other
  focused bot/loader cases (loader7/7), placement60 seeds each map and
  1,500 refills, 12/12 targeted spawn checks. Forest60/60 identical
  snapshots; Crater initial 24,960 crystals same seed/coordinates/types,
  actor mix and counts unchanged; old 09a8313 comparator also passes.
- Final eight engine full 360s runs (3 paired Crater, 1 paired Forest),
  10 units, no invalid state assertions; Forest matched JSON exactly
  excluding sourceHash. Crater 27 bots each, average final Lv12.07→11.48,
  K84→90, D66→70, environment deaths1→3, total environmental damage
  2041.7→2332.3, boss XP15545→11681, combat XP14186→13616. Spawn
  rejections/loot relocation alter RNG and combat encounters; this is
  not controlled balance equivalence or proof of PvP skill or FPS.
  No speculative retuning on three seeds. See MATCHES.json.
- Actual Chromium native 360s accelerated engine 30Hz, 72 actual rendered
  samples, entry/cancel→Classic→Crater/pause/resume/end/Replay/re-enter
  and Menu. No context loss, invalid coordinates, page errors or HTTP
  error. This is a short cloud CPU accelerated soak, not real user FPS.
  One OGG request aborted during map/menu transition; no audio playback claim.
- Final native suite is checked prior to push; all evidence is QA-only.
  Test paths under tools/qa/crater-trial, require Python/Playwright,
  pinned Chromium and Node. Legacy comparator is for pre-Crater-fix base,
  not its own latest base (already-fixed forced hazard is zero in both).
- Remaining gameplay decisions deliberately not changed: Rex bite/tail
  and Turtle spin do not use directional shield; ground lava/meteor/rock
  keep known AoE rule. Repeated hits restart Rùa spin windup; Rex's
  trigger range can select a target outside projected fire cone
  (perspective asymmetry); either change affects existing encounter
  difficulty, not silently redefine approved mechanics. No main or
  Cloudflare deployment.
