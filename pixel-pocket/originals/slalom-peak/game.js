/* Slalom Peak - an original Pixel Pocket ski racer */
const W = 256, H = 240;
PP.screen(W, H, '#e9f1f7');
const g = PP.x; g.imageSmoothingEnabled = false;
const Z = 1.6, WW = W / Z, HH = H / Z;
let trail = [];
const pal = { k: '#1a1a2a', w: '#fff', r: '#e0503a', R: '#a02a2a', b: '#3f7ad9', B: '#22488a', y: '#ffd23f', n: '#f2c7a1', g: '#2e6b4a', G: '#1f4a33', t: '#6b4a2e', s: '#9aa8b8', S: '#6f7c8a', c: '#cfe3f3', o: '#ff9a3c' };
/* skier frames: 0 = hard left ... 4 = straight down ... 8 = hard right (we draw 5 and flip) */
const SK = [
  ['....rr....', '...rnnr...', '....nn....', '..rrrrrr..', '.r.rrrr.r.', '...bbbb...', '...b..b...', '..bb..bb..', 'kkkkkkkk..', '..........'],
  ['....rr....', '...rnnr...', '....nn....', '..rrrrrr..', '.r.rrrr.r.', '...bbbb...', '...b..b...', '...b...b..', '.kkkkkkk..', '..kk......'],
  ['....rr....', '...rnnr...', '....nn....', '..rrrrrr..', '.r.rrrr.r.', '...bbbb...', '...b..b...', '...b..b...', '..k...k...', '..k...k...'],
].map(r => PP.sprite(r, pal, 1));
const TUCK = PP.sprite(['..........', '..........', '....rr....', '...rnnr...', '..rrrrrr..', '.rrrrrrrr.', '..bbbbbb..', '..b....b..', '..k....k..', '..k....k..'], pal, 1);
const AIR = PP.sprite(['....rr....', '...rnnr...', '.r..nn..r.', '..rrrrrr..', '....rr....', '...bbbb...', '..b....b..', '.b......b.', 'kk......kk', '..........'], pal, 1);
const FALL = PP.sprite(['..........', '..........', '.k......k.', '..k.rr.k..', '...rnnr...', '.rrrrrrrb.', 'r.rrrrbbb.', '....kk....', '..........', '..........'], pal, 1);
const TREE = PP.sprite(['.....w.....', '....ggg....', '...gwggg...', '...ggggg...', '..ggggwgg..', '..ggggggg..', '.gwgggggg..', '.ggggggwgg.', 'gggggggggg.', '.....t.....', '.....t.....'], pal, 1);
const ROCK = PP.sprite(['..ssss..', '.swwsss.', 'ssssssSs', 'sSsssSSS', '.SSSSSS.'], pal, 1);
const RAMP = PP.sprite(['....wwwwww....', '..wwccccccww..', 'wwccccccccccww', 'cccccccccccccc'], pal, 1);
const flag = c => PP.sprite(['kccc.', 'kcccc', 'kccc.', 'k....', 'k....', 'k....', 'k....'].map(r => r.replace(/c/g, c)), pal, 1);
const FR = flag('r'), FB = flag('b');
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
function drawSlope() {
  const night = L && L.night;
  g.fillStyle = night ? '#9fb3c8' : '#e9f1f7'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const y = ((i * 53 - camY * 1) % H + H) % H; PP.rect((i * 97) % W, y, 6, 1, night ? '#8aa0b6' : '#d6e4ef'); }
  if (!L) return;
  g.save(); g.scale(Z, Z);
  /* course netting */
  for (let y = -((camY * 1) % 12); y < HH; y += 12) { PP.rect(1, y, 1, 7, '#ff9a3c'); PP.rect(WW - 2, y, 1, 7, '#ff9a3c'); }
  /* ski tracks */
  g.fillStyle = '#c9d8e6'; for (const p of trail) { const y = p[1] - camY; if (y > -4 && y < HH) { g.fillRect(Math.round(p[0] - 2), Math.round(y), 1, 1); g.fillRect(Math.round(p[0] + 1), Math.round(y), 1, 1); } }
  const items = [];
  for (const o of objs) if (o.y - camY > -30 && o.y - camY < HH + 20) items.push(o);
  for (const gt of gates) if (gt.y - camY > -30 && gt.y - camY < HH + 20) items.push({ k: 'gate', gt, y: gt.y });
  items.push({ k: 'me', y: sk.y });
  items.sort((a, b) => a.y - b.y);
  /* finish */
  const fy = finishY - camY; if (fy > -20 && fy < HH + 20) { for (let x = 0; x < WW; x += 6) PP.rect(x, fy, 6, 3, (x / 6) % 2 ? '#e0503a' : '#fff'); PP.rect(8, fy - 24, 2, 24, '#1a1a2a'); PP.rect(WW - 10, fy - 24, 2, 24, '#1a1a2a'); PP.rect(8, fy - 26, WW - 16, 9, '#e0503a'); PP.text('FINISH', WW / 2, fy - 25, { a: 'c', c: '#fff' }); }
  for (const it of items) {
    const y = Math.round(it.y - camY);
    if (it.k === 'tree') g.drawImage(TREE, Math.round(it.x - 5), y - 10);
    else if (it.k === 'rock') g.drawImage(ROCK, Math.round(it.x - 4), y - 4);
    else if (it.k === 'ramp') g.drawImage(RAMP, Math.round(it.x - 7), y - 3);
    else if (it.k === 'gate') { const gt = it.gt, f = gt.red ? FR : FB; g.drawImage(f, Math.round(gt.x - gt.w / 2), y - 7); g.drawImage(f, Math.round(gt.x + gt.w / 2), y - 7); if (gt.ok === false) PP.text('×', gt.x, y - 6, { a: 'c', c: '#e0503a' }); if (gt.ok) PP.rect(gt.x - gt.w / 2 + 2, y, gt.w - 2, 1, '#5fd35f'); if (gt.ok === null) PP.rect(gt.x - gt.w / 2 + 2, y, gt.w - 2, 1, gt.red ? '#e0503a33' : '#3f7ad933'); }
    else if (it.k === 'me') {
      const x = Math.round(sk.x - 5), yy = y - 9 - Math.round(sk.z);
      if (sk.z > 0) PP.rect(sk.x - 4, y, 8, 2, '#00000033');
      let img = sk.fall > 0 ? FALL : sk.air > 0 ? AIR : sk.tuck ? TUCK : null;
      if (img) g.drawImage(img, x, yy); else { const f = Math.abs(dirI - 2); const im = SK[f]; if (dirI > 2) { g.save(); g.translate(x + 10, yy); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); } else g.drawImage(im, x, yy); }
      if (sk.v > 75 && Math.random() < .5) PP.rect(sk.x + PP.rnd(-4, 4), y + 2, 1, 1, '#fff');
    }
  }
  g.restore();
  if (night) { g.fillStyle = '#0a1430aa'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(sk.x * Z, (sk.y - camY) * Z + 40, 10, sk.x * Z, (sk.y - camY) * Z + 40, 120); gr.addColorStop(0, '#fff6c0aa'); gr.addColorStop(1, '#fff6c000'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
}
function draw() {
  drawSlope();
  for (const s of snow) PP.rect(s.x, s.y, 1, 1, '#fff');
  if (state === 'menu') return drawMenu();
  const passed = gates.filter(x => x.ok !== null).length;
  PP.box(4, 4, 76, 22, '#1a1a2acc', '#000'); PP.text((t + pen).toFixed(2) + 'S', 76, 8, { a: 'r', c: '#fff', s: 1 }); PP.text('GATES ' + passed + '/' + gates.length, 8, 16, { c: '#7fe3ff' });
  PP.box(W - 70, 4, 66, 22, '#1a1a2acc', '#000'); PP.text(Math.round(sk.v) + ' KM/H', W - 8, 8, { a: 'r', c: '#ffd23f' }); PP.text(L.n, W - 8, 16, { a: 'r', c: '#cfe3f3' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', c: msg[0] === 'B' ? '#3f7ad9' : '#e0503a', sh: '#fff', s: 1 });
  if (state === 'count') { PP.text(endT > .8 ? 'READY...' : 'GO!', W / 2, 90, { a: 'c', c: '#e0503a', s: 3, sh: '#fff' }); if (!PP.isTouch) PP.text('←→ CARVE   ↓ TUCK', W / 2, 124, { a: 'c', c: '#1a1a2a' }); PP.text('GO BETWEEN THE FLAGS!', W / 2, 136, { a: 'c', c: '#1a1a2a' }); }
  PP.drawParts();
  if (state === 'done') {
    g.fillStyle = '#1a1a2acc'; g.fillRect(0, 0, W, H);
    PP.text('FINISH!', W / 2, 40, { a: 'c', c: '#fff', s: 3 });
    PP.text(finalT.toFixed(2) + ' SECONDS', W / 2, 80, { a: 'c', c: '#ffd23f', s: 2 });
    if (pen) PP.text('(INCLUDES ' + (pen > 0 ? '+' : '') + pen.toFixed(1) + 'S PENALTIES AND BONUSES)', W / 2, 100, { a: 'c', c: '#cfe3f3' });
    if (finalM < 3) { g.fillStyle = MC[finalM]; g.beginPath(); g.arc(W / 2, 134, 14, 0, 7); g.fill(); PP.text(MN[finalM] + ' MEDAL!', W / 2, 154, { a: 'c', c: MC[finalM] }); }
    else PP.text('NO MEDAL - BRONZE IS ' + L.medals[2] + 'S', W / 2, 134, { a: 'c', c: '#fff' });
    if (newBest) PP.text('NEW BEST TIME!', W / 2, 170, { a: 'c', c: '#5fd35f' });
    if (endT < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 200, { a: 'c', c: '#fff' });
  }
  PP.drawV();
}
function drawMenu() {
  /* mountain backdrop */
  g.fillStyle = '#3f7ad9'; g.fillRect(0, 0, W, 70); g.fillStyle = '#6f7c8a'; g.beginPath(); g.moveTo(0, 70); g.lineTo(60, 20); g.lineTo(100, 45); g.lineTo(150, 8); g.lineTo(210, 50); g.lineTo(256, 30); g.lineTo(256, 70); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(138, 18); g.lineTo(150, 8); g.lineTo(162, 18); g.lineTo(155, 22); g.lineTo(150, 18); g.lineTo(144, 22); g.fill();
  PP.text('SLALOM PEAK', W / 2, 74, { a: 'c', c: '#e0503a', s: 2, sh: '#fff' });
  SLOPES.forEach((s, i) => { const y = 98 + i * 24, on = sel === i, un = unlocked(i), m = save.medal[s.n];
    PP.box(28, y, 200, 20, on ? '#ffd23f' : un ? '#fff' : '#cfd8dc', '#1a1a2a'); PP.text(un ? s.n : 'LOCKED', 36, y + 7, { c: un ? '#1a1a2a' : '#6f7c8a' });
    if (m !== undefined && m < 3) { g.fillStyle = MC[m]; g.beginPath(); g.arc(214, y + 10, 5, 0, 7); g.fill(); }
    if (save.best[s.n]) PP.text(save.best[s.n].toFixed(1) + 'S', 204, y + 7, { a: 'r', c: '#3f7ad9' });
    if (PP.tapped(28, y, 200, 20)) { if (sel === i || PP.isTouch) { if (un) start(i); else PP.sfx('lose'); } else { sel = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A SLOPE' : '↑↓ PICK  SPACE: GO', W / 2, 224, { a: 'c', c: '#1a1a2a' });
  PP.text('WIN A MEDAL TO UNLOCK THE NEXT', W / 2, 232, { a: 'c', c: '#6f7c8a' });
}
PP.loop(update, draw);
