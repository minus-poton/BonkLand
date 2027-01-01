# Ninja dash first-use analysis — 2027-01-01

Decision: **REJECT production pre-touch in this candidate**. Useful diagnosis, no runtime or asset changes.

Exact baseline: dev 17d97f2, tree 8d974d101e1c1079e9b6695a4dfeba52131c73b7. Prior evidence: .vacp/evidence/cis-combat-render-perf-20270101/REPORT.md.

## Why

Ninja uses the same Dash.webp (2560×1280) atlas via four drawImage calls during dash (three fading ghosts plus current sprite). prepareRoster already calls requestSprite, which awaits decode before entering the arena. A new explicit decode is therefore redundant. The old full crowd profile reported direct submit bursts of 128.2ms/24 calls (forest) and 122.9ms/12 (crater), but its crop/LRU candidates did not improve mean performance.

## Method

QA-only route interception appended an async prepareArena wrapper, which in the trial draws one 160×160 Dash crop onto a detached 176×176 canvas and reads one pixel after the existing arena loading has completed. Baseline wrapper makes no such draw. No edits to loading/runtime files on disk. Four separate Chromium 152 processes sequentially (baseline, trial, trial, baseline) per workload; each went through actual FFA → Kawakami → Forest → confirm before freezing the usual RAF and resetting seed 10991. At matched animation times (0.08, 0.12, 0.16, 0.20 repeated), force a Ninja dash and measure 12 frames, actual Dash direct submit calls, and wall time for frame plus one-pixel readback/flush. Separately hash full RGBA pixels outside the timed interval. Two workloads: full canvas world draw path and only Ninja against transparent canvas. Headless Linux cloud, not Windows, not crowd benchmark, no online/network test, no thermal burden on owner machine.

## Results (milliseconds)

| Workload | process | pre-touch | existing load | first frame | touch + first | steady frame median | max sum of direct Dash calls/frame |
|--|--|--:|--:|--:|--:|--:|--:|
| Full | B0 | 0 | 5254.8 | 213.1 | 213.1 | 5.8 | 0.2 |
| Full | A1 | 41.7 | 4140 | 77.1 | 118.8 | 4.8 | 0.1 |
| Full | A2 | 50.0 | 4514.2 | 109.1 | 159.1 | 5.0 | 0.1 |
| Full | B3 | 0 | 4695 | 112.3 | 112.3 | 4.1 | 0.3 |
| Ninja only | B0 | 0 | 5912 | 66.8 | 66.8 | 0.9 | 0.2 |
| Ninja only | A1 | 37.4 | 3801.8 | 1.8 | 39.2 | 0.9 | 0.1 |
| Ninja only | A2 | 40.3 | 4421.8 | 10.9 | 51.2 | 1.5 | 0.3 |
| Ninja only | B3 | 0 | 5978.7 | 44.0 | 44.0 | 0.8 | 0.1 |

- 96 measured frames and all corresponding full RGBA hashes equal across the four processes within each workload (36/36 pair comparisons each, 72/72 combined). Zero JS or HTTP errors.
- Every measured direct drawImage submit sum <=0.3ms. The previous heavy submit burst is not reproduced; CPU submission timing does not include deferred raster work.
- Ninja-only first-use flush improves strongly when pre-touched but the 37–40ms additional preparation mostly moves the cost earlier. Full scene first frame similarly improves in the trial, but combined touch+first is inconsistent in both workloads, existing load varies considerably, and steady performance is not reliably improved.
- This isolates a plausible cold raster/first-use cost after decode, but does not demonstrate a safe net win during ordinary combat or on the owner's Vega 10 hardware. No reason to add loading overhead or alter the current stable atlas path based on four processes per case. Future candidate only if a sustained crowd/first-use hitch can be reproduced with comparable GPU/Windows context; preserve pixels and animation.

## Reproduce

From repository root, with Python Playwright and an available Chromium executable:

```sh
python tools/qa/combat-render-perf/ninja-decode-cold.py . --chromium /path/to/chrome
python tools/qa/combat-render-perf/ninja-decode-cold.py . --chromium /path/to/chrome --ninja-only
```

Raw output: COLD.jsonl and ISOLATED.jsonl; corresponding stderr logs are empty. No runtime code, artwork, gameplay or remote state modified.
