// Final solver: multi-orientation two-phase search with deterministic node budgets.
// Reuses the kit's MIT two-phase solver (cubejs-derived) with a new driver:
//  - cheap first solution (<=22) as a guaranteed fallback
//  - one search per whole-cube orientation (5 orientations: the 3 U/D axes,
//    both directions where they differ), each hunting for <=20 moves
// All budgets are node counts, never the clock -> deterministic.
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { rotationPerm, rotateFacelets, ROTS } from './rotate.mjs';

const FACES = 'URFDLB';
const ROT_ORDER = ['id', 'x90', 'x270', 'z90', 'z270'];
const ROTS_PREPARED = ROT_ORDER.map((name) => ({ name, ...rotationPerm(ROTS[name]) }));

function mapMovesBack(moves, faceMap) {
  const inv = {};
  for (const [o, n] of Object.entries(faceMap)) inv[n] = o;
  return moves.map((m) => FACES.indexOf(inv[FACES[(m / 3) | 0]]) * 3 + (m % 3));
}

export function solveCube(facelets, opts = {}) {
  const perOrientationNodes = opts.perOrientationNodes ?? 10000000;
  const maxLength = opts.maxLength ?? 20;
  const cube0 = Cube.fromFacelets(facelets);
  if (cube0 === null) throw new Error('cube.txt names no cube');

  // Fallback: first solution of at most 22 moves (cheap, ~1M nodes).
  const first = solve(cube0, { maxLength: 22, first: true });
  let best = first.moves ? Array.from(first.moves) : null;
  let bestLen = best ? best.length : 99;
  let spent = first.nodes;

  for (const r of ROTS_PREPARED) {
    const rot = rotateFacelets(facelets, r.perm, r.faceMap);
    const cube = Cube.fromFacelets(rot);
    const res = solve(cube, { maxLength, nodes: perOrientationNodes });
    spent += res.nodes;
    if (res.moves && res.moves.length < bestLen) {
      best = mapMovesBack(res.moves, r.faceMap);
      bestLen = res.moves.length;
    }
  }
  return { moves: best, nodes: spent };
}

export function init() {
  initTables();
}
export { moveName };
