/* Slot Racers - an original Pixel Pocket slot car racing game */
const W = 320, H = 200;
PP.screen(W, H, '#2a3a2a'); PP.wide = 'in';
const g = PP.x, K = '#101418';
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
function drawTrack() {
  const n = center.n, xs = center.xs, ys = center.ys;
  const strokePath = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k < n; k += 2) g.lineTo(xs[k], ys[k]); g.closePath(); g.stroke(); };
  strokePath(46, '#00000044'); strokePath(44, '#f4f4f4'); strokePath(40, '#3a3a44');
  // curbs on tight bends
  for (let k = 0; k < n; k += 4) { const kk = lanes[1].k[Math.floor(k * lanes[1].n / n) % lanes[1].n]; if (kk > .022) for (const sd of [-1, 1]) { const x = xs[k] + center.nx[k] * 21 * sd, y = ys[k] + center.ny[k] * 21 * sd; PP.rect(x - 1.5, y - 1.5, 3, 3, (k / 4) % 2 ? '#e83a3a' : '#fff'); } }
  lanes.forEach(L => { g.strokeStyle = '#1a1a22'; g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k < L.n; k += 2) g.lineTo(L.xs[k], L.ys[k]); g.closePath(); g.stroke(); });
  // start line
  const x0 = xs[0], y0 = ys[0], ax = center.nx[0], ay = center.ny[0]; for (let o = -19; o < 19; o += 3) for (let r = 0; r < 2; r++) PP.rect(x0 + ax * o + (r ? 2 : 0) * -ay - 1, y0 + ay * o + (r ? 2 : 0) * ax - 1, 3, 3, (Math.floor((o + 19) / 3) + r) % 2 ? '#fff' : K);
  skids.forEach(s => PP.rect(s.x - 1, s.y - 1, 2, 2, 'rgba(0,0,0,' + Math.min(.5, s.t * .3) + ')')); }
const BR = 40;
function onBridge(c2) { if (center.bi < 0 || c2.off > 0) return false; const L = lanes[c2.lane], f = (Math.floor(c2.s) % L.n) / L.n * center.n; let d = f - center.bi; if (d > center.n / 2) d -= center.n; if (d < -center.n / 2) d += center.n; return Math.abs(d) < BR; }
function drawBridge() { if (center.bi < 0) return; const n = center.n, xs = center.xs, ys = center.ys, bi = center.bi;
  const seg = (w, c, ox, oy) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'butt'; g.beginPath(); for (let k = bi - BR; k <= bi + BR; k++) { const q = (k + n) % n; g.lineTo(xs[q] + ox, ys[q] + oy); } g.stroke(); };
  seg(50, '#00000055', 3, 4); seg(46, '#d8d8e4', 0, 0); seg(40, '#4a4a56', 0, 0);
  for (const sd of [-1, 1]) for (let k = bi - BR; k <= bi + BR; k += 6) { const q = (k + n) % n; PP.rect(xs[q] + center.nx[q] * 22 * sd - 1, ys[q] + center.ny[q] * 22 * sd - 1, 2, 2, '#8a8a9a'); }
  LANES.forEach(o => { g.strokeStyle = '#1a1a22'; g.lineWidth = 1.6; g.beginPath(); for (let k = bi - BR; k <= bi + BR; k++) { const q = (k + n) % n; g.lineTo(xs[q] + center.nx[q] * o, ys[q] + center.ny[q] * o); } g.stroke(); }); }
function car(x, y, a, c, num) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = '#00000066'; g.fillRect(-6, -2.5, 13, 7); g.fillStyle = COLS[c][0]; g.fillRect(-7, -3.5, 14, 7); g.fillStyle = COLS[c][1]; g.fillRect(-7, -3.5, 14, 1.5);
  g.fillStyle = '#1a2a3a'; g.fillRect(0, -2.5, 3, 5); g.fillStyle = '#fff'; g.fillRect(-5, -1, 3, 2); g.fillStyle = K; g.fillRect(-6, -4.5, 3, 1.5); g.fillRect(-6, 3, 3, 1.5); g.fillRect(3, -4.5, 3, 1.5); g.fillRect(3, 3, 3, 1.5);
  g.restore(); }
function scenery() { // felt table, trees and a grandstand
  g.fillStyle = '#2a5a32'; g.fillRect(0, 0, W, H); for (let i = 0; i < 160; i++) PP.rect((i * 73) % W, (i * 41) % H, 1, 1, '#326a3a');
  for (let i = 0; i < 14; i++) { const x = (i * 97 + 13) % (W - 10), y = 30 + (i * 53) % (H - 40); g.fillStyle = '#1e4a26'; g.beginPath(); g.arc(x + 1, y + 2, 5, 0, 7); g.fill(); g.fillStyle = '#3a8a4a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#5aaa5a'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, 7); g.fill(); } }
