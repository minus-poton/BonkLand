# QA map card art parity

User noted missing offline map icons: restore the exact dev artwork rather than redraw or invent a style. `assets/arena/forest-card.webp` dev blob `9cdcba79748c53abd98bfb690a25ed0878781a9c` copied byte-identically; existing `assets/crater/card.webp` blob `143116177fe17eada2781ed1560739b00d37834d` unchanged, random uses original offline question mark. Display the three radio cards in the QA lobby, default Random, same selection wire format, responsive compact layout. No map server, stats, gameplay, VFX, music, production config or main/dev changes. QA only.

QA asset build EXIT0 681 files 165,678,389 bytes; native Chromium packaged UI 1440×900 and 390×844 pass default random, both original artwork loads, radio selection classic/crater, QA access/quick visible, cards fit, zero page errors; local only. Existing map authority 30f5356 remains unchanged; no live game assertion until cloud build ready.

Wrangler dry-run EXIT0, server bundle unchanged 567.81 KiB / gzip145.51 KiB.
