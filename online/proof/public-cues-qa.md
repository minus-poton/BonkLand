# Online public presentation cues (QA only)

Baseline QA parent: 5d8213b1836938b0f6caed8fc0e812e6b8f071f9; combined generated server runtime SHA-256 `40cceb6028227d284f5c692cd12d467bef4ddbcef0e18eb2d0b6763b9cb274c8` unchanged.

- Bear Q/Druid thorn: the renderer reconstructs only the publicly observed trail; first visible Bear hook draws its native tip at the public position. A disappeared projectile is removed from the history; a same-ID reappearance starts from the new public point. No owner identity, extrapolated hidden origin, server/engine change, or local collision simulation.
- Private hitConfirm: one short nonspatial cue per accepted event sequence; no target position, attacker identity, invented damage float or additional server data. Visible generic hit sound uses the public victim position, never the victim as a fake attacker; native positional bow/electric/twin sound is used only with existing public cues.
- Existing visible-actor life/actionId gate is unchanged. A delayed electric-arrow event whose actor action changed before the receiving snapshot may still be suppressed; this is outside this narrowly scoped fix. First live event was tested. Authoritative damage and replay unchanged.

Reproduce from the repository:
```sh
cd online
node tools/build-engine.mjs --root .. --test
node --check client/online-render.js
node tests/render-runtime.test.mjs
node tests/event-parity.test.mjs
node tests/public-cues.test.mjs
```

Node v24.24.0, isolated exact combined runtime: 97/97 render-contract checks, 21/21 event-parity checks, 16/16 new public-cue checks passed. The new suite exercises actual engine wire projections and exact renderer functions in a VM with presentation/audio interception. Audio listening, pixel parity, native browser full-match and hosted deployment were not run for this patch. No PvE or server changes.
