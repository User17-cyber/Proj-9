#!/usr/bin/env node
/* Sant'Agata GP's own Murciélago LP640 model, built from the published dimensions (4610 x 2058 x 1135 mm,
   wheelbase 2665, tracks 1635/1695, tyres 245/35 R18 and 335/30 R18) and proportions read off public photos.
   The body is lofted: at each station along the car a cross-section is drawn through nine control points
   (underbody, sill, side crease, shoulder, beltline/hood edge, roof edge/A-pillar, centre line) whose positions
   come from tables traced from the side profile. Regions of that surface become glass, lights, grilles and
   trim; wheel arches are cut out and lined; the nose and tail are capped with recessed intakes, lights,
   grilles and the exhaust. Output: an OBJ whose object names are the game's material keys.
   Usage: node scripts/murcielago_gen.mjs out.obj   then convert with car-model-import (see make line below). */
import * as THREE from '/Users/ryanmcdonald/.claude/skills/car-model-import/scripts/node_modules/three/build/three.module.js';
import fs from 'fs';
const OUT = process.argv[2] || 'murcielago.obj';

/* ---------- interpolation */
function mono(tab) {
  const n = tab.length, X = tab.map(t => t[0]), Y = tab.map(t => t[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const h0 = X[i] - X[i - 1], h1 = X[i + 1] - X[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return z => { if (z <= X[0]) return Y[0]; if (z >= X[n - 1]) return Y[n - 1]; let i = 0; while (z > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (z - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
const ZF = 1.3325, ZR = -1.3325, ZN = 2.28, ZT = -2.33;           // axles, nose, tail
const W = mono([[-2.33,.905],[-2.24,.965],[-2.1,1.0],[-1.8,1.024],[-1.4,1.029],[-1.0,1.02],[-.7,.99],[-.3,.968],[.3,.962],[.8,.97],[1.1,.985],[1.4,.99],[1.7,.97],[1.95,.92],[2.12,.85],[2.22,.79],[2.28,.73]]);
const YB = mono([[-2.33,.31],[-2.15,.24],[-1.9,.16],[-1.7,.135],[1.9,.13],[2.15,.125],[2.28,.13]]);
const YC = mono([[-2.33,.50],[-1.33,.52],[-.6,.47],[.3,.44],[1.33,.46],[1.9,.38],[2.28,.29]]);
const Y4 = mono([[-2.33,.83],[-2.1,.91],[-1.6,.965],[-1.2,.975],[-1.0,.94],[-.88,.87],[-.7,.845],[-.2,.805],[.4,.77],[.9,.755],[1.05,.75],[1.33,.735],[1.6,.665],[1.9,.565],[2.12,.475],[2.28,.41]]);
const D4 = mono([[-2.33,.05],[-1.1,.06],[-.9,.03],[.9,.03],[1.05,.05],[1.33,.07],[2.0,.07],[2.28,.05]]);
const D5 = mono([[-2.33,.12],[-1.1,.14],[-.9,.06],[.9,.06],[1.05,.12],[1.33,.16],[2.0,.15],[2.28,.12]]);
const Y6 = mono([[-2.33,.84],[-2.1,.92],[-1.6,.975],[-1.2,.985],[-1.0,.965],[-.88,.93],[-.7,.905],[-.2,.865],[.4,.83],[.95,.80],[1.05,.785],[1.33,.71],[1.6,.635],[1.9,.54],[2.12,.458],[2.28,.40]]);
const D6 = mono([[-2.33,.20],[-1.1,.22],[-.95,.17],[-.85,.095],[.9,.095],[1.0,.15],[1.15,.28],[1.4,.32],[1.9,.33],[2.28,.25]]);
const X7 = mono([[-2.33,.38],[-1.6,.44],[-1.1,.50],[-.85,.585],[-.3,.60],[.2,.62],[.55,.70],[.8,.79],[.95,.84],[1.03,.66],[1.15,.46],[1.5,.38],[2.28,.32]]);
const Y7 = mono([[-2.33,.86],[-2.1,.935],[-1.6,.985],[-1.2,1.0],[-.95,1.035],[-.75,1.075],[-.3,1.095],[0,1.09],[.32,1.065],[.65,.93],[.95,.805],[1.05,.785],[1.33,.70],[1.6,.625],[1.9,.53],[2.12,.452],[2.28,.395]]);
const YT = mono([[-2.33,.86],[-2.1,.93],[-1.6,.975],[-1.25,.995],[-1.0,1.02],[-.85,1.06],[-.7,1.105],[-.3,1.133],[0,1.13],[.32,1.09],[.65,.95],[.95,.81],[1.05,.785],[1.33,.685],[1.6,.612],[1.9,.52],[2.12,.445],[2.28,.39]]);

/* ---------- one cross-section: nine control points, Hermite segments, fixed samples per segment */
const SEG = [6, 2, 4, 6, 3, 4, 7, 9];                  // samples per segment C0-C1 ... C7-C8
const COLS = SEG.reduce((a, b) => a + b, 0);           // columns of faces on one half
const segOf = []; SEG.forEach((n, s) => { for (let i = 0; i < n; i++) segOf.push(s); });
const S0 = []; SEG.reduce((a, n, i) => (S0[i] = a, a + n), 0); S0.push(COLS);   // first column of each segment
const colInSeg = []; SEG.forEach(n => { for (let i = 0; i < n; i++) colInSeg.push(i); });
function ctrl(z) {
  const w = W(z), yb = YB(z), y6 = Y6(z), y4 = Y4(z), cabin = z > -1.0 && z < .98;
  const y5 = y6 > y4 ? (y4 + y6) / 2 : y4 + .008;
  return [
    { x: 0, y: yb, tan: 'h' },
    { x: w - .07, y: yb },
    { x: w - .012, y: yb + .07 },
    { x: w, y: YC(z), sharp: true },
    { x: w - D4(z), y: y4, sharp: !cabin },
    { x: w - D5(z), y: y5 },
    { x: w - D6(z), y: y6, sharp: cabin },
    { x: X7(z), y: Y7(z), sharp: z > -1.1 && z < .97 },
    { x: 0, y: YT(z), tan: 'h' },
  ];
}
function section(z) {
  const C = ctrl(z), n = C.length, out = [];
  const tin = [], tout = [];
  for (let i = 0; i < n; i++) {
    const p = C[i], a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)];
    if (p.tan === 'h') { const l = Math.hypot(b.x - a.x, b.y - a.y); const dir = i === 0 ? 1 : -1; tin[i] = tout[i] = { x: dir * l * .5, y: 0 }; continue; }
    if (p.sharp) { tin[i] = { x: p.x - a.x, y: p.y - a.y }; tout[i] = { x: b.x - p.x, y: b.y - p.y }; continue; }
    const t = { x: (b.x - a.x) * .5, y: (b.y - a.y) * .5 }; tin[i] = tout[i] = t;
  }
  for (let s = 0; s < n - 1; s++) {
    const p0 = C[s], p1 = C[s + 1], m0 = tout[s], m1 = tin[s + 1], N = SEG[s];
    for (let k = 0; k < N; k++) { const t = k / N, t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      out.push({ x: h00 * p0.x + h10 * m0.x + h01 * p1.x + h11 * m1.x, y: h00 * p0.y + h10 * m0.y + h01 * p1.y + h11 * m1.y }); }
  }
  out.push({ x: C[n - 1].x, y: C[n - 1].y });
  return out;                                          // COLS+1 points, bottom centre -> top centre (right half, x>=0)
}

/* ---------- mesh store: one mesh per material key */
const meshes = {};
function M(key) { return meshes[key] || (meshes[key] = { v: [], f: [] }); }
function addV(m, p) { m.v.push({ x: p.x, y: p.y, z: p.z }); return m.v.length; }   // a copy: grid points are shared
function tri(key, a, b, c) { const m = M(key); const i = addV(m, a), j = addV(m, b), k = addV(m, c); m.f.push([i, j, k]); }
function quad(key, a, b, c, d) { tri(key, a, b, c); tri(key, a, c, d); }
// a triangle turned to face direction n: triangulators return either winding, so filled shapes are oriented by their normal
function triF(key, a, b, c, n) { const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
  const d = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2]; d >= 0 ? tri(key, a, b, c) : tri(key, a, c, b); }
const V3 = (x, y, z) => ({ x, y, z });

/* ---------- body loft */
const NST = 236, zs = [];
for (let i = 0; i < NST; i++) { const t = i / (NST - 1); zs.push(ZT + (ZN - ZT) * (t + .035 * Math.sin(t * Math.PI * 2) / (Math.PI * 2) * 0)); }
const grid = zs.map(z => section(z).map(p => V3(p.x, p.y, z)));   // grid[i][j], right half

const ARCH = [{ z: ZF, y: .314, R: .36, well: .62 }, { z: ZR, y: .329, R: .388, well: .60 }];
const inArch = (p, pad = 0) => ARCH.find(a => p.x > a.well && Math.hypot(p.z - a.z, p.y - a.y) < a.R - pad);
// snap side vertices just inside an arch out to its edge, so the opening is a clean arc
for (const row of grid) for (const p of row) { const a = inArch(p); if (a && p.y > YB(p.z) + .005) { const dz = p.z - a.z, dy = p.y - a.y, l = Math.hypot(dz, dy) || 1, s = a.R / l; p.z = a.z + dz * s; p.y = a.y + dy * s; } }

const SIDE_INTAKE = [[-.34, .47], [-.92, .51], [-.92, .15], [-.57, .15]];          // (z,y), ahead of the rear wheel
const HEADLIGHT = [[.34, 2.255], [.76, 2.195], [.88, 1.70], [.42, 1.80]];   // (x,z) plan, before the nose taper: a broad four-sided lens
// insets: engine louvres and shoulder vents pushed down (the side intake is sunk by its clip region below)
for (let i = 0; i < NST; i++) for (let j = 0; j <= COLS; j++) { const p = grid[i][j], s = segOf[Math.min(j, COLS - 1)];
  if (j > S0[7] && p.z > -1.78 && p.z < -1.10) p.y -= .022;
  if (j > S0[4] && j < S0[6] && p.z > -1.30 && p.z < -1.00) p.y -= .02; }
// door shut lines: the station nearest each cut is pressed in 5 mm below the beltline, a groove that catches the light
for (const zc of [.935, -.27]) { let bi = 0; zs.forEach((z, i) => { if (Math.abs(z - zc) < Math.abs(zs[bi] - zc)) bi = i; });
  for (let j = S0[1]; j <= S0[6]; j++) { const p = grid[bi][j]; if (p.y > YB(p.z) + .03 && p.y < Y6(p.z) - .005 && !inArch(p, -.02)) p.x -= .006; } }

function bodyKey(i, j) {                               // material of face (station i..i+1, column j..j+1)
  const s = segOf[j], c = colInSeg[j], A = grid[i][j], B = grid[i + 1][j + 1], z = (A.z + B.z) / 2, y = (A.y + B.y) / 2, x = (A.x + B.x) / 2;
  if (s <= 4 && (inArch({ x, y, z }, -.001))) return null;
  if (s === 0 && ARCH.some(a => x > a.well && Math.abs(z - a.z) < a.R)) return null;
  if ((s === 4 || s === 5) && z > -1.30 && z < -1.00) return 'grille';                                                                  // shoulder intakes
  if (s === 6) {                                                                     // side window band
    if (z < .915 && z > -.93) { if (c === SEG[6] - 1 || Math.abs(z + .275) < .03) return 'trim'; return 'glass'; }   // the quarter window's slanted edge is a clip region
  }
  if (s === 7) {
    if (z > .32 && z < .935) return (c === 0 || z < .355 || z > .905) ? 'trim' : 'glass';               // windscreen with frit
    if (z > -.98 && z < -.74) return (c === 0 || z < -.955 || z > -.765) ? 'trim' : 'glass';           // rear window
    if (z > -1.78 && z < -1.10 && c > 0) return 'grille';                                              // engine louvres
  }
  return 'paint';
}
const mir = p => V3(-p.x, p.y, p.z);
/* clip regions: a convex outline in (z,y) laid over the side surface. Faces crossing its edge are cut exactly along
   it (triangle by triangle, so the cut points stay on the surface), which keeps slanted edges straight instead of
   stepping with the grid. A region can recolour what it covers, sink it (inset, with walls round the opening), or both. */
const REGIONS = [
  { segs: [1, 2, 3], poly: SIDE_INTAKE, key: 'grille', inset: .085, wall: 'base' },
  { segs: [6], poly: [[-.70, 1.075], [-.70, 1.6], [-.95, 1.6], [-.95, .918]], key: 'paint' },    // above the quarter window's slanted edge
].map(r => { const P = r.poly, A = P.reduce((a, p, k) => { const q = P[(k + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0); return { ...r, poly: A < 0 ? P.slice().reverse() : P }; });
const crossZY = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
const lerpQ = (A, B, t) => ({ zy: [A.zy[0] + (B.zy[0] - A.zy[0]) * t, A.zy[1] + (B.zy[1] - A.zy[1]) * t], p: V3(A.p.x + (B.p.x - A.p.x) * t, A.p.y + (B.p.y - A.p.y) * t, A.p.z + (B.p.z - A.p.z) * t) });
function clipHalf(poly, a, b, keepIn) { const out = [], sd = q => crossZY(a, b, q.zy) * (keepIn ? 1 : -1);
  for (let k = 0; k < poly.length; k++) { const A = poly[k], B = poly[(k + 1) % poly.length], sa = sd(A), sb = sd(B);
    if (sa >= 0) out.push(A); if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) out.push(lerpQ(A, B, sa / (sa - sb))); }
  return out; }
const areaZY = P => Math.abs(P.reduce((a, q, k) => { const r = P[(k + 1) % P.length]; return a + q.zy[0] * r.zy[1] - r.zy[0] * q.zy[1]; }, 0)) / 2;
function emit(key, P, dx = 0) { const pt = q => V3(q.p.x + dx, q.p.y, q.p.z);
  for (let k = 1; k < P.length - 1; k++) { const a = pt(P[0]), b = pt(P[k]), c = pt(P[k + 1]); tri(key, a, b, c); tri(key, mir(a), mir(c), mir(b)); } }
for (let i = 0; i < NST - 1; i++) for (let j = 0; j < COLS; j++) {
  const k = bodyKey(i, j); if (!k) continue;
  const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
  const regs = REGIONS.filter(r => r.segs.includes(segOf[j]));
  if (!regs.length) { quad(k, a, d, c, b); quad(k, mir(a), mir(b), mir(c), mir(d)); continue; }
  const Q = p => ({ zy: [p.z, p.y], p });
  for (const T of [[Q(a), Q(d), Q(c)], [Q(a), Q(c), Q(b)]]) cutTri(k, T, regs);
}
function cutTri(key, T, regs) {                  // T: three {zy, p} corners, outward winding; recursive over the regions
  if (!regs.length) return emit(key, T);
  const [r, ...more] = regs, E = r.poly.map((p, k) => [p, r.poly[(k + 1) % r.poly.length]]);
  let rest = T;
  for (const [a, b] of E) { const o = clipHalf(rest, a, b, false); if (o.length >= 3 && areaZY(o) > 1e-9) cutTri(key, o, more); rest = clipHalf(rest, a, b, true); if (rest.length < 3) return; }
  if (areaZY(rest) < 1e-9) return;
  if (!r.inset) return cutTri(r.key || key, rest, more);
  emit(r.key, rest, -r.inset);
  for (let k = 0; k < rest.length; k++) { const P = rest[k], N = rest[(k + 1) % rest.length];   // walls where an edge of the piece lies on the outline
    if (!E.some(([a, b]) => Math.abs(crossZY(a, b, P.zy)) < 1e-7 && Math.abs(crossZY(a, b, N.zy)) < 1e-7)) continue;
    const P2 = V3(P.p.x - r.inset, P.p.y, P.p.z), N2 = V3(N.p.x - r.inset, N.p.y, N.p.z);
    tri(r.wall, P.p, N.p, N2); tri(r.wall, P.p, N2, P2); tri(r.wall, mir(P.p), mir(N2), mir(N.p)); tri(r.wall, mir(P.p), mir(P2), mir(N2)); }
}
// louvre slats across the engine cover
for (let z = -1.74; z < -1.12; z += .065) { const y = YT(z) - .004, w = X7(z) - .05;
  for (const s of [1, -1]) { const x0 = 0, x1 = s * w; const p = (x, yy, zz) => V3(x, yy, zz);
    quad('paint', p(x0, y, z), p(x1, y, z), p(x1, y + .006, z + .03), p(x0, y + .006, z + .03)); } }

/* ---------- headlights: lenses laid on the fender tops, following the surface, with two round projectors */
function topY(x, z) { x = Math.abs(x); const sec = section(z); if (x >= sec[S0[4]].x) return sec[S0[4]].y; for (let j = S0[4]; j < COLS; j++) { const a = sec[j], b = sec[j + 1]; if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) { const t = (x - a.x) / (b.x - a.x); return a.y + (b.y - a.y) * t; } } return sec[COLS].y; }
function onSurface(key, poly, lift, rings = 3) {
  const v = poly.map(([x, z]) => new THREE.Vector2(x, z)); let T = THREE.ShapeUtils.triangulateShape(v, []).map(t => t.map(i => [v[i].x, v[i].y]));
  for (let r = 0; r < rings; r++) T = T.flatMap(([a, b, c]) => { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]; });
  for (const [a, b, c] of T) { const P = q => V3(q[0], topY(q[0], q[1]) + lift, q[1]); triF(key, P(a), P(b), P(c), [0, 1, 0]); }
}
for (const s of [1, -1]) { const H = HEADLIGHT.map(([x, z]) => [s * x, z]), cx = H.reduce((a, p) => a + p[0], 0) / 4, cz = H.reduce((a, p) => a + p[1], 0) / 4;
  const inset = (P, k) => P.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]), wind = P => s > 0 ? P : P.slice().reverse();
  onSurface('chrome', wind(H), .004);                       // thin bright bezel
  onSurface('trim', wind(inset(H, .93)), .007);             // smoked lens
  const ring = (x, z, r, n = 24) => { const c = []; for (let k = 0; k < n; k++) c.push([s * x + r * Math.cos(k / n * 6.283), z + r * Math.sin(k / n * 6.283)]); return wind(c); };
  for (const [x, z] of [[.52, 2.0], [.68, 1.955]]) { onSurface('chrome', ring(x, z, .072), .010, 1); onSurface('light', ring(x, z, .054), .013, 1); }
  onSurface('light', wind([[.425, 1.835], [.845, 1.742], [.855, 1.722], [.43, 1.815]].map(([x, z]) => [s * x, z])), .010, 1); }   // a light bar along the rear edge
for (const s of [1, -1]) { const L = [[.396, .985], [.404, .985], [.424, 1.80], [.416, 1.80]].map(([x, z]) => [s * x, z]); onSurface('trim', s > 0 ? L : L.slice().reverse(), .002, 2); }
/* the rear wing: a panel lying on the tail, its dark shut line showing round it */
{ const wing = [[-.62, -2.02], [.62, -2.02], [.60, -2.26], [-.60, -2.26]], inner = [[-.605, -2.033], [.605, -2.033], [.585, -2.247], [-.585, -2.247]];
  onSurface('trim', wing, .004, 2); onSurface('paint', inner, .013, 2); }

/* ---------- wheel wells */
for (const a of ARCH) { const yb = .13, t0 = Math.acos(Math.max(-1, (yb - a.y) / a.R)), N = 28;
  for (const s of [1, -1]) { const xo = s, xi = s * a.well;
    for (let k = 0; k < N; k++) { const t1 = -t0 + 2 * t0 * k / N, t2 = -t0 + 2 * t0 * (k + 1) / N;
      const P = (x, t) => { const zz = a.z + a.R * Math.sin(t); return V3(Math.abs(x) === 1 ? s * (W(zz) - .004) : x, a.y + a.R * Math.cos(t), zz); };
      if (s > 0) quad('base', P(xi, t1), P(xo, t1), P(xo, t2), P(xi, t2)); else quad('base', P(xi, t1), P(xi, t2), P(xo, t2), P(xo, t1));
      const c = V3(xi, a.y - .05, a.z); if (s > 0) tri('base', c, P(xi, t2), P(xi, t1)); else tri('base', c, P(xi, t1), P(xi, t2)); } } }

/* ---------- end caps with recesses */
function cap(i, dir, holes, depth, rings = 3) {        // dir +1 front (faces +z), -1 rear
  const sec = grid[i], z = sec[0].z, ring = [];
  for (let j = 0; j <= COLS; j++) ring.push([sec[j].x, sec[j].y]);
  for (let j = COLS - 1; j > 0; j--) ring.push([-sec[j].x, sec[j].y]);
  const contour = ring.map(([x, y]) => new THREE.Vector2(x, y));
  if (THREE.ShapeUtils.isClockWise(contour)) contour.reverse();
  const hl = holes.map(h => { const v = h.pts.map(([x, y]) => new THREE.Vector2(x, y)); if (!THREE.ShapeUtils.isClockWise(v)) v.reverse(); return v; });
  const all = contour.concat(...hl), faces = THREE.ShapeUtils.triangulateShape(contour, hl);
  let T = faces.map(t => t.map(k => [all[k].x, all[k].y]));
  for (let r = 0; r < rings; r++) T = T.flatMap(([a, b, c]) => { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]; });
  for (const [a, b, c] of T) triF('paint', V3(a[0], a[1], z), V3(b[0], b[1], z), V3(c[0], c[1], z), [0, 0, dir]);
  for (const h of holes) {                     // walls and a back face for each recess
    const d = h.depth != null ? h.depth : depth, zb = z - dir * d, P = h.pts, n = P.length;
    for (let k = 0; k < n; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % n];
      const q = [V3(x1, y1, z), V3(x2, y2, z), V3(x2, y2, zb), V3(x1, y1, zb)]; const ccw = !THREE.ShapeUtils.isClockWise(P.map(([x, y]) => new THREE.Vector2(x, y)));
      (ccw === (dir > 0)) ? quad(h.wall || h.key, q[0], q[3], q[2], q[1]) : quad(h.wall || h.key, q[0], q[1], q[2], q[3]); }
    const v = P.map(([x, y]) => new THREE.Vector2(x, y)), tf = THREE.ShapeUtils.triangulateShape(v, []);
    for (const [a, b, c] of tf) triF(h.key, V3(v[a].x, v[a].y, zb), V3(v[b].x, v[b].y, zb), V3(v[c].x, v[c].y, zb), [0, 0, dir]);
  }
}
const sym = (pts) => [pts, pts.map(([x, y]) => [-x, y]).reverse()];
const ellipse = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, k) => [cx + rx * Math.cos(k / n * Math.PI * 2), cy + ry * Math.sin(k / n * Math.PI * 2)]);
{ const fi = sym([[.24, .15], [.64, .155], [.685, .335], [.28, .305]]);           // front corner intakes
  cap(NST - 1, 1, [{ pts: fi[0], key: 'grille', wall: 'base' }, { pts: fi[1], key: 'grille', wall: 'base' },
    { pts: [[-.20, .145], [.20, .145], [.18, .235], [-.18, .235]], key: 'grille', wall: 'base' }], .09); }
{ const tl = sym([[.50, .815], [.875, .85], [.895, .655], [.56, .615]]), rg = sym([[.36, .37], [.87, .40], [.87, .585], [.58, .595], [.40, .565]]);
  cap(0, -1, [{ pts: rg[0], key: 'grille', wall: 'base' }, { pts: rg[1], key: 'grille', wall: 'base' },
    { pts: [[-.27, .50], [.27, .50], [.27, .66], [-.27, .66]], key: 'grille', wall: 'base', depth: .04 },
    { pts: ellipse(0, .385, .155, .062, 28), key: 'base', wall: 'chrome', depth: .16 }], .07, 1);
  const prism = (key, side, P, z, zb) => { const v = P.map(([x, y]) => new THREE.Vector2(x, y)), ccw = !THREE.ShapeUtils.isClockWise(v);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) triF(key, V3(v[a].x, v[a].y, zb), V3(v[b].x, v[b].y, zb), V3(v[c].x, v[c].y, zb), [0, 0, -1]);
    for (let k = 0; k < P.length; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % P.length]; const q = [V3(x1, y1, z), V3(x2, y2, z), V3(x2, y2, zb), V3(x1, y1, zb)]; ccw ? quad(side, q[0], q[1], q[2], q[3]) : quad(side, q[0], q[3], q[2], q[1]); } };
  for (const P of tl) { prism('redglass', 'trim', P, ZT, ZT - .016);
    const sx = Math.sign(P[0][0]), bar = (y0, y1, x0, x1) => { const q = [[x0, y0], [x1, y0 + .012], [x1, y1 + .012], [x0, y1]].map(([x, y]) => [sx * x, y]); return sx > 0 ? q : q.slice().reverse(); };
    prism('red', 'red', bar(.775, .80, .55, .86), ZT - .016, ZT - .022); prism('red', 'red', bar(.71, .735, .58, .87), ZT - .016, ZT - .022); prism('red', 'red', bar(.65, .67, .61, .875), ZT - .016, ZT - .022); }
  // lower valance: the black diffuser face under the bumper
  quad('base', V3(-.84, .175, ZT + .02), V3(.84, .175, ZT + .02), V3(.84, YB(ZT) + .005, ZT + .02), V3(-.84, YB(ZT) + .005, ZT + .02));
  // plate
  quad('plate', V3(-.26, .52, ZT - .005), V3(.26, .52, ZT - .005), V3(.26, .64, ZT - .005), V3(-.26, .64, ZT - .005));
}
// rear diffuser fins
for (const x of [-.5, -.25, 0, .25, .5]) { const z0 = -1.75, z1 = ZT; for (const s of [1, -1]) { const xx = x + s * .004;
  const P = (z, y) => V3(xx, y, z), b0 = .133, b1 = .19, t1 = YB(z1) - .005; s > 0 ? quad('base', P(z0, b0), P(z1, b1), P(z1, t1), P(z0, b0 + .002)) : quad('base', P(z0, b0), P(z0, b0 + .002), P(z1, t1), P(z1, b1)); } }

