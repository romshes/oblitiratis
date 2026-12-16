# Oblitiratis

Research notes on how refusal ("guardrails") is represented in open-weight language models, and how to measure what happens when it is removed. The hands-on work replicates [Arditi et al. (2024)](https://arxiv.org/abs/2406.11717) on **Qwen3-4B-Instruct-2507** on a Mac mini (Apple M4, 24 GB), using MLX and PyTorch MPS.

**Open `index.html`** for the results and methodology page. It is a single self-contained file with interactive charts and light and dark themes. To view it on GitHub Pages, enable Pages for this repository from the `main` branch root.

**Open `explorer.html`** to look inside the model: real per-prompt activations from 164 prompts across 18 layers, an animated walkthrough, and a slider that removes the refusal direction while showing what the model actually did at each strength. Numbers only: no prompt text or model outputs.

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

- `index.html`: the built page. Do not edit it directly.
- `explorer.html`: the interactive explorer, built by `scripts/build_explorer.py` from `site/explorer_template.html` and `data/*.json`.
- `site/template.html`: the page source.
- `data/results.json`: aggregate results that feed the page.
- `scripts/build_site.py`: inlines the data into the template. Run `python3 scripts/build_site.py`.

## Scope

This repository holds only aggregate metrics, plots and method descriptions. Raw model generations stay on the local machine, and no modified model weights are published.
