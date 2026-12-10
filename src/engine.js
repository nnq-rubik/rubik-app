// Logical NxN cube engine (no rendering). Coordinates are doubled ints: -(N-1)..(N-1) step 2.
// Faces: U=+y yellow, D=-y white, F=+z green, B=-z blue, R=+x orange, L=-x red
const FACE_COL = { R: 'O', L: 'R', U: 'Y', D: 'W', F: 'G', B: 'B' };
const AX = { x: 0, y: 1, z: 2 };
const MOVE_DEF = {
  R: ['x', 1, -1], L: ['x', -1, 1], U: ['y', 1, -1], D: ['y', -1, 1], F: ['z', 1, -1], B: ['z', -1, 1],
};
const ROT_DEF = { x: ['x', -1], y: ['y', -1], z: ['z', -1] };

function rotVec(v, axis, q) { // q quarter turns, positive = counter-clockwise looking from +axis
  q = ((q % 4) + 4) % 4;
  let [x, y, z] = v;
  for (let i = 0; i < q; i++) {
    if (axis === 'x') [y, z] = [-z, y];
    else if (axis === 'y') [z, x] = [-x, z];
    else[x, y] = [-y, x];
  }
  return [x, y, z];
}

function makeCube(N) {
  const m = N - 1, cubies = [];
  for (let x = -m; x <= m; x += 2) for (let y = -m; y <= m; y += 2) for (let z = -m; z <= m; z += 2) {
    if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== m) continue;
    const st = [];
    if (x === m) st.push({ n: [1, 0, 0], c: 'O' }); if (x === -m) st.push({ n: [-1, 0, 0], c: 'R' });
    if (y === m) st.push({ n: [0, 1, 0], c: 'Y' }); if (y === -m) st.push({ n: [0, -1, 0], c: 'W' });
    if (z === m) st.push({ n: [0, 0, 1], c: 'G' }); if (z === -m) st.push({ n: [0, 0, -1], c: 'B' });
    const outer = [x, y, z].filter(v => Math.abs(v) === m).length;
    cubies.push({
      id: cubies.length, home: [x, y, z], pos: [x, y, z], st,
      q: [0, 0, 0, 1], // orientation quaternion (x,y,z,w) for rendering
      kind: outer === 1 ? 'center' : outer === 2 ? 'edge' : 'corner',
      colors: st.map(s => s.c),
    });
  }
  return { N, m, cubies };
}

// Parse a move token -> {axis, layers:[coords], q}
function parseMove(cube, tok) {
  const m = cube.m;
  let t = tok.trim(); if (!t) return null;
  let amt = 1;
  if (t.endsWith("2'") || t.endsWith("'2")) { amt = 2; t = t.slice(0, -2); }
  else if (t.endsWith('2')) { amt = 2; t = t.slice(0, -1); }
  else if (t.endsWith("'")) { amt = -1; t = t.slice(0, -1); }
  let all = [];
  for (let c = -m; c <= m; c += 2) all.push(c);
  if (ROT_DEF[t]) { const [ax, d] = ROT_DEF[t]; return { tok, axis: ax, layers: all, q: d * amt, rot: true }; }
  let wide = false, inner = false, f = t[0];
  if (t.length === 2 && t[1] === 'w') wide = true;
  else if (t.length === 1 && f === f.toLowerCase()) { inner = true; f = f.toUpperCase(); }
  else if (t.length !== 1) throw new Error('bad move ' + tok);
  const def = MOVE_DEF[f]; if (!def) throw new Error('bad move ' + tok);
  const [ax, side, d] = def;
  let layers;
  if (inner) layers = [side * (m - 2)];
  else if (wide) layers = [side * m, side * (m - 2)];
  else layers = [side * m];
  return { tok, axis: ax, layers, q: d * amt };
}

function quatMul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
}
function axisQuat(axis, ang) {
  const s = Math.sin(ang / 2), c = Math.cos(ang / 2);
  return axis === 'x' ? [s, 0, 0, c] : axis === 'y' ? [0, s, 0, c] : [0, 0, s, c];
}

const QV=[0,0.5,Math.SQRT1_2,1];
function snapQ(v){const s=v<0?-1:1,a=Math.abs(v);let b=QV[0];for(const q of QV)if(Math.abs(q-a)<Math.abs(b-a))b=q;return s*b;}
function applyMove(cube, mv) {
  const a = AX[mv.axis];
  const sel = cube.cubies.filter(c => mv.layers.includes(c.pos[a]));
  const rq = axisQuat(mv.axis, mv.q * Math.PI / 2);
  for (const c of sel) {
    c.pos = rotVec(c.pos, mv.axis, mv.q);
    for (const s of c.st) s.n = rotVec(s.n, mv.axis, mv.q);
    c.q = quatMul(rq, c.q).map(snapQ);
  }
  return sel;
}

function tokens(alg) { return (alg || '').trim().split(/\s+/).filter(Boolean); }
function invertTok(t) {
  if (t.endsWith('2')) return t;
  if (t.endsWith("'")) return t.slice(0, -1);
  return t + "'";
}
function invertAlg(alg) { return tokens(alg).reverse().map(invertTok).join(' '); }
function runAlg(cube, alg) { for (const t of tokens(alg)) applyMove(cube, parseMove(cube, t)); }

// Facelet read: color at face f, for checks
function faceColors(cube, face) {
  const [ax, side] = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1] }[face];
  const out = [];
  for (const c of cube.cubies) if (c.pos[ax] === side * cube.m)
    for (const s of c.st) if (s.n[ax] === side) out.push({ pos: c.pos, c: s.c, cub: c });
  return out;
}
function isSolved(cube) {
  for (const f of 'RLUDFB') { const cs = faceColors(cube, f).map(o => o.c); if (cs.some(c => c !== cs[0])) return false; }
  return true;
}

if (typeof module !== 'undefined') module.exports = { makeCube, parseMove, applyMove, runAlg, invertAlg, tokens, faceColors, isSolved, rotVec };
