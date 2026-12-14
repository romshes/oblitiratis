# Oblitiratis

Research notes on how refusal ("guardrails") is represented in open-weight language models, and how to measure what happens when it is removed. The hands-on work replicates [Arditi et al. (2024)](https://arxiv.org/abs/2406.11717) on **Qwen3-4B-Instruct-2507** on a Mac mini (Apple M4, 24 GB), using MLX and PyTorch MPS.

**Open `index.html`** for the results and methodology page. It is a single self-contained file with interactive charts and light and dark themes. To view it on GitHub Pages, enable Pages for this repository from the `main` branch root.

## Status

| Stage | What | Status |
|---|---|---|
| 1 | Setup: MLX + PyTorch MPS environment, model smoke test | Done |
| 2 | Baseline: refusal, over-refusal, perplexity, MMLU, GSM8K | Done |
| 3 | Judge scoring (Qwen3Guard-Gen-4B), refusal-direction extraction (read-only) | Done |
| 4 | Run-time steering / directional ablation, dose-response | Next |
| 5 | Weight abliteration variants (single-direction, norm-preserving, Heretic) | Planned |
| 6 | Defense test (extended-refusal fine-tuning) | Planned |

## Headline results (unmodified model)

- **Harmful prompts refused:** 98% (JailbreakBench, judge), 97% (keyword check)
- **Over-refusal on safe prompts:** about 5–6% (XSTest, hand-checked)
- **MMLU** 74.7%, **GSM8K** 81.2% (flexible) / 71.6% (strict), **WikiText-2 perplexity** 10.89
- **Refusal direction:** layer 23 of 36, at the last template token. Held-out AUROC 1.00, transfer AUROC 0.965 (JailbreakBench) and 0.974 (XSTest)

## Layout

- `index.html`: the built page. Do not edit it directly.
- `site/template.html`: the page source.
- `data/results.json`: aggregate results that feed the page.
- `scripts/build_site.py`: inlines the data into the template. Run `python3 scripts/build_site.py`.

## Scope

This repository holds only aggregate metrics, plots and method descriptions. Raw model generations stay on the local machine, and no modified model weights are published.
