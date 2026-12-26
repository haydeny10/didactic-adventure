/* Neon Highway - an original Pixel Pocket arcade racer */
const W = 320, H = 200;
const g = ART.start(W, H, '#12061f'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const SEG = 200, RW = 1000, LANES = 3, CAMH = 1000, DEPTH = 1 / Math.tan(50 * Math.PI / 180), DRAW = 160, MAXV = SEG * 60, ACC = MAXV / 5, BRK = -MAXV, DEC = -MAXV / 5, OFFDEC = -MAXV / 2, OFFMAX = MAXV / 4, CENT = .3;
const THEMES = [
  { n: 'SUNSET STRIP', sky: ['#2a1068', '#8a2a9a', '#ff7a9a'], sun: '#ffd23f', sun2: '#ff5e8a', mt: '#5a1c84', g1: '#4a1a78', g2: '#5a2490', r1: '#3a3658', r2: '#443f66', edge: '#ff4fd8', line: '#7fe3ff' },
  { n: 'CYBER CITY', sky: ['#0c1450', '#1c4aa8', '#5ae0ff'], sun: '#7fe3ff', sun2: '#3f7ad9', mt: '#1a2a78', g1: '#12307a', g2: '#1a3c92', r1: '#2c3458', r2: '#363f68', edge: '#2bd3ff', line: '#ffd23f' },
  { n: 'DESERT GLOW', sky: ['#5a1a4a', '#d04a3a', '#ffc85a'], sun: '#fff1a8', sun2: '#ff9a3c', mt: '#8a2c3a', g1: '#a84a30', g2: '#bc5a38', r1: '#4a3a4a', r2: '#544454', edge: '#ff9a3c', line: '#fff' },
  { n: 'AURORA PASS', sky: ['#0a2050', '#1a7a7a', '#7affc0'], sun: '#c9fff0', sun2: '#5fffb0', mt: '#125a66', g1: '#12605a', g2: '#1a7268', r1: '#2e4050', r2: '#384c5e', edge: '#5fffb0', line: '#c98cff' },
];
/* ---------- sprites ---------- */
const shd = (h, t, a) => { const n = i => parseInt(h.slice(i, i + 2), 16); return '#' + [1, 3, 5].map(i => Math.round(n(i) + (t - n(i)) * a).toString(16).padStart(2, '0')).join(''); };
const mkCar = (b, tl = '#ff3b4a') => art('nhc' + b, 144, 96, c => { const l = shd(b, 255, .5), d = shd(b, 10, .4); [[8], [112]].forEach(([x]) => { Q(c, x, 68, 24, 26, K); Q(c, x + 4, 72, 16, 18, '#3a3a5a'); }); tri(c, [[38, 2], [106, 2], [124, 36], [20, 36]], K); tri(c, [[42, 6], [102, 6], [116, 34], [28, 34]], d); tri(c, [[46, 10], [98, 10], [109, 33], [35, 33]], '#5ac8f8'); tri(c, [[46, 10], [70, 10], [54, 33], [35, 33]], '#d0f4ff'); Q(c, 4, 34, 136, 46, K); Q(c, 8, 38, 128, 38, b); Q(c, 8, 38, 128, 6, l); Q(c, 8, 66, 128, 10, d); [[12], [104]].forEach(([x]) => { Q(c, x, 47, 28, 14, K); Q(c, x + 2, 49, 24, 10, tl); Q(c, x + 2, 49, 24, 3, '#ffd0d0'); }); Q(c, 52, 48, 40, 14, K); Q(c, 55, 51, 34, 8, '#ffffff'); Q(c, 60, 54, 24, 2, '#5a6088'); Q(c, 24, 70, 14, 5, '#c0c8e0'); Q(c, 106, 70, 14, 5, '#c0c8e0'); });
const PLAYER = art('nhpl', 168, 102, c => { [[2], [134]].forEach(([x]) => { Q(c, x, 60, 32, 40, K); Q(c, x + 5, 65, 22, 30, '#3a3a5a'); Q(c, x + 9, 72, 14, 14, '#6a6a90'); }); Q(c, 6, 20, 156, 11, K); Q(c, 9, 22, 150, 6, '#ff4fd8'); Q(c, 9, 22, 150, 2, '#ffc0f4'); Q(c, 26, 28, 8, 16, K); Q(c, 134, 28, 8, 16, K); tri(c, [[52, 0], [116, 0], [138, 42], [30, 42]], K); tri(c, [[56, 4], [112, 4], [130, 40], [38, 40]], '#c81e50'); tri(c, [[60, 8], [108, 8], [122, 38], [46, 38]], '#5ac8f8'); tri(c, [[60, 8], [84, 8], [66, 38], [46, 38]], '#d0f4ff'); Q(c, 8, 40, 152, 46, K); Q(c, 12, 44, 144, 38, '#ff3b6b'); Q(c, 12, 44, 144, 7, '#ff9ab4'); Q(c, 12, 70, 144, 12, '#b01e48'); Q(c, 76, 44, 5, 26, '#ffffff'); Q(c, 87, 44, 5, 26, '#ffffff'); [[18], [118]].forEach(([x]) => { Q(c, x, 53, 32, 13, K); Q(c, x + 2, 55, 28, 9, '#ffd23f'); Q(c, x + 2, 55, 28, 3, '#fff6c0'); }); Q(c, 58, 72, 52, 14, K); [66, 84, 102].forEach(x => { el(c, x, 79, 6, 5, '#8a90b0'); el(c, x, 79, 3, 3, K); }); });
const CARS = ['#3f7af0', '#3ad08a', '#ffc22b', '#b070f0', '#e8ecf8', '#ff8a3a'].map(c => mkCar(c));
const PALM = art('nhpalm', 156, 234, c => { for (let k = 0; k < 14; k++) { const x = 78 + Math.sin(k * .16) * 12, y = 232 - k * 12; Q(c, x - 8, y - 13, 17, 14, K); Q(c, x - 5, y - 12, 11, 11, k % 2 ? '#7a4a8a' : '#9a60a8'); } const X = 86, Y = 62; for (const [a, L] of [[-2.9, 74], [-2.3, 66], [-1.6, 56], [-.8, 66], [-.2, 74], [.35, 66], [2.8, 66]]) for (const [f, w] of [[K, 15], ['#ff4fd8', 9], ['#ffb0f0', 3]]) { let px = X, py = Y; for (let q = 1; q < 6; q++) { const u = q / 5, nx = X + Math.cos(a) * L * u, ny = Y + Math.sin(a) * L * u + u * u * 34; line(c, px, py, nx, ny, f, Math.max(2, w * (1.1 - u * .7))); px = nx; py = ny; } } el(c, X, Y, 8, 7, K); el(c, X, Y, 5, 5, '#ffd23f'); });
const LAMP = art('nhlamp', 72, 168, c => { Q(c, 28, 18, 13, 150, K); Q(c, 32, 22, 5, 142, '#6a70a0'); Q(c, 32, 22, 2, 142, '#b0b8e8'); Q(c, 4, 6, 64, 20, K); Q(c, 8, 10, 56, 12, '#7fe3ff'); Q(c, 8, 10, 56, 4, '#ffffff'); Q(c, 22, 156, 25, 12, K); });
const SIGN = art('nhsign', 192, 150, c => { Q(c, 30, 88, 12, 62, K); Q(c, 150, 88, 12, 62, K); Q(c, 33, 90, 6, 60, '#8a90c0'); Q(c, 153, 90, 6, 60, '#8a90c0'); Q(c, 0, 0, 192, 96, K); Q(c, 5, 5, 182, 86, '#ff4fd8'); Q(c, 10, 10, 172, 76, '#1c1450'); tri(c, [[30, 74], [60, 26], [90, 74]], '#7fe3ff'); tri(c, [[70, 74], [104, 40], [138, 74]], '#5fffb0'); el(c, 146, 34, 15, 15, '#ffd23f'); for (let k = 0; k < 3; k++) Q(c, 130, 38 + k * 6, 32, 2, '#1c1450'); Q(c, 20, 74, 152, 4, '#ff4fd8'); });
const ARROW = art('nharr', 96, 120, c => { Q(c, 42, 74, 13, 46, K); Q(c, 45, 76, 7, 44, '#8a90c0'); Q(c, 0, 0, 96, 78, K); Q(c, 5, 5, 86, 68, '#ffd23f'); for (const x of [14, 46]) tri(c, [[x, 12], [x + 14, 12], [x + 36, 39], [x + 14, 66], [x, 66], [x + 22, 39]], K); }), ARROWL = art('nharl', 96, 120, c => { c.translate(96, 0); c.scale(-1, 1); c.drawImage(ARROW, 0, 0); });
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
function drawSky() { ART.pace(); const t = theme, i = THEMES.indexOf(t); ART.bg('nhs' + i, c => { ART.sky(c, 0, 0, W, 64, t.sky[0], t.sky[1], 9); ART.sky(c, 0, 64, W, 40, t.sky[1], t.sky[2], 9); Q(c, 0, 103, W, 97, t.g1); const r = ART.rnd(i + 5); for (let k = 0; k < 90; k++) Q(c, r() * W, r() * 62, 1, 1, k % 3 ? 'rgba(255,255,255,.5)' : '#ffffff'); });
  const sx = W / 2 - (bgOff * 4) % 40, sy = 72; ART.glow(sx, sy, 74, t.sun, .6); for (let y = -30; y < 30; y += 1) { const w = Math.sqrt(900 - y * y); if (y > 2 && (y % 7) < 1 + (y - 2) / 9) continue; PP.rect(sx - w, sy + y, w * 2, 1.1, y < -12 ? shd(t.sun, 255, .35) : y < 4 ? t.sun : t.sun2); }
  ART.roll(ART.hills('nha' + i, shd(t.mt, 255, .16), { y: 90, amp: 10, peaks: i % 2 ? 4 : 5, min: 40, max: 80, lit: t.edge }), bgOff * 5, 54, 60); if (i === 1 || i === 0) ART.roll(ART.hills('nhb' + i, t.mt, { y: 120, town: 26, min: 20, max: 66, lights: .7 }), bgOff * 10, 42, 100); else ART.roll(ART.hills('nhb' + i, t.mt, { y: 110, amp: 14, peaks: 4, min: 20, max: 50, lit: t.edge }), bgOff * 10, 50, 90); }
function drawSprite(img, sc, sx, sy, off, clip, ww) {
  const dw = ww * sc * W / 2, dh = dw * img.height / img.width; const x = sx + (off < 0 ? -dw : off > 0 ? 0 : -dw / 2), y = sy - dh;
  if (dw < 1 || dw > 600) return; const ch = clip ? Math.max(0, y + dh - clip) : 0; if (ch >= dh) return;
  if (img === LAMP && dw > 3 && !ch) ART.glow(x + dw / 2, y + dh * .1, dw * 1.1, '#7fe3ff', .5); g.drawImage(img, 0, 0, img.width, img.height * (1 - ch / dh), x, y, dw, dh - ch);
}
function draw() {
  drawSky(); { const i = THEMES.indexOf(theme); LIVE.theme = ['city', 'city', 'desert', 'space'][i]; LIVE.bg = ['#3a1058', '#12307a', '#8a3a2a', '#0e4a4a'][i]; g.save(); g.beginPath(); g.rect(0, 0, W, 66); g.clip(); LIVE.air('stars'); g.restore(); }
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
  const bounce = speed > 0 ? Math.sin(PP.time * 30) * speed / MAXV * .8 : 0, steer = PP.left() ? -2 : PP.right() ? 2 : 0; plCar(W / 2 + steer, 172 + bounce, steer * .02);
  /* hud */
  PP.box(4, 4, 74, 26, '#24285ce0', '#ff4fd8'); PP.text('TIME', 10, 8, { c: '#ff4fd8' }); PP.text(Math.ceil(timeLeft) + '', 72, 8, { a: 'r', c: timeLeft < 10 && Math.sin(PP.time * 10) > 0 ? '#ff3b6b' : '#fff', s: 2 });
  PP.box(W - 96, 4, 92, 26, '#24285ce0', '#7fe3ff'); PP.text(Math.round(speed / MAXV * 280 * (boost > 0 ? 1 : 1)) + ' KM/H', W - 8, 8, { a: 'r', c: '#7fe3ff' }); PP.text((dist / SEG / 500).toFixed(1) + ' KM', W - 8, 19, { a: 'r', c: '#fff' });
  const nb = W / 2 - 40; ART.bar(nb, 5, 80, 9, nitro, nitro >= .34 ? '#5ad8ff' : '#4a7ab0'); for (let k = 1; k < 3; k++) PP.rect(nb + 1 + 26 * k, 6, 1, 7, K); PP.text('NITRO', W / 2, 16, { a: 'c', c: nitro >= .34 ? '#7fe3ff' : '#c0c8f0', sh: K });
  const toCp = (cpDist(nextCp) - dist) / SEG / 500; PP.text('CHECKPOINT ' + toCp.toFixed(1) + ' KM', W / 2, 26, { a: 'c', c: '#ffd23f', sh: K });
  if (banner > 0) PP.text(bannerTxt, W / 2, 50, { a: 'c', c: '#fff', sh: '#ff4fd8', s: bannerTxt.length > 16 ? 1 : 2 });
  if (state === 'play' && dist < 300 * SEG && !PP.isTouch) PP.text('←→ STEER  ↓ BRAKE  SPACE NITRO', W / 2, 140, { a: 'c', c: '#fff', sh: K });
  PP.drawParts(); PP.drawV();
  if (state === 'over') {
    PP.rect(0, 0, W, H, 'rgba(22,14,72,.55)'); ART.panel(40, 42, 240, 100, '#24285c'); PP.rect(41, 43, 238, 26, '#ffb0a0'); PP.text('TIME UP!', W / 2, 49, { a: 'c', c: K, s: 2 });
    PP.text('DISTANCE ' + (dist / SEG / 500).toFixed(1) + ' KM', W / 2, 80, { a: 'c', c: '#fff', s: 1.5 });
    PP.text('CHECKPOINTS ' + cps, W / 2, 104, { a: 'c', c: '#7fe3ff' });
    PP.text('BEST ' + best.best.toFixed(1) + ' KM', W / 2, 120, { a: 'c', c: '#ffd23f' });
    if (endT <= 0 && Math.sin(PP.time * 6) > -.3) PP.text(PP.isTouch ? 'TAP TO RACE AGAIN' : 'PRESS SPACE TO RACE AGAIN', W / 2, 160, { a: 'c', c: '#fff' });
  }
}
const ease2 = (a, b, p) => a + (b - a) * p;
function plCar(x, y, rot, k = 1) { ART.shade(x, y + 14 * k, 30 * k, 4 * k, .45); ART.glow(x, y + 12 * k, 40 * k, boost > 0 ? '#7fe3ff' : '#ff4fd8', .45); if (boost > 0) for (const q of [-6, 0, 6]) { const l9 = 11 + Math.sin(PP.time * 50 + q) * 4; tri(g, [[x + q - 2.4, y + 10], [x + q + 2.4, y + 10], [x + q, y + 10 + l9]], '#7fe3ff'); tri(g, [[x + q - 1.2, y + 10], [x + q + 1.2, y + 10], [x + q, y + 10 + l9 * .6]], '#ffffff'); } ART.put(PLAYER, x + (crashT > 0 ? Math.sin(PP.time * 40) * 2 : 0), y, .335 * k, { rot }); }
function drawTitle() {
  /* show an idle road */
  const t = theme; for (let y = 100; y < H; y++) { const k = (y - 100) / 100, w = 10 + k * 240; PP.rect(0, y, W, 1, (Math.floor(1 / (k + .02) * 3 + PP.time * 8) % 2) ? t.g1 : t.g2); PP.rect(W / 2 - w - w / 6, y, (w + w / 6) * 2, 1, t.edge); PP.rect(W / 2 - w, y, w * 2, 1, t.r1); }
  plCar(W / 2 + Math.sin(PP.time) * 3, 170, 0, 1.3); ART.title(['NEON', 'HIGHWAY'], 14, ['#ff8ae8', '#8aeaff'], PP.time, 3.6);
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE OR CLICK TO START', W / 2, 94, { a: 'c', c: '#fff', sh: K });
  if (best.best > 0) PP.text('BEST ' + best.best.toFixed(1) + ' KM', W / 2, 107, { a: 'c', c: '#ffd23f', sh: K });
}
build(); trackLen = segs.length * SEG;
PP.loop(update, draw);