/* ---------- mirrors */
function blob(key, cx, cy, cz, rx, ry, rz, n = 14) { const P = (a, b) => V3(cx + rx * Math.sin(a) * Math.cos(b), cy + ry * Math.cos(a), cz + rz * Math.sin(a) * Math.sin(b));
  for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, b0 = j / (n * 2) * Math.PI * 2, b1 = (j + 1) / (n * 2) * Math.PI * 2;
    quad(key, P(a0, b0), P(a0, b1), P(a1, b1), P(a1, b0)); } }
function box(key, x0, y0, z0, x1, y1, z1) { const P = (a, b, c) => V3(a ? x1 : x0, b ? y1 : y0, c ? z1 : z0);
  quad(key, P(0,0,1), P(1,0,1), P(1,1,1), P(0,1,1)); quad(key, P(1,0,0), P(0,0,0), P(0,1,0), P(1,1,0));
  quad(key, P(1,0,1), P(1,0,0), P(1,1,0), P(1,1,1)); quad(key, P(0,0,0), P(0,0,1), P(0,1,1), P(0,1,0));
  quad(key, P(0,1,1), P(1,1,1), P(1,1,0), P(0,1,0)); quad(key, P(0,0,0), P(1,0,0), P(1,0,1), P(0,0,1)); }
