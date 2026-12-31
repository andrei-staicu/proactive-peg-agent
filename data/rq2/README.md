# RQ2 analysis: agent vs rule monitor

Source of the RQ2 numbers in the paper. Produced by `analyze_rq2.py` from the sealed block
RQ2-main (`runs_rq2/`, 16 test campaigns: 12 defect, 4 clean; 3 agent runs each; budget 200
sims; monitor mode, so agent and rule monitor see the same fixed plan). Raw run folders are not
in the repo (Zenodo bundle).

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2 --out paper/rq2_analysis/out
```

Also tier A target `rq2` (`python -m repro figures --data <bundle> --only rq2`).

## Setup as run

- Agent: `qwen3.5:9b-q4_K_M` (digest `56671c2a...`), Ollama 0.40.23, think off, temperature 0.7,
  prompt hash `bd7d9dc9f75f2697` for all 48 runs.
- Rule monitor: thresholds calibrated once on the clean pilot campaign (seed 999999: `pen_ratio_thr` = 1.5 x the 99th percentile of the penetration ratio, `depth_hi` = 1.01 x the largest successful depth),
  identical in every run: `pen_ratio_thr` 0.1526, `depth_hi` 0.02525 m, kNN k 6 / min disagree 5,
  scales c 0.02 / tilt 5, Whitney margin 0.4, min history 24, severity warning.
- Matching: warning/critical only, run_ids overlap an affected run, emitted within 16 runs after
  the last affected run, first match = detection. Every stored `metrics.json` is reproduced.
- Run health: 48/48 complete (stop reason budget), 0 failed sims, no `rq2_errors.log`;
  99.1% of tool calls valid (84 dropped of 9,814); 7 of 1,200 agent steps lost (5 aborted on
  invalid calls, 2 Ollama HTTP 500).

## Headline (pooled; 95% cluster bootstrap over campaigns, 10,000 resamples, seed 20261218)

| Metric | Agent | Rule monitor | Agent - monitor |
|---|---|---|---|
| Precision (defect) | 0.29 [0.25, 0.35] (143/486) | 0.61 [0.55, 0.67] (74/122) | -0.31 [-0.39, -0.23] |
| Recall (defect) | 0.61 [0.49, 0.71] (109/180) | 0.80 [0.73, 0.87] (48/60) | -0.19 [-0.33, -0.09] |
| Correct diagnosis, of detected | 0.36 [0.29, 0.43] (39/109) | 0.63 [0.55, 0.70] (30/48) | -0.27 [-0.36, -0.17] |
| False alarms /100 sims, defect | 4.76 [3.54, 6.21] | 2.00 [1.46, 2.58] | +2.76 [+1.33, +4.46] |
| False alarms /100 sims, clean | 5.42 [4.58, 6.92] | 2.13 [1.75, 2.50] | +3.29 [+2.08, +4.79] |

- Latency (runs after episode start): agent median 3 (3-15, n 109), monitor 7 (3-15, n 48);
  on the 43 episodes both detect, agent minus monitor median 0 (0 to +8): never earlier.
- Agent consistency over its 3 runs (60 episodes): detected by 0/3: 8, 1/3: 15, 2/3: 17,
  3/3: 20; unanimous 47%. Majority (2/3) recall 0.62, any-run recall 0.87.
- Complementarity: monitor alone misses 12 episodes; agent majority catches 5 of them
  (2 subtle Whitney label flips). Monitor OR agent majority: recall 0.88 (vs 0.80).
- 97% of agent notifications are `physics_inconsistency`; 471 of its 473 false alarms are
  Whitney contradictions near the jamming boundary. Its only per-type advantage is subtle label
  flips (18/21 vs 5/7); it never names friction or solver defects correctly.

Wilson 95% intervals (independence assumed, secondary) are in `out/rq2_headline.csv`.

## Files in `out/`

`rq2_headline.csv` (metrics, both CIs, paired difference), `rq2_per_type.csv`,
`rq2_per_campaign.csv`, `rq2_per_episode.csv`, `rq2_summary.json` (setup, health, unanimity,
latency, false alarm types), `fig_rq2_agent_vs_monitor.{png,pdf}`,
`fig_rq2_per_type_unanimity.{png,pdf}`.

## Clean campaigns: median and range (used in Table 4 and Fig. 4)

The registry rule for fewer than 5 units is median + min-max, no CI. The test set has 4 clean campaigns, so the
paper reports false alarms per 100 simulations on them as the median (min-max) over campaigns, agent runs averaged
per campaign (from `rq2_per_campaign.csv`). The bootstrap CIs
for clean campaigns in the tables of this file are kept for reference only.

| Rule monitor | qwen | Haiku | Haiku, no whitney_check | Haiku, margin tool |
|---|---|---|---|---|
| 2.25 (1.50-2.50) | 4.75 (4.50-7.67) | 1.67 (0.00-4.50) | 0.50 (0.00-1.17) | 0.08 (0.00-0.83) |

Paired per campaign, no whitney_check minus monitor: -0.67, -2.50, -2.33, -0.83 (median -1.58, lower in 4 of 4);
qwen minus monitor: +3.33, +2.17, +2.00, +5.67 (median +2.75, higher in 4 of 4).

Of the 3,200 test simulations 1,119 (35 %) have a clearance below c* = 169 um.

## Robustness check: qwen runs 3-4 (registry block RQ2-extra-repeats)

Two more agent runs (seeds 3, 4) on the same 16 sealed campaigns with the frozen agent (same model digest
`56671c2a...`, prompt hash `bd7d9dc9f75f2697`, think off), folder
`runs_rq2_extra`. 32/32 complete, 0 backend errors, 1 aborted step, 99.1% valid tool calls, median
30.8 min per run. Not part of the sealed result: the headline stays the 3-run RQ2-main.

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_extra --out paper/rq2_analysis/out_qwen_extra
# pooled 5 runs: a folder with one subfolder per campaign holding the run folders s0-s2 (runs_rq2) and s3-s4 (runs_rq2_extra)
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_pool5 --out paper/rq2_analysis/out_qwen_pool5
```

