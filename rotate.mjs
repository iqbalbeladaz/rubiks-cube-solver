// Rotate a 54-facelet string by a 3D axis permutation matrix.
// Faces: U,R,F,D,L,B with normals +y,+x,+z,-y,-x,-z. Verified: rotating the
// solved string must give a uniform-face string.
const FACES = 'URFDLB';
const N = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
// picture up / right per face (from cube.mjs header conventions)
const UP = { U: [0, 0, -1], R: [0, 1, 0], F: [0, 1, 0], D: [0, 0, 1], L: [0, 1, 0], B: [0, 1, 0] };
const RIGHT = { U: [1, 0, 0], R: [0, 0, -1], F: [1, 0, 0], D: [1, 0, 0], L: [0, 0, 1], B: [-1, 0, 0] };

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const key = (v) => v.join(',');

// M: 3x3 matrix as array of 3 rows; M*v
const applyM = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
const normalToFace = {};
for (const f of FACES) normalToFace[key(N[f])] = f;

// facelet (face, row, col) -> 3D position
function posOf(face, row, col) {
  return add(add(N[face], scale(UP[face], 1 - row)), scale(RIGHT[face], col - 1));
}

// Build permutation of the 54 indices for rotation matrix M, and face map.
export function rotationPerm(M) {
  const perm = new Array(54); // perm[newIdx] = oldIdx
  const faceMap = {}; // old face -> new face
  for (let fi = 0; fi < 6; fi++) {
    const face = FACES[fi];
    const n2 = applyM(M, N[face]);
    const nf = normalToFace[key(n2)];
    faceMap[face] = nf;
    const up2 = UP[nf];
    const right2 = RIGHT[nf];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const oldIdx = fi * 9 + row * 3 + col;
        const p2 = applyM(M, posOf(face, row, col));
        const off = [p2[0] - n2[0], p2[1] - n2[1], p2[2] - n2[2]];
        const row2 = 1 - dot(off, up2);
        const col2 = 1 + dot(off, right2);
        const newIdx = FACES.indexOf(nf) * 9 + row2 * 3 + col2;
        perm[newIdx] = oldIdx;
      }
    }
  }
  return { perm, faceMap };
}

export function rotateFacelets(s, perm, faceMap) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = faceMap[s[perm[i]]];
  return out.join('');
}

// Rotation matrices (proper rotations, det +1):
// identity; x+90 (roll forward: U->F, F->D, D->B, B->U); x-90; z+90 (U->R... check by face map)
export const ROTS = {
  id: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  // roll forward around x: y->z, z->-y  (U->F, F->D, D->B, B->U)
  x90: [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  // roll backward: y->-z, z->y (U->B, B->D, D->F, F->U)
  x270: [[1, 0, 0], [0, 0, 1], [0, -1, 0]],
  // tilt right around z: x->y? z-axis rotation +90: x->y, y->-x (R->U, U->L, L->D, D->R)
  z90: [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  z270: [[0, 1, 0], [-1, 0, 0], [0, 0, 1]],
  // around y +90: z->x, x->-z (F->R, R->B, B->L, L->F)
  y90: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]],
};