function render() {
  scenery();
  if (state === 'menu') return menu();
  drawTrack();
  const drawCar = c2 => { if (c2.off > 0) car(c2.fx, c2.fy, c2.fa + c2.spin, c2.c); else { const [x, y, a] = pos(c2); car(x, y, a + (c2.slip > .75 ? (c2.slip - .75) * 1.2 : 0), c2.c); } };
  cars.filter(c2 => !onBridge(c2) && !(c2.off > 0)).forEach(drawCar); drawBridge(); cars.filter(onBridge).forEach(drawCar); cars.filter(c2 => c2.off > 0).forEach(drawCar);
  PP.drawParts();
  // HUD
  const me = cars[0]; PP.rect(0, 0, W, 30, 'rgba(16,20,24,.8)');
  PP.text('LAP ' + Math.min(LAPS, me.lap + 1) + '/' + LAPS, 6, 4, { c: '#fff' }); PP.text('POS ' + me.place + '/4', 6, 16, { c: me.place === 1 ? '#ffd23f' : '#fff' });
  PP.text(TRACKS[tr].n, W / 2, 4, { a: 'c', c: '#ffd23f' }); PP.text('TIME ' + t.toFixed(1), W / 2, 16, { a: 'c', c: '#fff' });
  PP.text('SPEED', 226, 4, { c: '#c8c8c8' }); PP.rect(260, 5, 54, 5, '#2a2a34'); PP.rect(260, 5, 54 * Math.min(1, me.v / VMAX), 5, '#5ad87a');
  PP.text('GRIP', 232, 16, { c: '#c8c8c8' }); PP.rect(260, 17, 54, 5, '#2a2a34'); const sl = Math.min(1, me.slip); PP.rect(260, 17, 54 * sl, 5, sl > .85 ? '#ff3a3a' : sl > .65 ? '#ffd23f' : '#5ad87a');
  if (cd > 0) { const n = Math.ceil(cd); for (let i = 0; i < 3; i++) { g.fillStyle = '#101418'; g.fillRect(124 + i * 26, 96, 22, 22); g.fillStyle = cd < 3 - i + .2 && n <= 3 ? '#ff3a3a' : '#3a1a1a'; g.beginPath(); g.arc(135 + i * 26, 107, 8, 0, 7); g.fill(); } PP.text(PP.isTouch ? 'HOLD THE SCREEN TO GO' : 'HOLD SPACE OR THE MOUSE TO GO', W / 2, 126, { a: 'c', c: '#fff', sh: K }); }
  else if (t < .8) PP.text('GO!', W / 2, 98, { a: 'c', s: 3, c: '#5ad87a', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(16,20,24,.75)'; g.fillRect(0, 0, W, H); const p = result.place;
    PP.text(['', '1ST PLACE!', '2ND PLACE', '3RD PLACE', '4TH PLACE'][p], W / 2, 40, { a: 'c', s: 3, c: p === 1 ? '#ffd23f' : '#fff', sh: K });
    PP.text('TIME ' + result.t.toFixed(1) + '   BEST LAP ' + result.best.toFixed(2), W / 2, 76, { a: 'c', c: '#fff' });
    PP.text(p <= 2 ? (tr < TRACKS.length - 1 ? 'NEXT TRACK UNLOCKED' : 'YOU BEAT EVERY TRACK!') : 'FINISH IN THE TOP TWO TO UNLOCK THE NEXT TRACK', W / 2, 90, { a: 'c', c: p <= 2 ? '#5ad87a' : '#ffb86a' });
    if (PP.button('RACE AGAIN', 64, 112, 90, 22, { fill: '#ffd23f' })) startRace(tr); if (PP.button('TRACKS', 166, 112, 90, 22)) state = 'menu'; }
  if (state === 'race' && PP.isTouch) PP.drawV();
}
let thumbs = null;
function menu() {
  if (!thumbs) { thumbs = TRACKS.map((T, i) => { buildTrack(i); const pts = []; for (let k = 0; k < center.n; k += 6) pts.push([(center.xs[k] - BX) / BW, (center.ys[k] - BY) / BH]); return pts; }); }
  PP.rect(0, 0, W, H, 'rgba(16,20,24,.55)');
  PP.text('SLOT RACERS', W / 2, 10, { a: 'c', s: 3, c: '#ffd23f', sh: K }); for (let i = 0; i < 4; i++) car(118 + i * 28, 46, 0, i);
  PP.text('HOLD TO SPEED UP - LET GO BEFORE THE BENDS', W / 2, 58, { a: 'c', c: '#fff' });
  TRACKS.forEach((T, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 62, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 56, { disabled: !open })) startRace(i);
    if (open) { g.strokeStyle = '#3a3a44'; g.lineWidth = 3; g.beginPath(); thumbs[i].forEach(([px, py]) => g.lineTo(x + 8 + px * 76, y + 4 + py * 30)); g.closePath(); g.stroke();
      PP.text(T.n, x + 46, y + 38, { a: 'c', c: K }); PP.text((S.wins[i] ? 'WON ' : '') + (S.best[i] ? S.best[i].toFixed(2) : ''), x + 46, y + 47, { a: 'c', c: '#7a4a1a' }); } });
}
PP.vbuttons([{ k: 'go', x: 250, y: 140, w: 64, h: 54, label: 'GO' }]);
PP.loop(update, render);
