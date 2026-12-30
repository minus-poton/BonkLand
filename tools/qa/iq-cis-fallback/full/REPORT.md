# Cis independent paired FFA check
Completed 6/6 paired 360s seeds; current web 10-player start, 9 bots + 1 AFK human.
No balance stat edits. Source bot candidate only; exact paired roster/map signatures. Results depend on actual simulated behaviors and sampled seed set; not human winrate.
## Class first (bot-only starting-class exposure)
|Class|Exposure/version|K|D|A|Win exposures|Mean rank|Dash used|Deaths ≥1 stam (any observed CC / no observed CC)|Ranged starts while flee|Shoot-back success/calls|Equal kills only KDA (+/=/−)|
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|---|
|frontliner|17|54→64|25→28|24→29|0→1|5.18→4.65|352→370|19 (0/19)→19 (1/18)|0→0|0/0→0/0|1/6/2 (n=9)|
|assassin|17|67→73|41→36|29→31|4→4|3.88→3.82|413→367|38 (6/32)→32 (5/27)|0→0|0/0→0/0|0/7/1 (n=8)|
|marksman|20|51→47|76→87|50→52|2→1|5.70→6.30|433→442|36 (4/32)→44 (2/42)|99→70|100/11197→72/9254|2/6/3 (n=11)|

Win exposures are official rank 1; ties may create multiple winners. KDA compared only when paired actor kills exactly equal (n shown), never rank by class-average KDA. Deaths with stamina and no observed root/stun/paralyze do not prove a legal or safe dash was available (action/recovery, path and other restrictions not exhaustively captured).

Static ranged subset (Penetrator, Windwalker, Jackpot; exclude Druid because actual branches can become melee, not redefining original class cohort): exposure 16; K 41→44, D 63→69, A 42→47, wins 2→1, mean rank 5.75→5.75, ranged basic starts 1178→1206, starts while fleeing 99→70. This descriptive subset helps separate Druid transformation effects, not proof of balance.
## Individual heroes
|Hero|Exposure/version|K|D|A|Win exposures|Mean rank|Dash used|Deaths ≥1 stamina|Ranged starts while flee|Shoot-back success/calls|Equal kills KDA (+/=/−)|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
|assassin|6|20→22|17→14|7→9|0→0|4.33→3.83|155→143|16→12|0→0|0/0→0/0|0/2/1 (n=3)|
|druid|4|10→3|13→18|8→5|0→0|5.50→8.50|83→100|9→11|0→0|0/0→0/0|0/1/1 (n=2)|
|frontliner|3|12→12|4→5|5→5|0→0|4.00→4.33|84→81|3→4|0→0|0/0→0/0|0/2/1 (n=3)|
|jackpot|5|11→16|20→22|14→19|0→0|5.80→5.00|134→151|7→9|51→38|53/5223→41/3851|1/1/1 (n=3)|
|lancer|4|8→5|7→13|4→6|0→0|6.75→7.50|64→89|6→10|0→0|0/0→0/0|1/1/0 (n=2)|
|marksman|5|21→12|18→24|10→10|2→0|4.20→6.60|86→99|6→10|20→15|20/2304→15/2584|0/2/1 (n=3)|
|ninja|5|26→30|7→4|3→7|0→1|3.00→2.60|109→106|4→2|0→0|0/0→0/0|0/1/1 (n=2)|
|pirate|5|8→17|7→6|12→11|0→0|6.80→4.60|95→94|6→3|0→0|0/0→0/0|0/2/0 (n=2)|
|poker-man|5|18→17|9→10|11→13|2→1|4.60→5.20|106→91|9→8|0→0|0/0→0/0|0/2/0 (n=2)|
|swordsman|6|29→34|15→12|11→9|2→3|2.83→2.67|152→133|13→12|0→0|0/0→0/0|0/3/0 (n=3)|
|windwalker|6|9→16|25→23|18→18|0→1|7.00→5.67|130→92|14→14|28→17|27/3670→16/2819|1/2/0 (n=3)|

