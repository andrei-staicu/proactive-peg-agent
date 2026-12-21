# MuJoCo vs Whitney on theta*

Folder `results/sensitivity_compliance`, robot `panda`, bootstrap 10000 resamples (seed 12345) over cases.
Funnel: boundaries 1296, cases 432, below_min_clearance 0, censored_mujoco 3, censored_whitney 49, compared 380.

| stratum | n | bias [°] (95% CI) | 95% limits of agreement [°] | MAE [°] | CCC (95% CI) |
|---|---|---|---|---|---|
| all | 380 | +0.23 (+0.18, +0.28) | -0.69 to +1.15 | 0.44 | 0.864 (0.842, 0.884) |
| mu 0.1 | 92 | -0.37 (-0.44, -0.30) | -1.05 to +0.31 | 0.38 | 0.829 (0.768, 0.874) |
| mu 0.3 | 144 | +0.27 (+0.22, +0.31) | -0.27 to +0.80 | 0.33 | 0.930 (0.910, 0.944) |
| mu 0.6 | 144 | +0.57 (+0.52, +0.62) | +0.01 to +1.14 | 0.59 | 0.702 (0.630, 0.764) |
| H9/d9 | 216 | +0.19 (+0.13, +0.25) | -0.74 to +1.11 | 0.45 | 0.796 (0.763, 0.820) |
| H11/d11 | 108 | +0.25 (+0.20, +0.31) | -0.34 to +0.85 | 0.34 | 0.749 (0.681, 0.797) |
| H11/c11 | 164 | +0.28 (+0.21, +0.35) | -0.63 to +1.19 | 0.42 | 0.824 (0.777, 0.861) |

diff = theta*(MuJoCo, mean over replicas) - theta*(Whitney). Positive bias: MuJoCo tolerates more tilt.
