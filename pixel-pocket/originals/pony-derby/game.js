/* Pony Derby - an original Pixel Pocket horse racing game */
const W = 320, H = 180;
PP.screen(W, H, '#5a9a3a');
const g = PP.x; g.imageSmoothingEnabled = false;
const base = { k: '#1a1410', w: '#fff', y: '#ffd23f', r: '#e0503a', n: '#f2c7a1', t: '#3a2a1a' };
const ponyRows = [
  ['.............MM.....', '............MBBM....', '...........MBBkB....', '..........MBBBBBB...', '.MM......MBBBB.......', 'M.MBBBBBBBBBB........', '..BBBBBBBBBBB........', '..BBBBBBBBBBB........', '..B.B......B.B.......', '.B...B....B...B......', '.t...t....t...t......'],
  ['.............MM.....', '............MBBM....', '...........MBBkB....', '..........MBBBBBB...', 'MM.......MBBBB.......', '..MBBBBBBBBBB........', '..BBBBBBBBBBB........', '..BBBBBBBBBBB........', '...BB.....BB.........', '...B.B....B.B........', '...t.t....t.t........'],
  ['.............MM.....', '............MBBM....', '...........MBBkB....', '..........MBBBBBB...', '.MM......MBBBB.......', 'M.MBBBBBBBBBB........', '..BBBBBBBBBBB........', '..BBBBBBBBBBB........', '.B.B......B..B.......', 'B...B......B..B......', 't...t.......t..t.....'],
];
const mkPony = (B, M, silk) => ponyRows.map(rows => { const r = rows.map(x => x); r[4] = r[4].slice(0, 9) + 'S' + r[4].slice(10); const p = Object.assign({}, base, { B, M, S: silk }); return PP.sprite(r, p, 2); });
const RIDER = col => PP.sprite(['.yy.', '.nn.', 'cccc', '.cc.', '.c..'].map(r => r.replace(/c/g, 'C')), Object.assign({}, base, { C: col }), 2);
const PONIES = [
  { n: 'BISCUIT', fr: mkPony('#c9925a', '#5a3a1e', '#e0503a'), rider: RIDER('#e0503a'), col: '#e0503a' },
  { n: 'MIDNIGHT', fr: mkPony('#2a2a3a', '#111', '#3f7ad9'), rider: RIDER('#3f7ad9'), col: '#3f7ad9' },
  { n: 'SNOWDROP', fr: mkPony('#f2f2f2', '#cfcfcf', '#5fd35f'), rider: RIDER('#5fd35f'), col: '#5fd35f' },
  { n: 'GINGER', fr: mkPony('#e07a3a', '#fff', '#c98cff'), rider: RIDER('#c98cff'), col: '#c98cff' },
  { n: 'PEPPER', fr: mkPony('#8a8a8a', '#3a3a3a', '#ffd23f'), rider: RIDER('#ffd23f'), col: '#ffd23f' },
  { n: 'HONEY', fr: mkPony('#e8c06a', '#fff4c0', '#ff9eb5'), rider: RIDER('#ff9eb5'), col: '#ff9eb5' },
];
const CUPS = [
  { n: 'MEADOW CUP', len: 1400, hurd: 0, ai: .9 },
  { n: 'RIVER CUP', len: 1700, hurd: 3, ai: .95 },
  { n: 'HILLTOP CUP', len: 2000, hurd: 5, ai: 1 },
  { n: 'ROYAL CUP', len: 2300, hurd: 6, ai: 1.04 },
  { n: 'GRAND DERBY', len: 2600, hurd: 8, ai: 1.08 },
];
let save = PP.load('pony-derby', { rib: {} });
let state = 'menu', cup = 0, racers = [], camX = 0, cd = 0, rt = 0, order = [], beat = 0, combo = 0, hurdles = [], fb = '', fbT = 0, fbC = '#fff';
const LANE0 = 96, LANE = 12;
function start(i) { cup = i; const c = CUPS[i]; racers = PONIES.map((p, j) => ({ p, x: 0, v: 0, lane: j, stam: 1, fr: 0, jump: 0, ai: j > 0, done: false, t: 0, trip: 0, pace: c.ai * PP.rnd(.92, 1.04), kick: PP.rnd(.55, .8) }));
  hurdles = []; for (let k = 0; k < c.hurd; k++) hurdles.push(250 + (c.len - 400) / Math.max(1, c.hurd) * (k + .5));
  order = []; state = 'count'; cd = 3.4; rt = 0; camX = 0; beat = 0; combo = 0; PP.sfx('click'); }