for (const s of [1, -1]) { blob('paint', s * 1.08, .875, .655, .115, .05, .068); blob('chrome', s * 1.085, .875, .62, .1, .04, .028);
  const x0 = Math.min(s * .89, s * 1.0), x1 = Math.max(s * .89, s * 1.0); box('paint', x0, .835, .66, x1, .855, .72); }

/* ---------- a simple cabin seen through the glass */
box('base', -.78, .15, -.82, .78, .22, .95);                   // floor
box('base', -.14, .22, -.6, .14, .42, .8);                     // tunnel
box('base', -.85, .22, -.86, .85, 1.0, -.80);                  // bulkhead behind the seats
box('base', -.82, .55, .55, .82, .76, .92);                    // dashboard
for (const s of [1, -1]) { const x = s * .40;
  box('trim', x - .24, .24, -.62, x + .24, .36, -.08);         // seat cushion
  const B = (a, b, c) => V3(x + a, b, c); quad('trim', B(-.24, .36, -.62), B(.24, .36, -.62), B(.24, .95, -.74), B(-.24, .95, -.74));
  quad('trim', B(-.24, .36, -.66), B(-.24, .95, -.78), B(.24, .95, -.78), B(.24, .36, -.66)); }
{ const cx = .40, cy = .74, cz = .48, R = .18, r = .02, N = 24, n = 8;   // steering wheel, driver on the left
  for (let i = 0; i < N; i++) for (let k = 0; k < n; k++) { const T = (a, b) => { const ca = Math.cos(a), sa = Math.sin(a); const rr = R + r * Math.cos(b); return V3(cx + rr * ca, cy + rr * sa * .94, cz + rr * sa * .34 + r * Math.sin(b)); };
    const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI, b0 = k / n * 2 * Math.PI, b1 = (k + 1) / n * 2 * Math.PI; quad('base', T(a0, b0), T(a1, b0), T(a1, b1), T(a0, b1)); } }
