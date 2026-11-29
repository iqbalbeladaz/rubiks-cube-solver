[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/iqbalbeladaz/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/iqbalbeladaz/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

# Rubik's Cube Solver

My entry for the make.fun bounty
[`rubiks-cube-solver-01-run-20261129`](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
("Build the best Rubik's Cube solver, 29 November 2026", $175 across the
top 50). One program answers all 10 cubes of a set with the shortest
solutions it can find in the half-turn metric.

## How it works

Herbert Kociemba's two-phase algorithm (`cube.mjs` / `twophase.mjs`, the
kit's MIT port of cubejs 1.3.2 — see `NOTICE`), driven much harder than
the house baseline:

- The baseline stops at its first solution of at most 22 moves.
- This entry searches **every whole-cube orientation** (five rotations:
  the three choices of U/D axis, both directions where they differ —
  `rotate.mjs`) for solutions of at most 20 moves, with a fixed
  **node budget** per orientation, and keeps the shortest it finds
  (`solver.mjs`).
- A cheap first solution (≤ 22 moves) is always kept as a fallback, so
  every instance is answered.

Budgets are node counts, never the wall clock, so two executions write
the same bytes. One run over the kit's practice set takes about 25
seconds and scores **706,888 of 1,000,000** (solution lengths
16, 19, 16, 20, 17, 20, 20, 19, 20, 20), against the house baseline's
564,967 (21–22 moves throughout).

## Run

```sh
node main.ts
```

Reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt` for
each instance. `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the
paths, as the kit's starter does. Node 22, standard library only, no
network, no install step.

## Files

- `main.ts` — the entry point the harness runs.
- `solver.mjs` — the search driver: fallback + multi-orientation
  improvement with deterministic node budgets.
- `rotate.mjs` — whole-cube rotations of the 54-facelet string
  (3-D facelet geometry, with the centre-colour relabelling the
  facelet convention requires).
- `twophase.mjs`, `cube.mjs` — Kociemba's two-phase solver and cubie
  model, the kit's MIT port of cubejs 1.3.2.
- `NOTICE` — attribution for the cubejs-derived code.
- `LICENSE` — MIT.