## Forms
|Form|Actors with time/event (base→candidate)|Time s|K|D|A|
|---|---:|---:|---:|---:|---:|
|assassin|6→6|2160.0→2160.0|20→22|17→14|7→9|
|druid|4→4|77.1→77.1|0→0|0→0|0→0|
|druid:bear|3→3|1014.1→1014.1|4→2|10→13|7→5|
|druid:wolf|1→1|348.8→348.8|6→1|3→5|1→0|
|frontliner|3→3|1080.0→1080.0|12→12|4→5|5→5|
|jackpot|5→5|1800.0→1800.0|11→16|20→22|14→19|
|lancer|4→4|1440.0→1440.0|8→5|7→13|4→6|
|marksman|5→5|1800.0→1800.0|21→12|18→24|10→10|
|ninja|5→5|1800.0→1800.0|26→30|7→4|3→7|
|pirate|5→5|1800.0→1800.0|8→17|7→6|12→11|
|poker-man:club|3→3|89.6→30.4|0→0|1→1|1→0|
|poker-man:diamond|4→4|383.1→471.9|3→3|3→4|3→4|
|poker-man:heart|5→5|894.9→984.6|7→9|2→4|6→8|
|poker-man:spade|3→3|432.4→313.1|8→5|3→1|1→1|
|swordsman|6→6|2160.0→2160.0|29→34|15→12|11→9|
|windwalker|6→6|2160.0→2160.0|9→16|25→23|18→18|

Forms are engine-callback attribution (a kill may trigger XP/form change before callback); no form-level winrate because actors can switch forms.
## Jackpot decisions
|Reward|Roll starts|Ready|Consumed|Held on death|botCast calls|botCast succeeds|
|---|---:|---:|---:|---:|---:|---:|
|bomb|4→6|4→6|3→5|1→0|220→27|3→5|
|sword|5→7|5→5|4→4|1→1|187→4|4→4|
|shield|5→6|5→6|5→6|0→0|350→504|5→6|
|banana-peel|7→10|4→9|2→6|0→2|606→1048|2→6|
|magnet|2→3|2→2|2→2|0→0|2→1|2→1|
|giant-mushroom|3→5|3→5|3→5|0→0|104→198|3→5|
|morph-charm|9→9|9→8|8→7|1→1|119→479|8→7|
|chicken|9→3|9→3|9→3|0→0|278→133|1→0|

Bomb guard calls/allowed: [('base', 220, 3), ('candidate', 27, 5)]
Finish guard (candidate-only) calls/allowed: [('base', 0, 0), ('candidate', 736, 0)]
Ordinary shield-lowering counts: [('base', 5), ('candidate', 2)]
Calls are actual decision opportunities evaluated by the engine, not distinct item opportunities. Reward consumed is not proof of damage/hit. No automatic declaration of improvement from changed counts alone.
## Exact paired seeds and winners
- 10991 4cf19230bdefac236a8ab241224127f9a295bbff4f524c89b3db3bd513ce6e10: ['marksman']→['swordsman']; 1/10 exact same K/D/A/rank/win; Jackpot present=True
- 85108 30ce93d27254eab1e2e3d6d110159a612c0ccfad8e614fa5d23402ee3af4c63e: ['swordsman']→['swordsman']; 2/10 exact same K/D/A/rank/win; Jackpot present=True
- 159225 2c5feba6c0e416721653bf759e0d73b32a1f2034f4efda228d2147d3880c9902: ['poker-man']→['windwalker']; 0/10 exact same K/D/A/rank/win; Jackpot present=True
- 20261230 e35ebe05a964c3a30e11dd4493a91f5b11801589639fb4e41486407dc4acba4d: ['marksman']→['ninja']; 0/10 exact same K/D/A/rank/win; Jackpot present=True
- 32413 a5714ab96561d995cb245f54737f999fd88d86f71cc5d24c836f7e3ff4915591: ['swordsman']→['swordsman']; 10/10 exact same K/D/A/rank/win; Jackpot present=True
- 77421 b61f41e8f5c539b5b037035af7e24cebca5886c63de8abdecc658353bdb07096: ['poker-man']→['poker-man']; 10/10 exact same K/D/A/rank/win; Jackpot present=False

Raw machine-readable files and SHA-256 listed in aggregate.json. Complete pair validation asserts exactly 10800 ticks / 360s / identical initial state / exact source bot blobs and empty stderr. Scope: Node/DOM-stub, normal map and core/item behavior, no no-core/no-item controlled variant. Not a client FPS result.
