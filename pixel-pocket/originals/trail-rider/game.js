/* Trail Rider - an original Pixel Pocket racing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#8ad0f0'), K = '#1a1a2a';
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
  if (air) { airT += dt; spin += bike.a - a0; } else { if (wasAir && airT > .5) { const f = Math.floor(Math.abs(spin) / (Math.PI * 2) + .15); if (f > 0) { msg = f > 1 ? f + 'X FLIP!' : 'FLIP!'; msgT = 1.2; PP.sfx('power'); t = Math.max(0, t - f); PP.floatText('-' + f + ' SEC', bike.x, bike.y - 20, '#ffd23f'); } else if (airT > 1) { msg = 'BIG AIR!'; msgT = .8; } } airT = 0; spin = 0; }
  if (!ctl) PP.sfx && gas && Math.random() < .05 && PP.sfx('engine');
  bike.rot[0] += bike.vx * dt / WR; bike.rot[1] += bike.vx * dt / WR;
  if (cp < T.cps.length && bike.x > T.cps[cp]) { cp++; PP.sfx('coin'); msg = 'CHECKPOINT'; msgT = 1; }
  if (bike.x > T.finish) { ended = true; PP.sfx('win'); const m = MEDAL[li], st = t <= m[0] ? 3 : t <= m[1] ? 2 : 1; S.stars[li] = Math.max(S.stars[li] || 0, st); if (S.best[li] == null || t < S.best[li]) S.best[li] = +t.toFixed(2); save(); PP.burst(bike.x, bike.y - 20, 50, ['#ff5a5a', '#ffd23f', '#5af0ff', '#7af07a'], 120, 1.2, 100); }
  if (bike.x < 20) { bike.x = 20; bike.vx = Math.max(0, bike.vx); }
  camX += (bike.x - 110 + bike.vx * .3 - camX) * Math.min(1, dt * 4); camY += (bike.y - 115 - camY) * Math.min(1, dt * 4);
}
// ---------- drawing ----------
const { R: Q, el, oe, tri, line, art } = EDU;
const LOOK = [{ s: ['#4aa8f0', '#d4f2ff'], a: '#84ccb4', b: '#5cb870', t: '#58b848', l: '#a8f070', d: '#2f8038', e: ['#a4683e', '#84502e', '#643a26'] }, { s: ['#4ab0b8', '#dcf8e4'], a: '#5aa890', b: '#38845c', t: '#3f9c48', l: '#8ade70', d: '#1f6a3a', e: ['#86583c', '#6a422e', '#4e3024'] }, { s: ['#f0844a', '#ffe8b8'], a: '#d88a60', b: '#b05c40', t: '#f0a848', l: '#ffe08a', d: '#b86a30', e: ['#c86a40', '#a65034', '#823c2c'] }, { s: ['#f0a848', '#fff4c8'], a: '#e8c078', b: '#d0a058', t: '#f4d480', l: '#fff4c0', d: '#c89848', e: ['#e0b060', '#c8944c', '#a8783c'] }, { s: ['#5a8cd0', '#e8f6ff'], a: '#a8c0e0', b: '#c8daee', t: '#ffffff', l: '#ffffff', d: '#b0ccec', e: ['#8494b8', '#6a7aa0', '#546288'] }];
const ti = () => T ? THEMES.indexOf(T.theme) : 0;
function scene() { const n = ti(), Z = LOOK[n]; ART.bg('trs' + n, c => { ART.sky(c, 0, 0, W, H, Z.s[0], Z.s[1], 14); const a = n === 4 ? '#fffbe8' : '#fff2a8'; el(c, 262, 44, 20, 20, ART.mix(Z.s[0], a, .35)); el(c, 262, 44, 14, 14, a); el(c, 260, 42, 10, 10, '#ffffff'); });
  for (let i = 0; i < 6; i++) { const x = ((i * 83 - camX * (.04 + (i % 3) * .03)) % 440 + 440) % 440 - 60; ART.put(n === 2 ? ART.tinted('cloud', '#ffa078', .35) : ART.deco('cloud'), x, 32 + (i * 29) % 54, .5 + (i % 3) * .22, { a: .9, flip: i % 2 }); }
  const o = [{ trees: 'round', size: 6 }, { trees: 'fir', size: 7, n: 34 }, { peaks: 5, amp: 6 }, { amp: 16 }, { peaks: 3, snow: 1 }][n], p = [{ trees: 'round', size: 10, n: 16 }, { trees: 'fir', size: 11, n: 30 }, { peaks: 3, amp: 9 }, { amp: 12 }, { trees: 'fir', size: 9, n: 24 }][n]; const y = PP.clamp(-camY * .12, -16, 24); PP.rect(0, 150 + y, W, 60, Z.b); ART.roll(ART.hills('tra' + n, Z.a, { y: 96, ...o }), camX * .15, 68 + y); ART.roll(ART.hills('trb' + n, Z.b, { y: 140, ...p }), camX * .32, 76 + y); }
/* the track is painted once in 320 px pieces at double size */
let pieces = {}, piecesOf = null;
function piece(k) { if (piecesOf !== T) { pieces = {}; piecesOf = T; } if (pieces[k]) return pieces[k]; const m = pieces[k] = document.createElement('canvas'); m.width = 640; m.height = 720; const c = m.getContext('2d'), Z = LOOK[ti()], r = ART.rnd((k + 2) * 71 + li * 13 + 5), pit = x => T.pits.some(p => x > p.x0 && x < p.x1), n = ti(), Y = X => Math.round(hAt(k * 320 + X / 2) * 2);
  for (let X = 0; X < 640; X++) { const x = k * 320 + X / 2, y = Y(X), w = Math.round(Math.sin(x * .11) * 2 + Math.sin(x * .37) * 2), pt = pit(x); Q(c, X, y, 1, 760, Z.e[0]); Q(c, X, y + 44 + w * 2, 1, 760, Z.e[1]); Q(c, X, y + 100 + w * 3, 1, 760, Z.e[2]); if (pt) { Q(c, X, y, 1, 3, K); continue; } Q(c, X, y - 2, 1, 2, K); Q(c, X, y, 1, 4, Z.l); Q(c, X, y + 4, 1, 9 + w, Z.t); Q(c, X, y + 13 + w, 1, 3, Z.d); if (n === 2 || n === 3) { Q(c, X, y + 32 + w, 1, 2, Z.e[1]); Q(c, X, y + 64 - w, 1, 2, Z.e[2]); } }
  for (let j = 0; j < 90; j++) { const X = r() * 640, y = Y(X) + 24 + r() * 200, z = 2 + r() * 5; if (j % 3) Q(c, X, y, z, 2, ART.mix(Z.e[1], j % 2 ? '#ffffff' : '#100818', .2)); else { oe(c, X, y, z, z * .7, ART.mix(Z.e[1], '#c8c8dc', .55), ART.mix(Z.e[2], '#100818', .4)); Q(c, X - z * .4, y - z * .4, z * .6, 1, '#e8e4f0'); } }
  if (n < 2) for (let j = 0; j < 60; j++) { const X = r() * 640, y = Y(X); if (pit(k * 320 + X / 2)) continue; line(c, X, y, X - 2, y - 5, Z.t); line(c, X, y, X + 1, y - 7, Z.l); line(c, X, y, X + 3, y - 4, Z.d); if (j % 6 === 0) { Q(c, X, y - 9, 1, 8, Z.d); el(c, X, y - 10, 2, 2, ['#ff7a9a', '#ffd23f', '#ffffff'][j / 6 % 3]); } } return m; }
