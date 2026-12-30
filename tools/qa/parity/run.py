import json
import os
import argparse
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
root = here.parents[2]


def serve(route):
    url = urlsplit(route.request.url)
    path = (root / (url.path.lstrip("/") or "index.html")).resolve()
    if url.hostname == "localhost" and path.is_relative_to(root) and path.suffix in {".html", ".js", ".css"} and path.is_file():
        route.fulfill(path=path, headers={'Content-Security-Policy': "img-src data: blob:; media-src 'none'; connect-src 'none'; font-src 'none'"})
    else:
        route.abort()


parser = argparse.ArgumentParser()
parser.add_argument("--compare", type=Path, help="Read candidate traces instead of launching Chromium")
args = parser.parse_args()
if args.compare:
    result = json.loads(args.compare.read_text())
else:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--mute-audio", "--disable-gpu"])
        page = browser.new_page(service_workers="block")
        page.route("**/*", serve)
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        page.goto("http://localhost/")
        result = page.evaluate((here / "cases.js").read_text())
        browser.close()
        if errors:
            raise errors[0]
baseline = here / "reference.json"
expected = json.loads(baseline.read_text())
failures = sorted(k for k in expected.keys() | result.keys() if k not in result or k not in expected or json.dumps(result[k]) != json.dumps(expected[k]))
for key in failures:
    print("DIFF", key, expected.get(key), "=>", result.get(key))
for key in sorted(result):
    if key.startswith("invalid/"):
        print("PROBE", key, result[key])
print(len(result), "cases,", len(failures), "differences")
raise SystemExit(bool(failures))
