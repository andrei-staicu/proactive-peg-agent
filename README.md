# **Peg-Agent: A Proactive AI Agent for Supervising Simulation Campaigns of Robotic Peg-in-Hole Assembly with ISO 286 Fits**

<p align="center">
  Andrei-Alexandru Staicu, Vlad Gheorghiță, Andy Dumitrescu
  <br>
  National University of Science and Technology POLITEHNICA Bucharest
</p>

<p align="center">
  <strong>
    <a href="https://andrei-staicu.github.io/proactive-peg-agent/">Project Website</a> |
    <a href="figures/">Figures</a> |
    <a href="data/">Data</a> |
    <a href="#availability">Code (on publication)</a> |
    <a href="#citation">Citation</a>
  </strong>
</p>

![](assets/hero.gif)

> [!NOTE]
> **Companion repository of a manuscript for the U.P.B. Scientific Bulletin, Series C.** It holds the figures of
> the article, the processed data behind every table and figure, and the project website. The code and the raw
> campaign data will be released upon publication (Zenodo, doi:10.5281/zenodo.25460248).
> The work is simulation only: a fixed-base Franka Panda arm in MuJoCo, no hardware.

Peg-Agent combines a MuJoCo peg-in-hole simulator with ISO 286 clearance fits and an explicit compliance device,
a reference implementation of Whitney's quasi-static jamming and wedging theory, and a proactive LLM agent that
supervises the simulation campaign and decides what to flag.

- **Tolerance-aware insertion** - Franka Panda in the physics loop with a passive RCC device (explicit lateral, rotational and axial stiffness and compliance centre), fits H9/d9, H11/d11 and H11/c11 at D = 20 mm.
- **Theory check** - every run can be compared with Whitney (1982) for the same parameters: success, jam, wedge or miss, with relative clearance c = (D - d)/D.
- **Proactive supervision** - an agent with a fixed model version reads the public view of each result and emits notifications with severity, evidence and a suggested action, scored by precision and recall on injected defects against a rule-based monitor.

## Method

<p align="center"><img src="docs/static/diagrams/method_overview.png" width="100%"></p>

Top: the simulation campaign (parameter space, MuJoCo with the Franka Panda and a passive RCC, result
records, results database). Bottom: the proactive agent sees only the public view of each batch of
8 runs, calls up to 12 tools per step and emits notifications, next to a fixed-rule monitor baseline.

## Results at a glance

| Question | Result |
| --- | --- |
| **RQ1** When can the simulation be trusted? | The tilt limit is numerically stable under contact-parameter perturbations from a relative clearance of **c\* = 8.4e-3** (169 µm at D = 20 mm; 6,506 runs, 1,008 boundaries). Agreement with Whitney (1982) is a separate question: the boundary rises with clearance like the theory, but the difference depends on friction and clearance, from **−3.1° to +0.8°** (42,300 Panda map runs). |
| **RQ2** Does the agent report the right problems? | On 16 sealed campaigns x 3 runs (12 defect, 4 clean), the rule monitor reaches **P 0.61 / R 0.80**. The local qwen3.5:9b agent: P 0.29 / R 0.61. Claude Haiku 5.5: P 0.62 / R 0.61. Haiku without the Whitney tool: **P 0.88 / R 0.66**, 0.28 false alarms per 100 runs (monitor 2.00). Agent and monitor together recall **0.83-0.88**. |
| **RQ3** How many simulations to find the boundary? | Simulations to locate the jam boundary within 1% (median over 20 seeds, µ 0.1 / 0.3 / 0.6): Bayesian optimization **42 / 32 / 28**, bisection 36 / 36 / 32, grid 92 / 52 / 48, Monte Carlo 148 / 96 / 108. |

Sources: [data/rq1/README.md](data/rq1/README.md), [data/rq2/README.md](data/rq2/README.md),
[data/rq3/README.md](data/rq3/README.md); the file behind each table and figure is listed in [data/README.md](data/README.md).

<table>
  <tr>
    <td align="center" colspan="2"><img src="figures/Fig3_mujoco_map.png" width="100%"><br><sub><b>RQ1</b> success probability over clearance and tilt at µ = 0.1 / 0.3 / 0.6, Whitney boundary dashed</sub></td>
  </tr>
  <tr>
    <td align="center" width="55%"><img src="figures/Fig4_rq2.png" width="100%"><br><sub><b>RQ2</b> agents vs rule monitor</sub></td>
    <td align="center" width="45%"><img src="figures/Fig5_rq3_search.png" width="100%"><br><sub><b>RQ3</b> real samples of each search method until 1 % boundary error</sub></td>
  </tr>
