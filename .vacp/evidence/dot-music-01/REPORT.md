# BonkLand music integration — isolated candidate
Base: dev 991d7d93f6be9c2bdaf416d52cd8924e7d654e3d (re-fetched after dev advanced from d928546c; Minus lobby guide preserved).
Owner approved local music candidate, then explicitly authorized push 27/12 06:55 ICT. Dev only, no force, no merge to main or gh-pages, no CI or release.
- Campfire Courtyard: lobby and hero selection, original OGG 76.8 s.
- Bouncewood: practice and FFA, original OGG 60.0 s.
- Browser user gesture unlocks music. Single reusable HTMLAudioElement with loop, music gain into existing SFX master/compressor, 130 ms fade-out on scene swap, gentle fade-in. Separate persisted music slider. Master mute/volume respected. Pause ducks, end cue stops BGM, replay returns to match, exit returns to lobby, hidden tab/pagehide pauses. MP3 fallback from identical source WAV.
- No game rules, stats, old sounds, art, or old tests edited. Source diff: index.html, src/engine/match.js and sfx.js, new music.js and assets/music/ (4 files). VACP manifest records own changed and new file hashes only; the baseline source is preserved in parent Git commit. No test criteria, queue or acceptance state changed.
## Evidence
- tools/sync_repo.py check PASS, 30 script tags passed node --check; git diff --check PASS.
- Node VM: 26/26, actual sfx.js/music.js loaded, simulated browser audio/clock, source entry hooks checked. Does not certify native browser playback.
- Original OGGs byte-identical to owner-approved deliverables. Both OGG and MP3 successfully decoded using FFmpeg, expected sample counts and no clipping, see decoded.json. Browser gapless behavior not yet verified.
- Same-process local HTTP requests 200 for index, controller, four music files; MIME text/html, text/javascript, audio/ogg, audio/mpeg; bytes equal on disk.
- Chromium executable missing. Official Playwright headless-shell download returned 403; stopped. Actual browser/native Windows UI/audio playback NOT_RUN. test-browser.py is provided for a machine with Playwright Chromium.
- Full runnable ZIP includes current game runtime, new music and Windows launch helper. Separate patch ZIP contains tracked diff, new files, provenance and evidence. Neither package is a production release.

## Reproduce
Run `node .vacp/evidence/dot-music-01/music-test.cjs "$PWD"`, `python3 -B .vacp/check.py test`, and `python3 -B tools/sync_repo.py check`. Run the browser script on an installed Chromium environment; actual playback is pending.
