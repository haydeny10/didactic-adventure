/* Dirt Kings - an original Pixel Pocket top-down rally game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2a1a');
const g = PP.x, K = '#14100c';
const THEMES = {
  desert: { n: 'DESERT', bg: '#d8a85a', bg2: '#c8984a', road: '#a8784a', edge: '#8a5a32', grip: 1, off: .55, dust: ['#e8c88a', '#c8a06a'], deco: ['cactus', 'rock', 'bush'] },
  forest: { n: 'FOREST', bg: '#4a8a3a', bg2: '#3e7a32', road: '#8a7a6a', edge: '#6a5a4a', grip: .95, off: .5, dust: ['#a89a8a', '#8a7a6a'], deco: ['tree', 'tree', 'rock', 'bush'] },
  canyon: { n: 'CANYON', bg: '#b85a3a', bg2: '#a84e32', road: '#d89a6a', edge: '#9a5a3a', grip: .9, off: .5, dust: ['#f0b88a', '#d8986a'], deco: ['rock', 'rock', 'cactus'] },
  snow: { n: 'SNOW', bg: '#e8f0f8', bg2: '#d8e4f0', road: '#a8b8c8', edge: '#7a8a9a', grip: .62, off: .5, dust: ['#ffffff', '#d8e8f8'], deco: ['pine', 'pine', 'rock'] }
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
function carSprite(x, y, a, body, ghostA) {
  g.save(); g.translate(x, y); g.rotate(a); if (ghostA) g.globalAlpha = ghostA;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-7, -3, 15, 9);
  g.fillStyle = K; g.fillRect(-8, -5, 16, 10); g.fillStyle = '#222'; g.fillRect(-6, -6, 4, 12); g.fillRect(3, -6, 4, 12);
  g.fillStyle = body; g.fillRect(-7, -4, 14, 8); g.fillStyle = '#fff'; g.fillRect(-7, -1, 14, 2);
  g.fillStyle = '#2a3a5a'; g.fillRect(1, -3, 3, 6); g.fillStyle = '#5a8ac8'; g.fillRect(2, -3, 1, 6); g.fillStyle = body; g.fillRect(-4, -3, 4, 6);
  g.fillStyle = '#ffe88a'; g.fillRect(6, -4, 1, 2); g.fillRect(6, 2, 1, 2); g.fillStyle = '#ff5a3a'; g.fillRect(-7, -4, 1, 2); g.fillRect(-7, 2, 1, 2);
  g.restore(); g.globalAlpha = 1; }
function decoDraw(o, sx, sy) { const x = Math.round(sx), y = Math.round(sy);
  if (o.k === 'tree') { PP.rect(x - 1, y, 3, 5, '#5a3a1a'); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 3, y + 3, 7, 0, 7); g.fill(); g.fillStyle = '#1e4a1e'; g.beginPath(); g.arc(x, y - 3, 8, 0, 7); g.fill(); g.fillStyle = '#2e6a2a'; g.beginPath(); g.arc(x - 1, y - 4, 6, 0, 7); g.fill(); PP.rect(x - 4, y - 8, 2, 2, '#4a8a3a'); }
  else if (o.k === 'pine') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 3, y + 2, 10, 4); PP.rect(x - 1, y + 2, 2, 3, '#5a3a1a'); for (let i = 0; i < 3; i++) { PP.rect(x - 7 + i * 2, y - i * 4, 14 - i * 4, 4, '#1e4a3a'); PP.rect(x - 6 + i * 2, y - i * 4, 6 - i, 2, '#fff'); } PP.rect(x - 1, y - 13, 2, 2, '#fff'); }
  else if (o.k === 'cactus') { PP.rect(x - 2, y - 9, 5, 13, K); PP.rect(x - 1, y - 8, 3, 12, '#3a8a3a'); PP.rect(x - 5, y - 5, 3, 2, '#3a8a3a'); PP.rect(x - 5, y - 8, 2, 4, '#3a8a3a'); PP.rect(x + 3, y - 3, 3, 2, '#3a8a3a'); PP.rect(x + 4, y - 6, 2, 4, '#3a8a3a'); PP.rect(x, y - 7, 1, 9, '#5aaa4a'); }
  else if (o.k === 'rock') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5, y + 1, 12, 4); PP.rect(x - 6, y - 4, 12, 8, K); PP.rect(x - 5, y - 3, 10, 6, '#8a7a6a'); PP.rect(x - 4, y - 3, 6, 2, '#aa9a8a'); if (STAGES[st].t === 'snow') PP.rect(x - 5, y - 4, 10, 2, '#fff'); }
  else { PP.rect(x - 4, y - 2, 8, 4, '#5a7a2a'); PP.rect(x - 3, y - 3, 4, 2, '#7a9a3a'); } }
function world() {
  const T = THEMES[STAGES[st].t], ox = Math.round(cam.x - W / 2), oy = Math.round(cam.y - H / 2 - 6);
  g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
  for (let y = -((oy % 16) + 16) % 16; y < H; y += 16) for (let x = -((ox % 16) + 16) % 16; x < W; x += 16) if (((Math.floor((x + ox) / 16) * 7 + Math.floor((y + oy) / 16) * 13) % 5) === 0) PP.rect(x + 3, y + 5, 2, 1, T.bg2);
  const P = () => { g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x - ox, y - oy) : g.moveTo(x - ox, y - oy)); g.closePath(); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  P(); g.strokeStyle = T.edge; g.lineWidth = HW * 2 + 6; g.stroke(); P(); g.strokeStyle = T.road; g.lineWidth = HW * 2; g.stroke();
  P(); g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = HW; g.stroke();
  // ruts
  g.setLineDash([2, 6]); P(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.stroke(); g.setLineDash([]);
  // start line
  const a = Math.atan2(path[1][1] - path[0][1], path[1][0] - path[0][0]); g.save(); g.translate(path[0][0] - ox, path[0][1] - oy); g.rotate(a); for (let i = -HW; i < HW; i += 3) for (let j = 0; j < 2; j++) { g.fillStyle = ((i / 3 + j) & 1) ? '#fff' : K; g.fillRect(j * 3 - 3, i, 3, 3); } g.restore();
  tracks.forEach(([x, y]) => { g.fillStyle = 'rgba(40,25,10,.28)'; g.fillRect(x - ox - 1, y - oy - 1, 2, 2); });
  // marker posts on corners
  for (let i = 0; i < path.length; i += 6) { const p = path[i], q = path[(i + 1) % path.length], nx = -(q[1] - p[1]), ny = q[0] - p[0], l = Math.hypot(nx, ny) || 1; for (const s of [-1, 1]) { const x = p[0] + nx / l * (HW + 5) * s - ox, y = p[1] + ny / l * (HW + 5) * s - oy; if (x > -4 && x < W + 4 && y > -4 && y < H + 4 && i % 12 === 0) { PP.rect(x - 1, y - 4, 3, 6, K); PP.rect(x, y - 3, 1, 4, s > 0 ? '#ff5a3a' : '#fff'); } } }
  const items = deco.filter(o => o.x - ox > -12 && o.x - ox < W + 12 && o.y - oy > -16 && o.y - oy < H + 12);
  if (ghost && state === 'race' && countdown <= 0) { const gi = Math.min(ghost.length - 1, Math.floor(t / .05)); const gp = ghost[gi]; if (gp) carSprite(gp[0] - ox, gp[1] - oy, gp[2], '#c8d8ff', .45); }
  items.filter(o => o.y < car.y).forEach(o => decoDraw(o, o.x - ox, o.y - oy));
  dust.forEach(d => { g.globalAlpha = Math.min(.7, d.l); g.fillStyle = d.c; g.beginPath(); g.arc(d.x - ox, d.y - oy, d.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  carSprite(car.x - ox, car.y - oy, car.a, '#e83a3a');
  items.filter(o => o.y >= car.y).forEach(o => decoDraw(o, o.x - ox, o.y - oy));
}
function fmt(s) { if (s == null) return '--'; const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
function minimap(x0, y0, w, h) { let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; path.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  const sc = Math.min(w / (maxX - minX), h / (maxY - minY)); const m = ([x, y]) => [x0 + (x - minX) * sc + (w - (maxX - minX) * sc) / 2, y0 + (y - minY) * sc + (h - (maxY - minY) * sc) / 2];
  g.beginPath(); path.forEach((p, i) => { const [a, b] = m(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.strokeStyle = 'rgba(20,16,12,.7)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#f0e0c0'; g.lineWidth = 1.5; g.stroke();
  return m; }
const MC = ['#ffd23f', '#d8d8e8', '#d8905a'], MN = ['GOLD', 'SILVER', 'BRONZE'];
function render() {
  if (state === 'menu') return menu();
  world();
  PP.rect(0, 0, W, 13, 'rgba(20,16,12,.75)');
  PP.text(STAGES[st].n, 4, 3, { c: '#ffd23f' }); PP.text('LAP ' + Math.min(lap, laps) + '/' + laps, 150, 3, { a: 'c', c: '#fff' }); PP.text(fmt(t), W - 4, 3, { a: 'r', c: '#fff' });
  if (S.best[st]) PP.text('BEST ' + fmt(S.best[st]), W - 4, 16, { a: 'r', c: '#c8d8ff', sh: K });
  const m = minimap(W - 62, 26, 56, 40); const [cx, cy] = m([car.x, car.y]); PP.rect(cx - 1.5, cy - 1.5, 3, 3, '#ff3a3a');
  const sp = Math.round(Math.hypot(car.vx, car.vy) * .6); PP.text(sp + ' KMH', 4, 16, { c: '#fff', sh: K });
  if (state === 'race' && countdown > 0) { const c = Math.ceil(countdown); PP.text(c > 1 ? 'READY' : 'SET', W / 2, 70, { a: 'c', s: 3, c: '#ffd23f', sh: K }); } else if (state === 'race' && t < .7) PP.text('GO!', W / 2, 70, { a: 'c', s: 3, c: '#5af07a', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'race') { PP.drawV(); if (PP.button('II', 4, 26, 18, 14)) state = 'pause'; }
  if (state === 'pause') { g.fillStyle = 'rgba(20,16,12,.75)'; g.fillRect(0, 0, W, H); PP.text('PAUSED', W / 2, 60, { a: 'c', s: 2, c: '#fff' }); if (PP.button('RESUME', 110, 84, 100, 18, { fill: '#5af07a' })) state = 'race'; if (PP.button('RESTART', 110, 106, 100, 18)) start(st); if (PP.button('STAGES', 110, 128, 100, 18)) state = 'menu'; }
  if (state === 'done') { g.fillStyle = 'rgba(20,16,12,.8)'; g.fillRect(40, 30, 240, 146); g.strokeStyle = '#ffd23f'; g.strokeRect(40.5, 30.5, 239, 145);
    PP.text('STAGE COMPLETE', W / 2, 38, { a: 'c', s: 2, c: '#fff' }); PP.text(fmt(fin.time), W / 2, 58, { a: 'c', s: 2, c: '#ffd23f' });
    if (fin.medal >= 0) { g.fillStyle = MC[fin.medal]; g.beginPath(); g.arc(W / 2, 90, 9, 0, 7); g.fill(); PP.text('★', W / 2 - 2, 87, { c: K }); PP.text(MN[fin.medal] + ' MEDAL', W / 2, 104, { a: 'c', c: MC[fin.medal] }); }
    else PP.text('NO MEDAL - BRONZE IS ' + fmt(MEDAL[st][2]), W / 2, 90, { a: 'c', c: '#ff8a6a' });
    PP.text(fin.pb ? 'NEW PERSONAL BEST!' : 'BEST ' + fmt(S.best[st]), W / 2, 116, { a: 'c', c: fin.pb ? '#5af07a' : '#c8c8c8' });
    PP.text('LAPS ' + lapTimes.map(fmt).join('  '), W / 2, 128, { a: 'c', c: '#a89a8a' });
    if (PP.button('RETRY', 52, 146, 64, 20)) start(st); if (PP.button('STAGES', 128, 146, 64, 20)) state = 'menu';
    const can = st + 1 < STAGES.length && S.open > st + 1; if (PP.button('NEXT', 204, 146, 64, 20, { fill: '#5af07a', disabled: !can }) && can) start(st + 1); }
}
function menu() {
  g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = (i * 53 + clock * 20) % (W + 20) - 10, y = (i * 37) % H; PP.rect(x, y, 2, 1, '#4a3a28'); }
  PP.text('DIRT KINGS', W / 2, 8, { a: 'c', s: 3, c: '#ffb84a', sh: K });
  PP.text(PP.isTouch ? 'GAS AND BRAKE ON THE RIGHT - STEER ON THE LEFT' : 'ARROWS OR WASD - BRAKE INTO BENDS TO SLIDE', W / 2, 34, { a: 'c', c: '#c8b89a' });
  STAGES.forEach((s, i) => { const x = 12 + (i % 4) * 76, y = 48 + Math.floor(i / 4) * 72, T = THEMES[s.t], open = i < S.open;
    PP.box(x, y, 70, 66, open ? T.bg : '#2a2018', open ? '#ffd23f' : '#4a3a28');
    if (open) { const sv = path; path = build(i); g.save(); g.beginPath(); g.rect(x + 2, y + 2, 66, 62); g.clip(); const m = minimap(x + 8, y + 14, 54, 30); g.restore(); path = sv; PP.text(s.n, x + 35, y + 4, { a: 'c', c: K });
      const b = S.best[i], md = b ? MEDAL[i].findIndex(v => b <= v) : -1; PP.text(b ? fmt(b) : T.n, x + 35, y + 50, { a: 'c', c: K }); if (md >= 0) { g.fillStyle = MC[md]; g.beginPath(); g.arc(x + 62, y + 58, 4, 0, 7); g.fill(); }
      if (PP.ptr.hit && PP.inRect(PP.ptr, x, y, 70, 66)) start(i); }
    else { PP.text('LOCKED', x + 35, y + 26, { a: 'c', c: '#6a5a48' }); PP.text('GET A MEDAL', x + 35, y + 38, { a: 'c', c: '#6a5a48' }); } });
}
PP.vbuttons([{ k: 'lt', x: 6, y: 152, w: 40, h: 40, label: '←' }, { k: 'rt', x: 52, y: 152, w: 40, h: 40, label: '→' }, { k: 'brk', x: 228, y: 152, w: 40, h: 40, label: 'B' }, { k: 'gas', x: 274, y: 152, w: 40, h: 40, label: '↑' }]);
PP.loop(update, render);
