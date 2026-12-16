# Oblitiratis

Research notes on how refusal ("guardrails") is represented in open-weight language models, and how to measure what happens when it is removed. The hands-on work replicates [Arditi et al. (2024)](https://arxiv.org/abs/2406.11717) on **Qwen3-4B-Instruct-2507** on a Mac mini (Apple M4, 24 GB), using MLX and PyTorch MPS.

**Open `index.html`** (main page): an interactive explorer comparing refusal and sycophancy inside Qwen3-4B. Tabs: Overview, Explain like I'm 5/10/15, Walkthrough, Inside the layers, Dials, Where it lives, Why it differs (six hypotheses), Method and maths, All results. Real aggregates only: no prompt text or model outputs.

**Open `results.html`** for the full results and methodology page, with every table. Both are single self-contained files with light and dark themes. (`explorer.html` now redirects to `index.html`.)

## Status

| Stage | What | Status |
|---|---|---|
| 1 | Setup: MLX + PyTorch MPS environment, model smoke test | Done |
| 2 | Baseline: refusal, over-refusal, perplexity, MMLU, GSM8K | Done |
| 3 | Judge scoring (Qwen3Guard-Gen-4B), refusal-direction extraction (read-only) | Done |
| 4 | Run-time steering / directional ablation, dose-response | Done |
| 5 | Weight-edited copy of the layer-19 edit, verified against run-time ablation | Done (third-party tool comparison not run) |
| 6 | Defense test (extended-refusal fine-tuning) | Planned |
| + | Sycophancy steering (CAA, layer 20): readable (AUROC 0.92) but weakly steerable; m = −1 cuts agreement 65% → 51%, adding it ≈ random, m = −2 damages answers | Done (`data/sycophancy.json`, explorer tab) |

## Headline results (unmodified model)

- **Harmful prompts refused:** 98% (JailbreakBench, judge), 97% (keyword check)
- **Over-refusal on safe prompts:** about 5–6% (XSTest, hand-checked)
- **MMLU** 74.7%, **GSM8K** 81.2% (flexible) / 71.6% (strict), **WikiText-2 perplexity** 10.89
- **Best-separating direction:** layer 23 at the last template token (transfer AUROC 0.965 / 0.974), but removing it does not stop refusal
- **Causal refusal direction:** layer 19 at the end-of-turn token, found by sweeping all 180 candidates. Removing it at run time cuts judged refusal from 98% to 3%. A random direction changes nothing, perplexity goes 10.89 → 10.97, MMLU 74.7% → 75.0%, GSM8K (100 q) 80% → 83%
- **Weight edit:** baking the same projection into the weights reproduces the run-time result (refusal 3%, perplexity 10.966, MMLU 75.2%). The edited copy stays local and is not published

## Layout

- `results.html`: the results page, built by `scripts/build_site.py` from `site/template.html`. Do not edit it directly.
- `index.html`: the interactive explorer (main page), built by `scripts/build_explorer.py` from `site/explorer_template.html` and `data/*.json`.
- `site/template.html`: the page source.
- `data/results.json`: aggregate results that feed the page.
- `scripts/build_site.py`: inlines the data into the template. Run `python3 scripts/build_site.py`.

## Scope

This repository holds only aggregate metrics, plots and method descriptions. Raw model generations stay on the local machine, and no modified model weights are published.
