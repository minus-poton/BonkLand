# BonkLand Cloudflare room transport proof
Isolated network-only experiment. No BonkLand match engine, combat rules, bot AI, or client changes. Alpha capacity 4; beta capacity 10. The sample UI draws toy player dots and tests connection/position acknowledgement in independent rooms.

## Deploy (separate Workers Free project only)
Use Worker name bonkland-room-poc, source branch qa/cloudflare-room-poc, root directory tools/cloudflare-room-poc, install dependencies from the lockfile and deploy with npm exec wrangler -- deploy. Disable preview builds for other branches. Keep the existing Pages project and main/dev unchanged. Set runtime secret TEST_TOKEN to a randomly generated invitation code of at least 8 random URL-safe characters (temporary network proof only) using the dashboard; do not commit the code. Requests without the code must be rejected. The test uses SQLite-backed Durable Objects and the hibernatable WebSocket API. ROOM_MS is capped at 360000 (six minutes). No periodic simulation or background timer; one expiry alarm per active room, and empty rooms remove their alarm.

## Tests
Run npm ci, then node local.mjs and npm test in a local environment with the development test credentials; node stress.mjs tests 10 synthetic clients in beta. Local test fixture runs a shortened 15-second room expiry. For a deployed URL use TARGET=wss://<worker-host> and TEST_TOKEN supplied securely as environment variables. Never include the invitation code in logs, committed files, or the URL. The 10-client stress case sends 90 input messages per client, about 18/s for five seconds; this tests transport and acknowledgement, not actual production combat performance or Vietnam network latency.

Current Free plan quotas and billing: https://developers.cloudflare.com/durable-objects/platform/pricing/ and https://developers.cloudflare.com/workers/platform/limits/. No paid upgrade, paid external services, or automatic game migration.
