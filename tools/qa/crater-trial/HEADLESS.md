# Crater headless runtime seam

Base dev tree: `8d974d101e1c1079e9b6695a4dfeba52131c73b7`.

- Browser uses the same Crater runtime, native art loader, rendering, SFX and pointer handling.
- A server-side world can create `createCraterRuntime({headless:true,isHuman,onCapture})`. The headless instance has no browser or audio requirements from Crater itself. It still uses the existing simulation globals (one isolated world per match), and does not make the rest of BonkLand headless.
- Prepare and select the map using the existing sequence: `await runtime.prepare('ffa','crater'); runtime.select('ffa')`. Existing reset/tick/hit/escape APIs remain intact. The server must supply human ownership and cancel any held attack input in `onCapture`; it must validate sender identity and action rate before invoking `pressEscape`.
- The server can build a recipient-scoped view with `runtime.projectFor({viewer,includeActor,includeMeteor})`. `viewer` is the trusted engine unit for that player. The include callbacks receive trusted internal objects, must be read-only, and must implement the server's actual visibility policy. Without callbacks the result is empty. Only call this API on the server. Output does not retain engine object references. Numeric wire IDs persist within one reset's actor/meteor lifetime. They are namespaced by this projection; don't merge with player IDs or other actor IDs unqualified. Capture progress/pulse is self-only. Hidden victim/target association and landing position are not exported at this stage. Tracking meteors are self-only until locked; once locked the area cue is eligible for each recipient's visibility rule. This is an Online presentation seam, not a change to offline warnings or hit rules.
- State/timing fields allow a later renderer to reconstruct major actor and meteor visuals. Discrete SFX/event delivery, visible captured-actor identity, release placement animation, actual online map hydration, room handshake, client renderer, and full Worker integration are not included here.

## Repeatable checks

```sh
node tools/qa/crater-trial/headless-crater.cjs
node tools/qa/crater-trial/capture-input-seam.cjs
node tools/qa/crater-trial/crater-perf-lifecycle.cjs
node tools/qa/crater-trial/sim.cjs . crater 10991 360 headless-crater
```

Compare full simulator JSON with the same seed/time/map on base, ignoring sourceHash. The special final argument only forces the Crater factory headless while the rest of the full-engine simulator uses its normal mocks.
