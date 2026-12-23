/* Slot Racers - an original Pixel Pocket slot car racing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3f8a48'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, 960, 600, f), 0, 0, W, H);
const LANES = [-13.5, -4.5, 4.5, 13.5], GRIP = 760, VMAX = 270, LAPS = 8;
const COLS = [['#e83a3a', '#ff8a7a'], ['#3f7ad9', '#8ab8ff'], ['#ffd23f', '#fff0a0'], ['#5ad87a', '#b0f0c0']], NAMES = ['YOU', 'BLUE', 'GOLD', 'GREEN'];
// tracks in a 0-1 box, closed loops of control points
const TRACKS = [
  { n: 'OVAL', p: [[.18, .2], [.82, .2], [.96, .5], [.82, .8], [.18, .8], [.04, .5]] },
  { n: 'KIDNEY', p: [[.15, .18], [.6, .14], [.92, .3], [.9, .72], [.62, .86], [.5, .62], [.38, .86], [.1, .74], [.05, .42]] },
  { n: 'FIGURE EIGHT', p: [[.75, .2], [.95, .42], [.88, .78], [.66, .82], [.5, .5], [.34, .18], [.12, .22], [.05, .58], [.25, .82], [.5, .5]], cross: true },
  { n: 'HAIRPIN HILL', p: [[.08, .14], [.92, .14], [.97, .5], [.88, .88], [.7, .88], [.64, .55], [.5, .36], [.36, .55], [.3, .88], [.12, .88], [.03, .5]] },
  { n: 'SNAKE BENDS', p: [[.08, .2], [.3, .14], [.42, .34], [.58, .14], [.72, .32], [.92, .18], [.95, .6], [.75, .86], [.5, .7], [.25, .88], [.05, .66]] },
  { n: 'GRAND PRIX', p: [[.06, .3], [.25, .12], [.55, .14], [.62, .32], [.78, .12], [.95, .24], [.86, .5], [.96, .74], [.7, .88], [.55, .66], [.4, .9], [.15, .84], [.22, .6], [.04, .56]] },
];
const BX = 24, BY = 40, BW = 272, BH = 152;
let S = PP.load('slot-racers', { open: 1, best: [], wins: [] });
let state = 'menu', tr = 0, lanes, cars, clock = 0, t = 0, cd = 0, msg = '', msgT = 0, result = null, center, botThrottle = null, skids = [];
function catmull(pts, n) { const out = [], L = pts.length;
  for (let i = 0; i < L; i++) { const p0 = pts[(i - 1 + L) % L], p1 = pts[i], p2 = pts[(i + 1) % L], p3 = pts[(i + 2) % L];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  return out; }
function resample(poly, step) { const xs = [], ys = []; let acc = 0; xs.push(poly[0][0]); ys.push(poly[0][1]);
  for (let i = 1; i <= poly.length; i++) { const a = poly[i - 1], b = poly[i % poly.length]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, px = a[0], py = a[1];
    while (acc + d >= step) { const r = step - acc; px += ux * r; py += uy * r; d -= r; acc = 0; xs.push(px); ys.push(py); } acc += d; }
  return { xs, ys, n: xs.length }; }
function minRadius(xs, ys) { const n = xs.length; let mr = 1e9; for (let k = 0; k < n; k += 2) { const a = (k - 6 + n) % n, b = (k + 6) % n, a1 = Math.atan2(ys[k] - ys[a], xs[k] - xs[a]), a2 = Math.atan2(ys[b] - ys[k], xs[b] - xs[k]); let d = Math.abs(a2 - a1); if (d > Math.PI) d = Math.PI * 2 - d; if (d > 1e-4) mr = Math.min(mr, 12 / d); } return mr; }
function buildTrack(i) { const T = TRACKS[i]; let raw = catmull(T.p.map(([x, y]) => [BX + x * BW, BY + y * BH]), 24); center = resample(raw, 2);
  // smooth the line until every bend is wide enough for the inside lane
  for (let pass = 0; pass < 400 && minRadius(center.xs, center.ys) < 40; pass++) { const n = center.n, xs = center.xs.slice(), ys = center.ys.slice(); for (let k = 0; k < n; k++) { center.xs[k] = (xs[(k - 1 + n) % n] + xs[k] * 2 + xs[(k + 1) % n]) / 4; center.ys[k] = (ys[(k - 1 + n) % n] + ys[k] * 2 + ys[(k + 1) % n]) / 4; } }
  { // stretch back to fill the board
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; center.xs.forEach(x => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }); center.ys.forEach(y => { y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    center.xs = center.xs.map(x => BX + (x - x0) / (x1 - x0) * BW); center.ys = center.ys.map(y => BY + (y - y0) / (y1 - y0) * BH); }
  center = resample(center.xs.map((x, k) => [x, center.ys[k]]), 1);
  const n = center.n, nx = [], ny = [];
  for (let k = 0; k < n; k++) { const a = (k - 2 + n) % n, b = (k + 2) % n, dx = center.xs[b] - center.xs[a], dy = center.ys[b] - center.ys[a], l = Math.hypot(dx, dy); nx.push(-dy / l); ny.push(dx / l); }
  center.nx = nx; center.ny = ny; center.bi = -1;
  if (T.cross) { let bd = 1e9; for (let a = 0; a < n; a += 2) for (let b = a + Math.floor(n / 4); b < a + Math.floor(n * 3 / 4); b += 2) { const q = b % n, d = Math.hypot(center.xs[a] - center.xs[q], center.ys[a] - center.ys[q]); if (d < bd) { bd = d; center.bi = a; } } }
  lanes = LANES.map(o => { const lp = resample(center.xs.map((x, k) => [x + nx[k] * o, center.ys[k] + ny[k] * o]), 1), m = lp.n, ang = [], kk = [];
    for (let k = 0; k < m; k++) { const b = (k + 1) % m; ang.push(Math.atan2(lp.ys[b] - lp.ys[k], lp.xs[b] - lp.xs[k])); }
    for (let k = 0; k < m; k++) { let d = ang[(k + 4) % m] - ang[(k - 4 + m) % m]; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; kk.push(Math.abs(d) / 8); }
    lp.ang = ang; lp.k = kk.map((v, k) => Math.max(v, kk[(k + 1) % m], kk[(k - 1 + m) % m])); return lp; }); }
function startRace(i) { tr = i; buildTrack(i); const order = PP.shuffle([0, 1, 2, 3]);
  cars = [0, 1, 2, 3].map(c => ({ c, lane: order[c], s: 0, v: 0, lap: 0, off: 0, fx: 0, fy: 0, fa: 0, fv: 0, spin: 0, lapT: 0, best: 0, done: 0, skill: c ? [.8, .85, .9][c - 1] + i * .012 : 1, slip: 0, place: 0 }));
  t = 0; cd = 3.2; result = null; skids = []; state = 'race'; PP.sfx('click'); }
function safeSpeed(car, m) { const L = lanes[car.lane]; let tgt = VMAX; for (let d = 0; d < 230; d += 2) { const kk = L.k[Math.floor(car.s + d) % L.n]; if (kk > .001) { const vs = Math.sqrt(GRIP * m / kk), v = Math.sqrt(vs * vs + 2 * 150 * d); if (v < tgt) tgt = v; } } return tgt; }
const pos = (car) => { const L = lanes[car.lane], i = Math.floor(car.s) % L.n; return [L.xs[i], L.ys[i], L.ang[i], L.k[i]]; };
function progress(c) { return c.done ? 100 - c.done : c.lap + (c.s % lanes[c.lane].n) / lanes[c.lane].n; }
const MUS_G = PP.genSong('slot-racers', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'race') return;
  if (cd > 0) { const before = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== before && cd > 0) PP.sfx('tick'); if (cd <= 0) PP.sfx('power'); return; }
  t += dt;
  cars.forEach(car => { const L = lanes[car.lane];
    if (car.off > 0) { car.off -= dt; car.fx += Math.cos(car.fa) * car.fv * dt; car.fy += Math.sin(car.fa) * car.fv * dt; car.fv *= Math.pow(.05, dt); car.spin += dt * 14 * (car.fv / 200 + .3);
      if (car.off <= 0) { car.v = 0; PP.sfx('click'); } return; }
    if (car.done) { car.v *= Math.pow(.3, dt); car.s += car.v * dt; return; }
    let thr;
    if (car.c === 0) thr = botThrottle ? botThrottle(car) : PP.down('Space', 'ArrowUp', 'KeyW', 'Enter', 'go') || PP.ptr.down;
    else thr = car.v < safeSpeed(car, car.skill * .93);
    car.v += thr ? 240 * dt * (1 - car.v / (VMAX * 1.1)) : -170 * dt; car.v = Math.max(0, car.v);
    const kk = L.k[Math.floor(car.s) % L.n], lat = car.v * car.v * kk; car.slip = lat / GRIP;
    if (lat > GRIP) { // flies off the track
      const [x, y, a] = pos(car); car.off = 1.4; car.fx = x; car.fy = y; car.fa = a; car.fv = car.v * .9; car.spin = 0; car.v = 0; PP.sfx('boom'); PP.shake(car.c === 0 ? 4 : 1);
      if (car.c === 0) { msg = 'TOO FAST - OFF!'; msgT = 1.2; } return; }
    if (car.slip > .8 && Math.random() < .5) { const [x, y] = pos(car); skids.push({ x, y, t: 2 }); if (car.c === 0 && Math.random() < .1) PP.sfx('tick'); }
    const before = Math.floor(car.s / L.n); car.s += car.v * dt; car.lapT += dt;
    if (Math.floor(car.s / L.n) > before) { car.lap++; if (!car.best || car.lapT < car.best) car.best = car.lapT; car.lapT = 0;
      if (car.lap >= LAPS) { car.done = 1 + cars.filter(c2 => c2.done).length; if (car.c === 0) finish(); }
      else if (car.c === 0) { PP.sfx(car.lap === LAPS - 1 ? 'power' : 'coin'); msg = car.lap === LAPS - 1 ? 'FINAL LAP!' : 'LAP ' + (car.lap + 1); msgT = 1; } } });
  skids = skids.filter(s => (s.t -= dt) > 0).slice(-300);
  const order = cars.slice().sort((a, b) => progress(b) - progress(a)); order.forEach((c, i) => c.place = i + 1); }
function finish() { const me = cars[0], place = me.done; result = { place, t, best: me.best };
  if (place <= 2) S.open = Math.max(S.open, tr + 2); if (!S.best[tr] || me.best < S.best[tr]) S.best[tr] = +me.best.toFixed(2); if (place === 1) S.wins[tr] = 1; PP.save('slot-racers', S);
  PP.sfx(place === 1 ? 'win' : place <= 2 ? 'coin' : 'lose'); state = 'done'; if (place === 1) PP.burst(160, 100, 40, ['#ffd23f', '#fff', '#e83a3a'], 120, 1, 80); }
// ---------- drawing ----------
const grass = (c, seed, free) => { Q(c, 0, 0, 960, 600, '#58b050'); const r = ART.rnd(seed); for (let k = 0; k < 40; k++) el(c, r() * 960, r() * 600, 40 + r() * 90, 20 + r() * 50, k % 2 ? '#62bc58' : '#50a64a'); for (let k = 0; k < 900; k++) { const x = r() * 960, y = r() * 600; line(c, x, y, x + 1, y - 4, k % 2 ? '#7cd468' : '#449442'); } for (let k = 0; k < 90; k++) el(c, r() * 960, r() * 600, 2, 2, ['#ffffff', '#ffd23f', '#ff9ac0'][k % 3]);
  const spots = []; for (let k = 0; k < 400 && spots.length < 26; k++) { const x = 8 + r() * 304, y = 40 + r() * 152, z = 5 + r() * 4; if (!free(x, y, z) || spots.some(s => Math.hypot(s[0] - x, s[1] - y) < s[2] + z)) continue; spots.push([x, y, z]); } spots.forEach(([x, y, z], i) => { x *= 3; y *= 3; z *= 3; if (i % 6 === 5) { el(c, x + 3, y + 5, z * .7, z * .5, 'rgba(20,50,40,.35)'); oe(c, x, y, z * .6, z * .45, '#b4bcd0', '#4a526a'); el(c, x - 3, y - 3, z * .3, z * .16, '#ecf0fa'); return; } el(c, x + 5, y + 8, z, z * .9, 'rgba(20,50,40,.35)'); const cl = i % 7 === 3 ? ['#e88ab0', '#ffb8d0', '#ffe0ec'] : ['#2f8a44', '#46ac50', '#84dc6c']; el(c, x, y, z + 2, z + 2, '#1e4a30'); el(c, x, y, z, z, cl[0]); el(c, x - z * .15, y - z * .2, z * .75, z * .72, cl[1]); [[-.4, -.45, .28], [.2, -.3, .2], [-.1, .15, .18]].forEach(p => el(c, x + p[0] * z, y + p[1] * z, p[2] * z, p[2] * z * .8, cl[2])); }); };
function paintTrack(c) { const n = center.n, xs = center.xs, ys = center.ys; let sd = tr * 91 + 17; grass(c, sd, (x, y, z) => { for (let k = 0; k < n; k += 5) if (Math.hypot(xs[k] - x, ys[k] - y) < 26 + z) return false; return true; });
  c.save(); c.scale(3, 3); c.lineJoin = 'round'; const st = (w, q, ox = 0, oy = 0) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let k = 0; k < n; k += 2) c.lineTo(xs[k] + ox, ys[k] + oy); c.closePath(); c.stroke(); };
  st(48, 'rgba(20,40,50,.35)', 1.5, 3); st(47.4, K); st(45.4, '#f4f6ff'); st(40.4, '#4c5074'); st(38, '#565b82');
  /* kerbs on tight bends */ c.lineCap = 'butt'; for (let k = 0; k < n; k += 4) { const kk = lanes[1].k[Math.floor(k * lanes[1].n / n) % lanes[1].n]; if (kk > .022) for (const s of [-1, 1]) { c.strokeStyle = (k / 4) % 2 ? '#f0403a' : '#ffffff'; c.lineWidth = 3.4; c.beginPath(); for (const q of [k, k + 2, k + 4]) { const j = q % n; c.lineTo(xs[j] + center.nx[j] * 21 * s, ys[j] + center.ny[j] * 21 * s); } c.stroke(); } }
  const r = ART.rnd(sd + 3); for (let k = 0; k < 900; k++) { const j = Math.floor(r() * n), o = (r() - .5) * 37; c.fillStyle = k % 2 ? '#62689a' : '#484c70'; c.fillRect(xs[j] + center.nx[j] * o, ys[j] + center.ny[j] * o, .7, .7); }
  lanes.forEach((L, i) => { const p = () => { c.beginPath(); for (let k = 0; k < L.n; k += 2) c.lineTo(L.xs[k], L.ys[k]); c.closePath(); }; c.strokeStyle = '#a8b0d4'; c.lineWidth = 2.8; p(); c.stroke(); c.strokeStyle = '#20223a'; c.lineWidth = 1.4; p(); c.stroke(); });
  /* start line */ const x0 = xs[0], y0 = ys[0], ax = center.nx[0], ay = center.ny[0]; c.translate(x0, y0); c.rotate(Math.atan2(ay, ax)); for (let o = 0; o < 14; o++) for (let q = 0; q < 2; q++) { c.fillStyle = (o + q) % 2 ? '#ffffff' : K; c.fillRect(-20 + o * 2.86, -3 + q * 2.86, 2.9, 2.9); } c.restore(); }
