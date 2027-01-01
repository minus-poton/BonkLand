import argparse
import ast
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TRIAL = "tools/qa/crater-trial/"
BASELINE = "2ba3d0fd83b066f7951fbf90d7773311a8a0ce38"


def require(value, message):
    if not value:
        raise ValueError(message)


def script_gate():
    html = (ROOT / "index.html").read_text(encoding="utf8")
    scripts = re.findall(r"<script\b([^>]*)>(.*?)</script>", html, re.S | re.I)
    require(scripts, "Entry has no scripts")
    inventory = {}
    for n, (attrs, body) in enumerate(scripts, 1):
        m = re.search(r"""\bsrc\s*=\s*['"]([^'"]+)""", attrs, re.I)
        if m:
            name, sep, query = m[1].partition("?v=")
            src = (ROOT / name).resolve()
            require(src.is_relative_to(ROOT) and src.is_file(), f"Missing or external script: {name}")
            require(name not in inventory, f"Duplicate script: {name}")
            data = src.read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            require(sep and re.fullmatch("[a-f0-9]{12}", query) and digest.startswith(query), f"Stale cache key: {name}")
        else:
            name, data = f"inline:{n}", body.encode()
        result = subprocess.run(["node", "--check"], input=data, capture_output=True, timeout=15)
        require(result.returncode == 0, f"Syntax: {name}: {result.stderr.decode(errors='replace')}")
        inventory[name] = hashlib.sha256(data).hexdigest()
    return {"checks": len(inventory), "entrySha256": hashlib.sha256((ROOT / "index.html").read_bytes()).hexdigest(), "scriptSha256": inventory}


def placement(d):
    require(d["seeds"] == 60, "Expected 60 seeds")
    keys = ("overlap", "buffered", "hazard", "unsafeEggs", "unsafeEggSamples", "paddedEggs", "refillOverlap", "refillBuffered", "refillHazard", "refillInvalid", "spikes", "refilledSpikes")
    crater, forest = d["crater"], d["forest"]
    for rows in [crater, forest]:
        require([r["seed"] for r in rows] == list(range(1, 61)), "Missing seed")
    for r in crater:
        require(r["n"] == 416 and r["refill"] == 25 and r["ids"] == {"rex": 6, "turtle": 5, "egg": 18, "rock": 10, "pool": 16, "vent": 10}, f"Crater population seed {r['seed']}")
        require(all(r[k] == 0 for k in keys), f"Crater unsafe placement seed {r['seed']}")
    for r in forest:
        require(r["n"] == 333 and r["refill"] == 25 and r["refillInvalid"] == 0 and r["spikes"] == r["refilledSpikes"] == 6, f"Forest placement seed {r['seed']}")
    require(d["edge"]["spawnBounded"] and all(d["edge"][k]["added"] == 0 for k in ("forcedHazard", "fullWall")), "Impossible spawn")
    require(d["rock"] == {"innerDamage": 32, "boundaryDamage": 0, "wallDamage": 32}, "Rock geometry")
    drop = d["drop"]
    require(drop["direct"] and drop["hazard"]["safe"] and drop["hazard"]["reachable"] and drop["hazard"]["value"] == 20 and drop["impossible"] == {"result": False, "changed": 0}, "Drop relocation")
    require(drop["rex"]["count"] == 20 and drop["rex"]["blocked"] == 0 and drop["rex"]["valid"], "Rex drop")
    require(all(drop[k]["count"] > 0 and drop[k]["valid"] for k in ("deathCrater", "deathForest")) and drop["deathCrater"]["blocked"] == 0, "Death drop")
    return {"mapSeeds": 120, "refills": sum(r["refill"] for r in crater + forest), "craterUnsafe": 0}


