/* Dirt Kings - an original Pixel Pocket top-down rally game */
const W = 320, H = 200;
const g = ART.start(W, H, '#d8904a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


const THEMES = {
  desert: { n: 'DESERT', bg: '#ffd07a', bg2: '#f0b45c', road: '#d08a50', edge: '#a8602c', grip: 1, off: .55, dust: ['#e8c88a', '#c8a06a'], deco: ['cactus', 'rock', 'bush'] },
  forest: { n: 'FOREST', bg: '#6ad05a', bg2: '#4ab84a', road: '#d0a070', edge: '#9a6a44', grip: .95, off: .5, dust: ['#a89a8a', '#8a7a6a'], deco: ['tree', 'tree', 'rock', 'bush'] },
  canyon: { n: 'CANYON', bg: '#f0804a', bg2: '#d8643a', road: '#ffc890', edge: '#b0503a', grip: .9, off: .5, dust: ['#f0b88a', '#d8986a'], deco: ['rock', 'rock', 'cactus'] },
  snow: { n: 'SNOW', bg: '#f4faff', bg2: '#d4e6fa', road: '#b0c4ec', edge: '#7a90c8', grip: .62, off: .5, dust: ['#ffffff', '#d8e8f8'], deco: ['pine', 'pine', 'rock'] }
};
// stage tracks: closed loops of control points (world units)
const STAGES = [
  { n: 'DUSTY OVAL', t: 'desert', laps: 2, p: [[0, 0], [260, -20], [380, 80], [300, 200], [40, 210], [-80, 110]] },
  { n: 'PINE LOOP', t: 'forest', laps: 2, p: [[0, 0], [220, -60], [360, 20], [300, 140], [420, 240], [240, 320], [40, 260], [-60, 120]] },
  { n: 'RED MESA', t: 'canyon', laps: 2, p: [[0, 0], [180, -80], [340, -40], [300, 80], [160, 100], [260, 220], [120, 300], [-40, 220], [-90, 80]] },
  { n: 'FROST BEND', t: 'snow', laps: 2, p: [[0, 0], [240, 0], [360, 120], [240, 240], [120, 160], [0, 260], [-120, 140]] },
  { n: 'SNAKE GULLY', t: 'desert', laps: 2, p: [[0, 0], [140, -90], [280, -10], [420, -100], [540, 20], [440, 160], [300, 100], [160, 200], [20, 140], [-80, 60]] },
  { n: 'HAIRPINS', t: 'forest', laps: 2, p: [[0, 0], [300, -40], [330, 60], [80, 80], [60, 170], [340, 160], [380, 280], [40, 320], [-100, 200], [-80, 60]] },
  { n: 'CANYON RUN', t: 'canyon', laps: 2, p: [[0, 0], [160, 40], [300, -60], [460, 0], [500, 160], [360, 260], [380, 380], [200, 420], [80, 320], [-60, 360], [-140, 200], [-80, 80]] },
  { n: 'ICE CROWN', t: 'snow', laps: 3, p: [[0, 0], [200, -80], [380, -20], [300, 100], [460, 180], [360, 320], [180, 260], [120, 380], [-60, 320], [-20, 180], [-140, 80]] }
];
const HW = 17; // half road width
let S = PP.load('dirt-kings', { best: [], open: 1 });
const save = () => PP.save('dirt-kings', S);
let state = 'menu', st = 0, path, car, cam, t, lapT, lap, laps, prog, lastIdx, cps, tracks, dust, deco, ghost, rec, recT, countdown, ctl = null, clock = 0, lapTimes, bestLapT, msg = '', msgT = 0, fin = null, sel = 0;
const MEDAL = [[17.5, 20, 24], [23.5, 27, 32], [25.5, 29, 35], [27.5, 31, 38], [31.5, 36, 44], [35, 40, 48], [36, 41, 50], [66.5, 76, 92]];
const ghosts = {};
function build(i) {
  const P = STAGES[i].p, out = []; const n = P.length;
  for (let k = 0; k < n; k++) { const p0 = P[(k - 1 + n) % n], p1 = P[k], p2 = P[(k + 1) % n], p3 = P[(k + 2) % n]; const seg = Math.max(8, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6));
    for (let s = 0; s < seg; s++) { const u = s / seg, u2 = u * u, u3 = u2 * u; out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); } }
  return out; }