function drawTrack() { still('srt' + tr, paintTrack); skids.forEach(s => { g.fillStyle = 'rgba(20,16,40,' + Math.min(.45, s.t * .28) + ')'; g.beginPath(); g.arc(s.x, s.y, 1.5, 0, 7); g.fill(); if (s.t > 1.5) { g.fillStyle = 'rgba(240,240,255,' + (s.t - 1.5) * .7 + ')'; g.beginPath(); g.arc(s.x, s.y - (2 - s.t) * 8, 2 + (2 - s.t) * 6, 0, 7); g.fill(); } }); }
const BR = 40;
function onBridge(c2) { if (center.bi < 0 || c2.off > 0) return false; const L = lanes[c2.lane], f = (Math.floor(c2.s) % L.n) / L.n * center.n; let d = f - center.bi; if (d > center.n / 2) d -= center.n; if (d < -center.n / 2) d += center.n; return Math.abs(d) < BR; }
function drawBridge() { if (center.bi < 0) return; const n = center.n, xs = center.xs, ys = center.ys, bi = center.bi;
  const seg = (w, c, ox, oy) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'butt'; g.beginPath(); for (let k = bi - BR; k <= bi + BR; k++) { const q = (k + n) % n; g.lineTo(xs[q] + ox, ys[q] + oy); } g.stroke(); };
  seg(48, 'rgba(20,20,50,.4)', 3, 5); seg(47.4, K, 0, 0); seg(45.4, '#c8d0ec', 0, 0); seg(43, '#ffffff', 0, 0); seg(40.4, '#5a6088', 0, 0); seg(38, '#666c98', 0, 0);
  for (const sd of [-1, 1]) for (let k = bi - BR; k <= bi + BR; k += 6) { const q = (k + n) % n; { const x = xs[q] + center.nx[q] * 22 * sd, y = ys[q] + center.ny[q] * 22 * sd; el(g, x, y, 1.9, 1.9, K); el(g, x, y, 1.2, 1.2, '#ffc22b'); } }
  LANES.forEach(o => { for (const [w, c] of [[2.8, '#a8b0d4'], [1.4, '#20223a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let k = bi - BR; k <= bi + BR; k++) { const q = (k + n) % n; g.lineTo(xs[q] + center.nx[q] * o, ys[q] + center.ny[q] * o); } g.stroke(); } }); }
const carA = i => art('src' + i, 66, 36, c => { const [f, l] = COLS[i], d = ART.mix(f, '#201040', .35); [[10, 0], [46, 0], [10, 26], [46, 26]].forEach(([x, y]) => { Q(c, x, y, 14, 10, K); Q(c, x + 2, y + 2, 10, 6, '#4a4668'); Q(c, x + 3, y + 3, 2, 4, '#8a86a8'); Q(c, x + 8, y + 3, 2, 4, '#8a86a8'); }); /* wings */ Q(c, 1, 5, 8, 26, K); Q(c, 2, 7, 6, 22, d); Q(c, 2, 7, 6, 4, l); Q(c, 58, 6, 7, 24, K); Q(c, 59, 8, 5, 20, f); Q(c, 59, 8, 5, 4, l);
  tri(c, [[7, 9], [42, 7], [63, 14], [63, 22], [42, 29], [7, 27]], K); tri(c, [[9, 11], [41, 9], [61, 15], [61, 21], [41, 27], [9, 25]], f); tri(c, [[9, 11], [41, 9], [61, 15], [41, 13], [9, 14]], l); tri(c, [[9, 25], [41, 27], [61, 21], [41, 23], [9, 22]], d); Q(c, 9, 16, 52, 4, '#ffffff'); Q(c, 24, 11, 17, 14, K); tri(c, [[36, 11], [43, 13], [43, 23], [36, 25]], '#6ad0ff'); oe(c, 31, 18, 5, 5, ['#ffffff', '#ffd23f', '#f0403a', '#ffffff'][i]); Q(c, 33, 15, 2, 6, K); Q(c, 12, 14, 8, 8, '#ffffff'); Q(c, 15, 15, 2, 6, K); });
function car(x, y, a, c, z = .27) { g.save(); g.translate(x + 1.2, y + 2.2); g.rotate(a); PP.rect(-9 * z / .27, -4.4 * z / .27, 18 * z / .27, 8.8 * z / .27, 'rgba(16,14,40,.35)'); g.restore(); ART.put(carA(c), x, y, z, { rot: a }); }
function render() {
  ART.pace(); if (state === 'menu') return menu();
  drawTrack();
  const drawCar = c2 => { if (c2.off > 0) car(c2.fx, c2.fy, c2.fa + c2.spin, c2.c); else { const [x, y, a] = pos(c2); car(x, y, a + (c2.slip > .75 ? (c2.slip - .75) * 1.2 : 0), c2.c); } };
  cars.filter(c2 => !onBridge(c2) && !(c2.off > 0)).forEach(drawCar); drawBridge(); cars.filter(onBridge).forEach(drawCar); cars.filter(c2 => c2.off > 0).forEach(drawCar);
  PP.drawParts();
  // HUD
  const me = cars[0]; ART.hud(30, 'rgba(26,32,72,.88)');
  PP.text('LAP ' + Math.min(LAPS, me.lap + 1) + '/' + LAPS, 6, 4, { c: '#fff' }); PP.text('POS ' + me.place + '/4', 6, 16, { c: me.place === 1 ? '#ffd23f' : '#fff' });
  PP.text(TRACKS[tr].n, W / 2, 4, { a: 'c', c: '#ffd23f' }); PP.text('TIME ' + t.toFixed(1), W / 2, 16, { a: 'c', c: '#fff' });
  PP.text('SPEED', 226, 4, { c: '#c8c8c8' }); ART.bar(260, 4, 54, 8, me.v / VMAX, '#5ac8ff');
  PP.text('GRIP', 232, 16, { c: '#c8c8c8' }); const sl = Math.min(1, me.slip); ART.bar(260, 16, 54, 8, sl, sl > .85 ? '#ff3a3a' : sl > .65 ? '#ffd23f' : '#5ad87a');
  if (cd > 0) { const n = Math.ceil(cd); PP.rect(120, 92, 82, 30, K); PP.rect(121, 93, 80, 28, '#3a4070'); PP.rect(121, 93, 80, 2, '#7a86c8'); for (let i = 0; i < 3; i++) { const on = cd < 3 - i + .2 && n <= 3, X = 135 + i * 26; el(g, X, 107, 10.4, 10.4, K); el(g, X, 107, 9, 9, on ? '#ff3a3a' : '#5a2a40'); el(g, X - 3, 104, 3, 2.4, on ? '#ffc0b0' : '#8a4a5a'); if (on) ART.glow(X, 107, 18, '#ff3a3a', .6); } PP.text(PP.isTouch ? 'HOLD THE SCREEN TO GO' : 'HOLD SPACE OR THE MOUSE TO GO', W / 2, 126, { a: 'c', c: '#fff', sh: K }); }
  else if (t < .8) PP.text('GO!', W / 2, 98, { a: 'c', s: 3, c: '#5ad87a', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(20,24,60,.5)'); const p = result.place; ART.panel(22, 32, 276, 112); PP.rect(24, 34, 272, 32, p <= 2 ? '#8ae06a' : '#ffb0a0');
    PP.text(['', '1ST PLACE!', '2ND PLACE', '3RD PLACE', '4TH PLACE'][p], W / 2, 40, { a: 'c', s: 3, c: K });
    PP.text('TIME ' + result.t.toFixed(1) + '   BEST LAP ' + result.best.toFixed(2), W / 2, 76, { a: 'c', c: K });
    PP.text(p <= 2 ? (tr < TRACKS.length - 1 ? 'NEXT TRACK UNLOCKED' : 'YOU BEAT EVERY TRACK!') : 'FINISH TOP TWO TO UNLOCK THE NEXT TRACK', W / 2, 90, { a: 'c', c: p <= 2 ? '#1f8a42' : '#c8501a' });
    if (PP.button('RACE AGAIN', 64, 112, 90, 22, { fill: '#ffd23f' })) startRace(tr); if (PP.button('TRACKS', 166, 112, 90, 22)) state = 'menu'; }
  if (state === 'race' && PP.isTouch) PP.drawV();
}
let thumbs = null;
function menu() {
  if (!thumbs) { thumbs = TRACKS.map((T, i) => { buildTrack(i); const pts = []; for (let k = 0; k < center.n; k += 6) pts.push([(center.xs[k] - BX) / BW, (center.ys[k] - BY) / BH]); return pts; }); }
  still('srmenu', c => { grass(c, 77, (x, y) => y > 74); Q(c, 0, 102, 960, 60, 'rgba(20,40,50,.35)'); Q(c, 0, 96, 960, 58, K); Q(c, 0, 99, 960, 52, '#f4f6ff'); for (let x = 0; x < 960; x += 48) { Q(c, x, 99, 24, 6, '#f0403a'); Q(c, x + 24, 145, 24, 6, '#f0403a'); } Q(c, 0, 105, 960, 40, '#565b82'); [116, 134].forEach(y => { Q(c, 0, y - 4, 960, 8, '#a8b0d4'); Q(c, 0, y - 2, 960, 4, '#20223a'); }); });
  for (let i = 0; i < 4; i++) car((i * 92 + clock * (80 + i % 2 * 26)) % 380 - 30, i % 2 ? 44.6 : 38.6, 0, i, .33); ART.title(['SLOT RACERS'], 5, ['#ffd23f'], clock, 3.4);
  PP.text('HOLD TO SPEED UP - LET GO BEFORE THE BENDS', W / 2, 59, { a: 'c', c: '#fff', sh: K });
  TRACKS.forEach((T, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 62, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 56, { disabled: !open, fill: ['#8ae06a', '#8ad4ff', '#ffd23f', '#ffa07a', '#c8a4ff', '#ff9ac0'][i] })) startRace(i);
    if (open) { g.lineJoin = 'round'; for (const [w, c] of [[6, K], [4, '#ffffff'], [2.4, '#565b82']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); thumbs[i].forEach(([px, py]) => g.lineTo(x + 10 + px * 72, y + 6 + py * 27)); g.closePath(); g.stroke(); }
      PP.text(T.n, x + 46, y + 38, { a: 'c', c: K }); PP.text((S.wins[i] ? 'WON ' : '') + (S.best[i] ? S.best[i].toFixed(2) : ''), x + 46, y + 47, { a: 'c', c: '#5a3010' }); } });
}
PP.vbuttons([{ k: 'go', x: 250, y: 140, w: 64, h: 54, label: 'GO' }]);
PP.loop(update, render);
