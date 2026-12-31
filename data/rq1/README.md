# RQ1 numbers used in the paper

Source of every RQ1 number in Section 6.1 of the article. The raw results (`results/`) are not in Git;
they go into the Zenodo data bundle. Everything here is regenerated from them without simulation:

```
python whitney/compare_whitney.py results/sensitivity_whitney
python whitney/compare_whitney.py results/sensitivity_compliance
python tools/rq1_summary.py            # map + compliance -> results/rq1_summary/
```

## Provenance

| block | preset | command | units | runs | date |
|---|---|---|---|---|---|
| R1a | full | `python sensitivity.py --preset full --replicas 3` | 1008 boundaries | 6,506 | 2026-12-18 |
| R1c | whitney | `python sensitivity.py --preset whitney --replicas 3` | 1188 boundaries | 8,612 | 2026-12-18 |
| R1d | compliance | `python sensitivity.py --preset compliance --replicas 3` | 1296 boundaries | 11,601 | 2026-12-18 |
| R1e/R1f | map | `python sensitivity.py --preset map --replicas 5` | 720 tilt sweeps | 43,920 | 2026-12-18 |
| R1e ext | map_ext | `python sensitivity.py --preset map_ext --replicas 5` | 95 tilt sweeps (mu 0.1, 19 clearances ≥ 100 µm, 3.05-6°) | 5,700 | 2026-12-29 |

Base settings: Panda + RCC, k_lat 1e4 N/m, k_rot 5 N·m/rad, compliance center 30 mm above the tip,
force limit 30 N, dt 0.0002 s, solref 0.001. Map: 40 clearances 20-400 µm (log spaced) x mu 0.1/0.3/0.6
x 61 tilts 0-3°; Panda 5 replicas, no-arm ablation 1.

## Stability threshold (R1a)

Unchanged: **169 µm (c* = 8.4e-3)** for the Panda, from the spread of theta* over contact configurations
(solref, solimp, timestep) in preset `full` ([threshold_full.md](threshold_full.md)). The presets
`whitney`, `compliance` and `map` use one contact configuration and cannot move the threshold.

The map adds evidence on run-to-run stability below the threshold: none of the 720 tilt sweeps is
non-monotonic (no success above a failed tilt), the boundary varies across the 5 replicas by at most
0.05° (one grid step) in every cell from 20 to 400 µm, and only 0.36 % of the map cells have a success
probability strictly between 0 and 1.

## Agreement with Whitney

| data set | what varies | n compared | bias [°] (95% CI) | 95% LoA [°] | MAE [°] | CCC (95% CI) |
|---|---|---|---|---|---|---|
| R1c whitney | offset x chamfer, 11 ISO clearances | 250 | +0.16 (+0.08, +0.24) | −1.07 to +1.39 | 0.54 | 0.768 (0.738, 0.796) |
| R1d compliance | k_lat x k_rot x L_g, 4 clearances | 380 | +0.23 (+0.18, +0.28) | −0.69 to +1.15 | 0.44 | 0.864 (0.842, 0.884) |
| R1e map | 40 clearances, tilt only, 0-3° (mu 0.1: 0-6° with map_ext) | 117 | +0.03 (−0.13, +0.19) | −1.73 to +1.80 | 0.65 | 0.814 (0.797, 0.829) |

Per friction (bias / CCC):

| mu | R1c whitney | R1d compliance | R1e map |
|---|---|---|---|
| 0.1 | −0.69 / 0.61 | −0.37 / 0.83 | −0.85 / 0.74 |
| 0.3 | +0.31 / 0.91 | +0.27 / 0.93 | +0.40 / 0.86 |
| 0.6 | +0.64 / 0.55 | +0.57 / 0.70 | +0.58 / 0.60 |

Within one friction level the map boundary rises with clearance like Whitney's curve (Pearson r ≥ 0.99
at every mu over the whole map), which is why CCC inside one stratum can be low while r is near 1. The
difference is not a constant offset: it depends on friction and on clearance.

mu 0.1 with map_ext (sweeps joined to 0-6°, Whitney's boundary searched analytically up to 20° instead of
the 5° cap of the bisection in sensitivity.py). The difference goes from +0.24° at 20 µm through zero at
about 54 µm to −0.59° at 100 µm, −1.47° at 159 µm, −1.68° at 172 µm and −3.13° at 400 µm. From 294 µm
the simulated boundary levels off at 4.25-4.47° while Whitney's keeps rising to 7.6°. At or above 169 µm
(12 points) the bias is −2.28° (−2.53, −2.05), CCC 0.12, r = 0.97. Pooling this with mu 0.6 (+0.80°)
gives −0.46° and CCC 0.66 for the 33 map points at or above 169 µm.

