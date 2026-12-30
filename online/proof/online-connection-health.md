# Online connection health candidate

Base: `9a8793dc9e0e8e624770f32056f5221f9f4a88e7` (Online-only, dev/PvE unchanged). User reported 120 FPS / 80–124 ms locally, peer intermittently 800+ ms. Latest account-owned completed aggregate: two humans, elapsed 369160 ms, total application payload 11903758 bytes, 4402 inbound / 12108 outbound messages; no per-player attribution, RTT, ISP route, or actual billing in this record. It cannot establish the cause of the peer's ping.

## Scope
- Room-owned named, authenticated transition notifications; intentional leave distinguished from lost connection; no simulation, stats, visibility or matchmaking changes. No additional heartbeat or polling.
- Client records last 20 real RTT samples, at most 90 receive gaps, maximum outgoing browser queue and resync count. Ping remains actual app round-trip, not a pure path measure; shows amber from 150 ms, red from 250 ms. Hover ping for diagnostic values incl renderer frame P95. No identity, IP, token, positions or additional telemetry transmitted.
- Invalid delta previously requested resync each incoming packet, easily exceeding the server 1/s resync limit. Now one request at least 1100 ms apart; received keyframe reconstructs current state. Delayed-close event no longer duplicates retry after heartbeat timeout.
- Congestion guard: if supported, stop producing/sending obsolete delta projections at >32 KiB socket send backlog (was 256 KiB); after drain next snapshot is current keyframe. Healthy send cadence remains 15 Hz; no loss of commands, no change to physics or engine. If bufferedAmount unsupported, existing normal delivery remains. This cannot retract bytes already queued or fix an ISP route.
- Reproducible 60s deterministic sample (seed 10991, one observed stream in 2-human match): keyframe P95 9006 B, max 9497; delta P95 1416 B, max 4658. Not a worst-case or bandwidth guarantee. 32 KiB guard is a bounded congestion mitigation, not a promise of 800ms reduction.
- Production transport and entry URLs stamped from actual build output to avoid stale JS with a newly deployed UI.

## Local evidence
`node online/tests/network-recovery.test.mjs`: 15 consecutive invalid deltas -> 1 resync within 1 sec; keyframe recovery validated; injected 800 and 4000 ms RTT accurately reported, reconnect timer not doubled.
`node online/tests/snapshot-backpressure.test.mjs`: ordinary cadence/payload exact; 15 skipped projections at mock 64 KiB backlog; one current keyframe after drain; fallback without bufferedAmount.
`peer-status.test.mjs` 10+ lifecycle checks, `peer-status-room.test.mjs` 15 public-guard Workerd assertions (real waiting/match/preload/replace/leave WebSocket lifecycle), `public-budget` 1354, `ops-match-status` 17, `public-abandon` 4, `public-quick` 7, `match-traffic` 35. Production Wrangler dry-run passed; generated server simulation SHA256 unchanged: 3323003dcec3630fd4e3cac00c0b4771a117a2808543e9ef6ec583d2d0def377.

No hosted match, no user-PC test, no claim about the friend's real-world latency or FPS. No paid service, budget or region change.

Native actual production entry Chromium: 23/23 checks, two clients connect, drop, return, leave, ready barrier, literal player-name rendering and no JS errors; real numeric ping and P95 tooltip; simulated 150/250 ms CSS quality; notification expiry and reset. Test-config local Worker; separately public-guard Workerd 15/15.
Final compact notification style: 29/29 browser checks on exact production build index SHA256 bf8c36d07bfdda93ed93a13abb1cdb8b032778e688109b1edc073f75d5b53bc9, zero page errors; messages remain compact and escaped. Owner approved Online-only release at 22:08 ICT.
