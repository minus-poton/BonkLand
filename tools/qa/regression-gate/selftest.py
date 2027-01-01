import hashlib
import importlib.util
from pathlib import Path
import tempfile

spec = importlib.util.spec_from_file_location("gate", Path(__file__).with_name("run.py"))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


def expect_rejection(message):
    try:
        gate.script_gate()
    except ValueError as error:
        if message not in str(error):
            raise
    else:
        raise AssertionError(f"Accepted invalid input: {message}")


with tempfile.TemporaryDirectory() as folder:
    gate.ROOT = Path(folder)
    script = gate.ROOT / "a.js"
    entry = gate.ROOT / "index.html"

    def pin():
        digest = hashlib.sha256(script.read_bytes()).hexdigest()[:12]
        entry.write_text(f'<script src="a.js?v={digest}"></script>', encoding="utf8")

    script.write_text("const a=1;", encoding="utf8")
    pin()
    assert gate.script_gate()["checks"] == 1
    script.write_text("const a=2;", encoding="utf8")
    expect_rejection("Stale cache key")
    script.write_text("const =;", encoding="utf8")
    pin()
    expect_rejection("Syntax:")
    script.unlink()
    expect_rejection("Missing or external script")
    print("PASS 4 entry positive/negative tests")
