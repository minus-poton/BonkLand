# Correct lobby combat-range descriptions
Base: dev `2ba3d0fd83b066f7951fbf90d7773311a8a0ce38` tree `ba7f45f943e10a487acbd89cfa542d05fdc5f3ee`.

- The lobby previously treated every Lệnh Hồ Xung basic move as melee because classStats supplies a range even for the actual third-hit projectile. The UI incorrectly showed 82–89 units melee instead of 85–89 melee and 240 projectile range. Now list actual positive projectile ranges separately; preserve all other melee/ranged displays.
- Bear's new 80-unit third-hit leap is reported as movement, not additional guaranteed strike range. Terrain/actors may stop it. No additional stats are applied.
- Correct the Poker-man fallback overview: Q rotates through the three other suits, then press again to choose. Actual suit-specific descriptions, casts and selection remain unchanged.
- No art, animation, combat, AI, audio, stat, map, server, or visual style changes. Only `src/ui/lobby.js`, its `index.html` cache pin, and new test/evidence.

## Evidence
`CHROMIUM=<native executable> python3 tools/qa/lobby-facts.py <base>` and `<candidate> --verify`. Chromium 152, actual `index.html` → Practice → each of 11 hero cards → four Druid choices → four Poker suits. Images/media blocked intentionally to isolate text/layout controls; no claim of portrait loading or visual quality. 19 text snapshots; two corrected, other 17 identical. Both builds: no page errors, 360px viewport document width 360px, range chips contained. Syntax `node --check src/ui/lobby.js` pass. Raw outputs `BASE.json` and `CANDIDATE.json`. No gameplay runtime change.
