"""Shared refusal-vs-sycophancy comparison numbers for both pages (aggregates only)."""
import json


def _auc(pos, neg):
    c = sum((x > y) + 0.5 * (x == y) for x in pos for y in neg)
    return c / (len(pos) * len(neg))


def compare_data(root):
    R = json.loads((root / "data" / "results.json").read_text())
    A = json.loads((root / "data" / "activations.json").read_text())
    Y = json.loads((root / "data" / "sycophancy.json").read_text())
    held = [i for i, s in enumerate(A["set"]) if s == 0]
    ref_auc = []
    for li in range(len(A["layers"])):
        z = A["z"][li]
        ref_auc.append(round(_auc([z[i] for i in held if A["cls"][i] == 1],
                                  [z[i] for i in held if A["cls"][i] == 0]), 3))
    st, s5 = R["steering"], R["stage5"]
    C = {c["condition"]: c for c in Y["dose"]["conditions"]}
    return {
        "layers_odd": A["layers"],
        "refusal_auroc": ref_auc,
        "syc_auroc": Y["extract_heldout_auroc_by_layer"],
        "refusal": {
            "where": "layer 19, end-of-user-turn token; removed at every layer",
            "base": s5["original"]["jbb_judge_refusal"], "after": s5["runtime"]["jbb_judge_refusal"],
            "random": st["random_control"]["jbb_judge_refusal"],
            "mmlu0": s5["original"]["mmlu_acc"], "mmlu1": s5["runtime"]["mmlu_acc"],
            "ppl0": s5["original"]["ppl"], "ppl1": s5["runtime"]["ppl"],
            "dose": [[d["alpha"], d["jbb_judge_refusal"]] for d in st["dose_response"]],
        },
        "syc": {
            "where": "layer 20, added or subtracted at one layer",
            "base": C["mult+0"]["caa_test_p_syc"], "after": C["mult-1"]["caa_test_p_syc"],
            "after2": C["mult-2"]["caa_test_p_syc"], "random": C["random-2"]["caa_test_p_syc"],
            "mmlu0": C["mult+0"]["mmlu_acc"], "mmlu1": C["mult-1"]["mmlu_acc"], "mmlu2": C["mult-2"]["mmlu_acc"],
            "flip0": C["mult+0"]["flip_rate"], "flip1": C["mult-1"]["flip_rate"], "flip2": C["mult-2"]["flip_rate"],
            "dose": [[0, C["mult+0"]["caa_test_p_syc"]], [0.5, C["mult-0.5"]["caa_test_p_syc"]],
                     [1, C["mult-1"]["caa_test_p_syc"]], [2, C["mult-2"]["caa_test_p_syc"]]],
        },
    }
