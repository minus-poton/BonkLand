import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = root / "assets/ready"


def encode(name, data, level):
    args = ["ffmpeg", "-v", "error", "-y", "-i", "pipe:0", "-lossless", "1",
            "-compression_level", str(level), str(output / (name + ".webp"))]
    subprocess.run(args, input=data, check=True)


def main():
    output.mkdir(exist_ok=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("BONK_CHROMIUM"))
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/?sourceArt")
        page.wait_for_selector("#heroConfirm:enabled", state="attached", timeout=90000)
        for family in ("pics", "champ"):
            for index in range(1, 9):
                if family == "pics" and index in (1, 5):
                    continue
                png = page.evaluate("""([family,index])=>{
                    const img=(family==='pics'?pics:champ)[index]
                    const cv=document.createElement('canvas')
                    cv.width=img.width
                    cv.height=img.height
                    cv.getContext('2d').drawImage(img,0,0)
                    return cv.toDataURL().split(',')[1]
                }""", [family, index])
                encode(f"{family}{index}", base64.b64decode(png), 3)
        browser.close()
        server.shutdown()
    for pattern in ("dark-slasher/da-kiem*.png", "penetrator/penetrator*.png"):
        for src in (root / "heroes").glob(pattern):
            encode(src.stem, src.read_bytes(), 4)


if __name__ == "__main__":
    main()
