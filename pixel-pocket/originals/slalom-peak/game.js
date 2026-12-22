/* Slalom Peak - an original Pixel Pocket ski racer */
const W = 256, H = 240;
const g = ART.start(W, H, '#e9f1f7'), K = '#1a1a2a';
const Z = 1.6, WW = W / Z, HH = H / Z;
let trail = [];
const pal = { k: '#1a1a2a', w: '#fff', r: '#e0503a', R: '#a02a2a', b: '#3f7ad9', B: '#22488a', y: '#ffd23f', n: '#f2c7a1', g: '#2e6b4a', G: '#1f4a33', t: '#6b4a2e', s: '#9aa8b8', S: '#6f7c8a', c: '#cfe3f3', o: '#ff9a3c' };
const SLOPES = [
  { n: 'BUNNY HILL', gates: 12, trees: .5, rocks: .2, ramps: 2, w: 70, medals: [19, 23, 29] },
  { n: 'PINE RUN', gates: 16, trees: 1, rocks: .4, ramps: 3, w: 64, medals: [25, 30, 38] },
  { n: 'ICE CANYON', gates: 18, trees: .8, rocks: 1, ramps: 3, w: 58, medals: [28, 33, 42] },
  { n: 'NIGHT SLALOM', gates: 20, trees: 1.2, rocks: .8, ramps: 4, w: 54, medals: [30, 36, 46], night: 1 },
  { n: 'SUMMIT DROP', gates: 24, trees: 1.4, rocks: 1.2, ramps: 5, w: 50, medals: [36, 43, 55] },
];
let save = PP.load('slalom-peak', { best: {}, medal: {} });
let state = 'menu', sel = 0, L, objs = [], gates = [], sk, camY = 0, t = 0, pen = 0, finishY = 0, msg = '', msgT = 0, endT = 0, snow = [];
for (let i = 0; i < 60; i++) snow.push({ x: PP.rnd(W), y: PP.rnd(H), s: PP.rnd(10, 30) });
function start(i) {
  L = SLOPES[i]; sel = i; objs = []; gates = [];
  let y = 90, cx = WW / 2;
  for (let n = 0; n < L.gates; n++) { y += PP.rnd(58, 76); cx = PP.clamp(cx + PP.rnd(-44, 44), 34, WW - 34); const red = n % 2 === 0; gates.push({ x: cx, y, w: Math.round(L.w * .62), red, ok: null }); }
  finishY = y + 90;
  const near = (x, y2, r) => gates.some(gt => Math.abs(gt.y - y2) < r && x > gt.x - gt.w / 2 - 14 && x < gt.x + gt.w / 2 + 14) || objs.some(o => Math.hypot(o.x - x, o.y - y2) < 16);
  for (let k = 0; k < L.ramps; k++) { const gi = PP.ri(1, gates.length - 2), a = gates[gi], b = gates[gi + 1]; objs.push({ k: 'ramp', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
  for (let yy = 100; yy < finishY - 30; yy += 7) {
    if (Math.random() < .5 * L.trees) { const side = Math.random() < .5 ? PP.rnd(4, 18) : PP.rnd(WW - 18, WW - 4); objs.push({ k: 'tree', x: side, y: yy }); }
    if (Math.random() < .12 * L.trees) { const x = PP.rnd(20, WW - 20); if (!near(x, yy, 24)) objs.push({ k: 'tree', x, y: yy }); }
    if (Math.random() < .1 * L.rocks) { const x = PP.rnd(20, WW - 20); if (!near(x, yy, 22)) objs.push({ k: 'rock', x, y: yy }); }
  }
  trail = []; sk = { x: WW / 2, y: 40, dir: 0, v: 0, air: 0, vz: 0, z: 0, fall: 0, tuck: false };
  camY = 0; t = 0; pen = 0; state = 'count'; endT = 2.4; msg = ''; PP.sfx('click');
}
const DIRS = [-1.15, -.6, 0, .6, 1.15];
let dirI = 2, turnT = 0;
const MUS_G = PP.genSong('slalom-peak', false);
function update(dt) { PP.playSong(MUS_G);
  for (const s of snow) { s.y += s.s * dt; s.x += Math.sin(PP.time + s.s) * 6 * dt; if (s.y > H) { s.y = 0; s.x = PP.rnd(W); } }
  if (state === 'menu') {
    if (PP.hit(...PP.K.U)) sel = (sel + 4) % 5; if (PP.hit(...PP.K.D)) sel = (sel + 1) % 5;
    if (PP.hit(...PP.K.A)) { if (unlocked(sel)) start(sel); else PP.sfx('lose'); }
    return;
  }
  if (state === 'done') { endT -= dt; if (endT < 0 && (PP.hit(...PP.K.A) || PP.ptr.hit)) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons([{ k: 'ArrowLeft', x: 4, y: H - 52, w: 48, h: 48, label: '←' }, { k: 'ArrowRight', x: W - 52, y: H - 52, w: 48, h: 48, label: '→' }, { k: 'ArrowDown', x: W / 2 - 24, y: H - 52, w: 48, h: 48, label: 'TUCK' }]);
  if (state === 'count') { endT -= dt; if (endT <= 0) { state = 'run'; PP.sfx('power'); } return; }
  t += dt;
  if (sk.fall > 0) { sk.fall -= dt; sk.v *= Math.pow(.1, dt); if (sk.fall <= 0) { dirI = 2; } }
  else if (sk.air > 0) { sk.air -= dt; }
  else {
    turnT -= dt;
    if (turnT <= 0) { if (PP.left() && dirI > 0) { dirI--; turnT = .14; } else if (PP.right() && dirI < 4) { dirI++; turnT = .14; } }
    if (!PP.left() && !PP.right()) turnT = 0;
    sk.tuck = PP.dn() && dirI === 2;
  }
  const ang = DIRS[dirI], down = Math.cos(ang), side = Math.sin(ang);
  if (sk.fall <= 0) { const target = (sk.tuck ? 93 : 73) * (down * down) + 12; sk.v += (target - sk.v) * dt * (sk.v < target ? .9 : 2.2); }
  const vy = sk.v * (sk.fall > 0 ? 1 : down), vx = sk.v * (sk.fall > 0 ? 0 : side) * 1.1;
  sk.x = PP.clamp(sk.x + vx * dt, 6, WW - 6); if (sk.air <= 0 && sk.fall <= 0) { trail.push([sk.x, sk.y]); if (trail.length > 400) trail.shift(); if (dirI !== 2 && sk.v > 40 && Math.random() < .4) PP.burst((sk.x - side * 3) * Z, (sk.y - camY) * Z, 1, ['#fff', '#cfe3f3'], 30, .4, 40); } sk.y += vy * dt;
  if (sk.air > 0) { sk.z = Math.sin((1 - sk.air / sk.airMax) * Math.PI) * 12; } else sk.z = 0;
  camY += ((sk.y - 44) - camY) * Math.min(1, dt * 8);
  /* gates */
  for (const gt of gates) if (gt.ok === null && sk.y >= gt.y) { gt.ok = sk.x > gt.x - gt.w / 2 && sk.x < gt.x + gt.w / 2; if (gt.ok) { PP.sfx('coin'); } else { pen += 3; msg = 'MISSED GATE +3S'; msgT = 1.2; PP.sfx('lose'); } }
  /* obstacles */
  if (sk.air <= 0 && sk.fall <= 0) for (const o of objs) {
    const dx = sk.x - o.x, dy = sk.y - o.y;
    if (o.k === 'ramp' && Math.abs(dx) < 8 && Math.abs(dy) < 4 && !o.used) { o.used = 1; sk.airMax = sk.air = .5 + sk.v / 186; PP.sfx('jump'); }
    if (o.k === 'tree' && Math.abs(dx) < 5 && dy > -2 && dy < 3) { crash(); break; }
    if (o.k === 'rock' && Math.abs(dx) < 6 && Math.abs(dy) < 3) { crash(); break; }
  }
  if (sk.air > 0 && sk.air - dt <= 0) { PP.sfx('tick'); pen -= .5; msg = 'BIG AIR -0.5S'; msgT = 1; }
  if (msgT > 0) msgT -= dt;
  if (sk.y >= finishY) {
    state = 'done'; endT = 1; const total = t + pen; const k = L.n; let m = 3; L.medals.forEach((mt, i) => { if (total <= mt && m === 3) m = i; });
    finalT = total; finalM = m; newBest = !save.best[k] || total < save.best[k]; if (newBest) save.best[k] = total; if (save.medal[k] === undefined || m < save.medal[k]) save.medal[k] = m; PP.save('slalom-peak', save); PP.sfx(m < 3 ? 'win' : 'coin');
  }
}
let finalT = 0, finalM = 3, newBest = false;
function crash() { sk.fall = 1; PP.sfx('hit'); PP.shake(5); PP.burst(sk.x * Z, (sk.y - camY) * Z, 14, ['#fff', '#cfe3f3'], 50, .6, 60); msg = 'WIPEOUT!'; msgT = 1; }
const unlocked = i => i === 0 || save.medal[SLOPES[i - 1].n] !== undefined && save.medal[SLOPES[i - 1].n] < 3;
const MC = ['#ffd23f', '#cfd8dc', '#d9884a'], MN = ['GOLD', 'SILVER', 'BRONZE'];
const { R, el, oe, tri, line, art } = EDU;
/* the skier from behind, painted at double size; pose: carve, tuck, air, fall */
const skier = pose => art('sk-' + pose, 44, 52, c => { const P = (a, b, x, y, w, f) => { line(c, a, b, x, y, K, w + 2); line(c, a, b, x, y, f, w); }; if (pose === 'fall') { P(6, 40, 26, 26, 3, '#ffd23f'); P(38, 42, 20, 30, 3, '#ffd23f'); oe(c, 20, 32, 9, 7, '#3f7ad9'); oe(c, 24, 26, 9, 8, '#e8503a'); P(30, 24, 40, 16, 4, '#e8503a'); P(16, 24, 5, 18, 4, '#e8503a'); oe(c, 29, 18, 7, 7, '#ffd23f'); R(c, 24, 18, 11, 3, K); return; }
  const up = pose === 'air', tk = pose === 'tuck', y = tk ? 9 : 0; [-1, 1].forEach(d => { const x = 22 + d * (up ? 9 : 5); P(x, 28 + y * .5, x + d * 2, 42, 5, '#3f7ad9'); oe(c, x + d * 2, 44, 3, 3, '#e8ecf8'); }); [-1, 1].forEach(d => { const a = up ? [22 + d * 9, 18, 22 + d * 19, 8] : tk ? [22 + d * 9, 26, 22 + d * 12, 32] : [22 + d * 9, 20, 22 + d * 15, 29]; line(c, a[2], a[3], up ? a[2] - d * 3 : a[2] + d * 4, up ? a[3] + 22 : 48, K, 1); P(a[0], a[1], a[2], a[3], 4, '#e8503a'); oe(c, a[2], a[3], 2, 2, '#ffd23f'); }); oe(c, 22, 23 + y, 10, 10, '#e8503a'); el(c, 18, 19 + y, 4, 4, '#ff8a6a'); R(c, 13, 25 + y, 19, 3, '#ffffff'); R(c, 13, 31 + y, 19, 2, '#a83020'); oe(c, 22, 10 + y, 8, 8, '#ffd23f'); el(c, 19, 6 + y, 3, 2, '#fff4b0'); R(c, 14, 10 + y, 17, 3, K); R(c, 21, 2 + y, 3, 16, '#e8503a'); });
const flagpole = (x, y, c, t, d) => { ART.shade(x + 3, y + 1, 5, 1, .16); PP.rect(x - 1, y - 17, 2.4, 18, K); PP.rect(x - .4, y - 16.4, 1.2, 17, '#f4f6ff'); for (let i = 0; i < 9; i++) { const w = Math.sin(t * 7 - i * .7) * i * .1, X = d > 0 ? x + 1 + i : x - 2 - i; PP.rect(X, y - 17 + w, 1.4, 8.6 - i * .2, K); PP.rect(X, y - 16.3 + w, 1.4, 7.2 - i * .2, Math.sin(t * 7 - i * .7) > .3 ? c[1] : c[0]); } };
function piste(c) { c.fillStyle = '#eef6fd'; c.fillRect(0, 0, W, H); const r = ART.rnd(31); for (let x = 0; x < W; x += 4) R(c, x, 0, 1, H, '#e2eef8'); for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * H, w = 14 + r() * 30; [-1, 0, 1].forEach(k => { el(c, x, y + k * H, w, 3, '#dceaf6'); el(c, x - 3, y - 2 + k * H, w * .8, 2, '#ffffff'); }); } for (let i = 0; i < 120; i++) R(c, r() * W, r() * H, 1, 1, '#ffffff'); }
function drawSlope() {
  const night = L && L.night, tm = PP.time, off = ((-camY * Z) % H + H) % H; for (const o of [off - H, off]) { g.save(); g.translate(0, o); ART.bg('piste', piste); g.restore(); } if (!L) return;
  g.save(); g.scale(Z, Z);
  g.fillStyle = '#b8cfe2'; for (let i = 1; i < trail.length; i++) { const p = trail[i], y = p[1] - camY; if (y > -4 && y < HH) { g.fillRect(p[0] - 2.4, y - .6, 1, 1.6); g.fillRect(p[0] + 1.4, y - .6, 1, 1.6); } }
  for (let y = -(camY % 24); y < HH + 24; y += 24) [3, WW - 3].forEach((x, i) => { PP.rect(x - 1, y - 9, 2.4, 11, K); PP.rect(x - .4, y - 8.4, 1.2, 10, '#ff8a3a'); for (let k = 0; k < 3; k++) PP.rect(x - .3, y + k * 7 - 6, .6, 6, '#ff8a3a90'); });
  const items = []; for (const o of objs) if (o.y - camY > -30 && o.y - camY < HH + 40) items.push(o); for (const gt of gates) if (gt.y - camY > -30 && gt.y - camY < HH + 20) items.push({ k: 'gate', gt, y: gt.y }); items.push({ k: 'me', y: sk.y }); items.sort((a, b) => a.y - b.y);
  const fy = finishY - camY; if (fy > -30 && fy < HH + 40) { for (let x = 0; x < WW; x += 5) for (let k = 0; k < 2; k++) PP.rect(x, fy + k * 3, 5, 3, (x / 5 + k) % 2 ? K : '#fff'); [10, WW - 10].forEach(x => { PP.rect(x - 2, fy - 30, 5, 33, K); PP.rect(x - 1, fy - 29, 3, 31, '#e8503a'); PP.rect(x - 1, fy - 29, 1, 31, '#ff9a7a'); }); PP.box(6, fy - 34, WW - 12, 15, '#e8503a', K, '#ff9a7a'); PP.text('FINISH', WW / 2, fy - 30, { a: 'c', c: '#fff', sh: '#7a1a14' }); for (let x = 14; x < WW - 12; x += 9) { const b = ['#ffd23f', '#3f9af0', '#6ad05a'][(x / 9 | 0) % 3]; tri(g, [[x, fy - 19], [x + 7, fy - 19], [x + 3.5, fy - 13 + Math.sin(tm * 5 + x)]], b); } }
  for (const it of items) { const y = it.y - camY;
    if (it.k === 'tree') { ART.shade(it.x + 5, y, 9, 2.4, .16); ART.stand('pine', it.x, y + 1.5, .62 + (Math.floor(it.x * 7) % 3) * .05); }
    else if (it.k === 'rock') { ART.shade(it.x + 1, y + 1, 8, 2, .18); ART.stand('rock', it.x, y + 2.5, .7); el(g, it.x - 2, y - 7.5, 3.4, 1, '#ffffff'); }
    else if (it.k === 'ramp') { ART.shade(it.x, y + 3, 11, 2, .2); tri(g, [[it.x - 7, y - 6], [it.x + 7, y - 6], [it.x + 10.5, y + 4], [it.x - 10.5, y + 4]], K); tri(g, [[it.x - 6.2, y - 5], [it.x + 6.2, y - 5], [it.x + 9.2, y + 1], [it.x - 9.2, y + 1]], '#bfe4ff'); PP.rect(it.x - 9.4, y + 1, 18.8, 2.4, '#7ab8e8'); [0, 1].forEach(k => { g.strokeStyle = k ? '#3f8ad8' : '#ffffff'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(it.x - 3, y - 2.6 + k * 2.6); g.lineTo(it.x, y - .4 + k * 2.6 - .6); g.lineTo(it.x + 3, y - 2.6 + k * 2.6); g.stroke(); }); }
    else if (it.k === 'gate') { const gt = it.gt, c = gt.red ? ['#e8402c', '#ff8a6a'] : ['#2f6ae0', '#7ab0ff'], a = gt.x - gt.w / 2, b = gt.x + gt.w / 2, l = gt.ok ? '#4ac85a' : gt.ok === false ? '#b0b8c8' : c[0]; g.save(); g.strokeStyle = l; g.globalAlpha = gt.ok === null ? .45 : .8; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.lineDashOffset = -tm * 5; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); g.restore(); flagpole(a, y, c, tm, -1); flagpole(b, y, c, tm, 1); if (gt.ok !== null) PP.text(gt.ok ? '★' : '×', gt.x, y - 10, { a: 'c', c: gt.ok ? '#ffc22b' : '#e8402c', sh: K }); }
    else { const f = dirI - 2, air = sk.air > 0, fall = sk.fall > 0, lean = fall ? sk.fall * 14 : f * .16; ART.shade(sk.x + sk.z * .4, y + 1.4, 7 - sk.z * .12, 2, .28 - sk.z * .008); if (!fall) { g.save(); g.translate(sk.x, y - sk.z); g.rotate(-DIRS[dirI] * (air ? .3 : 1)); [-1, 1].forEach(d => { PP.rect(d * 2.8 - 1.2, -8, 2.4, 14, K); PP.rect(d * 2.8 - .7, -7.5, 1.4, 13, '#ffd23f'); PP.rect(d * 2.8 - .7, 3.8, 1.4, 1.7, '#e8503a'); }); g.restore(); } ART.put(skier(fall ? 'fall' : air ? 'air' : sk.tuck ? 'tuck' : 'carve'), sk.x + f * .8, y - sk.z - 10 + Math.sin(tm * 18) * (sk.v > 40 ? .25 : 0), .5, { rot: lean }); if (sk.v > 75 && !air) for (let k = 0; k < 2; k++) PP.rect(sk.x + PP.rnd(-6, 6), y + PP.rnd(1, 5), 1, 1, '#fff'); } }
  g.restore(); if (night) { PP.rect(0, 0, W, H, 'rgba(12,18,64,.62)'); g.save(); g.globalCompositeOperation = 'lighter'; ART.glow(sk.x * Z, (sk.y - camY) * Z + 30, 110, '#ffe9a0', .5); g.restore(); }
  if (sk && sk.v > 82) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const x = (i * 61 + 13) % W, y = H - (tm * 420 + i * 77) % (H + 40); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } }
}
function draw() { ART.pace();
  drawSlope();
  for (const s of snow) { const z = 1 + s.s / 22; el(g, s.x, s.y, z * .6, z * .6, L && L.night || state === 'menu' ? '#ffffff' : '#c4dcf0'); }
  if (state === 'menu') return drawMenu();
  const passed = gates.filter(x => x.ok !== null).length;
  PP.box(4, 4, 76, 22, '#22306a', K, '#7a94e0'); PP.text((t + pen).toFixed(2), 76, 8, { a: 'r', c: '#fff', s: 1 }); PP.text('GATES ' + passed + '/' + gates.length, 8, 16, { c: '#7fe3ff' });
  PP.box(W - 70, 4, 66, 22, '#22306a', K, '#7a94e0'); PP.text(Math.round(sk.v) + ' KM/H', W - 8, 8, { a: 'r', c: '#ffd23f' }); PP.text(L.n, W - 8, 16, { a: 'r', c: '#cfe3f3' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', c: msg[0] === 'B' ? '#3f7ad9' : '#e0503a', sh: '#fff', s: 1.5 });
  if (state === 'count') { PP.text(endT > .8 ? 'READY...' : 'GO!', W / 2, 90, { a: 'c', c: endT > .8 ? '#ffc22b' : '#6ae06a', s: 4, sh: K }); if (!PP.isTouch) PP.text('←→ CARVE   ↓ TUCK', W / 2, 124, { a: 'c', c: '#1a1a2a' }); PP.text('GO BETWEEN THE FLAGS!', W / 2, 136, { a: 'c', c: '#1a1a2a' }); }
  PP.drawParts();
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(20,28,70,.6)'); ART.panel(18, 26, W - 36, 176); PP.rect(20, 28, W - 40, 24, '#8ad4ff'); PP.text('FINISH!', W / 2, 33, { a: 'c', c: K, s: 2 }); PP.text(finalT.toFixed(2) + ' SECONDS', W / 2, 62, { a: 'c', c: '#e8503a', s: 2 }); if (pen) PP.text('PENALTIES AND BONUSES ' + (pen > 0 ? '+' : '') + pen.toFixed(1), W / 2, 82, { a: 'c', c: '#5a6a8a' });
    if (finalM < 3) { medal(W / 2, 122 + Math.sin(PP.time * 3) * 2, finalM, 1.6); PP.text(MN[finalM] + ' MEDAL!', W / 2, 154, { a: 'c', c: ['#b07800', '#5a6a80', '#a0522a'][finalM], s: 1.5 }); } else PP.text('BRONZE IS ' + L.medals[2] + ' SECONDS', W / 2, 122, { a: 'c', c: K }); if (newBest) PP.text('NEW BEST TIME!', W / 2, 172, { a: 'c', c: '#1f8a42' }); if (endT < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 187, { a: 'c', c: '#5a6a8a' }); }
  PP.drawV();
}
const medal = (x, y, m, z = 1) => { tri(g, [[x - 7 * z, y - 15 * z], [x - 1 * z, y - 15 * z], [x + 3 * z, y - 3 * z], [x - 3 * z, y - 3 * z]], '#e8503a'); tri(g, [[x + 7 * z, y - 15 * z], [x + 1 * z, y - 15 * z], [x - 3 * z, y - 3 * z], [x + 3 * z, y - 3 * z]], '#3f7ad9'); oe(g, x, y + 2 * z, 7 * z, 7 * z, MC[m]); el(g, x, y + 2 * z, 5 * z, 5 * z, ART.mix(MC[m], '#ffffff', .4)); PP.text(m + 1, x + .5, y - 1.5 * z, { a: 'c', s: z, c: K }); };
function peaks(c) { ART.sky(c, 0, 0, W, 130, '#3a86e8', '#d4efff'); el(c, 212, 26, 14, 14, '#fff2a8'); [[18, 96, 62], [74, 82, 74], [140, 94, 86], [206, 88, 70], [250, 92, 60]].forEach(([x, h, w], i) => { tri(c, [[x, 132 - h], [x - w, 140], [x + w, 140]], i % 2 ? '#8aa4cc' : '#7a94c0'); tri(c, [[x, 132 - h], [x + 6, 140], [x + w, 140]], i % 2 ? '#7690ba' : '#6a84b0'); const e = 132 - h; tri(c, [[x, e], [x - 22, e + 30], [x - 11, e + 25], [x - 4, e + 34], [x + 5, e + 26], [x + 13, e + 35], [x + 22, e + 30]], '#ffffff'); }); for (let x = 0; x < W; x++) { const y = 96 + Math.sin(x * .03) * 8; R(c, x, y, 1, H, '#e8f3fc'); R(c, x, y, 1, 2, '#ffffff'); } const r = ART.rnd(9); [[12, 116], [30, 108], [232, 112], [246, 122], [216, 104], [8, 214], [246, 212]].forEach(([x, y]) => { const a = ART.deco('pine'); c.drawImage(a, x - 16, y - 44); }); for (let i = 0; i < 40; i++) el(c, r() * W, 120 + r() * 120, 10 + r() * 14, 1, '#d8e8f6'); }
function drawMenu() { ART.bg('peaks', peaks); for (const s of snow) el(g, s.x, s.y, s.s / 30 + .4, s.s / 30 + .4, '#ffffff'); ART.title(['SLALOM PEAK'], 18, ['#ff6a4a'], PP.time, 3.5); const t = PP.time * .5 % 3, sx = 24 + t * 90; if (t < 2.4) ART.put(skier('carve'), sx, 62 + Math.sin(sx * .03) * 8 + t * 10, .5, { rot: -.3 });
  SLOPES.forEach((s, i) => { const y = 98 + i * 24, on = sel === i, un = unlocked(i), m = save.medal[s.n]; PP.rect(29, y + 3, 200, 20, 'rgba(20,40,90,.25)'); PP.box(28, y, 200, 20, on && un ? '#ffd23f' : un ? '#ffffff' : '#a8b8d0', K, '#ffffffa0'); PP.text(un ? s.n : 'LOCKED', un ? 38 : 128, y + 7, { c: K, a: un ? 'l' : 'c' }); if (m !== undefined && m < 3) medal(212, y + 10, m, .7); if (save.best[s.n]) PP.text(save.best[s.n].toFixed(1), 198, y + 7, { a: 'r', c: '#2f6ae0' }); if (PP.tapped(28, y, 200, 20)) { if (sel === i || PP.isTouch) { if (un) start(i); else PP.sfx('lose'); } else { sel = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A SLOPE' : '↑↓ PICK  SPACE TO GO', W / 2, 221, { a: 'c', c: K }); PP.text('WIN A MEDAL TO UNLOCK THE NEXT', W / 2, 231, { a: 'c', c: '#5a6a8a' }); }
PP.loop(update, draw);
