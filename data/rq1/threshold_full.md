# Stability threshold (step 0)

The threshold needs several contact configurations (presets smoke, full, factorial); presets with only the base configuration report n/a. Deviation from Whitney: uncensored cases only.

Preset `full`, 1008 boundaries, criterion: theta* spread over the contact configurations <= max(0.1°, 10 % of the base theta*).

| robot | scenario | clearance threshold [µm] | c_rel | mean deviation from Whitney above the threshold [°] | max replica spread [°] |
|---|---|---|---|---|---|
| none | chamfer | 110.0 | 0.00547 | 2.78 | 0.08 |
| none | tilt | 65.0 | 0.00324 | 2.85 | 0.08 |
| panda | chamfer | 169.0 | 0.00838 | 0.80 | 0.04 |
| panda | tilt | 169.0 | 0.00838 | 0.72 | 0.04 |

Timestep convergence check (left out of the spread):

- none / chamfer: max |theta*(dt_0.0005) - theta*(base)| = 0.00°
- none / tilt: max |theta*(dt_0.0005) - theta*(base)| = 0.08°
- panda / chamfer: max |theta*(dt_0.0005) - theta*(base)| = 0.27°
- panda / tilt: max |theta*(dt_0.0005) - theta*(base)| = 0.59°

Per-case details: `summary.csv`; one row per boundary: `boundaries.csv`. Figures: `sensitivity_<scenario>.png`, `penetration.png`. MuJoCo vs Whitney statistics: `python whitney/compare_whitney.py results/sensitivity_full`.
