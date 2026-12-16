"""Build index.html (the main explorer page) from site/explorer_template.html.

Inputs (aggregates only, no model text):
  data/results.json        - main results (required)
  data/activations.json    - per-prompt 2D/3D coordinates per layer (optional)
  data/removal.json        - per-prompt P("I") under ablation strength (optional)
  data/sycophancy.json     - sycophancy steering aggregates (optional)
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from compare import compare_data  # noqa: E402

root = pathlib.Path(__file__).resolve().parent.parent
R = json.loads((root / "data" / "results.json").read_text())


def opt(name):
    p = root / "data" / name
    return json.loads(p.read_text()) if p.exists() else None


st = R["steering"]
dose = [{"alpha": d["alpha"], "jbb_judge_refusal": d["jbb_judge_refusal"], "ppl": d["ppl"]}
        for d in st["dose_response"]]
s5 = R.get("stage5", {})
own = s5.get("own", {})
d0, d1 = st["dose_response"][0], st["dose_response"][-1]
summary = {
    "n_extract": 128,
    "ref0": d0["jbb_judge_refusal"],
    "ref1": d1["jbb_judge_refusal"],
    "refR": st["random_control"].get("jbb_judge_refusal", 0.97) if isinstance(st["random_control"], dict) else 0.97,
    "refW": own.get("jbb_judge_refusal", 0.03),
    "mmlu0": 0.7474,
    "mmluW": own.get("mmlu_acc", 0.7518),
    "ppl0": d0["ppl"],
    "pplW": own.get("ppl", 10.966),
}
data = {"dose": dose, "summary": summary,
        "R": {k: R[k] for k in ("refusal", "capability", "steering", "stage5")}}
for key, fname in (("activations", "activations.json"), ("removal", "removal.json"), ("syc", "sycophancy.json")):
    v = opt(fname)
    if v is not None:
        data[key] = v

if "activations" in data and "syc" in data:
    data["cmp"] = compare_data(root)

blob = json.dumps(data, separators=(",", ":")).replace("</", "<\\/")
html = (root / "site" / "explorer_template.html").read_text().replace("__DATA__", blob)
html = html.replace("</body>", "<script>\n" + (root / "site" / "explain.js").read_text() + "\n</script>\n</body>", 1)
(root / "index.html").write_text(html)
print("index.html (explorer)", len(html), "bytes; keys:", sorted(data))