| Metric (defect campaigns unless stated) | qwen runs 0-2 (sealed) | qwen runs 3-4 | qwen pooled 0-4 | Rule monitor |
|---|---|---|---|---|
| Precision | 0.29 [0.25, 0.35] | 0.27 [0.23, 0.33] | 0.29 [0.25, 0.33] | 0.61 [0.55, 0.67] |
| Recall | 0.61 [0.49, 0.71] | 0.57 [0.45, 0.68] | 0.59 [0.49, 0.68] | 0.80 [0.73, 0.87] |
| Correct diagnosis, of detected | 0.36 [0.29, 0.43] | 0.34 [0.25, 0.43] | 0.35 [0.28, 0.43] | 0.63 [0.55, 0.70] |
| False alarms /100 sims, defect | 4.76 [3.54, 6.21] | 5.17 [4.10, 6.21] | 4.93 [4.05, 5.91] | 2.00 [1.46, 2.58] |
| False alarms /100 sims, clean | 5.42 [4.58, 6.92] | 5.44 [3.38, 7.38] | 5.43 [4.15, 7.00] | 2.13 [1.75, 2.50] |
| Majority recall | 0.62 (2 of 3) | n/a | 0.60 (3 of 5) | |
| Union recall, monitor OR agent majority | 0.88 | | 0.87 | 0.80 |

- Every pooled 5-run value lies inside the sealed 3-run interval; all paired differences to the monitor
  still exclude 0. The sealed conclusion does not change.
- Unanimity over 5 runs is 27% (60 episodes); it is not comparable with the 3-run 47% (more runs, more
  chances to disagree). Any-run recall rises from 0.87 (3 runs) to 0.92 (5 runs).
- Deviation: in `defect_c1` the two extra runs used a rule monitor recalibrated on a regenerated pilot
  (`pen_ratio_thr` 0.106 instead of 0.153; all other 30 extra runs identical to RQ2-main). The agent is
  not affected. The pooled table takes the monitor from run s0 (the RQ2-main monitor), which is why the
  monitor column of `out_qwen_extra` differs slightly (recall 49/60).