def simulation(data, map_name, seed):
    require(data["map"] == map_name and data["seed"] == seed and data["seconds"] == 360 and data["time"] == 360, "Incomplete simulation")
    p = data["players"]
    require(len(p) == 10 and [q["i"] for q in p] == list(range(10)) and sum(q["afk"] for q in p) == 1, "Wrong roster")
    require(all(1 <= q["level"] <= 15 and min(q["kills"], q["deaths"], q["assists"], q["finalXp"], q["reserveXp"]) >= 0 for q in p), "Invalid results")
    return {"map": map_name, "seed": seed, "logicSeconds": data["seconds"], "players": len(p), "sourceHash": data["sourceHash"]}


def count(data, key, n):
    require(data[key] >= n, f"{key}: {data[key]} < {n}")
    return {"checks": data[key]}


def run():
    ap = argparse.ArgumentParser(description="BONKLAND local regression gate")
    ap.add_argument("--full", action="store_true", help="Three deterministic full-length engine simulations per map")
    ap.add_argument("--native", action="store_true", help="Also run Chromium common cores and actual lobby/FFA lifecycle")
    ap.add_argument("--legacy", action="store_true", help="Also audit old bot harnesses; failures remain nonzero")
    ap.add_argument("--chromium", default=os.getenv("BONK_CHROMIUM") or os.getenv("CHROMIUM"))
    ap.add_argument("--out", type=Path, help="New output directory; default creates a temporary directory")
    a = ap.parse_args()
    if a.out:
        out = a.out.resolve()
        out.mkdir(parents=True, exist_ok=False)
    else:
        out = Path(tempfile.mkdtemp(prefix="bonk-regression-"))
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1")
    rows = []
    start = time.monotonic()

    def group(name, argv=None, validator=None, limit=90):
        t0 = time.monotonic()
        row = {"group": name, "command": argv or ["internal", "entry syntax and cache keys"], "status": "FAIL"}
        stdout, stderr = "", ""
        try:
            if argv:
                p = subprocess.run(argv, cwd=ROOT, env=env, capture_output=True, text=True, errors="replace", timeout=limit)
                stdout, stderr = p.stdout, p.stderr
                row["exit"] = p.returncode
                require(p.returncode == 0, f"exit {p.returncode}: {stderr[:1200] or stdout[-1200:]}")
                row["result"] = validator(stdout) if validator else {}
            else:
                row["result"] = script_gate()
            row["status"] = "PASS"
        except subprocess.TimeoutExpired as e:
            stdout = (e.stdout or b"").decode(errors="replace") if isinstance(e.stdout, bytes) else e.stdout or ""
            stderr = (e.stderr or b"").decode(errors="replace") if isinstance(e.stderr, bytes) else e.stderr or ""
            row["error"] = f"timeout after {limit}s"
        except Exception as e:
            row["error"] = str(e)
        (out / f"{name}.stdout").write_text(stdout, encoding="utf8")
        (out / f"{name}.stderr").write_text(stderr, encoding="utf8")
        row["elapsed_s"] = round(time.monotonic() - t0, 3)
        rows.append(row)
        print(f"{row['status']} {name} ({row['elapsed_s']}s)" + (f": {row['error']}" if "error" in row else ""), flush=True)

    def node(name, script, args, validator):
        group(name, ["node", TRIAL + script, *args], lambda s: validator(json.loads(s)))

    group("entry")
    node("boss", "boss-check.cjs", [".", "integrated"], lambda d: count(d, "regressionChecks", 188))
    node("placement", "placement-test.cjs", ["."], placement)
    node("respawn", "spawn-safety-audit.cjs", [".", "candidate"], lambda d: count(d, "checks", 12))
    node("loader", "crater-perf-lifecycle.cjs", ["src/engine/crater.js"], lambda d: count(d, "pass", 7))
    node("capture-input", "capture-input-seam.cjs", ["src/engine/crater.js"], lambda d: count(d, "checks", 32))
    node("headless-crater", "headless-crater.cjs", [], lambda d: count(d, "checks", 124))
    for seed in ([10991, 85108, 159225] if a.full else [10991]):
        for map_name in ("forest", "crater"):
            node(f"sim-{map_name}-{seed}", "sim.cjs", [".", map_name, str(seed), "360"], lambda d: simulation(d, map_name, seed))

    if a.native:
        try:
            if a.chromium:
                browser = shutil.which(a.chromium) or str(Path(a.chromium).resolve())
            else:
                from playwright.sync_api import sync_playwright
                with sync_playwright() as pw:
                    browser = pw.chromium.executable_path
            require(Path(browser).is_file(), "Chromium not found; install it or pass --chromium")
            env.update(CHROMIUM=browser, BONK_CHROMIUM=browser)
        except Exception as e:
            rows.append({"group": "native-prerequisite", "status": "FAIL", "error": str(e)})
            print(f"FAIL native-prerequisite: {e}", flush=True)
        else:
            group("native-cores", [sys.executable, "-B", "tools/qa/common-cores.py", "."], lambda s: count(json.loads(s)["checks"], "checks", 441), limit=150)
            def native_lifecycle(s):
                require(all(k in s for k in ("PASS cancel Crater -> Classic ready", "PASS Classic -> Crater ready", "PASS pause/resume", "PASS 360s FFA end -> Play again same map", "PASS replay menu; js_errors= [] http>=400= []")), "Missing lifecycle proof or HTTP errors")
                line = next(line for line in s.splitlines() if line.startswith("PASS replay menu;"))
                requests = ast.literal_eval(line.split("requestfailed= ", 1)[1])
                require(isinstance(requests, list) and all(isinstance(r, list) and len(r) == 2 and r[0] == "net::ERR_ABORTED" for r in requests), "Unexpected request failures")
                return {"checks": 5, "logicSeconds": 360, "abortedRequests": requests}
            group("native-lifecycle", [sys.executable, "-B", TRIAL + "lifecycle-native.py", "."], native_lifecycle, limit=240)
            def lobby_facts(s):
                d = json.loads(s)
                require(len(d["samples"]) == 19 and not d["pageerrors"], "Incomplete lobby hero information")
                require(d["mobile"]["doc"] == d["mobile"]["view"] and d["mobile"]["stats"] == d["mobile"]["box"], "Lobby text overflows mobile viewport")
                return {"snapshots": 19, "pageerrors": 0}
            group("native-lobby-facts", [sys.executable, "-B", "tools/qa/lobby-facts.py", ".", "--verify"], lobby_facts, limit=90)
            def lobby_release(s):
                d = json.loads(s)
                require(d["afterHero"]["count"] == d["afterMenu"]["count"] == 0 and not d["jsErrors"] and not d["httpErrors"], "Crater references retained at lobby exit")
                return {"retainedAtExit": 0, "retainedAtReplay": d["replay"]["count"], "reentryMs": d["warm"]["ms"]}
            group("native-lobby-release", [sys.executable, "-B", TRIAL + "lobby-release-native.py", "."], lobby_release, limit=240)
            group("native-capture-input", [sys.executable, "-B", TRIAL + "capture-input-native.py", "."], lambda s: count(json.loads(s), "checks", 14), limit=120)
            group("native-practice-tools", [sys.executable, "-B", "tools/qa/practice-tools-native.py", "."], lambda s: count(json.loads(s), "checks", 38), limit=180)
    if a.legacy:
        group("legacy-decisions", ["node", "tools/qa/bot15/decisions.cjs"])
        group("legacy-ffa-spec", ["node", "tools/qa/bot15/ffa-bots.cjs", "spec"])
    report = {"referenceCommit": BASELINE, "python": sys.version.split()[0], "node": subprocess.run(["node", "--version"], capture_output=True, text=True, check=True).stdout.strip() if shutil.which("node") else None, "elapsed_s": round(time.monotonic() - start, 3), "groups": rows, "failed": sum(r["status"] != "PASS" for r in rows), "nativeRequested": a.native, "legacyRequested": a.legacy}
    (out / "REPORT.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(f"{len(rows)-report['failed']}/{len(rows)} groups PASS. Report: {out / 'REPORT.json'}")
    return int(bool(report["failed"]))


if __name__ == "__main__":
    sys.exit(run())
