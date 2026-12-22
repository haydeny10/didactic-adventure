/* Duel Drift - an original Pixel Pocket drift racer */
const W = 320, H = 200;
PP.screen(W, H, '#0b0b18');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#0b0b14', w: '#fff', c: '#7fe3ff', y: '#ffd23f' };
const carImg = (B, D) => PP.sprite(['.kkk....kkk.', 'kBBBBBBBBBBk', 'kBDDccccDBBy', 'kBDDccccDBBk', 'kBDDccccDBBk', 'kBDDccccDBBy', 'kBBBBBBBBBBk', '.kkk....kkk.'], Object.assign({}, pal, { B, D }), 1);
const CARS = [{ n: 'P1', img: carImg('#ff4fd8', '#a02a8a'), col: '#ff4fd8' }, { n: 'P2', img: carImg('#2bd3ff', '#1f6f9a'), col: '#2bd3ff' }];
const TRACKS = [
  { n: 'HARBOUR LOOP', glow: '#ff4fd8', pts: [[50, 50], [270, 44], [290, 100], [230, 120], [280, 165], [150, 176], [110, 120], [40, 150]] },
  { n: 'CITY HAIRPINS', glow: '#2bd3ff', pts: [[40, 40], [130, 40], [160, 120], [195, 40], [285, 48], [280, 120], [210, 172], [110, 172], [40, 140]] },
  { n: 'MOUNTAIN PASS', glow: '#ffd23f', pts: [[30, 60], [110, 30], [200, 70], [290, 36], [290, 120], [230, 176], [170, 120], [120, 176], [30, 150], [80, 100]] },
];
const RW = 24, LAPS = 3;
let path = [], img, maskData, T, ti = 0, players = 1, state = 'menu', cars = [], cd = 0, rt = 0, win = null, sel = 0, best = PP.load('duel-drift', { lap: {} }), skids;
function catmull(pts, n) { const out = [], L = pts.length; for (let i = 0; i < L; i++) { const p0 = pts[(i - 1 + L) % L], p1 = pts[i], p2 = pts[(i + 1) % L], p3 = pts[(i + 2) % L]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => .5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } } return out; }
function stroke(c, w, col, dash) { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.beginPath(); path.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); c.setLineDash([]); }
function build(t) {
  T = t; path = catmull(t.pts, 24); img = document.createElement('canvas'); img.width = W; img.height = H; const c = img.getContext('2d');
  c.fillStyle = '#0b0b18'; c.fillRect(0, 0, W, H); c.fillStyle = '#13132a'; for (let x = 0; x < W; x += 16) for (let y = 0; y < H; y += 16) if ((x + y) / 16 % 2) c.fillRect(x, y, 16, 16);
  for (let i = 0; i < 40; i++) { c.fillStyle = PP.pick(['#ff4fd833', '#2bd3ff33', '#ffd23f33']); c.fillRect(PP.ri(0, W), PP.ri(0, H), PP.ri(4, 14), PP.ri(4, 14)); }
  stroke(c, RW + 8, t.glow + '55'); stroke(c, RW + 4, t.glow); stroke(c, RW, '#2a2a3a'); stroke(c, 1, '#ffffff33', [3, 7]);
  const a = path[0], b = path[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(ang); for (let i = -RW / 2; i < RW / 2; i += 3) for (let j = 0; j < 2; j++) { c.fillStyle = ((i / 3 | 0) + j) % 2 ? '#fff' : '#111'; c.fillRect(j * 3 - 3, i, 3, 3); } c.restore();
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mc = m.getContext('2d'); stroke(mc, RW + 2, '#000'); maskData = mc.getImageData(0, 0, W, H).data;
  skids = document.createElement('canvas'); skids.width = W; skids.height = H;
}
const onRoad = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return false; return maskData[(y * W + x) * 4 + 3] > 100; };
function nearest(k) { let bi = k.idx, bd = 1e9; for (let d = -6; d < 14; d++) { const i = (k.idx + d + path.length) % path.length, p = path[i], dd = (p[0] - k.x) ** 2 + (p[1] - k.y) ** 2; if (dd < bd) { bd = dd; bi = i; } } return bi; }
function start() {
  build(TRACKS[ti]); const p0 = path[0], p1 = path[3], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  cars = [0, 1].map(i => ({ car: CARS[i], human: i < players ? i + 1 : 0, x: p0[0] - Math.cos(a) * 12 - Math.sin(a) * (i ? 6 : -6), y: p0[1] - Math.sin(a) * 12 + Math.cos(a) * (i ? 6 : -6), a, vx: 0, vy: 0, idx: path.length - 3, lap: 0, half: false, drift: 0, meter: 0, boost: 0, lapT: 0, bestLap: 0, done: false, t: 0, slide: 0 }));
  state = 'count'; cd = 3.4; rt = 0; win = null; PP.sfx('click');
}
const K2 = [{ l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], b: ['KeyQ', 'Space', 'ShiftLeft'] }, { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], b: ['Enter', 'ShiftRight', 'Slash'] }];
const K1 = { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], u: ['ArrowUp', 'KeyW'], d: ['ArrowDown', 'KeyS'], b: ['Space', 'ShiftLeft', 'Enter'] };
function input(k) { const m = players === 2 ? K2[k.human - 1] : K1, p = 'P' + k.human; return { l: PP.down(...m.l, p + 'L'), r: PP.down(...m.r, p + 'R'), u: PP.down(...m.u) || PP.isTouch, d: PP.down(...m.d), b: PP.hit(...m.b, p + 'B') }; }
function stepCar(k, dt) {
  let c;
  if (k.human) c = input(k); else { const look = path[(k.idx + 9) % path.length], ta = Math.atan2(look[1] - k.y, look[0] - k.x); let d = ta - k.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; c = { l: d < -.08, r: d > .08, u: true, d: false, b: k.meter >= 1 && Math.abs(d) < .15 }; }
  if (k.done) c = { l: false, r: false, u: false, d: true, b: false };
  const fx = Math.cos(k.a), fy = Math.sin(k.a), sp = k.vx * fx + k.vy * fy, side = -k.vx * fy + k.vy * fx, road = onRoad(k.x, k.y);
  const steer = (c.r ? 1 : 0) - (c.l ? 1 : 0); k.a += steer * dt * 3.4 * PP.clamp(Math.abs(sp) / 50, 0, 1);
  let acc = c.u ? 140 : c.d ? -110 : 0; if (k.boost > 0) { acc = 260; k.boost -= dt; }
  const top = (road ? 110 : 45) * (k.boost > 0 ? 1.35 : 1) * (k.human ? 1 : .96);
  let nsp = sp + acc * dt; nsp -= nsp * (road ? .4 : 2.5) * dt; nsp = PP.clamp(nsp, -40, top);
  const grip = c.u && steer && Math.abs(sp) > 60 ? 1.6 : 6; let nside = side * Math.exp(-grip * dt);
  k.vx = fx * nsp - fy * nside; k.vy = fy * nsp + fx * nside;
  k.slide = Math.abs(nside);
  if (k.slide > 18 && road) { k.meter = Math.min(1, k.meter + dt * k.slide / 160); const sc = skids.getContext('2d'); sc.fillStyle = '#00000066'; sc.fillRect(k.x - fy * 3, k.y + fx * 3, 1, 1); sc.fillRect(k.x + fy * 3, k.y - fx * 3, 1, 1); if (k.human && Math.random() < dt * 8) PP.tone({ f: 300 + PP.rnd(0, 80), d: .05, w: 'square', v: .015 }); }
  if (c.b && k.meter >= 1) { k.meter = 0; k.boost = 1.5; if (k.human) { PP.sfx('boom'); PP.shake(3); } }
  const nx = k.x + k.vx * dt, ny = k.y + k.vy * dt; if (nx < 3 || nx > W - 3) k.vx *= -.4; else k.x = nx; if (ny < 14 || ny > H - 3) k.vy *= -.4; else k.y = ny;
  const ni = nearest(k); if (ni < k.idx - path.length / 2 && k.half) { k.lap++; k.half = false; if (k.lap > 0 && k.lapT > 1) { if (!k.bestLap || k.lapT < k.bestLap) k.bestLap = k.lapT; } k.lapT = 0; if (k.lap >= LAPS && !k.done) { k.done = true; k.t = rt; if (!win) { win = k; PP.sfx('win'); } } else if (k.human) PP.sfx('tick'); }
  if (ni > path.length * .4 && ni < path.length * .6) k.half = true; k.idx = ni; k.lapT += dt;
}
const MUS_G = PP.genSong('duel-drift', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { PP.vbuttons([]); if (PP.hit(...PP.K.U)) sel = (sel + 2) % 3; if (PP.hit(...PP.K.D)) sel = (sel + 1) % 3;
    if (PP.hit(...PP.K.L, ...PP.K.R)) { if (sel === 0) players = 3 - players; if (sel === 1) ti = (ti + (PP.hit(...PP.K.R) ? 1 : 2)) % 3; PP.sfx('click'); }
    if (PP.hit('Space', 'Enter')) { if (sel === 2) start(); else sel = 2; } return; }
  PP.vbuttons(players === 1 ? [{ k: 'P1L', x: 4, y: 156, w: 40, h: 40, label: '←' }, { k: 'P1R', x: 48, y: 156, w: 40, h: 40, label: '→' }, { k: 'P1B', x: 276, y: 156, w: 40, h: 40, label: 'BOOST' }]
    : [{ k: 'P1L', x: 2, y: 160, w: 34, h: 36, label: '←' }, { k: 'P1R', x: 38, y: 160, w: 34, h: 36, label: '→' }, { k: 'P1B', x: 74, y: 160, w: 34, h: 36, label: 'B' }, { k: 'P2B', x: 212, y: 160, w: 34, h: 36, label: 'B' }, { k: 'P2L', x: 248, y: 160, w: 34, h: 36, label: '←' }, { k: 'P2R', x: 284, y: 160, w: 34, h: 36, label: '→' }]);
  if (state === 'over') { cd -= dt; if (cd < 0 && (PP.hit('Space', 'Enter') || PP.ptr.hit)) { state = 'menu'; PP.sfx('click'); } return; }
  if (state === 'count') { const b = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== b && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } return; }
  rt += dt; cars.forEach(k => stepCar(k, dt));
  const [a, b] = cars, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 8 && d > 0) { const p = (8 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const j = -rv * .9; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; PP.sfx('tick'); } }
  if (win && (cars.every(k => k.done) || rt - win.t > 4)) { state = 'over'; cd = 1; cars.forEach(k => { if (k.human && k.bestLap && (!best.lap[T.n] || k.bestLap < best.lap[T.n])) best.lap[T.n] = k.bestLap; }); PP.save('duel-drift', best); if (!win.human) PP.sfx('lose'); }
}
function drawCar(k) { g.save(); g.translate(Math.round(k.x), Math.round(k.y)); g.rotate(k.a); g.drawImage(k.car.img, -6, -4); g.restore(); if (k.boost > 0) for (let i = 0; i < 2; i++) PP.rect(k.x - Math.cos(k.a) * 8 + PP.rnd(-1, 1), k.y - Math.sin(k.a) * 8 + PP.rnd(-1, 1), 2, 2, PP.pick([k.car.col, '#fff'])); if (k.slide > 18) PP.rect(k.x - Math.cos(k.a) * 7 + PP.rnd(-2, 2), k.y - Math.sin(k.a) * 7 + PP.rnd(-2, 2), 1, 1, '#ffffff88'); }
function draw() {
  if (state === 'menu') return drawMenu();
  g.drawImage(img, 0, 0); g.drawImage(skids, 0, 0); cars.forEach(drawCar); PP.drawParts();
  PP.rect(0, 0, W, 12, '#000000aa');
  cars.forEach((k, i) => { const x = i ? W - 4 : 4, al = i ? 'r' : 'l'; PP.text((k.human ? (players === 2 ? 'P' + k.human : 'YOU') : 'CPU') + ' LAP ' + Math.min(LAPS, k.lap + 1) + '/' + LAPS, x, 3, { a: al, c: k.car.col }); const mx = i ? W - 150 : 90; PP.rect(mx, 3, 60, 5, '#222'); PP.rect(mx, 3, 60 * k.meter, 5, k.meter >= 1 ? (Math.sin(PP.time * 12) > 0 ? '#fff' : k.car.col) : k.car.col); });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? T.n : '' + n, W / 2, 80, { a: 'c', c: '#fff', s: n > 3 ? 2 : 4, sh: '#000' }); if (!PP.isTouch) PP.text(players === 2 ? 'P1: WASD + Q BOOST     P2: ARROWS + ENTER BOOST' : 'ARROWS DRIVE  SPACE BOOST', W / 2, 120, { a: 'c', c: '#fff', sh: '#000' }); PP.text('DRIFT THROUGH CORNERS TO FILL YOUR BOOST!', W / 2, 132, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); const wn = win.human ? (players === 2 ? 'P' + win.human + ' WINS!' : 'YOU WIN!') : 'CPU WINS'; PP.text(wn, W / 2, 50, { a: 'c', c: win.car.col, s: 3, sh: '#000' }); cars.forEach((k, i) => PP.text((k.human ? (players === 2 ? 'P' + k.human : 'YOU') : 'CPU') + '  BEST LAP ' + (k.bestLap ? k.bestLap.toFixed(2) + 'S' : '-'), W / 2, 96 + i * 12, { a: 'c', c: k.car.col })); if (best.lap[T.n]) PP.text('TRACK RECORD ' + best.lap[T.n].toFixed(2) + 'S', W / 2, 128, { a: 'c', c: '#ffd23f' }); if (cd < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
let mt = -1;
function drawMenu() {
  if (mt !== ti) { build(TRACKS[ti]); mt = ti; } g.drawImage(img, 0, 0); g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H);
  PP.text('DUEL', W / 2, 12, { a: 'c', c: '#ff4fd8', s: 3, sh: '#000' }); PP.text('DRIFT', W / 2, 38, { a: 'c', c: '#2bd3ff', s: 3, sh: '#000' });
  const row = (i, l, v, y) => { const on = sel === i; PP.box(60, y, 200, 20, on ? '#ff4fd8' : '#1a1a2e', '#000'); PP.text(l, 70, y + 6, { c: '#fff' }); if (v) PP.text('← ' + v + ' →', 250, y + 6, { a: 'r', c: on ? '#fff' : '#2bd3ff' }); if (PP.tapped(60, y, 200, 20)) { if (i === 2) start(); else { sel = i; if (i === 0) players = 3 - players; else ti = (ti + 1) % 3; PP.sfx('click'); } } };
  row(0, 'MODE', players === 1 ? '1P VS CPU' : '2 PLAYERS', 80); row(1, 'TRACK', TRACKS[ti].n, 104); row(2, 'START!', '', 128);
  if (best.lap[TRACKS[ti].n]) PP.text('TRACK RECORD ' + best.lap[TRACKS[ti].n].toFixed(2) + 'S', W / 2, 156, { a: 'c', c: '#ffd23f' });
  PP.text(PP.isTouch ? 'TAP A ROW TO CHANGE IT' : 'ARROWS TO CHOOSE, SPACE TO START', W / 2, 180, { a: 'c', c: '#fff' });
}
PP.loop(update, draw);