## Model swap: Claude Haiku 5.5 (registry block RQ2-swap)

Same 16 sealed campaigns, prompt hash `bd7d9dc9f75f2697`, loop and fixed plans; only the backend
changed: `claude-haiku-5-5` over the API (effort low, automatic prompt caching, no fallbacks),
3 agent runs per campaign, 4 parallel workers.
48/48 complete, 0 backend errors, 0 aborted steps, 99.6% valid tool calls, 2.14 USD in total,
median 3.5 min per run.

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_haiku --out paper/rq2_analysis/out_haiku
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out --b paper/rq2_analysis/out_haiku \
    --out paper/rq2_analysis/out_compare
```

`out_haiku/` holds the tables and summary of `analyze_rq2.py` (figures are made from the raw runs
with the first command). `compare_models.py` works on the two output folders only; differences
are paired on the same campaign resamples.

| Metric | qwen3.5:9b | Haiku 5.5 | Rule monitor | Haiku - qwen | Haiku - monitor |
|---|---|---|---|---|---|
| Precision (defect) | 0.29 [0.25, 0.35] | 0.62 [0.54, 0.71] | 0.61 [0.55, 0.67] | +0.33 [+0.24, +0.42] | +0.01 [-0.09, +0.12] |
| Recall (defect) | 0.61 [0.49, 0.71] | 0.61 [0.52, 0.69] | 0.80 [0.73, 0.87] | 0.00 [-0.07, +0.07] | -0.19 [-0.30, -0.10] |
| Correct diagnosis, of detected | 0.36 [0.29, 0.43] | 0.53 [0.45, 0.61] | 0.63 [0.55, 0.70] | +0.17 [+0.08, +0.26] | -0.09 [-0.16, -0.04] |
| False alarms /100 sims, defect | 4.76 [3.54, 6.21] | 1.21 [0.83, 1.67] | 2.00 [1.46, 2.58] | -3.56 [-4.96, -2.38] | -0.79 [-1.67, +0.06] |
| False alarms /100 sims, clean | 5.42 [4.58, 6.92] | 1.96 [0.54, 3.67] | 2.13 [1.75, 2.50] | -3.46 [-4.42, -2.63] | -0.17 [-1.42, +1.54] |

- Consistency over 3 runs: unanimous on 78% of the 60 episodes (qwen 47%); majority recall 0.67
  (qwen 0.62). Latency: median 3 runs after episode start, never earlier than the monitor on
  shared detections (paired median 0, as qwen).
- Per defect type: Haiku catches every evident solver and penetration defect (36/36, 9/9) and
  names penetration correctly (0.89 evident, 0.75 subtle; qwen 0.0 / 0.13), but almost never
  friction defects (3/39, none diagnosed; monitor 6/13) and only half of the subtle penetration
  and solver ones. Seven episodes (5 friction) are missed by both models and the monitor.
- Complementarity: monitor OR Haiku majority recall 0.85 (monitor OR qwen 0.88); Haiku majority
  adds 3 of the monitor's 12 misses.
- False alarms: 102 of 134 are Whitney contradictions (qwen 471 of 473), 24 penetration.
- Reading: the larger model fixes the noise (precision and false alarms now at the monitor's
  level, better diagnosis, far more consistent), but recall does not move. The recall gap to the
  monitor is a property of the approach (what the agent can see and check, mainly friction), not
  of the model.
- Check: the rule monitor of this block has the same detections, false
  alarms and diagnoses as in RQ2-main; it emits 4 fewer duplicate notifications (135 vs 139).
  The table uses the RQ2-main monitor.

## Tool ablation: Haiku without `whitney_check` (registry block RQ2-ablation)

The RQ2-swap agent with one change: the `whitney_check` tool is removed from the tool list (and
refused if called); prompt text unchanged (hash `bd7d9dc9f75f2697`), same 16 campaigns x 3 runs,
4 workers. 48/48 complete, 0 errors, 100% valid tool calls,
1.55 USD, median 2.6 min per run. Design fixed on 2026-12-20 before the run (the registry draft
was 8 defect campaigns x 1 run).

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_ablation --out paper/rq2_analysis/out_ablation
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_haiku --b paper/rq2_analysis/out_ablation \
    --out paper/rq2_analysis/out_ablation_compare --label-a "Haiku 5.5, full tools" \
    --label-b "Haiku 5.5, no whitney_check" --fig-name fig_rq2_ablation
```

