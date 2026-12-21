# MuJoCo vs Whitney on theta*

Folder `results/sensitivity_whitney`, robot `panda`, bootstrap 10000 resamples (seed 12345) over cases.
Funnel: boundaries 1188, cases 396, below_min_clearance 0, censored_mujoco 87, censored_whitney 59, compared 250.

| stratum | n | bias [°] (95% CI) | 95% limits of agreement [°] | MAE [°] | CCC (95% CI) |
|---|---|---|---|---|---|
| all | 250 | +0.16 (+0.08, +0.24) | -1.07 to +1.39 | 0.54 | 0.768 (0.738, 0.796) |
| mu 0.1 | 65 | -0.69 (-0.84, -0.55) | -1.87 to +0.49 | 0.72 | 0.612 (0.532, 0.674) |
| mu 0.3 | 100 | +0.31 (+0.27, +0.35) | -0.09 to +0.71 | 0.34 | 0.910 (0.879, 0.930) |
| mu 0.6 | 85 | +0.64 (+0.62, +0.67) | +0.39 to +0.90 | 0.64 | 0.547 (0.485, 0.594) |
| H8/e8 | 73 | +0.18 (+0.08, +0.28) | -0.68 to +1.03 | 0.43 | 0.783 (0.719, 0.818) |
| H9/d9 | 75 | -0.01 (-0.20, +0.16) | -1.58 to +1.55 | 0.66 | 0.732 (0.697, 0.758) |
| H11/d11 | 63 | +0.28 (+0.13, +0.40) | -0.79 to +1.34 | 0.46 | 0.767 (0.690, 0.841) |
| H11/c11 | 64 | +0.26 (+0.13, +0.39) | -0.78 to +1.31 | 0.53 | 0.747 (0.655, 0.811) |

diff = theta*(MuJoCo, mean over replicas) - theta*(Whitney). Positive bias: MuJoCo tolerates more tilt.
