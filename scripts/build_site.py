"""Inline data/results.json into site/template.html -> index.html (self-contained page)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / "data" / "results.json").read_text())
blob = json.dumps(data, separators=(",", ":")).replace("</", "<\\/")
html = (root / "site" / "template.html").read_text().replace("__DATA__", blob)
(root / "index.html").write_text(html)
print("wrote index.html", len(html), "bytes")