Paired with RQ2-swap (identical rule monitor output):

| Metric | Haiku, full tools | Haiku, no whitney_check | Rule monitor | No tool - full | No tool - monitor |
|---|---|---|---|---|---|
| Precision (defect) | 0.62 [0.54, 0.71] | 0.88 [0.84, 0.92] | 0.59 [0.53, 0.66] | +0.26 [+0.16, +0.34] | +0.28 [+0.20, +0.37] |
| Recall (defect) | 0.61 [0.52, 0.69] | 0.66 [0.57, 0.73] | 0.80 [0.73, 0.87] | +0.05 [-0.02, +0.12] | -0.14 [-0.25, -0.06] |
| Correct diagnosis, of detected | 0.53 [0.45, 0.61] | 0.60 [0.50, 0.69] | 0.63 [0.55, 0.70] | +0.07 [+0.00, +0.14] | -0.02 [-0.08, +0.03] |
| False alarms /100 sims, defect | 1.21 [0.83, 1.67] | 0.28 [0.17, 0.39] | 2.00 [1.46, 2.58] | -0.93 [-1.36, -0.57] | -1.72 [-2.33, -1.14] |
| False alarms /100 sims, clean | 1.96 [0.54, 3.67] | 0.54 [0.08, 1.00] | 2.13 [1.75, 2.50] | -1.42 [-2.79, +0.13] | -1.58 [-2.42, -0.75] |

- Removing the Whitney tool removes most of the noise: Whitney-contradiction false alarms drop
  from 102 to 14 (all false alarms 134 to 33). The agent then beats the rule monitor on precision
  and false alarms (paired CIs exclude 0) and matches it on diagnosis; recall stays below it.
- Whitney label flips are found at least as well without the tool (subtle 20/21 vs 15/21,
  evident 21/30 vs 23/30): the agent judges them from the data (neighbouring runs, tilt and
  clearance), and the tool's near-boundary predictions mainly produced false alarms.
- Subtle penetration and solver defects improve (21/33 vs 16/33, 10/12 vs 7/12). Friction
  defects stay invisible (1/39); 8 episodes (7 friction) are missed by both arms and the monitor.
- Unanimity over 3 runs 88% (full tools 78%). Monitor OR agent majority recall 0.83.

## Muse Spark 1.3 without whitney_check (block RQ2-muse, exploratory)

8 of the 16 sealed campaigns (defect_c1-c6, clean_c31-c32) x 1 run, muse-spark-1.3, reasoning_effort low,
no whitney_check; 8/8 complete, 0 backend errors, 3.72 USD, median 9.5 min per run. Compared with the
Haiku ablation (3 runs) and the rule monitor on the same 8 campaigns (`compare_models.py --subset`).

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_muse_nowhitney --out paper/rq2_analysis/out_muse_nowhitney
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_ablation --b paper/rq2_analysis/out_muse_nowhitney \
    --out paper/rq2_analysis/out_muse_nowhitney_compare --subset --fig-name fig_rq2_muse_nowhitney
