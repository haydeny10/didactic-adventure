/* Speedboat Splash - an original Pixel Pocket boat racing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#1a5a8a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const COURSES = [
  { n: 'SUNNY BAY', sea: '#2a7ab8', p: [[0, 0], [300, -30], [420, 100], [300, 230], [40, 220], [-90, 110]], ai: .86 },
  { n: 'CORAL LOOP', sea: '#1a8aa8', p: [[0, 0], [240, -70], [380, 10], [320, 150], [440, 260], [240, 340], [40, 270], [-70, 130]], ai: .9 },
  { n: 'PALM LAGOON', sea: '#2a8a98', p: [[0, 0], [180, -90], [350, -40], [300, 90], [160, 110], [270, 230], [120, 320], [-50, 240], [-100, 90]], ai: .93 },
  { n: 'SNAKE RIVER', sea: '#3a7a6a', p: [[0, 0], [150, -90], [300, -10], [450, -100], [570, 20], [460, 170], [310, 110], [170, 210], [30, 150], [-80, 60]], ai: .95 },
  { n: 'STORMY STRAIT', sea: '#3a5a7a', p: [[0, 0], [320, -40], [350, 70], [90, 90], [70, 180], [350, 170], [390, 300], [40, 340], [-110, 210], [-90, 60]], ai: .97 },
  { n: 'GRAND REGATTA', sea: '#1a6aa8', p: [[0, 0], [170, 40], [310, -70], [480, 0], [520, 170], [370, 270], [390, 400], [200, 440], [80, 330], [-70, 370], [-150, 200], [-90, 80]], ai: 1 }
];
const HW = 22, LAPS = 3, COLS = ['#e83a3a', '#ffd23f', '#5ad85a', '#c86ad8'], NAMES = ['YOU', 'SUNNY', 'MOSS', 'VIOLET'];
let S = PP.load('speedboat-splash', { best: [], open: 1 });
let state = 'menu', cid = 0, path, boats, cam, t, countdown, rings, deco, wakes, msg = '', msgT = 0, clock = 0, results, ctl = null, plen;
function build(i) { const P = COURSES[i].p, out = [], n = P.length;
  for (let k = 0; k < n; k++) { const p0 = P[(k - 1 + n) % n], p1 = P[k], p2 = P[(k + 1) % n], p3 = P[(k + 2) % n]; const seg = Math.max(8, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6));
    for (let s = 0; s < seg; s++) { const u = s / seg, u2 = u * u, u3 = u2 * u; out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); } }
  return out; }
function nearestIdx(x, y, from, span) { let b = from, bd = 1e9; const n = path.length; for (let k = -span; k <= span; k++) { const i = ((from + k) % n + n) % n, d = (path[i][0] - x) ** 2 + (path[i][1] - y) ** 2; if (d < bd) { bd = d; b = i; } } return [b, Math.sqrt(bd)]; }
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function norm(i) { const n = path.length, p = path[i], q = path[(i + 1) % n]; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; }
function start(i) {
  cid = i; path = build(i); plen = path.length; const R = rnd(500 + i * 31);
  const [nx, ny, fx, fy] = norm(0), a = Math.atan2(fy, fx);
  boats = [0, 1, 2, 3].map(k => { const slot = k ? k - 1 : 3, row = Math.floor(slot / 2), side = slot % 2 ? 1 : -1; return { k, x: path[0][0] - fx * (14 + row * 20) + nx * side * 9, y: path[0][1] - fy * (14 + row * 20) + ny * side * 9, a, vx: 0, vy: 0, steer: 0, idx: 0, prog: -0.01, lap: 0, done: null, boost: 0, skill: k ? COURSES[i].ai * (.95 + k * .025) : 1, wob: R() * 6 }; });
  rings = []; for (let k = 1; k < 5; k++) { const j = Math.floor(plen * k / 5 + plen * .08) % plen; const [nx2, ny2] = norm(j), off = (R() - .5) * HW; rings.push({ x: path[j][0] + nx2 * off, y: path[j][1] + ny2 * off, cd: [0, 0, 0, 0] }); }
  deco = []; let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; path.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  for (let k = 0; k < 600 && deco.length < 45; k++) { const x = minX - 150 + R() * (maxX - minX + 300), y = minY - 110 + R() * (maxY - minY + 220), r = 10 + R() * 18; let d = 1e9; for (const p of path) d = Math.min(d, Math.hypot(p[0] - x, p[1] - y)); if (d < HW + r + 22) continue; if (deco.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 10)) continue; deco.push({ x, y, r, palms: Math.floor(R() * 3), s: R() }); }
  wakes = []; t = 0; countdown = 2; results = null; cam = { x: boats[0].x, y: boats[0].y }; state = 'race'; PP.sfx('click');
}
const me = () => boats.find(b => b.k === 0);
function onCourse(b) { const [, d] = nearestIdx(b.x, b.y, b.idx, 30); return d <= HW + 4; }
function drive(b, gas, brake, steer, dt) { const fx = Math.cos(b.a), fy = Math.sin(b.a); let fwd = b.vx * fx + b.vy * fy, lat = -b.vx * fy + b.vy * fx;
  const on = onCourse(b), maxV = (on ? 150 : 82) * (b.k ? b.skill : 1) + (b.boost > 0 ? 70 : 0);
  if (gas) fwd += 120 * dt * (fwd < maxV ? 1 : 0); if (brake) fwd -= (fwd > 0 ? 150 : 50) * dt; if (fwd < -40) fwd = -40;
  fwd -= fwd * (on ? .3 : 1.1) * dt; if (fwd > maxV) fwd -= (fwd - maxV) * 2.5 * dt;
  b.steer += (steer - b.steer) * Math.min(1, dt * 8); const sp = Math.abs(fwd); b.a += b.steer * Math.min(1, sp / 40) * 2.5 * Math.sign(fwd || 1) * dt;
  lat -= lat * Math.min(1, dt * 2.6); b.vx = fx * fwd - fy * lat; b.vy = fy * fwd + fx * lat;
  let nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; for (const o of deco) { const dx = nx - o.x, dy = ny - o.y, d = Math.hypot(dx, dy); if (d < o.r + 6) { const vn = (b.vx * dx + b.vy * dy) / (d || 1); if (vn < 0) { b.vx -= 1.5 * vn * dx / d; b.vy -= 1.5 * vn * dy / d; b.vx *= .6; b.vy *= .6; if (!b.k) { PP.sfx('hit'); PP.shake(2); } } nx = o.x + dx / d * (o.r + 6); ny = o.y + dy / d * (o.r + 6); } }
  b.x = nx; b.y = ny; if (b.boost > 0) b.boost -= dt;
  const speed = Math.hypot(b.vx, b.vy); if (speed > 30 && Math.random() < dt * 28) wakes.push({ x: b.x - fx * 8, y: b.y - fy * 8, vx: -fy * 14 * (Math.random() < .5 ? 1 : -1), vy: fx * 14 * (Math.random() < .5 ? 1 : -1), l: 1.1, r: 1.5 });
  // progress
  const [idx] = nearestIdx(b.x, b.y, b.idx, 20); const step = ((idx - b.idx + plen * 1.5) % plen) - plen / 2; b.prog += step; b.idx = idx;
  if (b.prog >= plen * (b.lap + 1) && !b.done) { b.lap++; if (b.lap >= LAPS) { b.done = t; finishBoat(b); } else if (!b.k) { msg = b.lap === LAPS - 1 ? 'FINAL LAP' : 'LAP ' + (b.lap + 1); msgT = 1.5; PP.sfx('coin'); } }
  rings.forEach(r => { if (r.cd[b.k] > 0) r.cd[b.k] -= dt; else if (Math.hypot(r.x - b.x, r.y - b.y) < 10) { r.cd[b.k] = 2; b.boost = 1.3; if (!b.k) { PP.sfx('power'); PP.burst(r.x, r.y, 14, ['#ffd23f', '#fff'], 60, .5, 0); } } }); }
function aiCtl(b) { const j = (b.idx + 12 + Math.floor(Math.sin(t * .7 + b.wob) * 2)) % plen, [nx, ny] = norm(j), off = Math.sin(t * .4 + b.wob) * 8; const tx = path[j][0] + nx * off, ty = path[j][1] + ny * off;
  let d = Math.atan2(ty - b.y, tx - b.x) - b.a; d = Math.atan2(Math.sin(d), Math.cos(d));
  let curv = 0; for (let k = 4; k < 26; k += 4) { const a0 = path[(b.idx + k - 4) % plen], a1 = path[(b.idx + k) % plen], a2 = path[(b.idx + k + 4) % plen]; let c = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]) - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]); curv = Math.max(curv, Math.abs(Math.atan2(Math.sin(c), Math.cos(c)))); }
  const sp = Math.hypot(b.vx, b.vy), tgt = curv > .35 ? 85 : curv > .2 ? 110 : 999; return { gas: sp < tgt, brake: sp > tgt + 20, steer: Math.max(-1, Math.min(1, d * 2.5)) }; }
function place() { return boats.slice().sort((a, b) => (a.done != null && b.done != null) ? a.done - b.done : a.done != null ? -1 : b.done != null ? 1 : b.prog - a.prog); }
function finishBoat(b) { if (b.k) return; const pos = place().indexOf(b) + 1; results = { pos, time: t }; PP.sfx(pos <= 3 ? 'win' : 'lose'); const best = S.best[cid]; if (!best || pos < best) S.best[cid] = pos; if (pos <= 3) S.open = Math.max(S.open, Math.min(COURSES.length, cid + 2)); PP.save('speedboat-splash', S); state = 'done'; }
const MUS_G = PP.genSong('speedboat-splash', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; wakes.forEach && wakes.forEach(w => { w.l -= dt; w.r += dt * 4; w.x += w.vx * dt; w.y += w.vy * dt; }); if (wakes.filter) wakes = wakes.filter(w => w.l > 0);
  if (state !== 'race' && state !== 'done') return;
  if (state === 'race' && countdown > 0) { const c0 = Math.ceil(countdown); countdown -= dt; if (Math.ceil(countdown) !== c0) PP.sfx(countdown <= 0 ? 'power' : 'tick'); return; }
  t += dt;
  boats.forEach(b => { if (b.k === 0 && state === 'race') { let c; if (ctl) c = ctl(b); else c = { gas: PP.down('ArrowUp', 'KeyW', 'gas', 'Space'), brake: PP.down('ArrowDown', 'KeyS', 'brk'), steer: (PP.down('ArrowRight', 'KeyD', 'rt') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA', 'lt') ? 1 : 0) }; drive(b, c.gas, c.brake, c.steer, dt); }
    else { const c = aiCtl(b); drive(b, c.gas && !(b.done && b.k), c.brake, c.steer, dt); } });
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = boats[i], b = boats[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > 0 && d < 13) { const p = (13 - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * p; a.y -= uy * p; b.x += ux * p; b.y += uy * p; const rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (rv < 0) { a.vx += ux * rv * .5; a.vy += uy * rv * .5; b.vx -= ux * rv * .5; b.vy -= uy * rv * .5; if (!a.k || !b.k) PP.sfx('tick'); } } }
  const m = me(); cam.x += (m.x + m.vx * .35 - cam.x) * Math.min(1, dt * 5); cam.y += (m.y + m.vy * .35 - cam.y) * Math.min(1, dt * 5);
}
// ---------- drawing ----------
const boatA = k => art('sb' + k, 84, 48, c => { const f = COLS[k], d = ART.mix(f, '#201040', .32), l = ART.mix(f, '#ffffff', .5), P = o => [[80 + o, 24], [66, 10 - o], [48, 5 - o], [12 - o, 6 - o], [9 - o, 24], [12 - o, 42 + o], [48, 43 + o], [66, 38 + o]];
  /* engine */ Q(c, 1, 15, 13, 18, K); Q(c, 2, 17, 11, 14, '#5a6494'); Q(c, 2, 17, 11, 4, '#a4b0dc'); Q(c, 4, 23, 7, 3, f);
  tri(c, P(2), K); tri(c, P(0), '#f4f6ff'); tri(c, [[12, 40], [48, 41], [66, 36], [80, 24], [66, 33], [48, 37], [12, 36]], '#b4c0e4'); tri(c, [[15, 11], [47, 10], [62, 14], [73, 24], [62, 34], [47, 37], [15, 36]], f); tri(c, [[15, 11], [47, 10], [62, 14], [66, 18], [47, 14], [15, 15]], l); tri(c, [[15, 36], [47, 37], [62, 34], [66, 30], [47, 33], [15, 32]], d); tri(c, [[50, 20], [74, 24], [50, 28]], '#ffffff');
  /* cockpit */ Q(c, 18, 14, 28, 20, K); Q(c, 20, 16, 24, 16, '#5a3a2a'); Q(c, 20, 16, 5, 16, '#ffe0a8'); tri(c, [[42, 13], [51, 16], [51, 32], [42, 35]], K); tri(c, [[43, 15], [49, 18], [49, 30], [43, 33]], '#6ad0ff'); tri(c, [[43, 15], [49, 18], [49, 22], [43, 23]], '#e0f8ff'); oe(c, 31, 24, 4, 7, d); oe(c, 32, 24, 5, 5, ['#ffffff', '#ff9a3c', '#8a5a34', '#ffe08a'][k]); Q(c, 34, 21, 2, 6, K); });
