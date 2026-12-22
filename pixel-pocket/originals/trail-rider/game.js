/* Trail Rider - an original Pixel Pocket racing game */
const W = 320, H = 200;
PP.screen(W, H, '#8ad0f0');
const g = PP.x, K = '#1a1a2a';
const G = 440, WR = 6, HALF = 13, KS = 2600, CD = 70, DRIVE = 430, BRAKE = 420, LEAN = 11, STEP = 8;
const THEMES = [
  { n: 'MEADOW', sky: ['#8ad0f0', '#d8f0ff'], far: '#8ab8a0', dirt: '#8a5a3a', dirt2: '#6a4028', top: '#6ac84a' },
  { n: 'FOREST', sky: ['#9ad8c8', '#e0f8e8'], far: '#4a8a5a', dirt: '#6a4a30', dirt2: '#4a3020', top: '#4aa84a' },
  { n: 'CANYON', sky: ['#f0b070', '#ffe8c0'], far: '#c8805a', dirt: '#b0603a', dirt2: '#8a4028', top: '#e8b050' },
  { n: 'DUNES', sky: ['#f8d080', '#fff4d0'], far: '#e0b870', dirt: '#d8a858', dirt2: '#b88a40', top: '#f0d080' },
  { n: 'SNOWY', sky: ['#a0b8e0', '#eef6ff'], far: '#b8c8e0', dirt: '#7a8aa8', dirt2: '#5a6a88', top: '#ffffff' }
];
const TR = ['FIRST GEAR', 'ROLLING HILLS', 'LOG STEPS', 'POND HOP', 'RED ROCKS', 'CLIFF DROP', 'SAND WAVES', 'BIG AIR', 'ICE RIDGE', 'SUMMIT RUN'];
let S = PP.load('trail-rider', { best: [], stars: [] });
const save = () => PP.save('trail-rider', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ---------- track generator: heights every STEP px ----------
function gen(L) {
  const r = rng(L * 4241 + 7), h = [], pits = [], cps = [], decor = [], segs = []; let base = 140;
  const push = y => h.push(y), last = () => h[h.length - 1];
  for (let i = 0; i < 40; i++) push(base);
  const len = 2200 + L * 260, types = ['hills', 'bumps', 'ramp', 'steps', 'valley', 'pit'];
  const allow = L === 0 ? ['hills', 'bumps', 'valley'] : L === 1 ? ['hills', 'bumps', 'valley', 'ramp'] : L === 2 ? ['hills', 'steps', 'bumps', 'valley'] : types;
  let since = 0;
  while (h.length * STEP < len) {
    const t = allow[Math.floor(r() * allow.length)], y0 = last(), D = Math.min(1, .35 + L * .07), sx = h.length * STEP;
    if (t === 'hills') { const wl = 140 + r() * 100, A = Math.min(.11 * wl, 10 + r() * 22 * D), n = Math.floor((wl * (1 + Math.floor(r() * 2))) / STEP); for (let i = 1; i <= n; i++) push(y0 - Math.sin(i / n * Math.PI * Math.round(n * STEP / wl)) * A); }
    else if (t === 'bumps') { const n = 3 + Math.floor(r() * 3), bh = 5 + r() * 6 * D; for (let k = 0; k < n; k++) for (let i = 1; i <= 5; i++) push(y0 - Math.sin(i / 5 * Math.PI) * bh); for (let i = 0; i < 4; i++) push(y0); }
    else if (t === 'ramp') { const rh = 22 + r() * 34 * D, n = Math.max(9, Math.ceil(rh / 5)); for (let i = 1; i <= n; i++) push(y0 - rh * i / n); push(y0 - rh); const drop = y0 + (r() < .5 ? 0 : 10 + 30 * D * r()), m = Math.ceil((drop - y0 + rh) / 5.2); for (let i = 1; i <= m; i++) push(y0 - rh + (drop - y0 + rh) * (i / m)); for (let i = 0; i < 8; i++) push(drop); }
    else if (t === 'steps') { const n = 3 + Math.floor(r() * 2), sh = 8 + r() * 6 * D; let y = y0; for (let k = 0; k < n; k++) { push(y - sh * .45); y -= sh; for (let i = 0; i < 6; i++) push(y); decor.push({ x: (h.length - 6) * STEP, y, k: 'log' }); } for (let i = 1; i <= 12; i++) push(y + (y0 - y) * i / 12); }
    else if (t === 'valley') { const dp = 20 + r() * 26 * D, n = Math.max(14, Math.ceil(dp * .6)); for (let i = 1; i <= n; i++) push(y0 + dp * Math.sin(i / n * Math.PI)); }
    else if (t === 'pit') { for (let i = 0; i < 16; i++) push(y0); const rh = 18 + r() * 10, pw = Math.round((4 + r() * 3 * D)); for (let i = 1; i <= 10; i++) push(y0 - rh * (i <= 7 ? i * .08 : .56 + (i - 7) * .1467)); const x0 = h.length * STEP; for (let i = 0; i < pw; i++) push(y0 + 46); pits.push({ x0: x0 - 4, x1: h.length * STEP + 4, y: y0 + 18 }); for (let i = 0; i < 3; i++) push(y0 - rh + 10 + i * 2); for (let i = 1; i <= 8; i++) push(y0 - rh + 16 + (rh - 16) * i / 8); for (let i = 0; i < 6; i++) push(y0); }
    segs.push({ t, x0: sx, x1: h.length * STEP });
    // drift the base gently and keep it in range
    const target = Math.max(100, Math.min(170, last() + (r() - .5) * 30)); for (let i = 1; i <= 8; i++) push(last() + (target - last()) / (9 - i));
    since += 1; if (h.length * STEP - (cps.length ? cps[cps.length - 1] : 0) > 700) { for (let i = 0; i < 6; i++) push(last()); cps.push((h.length - 4) * STEP); }
    if (r() < .5) decor.push({ x: (h.length - 2) * STEP, y: last(), k: r() < .5 ? 'tree' : 'rock' });
  }
  for (let i = 0; i < 50; i++) push(last());
  const finish = (h.length - 40) * STEP;
  return { h, pits, cps, finish, decor, segs, theme: THEMES[Math.min(4, Math.floor(L / 2))] };
}
const LV = []; for (let i = 0; i < 10; i++) LV.push(gen(i));
// medal times (seconds): gold, silver, bronze, measured with a test rider
const MEDAL = [[16, 20, 0], [20, 24, 0], [24, 30, 0], [24, 30, 0], [27, 33, 0], [26, 32, 0], [28, 35, 0], [30, 37, 0], [33, 41, 0], [39, 48, 0]];
let state = 'menu', li = 0, T, bike, camX = 0, camY = 0, t = 0, clock = 0, crashT = 0, crashes = 0, cp = 0, ended = false, endT = 0, flips = 0, airT = 0, spin = 0, msg = '', msgT = 0;
let ctl = null;
function hAt(x) { const i = Math.floor(x / STEP), f = x / STEP - i, a = T.h[Math.max(0, Math.min(T.h.length - 1, i))], b = T.h[Math.max(0, Math.min(T.h.length - 1, i + 1))]; return a + (b - a) * f; }
const hI = i => T.h[Math.max(0, Math.min(T.h.length - 1, i))];
// signed distance from a point to the ground polyline, with the normal pointing out of the ground
function contact(px, py) {
  const i0 = Math.floor((px - WR - 4) / STEP), i1 = Math.floor((px + WR + 4) / STEP); let best = 1e9, cx = 0, cy = 0;
  for (let i = i0; i <= i1; i++) { const ax = i * STEP, ay = hI(i), bx = ax + STEP, by = hI(i + 1), dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))), qx = ax + dx * u, qy = ay + dy * u, d = Math.hypot(px - qx, py - qy);
    if (d < best) { best = d; cx = qx; cy = qy; } }
  const under = py > hAt(px); let nx = (px - cx) / (best || 1), ny = (py - cy) / (best || 1);
  if (under) { nx = -nx; ny = -ny; best = -best; } if (best === 0 || !isFinite(nx)) { nx = 0; ny = -1; }
  return { d: best, nx, ny };
}
function slope(x) { return (hAt(x + 2) - hAt(x - 2)) / 4; }
function load(i) { li = i; T = LV[i]; cp = 0; t = 0; crashes = 0; ended = false; endT = 0; state = 'play'; spawn(40); msg = i === 0 ? 'UP = GAS   DOWN = BRAKE   LEFT/RIGHT = LEAN' : TR[i]; msgT = 3; }
function spawn(x) { bike = { x, y: hAt(x) - 20, vx: 0, vy: 0, a: Math.atan(slope(x)), w: 0, rot: [0, 0], ground: [0, 0] }; crashT = 0; camX = x - 100; camY = bike.y - 110; airT = 0; spin = 0; }
function crash() { if (crashT > 0) return; crashT = 1.1; crashes++; PP.sfx('boom'); PP.shake(5); PP.burst(bike.x, bike.y, 24, ['#ff5a3a', '#ffd23f', '#5a4a3a'], 90, .8, 200); }
function step(dt, gas, brake, lean) {
  const b = bike, ca = Math.cos(b.a), sa = Math.sin(b.a);
  b.vy += G * dt;
  b.w += lean * LEAN * dt;
  b.ground = [0, 0];
  for (let k = 0; k < 2; k++) {
    const lx = k ? HALF : -HALF, ly = 7, rx = lx * ca - ly * sa, ry = lx * sa + ly * ca, wx = b.x + rx, wy = b.y + ry;
    const c = contact(wx, wy), nx = c.nx, ny = c.ny, tx = -ny, ty = nx, pen = WR - c.d;
    if (pen > 0) {
      b.ground[k] = 1;
      const vwx = b.vx - b.w * ry, vwy = b.vy + b.w * rx, vn = vwx * nx + vwy * ny, vt = vwx * tx + vwy * ty;
      let Fn = Math.max(0, KS * pen - CD * vn);
      let Ft = -vt * 0.25; // rolling resistance
      if (k === 0 && gas) Ft += DRIVE * Math.max(0, 1 - Math.abs(vt) / 310);
      if (brake) Ft -= Math.sign(vt) * Math.min(BRAKE, Math.abs(vt) * 30);
      Ft = Math.max(-Fn * 1.3, Math.min(Fn * 1.3, Ft));
      const Fx = nx * Fn + tx * Ft, Fy = ny * Fn + ty * Ft;
      b.vx += Fx * dt; b.vy += Fy * dt; b.w += (rx * Fy - ry * Fx) / 260 * dt;
    }
  }
  if (b.ground[0] && b.ground[1]) b.w *= Math.pow(.15, dt); else if (b.ground[0] || b.ground[1]) b.w *= Math.pow(.5, dt); else b.w *= Math.pow(.7, dt);
  b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
  // head / body hits the ground = crash
  const hx = b.x + (-1 * ca - (-17) * sa), hy = b.y + (-1 * sa + (-17) * ca);
  if (hy > hAt(hx) - 2) crash();
  const mx = b.x, my = b.y - 2 * ca; if (my > hAt(mx) + 3) crash();
  for (const p of T.pits) if (b.x > p.x0 + 6 && b.x < p.x1 - 6 && b.y > p.y) crash();
}
const MUS_G = PP.genSong('trail-rider', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  if (ended) { endT += dt; bike.vx *= .96; return; }
  t += dt;
  if (crashT > 0) { crashT -= dt; if (crashT <= 0) spawn(cp ? T.cps[cp - 1] : 40); return; }
  let gas, brake, lean;
  if (ctl) ({ gas, brake, lean } = ctl());
  else { gas = PP.down('ArrowUp', 'KeyW', 'Space', 'VG'); brake = PP.down('ArrowDown', 'KeyS', 'VB'); lean = (PP.down('ArrowRight', 'KeyD', 'VF') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA', 'VK') ? 1 : 0); }
  const wasAir = !(bike.ground[0] || bike.ground[1]), a0 = bike.a;
  for (let i = 0; i < 6; i++) { step(dt / 6, gas, brake, lean); if (crashT > 0) return; }
  const air = !(bike.ground[0] || bike.ground[1]);
  if (air) { airT += dt; spin += bike.a - a0; } else { if (wasAir && airT > .5) { const f = Math.floor(Math.abs(spin) / (Math.PI * 2) + .15); if (f > 0) { msg = f > 1 ? f + 'X FLIP!' : 'FLIP!'; msgT = 1.2; PP.sfx('power'); t = Math.max(0, t - f); PP.floatText('-' + f + 'S', bike.x, bike.y - 20, '#ffd23f'); } else if (airT > 1) { msg = 'BIG AIR!'; msgT = .8; } } airT = 0; spin = 0; }
  if (!ctl) PP.sfx && gas && Math.random() < .05 && PP.sfx('engine');
  bike.rot[0] += bike.vx * dt / WR; bike.rot[1] += bike.vx * dt / WR;
  if (cp < T.cps.length && bike.x > T.cps[cp]) { cp++; PP.sfx('coin'); msg = 'CHECKPOINT'; msgT = 1; }
  if (bike.x > T.finish) { ended = true; PP.sfx('win'); const m = MEDAL[li], st = t <= m[0] ? 3 : t <= m[1] ? 2 : 1; S.stars[li] = Math.max(S.stars[li] || 0, st); if (S.best[li] == null || t < S.best[li]) S.best[li] = +t.toFixed(2); save(); PP.burst(bike.x, bike.y - 20, 50, ['#ff5a5a', '#ffd23f', '#5af0ff', '#7af07a'], 120, 1.2, 100); }
  if (bike.x < 20) { bike.x = 20; bike.vx = Math.max(0, bike.vx); }
  camX += (bike.x - 110 + bike.vx * .3 - camX) * Math.min(1, dt * 4); camY += (bike.y - 115 - camY) * Math.min(1, dt * 4);
}
// ---------- drawing ----------
function scene() {
  const th = T ? T.theme : THEMES[0], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const x = ((i * 113 - camX * .05) % (W + 80) + W + 80) % (W + 80) - 40, y = 18 + (i * 29) % 50; g.fillRect(x, y, 34, 7); g.fillRect(x + 8, y - 4, 18, 4); }
  g.fillStyle = th.far; for (let x = 0; x < W; x += 2) { const wx = x + camX * .25; g.fillRect(x, 120 - (Math.sin(wx * .012) * 22 + Math.sin(wx * .031) * 9) - camY * .1, 2, 200); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, W, H);
}
function drawTrack() {
  const th = T.theme, x0 = Math.floor(camX / STEP) - 1, x1 = x0 + W / STEP + 3;
  T.pits.forEach(p => { const sx = p.x0 - camX; if (sx > W || sx + p.x1 - p.x0 < 0) return; const y = p.y - camY; g.fillStyle = '#3a8ad8'; g.fillRect(sx, y, p.x1 - p.x0, 200); g.fillStyle = '#7ac8ff'; for (let x = 0; x < p.x1 - p.x0; x += 6) g.fillRect(sx + x, y + Math.round(Math.sin(clock * 3 + x * .3)), 4, 2); });
  g.fillStyle = th.dirt; g.beginPath(); g.moveTo(x0 * STEP - camX, H + 10); for (let i = x0; i <= x1; i++) g.lineTo(i * STEP - camX, (T.h[Math.max(0, Math.min(T.h.length - 1, i))]) - camY); g.lineTo(x1 * STEP - camX, H + 10); g.fill();
  g.fillStyle = th.dirt2; for (let i = x0; i <= x1; i++) { const y = T.h[Math.max(0, Math.min(T.h.length - 1, i))] - camY; if ((i * 7) % 5 === 0) g.fillRect(i * STEP - camX + 2, y + 10 + (i * 13) % 20, 3, 2); }
  g.strokeStyle = th.top; g.lineWidth = 3; g.beginPath(); for (let i = x0; i <= x1; i++) { const y = T.h[Math.max(0, Math.min(T.h.length - 1, i))] - camY + 1; i === x0 ? g.moveTo(i * STEP - camX, y) : g.lineTo(i * STEP - camX, y); } g.stroke();
  T.decor.forEach(d => { const x = Math.round(d.x - camX), y = Math.round(d.y - camY); if (x < -30 || x > W + 30) return;
    if (d.k === 'log') { PP.rect(x, y, 46, 3, '#8a5a30'); for (let k = 4; k < 46; k += 10) PP.rect(x + k, y + 1, 1, 1, '#5a3a20'); }
    if (d.k === 'tree') { if (T.theme.n === 'DUNES') { PP.rect(x, y - 16, 4, 16, '#4a9a4a'); PP.rect(x - 4, y - 11, 4, 2, '#4a9a4a'); PP.rect(x - 4, y - 15, 2, 4, '#4a9a4a'); PP.rect(x + 4, y - 9, 4, 2, '#4a9a4a'); PP.rect(x + 6, y - 13, 2, 4, '#4a9a4a'); } else { PP.rect(x + 1, y - 8, 3, 8, '#6a4a2a'); g.fillStyle = T.theme.n === 'SNOWY' ? '#e8f0ff' : '#3a8a3a'; g.beginPath(); g.moveTo(x + 2.5, y - 26); g.lineTo(x - 6, y - 6); g.lineTo(x + 11, y - 6); g.fill(); } }
    if (d.k === 'rock') { PP.rect(x, y - 4, 9, 5, '#7a7a8a'); PP.rect(x + 2, y - 6, 5, 2, '#8a8a9a'); PP.rect(x + 1, y - 4, 3, 1, '#a8a8b8'); } });
  T.cps.forEach((c, i) => { const x = Math.round(c - camX), y = Math.round(hAt(c) - camY); if (x < -10 || x > W + 10) return; PP.rect(x, y - 22, 2, 22, '#e8e8e8'); PP.rect(x + 2, y - 22, 10, 7, i < cp ? '#5ad85a' : '#ffd23f'); });
  { const x = Math.round(T.finish - camX), y = Math.round(hAt(T.finish) - camY); if (x > -20 && x < W + 20) { PP.rect(x - 1, y - 40, 3, 40, '#e8e8e8'); PP.rect(x + 22, y - 40, 3, 40, '#e8e8e8'); for (let k = 0; k < 8; k++) for (let j = 0; j < 2; j++) PP.rect(x + 2 + k * 2.5, y - 40 + j * 3, 2.5, 3, (k + j) % 2 ? '#fff' : '#1a1a1a'); } }
}
function wheel(x, y, rot) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x, y, WR, 0, 7); g.fill(); g.fillStyle = '#5a5a6a'; g.beginPath(); g.arc(x, y, WR - 2, 0, 7); g.fill(); g.strokeStyle = '#c8c8d0'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const a = rot + k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 4, y - Math.sin(a) * 4); g.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); g.stroke(); } g.fillStyle = '#e8e8e8'; g.fillRect(x - 1, y - 1, 2, 2); }
function drawBike() {
  if (crashT > 0 && Math.floor(clock * 12) % 2) return;
  const b = bike, x = b.x - camX, y = b.y - camY;
  g.save(); g.translate(x, y); g.rotate(b.a);
  // frame
  g.fillStyle = '#e03030'; g.fillRect(-10, -3, 18, 4); g.fillRect(-14, -1, 6, 3); g.fillStyle = '#b02020'; g.fillRect(-10, 1, 18, 1);
  g.fillStyle = '#3a3a4a'; g.fillRect(-6, -6, 10, 3); // seat
  g.strokeStyle = '#c8c8d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, -6); g.lineTo(HALF, 7); g.stroke(); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-HALF, 7); g.stroke();
  g.fillStyle = '#5a5a6a'; g.fillRect(-4, 0, 8, 4); g.fillStyle = '#8a8a9a'; g.fillRect(-12, 1, 5, 2);
  g.fillStyle = '#1a1a1a'; g.fillRect(6, -8, 5, 2);
  // rider
  g.fillStyle = '#2a4aa8'; g.fillRect(-4, -13, 6, 8); g.fillStyle = '#3a5ac8'; g.fillRect(-3, -13, 4, 3);
  g.fillStyle = '#2a2a3a'; g.fillRect(-3, -6, 7, 3); g.fillRect(2, -5, 2, 6);
  g.fillStyle = '#2a4aa8'; g.save(); g.translate(1, -11); g.rotate(.5); g.fillRect(0, 0, 8, 2); g.restore();
  g.fillStyle = '#ffd23f'; g.fillRect(-4, -20, 7, 7); g.fillStyle = '#1a1a1a'; g.fillRect(1, -18, 3, 3); g.fillStyle = '#e03030'; g.fillRect(-4, -20, 7, 2);
  g.restore();
  const ca = Math.cos(b.a), sa = Math.sin(b.a);
  wheel(x + (-HALF) * ca - 7 * sa, y + (-HALF) * sa + 7 * ca, b.rot[0]); wheel(x + HALF * ca - 7 * sa, y + HALF * sa + 7 * ca, b.rot[1]);
}
function render() {
  if (state !== 'play') return menu();
  scene(); drawTrack(); drawBike(); g.save(); g.translate(-camX, -camY); PP.drawParts(); g.restore();
  PP.rect(0, 0, W, 12, 'rgba(20,20,40,.7)');
  PP.text((li + 1) + '. ' + TR[li], 3, 3, { c: '#ffd23f' }); PP.text(t.toFixed(1) + 'S', 168, 3, { c: '#fff' });
  const m = MEDAL[li]; PP.text('GOLD ' + m[0].toFixed(0) + 'S', 206, 3, { c: '#ffd23f' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#3a3a5a' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#3a3a5a' })) { state = 'levels'; return; }
  const pr = Math.min(1, bike.x / T.finish); PP.rect(60, 15, 200, 3, 'rgba(0,0,0,.35)'); PP.rect(60, 15, 200 * pr, 3, '#ffd23f'); T.cps.forEach(c => PP.rect(60 + 200 * c / T.finish, 14, 1, 5, '#fff'));
  if (msgT > 0) PP.text(msg, W / 2, 28, { a: 'c', c: '#fff', sh: K });
  PP.drawV();
  if (ended && endT > .8) {
    PP.box(70, 40, 180, 100, 'rgba(20,20,40,.95)', '#ffd23f');
    PP.text('FINISH!', 160, 50, { a: 'c', s: 2, c: '#fff', sh: '#a05a20' });
    const st = t <= m[0] ? 3 : t <= m[1] ? 2 : 1; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 70, { a: 'c', s: 2, c: i < st ? ['#e0a060', '#d8d8e8', '#ffd23f'][st - 1] : '#4a4a6a' });
    PP.text('TIME ' + t.toFixed(2) + 'S   CRASHES ' + crashes, 160, 90, { a: 'c', c: '#c8d8ff' });
    PP.text(st === 3 ? 'GOLD!' : st === 2 ? 'SILVER - GOLD IS ' + m[0] + 'S' : 'BRONZE - SILVER IS ' + m[1] + 'S', 160, 100, { a: 'c', c: '#ffd23f' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'TRAILS', 84, 116, 70, 18, { fill: '#3a9a4a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 116, 70, 18, { fill: '#4a5a7a' })) load(li);
  }
}
function menu() {
  if (!T) { T = LV[0]; spawn(60); }
  camX += 20 / 60; bike.x = camX + 110; bike.y = hAt(bike.x) - 13; bike.a = Math.atan(slope(bike.x)); bike.rot[0] += .1; bike.rot[1] += .1; camY = bike.y - 120;
  scene(); drawTrack(); drawBike();
  PP.box(80, 10, 160, 38, 'rgba(20,20,40,.88)', '#ffd23f');
  PP.text('TRAIL RIDER', 160, 16, { a: 'c', s: 2, c: '#fff', sh: '#e03030' });
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 160, 35, { a: 'c', c: '#ffd23f' });
  if (state === 'menu') { if (PP.button('PLAY', 124, 62, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  g.fillStyle = 'rgba(20,20,40,.92)'; g.fillRect(0, 54, W, 140);
  LV.forEach((l, i) => { const x = 8 + (i % 5) * 62, y = 60 + Math.floor(i / 5) * 66, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 56, 26, { fill: open ? (S.stars[i] ? '#3a8a5a' : '#2a6aa8') : '#3a4a5a', disabled: !open }) && open) load(i);
    PP.wrap(TR[i], 56).forEach((ln, k) => PP.text(ln, x + 28, y + 29 + k * 8, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' }));
    for (let k = 0; k < 3; k++) PP.text('★', x + 16 + k * 12, y + 48, { a: 'c', c: k < (S.stars[i] || 0) ? '#ffd23f' : '#3a4a5a' }); });
}
PP.vbuttons([{ k: 'VK', x: 4, y: 156, w: 36, h: 36, label: '←' }, { k: 'VF', x: 44, y: 156, w: 36, h: 36, label: '→' }, { k: 'VB', x: W - 82, y: 156, w: 36, h: 36, label: 'BRK' }, { k: 'VG', x: W - 42, y: 156, w: 38, h: 36, label: 'GAS' }]);
PP.loop(update, render);