```

| same 8 campaigns | Muse, no Whitney | Haiku, no Whitney | Rule monitor |
|---|---|---|---|
| Precision (defect) | 0.95 (18/19) | 0.88 | 0.53 |
| Recall (defect) | 0.57 (17/30) | 0.60 | 0.83 |
| Diagnosis accuracy | 0.53 | 0.56 | 0.60 |
| False alarms /100 sims, defect | 0.08 | 0.25 | 2.67 |
| False alarms /100 sims, clean | 0.00 | 0.42 | 2.00 |

Muse minus Haiku: no CI excludes 0 except false alarms over all campaigns (-0.23, CI -0.44..-0.06).
Muse minus monitor: precision +0.42, recall -0.27, false alarms -2.4/100, all CIs exclude 0.
Friction defects 0/7 (as Haiku and qwen). Reading: a stronger model does not close the recall gap;
the limit is the evidence available to the agent, not the model. One run per campaign, so no unanimity.

## Muse Spark 1.3 with all tools (block RQ2-muse, exploratory)

Same 8 campaigns x 1 run with `whitney_check`; 8/8 complete, 0 backend errors, 4.13 USD, median
11 min per run. Ledger total for the whole Muse block (smoke + both arms): 7.95 USD.

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_muse --out paper/rq2_analysis/out_muse
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_haiku --b paper/rq2_analysis/out_muse \
    --out paper/rq2_analysis/out_muse_compare --subset --fig-name fig_rq2_muse_full
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_muse_nowhitney --b paper/rq2_analysis/out_muse \
    --out paper/rq2_analysis/out_muse_tools_compare --fig-name fig_rq2_muse_tools
```

| same 8 campaigns | Muse, all tools | Muse, no Whitney | Haiku, all tools | Rule monitor |
|---|---|---|---|---|
| Precision (defect) | 0.52 (14/27) | 0.95 | 0.64 | 0.53 |
| Recall (defect) | 0.43 (13/30) | 0.57 | 0.57 | 0.83 |
| Diagnosis accuracy | 0.08 (1/13) | 0.53 | 0.45 | 0.60 |
| False alarms /100 sims, defect | 1.08 | 0.08 | 1.00 | 2.67 |
| False alarms /100 sims, clean | 0.00 | 0.00 | 0.58 | 2.00 |

All tools minus no Whitney (paired, same campaigns): precision -0.43 [-0.55, -0.12], diagnosis
-0.45 [-0.68, -0.11], false alarms +0.75/100 [0.13, 1.63]; recall -0.13 (CI includes 0). All 12
agent false alarms are physics_inconsistency (Whitney); flipped labels 2/8 detected vs 8/8. The
low diagnosis score comes from detections concentrated on solver defects (diagnosed by no arm).
Muse vs Haiku with all tools: only diagnosis differs (CI excludes 0). Friction 0/7 in both arms.

`analyze_rq2.headline(per, names, kinds)` holds the headline statistics. `harness/summary.py` (and
through it Tab. 3, `repro/targets.py:t_rq2`) calls it on the same inputs rebuilt from the campaign
databases, so there is one estimator; `repro/tests/test_repro.py::Tab3MatchesAnalyzeRQ2Test` checks
that the numbers are identical (on `runs_rq2/` itself when it is present, or `PEG_RQ2_RUNS`).

## Friction evidence tool (block RQ2-friction-tool, post hoc, exploratory)

Decided after the sealed results. Haiku, no whitney_check, plus `friction_check` (PR 38); 16 sealed
campaigns x 1 run, 16/16 complete, 0 backend errors, 0.64 USD, median 5.6 min per run. Reference:
run 0 of RQ2-ablation (`analyze_rq2.py --only-runs 0`; computed here from a folder holding only the
`_s0` runs, which is the same selection).

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_ablation --only-runs 0 --out paper/rq2_analysis/out_ablation_s0
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_friction --out paper/rq2_analysis/out_friction
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_ablation_s0 --b paper/rq2_analysis/out_friction \
    --out paper/rq2_analysis/out_friction_compare --fig-name fig_rq2_friction_tool
