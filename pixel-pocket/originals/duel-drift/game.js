/* Duel Drift - an original Pixel Pocket drift racer */
const W = 320, H = 200;
const g = ART.start(W, H, '#0b0b18'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const carImg = (B, D) => art('ddc' + B, 90, 54, c => { [[14, 0], [14, 44], [60, 0], [60, 44]].forEach(([x, y]) => { Q(c, x, y, 18, 10, K); Q(c, x + 3, y + 2, 12, 6, '#5a5a80'); }); tri(c, [[2, 8], [72, 5], [88, 18], [88, 36], [72, 49], [2, 46]], K); tri(c, [[5, 11], [71, 8], [84, 20], [84, 34], [71, 46], [5, 43]], B); tri(c, [[5, 11], [71, 8], [76, 13], [5, 16]], '#ffffff'); Q(c, 5, 38, 66, 5, D); Q(c, 24, 13, 34, 28, K); Q(c, 27, 15, 20, 24, D); Q(c, 47, 15, 9, 24, '#d0f4ff'); Q(c, 25, 15, 4, 24, '#8ad4ff'); Q(c, 58, 24, 26, 6, '#ffffff'); Q(c, 5, 24, 19, 6, '#ffffff'); Q(c, 0, 6, 8, 42, K); Q(c, 2, 8, 4, 38, D); el(c, 81, 17, 3, 3, '#fff6b0'); el(c, 81, 37, 3, 3, '#fff6b0'); });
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
  T = t; path = catmull(t.pts, 24); img = document.createElement('canvas'); img.width = W * 3; img.height = H * 3; const c = img.getContext('2d'), n9 = TRACKS.indexOf(t); ddScene(c, n9, t); c.save(); c.scale(3, 3);
  for (let i = 0; i < 40; i++) { const f9 = PP.pick(['#ff4fd8', '#2bd3ff', '#ffd23f']), x9 = PP.ri(0, W), y9 = PP.ri(0, H); PP.ri(4, 14); PP.ri(4, 14); if (path.every(p => Math.hypot(p[0] - x9, p[1] - y9) > RW / 2 + 9) && y9 > 16) { c.fillStyle = 'rgba(10,6,40,.35)'; c.beginPath(); c.ellipse(x9 + 1, y9 + 1, 4, 2, 0, 0, 7); c.fill(); c.fillStyle = K; c.fillRect(x9 - .8, y9 - 6, 1.8, 7); c.beginPath(); c.arc(x9, y9 - 7, 2.6, 0, 7); c.fill(); c.fillStyle = f9; c.beginPath(); c.arc(x9, y9 - 7, 1.9, 0, 7); c.fill(); } }
  c.lineJoin = 'round'; stroke(c, RW + 14, 'rgba(8,6,36,.35)'); stroke(c, RW + 11, t.glow + '55'); stroke(c, RW + 7, K); stroke(c, RW + 5, '#ffffff'); stroke(c, RW + 5, t.glow, [7, 7]); stroke(c, RW + 1, K); stroke(c, RW, ['#4a4a6e', '#44486e', '#5a4e66'][n9]); stroke(c, RW - 7, ['#54547a', '#4e527a', '#645870'][n9]); stroke(c, 1.2, 'rgba(255,255,255,.55)', [5, 6]);
  const a = path[0], b = path[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(ang); for (let i = -RW / 2; i < RW / 2; i += 3) for (let j = 0; j < 3; j++) { c.fillStyle = ((i / 3 | 0) + j) % 2 ? '#fff' : K; c.fillRect(j * 3 - 4, i, 3, 3); } c.restore(); c.restore();
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mc = m.getContext('2d'); stroke(mc, RW + 2, '#000'); maskData = mc.getImageData(0, 0, W, H).data;
  skids = document.createElement('canvas'); skids.width = W * 3; skids.height = H * 3; skids.getContext('2d').scale(3, 3);
}
function ddScene(c, n, t) { const r = ART.rnd(n + 6), B = [['#2a3a8a', '#32469c'], ['#2c2a74', '#363488'], ['#3a5a4a', '#446a54']][n]; for (let y = 0; y < 600; y += 48) for (let x = 0; x < 960; x += 48) { Q(c, x, y, 48, 48, (x + y) / 48 % 2 ? B[0] : B[1]); if (n < 2) Q(c, x, y, 48, 1, 'rgba(255,255,255,.08)'); } const far = (x, y, d) => t && path.every(p => Math.hypot(p[0] * 3 - x, p[1] * 3 - y) > d); const box = (x, y, w, h, z, f, l) => { Q(c, x + 6, y + 8, w, h, 'rgba(8,6,36,.35)'); Q(c, x - 2, y - z - 2, w + 4, h + z + 4, K); Q(c, x, y - z + h, w, z, f); Q(c, x, y - z, w, h, l); };
  for (let k = 0; k < 260; k++) { const x = 20 + r() * 900, y = 70 + r() * 510, q = r(), w = 22 + r() * 26, h = 18 + r() * 18; if (!far(x + w / 2, y + h / 2, 78)) continue; if (n === 0) { if (q < .35) { const f = [['#d8483a', '#ff7a6a'], ['#3f7ae0', '#7ab0ff'], ['#e8a02a', '#ffd06a'], ['#2f9a6a', '#6ad8a0']][k % 4]; box(x, y, 44, 18, 14, f[0], f[1]); for (let z = 4; z < 44; z += 7) Q(c, x + z, y + 4, 2, 14, 'rgba(20,10,60,.3)'); } } else if (n === 1) { if (q < .6) { const z = 20 + r() * 34, f = [['#4a3a9a', '#7a68d8'], ['#2a5aa8', '#5a96e8'], ['#8a3a8a', '#d06ad0']][k % 3]; box(x, y, w, h, z, f[0], f[1]); for (let a = 4; a < w - 4; a += 7) for (let b = 4; b < z - 3; b += 7) Q(c, x + a, y - z + h + b, 4, 4, (a * 3 + b * 5 + k) % 4 ? '#ffe49a' : '#3a2a7a'); } } else { if (q < .75) { const a = ART.deco(q < .5 ? 'pine' : q < .62 ? 'rock' : 'bush'), s = 1 + r() * .6; c.imageSmoothingEnabled = false; c.drawImage(a, x - a.width * s / 2, y - a.height * s, a.width * s, a.height * s); } } } }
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
function drawCar(k) { ART.shade(k.x + 1.5, k.y + 2, 8, 5, .3); if (k.boost > 0) for (let i = 0; i < 4; i++) ART.puff(k.x - Math.cos(k.a) * (9 + i * 3), k.y - Math.sin(k.a) * (9 + i * 3), 3 - i * .6 + Math.sin(PP.time * 40 + i) * .5, i % 2 ? '#ffffff' : k.car.col); if (k.slide > 18) for (let i = 0; i < 3; i++) ART.puff(k.x - Math.cos(k.a) * (7 + i * 2.6) + Math.sin(PP.time * 30 + i * 2) * 2, k.y - Math.sin(k.a) * (7 + i * 2.6) + Math.cos(PP.time * 26 + i) * 2, 2 + i * .8, 'rgba(255,255,255,' + (.6 - i * .15) + ')'); ART.put(k.car.img, k.x, k.y, .2, { rot: k.a }); }
function draw() {
  if (state === 'menu') return drawMenu();
  ART.pace(); g.drawImage(img, 0, 0, W, H); g.drawImage(skids, 0, 0, W, H); cars.forEach(drawCar); PP.drawParts();
  ART.hud(12);
  cars.forEach((k, i) => { const x = i ? W - 4 : 4, al = i ? 'r' : 'l'; PP.text((k.human ? (players === 2 ? 'P' + k.human : 'YOU') : 'CPU') + ' LAP ' + Math.min(LAPS, k.lap + 1) + '/' + LAPS, x, 3, { a: al, c: k.car.col }); const mx = i ? W - 150 : 90; ART.bar(mx, 3, 60, 7, k.meter, k.car.col); if (k.meter >= 1) PP.text('BOOST!', mx + 30, 3, { a: 'c', c: K }); });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? T.n : '' + n, W / 2, 80, { a: 'c', c: '#fff', s: n > 3 ? 2 : 4, sh: K }); if (!PP.isTouch) PP.text(players === 2 ? 'P1: WASD + Q BOOST     P2: ARROWS + ENTER BOOST' : 'ARROWS DRIVE  SPACE BOOST', W / 2, 120, { a: 'c', c: '#fff', sh: K }); PP.text('DRIFT THROUGH CORNERS TO FILL YOUR BOOST!', W / 2, 132, { a: 'c', c: '#ffd23f', sh: K }); }
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(22,14,72,.5)'); ART.panel(40, 38, 240, 106, '#24285c'); PP.rect(41, 39, 238, 28, win.car.col); const wn = win.human ? (players === 2 ? 'P' + win.human + ' WINS!' : 'YOU WIN!') : 'CPU WINS'; PP.text(wn, W / 2, 46, { a: 'c', c: K, s: 2 }); cars.forEach((k, i) => PP.text((k.human ? (players === 2 ? 'P' + k.human : 'YOU') : 'CPU') + '  BEST LAP ' + (k.bestLap ? k.bestLap.toFixed(2) : '-'), W / 2, 84 + i * 14, { a: 'c', c: k.car.col })); if (best.lap[T.n]) PP.text('TRACK RECORD ' + best.lap[T.n].toFixed(2), W / 2, 122, { a: 'c', c: '#ffd23f' }); if (cd < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
let mt = -1;
function drawMenu() {
  if (mt !== ti) { build(TRACKS[ti]); mt = ti; } ART.pace(); g.drawImage(img, 0, 0, W, H); PP.rect(0, 0, W, H, 'rgba(22,14,72,.35)'); [0, 1].forEach(i => { const q = path[Math.floor(PP.time * 26 + i * 40) % path.length], q2 = path[Math.floor(PP.time * 26 + i * 40 + 3) % path.length]; ART.put(CARS[i].img, q[0], q[1], .2, { rot: Math.atan2(q2[1] - q[1], q2[0] - q[0]) }); });
  ART.title(['DUEL DRIFT'], 20, ['#ff8ae8'], PP.time, 4);
  const row = (i, l, v, y) => { const on = sel === i; ART.panel(60, y, 200, 20, on ? '#e03ab8' : '#24285c'); PP.text(l, 70, y + 6, { c: '#fff' }); if (v) PP.text('← ' + v + ' →', 250, y + 6, { a: 'r', c: on ? '#fff' : '#2bd3ff' }); if (PP.tapped(60, y, 200, 20)) { if (i === 2) start(); else { sel = i; if (i === 0) players = 3 - players; else ti = (ti + 1) % 3; PP.sfx('click'); } } };
  row(0, 'MODE', players === 1 ? '1P VS CPU' : '2 PLAYERS', 80); row(1, 'TRACK', TRACKS[ti].n, 104); row(2, 'START!', '', 128);
  if (best.lap[TRACKS[ti].n]) PP.text('TRACK RECORD ' + best.lap[TRACKS[ti].n].toFixed(2), W / 2, 156, { a: 'c', c: '#ffd23f', sh: K });
  PP.text(PP.isTouch ? 'TAP A ROW TO CHANGE IT' : 'ARROWS TO CHOOSE, SPACE TO START', W / 2, 180, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, draw);
