/* Frame cost on one circuit, the same frames every run: seeded rivals and scenery, a fixed 1/60 s step, the player's car
   steered along the racing line by the game's own controls. Resolution is held still, so two builds draw the same pixels.
   ARGS: track, gfx, car, warm (frames before measuring), frames, live (seconds of the game's own loop, resolution on Auto; run with --vsync) */
const A = Object.assign({ track: 'ring', gfx: 'cinematic', car: null, warm: 120, frames: 300, live: 15, seed: 7, pr: 2 }, ARGS);
const nap = t => new Promise(r => setTimeout(r, t));
{ let s = A.seed >>> 0; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
drs.on = false; if (state.gfx !== A.gfx) applyGfx(A.gfx); renderer.setPixelRatio(A.pr); resize();
state.damage = false; state.mode = 'track'; state.track = A.track;
if (A.car) { econ.cars[A.car] = 1; state.carIdx = CARS.findIndex(c => c.id === A.car); state.paint = 0; }
startRace();
while (WARM.busy || !$('#loading').hidden) await nap(50);
state.screen = 'bench'; WARM.busy = true;      // the game's own loop idles (WARM.busy also stops it drawing); frames are stepped below
const gl = renderer.getContext(), px = new Uint8Array(4), L = racingLine(), v = player.veh, info = renderer.info;
info.autoReset = false;
const prof = aiProfile(v.car, .9);
/* what each kind of pass costs: renders are told apart by their target and camera */
const passes = {}; let tag = 'main';
const add = (k, c, t, ms) => { const p = passes[k] || (passes[k] = { n: 0, calls: 0, tris: 0, ms: 0 }); p.n++; p.calls += c; p.tris += t; p.ms += ms; };
let rec = false, depth = 0;
const rr = renderer.render, sr = renderer.shadowMap.render;
let shC = 0, shT = 0, shMs = 0;
renderer.shadowMap.render = function () { const c = info.render.calls, t = info.render.triangles, a = performance.now(); sr.apply(this, arguments); const ms = performance.now() - a, dc = info.render.calls - c; shC += dc; shT += info.render.triangles - t; shMs += ms; if (rec && dc) add('shadows', dc, info.render.triangles - t, ms); };
renderer.render = function (s, cam) {
  const c = info.render.calls, t = info.render.triangles, a = performance.now(), c0 = shC, t0 = shT, m0 = shMs, top = depth++ === 0; rr.apply(this, arguments); depth--;
  if (rec && top) { const rt = renderer.getRenderTarget(); const k = s !== scene ? 'post' : cam === camera ? 'main' : rt && rt.isWebGLCubeRenderTarget ? 'cube' : 'mirror'; add(k, info.render.calls - c - (shC - c0), info.render.triangles - t - (shT - t0), performance.now() - a - (shMs - m0)); } };
function drive() {
  const n = track.n, look = Math.max(4, Math.round((6 + v.speed * .28) / track.ds)), i = game.idx, j = (i + look) % n;
  const tx = track.pts[j].x + track.right[j].x * L.off[j], tz = track.pts[j].z + track.right[j].z * L.off[j];
  let e = Math.atan2(tx - v.x, tz - v.z) - v.yaw; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
  const lim = Math.min(prof[i] * .92, A.vmax || 1e9);
  keys.KeyW = v.speed < lim; keys.KeyS = v.speed > lim + 2; keys.KeyA = e > .02; keys.KeyD = e < -.02; }
let clock = performance.now(); const realNow = performance.now.bind(performance);
const step = () => { drive(); state.screen = 'race'; updateRace(1 / 60); const u = sky.material.uniforms; u.lin.value = state.post && composer ? 1 : 0; u.time.value += 1 / 60; sky.position.copy(camera.position); const m = realNow(); if (state.post && composer) composer.render(); else renderer.render(scene, camera); state.screen = 'bench'; return m; };
for (let i = 0; i < A.warm; i++) { info.reset(); step(); if (i % 30 === 0) await nap(0); }
gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
/* 1. each frame finished before the next starts: CPU and GPU together */
const total = [], cpu = [], logic = [], calls = [], tris = []; rec = true; const path0 = game.idx;
for (let i = 0; i < A.frames; i++) { info.reset(); const a = realNow(), m = step(), b = realNow(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = realNow(); total.push(c - a); cpu.push(b - a); logic.push(m - a); calls.push(info.render.calls); tris.push(info.render.triangles); if (i % 60 === 59) await nap(0); }
rec = false;
if (A.shot) { await new Promise(r => requestAnimationFrame(r)); step(); await shot(A.shot); }
/* 2. the game's own loop, as it is played: Auto resolution, frames when the display asks for them */
const raf = [], prs = []; if (A.live) {
  const ur = updateRace; updateRace = function () { drive(); return ur.apply(this, arguments); };
  drs.on = true; drs.scale = renderer.getPixelRatio(); drs.cool = 0; info.autoReset = true; state.screen = 'race'; last = realNow(); WARM.busy = false;
  const t0 = realNow(); let lastT = 0;
  while (realNow() - t0 < A.live * 1000) { const t = await new Promise(r => requestAnimationFrame(r)); if (lastT && t - t0 > 5000) { raf.push(t - lastT); prs.push(renderer.getPixelRatio()); } lastT = t; }   // the first 5 s: resolution settles
  WARM.busy = true; state.screen = 'bench'; }
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2); }, avg = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), sum = a => ({ avg: avg(a), p50: q(a, .5), p95: q(a, .95), p99: q(a, .99), max: q(a, 1) });
const P = {}; for (const k in passes) { const p = passes[k]; P[k] = { perFrame: +(p.n / A.frames).toFixed(2), calls: Math.round(p.calls / A.frames), ktris: Math.round(p.tris / A.frames / 1000), ms: +(p.ms / A.frames).toFixed(2) }; }
let obj = 0, vis = 0; scene.traverse(o => { obj++; if (o.isMesh && o.visible) vis++; });
return { version: ($('#loadVersion') || {}).textContent, track: A.track, gfx: state.gfx, car: v.car.id, buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight], gpu: (() => { const x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; })(),
  frame: sum(total), cpu: sum(cpu), logic: sum(logic), live: raf.length ? Object.assign(sum(raf), { fps: +(1000 / avg(raf)).toFixed(1), over20ms: +(raf.filter(x => x > 20).length / raf.length * 100).toFixed(1), pixelRatio: avg(prs) }) : null, calls: avg(calls), ktris: Math.round(avg(tris) / 1000), passes: P, objects: obj, meshes: vis, programs: info.programs.length, end: [path0, game.idx, +v.x.toFixed(2), +v.z.toFixed(2)], field: ai.map(r => r.car.id) };
