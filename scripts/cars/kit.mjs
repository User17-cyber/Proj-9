/* Sant'Agata GP car kit: turns one car's measurements into a model. The body is one surface, drawn as cross-sections
   along the car from a few tables (width, sill, crease, shoulder, belt line, roof line). Everything on it (glass, lamps,
   grilles, wheel arches, panel gaps) is an outline seen from the side, front, rear or top, cut exactly into that surface
   and, where asked, sunk into it with walls. Only the right half (x>=0) is built and then mirrored.
   Metres; nose at +z, y up, origin on the ground midway between the axles. Names of the parts are the game's material keys. */
import * as THREE from '/Users/ryanmcdonald/.claude/skills/car-model-import/scripts/node_modules/three/build/three.module.js';
import fs from 'fs';
export const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
export function mono(tab) {            // monotone cubic through [z,value] pairs: never bulges past a measured point
  if (typeof tab === 'number') return () => tab; if (typeof tab === 'function') return tab;
  tab = tab.slice().sort((a, b) => a[0] - b[0]); const n = tab.length, X = tab.map(t => t[0]), Y = tab.map(t => t[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = X[i] - X[i - 1], b = X[i + 1] - X[i], w1 = 2 * b + a, w2 = b + 2 * a; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return z => { if (z <= X[0]) return Y[0]; if (z >= X[n - 1]) return Y[n - 1]; let i = 0; while (z > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (z - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
/* ---- outlines */
export const circ = (cx, cy, r, n = 28, ry = r) => Array.from({ length: n }, (_, k) => [cx + r * Math.cos(k / n * 2 * Math.PI), cy + ry * Math.sin(k / n * 2 * Math.PI)]);
export const rect = (x0, y0, x1, y1, r = 0) => round([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
export function round(P, r, n = 4) {   // rounds each corner; r may be a list
  if (!r) return P; const o = []; P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], R = Array.isArray(r) ? r[i] : r; if (!R) return o.push(p);
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), c = Math.min(R, la * .48, lb * .48), A = [p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la], B = [p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb];
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; o.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } }); return o;
}
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export function shrink(P, e) {         // the same outline, e further in
  if (area(P) < 0) P = P.slice().reverse(); const n = P.length, L = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; return [nx, ny, nx * p[0] + ny * p[1] + e]; });
  return P.map((p, i) => { const a = L[(i + n - 1) % n], b = L[i], d = a[0] * b[1] - a[1] * b[0]; if (Math.abs(d) < .02) return [p[0] + b[0] * e, p[1] + b[1] * e]; return [(a[2] * b[1] - a[1] * b[2]) / d, (a[0] * b[2] - a[2] * b[0]) / d]; });
}
function convexParts(P) {              // [{pts, edge:[is it on the outline?]}], counter-clockwise
  if (area(P) < 0) P = P.slice().reverse(); const n = P.length; let ok = true;
  for (let i = 0; i < n && ok; i++) { const a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-9) ok = false; }
  if (ok) return [{ pts: P, edge: P.map(() => true) }];
  return THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), []).map(t => { let T = t; if (area(t.map(i => P[i])) < 0) T = [t[0], t[2], t[1]]; return { pts: T.map(i => P[i]), edge: T.map((i, k) => { const j = T[(k + 1) % 3]; return (i + 1) % n === j; }) }; });
}
const V = (x, y, z) => ({ x, y, z });
const PROJ = { side: { uv: p => [p.z, p.y], n: n => n.x > .22, d: [-1, 0, 0] }, front: { uv: p => [p.x, p.y], n: n => n.z > .16, d: [0, 0, -1] }, rear: { uv: p => [p.x, p.y], n: n => n.z < -.16, d: [0, 0, 1] },
  top: { uv: p => [p.x, p.z], n: n => n.y > .3, d: [0, -1, 0] }, bottom: { uv: p => [p.x, p.z], n: n => n.y < -.3, d: [0, 1, 0] } };

export class Car {
  constructor(s) {
    this.s = s; this.meshes = {}; this.feats = []; const f = this.f = {}; for (const k of ['W', 'YB', 'YC', 'YS', 'DS', 'YH', 'DH', 'YT', 'XR', 'CR', 'SB', 'SS', 'SC']) if (s[k] != null) f[k] = mono(s[k]);
    this.zf = s.wb / 2; this.zr = -s.wb / 2; this.group = null; this._sec = new Map();
  }
  /* ---- mesh store; add* mirrors everything given for the right side */
  tri(key, a, b, c) { const m = this.meshes[key] || (this.meshes[key] = { v: [], f: [] }); const n = m.v.length; m.v.push(a, b, c); m.f.push([n + 1, n + 2, n + 3]); }
  quad(key, a, b, c, d) { this.tri(key, a, b, c); this.tri(key, a, c, d); }
  triM(key, a, b, c) { this.tri(key, a, b, c); const m = p => V(-p.x, p.y, p.z); this.tri(key, m(a), m(c), m(b)); }
  quadM(key, a, b, c, d) { this.triM(key, a, b, c); this.triM(key, a, c, d); }

