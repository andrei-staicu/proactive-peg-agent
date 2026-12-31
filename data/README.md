# Processed data behind the tables and figures

This folder holds the small files (CSV, JSON) from which the tables and figures of the article are computed.
The raw data (results databases, agent logs and every MuJoCo run, 95 MB with SHA-256 sums) and the code that
produced these files will be released upon publication on Zenodo, doi:10.5281/zenodo.25460248 (reserved;
the DOI resolves once the record is published). Script names below refer to that code release.

| In the article | What it shows | Files here | Produced by (code release) |
|---|---|---|---|
| Table 1 | ISO 286-2 clearance fits at D = 20 mm | none (values from the standard) | `sensitivity.py` |
| Table 2 | Injected defect classes and the sealed campaign plan | `campaign_registry.json` | `harness/defects.py`, `repro/campaign_registry.json` |
| Table 3 | MuJoCo vs Whitney (1982) agreement: bias, CCC | `rq1/compare_stats_whitney.csv`, `rq1/compare_stats_compliance.csv`, `rq1/map_agreement.csv` | `tools/rq1_summary.py` |
| Section 5.1 text | stability threshold 169 µm, spread below it, force-limit curve, compliance effects | `rq1/spread_below_threshold.csv`, `rq1/force_limit_sweep.csv`, `rq1/compliance_effects.csv`, `rq1/threshold_full.md`, `rq1/rq1_summary.md` | `sensitivity.py`, `tools/rq1_summary.py` |
| Fig. 3 | MuJoCo success map with the Whitney boundary | `rq1/map_boundaries.csv` | `sensitivity.py --preset map --analyze` |
| Table 4, Fig. 4 | RQ2: rule monitor vs qwen3.5:9b vs Claude Haiku 5.5 vs Haiku without `whitney_check` | `rq2/out/`, `rq2/out_haiku/`, `rq2/out_ablation/`, `rq2/out_compare/`, `rq2/out_ablation_compare/` | `analyze_rq2.py`, `compare_models.py`, `make_figures.py` |
| Section 5.2 text | Muse Spark, `whitney_check` with a margin, `friction_check`, extra qwen repeats | `rq2/out_muse*/`, `rq2/out_haiku_margin*/`, `rq2/out_friction*/`, `rq2/out_ablation_s0/`, `rq2/out_qwen_extra/`, `rq2/out_qwen_pool5/` | `analyze_rq2.py`, `compare_models.py` |
| Table 5 | Cost and tokens per agent run | `costs/cost_table.csv`, `costs/cost_table.md` | `cost_table.py` |
| Table 6 | RQ3: simulations to reach 1 % boundary error | `rq3/rq3_table.csv`, `rq3/rq3_table.json`, `rq3/rq3_table.md`, `rq3/data/*_summary.json` | `analyze_rq3.py` |
| Fig. 5 | Where each search strategy samples, µ = 0.3 | `rq3/data/rq3_mu0.3_curves.csv` | `tools/render_rq3_search.py` |
| Fig. 6 | Boundary error vs number of simulations | `rq3/data/rq3_mu*_curves.csv` | `make_figures.py` |
| Fig. 1, Fig. 2 | Method and RQ2 evaluation schematics | none (drawings; the MuJoCo insets are real renders) | `tools/compose_method_overview.py` |

Detailed notes per research question: [rq1/README.md](rq1/README.md), [rq2/README.md](rq2/README.md),
[rq3/README.md](rq3/README.md).

## Conventions

- SI units unless a column name says otherwise; angles in degrees.
- Relative clearance c = (D - d)/D, with D = d + clearance.
- Confidence intervals: 95 % cluster bootstrap over campaigns (RQ2) or over seeds (RQ3), 10,000 resamples, seed 20261218.
- `rq2/*/rq2_summary.json` holds every number of the RQ2 tables, including the frozen rule monitor thresholds,
  the model identifier or digest and the prompt hash.

## Licence

CC BY 4.0, see [LICENSE](../LICENSE). Please cite the article and the dataset (see [CITATION.cff](../CITATION.cff)).