const cactus = art('trcac', 40, 52, c => { const V = (x, y, w, h) => { el(c, x, y, w + 1, w + 1, K); Q(c, x - w - 1, y, w * 2 + 3, h, K); }, U = (x, y, w, h) => { el(c, x, y, w, w, '#4ab06a'); Q(c, x - w, y, w * 2 + 1, h, '#4ab06a'); Q(c, x - w + 1, y, 1, h, '#a0ec9a'); }; V(20, 9, 5, 43); V(8, 20, 3, 13); V(32, 15, 3, 14); Q(c, 7, 29, 26, 8, K); U(20, 9, 5, 43); U(8, 20, 3, 12); U(32, 15, 3, 13); Q(c, 6, 30, 27, 5, '#4ab06a'); for (let y = 10; y < 50; y += 6) Q(c, 20, y, 1, 2, '#ffffff'); el(c, 20, 3, 3, 2, '#ff6a9a'); });
function drawTrack() { const Z = LOOK[ti()], th = T.theme, k0 = Math.floor(camX / 320);
  T.pits.forEach(p => { const sx = p.x0 - camX, w = p.x1 - p.x0; if (sx > W || sx + w < 0) return; const y = p.y - camY, a = ti() === 2 ? ['#d8502a', '#ff9a3a', '#ffe08a'] : ['#2f7ad8', '#5ab4f4', '#ffffff']; PP.rect(sx, y, w, 200, a[0]); PP.rect(sx, y, w, 6, a[1]); });
  for (let k = k0; k <= k0 + 1; k++) { g.drawImage(piece(k), Math.round((k * 320 - camX) * 3) / 3, Math.round(-camY * 3) / 3, 320, 360); } PP.rect(0, 360 - camY, W, 200, Z.e[2]);
  T.pits.forEach(p => { const sx = p.x0 - camX, w = p.x1 - p.x0; if (sx > W || sx + w < 0) return; const y = p.y - camY, a = ti() === 2 ? '#ffe08a' : '#ffffff'; for (let x = 1; x < w - 3; x += 7) PP.rect(sx + x, y + Math.sin(clock * 3 + x * .3) * 1, 5, 1.2, a); });
  T.decor.forEach(d => { const x = d.x - camX, y = d.y - camY; if (x < -60 || x > W + 60) return;
    if (d.k === 'log') { ART.put(art('trlog', 96, 14, c => { Q(c, 2, 0, 92, 13, K); Q(c, 3, 2, 90, 9, '#a8683a'); Q(c, 3, 2, 90, 3, '#dca064'); Q(c, 3, 9, 90, 2, '#6a3c22'); for (let q = 14; q < 86; q += 17) line(c, q, 6, q + 9, 6, '#6a3c22'); oe(c, 5, 6, 4, 5, '#f0c890'); el(c, 5, 6, 2, 3, '#c08a50'); }), x + 23, y + 2.4, .5); }
    if (d.k === 'tree') { const n = ti(); if (n === 3 || n === 2) ART.base(cactus, x + 3, y + 1, .62); else ART.stand(n === 0 ? 'tree' : n === 4 ? 'pine' : 'fir', x + 3, y + 1, .85 + (d.x % 5) * .05, { rot: Math.sin(clock * 1.5 + d.x) * .012 }); } if (d.k === 'rock') ART.stand('rock', x + 5, y + 1.5, .7); });
  const flag = (x, y, h, c, l) => { PP.rect(x - 1, y - h, 2.8, h + 1, K); PP.rect(x - .3, y - h + .7, 1.4, h, '#f4f6ff'); for (let k = 0; k < 14; k++) { const w = Math.sin(clock * 7 - k * .5) * k * .09; PP.rect(x + 2 + k, y - h + w, 1.4, 10.4 - k * .15, K); PP.rect(x + 2 + k, y - h + .8 + w, 1.4, 8.8 - k * .15, k % 7 < 5 ? c : l); } };
  T.cps.forEach((c, i) => { const x = c - camX, y = hAt(c) - camY; if (x < -20 || x > W + 10) return; if (i < cp) ART.glow(x + 8, y - 22, 14, '#5aff8a', .35); flag(x, y, 27, i < cp ? '#4ac85a' : '#ffc22b', '#fff'); });
  { const x = T.finish - camX, y = hAt(T.finish) - camY; if (x > -40 && x < W + 20) { [x, x + 32].forEach(X => { PP.rect(X - 2, y - 52, 5, 54, K); PP.rect(X - 1, y - 51, 3, 52, '#e8503a'); PP.rect(X - 1, y - 51, 1, 52, '#ffa088'); }); PP.rect(x - 4, y - 58, 43, 15, K); for (let k = 0; k < 10; k++) for (let j = 0; j < 3; j++) PP.rect(x - 2 + k * 4, y - 56 + j * 4, 3.7, 3.7, (k + j) % 2 ? '#fff' : '#2a2a44'); } } }