</table>

## Simulation

<table>
  <tr>
    <td align="center"><img src="assets/readme/success.gif" width="100%"><br><b>success</b></td>
    <td align="center"><img src="assets/readme/jam.gif" width="100%"><br><b>jam</b></td>
    <td align="center"><img src="assets/readme/miss.gif" width="100%"><br><b>miss</b></td>
  </tr>
</table>

<p align="center"><img src="docs/static/diagrams/sim_setup.png" width="55%"></p>

Four classes of defects are injected into the campaigns to score the supervisors: softened contact
(`penetration`), a coarse solver (`solver`), a wrong friction coefficient (`friction`) and a result whose
`success` / `jam` label is flipped after a correct simulation (`whitney_label`).

## Whitney reference model

<table>
  <tr>
    <td align="center"><img src="assets/readme/jam_2d.gif" height="260"><br><sub>MuJoCo, x-z section of a jam</sub></td>
    <td align="center"><img src="assets/readme/whitney_jam.gif" height="260"><br><sub>Whitney (1982) at the same parameters</sub></td>
    <td align="center"><img src="docs/static/images/whitney_jamming_diagram.png" height="260"><br><sub>jamming diagram, µ = 0.1 / 0.3 / 0.6</sub></td>
  </tr>
</table>

## Proactive agent

![](assets/agent_replay.gif)

Replay of a real campaign log: every line, tool call and alert is the model's own output.

<p align="center"><img src="docs/static/diagrams/rq2_evaluation.png" width="100%"></p>

After every batch of 8 simulations the agent gets a fresh conversation with the campaign status, the new
batch (public view only) and its own notes from the previous step, and it can call 8 tools
(`campaign_status`, `query_results`, `get_run_log`, `whitney_check`, `propose_simulations`,
`emit_notification`, `finish_campaign`, `end_step`). Defect labels never reach it. Models used:
qwen3.5:9b-q4_K_M (local, Ollama), claude-haiku-5-5 and muse-spark-1.3, each with a pinned version.

## Repository contents

| Path | What it holds |
| --- | --- |
| [`figures/`](figures/) | The figures of the article (PNG, and PDF for the plots) |
| [`data/`](data/) | Processed data behind every table and figure, with a README mapping files to tables and figures |
| [`docs/`](docs/) | Project website (GitHub Pages) |
| [`assets/`](assets/) | GIFs used in this README |

## Availability

Available now: the figures and the processed data in this repository (enough to check every number in the
tables and redraw the plots). Released upon publication of the article, on Zenodo under
[doi:10.5281/zenodo.25460248](https://doi.org/10.5281/zenodo.25460248) (reserved; it resolves once the record
is published): the code (simulator, Whitney module, campaign harness, rule monitor, agent prompt and tools,
analysis scripts), the instructions to rerun everything with a pinned environment, and the raw campaign data
(95 MB: results databases, agent logs and every MuJoCo run, with SHA-256 sums).

## Citation

```bibtex
@article{staicu2027pegagent,
  title   = {A Proactive {AI} Agent for Supervising Simulation Campaigns of Robotic Peg-in-Hole Assembly with {ISO} 286 Fits},
  author  = {Staicu, Andrei-Alexandru and Gheorghi{\c{t}}{\u{a}}, Vlad and Dumitrescu, Andy},
  journal = {UPB Scientific Bulletin, Series C: Electrical Engineering and Computer Science},
  note    = {Manuscript in preparation},
  year    = {2027}
}

@dataset{staicu2027pegagentdata,
  title     = {Peg-Agent campaign data, version 1.0.0},
  author    = {Staicu, Andrei-Alexandru and Gheorghi{\c{t}}{\u{a}}, Vlad and Dumitrescu, Andy},
  publisher = {Zenodo},
  version   = {1.0.0},
  doi       = {10.5281/zenodo.25460248},
  year      = {2027}
}
```

## License

Figures, data and text: [CC BY 4.0](LICENSE). The website layout in `docs/` is adapted from
[Nerfies](https://nerfies.github.io/) / [RPL](https://rpl-humanoid.github.io/) under CC BY-SA 4.0, credited in its
footer. The Panda model in the renders is from [MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie) (Apache-2.0).
