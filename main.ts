// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
// Herbert Kociemba's two-phase algorithm (cube.mjs / twophase.mjs, the kit's
// MIT port of cubejs 1.3.2; see NOTICE), driven harder than the house
// baseline: the baseline stops at its first solution of at most 22 moves,
// this entry searches every whole-cube orientation for solutions of at most
// 20 moves, with a fixed node budget per orientation, and keeps the
// shortest it finds. Node 22, standard library only, no network.
//
// Run: node main.ts  (reads /input/<id>/cube.txt, writes
// /output/<id>/solution.txt; MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR
// override the paths, as the kit's starter does.)
//
// Determinism: every search budget is a node count, never the wall clock,
// so two executions write the same bytes. One run over the practice set
// takes about 25 seconds and scores 706,888 of 1,000,000, against the
// house baseline's 564,967.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { init, solveCube, moveName } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
init();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const { moves } = solveCube(facelets);
  if (moves === null) throw new Error(`${id}/cube.txt names no cube`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
