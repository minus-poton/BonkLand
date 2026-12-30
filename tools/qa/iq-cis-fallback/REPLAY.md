# BONK-IQ supplemental FFA evidence | Cis fallback, NOT Minus
This branch adds only this QA evidence directory. It is a supplemental independent Cis backup, not a Minus handoff result or production integration. No runtime, stats, source or design changes.
- Exact parent/QA candidate: 5a42923fd60da062f4eff847af292f27af27b60c (bot blob c0eb16be647e46967eaeed410cf4dfe5d51f8f42).
- Exact baseline: 1bc331d9bb23dcb29772250541c2a80a567d1c56 (bot blob 32d57f7b5e6d979c54e532197d277399f9f00f06).
- Parent tree: 166750a39fd544450040c29a634ba6461aa2e8c9.
- 6 paired 360-second FFA seeds 10991, 85108, 159225, 20261230, 32413, 77421, 12 actual engine runs, 30 Hz, identical seeded initial state per pair. 9 bots + one AFK human; initial invulnerability 1.2 s. Node actual engine, DOM/audio stubs. No client, Windows or human multiplayer proof.
- `full/REPORT.md` is class-first, individual/form, equal-kill-only paired KDA, actual decision counters. `full/aggregate.json` includes exact SHA-256 of raw run/pair files.
- This evidence does not authorize merge, deploy, balance buffs/nerfs, or change the Minus → Dot review sequence.

## Reproduce from a clone with the exact commits
From the repository root, with Node 24 and Python 3:
```sh
python3 - <<'PYTHON'
import json, pathlib, subprocess
manifest=json.loads(pathlib.Path('tools/qa/iq-cis-fallback/source-manifest.json').read_text())
for variant,commit in [
    ('base','1bc331d9bb23dcb29772250541c2a80a567d1c56'),
    ('candidate','5a42923fd60da062f4eff847af292f27af27b60c')]:
    dest=pathlib.Path('/tmp/bonk-iq-range-props-'+variant)
    dest.mkdir(exist_ok=False)
    for path,blobs in manifest.items():
        out=dest/path
        out.parent.mkdir(parents=True,exist_ok=True)
        data=subprocess.check_output(['git','show',commit+':'+path])
        out.write_bytes(data)
        actual=subprocess.check_output(['git','hash-object',str(out)],text=True).strip()
        if actual!=blobs[variant]:
            raise ValueError(f'{variant} {path}: expected {blobs[variant]}, got {actual}')
PYTHON
```
Existing output locations must be absent to prevent overwrites; if desired, use a different scratch location and invoke measure.cjs directly with its --root parameter. Exact original test-local scripts are retained unchanged in this folder. The default pair runner is a 5-second smoke, and any longer run requires explicitly enabling --allow-full.

If intentionally repeating the six full pairs (not required to read the already recorded evidence):
```sh
out=/tmp/bonk-iq-ffa-cis-replay
mkdir -p "$out"
for seed in 10991 85108 159225 20261230 32413 77421; do
  node tools/qa/iq-cis-fallback/pair.cjs --seed "$seed" --seconds 360 --allow-full --out "$out"
done
python3 tools/qa/iq-cis-fallback/aggregate.py "$out"
```
The pair wrapper will fail if the initial roster/map/positions signature differs or source/harness blobs do not match. Raw full-run evidence already preserved in this branch. No need to repeat expensive simulations merely to inspect the findings.
