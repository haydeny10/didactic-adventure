/* Turns the farm's 3D models into the plain facts a line drawing needs: how far away, what colour, which way it faces.
   node shapes.js jobs.json   jobs: [{ n: model, yaw, pitch, k: pixels a unit, out: file }] . Uses every core. */
const fs = require('fs'), { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), path = require('path');
process.env.REALART = path.join(__dirname, '../realart/engine');
const ART = path.join(__dirname, '../drafts/wattlebrook/art/'), t = require(ART + 'toy');
/* leaves and rough textures would be a mess of dots on paper, so they become plain areas */
t.leafM = a => () => a; const bush0 = t.bush; t.bush = (x, z, r, a = '#5cb84a') => t.leafy([x, r * .72, z], [r * 1.1, r, r * 1.1], a);
t.blooms = (x, z, r, f, a = '#4eaa48') => t.leafy([x, r * .72, z], [r * 1.1, r, r * 1.1], (X_, Y_, Z_) => { const s = 7, h = v => v / s - Math.floor(v / s) - .5; return Math.hypot(h(X_), h(Y_), h(Z_)) < .36 ? (Array.isArray(f) ? f[0] : f) : a; });
const X = t.X, md = t.md, K = '#201010';
X.stone = (a = '#c8c4bc') => (u, v) => { const r = Math.floor(v / 9), q = u + (r % 2 ? 7 : 0); return md(v, 9) < .7 || md(q, 14) < .7 ? K : a; };
X.brick = (c) => (u, v) => { const r = Math.floor(v / 8), q = u + (r % 2 ? 8 : 0); return md(v, 8) < .7 || md(q, 16) < .7 ? K : c; };
X.tile = (c) => (u, v) => { const w = 13, h = 10, r = Math.floor(v / h), q = u + (r % 2 ? w / 2 : 0), a = md(q, w) / w - .5; return md(v, h) / h < .08 + a * a * .9 && md(v, h) / h > a * a * .9 - .02 ? K : c; };
X.plank = (c, w = 6) => (u, v) => md(v, Math.max(w, 9)) < .7 ? K : c; X.vert = (c, w = 6) => (u, v) => md(u, Math.max(w, 9)) < .7 ? K : c;
X.iron = (c) => u => md(u, 9) < .7 ? K : c; X.thatch = (c = '#f0c860') => (u, v) => md(v, 13) < .8 ? K : c;
const M = {}; for (const f of ['m_build', 'm_nature', 'm_things', 'm_life', 'm_items', 'm_more']) Object.assign(M, require(ART + f));
const extra = path.join(__dirname, 'models.js'); if (fs.existsSync(extra)) Object.assign(M, require(extra)(t, M));
const { hypot, max, min, abs, sqrt, sin, cos, floor, PI } = Math;
function shapes(j) { const o = M[j.n](), S = o.s.filter(Boolean), G = j.k, yaw = j.yaw ?? o.yaw ?? PI / 4, pitch = j.pitch ?? .3, cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  const inv = (x, y, z) => { const Y = y * cp + z * sp, Z = -y * sp + z * cp; return [x * cy + Z * sy, Y, -x * sy + Z * cy]; }, fwd = (x, y, z) => { const X_ = x * cy - z * sy, Z = x * sy + z * cy; return [X_, y * cp - Z * sp, y * sp + Z * cp]; };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, R = 10; for (const s of S) { const b = s.b || [0, 45, 0, 60], q = fwd(b[0], b[1], b[2]), r = b[3] + 2; x0 = min(x0, q[0] - r); x1 = max(x1, q[0] + r); y0 = min(y0, q[1] - r); y1 = max(y1, q[1] + r); R = max(R, hypot(b[0], b[1], b[2]) + r); }
  x0 = floor(x0 * G) - 3; x1 = Math.ceil(x1 * G) + 3; y0 = floor(y0 * G) - 3; y1 = Math.ceil(y1 * G) + 3; const W = x1 - x0, H = y1 - y0, out = new Float32Array(W * H * 8), n = S.length;
  let mt = null, mi = 0; const near = S.map(s => s.b || [0, 45, 0, 1e9]);
  /* only the shapes whose ball crosses this column of the picture can be hit there */
  const F = S.map((s, i) => fwd(...near[i])), dir = inv(0, 0, -1);
  for (let py = 0; py < H; py++) { const vy = (y1 - py - .5) / G, row = []; for (let i = 0; i < n; i++) if (abs(F[i][1] - vy) < near[i][3] + 4) row.push(i);
    for (let px = 0; px < W; px++) { const vx = (px + .5 + x0) / G, L = row.filter(i => hypot(F[i][0] - vx, F[i][1] - vy) < near[i][3] + 3); if (!L.length) continue;
      const map = (x, y, z, w) => { let d = 1e9, b = 1e9; for (const i of L) { const s = S[i], e = s.f(x, y, z); if (w && e < b) { b = e; mt = s; mi = i; } if (s.k) { const h = max(s.k - abs(d - e), 0) / s.k; d = min(d, e) - h * h * s.k * .25; } else if (e < d) d = e; } return d; };
      const top = max(...L.map(i => F[i][2] + near[i][3])) + 1, st = min(R, top), p = inv(vx, vy, st); let u = 0, hit = 0; for (let i = 0; i < 160; i++) { const d = map(p[0] + dir[0] * u, p[1] + dir[1] * u, p[2] + dir[2] * u); if (d < .02) { hit = 1; break; } u += d * .85; if (u > R * 2.4) break; }
      const x = p[0] + dir[0] * u, y = p[1] + dir[1] * u, z = p[2] + dir[2] * u; if (!hit || (y < -.05 && !o.fly)) continue; map(x, y, z, 1); const m = mt, id = mi, e = .12; let a = map(x + e, y, z) - map(x - e, y, z), b = map(x, y + e, z) - map(x, y - e, z), c = map(x, y, z + e) - map(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      let q = typeof m.m === 'function' ? m.m(x, y, z, a, b, c) : m.m; const shine = q && q.g === .5; if (q && [.06, .1, .08].includes(q.g)) q = '#8ad0f4'; else if (q && [.2, .22].includes(q.g)) q = '#ffd08a'; if (q && q.c) q = q.c; q = shine ? [250, 255, 250] : t.col(q); out.set([st - u, q[0], q[1], q[2], a, b, c, id + 1], (py * W + px) * 8); } }
  fs.writeFileSync(j.out, Buffer.from(out.buffer)); fs.writeFileSync(j.out + '.json', JSON.stringify({ w: W, h: H, ax: -x0, ay: y1, k: G })); }
if (isMainThread) { const J = JSON.parse(fs.readFileSync(process.argv[2])).sort((a, b) => b.k - a.k), N = Math.min(require('os').cpus().length, J.length); for (let i = 0; i < N; i++) { const w = new Worker(__filename); w.on('message', () => J.length ? w.postMessage(J.shift()) : w.terminate()); } }
else { parentPort.on('message', j => { try { shapes(j); } catch (e) { console.log('BAD', j.n, e.message); } parentPort.postMessage(1); }); parentPort.postMessage(0); }
