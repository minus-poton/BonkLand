# Match chat — local isolated candidate, not deployed

Exact base anti-spam commit 138a2a6 verified remote Git blobs of 7 relevant source paths. Final patch changes only room wire handling, client transport, Online renderer/CSS, both entry templates, generated online HTML/cache stamp, and four dedicated tests. Existing server-runtime engine blob remains byte-identical 6304dfd0e05e2cf94bd4e664b0bf41da2b66d013; public anti-spam allocation, weighted budgets, reconnect and 15Hz state cadence preserved. No gameplay or music/art changes, no hosted traffic or user PC.

- Enter opens and focuses chat in active match; next Enter sends and closes; Escape discards. IME composition (isComposing/keyCode229 and 100ms commit guard) never sends on commit. Opening neutralizes keys/attack, game keyboard/pointer input suppressed while typing; dialog/input controls not intercepted. Chat button opens too. Plain text safely rendered in compact lower-left log, four lines/rows max, 8s expiry, no storage/history replay; clear on leave/end or renderer reset. Input handles up to 100 Unicode code points and 256 UTF-8 bytes after NFC normalization, controls/bidi/invalid surrogates denied.
- Server accepts strict {kind:'chat',text} only current authenticated active member, not waiting/preparing/stale/unauth/bots. Per-human 2s, room rolling20/10s, rejection at most1/s per sender, kept across reconnect; no new storage, no chat transcript or engine seq. Broadcast {kind,seq,name,text} to current authenticated ready same-room peers incl sender, skip over-buffered peers. No ID/token/positions/hidden state.
- Exact source 26/26 tests: valid Vietnamese, Unicode/byte max, controls and type/forgery rejection, payload/privacy, readiness, buffer, rate/room cap, reconnect counter, no text storage. Actual public Workerd 18/18 on final room blob: two rooms, waiting/unauth/cross-room denied, valid sender echo/other peer, spoof/controls denied, rapid repeat rejected, next send accepted, loading blocked, reconnect rate retained, no history replay, existing next input seq processed.
- Actual production entry two real Chromium local clients 23/23 PASS, zero page errors. Actual Enter/open and movement neutral packet (x0,y0,attack=false) after D held; WASD/Q/E/123 typing plus pointer click/move sent no gameplay input/commands; synthetic Vietnamese IME composition and commit Enter did not send, next real Enter sent once; literal markup/name not injected, Esc discarded, settings Enter unaffected, visible button send, expiry and leave clear. Local screenshot confirms compact HUD layout. IME events synthetic Chromium fixture, not real Windows IME/hardware. Production artifact index SHA256 d51d491a93b790a5c7618921aa9f1565cb44f4a166b81ef22905d6be39249240, 624 files, repeat build exact same index. Browser local Worker QA-like config (trusted IP unavailable in browser simulation); public Workerd security separately tested. Final server adds explicit readyState===1 check for QA closing sockets, production already guarded; exact final public Workerd rerun passed.
- Existing engine render97, event21, public cues16 all pass. No full 360s soak; no real network/FPS claim.

Replay from checkout:
```
node online/tools/build-online-ui.mjs .
mkdir -p online/.qa-build/match-chat
online/node_modules/.bin/esbuild online/server/room.mjs --bundle --format=esm --platform=browser --external:cloudflare:* --outfile=online/.qa-build/match-chat/room.js
node online/tests/match-chat.test.mjs
TMPDIR=<workspace-temp> node online/tests/match-chat-room.test.mjs
TMPDIR=<workspace-temp> node online/tests/run-match-chat-browser.mjs
```
