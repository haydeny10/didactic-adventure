/* Neon Highway - an original Pixel Pocket arcade racer */
const W = 320, H = 200;
PP.screen(W, H, '#12061f');
const g = PP.x; g.imageSmoothingEnabled = false;
const SEG = 200, RW = 1000, LANES = 3, CAMH = 1000, DEPTH = 1 / Math.tan(50 * Math.PI / 180), DRAW = 160, MAXV = SEG * 60, ACC = MAXV / 5, BRK = -MAXV, DEC = -MAXV / 5, OFFDEC = -MAXV / 2, OFFMAX = MAXV / 4, CENT = .3;
const THEMES = [
  { n: 'SUNSET STRIP', sky: ['#1a0533', '#5a1a6e', '#ff5e8a'], sun: '#ffd23f', sun2: '#ff5e8a', mt: '#2b0a4a', g1: '#1d0b35', g2: '#25103f', r1: '#2b2b3a', r2: '#303042', edge: '#ff4fd8', line: '#7fe3ff' },
  { n: 'CYBER CITY', sky: ['#020617', '#0b2a5a', '#2bd3ff'], sun: '#7fe3ff', sun2: '#3f7ad9', mt: '#08122e', g1: '#061026', g2: '#0a1733', r1: '#1e2230', r2: '#23283a', edge: '#2bd3ff', line: '#ffd23f' },
  { n: 'DESERT GLOW', sky: ['#2a0a12', '#8a2a1a', '#ffb347'], sun: '#fff1a8', sun2: '#ff9a3c', mt: '#4a1a10', g1: '#3a1608', g2: '#43190a', r1: '#2e2626', r2: '#352b2b', edge: '#ff9a3c', line: '#fff' },
  { n: 'AURORA PASS', sky: ['#020a14', '#0a3a3a', '#5fffb0'], sun: '#c9fff0', sun2: '#5fffb0', mt: '#06222a', g1: '#071a1d', g2: '#0a2225', r1: '#232a2e', r2: '#283035', edge: '#5fffb0', line: '#c98cff' },
];
/* ---------- sprites ---------- */
const P = { k: '#0b0b14', w: '#fff', r: '#ff3b6b', R: '#b01e48', c: '#7fe3ff', C: '#2a8fbf', y: '#ffd23f', g: '#555', G: '#333', o: '#ff9a3c', p: '#c98cff', e: '#5fffb0', b: '#3f7ad9', B: '#1f3f80', t: '#ff4fd8', n: '#3a2a1a' };
const carRows = (body, dark) => [
  '....kkkkkkkk....',
  '...kccccccccK...',
  '..kcCccccccCck..',
  '.kBBBBBBBBBBBBk.',
  'kBBBBBBBBBBBBBBk',
  'kByyBBBBBBBByyBk',
  'kBBBBkkkkkkBBBBk',
  'kddkk......kkddk',
  'kkkk........kkkk'].map(r => r.replace(/B/g, body).replace(/d/g, dark).replace(/K/g, 'k'));
const mkCar = (b, d) => PP.sprite(carRows(b, d), P, 1);
const PLAYER = PP.sprite([
  '......kkkkkkkk......',
  '.....kcccccccck.....',
  '....kcCccccccCck....',
  '...krrrrrrrrrrrrk...',
  '..krrrrrrrrrrrrrrk..',
  '.krrwrrrrrrrrrrwrrk.',
  'krrrrrrrrrrrrrrrrrrk',
  'kRyyyRRRRRRRRRRyyyRk',
  'kRRRRRRkkkkkkRRRRRRk',
  'kkkkRRkk......kkRRkk',
  'kGGkkkk........kkGGk',
  '.kk..............kk.'], P, 2);