const wheelA = art('trwh', 28, 28, c => { el(c, 14, 14, 13, 13, K); el(c, 14, 14, 11, 11, '#3a3a50'); for (let k = 0; k < 12; k++) { const a = k * .5236; Q(c, 14 + Math.cos(a) * 12 - 1, 14 + Math.sin(a) * 12 - 1, 3, 3, '#5a5a78'); } el(c, 14, 14, 8, 8, '#d8e0f4'); el(c, 14, 14, 6, 6, '#4a5478'); for (let k = 0; k < 3; k++) { const a = k * 1.047; line(c, 14 - Math.cos(a) * 7, 14 - Math.sin(a) * 7, 14 + Math.cos(a) * 7, 14 + Math.sin(a) * 7, '#d8e0f4'); } oe(c, 14, 14, 2, 2, '#ffc22b'); });
const wheel = (x, y, rot) => ART.put(wheelA, x, y, .5, { rot });
/* bike and rider at double size, middle of the picture = middle of the bike; lean 0 sits, 1 forward, 2 back */
const bikeA = q => art('trbike' + q, 88, 104, c => { const X = x => 44 + x * 2, Y = y => 52 + y * 2, L = (a, b, d, e, f, w) => { line(c, X(a), Y(b), X(d), Y(e), K, w + 3); line(c, X(a), Y(b), X(d), Y(e), f, w); };
  L(-3, 1, -13, 7, '#8a94b8', 3); L(8, -6, 13, 7, '#d8e0f4', 3); L(9, -8, 11, -1, '#ffc22b', 3); /* exhaust */ L(-2, 3, -15, 0, '#b8c0d8', 3); /* engine */ oe(c, X(0), Y(2), 9, 7, '#6a7498'); for (let k = 0; k < 3; k++) Q(c, X(-3), Y(0) + k * 4, 12, 1, '#c4d0ec'); oe(c, X(1), Y(3), 3, 3, '#ffc22b');
  tri(c, [[X(-18), Y(-7)], [X(-6), Y(-6)], [X(10), Y(-9)], [X(9), Y(-1)], [X(-4), Y(1)], [X(-10), Y(-2)]], K); tri(c, [[X(-16), Y(-6)], [X(-6), Y(-5)], [X(9), Y(-7.5)], [X(8), Y(-2)], [X(-4), Y(0)], [X(-9), Y(-3)]], '#f0403a'); tri(c, [[X(-16), Y(-6)], [X(-6), Y(-5)], [X(9), Y(-7.5)], [X(8.5), Y(-5.5)], [X(-6), Y(-3.4)]], '#ff9484'); Q(c, X(1), Y(-5), 9, 7, '#ffffff'); Q(c, X(2.2), Y(-4.4), 3, 5, K); Q(c, X(-9), Y(-8), 22, 5, K); Q(c, X(-8.5), Y(-7.4), 20, 3, '#4a4a6a'); tri(c, [[X(9), Y(0)], [X(20), Y(1)], [X(18), Y(-2)], [X(11), Y(-4)]], K); tri(c, [[X(10.5), Y(-1)], [X(17.5), Y(-.3)], [X(16.5), Y(-1.4)], [X(11), Y(-2.8)]], '#ffffff'); L(8, -9, 5, -12, '#5a6078', 2);
  /* rider */ const d = q === 1 ? 3 : q === 2 ? -4 : 0; L(-2, -7, 4, -3, '#2c56c8', 5); L(4, -3, 1, 3, '#2c56c8', 4); oe(c, X(2), Y(4), 6, 3, '#e8ecf8'); L(-2, -8, -1 + d, -15, '#3a7af0', 9); Q(c, X(-4 + d * .7), Y(-13), 13, 3, '#ffffff'); L(0 + d, -15, 4 + d * .4, -11, '#6aa4ff', 4); L(4 + d * .4, -11, 6, -11.4, '#6aa4ff', 4); oe(c, X(6), Y(-11.4), 3, 3, '#ffc22b');
  const hx = X(-.5 + d * 1.2), hy = Y(-20 + Math.abs(d) * .3); oe(c, hx, hy, 10, 10, '#ffc22b'); el(c, hx - 3, hy - 5, 5, 3, '#fff0a8'); Q(c, hx - 9, hy - 2, 12, 3, '#f0403a'); oe(c, hx + 6, hy + 1, 5, 4, '#3a3a5a'); Q(c, hx + 4, hy - 1, 6, 2, '#a4dcff'); tri(c, [[hx + 2, hy - 8], [hx + 15, hy - 7], [hx + 5, hy - 3]], K); tri(c, [[hx + 4, hy - 7], [hx + 12, hy - 6.4], [hx + 5, hy - 5]], '#f0403a'); });
