# Online public beta release checkpoint (2026-12-30)
Owner authorized initial public beta on Cloudflare Free, with security/anti-abuse gates. Keep PvE/dev, friend Test-plan-1 and friend online-ui-polish independent. No gameplay rule/stat changes in the production hardening.

## Exact source and build
- Integrated base a4ea5ccaff010960292b1790fe0b05f932f7bc1c (Balance V2 + latest IQ + Jackpot tree appearance).
- Guard server room blob 9f49224120715bd97f4649cde7c23b597ac31b89.
- Privacy generator blob 8f6d4ab45bb2ee9e54bcb015bac9f0e67f9d2bea; regenerated exact server-runtime blob 1d9799702af7274f44d084389e5e4d55189e7d54, SHA256 99f0da4a408cb773552e89d78360d9bdee29f50f60d976446e95fdd5fc9bcf8e.
- Production-only static builder emits 611 files, 109488597 bytes, index SHA256 28b1c6f715a3d005ef77701edbfde3ebef05e9797c5357c9e9666bb7e4f32c4e. Dist is not committed. Public root no QA/offline mode, exact CSP and configured endpoint. QA Worker/config and preview remain unchanged.
- Wrangler dry-run 452.52 KiB / gzip 116.62 KiB, two separate production Durable Object namespaces, config online/wrangler.production.jsonc. Secret RATE_PEPPER supplied directly on account, never in Git. Do not replace QA secret or namespace.

## Verification
- Source: 1354 guard assertions; 22 native anti-abuse checks and 24 native preparation/expiry checks. Prior revision 22 native host-handoff checks (unchanged waiting path). 38 QA checks and readiness/rejoin pass on final guard.
- Privacy and rendering: regenerated exact runtime, 33 actor-bound FX privacy, 97 render contract, 21 event parity, 16 public cues, 17 Jackpot tree projection checks passed. Hidden actor effects do not reveal source position, while neutral boss damage and own cues remain.
- Public-mode quick match: seven native Workerd checks; first human waits; same-NAT second joins same room without QA; 5s countdown; ready barrier; ten actors, distinct human identities. Run from online/ after local dependencies installed: bundle server/room.mjs into .qa-build/public-quick-room.js with esbuild, external cloudflare:workers, then node tests/public-quick.test.mjs.
- Prior QA hosted 360s full game: both automated Chromium clients reached authoritative sim/wall360, two humans + eight bots, guest reload resumed same f1, 10 final rows each, no page/console/WS errors. WAN results DOM table row count not asserted due obsolete harness selector (not a known product bug). This is prior QA version, not production.
- Production full combined native soak: PASS. Two actual Chromium contexts (Lancer and Jackpot) +8 bots, exact public guards enabled and QA disabled, enforced CSP at root. Both authoritative sim/wall=360.000, both rendered 10/10 final rows, same f1 reconnected 45.4→57.383s seq127→130. Final seq996/961, zero render/page/console/request errors, 674 requests. Elapsed after both drivers started 358.638s (initial server wall 1.95/1.617s); not user-device FPS proof. Reproduce with node tests/run-public-full-soak.mjs from online/. Log SHA256 edfa7d24a6bc660e72e7996ff4cb6b378e5e5b3aa412ff3208c2e9cdf6f7424c.

## Operations
Production Pages project bonkland-play, root https://bonkland-play-1qo.pages.dev/ automatic main builds. Worker bonkland-online, exact origin only, separate from bonkland-online-qa. Production build command:
```sh
BONK_ONLINE_API_URL=https://bonkland-online.bonkland-network.workers.dev node online/tools/pages-production-build.mjs
```
Cloudflare project build command conditional for main with builder present, else retains old copy pattern and QA-specific preview build. Build output dist. Prior production deployment c87b2107-8966-4e37-a9f0-d01a8b753f35 was offline-only; do not revert to offline without owner approval. QA stable deployment 1ac4f9fe-81ac-44bc-8619-18b9b8c31179.

Public budget (same account Free limits shared with QA): max 3 concurrent preparing/active, 12 waiting, 65k weighted admission units daily 400*humans+200, hard max 50 starts/day (15 max-human groups). Waiting-room create/leave does not consume match starts. 30s grace, host transfer if another person remains; if everyone gone, expire room; started match proceeds with bot takeover/rejoin. 100 room creates/600 allocations/1800 known-room socket opens/day; per-IP caps and rate limits; UTC day reset 07:00 ICT. Admitted preparations count even if later fail; no refund. Free service is never guaranteed against distributed ingress floods; hard customer service quotas still apply, do not upgrade to paid without owner instruction.

Emergency pause PUBLIC_BETA=0 with REQUIRE_QA_ACCESS=0, blocks new admissions and reconnect upgrades; do not pause active matches absent an emergency. Cloudflare Worker version and Pages deployment IDs must be recorded in ops after verification. No human hardware performance or human playtest claim.