function nearestIdx(x, y, from, span) { let b = from, bd = 1e9; const n = path.length; for (let k = -span; k <= span; k++) { const i = ((from + k) % n + n) % n, d = (path[i][0] - x) ** 2 + (path[i][1] - y) ** 2; if (d < bd) { bd = d; b = i; } } return [b, Math.sqrt(bd)]; }
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function start(i) {
  st = i; path = build(i); const T = THEMES[STAGES[i].t], R = rnd(1000 + i * 77);
  const a = Math.atan2(path[1][1] - path[0][1], path[1][0] - path[0][0]);
  car = { x: path[0][0] - Math.cos(a) * 10, y: path[0][1] - Math.sin(a) * 10, a, vx: 0, vy: 0, steer: 0, bump: 0 };
  cam = { x: car.x, y: car.y }; t = 0; lapT = 0; lap = 1; laps = STAGES[i].laps; lastIdx = 0; prog = 0; cps = 0; tracks = []; dust = []; lapTimes = []; countdown = 1.8; fin = null; msgT = 0;
  // scenery: placed away from the road
  deco = []; let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; path.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  for (let k = 0; k < 900 && deco.length < 170; k++) { const x = minX - 160 + R() * (maxX - minX + 320), y = minY - 120 + R() * (maxY - minY + 240); let d = 1e9; for (const p of path) d = Math.min(d, Math.hypot(p[0] - x, p[1] - y)); if (d < HW + 12) continue; if (deco.some(o => Math.hypot(o.x - x, o.y - y) < 14)) continue; deco.push({ x, y, k: T.deco[Math.floor(R() * T.deco.length)], s: R() }); }
  deco.forEach(o => o.r = o.k === 'bush' ? 0 : o.k === 'rock' ? 5 : 4);
  // the roadside marker posts
  ghost = ghosts[i] || null; rec = []; recT = 0; state = 'race'; PP.sfx('click');
}
function surface(x, y) { const [, d] = nearestIdx(x, y, lastIdx, 40); return d <= HW ? 'road' : 'off'; }
function finish() { const time = t; fin = { time, medal: MEDAL[st].findIndex(m => time <= m) }; const b = S.best[st]; fin.pb = !b || time < b; if (fin.pb) { S.best[st] = time; ghosts[st] = rec.slice(); } if (fin.medal >= 0 && fin.medal <= 2 && S.open < st + 2) S.open = Math.min(STAGES.length, st + 2); save(); state = 'done'; PP.sfx(fin.medal >= 0 ? 'win' : 'lose'); }
const MUS_G = PP.genSong('dirt-kings', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'race') return;
  if (countdown > 0) { const c0 = Math.ceil(countdown); countdown -= dt; if (Math.ceil(countdown) !== c0 && c0 > 1) PP.sfx('tick'); if (countdown <= 0) PP.sfx('power'); return; }
  t += dt; lapT += dt;
  let gas, brake, steer;
  if (ctl) { const c = ctl(); gas = c.gas; brake = c.brake; steer = c.steer; }
  else { gas = PP.down('ArrowUp', 'KeyW', 'gas', 'Space'); brake = PP.down('ArrowDown', 'KeyS', 'brk'); steer = (PP.down('ArrowRight', 'KeyD', 'rt') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA', 'lt') ? 1 : 0); }
  const T = THEMES[STAGES[st].t], surf = surface(car.x, car.y), onRoad = surf === 'road';
  const fx = Math.cos(car.a), fy = Math.sin(car.a); let fwd = car.vx * fx + car.vy * fy, lat = -car.vx * fy + car.vy * fx;
  const maxV = onRoad ? 175 : 175 * T.off, grip = (onRoad ? T.grip : T.grip * .8);
  if (gas) fwd += 150 * dt * (fwd < maxV ? 1 : 0); if (brake) fwd -= (fwd > 0 ? 260 : 90) * dt; if (fwd < -55) fwd = -55;
  fwd -= fwd * (onRoad ? .25 : 1.4) * dt; if (fwd > maxV) fwd -= (fwd - maxV) * 3 * dt;
  car.steer += (steer - car.steer) * Math.min(1, dt * 10);
  const sp = Math.abs(fwd), turn = car.steer * Math.min(1, sp / 55) * (2.9 - Math.min(1, sp / 175) * .7) * Math.sign(fwd || 1);
  car.a += turn * dt;
  const slide = Math.abs(lat); lat -= lat * Math.min(1, dt * 7 * grip * (brake && sp > 60 ? .45 : 1));
  car.vx = fx * fwd - fy * lat; car.vy = fy * fwd + fx * lat;
  // obstacles
  const nx = car.x + car.vx * dt, ny = car.y + car.vy * dt; let hit = null; for (const o of deco) if (o.r && Math.hypot(o.x - nx, o.y - ny) < o.r + 5) { hit = o; break; }
  if (hit) { const dx = nx - hit.x, dy = ny - hit.y, d = Math.hypot(dx, dy) || 1, vn = (car.vx * dx + car.vy * dy) / d; if (vn < 0) { car.vx -= 1.6 * vn * dx / d; car.vy -= 1.6 * vn * dy / d; car.vx *= .5; car.vy *= .5; if (car.bump <= 0) { PP.sfx('hit'); PP.shake(3); car.bump = .3; } } }
  else { car.x = nx; car.y = ny; }
  if (car.bump > 0) car.bump -= dt;
  // dust and tyre marks
  const speed = Math.hypot(car.vx, car.vy);
  if (speed > 40 && Math.random() < dt * (onRoad ? 30 : 45)) dust.push({ x: car.x - fx * 7 + (Math.random() - .5) * 4, y: car.y - fy * 7 + (Math.random() - .5) * 4, r: 2 + Math.random() * 2, l: .7 + Math.random() * .5, m: 1.2, c: PP.pick(T.dust) });
  if (slide > 26 || (brake && speed > 50)) { for (const s of [-1, 1]) tracks.push([car.x - fx * 5 + fy * 3 * s, car.y - fy * 5 - fx * 3 * s, 7]); if (tracks.length > 700) tracks.splice(0, 2); if (Math.random() < dt * 8) PP.sfx('tick'); }
  dust.forEach(d => { d.l -= dt; d.r += dt * 4; }); dust = dust.filter(d => d.l > 0);
  // progress
  const [idx] = nearestIdx(car.x, car.y, lastIdx, 20); const n = path.length;
  const step = ((idx - lastIdx + n * 1.5) % n) - n / 2; prog += step; lastIdx = idx;
  const q = Math.floor(prog / (n / 4)); if (q > cps) cps = q;
  if (prog >= n * lap) { lapTimes.push(lapT); lapT = 0; if (lap >= laps) return finish(); lap++; msg = lap === laps ? 'FINAL LAP' : 'LAP ' + lap; msgT = 1.6; PP.sfx('coin'); }
  recT += dt; if (recT >= .05) { recT = 0; rec.push([Math.round(car.x), Math.round(car.y), +car.a.toFixed(2)]); }
  cam.x += (car.x + car.vx * .35 - cam.x) * Math.min(1, dt * 5); cam.y += (car.y + car.vy * .35 - cam.y) * Math.min(1, dt * 5);
}
// ---------- drawing ----------
/* the rally car from above, facing right, 8 to a unit */
const cspA = q => art('csp' + q, 162, 114, c => { const l = ART.mix(q, '#ffffff', .5), d = ART.mix(q, '#301050', .35); for (const x of [38, 112]) for (const y of [12, 86]) { Q(c, x - 3, y - 2, 34, 20, K); Q(c, x, y + 1, 28, 14, '#4a4a6a'); for (let k = 0; k < 4; k++) Q(c, x + 2 + k * 7, y + 1, 3, 14, '#6a6a90'); } const P = [[10, 30], [20, 20], [128, 20], [150, 34], [156, 57], [150, 80], [128, 94], [20, 94], [10, 84]], S9 = k => P.map(([x, y]) => [83 + (x - 83) * k, 57 + (y - 57) * (k * 1.02 - .03)]); tri(c, P, K); tri(c, S9(.93), q); tri(c, [[24, 25], [126, 25], [142, 35], [30, 33]], l); tri(c, [[24, 89], [126, 89], [142, 79], [30, 81]], d); Q(c, 18, 47, 130, 7, '#ffffff'); Q(c, 18, 60, 130, 7, '#ffffff'); tri(c, [[96, 30], [120, 38], [120, 76], [96, 84]], K); tri(c, [[99, 36], [115, 41], [115, 73], [99, 78]], '#5ac8ff'); tri(c, [[99, 36], [106, 38], [106, 58], [99, 62]], '#d8f6ff'); Q(c, 52, 29, 46, 56, K); Q(c, 56, 33, 38, 48, q); Q(c, 56, 33, 38, 5, l); el(c, 75, 57, 15, 15, '#ffffff'); el(c, 75, 57, 11, 11, K); Q(c, 72, 49, 6, 16, '#ffd23f'); Q(c, 36, 34, 15, 46, K); Q(c, 40, 38, 8, 38, '#5ac8ff'); Q(c, 2, 20, 14, 74, K); Q(c, 5, 24, 8, 66, d); for (const y of [28, 78]) { Q(c, 140, y, 11, 9, '#fff4a0'); Q(c, 14, y, 7, 9, '#ff4a4a'); } });
function carSprite(x, y, a, body, ghostA) { if (!ghostA) { g.save(); g.translate(x + 1.6, y + 2.4); g.rotate(a); PP.rect(-8.6, -5, 17.6, 10, 'rgba(30,10,50,.3)'); g.restore(); } ART.put(cspA(body), x, y, .118, { rot: a, a: ghostA || 1 }); }
const dcA = (k, sn) => art('dk' + k + sn, 78, 84, c => { if (k === 'tree') { Q(c, 33, 56, 13, 24, K); Q(c, 36, 56, 7, 20, '#a8602c'); for (const [o, q] of [[4, K], [0, '#2f9a4a']]) for (const [x, y, r] of [[22, 44, 17], [56, 44, 17], [39, 26, 22], [39, 50, 18]]) el(c, x, y, r + o, r + o, q); for (const [x, y, r] of [[18, 37, 8], [35, 17, 11], [54, 37, 7], [40, 45, 6]]) el(c, x, y, r, r * .8, '#7ae06a'); } if (k === 'pine') { Q(c, 34, 62, 11, 18, K); Q(c, 37, 62, 5, 15, '#a8602c'); for (const [y, w] of [[64, 32], [46, 26], [28, 19]]) { tri(c, [[39 - w, y + 5], [39, y - 25], [39 + w, y + 5]], K); tri(c, [[39 - w + 6, y], [39, y - 18], [39 + w - 6, y]], '#3a9a88'); tri(c, [[39 - w * .6, y - 8], [39, y - 18], [39 + w * .6, y - 8], [39 + w * .2, y - 3], [39, y - 8], [39 - w * .25, y - 2]], '#ffffff'); } } if (k === 'cactus') { const f9 = (q, w) => { c.lineCap = 'round'; line(c, 39, 74, 39, 18, q, 17 + w); line(c, 39, 52, 17, 48, q, 9 + w); line(c, 17, 48, 17, 32, q, 9 + w); line(c, 39, 44, 61, 40, q, 9 + w); line(c, 61, 40, 61, 24, q, 9 + w); c.lineCap = 'butt'; }; f9(K, 8); f9('#4ac05a', 0); line(c, 34, 70, 34, 18, '#a8f07a', 4); el(c, 39, 10, 7, 6, K); el(c, 39, 10, 5, 4, '#ff7ab8'); } if (k === 'rock') { tri(c, [[6, 66], [12, 38], [30, 22], [54, 26], [70, 48], [72, 68], [58, 78], [16, 76]], K); const q = sn ? '#9aa8d8' : '#b08a90'; tri(c, [[11, 64], [16, 41], [32, 27], [52, 31], [66, 50], [67, 66], [56, 73], [18, 71]], q); tri(c, [[11, 64], [16, 41], [32, 27], [52, 31], [38, 44], [24, 62]], ART.mix(q, '#ffffff', .5)); tri(c, [[66, 50], [67, 66], [56, 73], [28, 71], [50, 58]], ART.mix(q, '#301050', .35)); if (sn) tri(c, [[13, 48], [16, 40], [32, 26], [52, 30], [64, 47], [50, 40], [40, 46], [28, 40]], '#ffffff'); } if (k === 'bush') { for (const [o, q] of [[4, K], [0, '#8ab83a']]) for (const [x, y, r] of [[22, 60, 13], [56, 60, 13], [39, 52, 17]]) el(c, x, y, r + o, r + o * .9, q); for (const [x, y] of [[20, 54], [37, 43], [56, 55]]) el(c, x, y, 6, 4, '#d8f07a'); } });
function decoDraw(o, sx, sy) { const k = o.k === 'tree' || o.k === 'pine' ? .27 : o.k === 'rock' ? .19 : o.k === 'cactus' ? .22 : .16; ART.shade(sx + 2, sy + 3, 78 * k * .4, 78 * k * .15, .28); ART.put(dcA(o.k, STAGES[st].t === 'snow' ? 1 : 0), sx, sy + 4 - 40 * k, k, {}); }
const gtA = k => art('gt' + k, 288, 288, c => { const T = THEMES[k], Z = ART.rnd(k.length * 7 + 3), l = ART.mix(T.bg, '#ffffff', .4); Q(c, 0, 0, 288, 288, T.bg); for (let i = 0; i < 9; i++) { const x = 30 + Z() * 228, y = 26 + Z() * 236, r = 14 + Z() * 14; el(c, x, y, r, r * .5, ART.mix(T.bg, T.bg2, .5)); } for (let i = 0; i < 26; i++) { const x = 8 + Z() * 270, y = 12 + Z() * 268; if (k === 'forest') { line(c, x, y, x - 4, y - 9, T.bg2, 3); line(c, x + 4, y, x + 7, y - 8, l, 3); if (i % 6 === 0) { for (const [a, b] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) el(c, x + a, y + b - 14, 3, 3, i % 12 ? '#ffffff' : '#ffb0d8'); el(c, x, y - 14, 3, 3, '#ffd23f'); } } else { Q(c, x, y, 16, 4, T.bg2); Q(c, x, y - 3, 16, 3, l); } } });
function world() { ART.pace();
  const T = THEMES[STAGES[st].t], ox = Math.round(cam.x - W / 2), oy = Math.round(cam.y - H / 2 - 6);
  for (let y = -((oy % 96) + 96) % 96; y < H; y += 96) for (let x = -((ox % 96) + 96) % 96; x < W; x += 96) g.drawImage(gtA(STAGES[st].t), x, y, 96, 96);
  const P = () => { g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x - ox, y - oy) : g.moveTo(x - ox, y - oy)); g.closePath(); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  P(); g.strokeStyle = K; g.lineWidth = HW * 2 + 9; g.stroke(); P(); g.strokeStyle = T.edge; g.lineWidth = HW * 2 + 7; g.stroke(); g.setLineDash([7, 7]); g.lineCap = 'butt'; P(); g.strokeStyle = ART.mix(T.edge, '#ffffff', .35); g.lineWidth = HW * 2 + 7; g.stroke(); g.setLineDash([]); P(); g.strokeStyle = T.road; g.lineWidth = HW * 2; g.stroke();
  P(); g.strokeStyle = ART.mix(T.road, '#ffffff', .18); g.lineWidth = HW * 1.7; g.stroke(); P(); g.strokeStyle = T.road; g.lineWidth = HW * .9; g.stroke(); g.setLineDash([3, 11]); P(); g.strokeStyle = ART.mix(T.road, T.edge, .5); g.lineWidth = HW * 1.3; g.stroke(); P(); g.strokeStyle = ART.mix(T.road, '#ffffff', .1); g.lineWidth = HW * 1.16; g.stroke(); g.setLineDash([]);
  // ruts
  g.setLineDash([2, 6]); P(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.stroke(); g.setLineDash([]);
  // start line
  const a = Math.atan2(path[1][1] - path[0][1], path[1][0] - path[0][0]); g.save(); g.translate(path[0][0] - ox, path[0][1] - oy); g.rotate(a); for (let i = -HW; i < HW; i += 3) for (let j = 0; j < 2; j++) { g.fillStyle = ((i / 3 + j) & 1) ? '#fff' : '#34344a'; g.fillRect(j * 3 - 3, i, 3, 3); } g.restore();
  tracks.forEach(([x, y]) => { ART.puff(x - ox, y - oy, 1.3, 'rgba(70,30,40,.32)'); });
  // marker posts on corners
  for (let i = 0; i < path.length; i += 6) { const p = path[i], q = path[(i + 1) % path.length], nx = -(q[1] - p[1]), ny = q[0] - p[0], l = Math.hypot(nx, ny) || 1; for (const s of [-1, 1]) { const x = p[0] + nx / l * (HW + 5) * s - ox, y = p[1] + ny / l * (HW + 5) * s - oy; if (x > -4 && x < W + 4 && y > -4 && y < H + 4 && i % 12 === 0) { ART.shade(x, y + 3, 3, 1, .3); PP.rect(x - 2, y - 7, 4.4, 10, K); PP.rect(x - 1.2, y - 6.2, 2.8, 8.4, s > 0 ? '#ff4a4a' : '#ffffff'); PP.rect(x - 1.2, y - 3.6, 2.8, 2.6, s > 0 ? '#ffffff' : '#ff4a4a'); } } }
  const items = deco.filter(o => o.x - ox > -12 && o.x - ox < W + 12 && o.y - oy > -16 && o.y - oy < H + 12);
  if (ghost && state === 'race' && countdown <= 0) { const gi = Math.min(ghost.length - 1, Math.floor(t / .05)); const gp = ghost[gi]; if (gp) carSprite(gp[0] - ox, gp[1] - oy, gp[2], '#c8d8ff', .45); }
  items.filter(o => o.y < car.y).forEach(o => decoDraw(o, o.x - ox, o.y - oy));
  dust.forEach(d => { g.globalAlpha = Math.min(.7, d.l); g.fillStyle = d.c; g.beginPath(); g.arc(d.x - ox, d.y - oy, d.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  carSprite(car.x - ox, car.y - oy, car.a, '#ff4a4a');
  items.filter(o => o.y >= car.y).forEach(o => decoDraw(o, o.x - ox, o.y - oy));
  const k = STAGES[st].t; LIVE.theme = { desert: 'desert', forest: 'grass', canyon: 'desert', snow: 'snow' }[k]; LIVE.bg = { desert: '#e0a050', forest: '#4aa040', canyon: '#c8603a', snow: '#8ab0e0' }[k]; LIVE.air('clouds', ox, oy); LIVE.air({ desert: 'dust', forest: 'leaves', canyon: 'dust', snow: 'snow' }[k], ox, oy);
}
function fmt(s) { if (s == null) return '--'; const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
function minimap(x0, y0, w, h) { let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; path.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  const sc = Math.min(w / (maxX - minX), h / (maxY - minY)); const m = ([x, y]) => [x0 + (x - minX) * sc + (w - (maxX - minX) * sc) / 2, y0 + (y - minY) * sc + (h - (maxY - minY) * sc) / 2];
  g.beginPath(); path.forEach((p, i) => { const [a, b] = m(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke();
  return m; }
const mdA = i => art('md' + i, 48, 60, c => { tri(c, [[8, 0], [22, 0], [30, 24], [18, 28]], K); tri(c, [[40, 0], [26, 0], [18, 24], [30, 28]], K); tri(c, [[12, 2], [20, 2], [27, 22], [20, 25]], '#ff4a5a'); tri(c, [[36, 2], [28, 2], [21, 22], [28, 25]], '#4a8aff'); el(c, 24, 39, 20, 20, K); el(c, 24, 39, 16, 16, MC[i]); el(c, 24, 39, 12, 12, ART.mix(MC[i], '#ffffff', .45)); tri(c, [...Array(10)].map((_, k) => { const a = -1.571 + k * .628, r = k % 2 ? 4 : 9; return [24 + Math.cos(a) * r, 39 + Math.sin(a) * r]; }), MC[i]); el(c, 17, 31, 4, 3, '#ffffff'); });
const MC = ['#ffd23f', '#d8d8e8', '#d8905a'], MN = ['GOLD', 'SILVER', 'BRONZE'];
function render() {
  if (state === 'menu') return menu();
  world();
  PP.rect(0, 0, W, 14, K); PP.rect(0, 0, W, 13, '#24285c'); PP.rect(0, 0, W, 1.2, '#7a8ad8');
  PP.text(STAGES[st].n, 4, 3, { c: '#ffd23f' }); PP.text('LAP ' + Math.min(lap, laps) + '/' + laps, 150, 3, { a: 'c', c: '#fff' }); PP.text(fmt(t), W - 4, 3, { a: 'r', c: '#fff' });
  if (S.best[st]) PP.text('BEST ' + fmt(S.best[st]), W - 4, 16, { a: 'r', c: '#c8d8ff', sh: K });
  const m = minimap(W - 62, 26, 56, 40); const [cx, cy] = m([car.x, car.y]); ART.puff(cx, cy, 3.2, K); ART.puff(cx, cy, 2.2, '#ff4a4a');
  const sp = Math.round(Math.hypot(car.vx, car.vy) * .6); PP.text(sp + ' KMH', 4, 16, { c: '#fff', sh: K });
  if (state === 'race' && countdown > 0) { const c = Math.ceil(countdown); PP.text(c > 1 ? 'READY' : 'SET', W / 2, 70, { a: 'c', s: 3, c: '#ffd23f', sh: K }); } else if (state === 'race' && t < .7) PP.text('GO!', W / 2, 70, { a: 'c', s: 3, c: '#5af07a', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'race') { PP.drawV(); if (PP.button('II', 4, 26, 18, 14)) state = 'pause'; }
  if (state === 'pause') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(94, 48, 132, 108, '#24285c'); PP.text('PAUSED', W / 2, 58, { a: 'c', s: 2, c: '#fff' }); if (PP.button('RESUME', 110, 84, 100, 18, { fill: '#5af07a' })) state = 'race'; if (PP.button('RESTART', 110, 106, 100, 18)) start(st); if (PP.button('STAGES', 110, 128, 100, 18)) state = 'menu'; }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(40, 28, 240, 148, '#24285c'); PP.rect(41, 29, 238, 22, '#8ae06a');
    PP.text('STAGE COMPLETE', W / 2, 33, { a: 'c', s: 2, c: K }); PP.text(fmt(fin.time), W / 2, 58, { a: 'c', s: 2, c: '#ffd23f' });
    if (fin.medal >= 0) { ART.put(mdA(fin.medal), W / 2, 88, .5, { rot: Math.sin(clock * 3) * .08 }); PP.text(MN[fin.medal] + ' MEDAL', W / 2, 104, { a: 'c', c: MC[fin.medal] }); }
    else PP.text('NO MEDAL - BRONZE IS ' + fmt(MEDAL[st][2]), W / 2, 90, { a: 'c', c: '#ff8a6a' });
    PP.text(fin.pb ? 'NEW PERSONAL BEST!' : 'BEST ' + fmt(S.best[st]), W / 2, 116, { a: 'c', c: fin.pb ? '#5af07a' : '#c8c8c8' });
    PP.text('LAPS ' + lapTimes.map(fmt).join('  '), W / 2, 128, { a: 'c', c: '#a89a8a' });
    if (PP.button('RETRY', 52, 146, 64, 20)) start(st); if (PP.button('STAGES', 128, 146, 64, 20)) state = 'menu';
    const can = st + 1 < STAGES.length && S.open > st + 1; if (PP.button('NEXT', 204, 146, 64, 20, { fill: '#5af07a', disabled: !can }) && can) start(st + 1); }
}
function menu() {
  ART.pace(); still('dkm', c => { ART.sky(c, 0, 0, 960, 300, '#ff8a5a', '#ffe0a0', 12); el(c, 480, 220, 110, 110, 'rgba(255,250,200,.6)'); for (const [x, w, h] of [[-20, 200, 110], [150, 150, 70], [640, 160, 80], [770, 220, 130]]) { tri(c, [[x, 262], [x + 24, 262 - h], [x + w - 24, 262 - h], [x + w, 262]], '#e8704a'); tri(c, [[x, 262], [x + 24, 262 - h], [x + 60, 262 - h], [x + 50, 262]], '#ffa078'); Q(c, x + 14, 262 - h * .5, w - 28, 6, '#c8543a'); } ART.sky(c, 0, 258, 960, 342, '#f0b068', '#c87a44', 7); for (let k = 0; k < 40; k++) { const x = (k * 197) % 960, y = 280 + (k * 61) % 310; Q(c, x, y, 26, 4, '#b86a3a'); Q(c, x, y - 4, 26, 4, '#ffd098'); } });
  for (const s of [-1, 1]) { const x = W / 2 + s * 130, y = 19; for (let k = 0; k < 4; k++) { const u = (clock * 1.5 + k * .25) % 1; ART.puff(x - s * (12 + u * 18), y + 3 - u * 5, 2 + u * 4, 'rgba(255,232,190,' + (.8 - u * .8) + ')'); } ART.put(cspA(s < 0 ? '#ff4a4a' : '#4a9aff'), x + Math.sin(clock * 9) * .6, y, .17, {}); }
  ART.title(['DIRT KINGS'], 7, ['#ffe04a'], clock, 3);
  PP.text(PP.isTouch ? 'GAS AND BRAKE ON THE RIGHT - STEER ON THE LEFT' : 'ARROWS OR WASD - BRAKE INTO BENDS TO SLIDE', W / 2, 35, { a: 'c', c: '#ffffff', sh: K });
  STAGES.forEach((s, i) => { const x = 12 + (i % 4) * 76, y = 48 + Math.floor(i / 4) * 72, T = THEMES[s.t], open = i < S.open;
    if (!open) { PP.button('LOCKED', x, y, 70, 66, { disabled: true }); PP.text('GET A MEDAL', x + 35, y + 53, { a: 'c', c: '#c8d0ff' }); return; } PP.box(x, y, 70, 66, T.bg, K, '#ffffff'); PP.rect(x + 1, y + 1, 68, 12, '#24285c'); PP.rect(x + 1, y + 47, 68, 18, 'rgba(255,255,255,.55)');
    if (open) { const sv = path; path = build(i); g.save(); g.beginPath(); g.rect(x + 2, y + 2, 66, 62); g.clip(); const m = minimap(x + 9, y + 17, 52, 26); g.restore(); path = sv; PP.text(s.n, x + 35, y + 3.6, { a: 'c', c: '#ffffff' });
      const b = S.best[i], md = b ? MEDAL[i].findIndex(v => b <= v) : -1; PP.text(b ? fmt(b) : T.n, x + (md >= 0 ? 28 : 35), y + 52, { a: 'c', c: K }); if (md >= 0) ART.put(mdA(md), x + 59, y + 53, .36, {});
      if (PP.ptr.hit && PP.inRect(PP.ptr, x, y, 70, 66)) start(i); }
    else { PP.text('LOCKED', x + 35, y + 26, { a: 'c', c: '#6a5a48' }); PP.text('GET A MEDAL', x + 35, y + 38, { a: 'c', c: '#6a5a48' }); } });
}
PP.vbuttons([{ k: 'lt', x: 6, y: 152, w: 40, h: 40, label: '←' }, { k: 'rt', x: 52, y: 152, w: 40, h: 40, label: '→' }, { k: 'brk', x: 228, y: 152, w: 40, h: 40, label: 'B' }, { k: 'gas', x: 274, y: 152, w: 40, h: 40, label: '↑' }]);
PP.loop(update, render);