function drawBike() { if (crashT > 0 && Math.floor(clock * 12) % 2) return; const b = bike, x = b.x - camX, y = b.y - camY, ca = Math.cos(b.a), sa = Math.sin(b.a), gy = hAt(b.x) - camY; ART.shade(x, gy + 1, Math.max(5, 17 - (gy - y) * .08), 2.4, Math.max(.08, .3 - (gy - y) * .002));
  wheel(x - HALF * ca - 7 * sa, y - HALF * sa + 7 * ca, b.rot[0]); wheel(x + HALF * ca - 7 * sa, y + HALF * sa + 7 * ca, b.rot[1]); ART.put(bikeA(b.w > 1.2 ? 1 : b.w < -1.2 ? 2 : 0), x, y, .5, { rot: b.a });
  const gas = state === 'play' && !ended && PP.down('ArrowUp', 'KeyW', 'Space', 'VG'); if (gas && Math.random() < .5) { PP.parts.push({ x: b.x - 16 * ca, y: b.y - 16 * sa, vx: b.vx * .5 - 30 * ca, vy: -12, t: .45, c: '#e8e8f4a0', g: -20, sz: 2 }); if (b.ground[0]) PP.parts.push({ x: b.x - HALF * ca - 7 * sa, y: b.y + 11, vx: b.vx * .3 - 50, vy: -40 - Math.random() * 40, t: .4, c: LOOK[ti()].e[0], g: 240, sz: 2 }); } }