function boat(b, ox, oy) { const x = b.x - ox, y = b.y - oy, sp = Math.hypot(b.vx, b.vy), ca = Math.cos(b.a), sa = Math.sin(b.a); if (x < -40 || x > W + 40 || y < -40 || y > H + 40) return;
  if (sp > 20) { const L = Math.min(34, sp * .24); g.save(); g.translate(x, y); g.rotate(b.a); for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.moveTo(9, 2 * s); g.lineTo(-9 - L, (8 + L * .3) * s); g.lineTo(-7 - L * .8, (4 + L * .2) * s); g.lineTo(-6, 4 * s); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(-10, -3.5); g.lineTo(-10, 3.5); g.lineTo(-13 - L * .7, 0); g.fill(); g.restore(); }
  g.save(); g.translate(x + 1.4, y + 3); g.rotate(b.a); g.fillStyle = 'rgba(8,24,60,.28)'; g.beginPath(); g.ellipse(0, 0, 13, 6.6, 0, 0, 7); g.fill(); g.restore();
  if (b.boost > 0) { ART.glow(x - ca * 14, y - sa * 14, 13, '#ffb02a', .8); g.save(); g.translate(x, y); g.rotate(b.a); const h = 8 + Math.random() * 8; tri(g, [[-13, -3.4], [-13, 3.4], [-13 - h, 0]], '#ff8a2a'); tri(g, [[-13, -1.8], [-13, 1.8], [-13 - h * .6, 0]], '#fff4a0'); g.restore(); }
  ART.put(boatA(b.k), x, y + Math.sin(clock * 5 + b.wob) * .5, .31, { rot: b.a }); if (!b.k && state === 'race') { const y2 = y - 15 + Math.sin(clock * 6) * 1.2; tri(g, [[x - 5, y2 - 1], [x + 5, y2 - 1], [x, y2 + 6]], K); tri(g, [[x - 3.2, y2], [x + 3.2, y2], [x, y2 + 4.4]], '#ffd23f'); } }
