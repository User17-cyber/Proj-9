/* Sant'Agata GP car kit, shared shapes: a body worked out from a few measurements, and glass that follows its pillars. */
import { Car, mono, mix, smooth, round, V } from './kit.mjs';
import * as P from './parts.mjs';
/* o: wb zn zt | w:[nose, front axle, waist, rear axle, tail] half-widths | top: silhouette | fen: crest of the wings and shoulders | zc: base of the windscreen */
export function body(o) {
  const zf = o.wb / 2, zr = -zf, [wn, wf, wm, wr, wt] = o.w, top = mono(o.top), fen = mono(o.fen), zc = o.zc;
  const YH = z => { const d = top(z) - fen(z), t = smooth(.03, .16, d); return fen(z) + mix(.5 * Math.max(-.12, d), o.belt || .045, t); };
  return new Car({ YB: [[o.zt, o.ybT || .23], [o.zt + .3, .17], [zr, o.yb || .125], [zf, o.yb || .12], [o.zn, o.ybN || .13]], YC: [[o.zt, .60], [zr, .56], [0, .47], [zf, .50], [o.zn, .36]],
    W: [[o.zt, wt], [o.zt + .16, mix(wt, wr, .55)], [zr - .42, wr - .012], [zr, wr], [zr + .48, wr - .02], [zr + .95, wm], [zf - .62, wm], [zf - .4, wf - .012], [zf, wf], [zf + .42, wf - .02], [mix(zf, o.zn, .75), mix(wf, wn, .45)], [o.zn, wn]],
    YS: fen, YH, YT: top, DS: [[o.zt, .05], [zr, .085], [zr + .7, .035], [zf - .65, .035], [zf, .085], [o.zn, .09]], DH: [[o.zt, .20], [zr, .24], [zr + .62, .11], [zc - .12, .09], [zc + .12, .20], [zf + .1, .30], [o.zn, .24]],
    CR: [[o.zt, .02], [-1.2, .035], [0, .04], [zc, .02], [o.zn, .02]], cowl: .24, tuck: .08, sill: .015, sillH: .07, lean: .5, rn: .035, rt: .035, roofY: 1.1, roofK: .35, bowN: [.24, 2.3, .85], bowT: [.10, 2.6, .6], ...o }).loft();
}
const edge = (c, z) => c.ctrl(z)[6];
/* windscreen (or rear window) following the pillars between two stations; e: how far inside them, dy lifts the lower edge */
export function screen(c, z0, z1, o = {}) { const n = 9, R = []; for (let i = 0; i <= n; i++) { const z = mix(z0, z1, i / n), p = edge(c, z); R.push([p.x - (o.m || .03), p.y + (i === 0 ? (o.dy || .012) : 0)]); } const [a, b] = [c.f.YT(z0), c.f.YT(z1)], Q = [[-.01, Math.max(a, R[0][1])], ...R, [-.01, b]]; const lo = Math.min(z0, z1) - .05, hi = Math.max(z0, z1) + .05; c.glass(z0 > z1 ? 'front' : 'rear', round(Q, Q.map((_, i) => i === 1 || i === Q.length - 2 ? (o.r || .05) : 0)), { z: [lo - (o.pad || 0), hi + (o.pad || 0)], e: o.e || .014 }); }
/* side window between the belt and the roof rail. cuts: z of dark pillars; r0/r1 pinch the front/rear corners */
export function sideGlass(c, z0, z1, o = {}) { const n = 14, lo = [], hi = [], g = o.gap || .02, G = o.top || .022; for (let i = 0; i <= n; i++) { const z = mix(z0, z1, i / n), a = c.f.YH(z) + g + (o.rise ? o.rise * smooth(.6, 1, i / n) : 0), b = edge(c, z).y - G; lo.push([z, a]); if (b > a + .004) hi.push([z, b]); } hi.reverse(); let Q = [...lo.filter(p => hi.length && p[0] <= hi[hi.length - 1][0] + .06 && p[0] >= hi[0][0] - (o.tail || .02)), ...hi]; c.glass('side', Q, { z: [z1 - .15, z0 + .15], e: o.e || .012 }); for (const [a, b, w] of o.cuts || []) c.line('side', [[a, 0.4], [b, 1.9]], w || .03, { key: 'trim', d: -.002, z: [z1 - .15, z0 + .15], on: 'glass' }); }
/* paths round the nose and tail, following the body's own plan */
export const nosePath = (c, dz = 0, x1 = .9, n = 9, z = c.s.zn) => Array.from({ length: n + 1 }, (_, i) => { const x = x1 * i / n; return [x, c.bow(x, z) + dz]; });
export const tailPath = (c, dz = 0, x1 = .9, n = 9, z = c.s.zt) => Array.from({ length: n + 1 }, (_, i) => { const x = x1 * i / n; return [x, c.bow(x, z) - dz]; });
export const splitter = (c, y, o = {}) => P.bar(c, o.key || 'trim', nosePath(c, o.dz || 0, o.x || c.s.w[0], 9), [[-(o.in || .25), y + .02], [-.01, y + .02], [o.out || .05, y + .008], [o.out || .05, y - .006], [-(o.in || .25), y - .008]].reverse());
export const skirt = (c, y0, y1, z0, z1, o = {}) => { c.cut('side', [[z0, y0], [z1, y0], [z1, y1], [z0, y1 + (o.rise || 0)]], o.key || 'trim', { d: o.d == null ? -.012 : o.d, wall: o.key || 'trim' }); };
export function diffuser(c, o = {}) { const z = c.s.zt, y0 = o.y0 || .16, y1 = o.y1 || .34, x = o.x || .62, n = o.fins || 3; c.cut('rear', round([[-.01, y0 - .1], [x + .1, y0 - .1], [x, y1], [-.01, y1]], [0, 0, .03, 0]), o.key || 'trim', { d: .10, wall: 'trim', z: [z - .3, z + .5] }); for (let k = 0; k < n; k++) { const X = x * (k + (o.mid ? 0 : .5)) / n; P.box(c, 'trim', X - .006, Math.max(y0, c.f.YB(z) + .004), c.bow(X, z) + .012, X + .006, y1, z + .3); } }
export const lampBox = (c, p, poly, o = {}) => { c.cut(p, poly, 'trim', { d: o.d || .02, wall: 'trim', z: o.z }); };
export { P };