const BEAT = .55;
const MUS_G = PP.genSong('pony-derby', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.hit(...PP.K.U)) cup = (cup + 4) % 5; if (PP.hit(...PP.K.D)) cup = (cup + 1) % 5; if (PP.hit(...PP.K.A)) { if (open(cup)) start(cup); else PP.sfx('lose'); } return; }
  if (state === 'results') { if (PP.hit(...PP.K.A) || PP.ptr.hit) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons([{ k: 'Space', x: W - 70, y: H - 50, w: 66, h: 46, label: 'GALLOP' }, { k: 'ArrowUp', x: 4, y: H - 50, w: 66, h: 46, label: 'JUMP' }]);
  if (state === 'count') { const b = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== b && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } return; }
  rt += dt; beat = (beat + dt / BEAT) % 1; if (fbT > 0) fbT -= dt;
  const C = CUPS[cup], me = racers[0];
  /* player rhythm: tap near beat = 0 (pulse) */
  if (!me.done && PP.hit(...PP.K.A, 'Enter')) {
    const off = Math.min(beat, 1 - beat);
    if (me.stam < .05) { fb = 'TOO TIRED!'; fbC = '#e0503a'; fbT = .5; PP.sfx('lose'); }
    else if (off < .1) { combo++; me.v += 26 + Math.min(14, combo * 2); me.stam -= .035; fb = combo > 2 ? 'PERFECT x' + combo : 'PERFECT!'; fbC = '#ffd23f'; fbT = .5; PP.sfx('coin'); }
    else if (off < .22) { combo = 0; me.v += 14; me.stam -= .05; fb = 'GOOD'; fbC = '#fff'; fbT = .4; PP.sfx('click'); }
    else { combo = 0; me.v -= 8; me.stam -= .07; fb = 'OFF BEAT'; fbC = '#ff9eb5'; fbT = .4; PP.sfx('tick'); }
  }
  if (!me.done && PP.hit('ArrowUp', 'KeyW', 'KeyJ', 'ShiftLeft') && me.jump <= 0) { me.jump = .55; PP.sfx('jump'); }
  for (const r of racers) {
    if (r.done) { r.v *= Math.pow(.4, dt); r.x += r.v * dt; r.fr += r.v * dt * .05; continue; }
    if (r.ai) { const prog = r.x / C.len, want = (95 + 25 * (prog > r.kick && r.stam > .2 ? 1 : 0)) * r.pace; r.v += (want - r.v) * dt * 1.2; r.stam = Math.max(0, r.stam - dt * (prog > r.kick ? .09 : .015));
      const nh = hurdles.find(h => h > r.x + 6 && h < r.x + 30); if (nh && r.jump <= 0 && Math.random() < .93) r.jump = .55; }
    else { r.v -= r.v * .55 * dt; r.stam = Math.min(1, r.stam + dt * .05); r.v = Math.min(r.v, 150); }
    if (r.trip > 0) { r.trip -= dt; r.v *= Math.pow(.15, dt); }
    if (r.jump > 0) r.jump -= dt;
    const before = r.x; r.x += Math.max(0, r.v) * dt; r.fr += r.v * dt * .05;
    for (const h of hurdles) if (before < h && r.x >= h && r.jump <= 0) { r.trip = .7; r.v *= .4; if (!r.ai) { PP.sfx('hit'); PP.shake(4); fb = 'CLIPPED THE HURDLE!'; fbC = '#e0503a'; fbT = 1; combo = 0; } }
    if (r.x >= C.len) { r.done = true; r.t = rt; order.push(r); if (!r.ai) PP.sfx(order.length === 1 ? 'win' : 'coin'); }
  }
  if (me.done && (order.length === 6 || rt - me.t > 3)) { racers.filter(r => !r.done).sort((a, b) => b.x - a.x).forEach(r => { r.done = true; order.push(r); }); const pl = order.indexOf(me); const k = CUPS[cup].n; if (save.rib[k] === undefined || pl < save.rib[k]) save.rib[k] = pl; PP.save('pony-derby', save); state = 'results'; }
  camX += (me.x - 90 - camX) * Math.min(1, dt * 5);
}
const open = i => i === 0 || (save.rib[CUPS[i - 1].n] !== undefined && save.rib[CUPS[i - 1].n] < 3);
const RIB = ['#3f7ad9', '#e0503a', '#ffd23f'], RN = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
function draw() {
  g.fillStyle = '#8fd3ff'; g.fillRect(0, 0, W, 60);
  for (let i = 0; i < 6; i++) { const x = ((i * 90 - camX * .1) % 400 + 400) % 400 - 40; PP.rect(x, 20 + (i % 2) * 8, 26, 6, '#fff'); PP.rect(x + 6, 16 + (i % 2) * 8, 14, 4, '#fff'); }
  g.fillStyle = '#6aa84f'; g.beginPath(); g.moveTo(0, 60); for (let x = 0; x <= W; x += 8) g.lineTo(x, 48 - Math.sin((x + camX * .2) * .02) * 8); g.lineTo(W, 60); g.fill();
  /* grandstand */
  for (let x = -((camX * .5) % 40) - 40; x < W; x += 40) { PP.rect(x, 50, 38, 26, '#cfd8dc'); PP.rect(x, 48, 38, 3, '#e0503a'); for (let i = 0; i < 9; i++) PP.rect(x + 2 + i * 4, 56 + (i % 2) * 6 + Math.round(Math.sin(PP.time * 8 + i + x) * (state === 'race' ? 1 : 0)), 2, 3, ['#e0503a', '#3f7ad9', '#ffd23f', '#5fd35f', '#fff'][(i + x / 40 | 0) % 5]); }
  /* rail and track */
  PP.rect(0, 78, W, H - 78, '#b88a5a'); for (let i = 0; i < 6; i++) PP.rect(0, LANE0 - 8 + i * LANE, W, 1, '#a87a4a');
  for (let x = -(camX % 24); x < W; x += 24) { PP.rect(x, 76, 2, 8, '#fff'); } PP.rect(0, 77, W, 2, '#fff');
  PP.rect(0, H - 14, W, 14, '#5a9a3a');
  if (state === 'menu') { drawMenu(); return; }
  const C = CUPS[cup];
  /* distance markers & finish */
  for (let m = 200; m < C.len; m += 200) { const x = m - camX; if (x > -10 && x < W + 10) { PP.rect(x, 64, 2, 14, '#fff'); PP.text('' + ((C.len - m) / 100 | 0), x + 1, 66, { a: 'c', c: '#2a2a3a' }); } }
  const fx = C.len - camX + 18; for (let y = 82; y < H - 14; y += 4) PP.rect(fx, y, 3, 4, ((y / 4) % 2) ? '#fff' : '#111'); PP.rect(fx - 1, 60, 5, 22, '#e0503a');
  for (const h of hurdles) { const x = h - camX + 18; if (x < -10 || x > W + 10) continue; for (let i = 0; i < 6; i++) { const y = LANE0 + i * LANE; PP.rect(x, y - 4, 2, 8, '#fff'); PP.rect(x - 2, y - 4, 6, 2, '#e0503a'); } }
  racers.slice().sort((a, b) => a.lane - b.lane).forEach(r => { const x = Math.round(r.x - camX), y = LANE0 + r.lane * LANE - 21 - (r.jump > 0 ? Math.round(Math.sin((1 - r.jump / .55) * Math.PI) * 14) : 0);
    const fr = r.p.fr[r.v > 5 ? Math.floor(r.fr) % 3 : 0]; PP.rect(x + 4, LANE0 + r.lane * LANE + 1, 30, 2, '#8a5a2e'); g.drawImage(fr, x, y); g.drawImage(r.p.rider, x + 16, y - 8);
    if (!r.ai) PP.text('YOU', x + 20, y - 18, { a: 'c', c: '#ffd23f', sh: '#000' });
    if (r.v > 120 && Math.random() < .4) PP.rect(x - 2, y + 9, 2, 1, '#e8c89a'); });
  PP.drawParts();
  /* hud */
  const me = racers[0], place = racers.slice().sort((a, b) => (b.done ? 1e6 - order.indexOf(b) : b.x) - (a.done ? 1e6 - order.indexOf(a) : a.x)).indexOf(me);
  PP.box(4, 4, 70, 26, '#00000099', '#000'); PP.text(RN[place], 8, 8, { c: '#ffd23f', s: 2 }); PP.text(Math.max(0, (C.len - me.x) / 100).toFixed(0) + ' TO GO', 70, 22, { a: 'r', c: '#fff' });
  /* rhythm meter */
  const mx = W / 2 - 60; PP.box(mx, 6, 120, 16, '#00000099', '#000'); PP.rect(mx + 60 - 12, 7, 24, 14, '#5fd35f88'); PP.rect(mx + 60 - 26, 7, 14, 14, '#ffffff33'); PP.rect(mx + 60 + 12, 7, 14, 14, '#ffffff33');
  const bx = mx + 60 + Math.sin(beat * Math.PI * 2) * 0 + ((beat + .5) % 1 - .5) * 110; PP.rect(bx - 1, 7, 3, 14, '#ffd23f');
  PP.text('TAP ON THE GREEN', W / 2, 24, { a: 'c', c: '#fff', sh: '#000' });
  PP.box(W - 74, 4, 70, 26, '#00000099', '#000'); PP.text('STAMINA', W - 70, 8, { c: '#fff' }); PP.rect(W - 70, 18, 62, 6, '#333'); PP.rect(W - 70, 18, 62 * me.stam, 6, me.stam > .3 ? '#5fd35f' : '#e0503a');
  if (fbT > 0) PP.text(fb, W / 2, 40, { a: 'c', c: fbC, sh: '#000' });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? C.n : '' + n, W / 2, 60, { a: 'c', c: '#fff', s: n > 3 ? 2 : 4, sh: '#000' }); PP.text(PP.isTouch ? 'GALLOP ON THE BEAT, JUMP THE HURDLES' : 'SPACE ON THE BEAT TO GALLOP, ↑ TO JUMP', W / 2, 140, { a: 'c', c: '#fff', sh: '#000' }); }
  if (state === 'results') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); const pl = order.indexOf(me); PP.text(pl === 0 ? 'WINNER!' : RN[pl] + ' PLACE', W / 2, 20, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' });
    if (pl < 3) { g.fillStyle = RIB[pl]; g.beginPath(); g.arc(W / 2, 70, 14, 0, 7); g.fill(); PP.rect(W / 2 - 8, 80, 6, 18, RIB[pl]); PP.rect(W / 2 + 2, 80, 6, 18, RIB[pl]); PP.text(RN[pl], W / 2, 67, { a: 'c', c: '#fff' }); }
    order.slice(0, 6).forEach((r, i) => PP.text(RN[i] + ' ' + r.p.n, 20 + (i % 3) * 100, 112 + Math.floor(i / 3) * 12, { c: r.p.col }));
    if (pl < 3 && cup < 4) PP.text(CUPS[cup + 1].n + ' UNLOCKED!', W / 2, 142, { a: 'c', c: '#5fd35f' });
    if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
function drawMenu() {
  g.fillStyle = '#00000066'; g.fillRect(0, 0, W, H);
  PP.text('PONY DERBY', W / 2, 10, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' });
  PONIES.forEach((p, i) => g.drawImage(p.fr[Math.floor(PP.time * 8 + i) % 3], 22 + i * 48, 34));
  CUPS.forEach((c, i) => { const y = 60 + i * 21, on = cup === i, o = open(i), rb = save.rib[c.n]; PP.box(60, y, 200, 19, on ? '#ffd23f' : o ? '#fff' : '#9e9e9e', '#000'); PP.text(o ? c.n : 'LOCKED', 68, y + 6, { c: '#2a1a00' }); if (c.hurd) PP.text('HURDLES', 200, y + 6, { a: 'r', c: '#8a5a2e' });
    if (rb !== undefined && rb < 3) { g.fillStyle = RIB[rb]; g.beginPath(); g.arc(246, y + 9, 6, 0, 7); g.fill(); }
    if (PP.tapped(60, y, 200, 19)) { if (cup === i || PP.isTouch) { if (o) start(i); else PP.sfx('lose'); } else { cup = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A CUP TO RACE' : '↑↓ PICK A CUP, SPACE TO RACE', W / 2, 172, { a: 'c', c: '#fff', sh: '#000' });
}
PP.loop(update, draw);
