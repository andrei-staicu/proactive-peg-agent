# RQ3 analysis: simulations needed to find the success/jam boundary

Source of the RQ3 numbers in the paper. Produced by `analyze_rq3.py` from the per-friction
summaries of the full RQ3 block (`data/rq3_mu{0.1,0.3,0.6}_summary.json`, written by
`python -m harness.rq3 analyze`). The results database (`runs/rq3_panda.sqlite`, ~105 MB) is not
in the repo; it goes into the Zenodo bundle. Its sha256:
`d24a2f22a269c9aecf99fbf665ed246110d1ab484bd2077ec6a83f3390de0806`.

```
python paper/rq3/analyze_rq3.py --out paper/rq3/out
```

Also tier A target `rq3` (`python -m repro figures --data <bundle> --only rq3`; it reads
`<bundle>/rq3/` if present, otherwise `paper/rq3/data/`).

## Setup as run

- Robot `panda` (fixed base, passive RCC), domain clearance 40-400 um x tilt 0-5 deg,
  frictions 0.1 / 0.3 / 0.6, budget 160 sims per run, error checkpoints every 4 sims.
- Reference: 40 x 40 grid per friction (1,600 sims). Success share 0.669 / 0.448 / 0.344,
  all inside the 0.1-0.9 guard of `harness.rq3`.
- Boundary error = share of the reference grid misclassified by the method's classifier fitted on
  its points so far. Target 1% (primary), 5% (secondary).
- Methods: BO (GP classifier, active sampling) and Sobol MC with 20 seeds each; grid + refine and
  bisection are deterministic, one run per friction.
- 25,000 simulations, 0 failed runs, 0 timeouts. Windows, Python 3.15.3,
  MuJoCo 4.2.0, 8 workers.
- Deviation from the registry: block RQ3 planned 38,400 runs (4 methods x 20 seeds). Grid and
  bisection are deterministic, so they ran once per friction (20 identical repeats add nothing);
  run count as done: 3 x (1,600 reference + 2 x 20 x 160 + 2 x 160) = 24,960.

## Headline

| mu | Method | Reached 1% (Wilson 95%) | Median sims to 1%, all seeds [95% CI] | Sustained [95% CI] | Error AUC (median) | Final error (median) |
|---|---|---|---|---|---|---|
| 0.1 | BO (GP active) | 20/20 (0.84-1.00) | 42 [36, 48] | 52 [48, 62] | 0.0207 | 0.12% |
| 0.1 | bisection | 1/1 (deterministic) | 36 | 36 | 0.0243 | 0.75% |
| 0.1 | grid + refine | 1/1 (deterministic) | 92 | 92 | 0.0293 | 0.50% |
| 0.1 | MC (Sobol) | 11/20 (0.34-0.74) | 148 [96, >160] | >160 [148, >160] | 0.0318 | 1.22% |
| 0.3 | BO (GP active) | 20/20 (0.84-1.00) | 32 [32, 36] | 36 [32, 36] | 0.0156 | 0.19% |
| 0.3 | bisection | 1/1 (deterministic) | 36 | 36 | 0.0256 | 0.19% |
| 0.3 | grid + refine | 1/1 (deterministic) | 52 | 52 | 0.0199 | 0.38% |
| 0.3 | MC (Sobol) | 17/20 (0.64-0.95) | 96 [68, 112] | 120 [96, 142] | 0.0235 | 0.75% |
| 0.6 | BO (GP active) | 20/20 (0.84-1.00) | 28 [26, 28] | 28 [28, 30] | 0.0111 | 0.12% |
| 0.6 | bisection | 1/1 (deterministic) | 32 | 32 | 0.0223 | 0.31% |
| 0.6 | grid + refine | 1/1 (deterministic) | 48 | 48 | 0.0224 | 0.12% |
| 0.6 | MC (Sobol) | 15/20 (0.53-0.89) | 108 [82, 156] | >160 [124, >160] | 0.0251 | 1.00% |

## How the MC numbers are reported (censoring)

`harness.rq3 analyze` originally printed the median sims to 1% over the seeds that reached 1%
only (MC 92 / 88 / 84). That drops the slowest seeds and is biased low: at mu 0.1 it ignores
9 of 20 seeds. The paper uses, for the stochastic methods:

1. the share of seeds that reach 1% within the budget, with a Wilson 95% interval;
2. the median over all seeds, with a seed that never reaches 1% right censored at the budget
   (">160"). All runs have the same budget, so censoring only happens at 160 and the
   Kaplan-Meier median equals this median; it would be reported as ">160" if half or more of the
   seeds were censored. The 95% interval is a percentile bootstrap over seeds (10,000 resamples,
   seed 20261218 from the registry); an upper bound ">160" means the interval is open.

This gives MC 148 / 96 / 108, the same as `median_sims_to_target_all_seeds` in
`harness.rq3` (checked: per-seed values, reach counts and the old medians all match, 12/12).

"Sustained" is the first checkpoint after which the error stays at or below 1% up to the budget.
It only differs from the first crossing when a curve dips under 1% and comes back up.

## Reading for the paper

- BO has the lowest error AUC at every friction and is the only stochastic method that reaches
  1% in all 20 seeds. On sims to 1% it is fastest at mu 0.3 and 0.6.
- Bisection is competitive on sims to 1% (36 / 36 / 32) and is faster than the BO median at
  mu 0.1 (36 vs 42, inside the BO interval). It is a single deterministic run, so it has no
  spread to report, and its AUC is higher than BO's everywhere.
- Grid + refine needs 1.6-2.2x more sims than BO (92/42, 52/32, 48/28); MC is last and at mu 0.1 almost half of its seeds
  never reach 1% in 160 sims.
- Do not write "BO is first on every measure": it is not first on sims to 1% at mu 0.1.
- At mu 0.3 the numbers match the earlier 3-seed check (BO 32, bisection 36, grid 52).

## Files

- `data/rq3_mu*_summary.json`: per-seed curves, sims to 1% / 5%, AUC, boundary error in deg.
- `data/rq3_mu*_curves.csv`: the same curves, long format.
- `figures/rq3_mu*_all.png`: boundary error vs sims, log y axis, all methods
  (`harness.rq3 analyze --logy`). The paper figure (fig7) is still to be made.
- `out/`: `rq3_table.{md,csv,json}` written by `analyze_rq3.py`.
