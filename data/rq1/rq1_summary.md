# RQ1 summary: outcome map and compliance study

## Outcome map (preset map)

720 tilt sweeps (0 to 6 deg; map_ext joined: mu 0.1 swept to 6 deg); sweeps with a success above a failed tilt: 0.

- panda: 120 (clearance, friction) cells, 3 censored at the grid edge, max replica spread of the boundary 0.05 deg (29 cells with any spread).
- none: 120 (clearance, friction) cells, 120 censored at the grid edge, max replica spread of the boundary n/a deg (0 cells with any spread).

Map boundary (mean over replicas) vs Whitney, Panda, uncensored on both sides:

| stratum | clearance | n | bias [deg] (95% CI) | MAE [deg] | CCC (95% CI) | Pearson r |
|---|---|---|---|---|---|---|
| all | all | 117 | +0.03 (-0.13, +0.19) | 0.65 | 0.814 (0.797, 0.829) | 0.955 |
| all | < 169 um | 84 | +0.23 (+0.13, +0.32) | 0.44 | 0.812 (0.753, 0.838) | 0.954 |
| all | >= 169 um | 33 | -0.46 (-0.95, +0.01) | 1.19 | 0.660 (0.593, 0.700) | 0.982 |
| mu 0.1 | all | 40 | -0.85 (-1.19, -0.54) | 0.96 | 0.743 (0.676, 0.790) | 0.997 |
| mu 0.1 | < 169 um | 28 | -0.24 (-0.44, -0.07) | 0.39 | 0.822 (0.760, 0.870) | 0.995 |
| mu 0.1 | >= 169 um | 12 | -2.28 (-2.53, -2.05) | 2.28 | 0.122 (0.052, 0.168) | 0.968 |
| mu 0.3 | all | 37 | +0.40 (+0.37, +0.43) | 0.40 | 0.856 (0.760, 0.903) | 0.993 |
| mu 0.3 | < 169 um | 28 | +0.44 (+0.42, +0.46) | 0.44 | 0.593 (0.448, 0.675) | 0.995 |
| mu 0.3 | >= 169 um | 9 | +0.27 (+0.20, +0.34) | 0.27 | 0.740 (0.432, 0.834) | 1.000 |
| mu 0.6 | all | 40 | +0.58 (+0.53, +0.64) | 0.58 | 0.603 (0.491, 0.673) | 0.992 |
| mu 0.6 | < 169 um | 28 | +0.49 (+0.44, +0.54) | 0.49 | 0.293 (0.205, 0.355) | 0.995 |
| mu 0.6 | >= 169 um | 12 | +0.80 (+0.78, +0.81) | 0.80 | 0.238 (0.116, 0.314) | 0.999 |

## Compliance study (preset compliance)

432 cases, 380 compared with Whitney; Pearson r = 0.913. Max penetration 51.5 um (3 cases above 10 um).

| factor | level | n | theta* MuJoCo [deg] | theta* Whitney [deg] | bias [deg] | MAE [deg] | CCC |
|---|---|---|---|---|---|---|---|
| k_lateral | 3000 | 121 | 1.99 | 1.64 | +0.35 | 0.55 | 0.798 |
| k_lateral | 10000 | 127 | 1.95 | 1.70 | +0.25 | 0.44 | 0.867 |
| k_lateral | 30000 | 132 | 1.78 | 1.68 | +0.09 | 0.33 | 0.917 |
| k_rotational | 2 | 125 | 1.99 | 1.70 | +0.29 | 0.45 | 0.865 |
| k_rotational | 5 | 126 | 1.93 | 1.66 | +0.27 | 0.45 | 0.855 |
| k_rotational | 15 | 129 | 1.79 | 1.67 | +0.13 | 0.41 | 0.874 |
| compliance_center | 0 | 90 | 2.17 | 1.87 | +0.30 | 0.51 | 0.856 |
| compliance_center | 0.015 | 91 | 1.97 | 1.66 | +0.31 | 0.53 | 0.809 |
| compliance_center | 0.03 | 96 | 1.90 | 1.68 | +0.22 | 0.49 | 0.846 |
| compliance_center | 0.06 | 103 | 1.61 | 1.52 | +0.10 | 0.25 | 0.932 |

Share of the variance of theta* (eta squared, main effects): clearance 0.536, friction 0.278, k_lateral 0.019, k_rotational 0.010, compliance_center 0.069.

Range of theta* over the 36 compliance settings, per clearance and friction [deg]: 65 um / mu 0.1: 0.98-1.91; 65 um / mu 0.3: 0.55-1.29; 65 um / mu 0.6: 0.39-1.05; 117 um / mu 0.1: 1.33-2.81; 117 um / mu 0.3: 0.78-1.91; 117 um / mu 0.6: 0.55-1.60; 240 um / mu 0.1: 1.95-4.39; 240 um / mu 0.3: 1.13-3.22; 240 um / mu 0.6: 0.82-2.84; 370 um / mu 0.1: 2.45-5.00; 370 um / mu 0.3: 1.41-4.45; 370 um / mu 0.6: 1.05-4.10.