// wiper
box('base', -.45, .815, .845, .35, .825, .87);

/* ---------- wheels: tyre, five twin-spoke rim, disc, caliper (built about the origin, axis x, outer face +x) */
function lathe(key, prof, N, place) {       // prof: [[r, x], ...] around the x axis
  for (let k = 0; k < N; k++) { const a0 = k / N * Math.PI * 2, a1 = (k + 1) / N * Math.PI * 2;
    for (let i = 0; i < prof.length - 1; i++) { const [r0, x0] = prof[i], [r1, x1] = prof[i + 1];
      const P = (r, x, a) => place(V3(x, r * Math.cos(a), r * Math.sin(a)));
      quad(key, P(r0, x0, a0), P(r1, x1, a0), P(r1, x1, a1), P(r0, x0, a1)); } } }
function wheel(cx, cy, cz, R, Wd, side) {
  const place = p => V3(cx + side * p.x, cy + p.y, cz + p.z), rr = .2286, h = Wd / 2;
  const flip = side < 0;   // mirrored geometry must reverse winding: lathe handles it by profile order
  const prof = (pts) => flip ? pts.slice().reverse() : pts;
  lathe('tire', prof([[rr + .01, -h * .92], [R - .045, -h], [R - .012, -h * .93], [R, -h * .8], [R, h * .8], [R - .012, h * .93], [R - .045, h], [rr + .01, h * .92]]), 48, place);
  lathe('rim', prof([[rr + .012, h * .95], [rr, h * .97], [rr - .012, h * .9], [rr - .012, -h * .9], [rr + .005, -h * .95]]), 40, place);   // lip and barrel
  lathe('rim', prof([[.055, h * .55], [.07, h * .62], [.0, h * .66]].reverse()), 20, place);                                                   // centre
  lathe('disc', prof([[.19, -h * .1], [.19, h * .25], [.08, h * .25], [.08, -h * .1]].reverse()), 32, place);
  for (let s = 0; s < 5; s++) for (const o of [-.11, .11]) {      // five twin spokes from hub to lip
    const a = s / 5 * Math.PI * 2 + o, b = a + o * .35, w = .016, x0 = h * .62, x1 = h * .86;
    const pts = [[.06, a, x0], [rr - .01, b, x1]];
    const Q = (r, ang, x, d, up) => place(V3(x + up, r * Math.cos(ang) + d * -Math.sin(ang), r * Math.sin(ang) + d * Math.cos(ang)));
    const [[r0, a0, xa], [r1, a1, xb]] = pts, c = [Q(r0, a0, xa, -w, 0), Q(r0, a0, xa, w, 0), Q(r1, a1, xb, w, 0), Q(r1, a1, xb, -w, 0)], cb = [Q(r0, a0, xa, -w, -.03), Q(r0, a0, xa, w, -.03), Q(r1, a1, xb, w, -.03), Q(r1, a1, xb, -w, -.03)];
    const qd = (p, q, r, t) => flip ? quad('rim', p, t, r, q) : quad('rim', p, q, r, t);
    qd(c[0], c[3], c[2], c[1]); qd(c[1], c[2], cb[2], cb[1]); qd(c[3], c[0], cb[0], cb[3]); }
  // caliper over the top-rear of the disc
  for (let k = 0; k < 8; k++) { const a0 = Math.PI * .55 + k * .09, a1 = a0 + .09;
    const P = (r, a, x) => place(V3(x, r * Math.cos(a), r * Math.sin(a) * (cz > 0 ? -1 : -1)));
    const qd = (p, q, r, t) => flip ? quad('caliper', p, t, r, q) : quad('caliper', p, q, r, t);
    qd(P(.205, a0, h * .32), P(.205, a1, h * .32), P(.14, a1, h * .32), P(.14, a0, h * .32));
    qd(P(.205, a1, h * .32), P(.205, a0, h * .32), P(.205, a0, -h * .2), P(.205, a1, -h * .2)); }
}
for (const s of [1, -1]) { wheel(s * .8175, .314, ZF, .314, .245, s); wheel(s * .8475, .329, ZR, .329, .335, s); }

/* ---------- plan taper: the nose comes to a point (corners set back ~0.27 m), the tail corners round off */
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
for (const [key, m] of Object.entries(meshes)) { if (['tire', 'rim', 'disc', 'caliper'].includes(key)) continue;
  for (const p of m.v) { const ax = Math.min(1.1, Math.abs(p.x) / .75); p.z -= .27 * smooth(1.5, ZN, p.z) * ax * ax; p.z += .07 * smooth(-1.85, ZT, p.z) * ax * ax; } }

/* ---------- write OBJ */
let txt = '# Sant\'Agata GP Murcielago LP640, generated by scripts/murcielago_gen.mjs\n', base = 0;
for (const [key, m] of Object.entries(meshes)) {
  txt += `o ${key}\nusemtl ${key}\n`;
  for (const p of m.v) txt += `v ${p.x.toFixed(5)} ${p.y.toFixed(5)} ${p.z.toFixed(5)}\n`;
  for (const f of m.f) txt += `f ${f[0] + base} ${f[1] + base} ${f[2] + base}\n`;
  base += m.v.length;
}
fs.writeFileSync(OUT, txt);
console.log('wrote', OUT, Object.entries(meshes).map(([k, m]) => k + ':' + m.f.length).join(' '));
