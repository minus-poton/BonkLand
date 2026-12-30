# Public beta safe-deploy status mirror
Owner asked Cis to check active matches independently. Release candidate 194689a29612ad1f106716a5b38f14e8bcffb910 with only incremental public operations mirror; gameplay runtime unchanged. No public route, no secret, no room/player identifiers. In existing production Directory budget instance public-budget-v1, accepted operations populate SQLite table ops_match_status, one row with list of active permit expiry timestamps and last update. It is initialized from the actual ledger on first accepted access per cold activation; a missing table/row means UNKNOWN, never assume zero. Update only when lease set changes (initial, admitted, released, expired on subsequent operation); no extra socket/polling writes. Permit includes preparing plus active, conservatively counts possible matches, does not expose players.

Read-only in Cloudflare account: Workers & Pages > bonkland-online > DIRECTORY binding > Data Studio > public-budget-v1 (default jurisdiction).
```sql
SELECT updated_at_ms,
       (SELECT count(*) FROM json_each(lease_expiries)
        WHERE CAST(value AS INTEGER) > unixepoch('now') * 1000) AS active_or_preparing
FROM ops_match_status WHERE id = 1;
```
A nonempty row and 0 indicates no unexpired admitted match at query time; concurrent admission remains possible. If DB unavailable or missing row, report UNKNOWN. Check immediately before subsequent deploy, avoid disrupting active rounds, never touch internal _cf_KV (provider disallows read). No SQL mutations by operator. This is not a global drain/maintenance lock. Future stronger drain mechanism only if owner needs it.

Local proof: real SQLite in exact Directory methods 17 assertions (initial zero, waiting/socket/replayed admit no status write, 2 admissions, expiry, restart reconstruction, releases, no public route). Existing 1354 budget, 22 public native, 38 QA checks and readiness/rejoin passed on exact new room source. No game simulation/runtime change. 
