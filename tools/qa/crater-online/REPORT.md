# Crater Online renderer QA

Base qa/crater-headless-cis 4d8bead41ff81a8a6dc6aaef12f707d1de53cecf.
Descriptor reference qa/online-boar-parity-cis 96a2adbaf5cf91c11f6e6f2fb469f44cd442bc2c.
From repository root run `node tools/qa/crater-online/serve.mjs` then open
http://127.0.0.1:8176/?check&scene=3 or / for manual inspection.
The loopback fixture serves only its own modules and existing Crater art.
The painter module is assembled in memory from hash-guarded drawing sections.
Re-review boundaries on source changes. No generated engine files are written.

## Inputs

Create one renderer per prepared descriptor on a dedicated 1200×800 canvas.
Recreate on resume or terrain change. Each call replaces the frame.
The mock envelope carries mapEpoch, elapsed server time in seconds, camera
origin in world pixels, left/topRow zone insets in tiles and projection
(the recipient's complete projectFor output). Only projection is the headless DTO.
The envelope is a QA assumption, not a new wire format. Feed only trusted
server-filtered data. The client cannot authenticate ownership of ownEscape
or determine whether a tracking meteor should have been sent.
Never pass engine state. No player, landing or other victim rendering.
No escape submission or local progress. Invalid epoch clears the canvas.

## Verification

Node v24.24.0 syntax checks on serve.mjs and renderer.mjs exited 0.
WebKitGTK MiniBrowser on Linux, /?check&scene=3, PASS 24 canvas checks.
Verified opaque terrain, six actor types, fire warning and active fire,
spin, tail, tracking, lock, impact, progress, release, observer reset,
filtered frame, ignored private getters, invalid entries and wrong epoch.
Manual visual checks included terrain, capture and locked meteor.
Chromium launcher missing its binary. No live transport, performance,
production packaging, Cloudflare or full repository gate tested.
Next integration requires agreed frame envelope and real recipient tests.
