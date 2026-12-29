/* 1984 Testarossa: 4485 x 1976 x 1130 mm, wheelbase 2550, tracks 1518/1660, tyres 225/50 and 255/50 R16. */
import { round, rect, circ, V } from './kit.mjs';
import { body, screen, sideGlass, nosePath, tailPath, splitter, P } from './common.mjs';
export default function () {
  const c = body({ id: 'testarossa', name: 'Testarossa', wb: 2.55, zn: 2.22, zt: -2.18, zc: .96, w: [.80,.905,.91,.985,.95], roofY: 1.13, ybN: .20, ybT: .30, bowN: [.16,2.4,.7], bowT: [.04,2.6,.4], yb: .15,
    tf: { R: .318, w: .225, rim: .206, track: 1.518, arch: .352 }, tr: { R: .331, w: .255, rim: .206, track: 1.66, arch: .366 }, wheel: { kind: 'petal', n: 5, w: .055, w1: .085, dish: .24, arch: .01 },
    top: [[-2.18,.875],[-2.05,.895],[-1.5,.93],[-1.15,.985],[-.75,1.075],[-.45,1.118],[-.15,1.13],[.10,1.115],[.22,1.085],[.60,.925],[.96,.785],[1.05,.76],[1.5,.685],[1.9,.60],[2.22,.52]],
    fen: [[-2.18,.86],[-1.7,.885],[-1.27,.885],[-.8,.85],[-.2,.79],[.6,.745],[.96,.735],[1.27,.72],[1.7,.635],[2.22,.505]], lean: .60, belt: .05 });
  screen(c, .94, .24); sideGlass(c, .84, -.72, { cuts: [[-.32,-.40]] }); c.arches({ lip: .005 });
  c.cut('rear', round([[-.01,1.0],[.50,.99],[.46,1.085],[-.01,1.10]], .02), 'glass', { d: .02, wall: 'trim', z: [-1.2,-.5] });
  c.line('side', [[.88,.75],[.90,.55],[.80,.25],[-.28,.25],[-.44,.42],[-.42,.84]], .006);
  /* the long side strakes over the intake that widens towards the rear wheel */
  c.cut('side', round([[.42,.60],[.42,.52],[-.60,.29],[-.84,.29],[-.86,.70],[-.62,.735]], .015), 'grille', { d: .06, wall: 'base' });
  c.cut('side', [[-.9,.155],[.9,.155],[.9,.21],[-.9,.21]], 'trim', { d: 0 }); c.line('top', [[-.01,1.16],[.62,1.12],[.60,2.06],[-.01,2.14]], .007); c.line('top', [[.66,1.52],[.36,1.55],[.36,1.88],[.64,1.84],[.66,1.52]], .007); c.cut('top', rect(-.01,1.12,.50,1.165,.01), 'grille', { d: .01, wall: 'trim' });
  c.cut('top', round([[-.01,-1.22],[.52,-1.22],[.60,-1.98],[-.01,-1.98]], .02), 'grille', { d: .014, wall: 'trim' }); c.line('top', [[-.01,-1.16],[.58,-1.16],[.68,-2.06],[-.01,-2.06]], .007);
  c.cut('front', round([[-.01,.335],[.50,.335],[.50,.455],[-.01,.465]], .01), 'grille', { d: .05, wall: 'base', z: [1.7,3] }); c.cut('front', rect(.52,.34,.79,.445,.008), 'clearglass', { d: .012, wall: 'trim', z: [1.6,3] }); c.cut('front', rect(.54,.35,.665,.435,.006), 'light', { z: [1.6,3] }); c.cut('front', rect(.68,.345,.785,.44,.006), 'orangeglass', { z: [1.6,3] }); c.cut('front', [[-.01,.1],[.95,.1],[.95,.285],[-.01,.285]], 'trim', { d: .012, wall: 'trim', z: [1.6,3] });
  c.cut('rear', round([[-.01,.555],[.91,.555],[.91,.80],[-.01,.80]], .012), 'trim', { d: .035, wall: 'base', z: [-2.6,-1.8] }); c.cut('rear', rect(.42,.60,.86,.765,.01), 'redglass', { d: -.004, z: [-2.6,-1.8] }); c.cut('rear', rect(.70,.61,.85,.755,.006), 'orangeglass', { z: [-2.6,-1.8] }); c.cut('rear', [[-.01,.1],[1,.1],[1,.42],[-.01,.42]], 'trim', { d: .02, wall: 'trim', z: [-2.6,-1.8] }); c.cut('side', rect(1.86,.44,1.95,.475,.006), 'orangeglass', { d: -.004, wall: 'trim' });
  c.carve();
  for (let k = 0; k < 6; k++) { const u = k / 5, y1 = .325 + .39 * u, y0 = .525 + .07 * u, z0 = .40 - .0 * k, z1 = -.88; const X = (z, y) => Math.max(c.sideX(z, y), .88); const n = 10; for (let i = 0; i < n; i++) { const p = t => { const z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; return [z, y, X(z, y)]; }, a = p(i / n), b = p((i + 1) / n), q = (r, dy, dx) => V(r[2] + dx, r[1] + dy, r[0]), h = .012; c.quadM('paint', q(a,-h,.004), q(a,h,.0), q(b,h,.0), q(b,-h,.004)); c.quadM('paint', q(a,h,0), q(a,h,-.05), q(b,h,-.05), q(b,h,0)); c.quadM('paint', q(a,-h,.004), q(b,-h,.004), q(b,-h,-.05), q(a,-h,-.05)); } }
  for (let k = 0; k < 8; k++) P.bar(c, 'trim', tailPath(c, .0, .90), [[-.03,.573 + k * .03],[.0,.573 + k * .03],[.0,.563 + k * .03],[-.03,.563 + k * .03]], { rear: true });
  { const q = (x, y, z) => V(x, y, z); for (const s of [1]) { c.quadM('paint', q(0,.985,-1.36), q(0,.965,-1.78), q(.44,.95,-1.78), q(.40,.97,-1.36)); c.quadM('paint', q(0,.965,-1.78), q(0,.91,-1.80), q(.45,.90,-1.80), q(.44,.95,-1.78)); c.quadM('paint', q(.40,.97,-1.36), q(.44,.95,-1.78), q(.45,.90,-1.80), q(.41,.93,-1.34)); c.quadM('paint', q(0,.985,-1.36), q(.40,.97,-1.36), q(.41,.93,-1.34), q(0,.95,-1.34)); } }
  for (const x of [.50,.60]) P.pipe(c, [x,.33,-2.24], .034); P.box(c, 'plate', 0, .44, -2.195, .255, .54, -2.188); P.mirror(c, [1.0,.93,.52], [.10,.05,.06], { foot: [.80,.90,.62] });
  P.cabin(c, { x: .78, y0: .22, belt: .78, zf: .58, zb: -.55, seat: -.02, head: .96 }); P.wheels(c); return c;
}