/* islands: a wobbly beach, a grassy middle, and something growing on top */
const LAND = [['palm', 'palm'], ['palm', 'rock'], ['palm', 'bush'], ['tree', 'bush'], ['fir', 'rock'], ['palm', 'tree']];
const isleA = (r, v, th) => art('isl' + r + v + th, r * 6 + 12, r * 6 + 12, c => { const M = r * 3 + 6, rv = th === 3, blob = (k, col, dx = 0, dy = 0) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, q = r * 3 * k * (1 + Math.sin(a * 3 + v * 2) * .05 + Math.sin(a * 5 + v) * .035); c.lineTo(M + dx + Math.cos(a) * q, M + dy + Math.sin(a) * q); } c.fill(); };
  blob(.99, rv ? '#5a4a34' : '#b8904c'); blob(.94, rv ? '#8a7048' : '#f6dc98'); blob(.84, rv ? '#a08458' : '#ffeebc', -1, -2); blob(.7, '#2f7a40', 0, 2); blob(.66, '#4cae48'); blob(.44, '#7cd05c', -r * .28, -r * .36); const R2 = ART.rnd(r * 31 + v + 5); for (let i = 0; i < r * 2; i++) { const a = R2() * 6.28, q = Math.sqrt(R2()) * r * 1.8, x = M + Math.cos(a) * q, y = M + Math.sin(a) * q; line(c, x, y, x + 1, y - 3, i % 2 ? '#a0e878' : '#358a42'); } for (let i = 0; i < 6; i++) { const a = R2() * 6.28, q = r * 3 * .78; Q(c, M + Math.cos(a) * q, M + Math.sin(a) * q, 3, 2, ['#ff9a8a', '#ffffff', '#c8a868'][i % 3]); } });
