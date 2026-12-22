/* Kart Kittens - an original Pixel Pocket kart racer */
const W = 320, H = 200;
PP.screen(W, H, '#2f6b2a');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#1a1410', w: '#fff', o: '#ff9a3c', O: '#c46a1c', g: '#9e9e9e', G: '#616161', b: '#2b2b2b', y: '#ffd23f', p: '#ff9eb5', s: '#f2e6d0', S: '#c9b48a', c: '#7fe3ff', B: '#3a2a20', r: '#e0503a', e: '#5fd35f', u: '#3f7ad9', v: '#c98cff' };
/* top-down kart pointing right, cat head on top */
const kartRows = (body, fur, fur2) => [
  '..kk....kk..',
  '.kbbk..kbbk.',
  'kBBBBBBBBBBk',
  'kBBFFkFFBBBk',
  'kBBFFFFfFFBk',
  'kBBFFFFFFFBk',
  'kBBFFfFFFFBk',
  'kBBFFkFFBBBk',
  'kBBBBBBBBBBk',
  '.kbbk..kbbk.',
  '..kk....kk..'].map(r => r.replace(/B/g, body).replace(/F/g, fur).replace(/f/g, fur2));
const CATS = [
  { n: 'GINGER', img: PP.sprite(kartRows('r', 'o', 'O'), pal, 1), col: '#ff9a3c' },
  { n: 'SMOKEY', img: PP.sprite(kartRows('u', 'g', 'G'), pal, 1), col: '#9e9e9e' },
  { n: 'SNOWY', img: PP.sprite(kartRows('e', 's', 'S'), pal, 1), col: '#f2e6d0' },
  { n: 'MIDNIGHT', img: PP.sprite(kartRows('v', 'B', 'k'), pal, 1), col: '#c98cff' },
];
const BOX = PP.sprite(['.yyyyyy.', 'yykkkkyy', 'yykyykyy', 'yyyykkyy', 'yyykkyyy', 'yyyyyyyy', 'yyykkyyy', '.yyyyyy.'], pal, 1);
const YARN = PP.sprite(['..pppp..', '.pwppwp.', 'ppwppwpp', 'pwppwppp', 'ppppwppp', 'ppwppwpp', '.pppppp.', '..pppp.p'], pal, 1);
const FISH = PP.sprite(['....ccc.c', '..ccccccc', 'ckccccc.c', '..ccccccc', '....ccc.c'], pal, 2);
const TRACKS = [
  { n: 'MEADOW LOOP', grass: '#4f9a3f', grass2: '#468a38', road: '#7a7a82', curb: '#e0503a', deco: 'flowers', pts: [[60, 60], [160, 36], [262, 54], [292, 110], [250, 160], [180, 140], [130, 176], [52, 168], [30, 112]] },
  { n: 'SUNNY BEACH', grass: '#e8d39a', grass2: '#ddc68a', road: '#8a8079', curb: '#3f7ad9', deco: 'beach', pts: [[40, 50], [120, 40], [150, 90], [200, 40], [284, 52], [290, 150], [220, 176], [170, 130], [110, 176], [36, 160]] },
  { n: 'SNOWY PEAKS', grass: '#e9f1f7', grass2: '#dce8f0', road: '#6f7c8a', curb: '#c98cff', deco: 'snow', pts: [[50, 40], [270, 40], [292, 90], [200, 100], [180, 130], [280, 150], [260, 180], [60, 180], [30, 140], [110, 110], [30, 80]] },
];
const RW = 26;
/* ---------- track build ---------- */
let path = [], trackImg, mask, maskData, boxes = [], traps = [], T;
function catmull(pts, n) {
  const out = [], L = pts.length;
  for (let i = 0; i < L; i++) { const p0 = pts[(i - 1 + L) % L], p1 = pts[i], p2 = pts[(i + 1) % L], p3 = pts[(i + 2) % L];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  return out;
}
function strokePath(c, w, col, dash) { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.beginPath(); path.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); c.setLineDash([]); }
function buildTrack(t) {
  T = t; path = catmull(t.pts, 24);
  trackImg = document.createElement('canvas'); trackImg.width = W; trackImg.height = H; const c = trackImg.getContext('2d');
  c.fillStyle = t.grass; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { c.fillStyle = t.grass2; c.fillRect(PP.ri(0, W), PP.ri(0, H), 2, 1); }
  if (t.deco === 'beach') { c.fillStyle = '#3f9ad9'; c.fillRect(0, H - 14, W, 14); c.fillStyle = '#7fd0ff'; for (let x = 0; x < W; x += 8) c.fillRect(x + (x % 16 ? 2 : 0), H - 14, 4, 1); }
  strokePath(c, RW + 6, t.curb); strokePath(c, RW + 6, '#fff', [6, 6]); strokePath(c, RW, t.road); strokePath(c, 1, '#ffffff55', [4, 6]);
  /* start line */
  const a = path[0], b = path[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(ang); for (let i = -RW / 2; i < RW / 2; i += 3) for (let j = 0; j < 2; j++) { c.fillStyle = ((i / 3 | 0) + j) % 2 ? '#fff' : '#111'; c.fillRect(j * 3 - 3, i, 3, 3); } c.restore();
  mask = document.createElement('canvas'); mask.width = W; mask.height = H; const m = mask.getContext('2d'); strokePath(m, RW + 4, '#000'); maskData = m.getImageData(0, 0, W, H).data;
  /* decorations off-road */
  for (let i = 0; i < 70; i++) { const x = PP.ri(4, W - 8), y = PP.ri(16, H - 8); if (onRoad(x, y, 10)) continue;
    if (t.deco === 'flowers') { c.fillStyle = PP.pick(['#ffd23f', '#fff', '#ff9eb5', '#c98cff']); c.fillRect(x, y, 2, 2); c.fillStyle = '#2f6b2a'; c.fillRect(x, y + 2, 1, 2); if (i % 7 === 0) { c.fillStyle = '#2e7a33'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = '#3f9a40'; c.beginPath(); c.arc(x - 1, y - 2, 4, 0, 7); c.fill(); } }
    if (t.deco === 'beach') { if (i % 5 === 0 && y < H - 22) { c.fillStyle = '#8a5a2e'; c.fillRect(x, y, 2, 8); c.fillStyle = '#3f9a40'; c.fillRect(x - 4, y - 2, 10, 2); c.fillRect(x - 2, y - 4, 6, 2); } else { c.fillStyle = '#f7e7b8'; c.fillRect(x, y, 2, 1); } }
    if (t.deco === 'snow') { if (i % 4 === 0) { c.fillStyle = '#2e6b4a'; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x - 5, y + 3); c.lineTo(x + 5, y + 3); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 9, 2, 2); c.fillStyle = '#6b4a2e'; c.fillRect(x - 1, y + 3, 2, 2); } else { c.fillStyle = '#fff'; c.fillRect(x, y, 1, 1); } }
  }
  boxes = []; [.18, .43, .68, .9].forEach(f => { const i = Math.floor(path.length * f), p = path[i], q = path[(i + 1) % path.length], a = Math.atan2(q[1] - p[1], q[0] - p[0]); [-1, 0, 1].forEach(o => boxes.push({ x: p[0] - Math.sin(a) * o * 8, y: p[1] + Math.cos(a) * o * 8, t: 0 })); });
  traps = [];
}
const onRoad = (x, y, r = 0) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return false; return maskData[(y * W + x) * 4 + 3] > 100; };
/* ---------- karts ---------- */
let karts = [], state = 'menu', players = 1, trackI = 0, cd = 0, raceT = 0, finishOrder = [], LAPS = 3, menuSel = 0, best = PP.load('kart-kittens', { laps: {} });
function nearest(k) { let bi = k.idx, bd = 1e9; for (let d = -6; d < 14; d++) { const i = (k.idx + d + path.length) % path.length, p = path[i], dd = (p[0] - k.x) ** 2 + (p[1] - k.y) ** 2; if (dd < bd) { bd = dd; bi = i; } } return bi; }
function startRace() {
  buildTrack(TRACKS[trackI]); karts = []; finishOrder = [];
  const p0 = path[0], p1 = path[3], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  for (let i = 0; i < 4; i++) { const back = 12 + Math.floor(i / 2) * 14, side = (i % 2 ? 1 : -1) * 6;
    karts.push({ cat: CATS[i], human: i < players ? i + 1 : 0, x: p0[0] - Math.cos(a) * back - Math.sin(a) * side, y: p0[1] - Math.sin(a) * back + Math.cos(a) * side, a, v: 0, idx: path.length - 3, lap: 0, half: false, item: null, boost: 0, spin: 0, done: false, lapT: 0, best: 0, skill: [1, 1, .93, .97][i] * (i >= players ? 1 : 1), wob: PP.rnd(0, 6) }); }
  state = 'count'; cd = 3.5; raceT = 0; PP.sfx('click');
}
const KEYS = [null, { L: ['ArrowLeft', 'KeyA'], R: ['ArrowRight', 'KeyD'], U: ['ArrowUp', 'KeyW'], D: ['ArrowDown', 'KeyS'], I: ['Space', 'ShiftLeft', 'ShiftRight', 'Enter', 'KeyQ'] }];
function ctl(k) {
  if (!k.human) return null;
  let map = KEYS[1];
  if (players === 2) map = k.human === 1 ? { L: ['KeyA'], R: ['KeyD'], U: ['KeyW'], D: ['KeyS'], I: ['KeyQ', 'ShiftLeft', 'Space'] } : { L: ['ArrowLeft'], R: ['ArrowRight'], U: ['ArrowUp'], D: ['ArrowDown'], I: ['Enter', 'ShiftRight', 'Slash', 'Period'] };
  const t = PP.isTouch, pre = 'P' + k.human;
  return { l: PP.down(...map.L) || PP.down(pre + 'L'), r: PP.down(...map.R) || PP.down(pre + 'R'), u: PP.down(...map.U) || t, d: PP.down(...map.D), i: PP.hit(...map.I) || PP.hit(pre + 'I') };
}
function useItem(k) {
  if (!k.item) return; if (k.item === 'fish') { k.boost = 1.6; PP.sfx('power'); } else { traps.push({ x: k.x - Math.cos(k.a) * 10, y: k.y - Math.sin(k.a) * 10, t: 0 }); PP.sfx('pop'); } k.item = null;
}
function updKart(k, dt) {
  let c = ctl(k), steer = 0, gas = 1;
  if (!c) { /* AI */
    const look = path[(k.idx + 7) % path.length], ta = Math.atan2(look[1] - k.y, look[0] - k.x); let d = ta - k.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    steer = PP.clamp(d * 3, -1, 1); gas = Math.abs(d) > .9 ? .5 : 1;
    if (k.item === 'fish' && Math.abs(d) < .2) useItem(k); if (k.item === 'yarn' && Math.random() < dt * .5) useItem(k);
  } else { steer = (c.r ? 1 : 0) - (c.l ? 1 : 0); gas = c.u ? 1 : 0; if (c.d) gas = -.6; if (c.i) useItem(k); }
  if (k.done && !k.human) gas = .4; if (k.done && k.human) { gas = .3; steer = 0; const look = path[(k.idx + 7) % path.length], ta = Math.atan2(look[1] - k.y, look[0] - k.x); let d = ta - k.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; steer = PP.clamp(d * 3, -1, 1); }
  if (k.spin > 0) { k.spin -= dt; k.a += dt * 14; k.v *= Math.pow(.2, dt); }
  else { const road = onRoad(k.x, k.y), top = (road ? 78 : 36) * (k.boost > 0 ? 1.45 : 1) * (k.human ? 1 : k.skill * (road ? 1 : .9)) * (k.human || players === 2 ? 1 : 1);
    k.v += (gas > 0 ? 110 * gas : gas < 0 ? 160 * gas : -40) * dt; if (k.v > top) k.v = Math.max(top, k.v - 120 * dt); if (k.v < -25) k.v = -25;
    k.a += steer * dt * 3.2 * PP.clamp(Math.abs(k.v) / 40, 0, 1) * Math.sign(k.v || 1); }
  if (k.boost > 0) k.boost -= dt;
  const nx = k.x + Math.cos(k.a) * k.v * dt, ny = k.y + Math.sin(k.a) * k.v * dt;
  if (nx < 4 || nx > W - 4) k.v *= -.3; else k.x = nx; if (ny < 18 || ny > H - 4) k.v *= -.3; else k.y = ny;
  const ni = nearest(k); if (ni < k.idx - path.length / 2 && k.half) { k.lap++; k.half = false; if (k.lap > 0) { if (!k.best || k.lapT < k.best) k.best = k.lapT; } k.lapT = 0; if (k.lap >= LAPS && !k.done) { k.done = true; finishOrder.push(k); if (k.human) PP.sfx(finishOrder.length === 1 ? 'win' : 'coin'); } else if (k.human && k.lap > 0) { PP.sfx('tick'); PP.floatText(k.lap === LAPS - 1 ? 'FINAL LAP!' : 'LAP ' + (k.lap + 1), W / 2, 60, '#ffd23f'); } }
  if (ni > path.length * .4 && ni < path.length * .6) k.half = true;
  k.idx = ni; k.lapT += dt;
  /* boxes */
  for (const b of boxes) if (b.t <= 0 && Math.hypot(b.x - k.x, b.y - k.y) < 7) { b.t = 4; if (!k.item) { k.item = Math.random() < .6 ? 'fish' : 'yarn'; if (k.human) PP.sfx('coin'); if (PP.isTouch && k.human) setTimeout(() => useItem(k), 300); } }
  for (const t of traps) if (!t.dead && t.t > .4 && Math.hypot(t.x - k.x, t.y - k.y) < 6) { t.dead = 1; k.spin = .9; PP.sfx('hit'); PP.burst(k.x, k.y, 10, ['#ff9eb5', '#fff'], 40, .5, 0); }
}
const prog = k => k.lap * path.length + k.idx + (k.done ? 1e6 * (10 - finishOrder.indexOf(k)) : 0);
const MUS_G = PP.genSong('kart-kittens', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') return menu();
  if (state === 'results') { if (PP.hit(...PP.K.A, 'Enter') || PP.ptr.hit) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons(players === 1 ? [{ k: 'P1L', x: 4, y: 156, w: 40, h: 40, label: '←' }, { k: 'P1R', x: 48, y: 156, w: 40, h: 40, label: '→' }, { k: 'ArrowDown', x: 232, y: 156, w: 40, h: 40, label: 'BRAKE' }, { k: 'P1I', x: 276, y: 156, w: 40, h: 40, label: 'ITEM' }]
    : [{ k: 'P1L', x: 4, y: 156, w: 36, h: 40, label: '←' }, { k: 'P1R', x: 44, y: 156, w: 36, h: 40, label: '→' }, { k: 'P2L', x: 240, y: 156, w: 36, h: 40, label: '←' }, { k: 'P2R', x: 280, y: 156, w: 36, h: 40, label: '→' }]);
  if (state === 'count') { const before = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== before && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } return; }
  raceT += dt;
  for (const b of boxes) b.t -= dt; for (const t of traps) t.t += dt; traps = traps.filter(t => !t.dead && t.t < 25);
  karts.forEach(k => updKart(k, dt));
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) { const a = karts[i], b = karts[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 9 && d > 0) { const p = (9 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; a.v *= .97; b.v *= .97; if (Math.random() < .1 && (a.human || b.human)) PP.sfx('tick'); } }
  const humans = karts.filter(k => k.human);
  if (humans.every(k => k.done) && (finishOrder.length >= 4 || raceT > 0 && humans.every(k => k.done) && (karts.filter(k => k.done).length === 4 || (endWait += dt) > 4))) {
    karts.filter(k => !k.done).sort((a, b) => prog(b) - prog(a)).forEach(k => { k.done = true; finishOrder.push(k); });
    const bk = T.n; humans.forEach(h => { if (h.best && (!best.laps[bk] || h.best < best.laps[bk])) best.laps[bk] = h.best; }); PP.save('kart-kittens', best);
    state = 'results'; endWait = 0;
  }
}
let endWait = 0;
function menu() {
  PP.vbuttons([]);
  if (PP.hit(...PP.K.U)) menuSel = (menuSel + 2) % 3; if (PP.hit(...PP.K.D)) menuSel = (menuSel + 1) % 3;
  if (PP.hit(...PP.K.L)) { if (menuSel === 0) players = 1; if (menuSel === 1) trackI = (trackI + 2) % 3; PP.sfx('click'); }
  if (PP.hit(...PP.K.R)) { if (menuSel === 0) players = 2; if (menuSel === 1) trackI = (trackI + 1) % 3; PP.sfx('click'); }
  if (PP.hit('Enter', 'Space') && menuSel === 2) startRace();
  if (PP.hit('Enter', 'Space') && menuSel < 2) menuSel = 2;
}
function drawKart(k) {
  g.save(); g.translate(Math.round(k.x), Math.round(k.y)); g.rotate(k.a); g.drawImage(k.cat.img, -6, -6); g.restore();
  if (k.boost > 0) PP.rect(k.x - Math.cos(k.a) * 8 + PP.rnd(-1, 1), k.y - Math.sin(k.a) * 8 + PP.rnd(-1, 1), 2, 2, PP.pick(['#ffd23f', '#ff9a3c', '#fff']));
  if (k.human && players === 2) PP.text('P' + k.human, k.x, k.y - 14, { a: 'c', c: k.cat.col, sh: '#000' });
  else if (k.human) { PP.text('▼'.length ? 'YOU' : '', k.x, k.y - 14, { a: 'c', c: '#fff', sh: '#000' }); }
}
function draw() {
  if (state === 'menu') return drawMenu();
  g.drawImage(trackImg, 0, 0);
  for (const b of boxes) if (b.t <= 0) g.drawImage(BOX, Math.round(b.x - 4), Math.round(b.y - 4 + Math.sin(PP.time * 4 + b.x) * 1));
  for (const t of traps) g.drawImage(YARN, Math.round(t.x - 4), Math.round(t.y - 4));
  karts.slice().sort((a, b) => a.y - b.y).forEach(drawKart);
  PP.drawParts();
  /* hud */
  PP.rect(0, 0, W, 14, '#000000aa');
  const order = karts.slice().sort((a, b) => prog(b) - prog(a));
  karts.filter(k => k.human).forEach((k, i) => { const x = i ? W - 4 : 4, a = i ? 'r' : 'l', place = order.indexOf(k) + 1;
    PP.text((players === 2 ? 'P' + k.human + ' ' : '') + ['1ST', '2ND', '3RD', '4TH'][place - 1] + '  LAP ' + Math.min(LAPS, k.lap + 1) + '/' + LAPS, x, 4, { a, c: k.cat.col });
    if (k.item) { const ix = i ? W - 130 : 120; PP.box(ix, 1, 22, 12, '#fff', '#000'); g.drawImage(k.item === 'fish' ? FISH : YARN, ix + (k.item === 'fish' ? 2 : 7), k.item === 'fish' ? 2 : 3); } });
  if (players === 1) PP.text(PP.fmtTime ? PP.fmtTime(raceT) : raceT.toFixed(1), W - 4, 4, { a: 'r', c: '#fff' });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? 'READY' : n > 0 ? '' + n : 'GO!', W / 2, 80, { a: 'c', c: '#ffd23f', s: 4, sh: '#000' }); if (cd > 3) PP.text(T.n, W / 2, 116, { a: 'c', c: '#fff', s: 2, sh: '#000' }); }
  if (state === 'race' && raceT < 1) PP.text('GO!', W / 2, 80, { a: 'c', c: '#5fd35f', s: 4, sh: '#000' });
  if (state === 'race' && raceT < 6 && !PP.isTouch) PP.text(players === 2 ? 'P1: WASD + Q ITEM    P2: ARROWS + ENTER ITEM' : 'ARROWS TO DRIVE  SPACE: USE ITEM', W / 2, H - 12, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'results') drawResults();
  PP.drawV();
}
function drawResults() {
  g.fillStyle = '#000000b0'; g.fillRect(0, 0, W, H);
  PP.text('RESULTS', W / 2, 20, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' });
  finishOrder.forEach((k, i) => { const y = 60 + i * 22; PP.box(70, y - 4, 180, 18, i === 0 ? '#ffd23f' : '#2a2a3a', '#000'); PP.text(['1ST', '2ND', '3RD', '4TH'][i], 78, y + 1, { c: i === 0 ? '#2a1a00' : '#fff' }); g.drawImage(k.cat.img, 110, y - 1); PP.text(k.cat.n + (k.human ? (players === 2 ? ' (P' + k.human + ')' : ' (YOU)') : ''), 128, y + 1, { c: i === 0 ? '#2a1a00' : k.cat.col }); });
  const bl = best.laps[T.n]; if (bl) PP.text('BEST LAP ' + bl.toFixed(2) + 'S', W / 2, 152, { a: 'c', c: '#7fe3ff' });
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE TO CONTINUE', W / 2, 172, { a: 'c', c: '#fff' });
}
let menuTrack = -1;
function drawMenu() {
  if (menuTrack !== trackI) { buildTrack(TRACKS[trackI]); menuTrack = trackI; }
  g.drawImage(trackImg, 0, 0); g.fillStyle = '#00000088'; g.fillRect(0, 0, W, H);
  const bob = Math.sin(PP.time * 3) * 2; PP.text('KART', W / 2, 12 + bob, { a: 'c', c: '#ff9a3c', s: 3, sh: '#000' }); PP.text('KITTENS', W / 2, 38 + bob, { a: 'c', c: '#fff', s: 3, sh: '#000' });
  CATS.forEach((c, i) => { g.save(); g.translate(112 + i * 32, 74); g.rotate(-Math.PI / 2 + Math.sin(PP.time * 4 + i) * .2); g.drawImage(c.img, -6, -6); g.restore(); });
  const row = (i, label, val, y) => { const on = menuSel === i; PP.box(60, y, 200, 20, on ? '#ffd23f' : '#2a2a3a', '#000'); PP.text(label, 70, y + 6, { c: on ? '#2a1a00' : '#fff' }); if (val) { PP.text('← ' + val + ' →', 250, y + 6, { a: 'r', c: on ? '#2a1a00' : '#ffd23f' }); }
    if (PP.tapped(60, y, 200, 20)) { if (i === 2) startRace(); else { menuSel = i; if (i === 0) players = 3 - players; else trackI = (trackI + 1) % 3; PP.sfx('click'); } } };
  row(0, 'RACERS', players === 1 ? '1 PLAYER' : '2 PLAYERS', 92); row(1, 'TRACK', TRACKS[trackI].n, 116); row(2, 'START RACE!', '', 140);
  const bl = best.laps[TRACKS[trackI].n]; if (bl) PP.text('BEST LAP ' + bl.toFixed(2) + 'S', W / 2, 166, { a: 'c', c: '#7fe3ff', sh: '#000' });
  PP.text(PP.isTouch ? 'TAP A ROW TO CHANGE IT' : 'ARROWS TO CHOOSE, SPACE TO START', W / 2, 184, { a: 'c', c: '#fff', sh: '#000' });
}
PP.loop(update, draw);
