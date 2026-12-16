"""Inline data/results.json (+ sycophancy comparison) into site/template.html -> results.html."""
import json
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "scripts"))
from compare import compare_data  # noqa: E402

data = json.loads((root / "data" / "results.json").read_text())
syc = root / "data" / "sycophancy.json"
if syc.exists():
    data["sycophancy"] = json.loads(syc.read_text())
    data["cmp"] = compare_data(root)
blob = json.dumps(data, separators=(",", ":")).replace("</", "<\\/")
html = (root / "site" / "template.html").read_text().replace("__DATA__", blob)
html = html.replace("</body>", "<script>\n" + (root / "site" / "explain.js").read_text() + "\n</script>\n</body>", 1)
(root / "results.html").write_text(html)
print("wrote results.html", len(html), "bytes")