function island(o, x, y) { const r = Math.round(o.r), v = Math.floor(o.s * 3), th = LAND[cid]; for (const [k, a] of [[4.5, .22], [2.4, .5]]) { g.fillStyle = 'rgba(230,250,255,' + a + ')'; g.beginPath(); g.arc(x, y, o.r + k + Math.sin(clock * 2 + o.s * 9 + k) * .9, 0, 7); g.fill(); } ART.put(isleA(r, v, cid === 3 ? 3 : 0), x, y, 1 / 3 * o.r / r);
  for (let i = 0; i < o.palms + 1; i++) { const px = x + (i - o.palms / 2) * o.r * .62, py = y + 3 + (i % 2) * o.r * .3, n = th[(i + v) % 2], big = n !== 'bush' && n !== 'rock'; ART.shade(px + 2, py, big ? 7 : 5, 2.2, .25); ART.stand(n, px, py, big ? .32 + o.r * .008 : .42); } }
const waterA = i => art('sbw' + i, 480, 300, c => { const S2 = COURSES[i].sea, l = ART.mix(S2, '#ffffff', .22), d = ART.mix(S2, '#0a1050', .16), r = ART.rnd(i * 77 + 11); Q(c, 0, 0, 480, 300, S2); const sq = (x, y, w, col, h) => { for (let q = 0; q < w; q++) for (const X of [0, -480]) Q(c, x + q + X, y + Math.sin(q / w * 6.28) * h, 1, 2, col); }; for (let k = 0; k < 46; k++) sq(Math.floor(r() * 480), 8 + r() * 284, 24 + r() * 44, d, 3); for (let k = 0; k < 40; k++) sq(Math.floor(r() * 480), 8 + r() * 284, 12 + r() * 26, l, 2); });
const buoyA = i => art('sbb' + i, 24, 27, c => { el(c, 12, 17, 11, 8, 'rgba(235,250,255,.55)'); oe(c, 12, 13, 8, 8, i ? '#f0483e' : '#f4f6ff'); el(c, 12, 14, 7, 2, i ? '#ffffff' : '#f0483e'); el(c, 9, 8, 2, 2, '#ffffff'); Q(c, 11, 0, 3, 6, K); });
function world() { const C0 = COURSES[cid], ox = Math.round(cam.x - W / 2), oy = Math.round(cam.y - H / 2 - 6), wt = waterA(cid), md = (a, b) => ((a % b) + b) % b;
  ART.pace(); for (let x = -md(ox + clock * 3, 160); x < W; x += 160) for (let y = -md(oy, 100); y < H; y += 100) g.drawImage(wt, x, y, 160.4, 100.4);
  const P = () => { g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x - ox, y - oy) : g.moveTo(x - ox, y - oy)); g.closePath(); }, st = (w, c) => { P(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  g.lineJoin = 'round'; st(HW * 2 + 9, 'rgba(255,255,255,.16)'); st(HW * 2 + 2, 'rgba(110,230,255,.22)'); st(HW * 1.1, 'rgba(150,240,255,.12)');
  for (let i = 0; i < 34; i++) { const x = md(i * 97 - ox, W + 20) - 10, y = md(i * 61 - oy, H + 20) - 10, a = Math.sin(clock * 2 + i * 1.7); if (a > .2) { g.globalAlpha = a * .7; PP.rect(x, y, 5, .8, '#ffffff'); PP.rect(x + 1.4, y + 1.4, 2.4, .7, '#ffffff'); } } g.globalAlpha = 1;
  const [nx0, ny0, fx0, fy0] = norm(0); g.save(); g.translate(path[0][0] - ox, path[0][1] - oy); g.rotate(Math.atan2(ny0, nx0)); PP.rect(-HW - 1, -4.4, HW * 2 + 2, 8.8, 'rgba(20,20,50,.55)'); for (let k = 0; k < 15; k++) for (let j = 0; j < 2; j++) PP.rect(-HW + k * 2.934, -3.4 + j * 3.4, 2.95, 3.4, (k + j) % 2 ? '#ffffff' : K); g.restore();
  for (let i = 0; i < plen; i += 7) { const [nx, ny] = norm(i); for (const s of [-1, 1]) { const x = path[i][0] + nx * (HW + 3) * s - ox, y = path[i][1] + ny * (HW + 3) * s - oy; if (x < -8 || x > W + 8 || y < -8 || y > H + 8) continue; ART.put(buoyA((i / 7) % 2), x, y + Math.sin(clock * 3 + i) * .8, i ? .33 : .5); } }
  rings.forEach(r => { const x = r.x - ox, y = r.y - oy, on = r.cd[0] <= 0; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return; if (r.a === undefined) { const n = norm(nearestIdx(r.x, r.y, 0, plen)[0]); r.a = Math.atan2(n[3], n[2]); } if (on) ART.glow(x, y, 21, '#ffd23f', .6 + Math.sin(clock * 6) * .2); ART.put(art('sbr' + on, 66, 66, c => { const B = on ? ['#ffc22b', '#fff2a0', '#e08a1a'] : ['#8a94b0', '#b4bcd4', '#6a7494'], rg = (R2, w, q) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(33, 33, R2, 0, 7); c.stroke(); }; rg(26, 12, K); rg(26, 8, B[0]); rg(27.5, 2.4, B[1]); rg(23, 2, B[2]); [0, 11].forEach(o => { line(c, 22 + o, 24, 31 + o, 33, K, 7); line(c, 31 + o, 33, 22 + o, 42, K, 7); line(c, 22 + o, 24, 31 + o, 33, B[1], 4); line(c, 31 + o, 33, 22 + o, 42, B[1], 4); }); }), x, y, .36 * (1 + Math.sin(clock * 6) * .06), { rot: r.a }); });
  wakes.forEach(w => { g.globalAlpha = Math.max(0, Math.min(.6, w.l * .7)); g.fillStyle = '#f0fcff'; g.beginPath(); g.arc(w.x - ox, w.y - oy, w.r * .7, 0, 7); g.fill(); }); g.globalAlpha = 1;
  deco.slice().sort((a, b) => a.y - b.y).forEach(o => { const x = o.x - ox, y = o.y - oy; if (x > -50 && x < W + 50 && y > -50 && y < H + 50) island(o, x, y); });
  boats.slice().sort((a, b) => a.y - b.y).forEach(b => boat(b, ox, oy));
  if (cid === 4) { PP.rect(0, 0, W, H, 'rgba(30,30,80,.18)'); g.strokeStyle = 'rgba(210,230,255,.4)'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 71 + clock * -90 + 9999) % W, y = (i * 43 + clock * 330) % H; g.moveTo(x, y); g.lineTo(x - 2, y + 8); } g.stroke(); } return [ox, oy]; }
