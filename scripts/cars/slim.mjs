/* Readies a car built into dist/newcars for the game: node scripts/cars/slim.mjs <id> writes models/<id>.js.
   Corners at one position are stored once and the empty UVs are left out (uo:-1, the loader fills them in). Shading
   normals for paint and glass are baked (the game works out the other parts'): where a panel lies on the body it takes them from the smooth body before anything was cut out of it,
   since normals worked out from the slivers beside an opening leave flat patches in the paint. */
import fs from 'fs';
import { Car } from './kit.mjs';
const id = process.argv[2], root = new URL('../../', import.meta.url).pathname, src = fs.readFileSync(`${root}dist/newcars/${id}.js`, 'utf8');
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b) || 1))));
/* each corner's normal: the faces round its position within `deg` of its own, weighted by their angle there */
function crease(pts, tri, key, deg) {
  const cs = Math.cos(deg * Math.PI / 180), F = [], W = [], at = new Map();
  tri.forEach((t, k) => { const [a, b, c] = t.map(i => pts[i]); F.push(unit(cross(sub(b, a), sub(c, a)))); W.push([ang(sub(b, a), sub(c, a)), ang(sub(a, b), sub(c, b)), ang(sub(a, c), sub(b, c))]); t.forEach((i, j) => { const q = key(i); if (!at.has(q)) at.set(q, []); at.get(q).push([k, j]); }); });
  return tri.map((t, k) => t.map(i => { const s = [0, 0, 0]; for (const [q, j] of at.get(key(i))) if (dot(F[q], F[k]) >= cs) for (let a = 0; a < 3; a++) s[a] += F[q][a] * W[q][j]; if (pts[i][0] === 0) s[0] = 0; return len(s) ? unit(s) : F[k]; }));
}
let loft; const carve = Car.prototype.carve; Car.prototype.carve = function () { loft = loft || this.faces.map(t => t.map(p => [Math.abs(p.x) < 1e-6 ? 0 : p.x, p.y, p.z])); return carve.call(this); };
(await import(`./${id}.mjs`)).default();
const LP = loft.flat(), LT = loft.map((_, i) => [i * 3, i * 3 + 1, i * 3 + 2]), LK = LP.map(p => p.map(v => Math.round(v * 2e4)).join()), LN = crease(LP, LT, i => LK[i], 40), G = .04, grid = new Map();
loft.forEach((t, k) => { const lo = [0, 1, 2].map(a => Math.floor((Math.min(t[0][a], t[1][a], t[2][a]) - .01) / G)), hi = [0, 1, 2].map(a => Math.floor((Math.max(t[0][a], t[1][a], t[2][a]) + .01) / G)); for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const q = x + ',' + y + ',' + z; if (!grid.has(q)) grid.set(q, []); grid.get(q).push(k); } });
/* the smooth body's normal at p, if p lies on it (within r) and the face there looks the same way as n */
function body(p, n, r) {
  const s = p[0] < 0 ? -1 : 1, q = [p[0] * s, p[1], p[2]], m = [n[0] * s, n[1], n[2]]; let best = r, out = null;
  for (const k of grid.get(q.map(v => Math.floor(v / G)).join()) || []) {
    const [a, b, c] = loft[k], u = sub(b, a), v = sub(c, a), w = sub(q, a), N = cross(u, v), nn = dot(N, N); if (nn < 1e-18) continue; const d = Math.abs(dot(w, N)) / Math.sqrt(nn), g = dot(cross(u, w), N) / nn, h = dot(cross(w, v), N) / nn, e = 1 - g - h, over = Math.max(0, -g, -h, -e) * Math.sqrt(Math.sqrt(nn)), D = d + over;
    if (D >= best) continue; const L = unit([0, 1, 2].map(i => LN[k][0][i] * e + LN[k][1][i] * h + LN[k][2][i] * g)); if (dot(L, m) < .82) continue; best = D; out = [L[0] * s, L[1], L[2]];
  } return out;
}
const raw = Buffer.from(src.match(/data:"([^"]+)"/)[1], 'base64'), hl = raw.readUInt32LE(0), h = JSON.parse(raw.subarray(4, 4 + hl)), base = 4 + hl + (4 - hl % 4) % 4, B = Uint8Array.from(raw).buffer;
const chunks = []; let off = 0; const push = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4, at = off; chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; return at; };
let hit = 0, all = 0; const parts = h.parts.map(p => {
  const P = new Int16Array(B, base + p.po, p.n * 3), I = p.big ? new Uint32Array(B, base + p.io, p.tris * 3) : new Uint16Array(B, base + p.io, p.tris * 3), seen = new Map(), to = [], at = [], pts = [];
  for (let i = 0; i < p.n; i++) { const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], k = q.join(); if (!seen.has(k)) { seen.set(k, at.length); at.push(q); pts.push(q.map((v, a) => { const x = (v + 32768) / 65535 * (p.mx[a] - p.mn[a]) + p.mn[a]; return a === 0 && Math.abs(x) < 4e-5 ? 0 : x; })); } to.push(seen.get(k)); }
  const T = []; for (let t = 0; t < I.length; t += 3) { const f = [to[I[t]], to[I[t + 1]], to[I[t + 2]]]; if (f[0] !== f[1] && f[1] !== f[2] && f[0] !== f[2]) T.push(f); }
  const skin = p.group === 'body' && (p.key === 'paint' || p.key === 'glass'), N = crease(pts, T, i => i, 40);
  if (!skin) { const S = pts.map(() => [0, 0, 0]); T.forEach((t, k) => t.forEach((i, j) => { for (let a = 0; a < 3; a++) S[i][a] += N[k][j][a]; })); const big = pts.length > 65535; return { ...p, nt: undefined, n16: undefined, n: pts.length, tris: T.length, big, po: push(Int16Array.from(at.flat())), no: push(Int8Array.from(S.flatMap(n => unit(n).map(x => Math.round(x * 127))))), uo: -1, io: push(big ? Uint32Array.from(T.flat()) : Uint16Array.from(T.flat())) }; }
  const r = p.key === 'glass' ? .009 : .0012, own = pts.map(() => []), pos = [], nor = [], idx = [];
  T.forEach((t, k) => { const f = unit(cross(sub(pts[t[1]], pts[t[0]]), sub(pts[t[2]], pts[t[0]]))); t.forEach((i, j) => { let n = N[k][j]; all++; const b = body(pts[i], f, r); if (b) { n = b; hit++; }
    let v = own[i].find(o => dot(o.n, n) > .9945); if (!v) { v = { n, at: pos.length / 3 }; own[i].push(v); pos.push(...at[i]); nor.push(...n.map(x => Math.round(x * 32767))); } idx.push(v.at); }); });
  const n = pos.length / 3, big = n > 65535; return { ...p, nt: 1, n16: 1, n, tris: T.length, big, po: push(Int16Array.from(pos)), no: push(Int16Array.from(nor)), uo: -1, io: push(big ? Uint32Array.from(idx) : Uint16Array.from(idx)) };
});
const hj = Buffer.from(JSON.stringify({ ...h, parts })), size = Buffer.alloc(4); size.writeUInt32LE(hj.length); const out = Buffer.concat([size, hj, Buffer.alloc((4 - hj.length % 4) % 4), ...chunks]);
const text = `MODELS["${id}"]={tex:{},data:"${out.toString('base64')}"};\n`; fs.writeFileSync(`${root}models/${id}.js`, text); console.log(id, parts.reduce((s, p) => s + p.n, 0), 'points', parts.reduce((s, p) => s + p.tris, 0), 'triangles', (hit / all * 100).toFixed(1) + '% of paint and glass shaded from the body', (text.length / 1e6).toFixed(2), 'MB');