const CARS = [mkCar('b', 'B'), mkCar('e', 'G'), mkCar('y', 'o'), mkCar('p', 'R'), mkCar('w', 'g'), mkCar('o', 'R')];
const PALM = PP.sprite([
  '..ttt...ttt..', '.t...t.t...t.', 't.....t.....t', '.....ttt.....', '....t.n.t....', '...t..n..t...', '......n......', '......n......', '.....n.......', '.....n.......', '.....n.......', '......n......', '......n......', '......n......', '.....nnn.....'], P, 4);
const LAMP = PP.sprite(['cccc..', 'cwwc..', '.gg...', '..g...', '..g...', '..g...', '..g...', '..g...', '..g...', '..g...', '..g...', '..g...', '..g...', '.ggg..'], P, 4);
const SIGN = PP.sprite([
  'tttttttttttttttt', 't..............t', 't.yyy.y..y.yyy.t', 't.y...yy.y.y...t', 't.yyy.y.yy.y.y.t', 't.y...y..y.y..yt', 't.yyy.y..y.yyy.t', 't..............t', 'tttttttttttttttt', '......g..g......', '......g..g......', '......g..g......', '......g..g......'], P, 4);
const ARROW = PP.sprite(['yyyyyyyy', 'y..y...y', 'y...y..y', 'y....y.y', 'y...y..y', 'y..y...y', 'yyyyyyyy', '...gg...', '...gg...', '...gg...'], P, 4);
const ARROWL = PP.flip(ARROW);
const WW = new Map([[PALM, 800], [LAMP, 270], [SIGN, 900], [ARROW, 300], [ARROWL, 300]]);
const PZ = 1000;
/* ---------- track ---------- */
let segs = [];
const lastY = () => segs.length ? segs[segs.length - 1].p2.y : 0;
function addSeg(curve, y) { const n = segs.length; segs.push({ i: n, p1: { x: 0, y: lastY(), z: n * SEG }, p2: { x: 0, y, z: (n + 1) * SEG }, curve, sprites: [], cars: [], col: Math.floor(n / 3) % 2 }); }
const ease = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + .5);
function addRoad(enter, hold, leave, curve, hill) {
  const sy = lastY(), ey = sy + hill * SEG, tot = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSeg(ease(0, curve, n / enter), ease(sy, ey, n / tot));
  for (let n = 0; n < hold; n++) addSeg(curve, ease(sy, ey, (enter + n) / tot));
  for (let n = 0; n < leave; n++) addSeg(ease(curve, 0, n / leave), ease(sy, ey, (enter + hold + n) / tot));
}
function build() {
  segs = [];
  addRoad(10, 40, 10, 0, 0);
  for (let k = 0; k < 26; k++) {
    const c = PP.pick([0, 2, -2, 4, -4, 6, -6]), h = PP.pick([0, 0, 20, -20, 40, -40, 60]);
    const L = PP.ri(25, 60); addRoad(L / 2 | 0, L, L / 2 | 0, c, h);
    if (Math.random() < .3) addRoad(10, 20, 10, 0, 0);
  }
  /* return to start height */
  addRoad(30, 30, 30, 0, -lastY() / SEG);
  segs.forEach((s, i) => {
    if (i < 20) return;
    if (i % 9 === 0) s.sprites.push({ img: LAMP, off: -1.25 }, { img: LAMP, off: 1.25 });
    if (i % 6 === 3 && Math.random() < .8) s.sprites.push({ img: PALM, off: (Math.random() < .5 ? -1 : 1) * PP.rnd(1.6, 3) });
    if (Math.abs(s.curve) > 3 && i % 10 === 0) s.sprites.push({ img: s.curve > 0 ? ARROW : ARROWL, off: s.curve > 0 ? -1.4 : 1.4 });
    if (i % 97 === 0) s.sprites.push({ img: SIGN, off: Math.random() < .5 ? -2 : 2 });
  });
}
let trackLen = 0;
const findSeg = z => segs[Math.floor(z / SEG) % segs.length];
/* ---------- state ---------- */
let state = 'title', pos = 0, speed = 0, px = 0, dist = 0, timeLeft = 0, nextCp = 0, cps = 0, nitro = 0, boost = 0, cars = [], theme = THEMES[0], bgOff = 0, best = PP.load('neon-highway', { best: 0 }), banner = 0, bannerTxt = '', crashT = 0, endT = 0;
const CP_EVERY = 3200 * SEG / 200; // checkpoint distance in segs units of z
function reset() {
  build(); trackLen = segs.length * SEG; pos = 0; speed = 0; px = 0; dist = 0; timeLeft = 45; cps = 0; nextCp = 1; nitro = .4; boost = 0; theme = THEMES[0]; crashT = 0;
  cars = []; for (let i = 0; i < 60; i++) { const z = PP.rnd(30, segs.length) * SEG; cars.push({ z, off: PP.pick([-.66, 0, .66]) + PP.rnd(-.1, .1), sp: MAXV * PP.rnd(.25, .6), img: PP.pick(CARS), passed: false }); }
  banner = 2; bannerTxt = theme.n; state = 'play';
}
const cpDist = n => n * 900 * SEG; // each checkpoint ~900 segments further
/* ---------- update ---------- */
const MUS_G = PP.genSong('neon-highway', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' ? [{ k: 'ArrowLeft', x: 4, y: 150, w: 44, h: 44, label: '←' }, { k: 'ArrowRight', x: 52, y: 150, w: 44, h: 44, label: '→' }, { k: 'ArrowDown', x: 224, y: 150, w: 44, h: 44, label: 'BRAKE' }, { k: 'Space', x: 272, y: 150, w: 44, h: 44, label: 'NITRO' }] : []);
  if (state !== 'play') { if (PP.hit(...PP.K.A) || PP.ptr.hit) { if (state === 'title' || endT <= 0) { reset(); PP.sfx('power'); } } endT -= dt; return; }
  const seg = findSeg(pos + PZ), sp = speed / MAXV, dx = dt * 2 * sp;
  if (PP.left()) px -= dx; if (PP.right()) px += dx;
  px -= dx * sp * seg.curve * CENT;
  if (PP.hit(...PP.K.A, ...PP.K.B, 'ArrowUp') && nitro >= .34 && boost <= 0) { boost = 2; nitro -= .34; PP.sfx('boom'); PP.shake(3); }
  if (boost > 0) boost -= dt;
  const max = MAXV * (boost > 0 ? 1.35 : 1);
  if (PP.dn()) speed += BRK * dt; else speed += ACC * dt * (boost > 0 ? 2 : 1);
  if (speed > max) speed = Math.max(max, speed + DEC * dt * 2);
  if (crashT > 0) crashT -= dt;
  /* off road */
  if (Math.abs(px) > 1) {
    if (speed > OFFMAX) speed += OFFDEC * dt;
    if (Math.random() < .3) PP.shake(1.5);
    const pw = PLAYER.width / 2 / (W / 2) * 1.2; // approx player half width in road units at near scale
    for (const s of seg.sprites) { if (s.img === LAMP || s.img === PALM || s.img === SIGN || s.img === ARROW || s.img === ARROWL) { const sw = .35; if (Math.abs(px - s.off) < sw + .2 && crashT <= 0) { speed = MAXV / 6; crashT = .6; PP.sfx('hit'); PP.shake(6); px = Math.sign(px) * .9; break; } } }
  }
  px = PP.clamp(px, -3, 3); speed = PP.clamp(speed, 0, max);
  /* traffic */
  for (const c of cars) {
    c.z = (c.z + c.sp * dt) % trackLen;
    const rel = ((c.z - (pos + PZ)) % trackLen + trackLen) % trackLen; // distance ahead of player
    if (rel < 160 || rel > trackLen - 30) {
      if (Math.abs(px - c.off) < .36 && speed > c.sp && crashT <= 0) { speed = c.sp * .6; c.z = (pos + PZ + 300) % trackLen; crashT = .5; PP.sfx('hit'); PP.shake(7); nitro = Math.max(0, nitro - .1); banner = .8; bannerTxt = 'CRASH!'; }
    }
    if (rel > trackLen - SEG * 2 && rel < trackLen - 10 && !c.passed && speed > c.sp) { c.passed = true; const gap = Math.abs(px - c.off); if (gap < .62) { nitro = Math.min(1, nitro + .12); PP.floatText('CLOSE +NITRO', 160, 120, '#7fe3ff'); PP.sfx('coin'); } }
    if (rel > SEG * 4 && rel < trackLen - SEG * 4) c.passed = false;
  }
  pos = (pos + speed * dt) % trackLen; dist += speed * dt;
  bgOff += seg.curve * sp * dt * 6;
  timeLeft -= dt;
  if (dist >= cpDist(nextCp)) { nextCp++; cps++; timeLeft += 30 - Math.min(12, cps); theme = THEMES[cps % THEMES.length]; banner = 2.5; bannerTxt = 'CHECKPOINT! ' + theme.n; PP.sfx('win'); }
  if (banner > 0) banner -= dt;
  if (PP.time % .12 < dt && speed > 0) PP.tone({ f: 60 + sp * 120, d: .08, w: 'sawtooth', v: .03 });
  if (timeLeft <= 0) { timeLeft = 0; state = 'over'; endT = 1; const km = dist / SEG / 500; if (km > best.best) { best.best = km; PP.save('neon-highway', best); } PP.sfx('lose'); }
}
/* ---------- draw ---------- */
function project(p, cx, cy, cz, off) { const dz = p.z - cz; p.cz = dz; p.sc = DEPTH / dz; p.sx = Math.round(W / 2 + p.sc * (p.x - cx) * W / 2); p.sy = Math.round(H / 2 - p.sc * (p.y - cy) * H / 2); p.sw = Math.round(p.sc * RW * W / 2); }
function poly(x1, y1, w1, x2, y2, w2, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x1 - w1, y1); g.lineTo(x1 + w1, y1); g.lineTo(x2 + w2, y2); g.lineTo(x2 - w2, y2); g.closePath(); g.fill(); }
function drawSky() {
  const t = theme, gr = g.createLinearGradient(0, 0, 0, H / 2 + 20); gr.addColorStop(0, t.sky[0]); gr.addColorStop(.6, t.sky[1]); gr.addColorStop(1, t.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) PP.rect((i * 97 + bgOff * 2) % W, (i * 37) % 60, 1, 1, '#ffffff88');
  /* sun with stripes */
  const sx = W / 2 - (bgOff * 4) % 40, sy = 72; for (let y = -26; y < 26; y++) { const w = Math.sqrt(26 * 26 - y * y); if (y > 4 && (y % 6) < (y - 4) / 8) continue; PP.rect(sx - w, sy + y, w * 2, 1, y < 0 ? t.sun : t.sun2); }
  /* mountains */
  g.fillStyle = t.mt; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) { const wx = x + bgOff * 10; g.lineTo(x, 92 - Math.abs(Math.sin(wx * .02)) * 18 - Math.abs(Math.sin(wx * .053)) * 10); } g.lineTo(W, H); g.fill();
}
function drawSprite(img, sc, sx, sy, off, clip, ww) {
  const dw = ww * sc * W / 2, dh = dw * img.height / img.width; const x = sx + (off < 0 ? -dw : off > 0 ? 0 : -dw / 2), y = sy - dh;
  if (dw < 1 || dw > 600) return; const ch = clip ? Math.max(0, y + dh - clip) : 0; if (ch >= dh) return;
  g.drawImage(img, 0, 0, img.width, img.height * (1 - ch / dh), Math.round(x), Math.round(y), Math.round(dw), Math.round(dh - ch));
}
function draw() {
  drawSky();
  if (state === 'title') return drawTitle();
  const base = findSeg(pos), bp = (pos % SEG) / SEG, py = ease2(base.p1.y, base.p2.y, bp) + CAMH;
  let maxy = H, x = 0, dx = -(base.curve * bp);
  const list = [];
  for (let n = 0; n < DRAW; n++) {
    const s = segs[(base.i + n) % segs.length], loop = s.i < base.i ? trackLen : 0;
    s.p1.x = x; s.p2.x = x + dx; // (screen-space curve via camera x shift)
    project(s.p1, px * RW - x, py, pos - loop, 0); project(s.p2, px * RW - x - dx, py, pos - loop, 0);
    x += dx; dx += s.curve; s.clip = maxy; s.p1.x = 0; s.p2.x = 0;
    if (s.p1.cz <= DEPTH || s.p2.sy >= s.p1.sy || s.p2.sy >= maxy) { list.push(s); continue; }
    const t = theme, a = s.p1, b = s.p2, r1 = a.sw / 10, r2 = b.sw / 10;
    g.fillStyle = s.col ? t.g1 : t.g2; g.fillRect(0, b.sy, W, a.sy - b.sy);
    poly(a.sx, a.sy, a.sw + r1, b.sx, b.sy, b.sw + r2, s.col ? t.edge : '#fff');
    poly(a.sx, a.sy, a.sw, b.sx, b.sy, b.sw, s.col ? t.r1 : t.r2);
    if (s.col) for (let l = 1; l < LANES; l++) { const lw1 = a.sw / 40, lw2 = b.sw / 40, lx1 = a.sx - a.sw + a.sw * 2 / LANES * l, lx2 = b.sx - b.sw + b.sw * 2 / LANES * l; poly(lx1, a.sy, lw1, lx2, b.sy, lw2, t.line); }
    if ((s.i % (900)) < 6 && s.i > 10) { for (let k = 0; k < 8; k++) poly(a.sx - a.sw + a.sw / 4 * k + a.sw / 8, a.sy, a.sw / 8, b.sx - b.sw + b.sw / 4 * k + b.sw / 8, b.sy, b.sw / 8, (k + s.i) % 2 ? '#fff' : '#000'); }
    maxy = b.sy; list.push(s);
  }
  /* sprites & cars, far to near */
  for (let n = list.length - 1; n > 0; n--) {
    const s = list[n]; if (s.p1.cz <= DEPTH) continue;
    for (const sp of s.sprites) drawSprite(sp.img, s.p1.sc, s.p1.sx + s.p1.sc * sp.off * RW * W / 2, s.p1.sy, Math.sign(sp.off), s.clip, WW.get(sp.img));
    for (const c of cars) { if (findSeg(c.z) !== s) continue; const f = (c.z % SEG) / SEG, sc = s.p1.sc + (s.p2.sc - s.p1.sc) * f, sx = s.p1.sx + (s.p2.sx - s.p1.sx) * f, sy = s.p1.sy + (s.p2.sy - s.p1.sy) * f; drawSprite(c.img, sc, sx + sc * c.off * RW * W / 2, sy, 0, s.clip, 390); }
  }
  /* player */
  const bounce = speed > 0 ? Math.round(Math.sin(PP.time * 30) * speed / MAXV) : 0, steer = PP.left() ? -2 : PP.right() ? 2 : 0;
  if (boost > 0) for (let i = 0; i < 4; i++) PP.rect(W / 2 - 14 + i * 9 + PP.rnd(-1, 1), 186 + PP.rnd(0, 6), 3, 4, PP.pick(['#7fe3ff', '#fff', '#ff4fd8']));
  g.drawImage(PLAYER, W / 2 - PLAYER.width / 2 + steer, 160 + bounce);
  if (crashT > 0 && Math.sin(PP.time * 40) > 0) { g.globalAlpha = .5; PP.rect(W / 2 - 20, 160, 40, 24, '#fff'); g.globalAlpha = 1; }
  /* hud */
  PP.box(4, 4, 74, 26, '#0b0b14cc', '#ff4fd8'); PP.text('TIME', 10, 8, { c: '#ff4fd8' }); PP.text(Math.ceil(timeLeft) + '', 72, 8, { a: 'r', c: timeLeft < 10 && Math.sin(PP.time * 10) > 0 ? '#ff3b6b' : '#fff', s: 2 });
  PP.box(W - 96, 4, 92, 26, '#0b0b14cc', '#7fe3ff'); PP.text(Math.round(speed / MAXV * 280 * (boost > 0 ? 1 : 1)) + ' KM/H', W - 8, 8, { a: 'r', c: '#7fe3ff' }); PP.text((dist / SEG / 500).toFixed(1) + ' KM', W - 8, 19, { a: 'r', c: '#fff' });
  const nb = W / 2 - 40; PP.rect(nb, 6, 80, 7, '#0b0b14'); PP.rect(nb + 1, 7, 78 * nitro, 5, nitro >= .34 ? '#7fe3ff' : '#2a6f8f'); for (let k = 1; k < 3; k++) PP.rect(nb + 1 + 26 * k, 7, 1, 5, '#0b0b14'); PP.text('NITRO', W / 2, 16, { a: 'c', c: nitro >= .34 ? '#7fe3ff' : '#557' });
  const toCp = (cpDist(nextCp) - dist) / SEG / 500; PP.text('CHECKPOINT ' + toCp.toFixed(1) + ' KM', W / 2, 26, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (banner > 0) PP.text(bannerTxt, W / 2, 50, { a: 'c', c: '#fff', sh: '#ff4fd8', s: bannerTxt.length > 16 ? 1 : 2 });
  if (state === 'play' && dist < 300 * SEG && !PP.isTouch) PP.text('←→ STEER  ↓ BRAKE  SPACE NITRO', W / 2, 140, { a: 'c', c: '#fff', sh: '#000' });
  PP.drawParts(); PP.drawV();
  if (state === 'over') {
    g.fillStyle = '#0b0b14cc'; g.fillRect(0, 0, W, H);
    PP.text('TIME UP!', W / 2, 50, { a: 'c', c: '#ff4fd8', s: 3, sh: '#000' });
    PP.text('DISTANCE ' + (dist / SEG / 500).toFixed(1) + ' KM', W / 2, 90, { a: 'c', c: '#fff', s: 2 });
    PP.text('CHECKPOINTS ' + cps, W / 2, 112, { a: 'c', c: '#7fe3ff' });
    PP.text('BEST ' + best.best.toFixed(1) + ' KM', W / 2, 126, { a: 'c', c: '#ffd23f' });
    if (endT <= 0 && Math.sin(PP.time * 6) > -.3) PP.text(PP.isTouch ? 'TAP TO RACE AGAIN' : 'PRESS SPACE TO RACE AGAIN', W / 2, 160, { a: 'c', c: '#fff' });
  }
}
const ease2 = (a, b, p) => a + (b - a) * p;
function drawTitle() {
  /* show an idle road */
  const t = theme; for (let y = 100; y < H; y++) { const k = (y - 100) / 100, w = 10 + k * 240; PP.rect(0, y, W, 1, (Math.floor(1 / (k + .02) * 3 + PP.time * 8) % 2) ? t.g1 : t.g2); PP.rect(W / 2 - w - w / 6, y, (w + w / 6) * 2, 1, t.edge); PP.rect(W / 2 - w, y, w * 2, 1, t.r1); }
  g.drawImage(PLAYER, W / 2 - PLAYER.width / 2, 162);
  PP.text('NEON', W / 2, 18, { a: 'c', c: '#ff4fd8', s: 4, sh: '#000' }); PP.text('HIGHWAY', W / 2, 50, { a: 'c', c: '#7fe3ff', s: 4, sh: '#000' });
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE OR CLICK TO START', W / 2, 92, { a: 'c', c: '#fff', sh: '#000' });
  if (best.best > 0) PP.text('BEST ' + best.best.toFixed(1) + ' KM', W / 2, 104, { a: 'c', c: '#ffd23f', sh: '#000' });
}
build(); trackLen = segs.length * SEG;
PP.loop(update, draw);