function minimap(x0, y0, w, h) { let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; path.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  const sc = Math.min(w / (maxX - minX), h / (maxY - minY)); const m = ([x, y]) => [x0 + (x - minX) * sc + (w - (maxX - minX) * sc) / 2, y0 + (y - minY) * sc + (h - (maxY - minY) * sc) / 2];
  g.beginPath(); path.forEach((p, i) => { const [a, b] = m(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.stroke(); return m; }
const ORD = ['1ST', '2ND', '3RD', '4TH'];
function fmt(s) { const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }
function render() {
  if (state === 'menu') return menu();
  world(); const m = me(), pos = place().indexOf(m) + 1;
  ART.hud(13); PP.text(COURSES[cid].n, 4, 3, { c: '#bfeaff' }); PP.text('LAP ' + Math.min(LAPS, m.lap + 1) + '/' + LAPS, 140, 3, { a: 'c', c: '#fff' }); PP.text(fmt(t), W - 4, 3, { a: 'r', c: '#fff' });
  PP.text(ORD[pos - 1], 4, 17, { s: 2, c: pos === 1 ? '#ffd23f' : '#fff', sh: K });
  const mm = minimap(W - 62, 18, 56, 40); boats.forEach(b => { const [x, y] = mm([b.x, b.y]); el(g, x, y, b.k ? 2.4 : 3.2, b.k ? 2.4 : 3.2, K); el(g, x, y, b.k ? 1.6 : 2.3, b.k ? 1.6 : 2.3, COLS[b.k]); });
  if (m.boost > 0) PP.text('BOOST!', W / 2, 30, { a: 'c', c: '#ffd23f', sh: K });
  if (state === 'race' && countdown > 0) PP.text(countdown > 1 ? 'READY' : 'SET', W / 2, 70, { a: 'c', s: 3, c: '#ffd23f', sh: K }); else if (state === 'race' && t < .7) PP.text('GO!', W / 2, 70, { a: 'c', s: 3, c: '#5af07a', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'race') { PP.drawV(); if (PP.button('II', 4, 36, 16, 12)) state = 'pause'; }
  if (state === 'pause') { PP.rect(0, 0, W, H, 'rgba(16,30,80,.5)'); ART.panel(90, 46, 140, 110); PP.text('PAUSED', W / 2, 58, { a: 'c', s: 2, c: K }); if (PP.button('RESUME', 110, 84, 100, 18, { fill: '#5af07a' })) state = 'race'; if (PP.button('RESTART', 110, 106, 100, 18)) start(cid); if (PP.button('COURSES', 110, 128, 100, 18)) state = 'menu'; }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(16,30,80,.45)'); ART.panel(50, 24, 220, 150); PP.rect(52, 26, 216, 20, results.pos <= 3 ? '#8ae06a' : '#ffb0a0'); PP.text(results.pos <= 3 ? 'YOU FINISHED ' + ORD[results.pos - 1] + '!' : 'YOU FINISHED 4TH', W / 2, 31, { a: 'c', s: 1.5, c: K });
    if (results.pos <= 3) { const c = ['#ffd23f', '#d8d8e8', '#d8905a'][results.pos - 1]; tri(g, [[W / 2 - 9, 47], [W / 2 + 9, 47], [W / 2, 62]], '#3f7ad9'); el(g, W / 2, 64, 11, 11, K); el(g, W / 2, 64, 9.6, 9.6, c); el(g, W / 2, 64, 7.4, 7.4, ART.mix(c, '#ffffff', .4)); PP.text(String(results.pos), W / 2, 58, { a: 'c', s: 1.5, c: K }); } else PP.text('TOP 3 TO OPEN THE NEXT COURSE', W / 2, 60, { a: 'c', c: '#c8402a' });
    place().forEach((b, i) => { ART.put(boatA(b.k), 110, 85.5 + i * 11, .2); PP.text(ORD[i] + '  ' + NAMES[b.k], 124, 82 + i * 11, { c: b.k ? K : '#c8501a' }); }); PP.text('TIME ' + fmt(results.time), W / 2, 130, { a: 'c', c: '#2f5ad0' });
    if (PP.button('RETRY', 62, 146, 60, 20)) start(cid); if (PP.button('COURSES', 130, 146, 60, 20)) state = 'menu'; const can = cid + 1 < COURSES.length && S.open > cid + 1; if (PP.button('NEXT', 198, 146, 60, 20, { fill: '#5af07a', disabled: !can }) && can) start(cid + 1); }
}
function menu() { ART.pace(); const wt = waterA(0), o = (clock * 8) % 160; for (let x = -o; x < W; x += 160) for (let y = 0; y < H; y += 100) g.drawImage(wt, x, y, 160.4, 100.4);
  const bx = (clock * 46) % 420 - 50; boats = boats || []; const sv0 = state; boat({ x: bx, y: 20, a: Math.sin(clock) * .08, vx: 110, vy: 0, wob: 0, k: 1, boost: 0 }, 0, 0); boat({ x: bx - 34, y: 34, a: 0, vx: 110, vy: 0, wob: 2, k: 3, boost: 0 }, 0, 0);
  ART.title(['SPEEDBOAT SPLASH'], 5, ['#ffd23f'], clock, 2.8); PP.text(PP.isTouch ? 'STEER ON THE LEFT - GAS AND BRAKE ON THE RIGHT' : 'ARROWS OR WASD - HIT THE GOLD RINGS TO BOOST', W / 2, 33, { a: 'c', c: '#ffffff', sh: K });
  COURSES.forEach((c, i) => { const x = 12 + (i % 3) * 102, y = 42 + Math.floor(i / 3) * 76, open = i < S.open; if (open) { PP.rect(x + 2, y + 3, 94, 70, 'rgba(10,14,40,.35)'); PP.box(x, y, 94, 70, c.sea, K, '#ffffff80'); g.save(); g.beginPath(); g.rect(x + 2, y + 2, 90, 66); g.clip(); g.globalAlpha = .7; g.drawImage(waterA(i), x, y, 160, 100); g.restore(); PP.rect(x + 1, y + 1, 92, 12, 'rgba(26,26,70,.6)'); PP.rect(x + 1, y + 55, 92, 14, 'rgba(26,26,70,.6)'); } else PP.button('LOCKED', x, y, 94, 70, { disabled: true });
    if (open) { const sv = path; path = build(i); g.save(); g.beginPath(); g.rect(x + 2, y + 2, 90, 66); g.clip(); minimap(x + 16, y + 18, 62, 32); g.restore(); path = sv; PP.text(c.n, x + 47, y + 4, { a: 'c', c: '#fff' }); const b = S.best[i]; PP.text(b ? 'BEST ' + ORD[b - 1] : 'NOT RACED', x + 47, y + 58, { a: 'c', c: b === 1 ? '#ffd23f' : '#e8f4ff' }); if (PP.ptr.hit && PP.inRect(PP.ptr, x, y, 94, 70)) start(i); }
    else PP.text('FINISH TOP 3', x + 47, y + 56, { a: 'c', c: '#c8d0ec' }); }); }
PP.vbuttons([{ k: 'lt', x: 6, y: 152, w: 40, h: 40, label: '←' }, { k: 'rt', x: 52, y: 152, w: 40, h: 40, label: '→' }, { k: 'brk', x: 228, y: 152, w: 40, h: 40, label: 'B' }, { k: 'gas', x: 274, y: 152, w: 40, h: 40, label: '↑' }]);
wakes = [];
PP.loop(update, render);