```

| 16 campaigns, 1 run | + friction_check | no whitney_check (run 0) | Rule monitor |
|---|---|---|---|
| Friction episodes detected | 6/13 (diag 5/6) | 0/13 | 6/13 |
| Precision (defect) | 0.55 (56/101) | 0.91 | 0.59 |
| Recall (defect) | 0.73 | 0.67 | 0.80 |
| Diagnosis accuracy | 0.52 | 0.60 | 0.63 |
| False alarms /100 sims, defect | 1.88 | 0.21 | 2.00 |
| False alarms /100 sims, clean | 2.38 | 0.38 | 2.13 |

Differences (friction minus run 0): recall +0.07 [-0.02, 0.15], precision -0.36 [-0.52, -0.16],
false alarms +1.67 (defect) and +2.00 (clean) per 100 sims, CIs exclude 0. Agent false alarms by
type: friction_mismatch 25, physics_inconsistency 31, excessive_penetration 7, other 1. Tool calls:
friction_check 201 (6-21 per run). Reading: the evidence lets the agent see friction defects, but the
per-run force signal is weak, so it trades precision for recall.

## whitney_check with a margin (block RQ2-whitney-margin, post hoc, exploratory)

Decided after all other RQ2 results were known; read-out fixed in the registry before
the run. The RQ2-swap agent (Haiku, all tools) with one change: `whitney_check` also returns
`far_from_boundary`, with the monitor's threshold (tilt/tilt_crit below 0.4 or above 2.5), and says that
disagreement inside that band is not evidence. Same oracle, inputs and prompt hash. 16 sealed campaigns x 3
runs, 4 workers; 48/48 complete, 0 backend errors, 1.92 USD, median 3.0 min per run.

```
python paper/rq2_analysis/analyze_rq2.py --runs runs_rq2_haiku_margin --out paper/rq2_analysis/out_haiku_margin
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_haiku --b paper/rq2_analysis/out_haiku_margin \
    --out paper/rq2_analysis/out_haiku_margin_compare --label-a "Haiku 5.5, full tools" \
    --label-b "Haiku 5.5, whitney_check with margin" --fig-name fig_rq2_whitney_margin
python paper/rq2_analysis/compare_models.py --a paper/rq2_analysis/out_ablation --b paper/rq2_analysis/out_haiku_margin \
    --out paper/rq2_analysis/out_haiku_margin_ablation_compare --label-a "Haiku 5.5, no whitney_check" \
    --label-b "Haiku 5.5, whitney_check with margin" --fig-name fig_rq2_whitney_margin_ablation
```

| Metric | Original tool | No tool | Tool with margin | Margin - original | Margin - no tool | Margin - monitor |
|---|---|---|---|---|---|---|
| Precision (defect) | 0.62 | 0.88 | 0.92 [0.85, 0.98] | +0.30 [+0.19, +0.40] | +0.04 [-0.01, +0.09] | +0.33 [+0.24, +0.41] |
| Recall (defect) | 0.61 | 0.66 | 0.59 [0.54, 0.65] | -0.01 [-0.07, +0.04] | -0.06 [-0.12, 0.00] | -0.21 [-0.29, -0.13] |
| Correct diagnosis, of detected | 0.53 | 0.60 | 0.55 [0.46, 0.64] | +0.02 [-0.03, +0.08] | -0.05 [-0.09, -0.01] | -0.07 [-0.13, -0.01] |
| False alarms /100 sims, defect | 1.21 | 0.28 | 0.17 [0.04, 0.32] | -1.04 [-1.51, -0.64] | -0.11 [-0.22, +0.01] | -1.83 [-2.42, -1.29] |
| False alarms /100 sims, clean | 1.96 | 0.54 | 0.25 [0.00, 0.63] | -1.71 [-3.00, -0.50] | -0.29 [-0.67, +0.04] | -1.88 [-2.42, -1.33] |

- The margin removes the noise that the original tool caused: Whitney-type false alarms 102 to 6, all false
  alarms 134 to 18. The agent still calls the tool as often (4,875 vs 5,033 calls; 61% of the answers fall
  inside the unreliable band), so it uses the tool better instead of ignoring it.
- It is not clearly better than having no tool: precision and false alarms per campaign type have CIs that
  include 0 (false alarms over all campaigns -0.16 [-0.29, -0.03]), recall is lower at the edge of its CI,
  diagnosis is lower. Subtle label flips 16/21 (no tool 20/21), subtle penetration 17/33 (21/33).
- Recall does not move and stays below the monitor. Friction 0/39. Monitor OR agent majority: 49 of 60
  episodes (no tool 50, original tool 51, monitor alone 48). Unanimity 78%.
- Precision without duplicates: 0.90 (107/119).
- Limit: the flag and the sentence that explains it were added together, so their effects are not separated.