function render() {
  ART.pace(); if (state !== 'play') return menu();
  scene(); drawTrack(); drawBike(); g.save(); g.translate(-camX, -camY); PP.drawParts(); g.restore();
  ART.hud(12);
  PP.text((li + 1) + '. ' + TR[li], 3, 3, { c: '#ffd23f' }); PP.text(t.toFixed(1), 168, 3, { c: '#fff' });
  const m = MEDAL[li]; PP.text('GOLD ' + m[0].toFixed(0), 206, 3, { c: '#ffd23f' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#3a3a5a' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#3a3a5a' })) { state = 'levels'; return; }
  const pr = Math.min(1, bike.x / T.finish); ART.bar(60, 15, 200, 5, pr, '#ffc22b'); T.cps.forEach((c, i) => { el(g, 60 + 200 * c / T.finish, 17.4, 2.4, 2.4, K); el(g, 60 + 200 * c / T.finish, 17.4, 1.6, 1.6, i < cp ? '#6aea7a' : '#fff'); });
  if (msgT > 0) PP.text(msg, W / 2, 28, { a: 'c', c: '#fff', sh: K });
  PP.drawV();
  if (ended && endT > .8) {
    PP.rect(0, 0, W, H, 'rgba(20,20,60,.45)'); ART.panel(60, 34, 200, 108); PP.rect(62, 36, 196, 22, '#8ae06a');
    PP.text('FINISH!', 160, 40, { a: 'c', s: 2, c: K });
    const st = t <= m[0] ? 3 : t <= m[1] ? 2 : 1; for (let i = 0; i < 3; i++) ART.star(134 + i * 26, 74, i < st, .95);
    PP.text('TIME ' + t.toFixed(2) + '   CRASHES ' + crashes, 160, 92, { a: 'c', c: K });
    PP.text(st === 3 ? 'GOLD!' : st === 2 ? 'SILVER - GOLD IS ' + m[0] : 'BRONZE - SILVER IS ' + m[1], 160, 103, { a: 'c', c: '#a86a00' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'TRAILS', 84, 118, 70, 18, { fill: '#8ae06a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 118, 70, 18, { fill: '#8ad4ff' })) load(li);
  }
}
function menu() {
  if (!T) { T = LV[0]; spawn(60); }
  camX += 20 / 60; bike.x = camX + 110; bike.y = hAt(bike.x) - 13; bike.a = Math.atan(slope(bike.x)); bike.rot[0] += .1; bike.rot[1] += .1; camY = bike.y - 120;
  scene(); drawTrack(); drawBike();
  ART.title(['TRAIL RIDER'], 9, ['#ffc22b'], clock, 3.4);
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 160, 42, { a: 'c', c: '#fff', sh: K });
  if (state === 'menu') { if (PP.button('PLAY', 120, 58, 80, 24, { fill: '#8ae06a', s: 1.5 }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  PP.rect(0, 54, W, 140, 'rgba(24,28,70,.88)'); PP.rect(0, 54, W, 1, '#8a9af0'); PP.rect(0, 193, W, 1, '#8a9af0');
  LV.forEach((l, i) => { const x = 8 + (i % 5) * 62, y = 60 + Math.floor(i / 5) * 66, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 56, 26, { fill: ['#a4ec8a', '#8ae0b8', '#ffb08a', '#ffe08a', '#c8e4ff'][Math.floor(i / 2)], disabled: !open, s: 1.5 }) && open) load(i);
    PP.wrap(TR[i], 56).forEach((ln, k) => PP.text(ln, x + 28, y + 29 + k * 8, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' }));
    for (let k = 0; k < 3; k++) ART.star(x + 15 + k * 13, y + 51, k < (S.stars[i] || 0), .45); });
}
PP.vbuttons([{ k: 'VK', x: 4, y: 156, w: 36, h: 36, label: '←' }, { k: 'VF', x: 44, y: 156, w: 36, h: 36, label: '→' }, { k: 'VB', x: W - 82, y: 156, w: 36, h: 36, label: 'BRK' }, { k: 'VG', x: W - 42, y: 156, w: 38, h: 36, label: 'GAS' }]);
PP.loop(update, render);