  /* ---- one cross-section: points from bottom centre to top centre */
  ctrl(z) {
    const f = this.f, s = this.s, w = f.W(z), yb = f.YB(z), ys = f.YS(z), yh = f.YH(z), xb = w - f.DH(z), yt = f.YT(z), roof = s.roofY, h = Math.max(0, yt - yh), m = smooth(.015, s.cowl || .11, h);
    const lean = (s.lean != null ? s.lean : .35), xc = f.XR ? f.XR(z) : Math.max(.2, xb - lean * h - .01), cr = f.CR ? f.CR(z) : .03;
    const x6 = mix(xb * .55, xc, m), y6 = mix(yh + h * .8, yt - cr, m), sb = f.SB ? f.SB(z) : mix(.25, 1, m), ss = f.SS ? f.SS(z) : 0;
    return [{ x: 0, y: yb, h: 1 }, { x: w - (s.tuck || .09), y: yb, k: .3 }, { x: w - (s.sill || .02), y: yb + (s.sillH || .08), k: 0 }, { x: w, y: f.YC(z), k: f.SC ? f.SC(z) : 0 }, { x: w - f.DS(z), y: ys, k: ss }, { x: xb, y: yh, k: sb }, { x: x6, y: y6, k: mix(0, s.roofK == null ? .35 : s.roofK, m) }, { x: 0, y: yt, h: -1 }];
  }
  section(z) {
    const C = this.ctrl(z), n = C.length, SEG = this.SEG, u = (a, b) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l, l }; }, out = [];
    const tin = [], tout = []; for (let i = 0; i < n; i++) { const p = C[i]; if (p.h) { tin[i] = tout[i] = { x: p.h, y: 0 }; continue; } const a = u(C[i - 1], p), b = u(p, C[i + 1]), wa = b.l / (a.l + b.l), T = u({ x: 0, y: 0 }, { x: a.x * wa + b.x * (1 - wa), y: a.y * wa + b.y * (1 - wa) });
      tin[i] = { x: mix(T.x, a.x, p.k), y: mix(T.y, a.y, p.k) }; tout[i] = { x: mix(T.x, b.x, p.k), y: mix(T.y, b.y, p.k) }; }
    for (let s = 0; s < n - 1; s++) { const a = C[s], b = C[s + 1], l = Math.hypot(b.x - a.x, b.y - a.y); for (let k = 0; k < SEG[s]; k++) { const t = k / SEG[s], t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = (t3 - 2 * t2 + t) * l, D = -2 * t3 + 3 * t2, E = (t3 - t2) * l;
      out.push([Math.max(0, A * a.x + B * tout[s].x + D * b.x + E * tin[s + 1].x), A * a.y + B * tout[s].y + D * b.y + E * tin[s + 1].y]); } }
    out.push([C[n - 1].x, C[n - 1].y]); return out;
  }
  bow(x, z) { const s = this.s, w = this.f.W(0) || 1, a = Math.min(1.1, Math.abs(x) / w), N = s.bowN || [.1, 2.4, .7], T = s.bowT || [.06, 2.6, .5]; return z - N[0] * Math.pow(a, N[1]) * smooth(s.zn - N[2], s.zn, z) + T[0] * Math.pow(a, T[1]) * smooth(s.zt + T[2], s.zt, z); }
  loft() {
    const s = this.s, N = s.nst || 170; this.SEG = s.seg || [4, 2, 4, 6, 4, 8, 9]; const COLS = this.SEG.reduce((a, b) => a + b, 0), zs = [], rn = s.rn || .05, rt = s.rt || .05, K = 7;
    for (let k = 0; k <= K; k++) zs.push(s.zt + rt * (1 - Math.cos(k / K * Math.PI / 2))); for (let i = 1; i < N; i++) zs.push(mix(s.zt + rt, s.zn - rn, i / N)); for (let k = 0; k <= K; k++) zs.push(s.zn - rn + rn * Math.sin(k / K * Math.PI / 2));
    const G = zs.map(z => { let P = this.section(z); const r = z > 0 ? rn : rt, e = z > 0 ? s.zn - z : z - s.zt; if (e < r) { const d = r - Math.sqrt(Math.max(0, r * r - (r - e) * (r - e))), ys = P.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), my = (lo + hi) / 2, w = Math.max(...P.map(p => p[0])), fx = Math.max(0, w - d) / w, fy = Math.max(.02, (hi - lo) / 2 - d) / ((hi - lo) / 2); P = P.map(([x, y]) => [x * fx, my + (y - my) * fy]); }
      return P.map(([x, y]) => V(x, y, this.bow(x, z))); });
    this.G = G; const F = []; for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < COLS; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1]; F.push([a, d, c], [a, c, b]); }
    for (const [i, dir] of [[0, -1], [G.length - 1, 1]]) { const R = G[i], z = zs[i], X = 10, P = (j, k) => V(R[j].x * k / X, R[j].y, this.bow(R[j].x * k / X, z)); for (let j = 0; j < COLS; j++) for (let k = 0; k < X; k++) { const a = P(j, k), b = P(j, k + 1), c = P(j + 1, k + 1), d = P(j + 1, k); dir > 0 ? F.push([a, b, c], [a, c, d]) : F.push([a, c, b], [a, d, c]); } }
    this.faces = F; return this;
  }
  /* ---- outlines cut into the body. o: {d: how deep, wall: key of the walls, z:[from,to], x:[from,to]}; key null = a hole */
  cut(p, poly, key, o = {}) { const parts = convexParts(poly); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const q of poly) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); e = Math.max(e, q[1]); } this.feats.push({ p: PROJ[p], parts, key, o, bb: [a, b, c, e] }); return this; }
  line(p, pts, w = .006, o = {}) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, h = w / 2; this.cut(p, [[a[0] - ux * h + uy * h, a[1] - uy * h - ux * h], [b[0] + ux * h + uy * h, b[1] + uy * h - ux * h], [b[0] + ux * h - uy * h, b[1] + uy * h + ux * h], [a[0] - ux * h - uy * h, a[1] - uy * h + ux * h]], o.key || 'base', { d: .004, ...o }); } return this; }
  glass(p, poly, o = {}) { this.cut(p, poly, o.rim || 'trim', { ...o, d: 0 }); return this.cut(p, shrink(poly, o.e || .014), 'glass', { ...o, d: o.d == null ? .006 : o.d, wall: 'trim' }); }
  arches(o = {}) { const s = this.s; for (const [z, t] of [[this.zf, s.tf], [this.zr, s.tr]]) { const R = t.arch || t.R + .045, yb = this.f.YB(z), y = t.R, h = Math.sqrt(Math.max(.01, R * R - (y - yb) * (y - yb))), a0 = Math.asin((yb - .03 - y) / R), P = []; for (let k = 0; k <= 40; k++) { const a = a0 + (Math.PI - 2 * a0) * k / 40; P.push([z + R * Math.cos(a), y + R * Math.sin(a)]); }
      this.cut('side', P, 'base', { d: .34, wall: 'base', x: [.45, 9] }); this.cut('bottom', [[t.track / 2 - t.w / 2 - .04, z - h], [2, z - h], [2, z + h], [t.track / 2 - t.w / 2 - .04, z + h]], null); if (o.lip) this.lip(z, y, R, o.lip, o.key || 'paint'); } return this; }
  lip(z, y, R, w, key) { const f = this.f, N = 36, a0 = -.25, pr = []; for (let k = 0; k <= N; k++) { const a = a0 + (Math.PI - 2 * a0) * k / N; pr.push(a); } const X = (zz, yy) => this.sideX(zz, yy);
    for (let k = 0; k < N; k++) { const P = (a, r, dx) => { const zz = z + r * Math.cos(a), yy = y + r * Math.sin(a); return V(X(zz, Math.max(yy, f.YB(zz) + .05)) + dx, yy, zz); }, [a, b] = [pr[k], pr[k + 1]]; const A = [P(a, R - .002, -.03), P(a, R - .002, w), P(a, R + w * 1.2, w * .9), P(a, R + w * 3.4, -.002)], B = [P(b, R - .002, -.03), P(b, R - .002, w), P(b, R + w * 1.2, w * .9), P(b, R + w * 3.4, -.002)]; for (let q = 0; q < 3; q++) this.quadM(key, A[q], A[q + 1], B[q + 1], B[q]); } }
  sec(z) { const k = Math.round(z * 500); if (!this._sec.has(k)) this._sec.set(k, this.section(k / 500)); return this._sec.get(k); }
  sideX(z, y) { const P = this.sec(z); let best = 0; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) best = Math.max(best, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return best || this.f.W(z); }
  topY(x, z) { const P = this.sec(z); x = Math.abs(x); for (let i = P.length - 1; i > 0; i--) { const [a, b] = [P[i - 1], P[i]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return this.f.YS(z); }
  carve() {
    const side = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), I = (A, B, t) => V(mix(A.x, B.x, t), mix(A.y, B.y, t), mix(A.z, B.z, t));
    const clip = (P, uv, a, b, sg) => { const o = []; for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length], x = side(a, b, uv(A)) * sg, y = side(a, b, uv(B)) * sg; if (x >= 0) o.push(A); if ((x > 0 && y < 0) || (x < 0 && y > 0)) o.push(I(A, B, x / (x - y))); } return o; };
    const big = (P, uv) => { let s = 0; for (let k = 0; k < P.length; k++) { const a = uv(P[k]), b = uv(P[(k + 1) % P.length]); s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) > 2e-9; };
    for (const T of this.faces) { const [a, b, c] = T, ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z, n = V(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), l = Math.hypot(n.x, n.y, n.z); if (l < 1e-12) continue; n.x /= l; n.y /= l; n.z /= l; const cz = (a.z + b.z + c.z) / 3, cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3;
      let L = [{ P: T, key: this.s.lower && cy < this.s.lower(cz) ? 'trim' : 'paint', o: [0, 0, 0] }];
      for (const F of this.feats) { if (!F.p.n(n) || (F.o.z && (cz < F.o.z[0] || cz > F.o.z[1])) || (F.o.x && (cx < F.o.x[0] || cx > F.o.x[1]))) continue; const uv = F.p.uv, q = T.map(uv); if (Math.max(q[0][0], q[1][0], q[2][0]) < F.bb[0] || Math.min(q[0][0], q[1][0], q[2][0]) > F.bb[1] || Math.max(q[0][1], q[1][1], q[2][1]) < F.bb[2] || Math.min(q[0][1], q[1][1], q[2][1]) > F.bb[3]) continue;
        const next = []; for (const pc of L) { if (F.o.on && pc.key !== F.o.on) { next.push(pc); continue; } let out = [pc]; for (const C of F.parts) { const keep = []; for (const r0 of out) { let rest = r0.P; const E = C.pts; for (let k = 0; k < E.length && rest.length >= 3; k++) { const p = E[k], r = E[(k + 1) % E.length], o = clip(rest, uv, p, r, -1); if (o.length >= 3 && big(o, uv)) keep.push({ ...r0, P: o }); rest = clip(rest, uv, p, r, 1); }
              if (rest.length < 3 || !big(rest, uv)) continue; const d = F.o.d || 0, D = F.p.d, no = [r0.o[0] + D[0] * d, r0.o[1] + D[1] * d, r0.o[2] + D[2] * d];
              if (d && F.o.wall && r0.key) for (let k = 0; k < rest.length; k++) { const A = rest[k], B = rest[(k + 1) % rest.length], qa = uv(A), qb = uv(B); if (!E.some((p, e) => C.edge[e] && Math.abs(side(p, E[(e + 1) % E.length], qa)) < 1e-8 && Math.abs(side(p, E[(e + 1) % E.length], qb)) < 1e-8)) continue; const m = (v, o) => V(v.x + o[0], v.y + o[1], v.z + o[2]); this.quadM(F.o.wall, m(A, r0.o), m(B, r0.o), m(B, no), m(A, no)); }
              if (F.key !== null) next.push({ P: rest, key: F.key || r0.key, o: no }); } out = keep; } next.push(...out); } L = next; }
      for (const { P, key, o } of L) { const Q = P.map(p => V(Math.max(0, p.x + o[0]), p.y + o[1], p.z + o[2])); for (let k = 1; k < Q.length - 1; k++) this.triM(key, Q[0], Q[k], Q[k + 1]); } }
    return this;
  }
  write(out) {
    let t = `# ${this.s.name}, generated by scripts/cars\n`, b = 0; for (const [k, m] of Object.entries(this.meshes)) { t += `o ${k}\nusemtl ${k}\n` + m.v.map(p => `v ${p.x.toFixed(5)} ${p.y.toFixed(5)} ${p.z.toFixed(5)}`).join('\n') + '\n' + m.f.map(f => `f ${f[0] + b} ${f[1] + b} ${f[2] + b}`).join('\n') + '\n'; b += m.v.length; }
    fs.writeFileSync(out, t); console.log(this.s.id, Object.entries(this.meshes).map(([k, m]) => k + ':' + m.f.length).join(' '));
  }
}
export { V, mix, THREE };