The 30 N force limit. All 4,616 jams in map_ext stop at the 30 N limit (30.00-30.08 N), 2.0-6.4 mm
deep; this holds by construction, since descent stops at the limit. For 2,581 of them (56 %, 2.8-6.4 mm deep)
Whitney's model with the same 30 N predicts success: there the simulated insertion needs more axial force than
the quasi-static estimate. For the other 2,035 Whitney predicts wedging (1,950) or jamming (85) as well. The
share grows with clearance: 0 of 600 at 100-108 µm, all 1,224 from 252 µm. Whitney's boundary itself depends on the force limit only above
about 200 µm at mu 0.1 (e.g. 5.36° at 30 N vs 5.55° at 45 N at 200 µm; unchanged at 50 and 100 µm). In
the geometry set raising the limit to 45 N removes the mean mu 0.1 bias (−0.69° → +0.08°), partly by
cancellation (+0.56° at 40 µm, −0.63° at 169 µm, −1.09° at 195 µm, n = 2), so the force limit
remains the likely cause of the mu 0.1 trend; whether it also explains the plateau above 290 µm was not
tested (map_ext ran at 30 N only).

## Compliance (R1d)

theta* falls with the compliance center height in both MuJoCo and Whitney (MuJoCo 2.17° at L_g = 0 to
1.61° at 60 mm, Whitney 1.87° to 1.52°), so the simulator reproduces the direction of Whitney's compliance
effect. Agreement improves with stiffer lateral compliance (bias +0.35° at 3e3 N/m, +0.09° at 3e4 N/m;
CCC 0.80 to 0.92) and with a higher compliance center (CCC 0.93 at 60 mm). As main effects, clearance
explains 54 % of the variance of theta*, friction 28 %, L_g 7 %, k_lat 2 %, k_rot 1 %; over the 36
compliance settings the range of theta* for a given clearance and friction is still 0.7° to 3.1° wide (interactions).

Caveat: 3 of 432 compliance cases (370 µm, mu 0.1, k_lat 3e4 N/m, L_g 30 mm, theta* 3.7-4.0°) reach
46-52 µm penetration; all others stay below 5 µm. The map stays below 3.2 µm everywhere (mean 0.7-1.0 µm).

## Ablation

Without the arm (`robot="none"`) every one of the 7,320 map runs succeeds, up to 3° at 20 µm, while
Whitney predicts jamming above 0.1-0.6° there: the no-arm mode cannot represent the boundary at all.

## Files

`rq1_summary.md`, `map_boundaries.csv`, `map_agreement.csv`, `compliance_effects.csv` (from
`tools/rq1_summary.py`); `compare_whitney_*.md`, `compare_stats_*.csv` (from `whitney/compare_whitney.py`);
`threshold_full.md` (from `sensitivity.py --preset full`).

## Spread of theta* below the stability threshold (preset full, panda)

Source: `results/sensitivity_full/summary.csv` in the data release (column `spread` = max - min of
theta* over the contact configurations, timestep convergence check left out). Summary:
`spread_below_threshold.csv`. Below c* = 169 um (clearances 20, 40, 65, 110 um x mu 0.1/0.3/0.6)
the largest spread is 0.195 deg in both scenarios (median 0.12 deg tilt, 0.16 deg chamfer); 5/12
(tilt) and 9/12 (chamfer) cases miss the max(0.1 deg, 10 %) criterion, which is why they carry an
uncertainty band. The paper quotes "largest spread 0.20 deg", inside the pre-set +-0.2 deg band.

## Force-limit sensitivity of the Whitney comparison (preset whitney)

Source: `results/sensitivity_whitney*/compare_stats.csv` (`whitney/compare_whitney.py`, bootstrap
10,000). Table: `force_limit_sweep.csv`. Bias MuJoCo - Whitney (all strata): 20 N -0.36, 30 N (base)
+0.16, 45 N +0.73, 60 N +1.18 deg; CCC 0.67 / 0.77 / 0.72 / 0.58. Best-agreeing force falls with
friction: mu 0.1 about 45 N (bias +0.08), mu 0.3 20-30 N, mu 0.6 <= 20 N (bias +0.32 at 20 N).
Values equal the earlier draft numbers.
