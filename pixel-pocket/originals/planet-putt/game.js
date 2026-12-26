/* Planet Putt - an original Pixel Pocket space golf game */
const W = 320, H = 200, G = 150, BR = 2.5, MAXP = 230;
const g = ART.start(W, H, '#0e0c2c'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const PCOL = [['#5ab0ff', '#2a6ad0', '#c8e8ff'], ['#e07a4a', '#a04a2a', '#ffc8a0'], ['#7ad85a', '#3a8a3a', '#d8ffc0'], ['#c88ae8', '#7a4aa8', '#f0d8ff'], ['#e8c860', '#a88a30', '#fff0b0'], ['#a8a8b8', '#6a6a7a', '#e8e8f0']];
// holes: planets {x,y,r,c, orbit:{i,d,w,a}} ; tee/cup {p:planet index, a:angle}; holes(black) {x,y,r}
const HOLES = [
  { pl: [{ x: 70, y: 120, r: 26, c: 2 }, { x: 240, y: 100, r: 22, c: 0 }], tee: { p: 0, a: -1.2 }, cup: { p: 1, a: -2.2 }, par: 2 },
  { pl: [{ x: 160, y: 104, r: 40, c: 1 }, { x: 50, y: 50, r: 12, c: 5 }], tee: { p: 0, a: -1.57 }, cup: { p: 0, a: 1.57 }, par: 2 },
  { pl: [{ x: 40, y: 150, r: 18, c: 2 }, { x: 140, y: 60, r: 20, c: 4 }, { x: 270, y: 140, r: 22, c: 3 }], tee: { p: 0, a: -1.4 }, cup: { p: 2, a: -1.8 }, par: 4 },
  { pl: [{ x: 50, y: 100, r: 22, c: 0 }, { x: 270, y: 100, r: 22, c: 1 }], bh: [{ x: 160, y: 100, r: 9 }], tee: { p: 0, a: -1.0 }, cup: { p: 1, a: -2.1 }, par: 3 },
  { pl: [{ x: 60, y: 150, r: 20, c: 2 }, { x: 220, y: 90, r: 26, c: 3 }, { x: 0, y: 0, r: 7, c: 5, orbit: { i: 1, d: 50, w: .5, a: 0 } }], tee: { p: 0, a: -1.3 }, cup: { p: 1, a: -2.6 }, par: 3 },
  { pl: [{ x: 40, y: 60, r: 20, c: 4 }, { x: 280, y: 150, r: 20, c: 0 }, { x: 120, y: 110, r: 7, c: 5 }, { x: 160, y: 70, r: 6, c: 5 }, { x: 200, y: 120, r: 8, c: 5 }, { x: 150, y: 160, r: 6, c: 5 }, { x: 230, y: 60, r: 6, c: 5 }], tee: { p: 0, a: 0.3 }, cup: { p: 1, a: -2.0 }, par: 3 },
  { pl: [{ x: 60, y: 160, r: 16, c: 1 }, { x: 160, y: 90, r: 44, c: 3 }, { x: 290, y: 30, r: 10, c: 2 }], tee: { p: 0, a: -1.0 }, cup: { p: 2, a: 2.6 }, par: 3 },
  { pl: [{ x: 40, y: 100, r: 18, c: 0 }, { x: 280, y: 100, r: 18, c: 4 }, { x: 0, y: 0, r: 7, c: 5, orbit: { i: 0, d: 40, w: 1.1, a: 0 } }, { x: 0, y: 0, r: 7, c: 5, orbit: { i: 1, d: 40, w: -1.0, a: 2 } }], bh: [{ x: 160, y: 60, r: 7 }, { x: 160, y: 150, r: 7 }], tee: { p: 0, a: -0.4 }, cup: { p: 1, a: 3.6 }, par: 4 },
  { pl: [{ x: 34, y: 166, r: 16, c: 2 }, { x: 110, y: 118, r: 18, c: 1 }, { x: 80, y: 42, r: 14, c: 4 }, { x: 196, y: 58, r: 20, c: 0 }, { x: 226, y: 154, r: 15, c: 3 }, { x: 272, y: 100, r: 16, c: 5 }], bh: [{ x: 168, y: 118, r: 5 }], tee: { p: 0, a: -1.0 }, cup: { p: 5, a: -2.2 }, par: 5 }
];
let S = PP.load('planet-putt', { best: null, holes: [] });
const save = () => PP.save('planet-putt', S);
let state = 'menu', hi = 0, hole, ball, strokes = 0, card = [], T = 0, clock = 0, aiming = null, rest = 0, last = null, msg = '', msgT = 0, trail = [], sunk = 0, cupP;
const stars = []; for (let i = 0; i < 70; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, b: Math.random() });
function planets(time) { return hole.pl.map(p => { if (!p.orbit) return p; const c = hole.pl[p.orbit.i], a = p.orbit.a + p.orbit.w * time; return { ...p, x: c.x + Math.cos(a) * p.orbit.d, y: c.y + Math.sin(a) * p.orbit.d }; }); }
function surf(pl, s, off) { const p = pl[s.p]; return { x: p.x + Math.cos(s.a) * (p.r + off), y: p.y + Math.sin(s.a) * (p.r + off) }; }
function load(i) { hi = i; hole = HOLES[i]; T = 0; const pl = planets(0); const tp = surf(pl, hole.tee, BR + .5); ball = { x: tp.x, y: tp.y, vx: 0, vy: 0, moving: false, on: hole.tee.p }; strokes = 0; rest = 0; sunk = 0; trail = []; last = { x: ball.x, y: ball.y, on: ball.on }; state = 'play'; msg = 'HOLE ' + (i + 1) + '  PAR ' + hole.par; msgT = 2; }
function startCourse() { card = []; load(0); }
// one physics step; returns event
function stepBall(b, dt, time) {
  const pl = planets(time); let ax = 0, ay = 0;
  for (const p of pl) { const dx = p.x - b.x, dy = p.y - b.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), f = G * p.r * p.r / Math.max(r2, p.r * p.r); ax += f * dx / r; ay += f * dy / r; }
  for (const h of hole.bh || []) { const dx = h.x - b.x, dy = h.y - b.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), f = 110000 / Math.max(r2, 25); ax += f * dx / r; ay += f * dy / r; if (r < h.r * .6) return 'void'; }
  b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * dt; b.y += b.vy * dt;
  let touch = -1;
  pl.forEach((p, i) => { const dx = b.x - p.x, dy = b.y - p.y, r = Math.hypot(dx, dy), m = p.r + BR; if (r < m) { const nx = dx / r, ny = dy / r; b.x = p.x + nx * m; b.y = p.y + ny * m;
    // moving moons push the ball along
    let pvx = 0, pvy = 0; if (p.orbit) { const c = pl[p.orbit.i], ang = Math.atan2(p.y - c.y, p.x - c.x); pvx = -Math.sin(ang) * p.orbit.d * p.orbit.w; pvy = Math.cos(ang) * p.orbit.d * p.orbit.w; }
    const rvx = b.vx - pvx, rvy = b.vy - pvy, vn = rvx * nx + rvy * ny; if (vn < 0) { const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty; const nvn = -vn * .42, nvt = vt * .82; b.vx = pvx + nx * nvn + tx * nvt; b.vy = pvy + ny * nvn + ty * nvt; } touch = i; } });
  b.on = touch;
  const cp = cupPos(pl); if (Math.hypot(b.x - cp.x, b.y - cp.y) < 5.5 && Math.hypot(b.vx, b.vy) < 95) return 'cup';
  if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) return 'out';
  return touch >= 0 ? 'touch' : null;
}
function cupPos(pl) { return surf(pl, hole.cup, 0); }
function shoot(vx, vy) { last = { x: ball.x, y: ball.y, on: ball.on }; ball.vx = vx; ball.vy = vy; ball.moving = true; rest = 0; strokes++; PP.sfx('jump'); trail = []; }
function finishHole() { card[hi] = strokes; const d = strokes - hole.par; msg = strokes === 1 ? 'HOLE IN ONE!' : d <= -2 ? 'EAGLE!' : d === -1 ? 'BIRDIE!' : d === 0 ? 'PAR' : d === 1 ? 'BOGEY' : '+' + d; msgT = 2.2; sunk = 1.8; PP.sfx(d <= 0 ? 'win' : 'coin'); }
const MUS_G = PP.genSong('planet-putt', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  T += dt;
  if (sunk > 0) { sunk -= dt; if (sunk <= 0) { if (hi < HOLES.length - 1) load(hi + 1); else { state = 'card'; const tot = card.reduce((a, b) => a + b, 0); if (S.best == null || tot < S.best) S.best = tot; save(); } } return; }
  if (ball.moving) {
    for (let k = 0; k < 4; k++) { const ev = stepBall(ball, dt / 4, T - dt + dt * (k + 1) / 4);
      if (ev === 'cup') { ball.moving = false; finishHole(); return; }
      if (ev === 'void' || ev === 'out') { ball.moving = false; strokes++; msg = ev === 'void' ? 'LOST IN THE BLACK HOLE! +1' : 'OUT OF BOUNDS! +1'; msgT = 1.6; PP.sfx('lose'); ball.x = last.x; ball.y = last.y; ball.vx = ball.vy = 0; ball.on = last.on; return; } }
    if (Math.random() < .5) trail.push({ x: ball.x, y: ball.y }); if (trail.length > 60) trail.shift();
    const sp = Math.hypot(ball.vx, ball.vy); if (ball.on >= 0 && sp < 14) { rest += dt; if (rest > .35) { ball.moving = false; ball.vx = ball.vy = 0; } } else rest = 0;
    return;
  }
  // stick to a moving moon while resting
  if (ball.on >= 0 && hole.pl[ball.on] && hole.pl[ball.on].orbit) { const pl = planets(T), p = pl[ball.on], plast = planets(T - dt)[ball.on]; ball.x += p.x - plast.x; ball.y += p.y - plast.y; }
  const p = PP.ptr;
  if (p.down && !aiming && Math.hypot(p.x - ball.x, p.y - ball.y) < 40) aiming = { x: p.x, y: p.y };
  if (aiming && !p.down) { const dx = aiming.x - p.x, dy = aiming.y - p.y, pw = Math.min(MAXP, Math.hypot(dx, dy) * 3.2); if (pw > 12) { const a = Math.atan2(dy, dx); shoot(Math.cos(a) * pw, Math.sin(a) * pw); } aiming = null; }
}
// ---------- drawing ----------
const PSD = [2, 4, 6, 3, 1, 8], PF = ['#4aa8f4', '#e8784a', '#68c850', '#b878e4', '#f0c050', '#a8aec8'];
function planetDraw(p) { ART.glow(p.x, p.y, p.r * 1.45 + 4, PF[p.c], .4); ART.put(ART.planet(p.r, PF[p.c], PSD[p.c]), p.x, p.y, 1 / 3); if (p.r > 9) { const r = ART.rnd(p.r * 7 + p.c + 3); for (let k = 0; k < p.r / 3; k++) { const a = r() * 6.283; g.save(); g.translate(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r); g.rotate(a + 1.571); PP.rect(-1.6, -1.4, 3.2, 2, K); PP.rect(-1, -1.8, .8, 1.8, ART.mix(PF[p.c], '#ffffff', .4)); PP.rect(.3, -1.4, .8, 1.4, ART.mix(PF[p.c], '#ffffff', .2)); g.restore(); } } }
const flagS = art('ppflag', 48, 69, c => { el(c, 15, 65, 11, 4, K); el(c, 15, 65, 9, 3, '#2a2448'); Q(c, 13, 4, 5, 61, K); Q(c, 14, 5, 3, 60, '#ffffff'); tri(c, [[17, 4], [46, 14], [17, 27]], K); tri(c, [[17, 7], [41, 14], [17, 24]], '#f0483e'); tri(c, [[17, 7], [41, 14], [17, 13]], '#ff9a88'); el(c, 15, 4, 3, 3, K); el(c, 15, 4, 2, 2, '#ffd23f'); });
function golf(x, y, k = 1) { ART.glow(x, y, 8 * k, '#ffffff', .5); el(g, x, y, 4 * k, 4 * k, K); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 3.1 * k, 0, 7); g.fill(); g.fillStyle = '#c0cce8'; g.beginPath(); g.arc(x + .8 * k, y + 1 * k, 2 * k, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - .4 * k, y - .4 * k, 2 * k, 0, 7); g.fill(); }
function render() { ART.pace(); const N = [['#3a4a9a', '#5a9ad8'], ['#8a3a6a', '#e87a8a'], ['#2a6a8a', '#6ae0c8'], ['#5a2a9a', '#b07aff']][state === 'play' ? hi % 4 : 3]; ART.space('pp' + N[0], ...N); stars.forEach(s => ART.twinkle(s.x, s.y, s.b, clock));
  if (state === 'menu') return menu();
  if (state === 'card') return scorecard();
  const pl = planets(T);
  (hole.bh || []).forEach(h => { ART.glow(h.x, h.y, h.r * 4, '#a05aff', .6); for (let k = 0; k < 5; k++) { g.save(); g.translate(h.x, h.y); g.rotate(clock * (2.2 - k * .3) + k * 1.3); g.lineWidth = 1.8 - k * .2; g.strokeStyle = ['#fff0c0', '#ffb0e8', '#d08aff', '#9a6aff', '#6a5ae0'][k]; g.globalAlpha = .95 - k * .15; for (let q = 0; q < 2; q++) { g.beginPath(); g.arc(0, 0, h.r + 1.6 + k * 2.6, q * 3.14, q * 3.14 + 2.1); g.stroke(); } g.restore(); } el(g, h.x, h.y, h.r, h.r, '#05030f'); });
  hole.pl.forEach((p0, i) => { if (p0.orbit) { const c = hole.pl[p0.orbit.i]; g.strokeStyle = 'rgba(200,220,255,.4)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.arc(c.x, c.y, p0.orbit.d, 0, 7); g.stroke(); g.setLineDash([]); } });
  pl.forEach(p => { planetDraw(p); LIVE.glow(p.x - p.r * .4, p.y - p.r * .45, p.r * .8, '#ffffff', .28); });
  // tee and cup
  const tp = surf(pl, hole.tee, 0), ta = hole.tee.a; g.save(); g.translate(tp.x, tp.y); g.rotate(ta + 1.571); PP.rect(-6, -1, 12, 3, K); PP.rect(-5, -.4, 10, 1.6, '#8ae06a'); g.restore();
  const cp = cupPos(pl), ca = hole.cup.a; ART.glow(cp.x, cp.y, 13, '#ffe27a', .45 + Math.sin(clock * 4) * .2); g.save(); g.translate(cp.x, cp.y); g.rotate(ca + 1.571); g.imageSmoothingEnabled = false; g.scale(1, 1 + Math.sin(clock * 5) * .02); g.drawImage(flagS, -5, -21.6, 16, 23); g.restore();
  trail.forEach((p, i) => { g.fillStyle = 'rgba(190,220,255,' + (i / trail.length * .7) + ')'; g.beginPath(); g.arc(p.x, p.y, .5 + i / trail.length, 0, 7); g.fill(); });
  if (sunk <= 0) { golf(ball.x, ball.y); if (!ball.moving && !aiming) { g.strokeStyle = `rgba(255,226,122,${.5 + Math.sin(clock * 5) * .3})`; g.lineWidth = 1.2; g.beginPath(); g.arc(ball.x, ball.y, 8 + Math.sin(clock * 5) * 1.4, 0, 7); g.stroke(); } }
  // aim preview: the first stretch of the path
  if (aiming) { const p = PP.ptr, dx = aiming.x - p.x, dy = aiming.y - p.y, pw = Math.min(MAXP, Math.hypot(dx, dy) * 3.2), a = Math.atan2(dy, dx);
    const b = { x: ball.x, y: ball.y, vx: Math.cos(a) * pw, vy: Math.sin(a) * pw }; for (let k = 0; k < 40; k++) { for (let j = 0; j < 3; j++) stepBall(b, 1 / 120, T + (k * 3 + j) / 120); if (k % 3 === 0) { g.fillStyle = 'rgba(255,230,120,' + (1 - k / 44) + ')'; g.beginPath(); g.arc(b.x, b.y, 1.7 - k / 40, 0, 7); g.fill(); } }
    ART.bar(8, H - 16, 64, 10, pw / MAXP, pw / MAXP > .8 ? '#ff6a4a' : '#ffd23f'); PP.text('POWER', 76, H - 14, { c: '#fff', sh: K }); }
  PP.drawParts();
  ART.hud(15); PP.text('HOLE ' + (hi + 1) + '/9', 4, 4, { c: '#ffd23f' }); PP.text('PAR ' + hole.par, 70, 4, { c: '#c8c8e8' }); PP.text('STROKES ' + strokes, 120, 4, { c: '#fff' });
  const tot = card.reduce((a, b) => a + b, 0) - card.reduce((a, b, i) => a + HOLES[i].par, 0); PP.text('TOTAL ' + (tot > 0 ? '+' : '') + tot, 230, 4, { c: '#8af0b0' });
  if (!ball.moving && !aiming && sunk <= 0 && strokes === 0 && hi === 0) PP.text('DRAG BACK FROM THE BALL, LET GO TO PUTT', W / 2, H - 12, { a: 'c', c: '#fff', sh: K });
  if (PP.button('R', W - 18, 2, 16, 12, { fill: '#8ad4ff' })) { if (!ball.moving && sunk <= 0) { strokes++; ball.x = last.x; ball.y = last.y; ball.on = last.on; msg = 'RESET +1'; msgT = 1; } }
  if (msgT > 0) PP.text(msg, W / 2, 24, { a: 'c', s: msg.length < 12 ? 2 : 1, c: '#ffd23f', sh: K });
}
function scorecard() {
  ART.panel(12, 16, 296, 160); PP.rect(14, 18, 292, 24, '#8ae06a'); PP.text('SCORECARD', 160, 23, { a: 'c', s: 2, c: K }); PP.rect(20, 50, 280, 1, '#d8ccb0');
  HOLES.forEach((h, i) => { const x = 56 + i * 26; PP.rect(x - 5, 52, 22, 42, i % 2 ? '#f4e8cc' : '#fffdf4'); PP.text(String(i + 1), x + 6, 56, { a: 'c', c: K }); PP.text(String(h.par), x + 6, 70, { a: 'c', c: '#6a6a9a' }); const s = card[i]; PP.text(String(s), x + 6, 84, { a: 'c', c: s < h.par ? '#1f8a42' : s === h.par ? K : '#c8402a' }); });
  PP.text('HOLE', 46, 56, { a: 'r', c: K }); PP.text('PAR', 46, 70, { a: 'r', c: '#6a6a9a' }); PP.text('YOU', 46, 84, { a: 'r', c: K });
  const tot = card.reduce((a, b) => a + b, 0), par = HOLES.reduce((a, h) => a + h.par, 0), d = tot - par;
  PP.text('TOTAL ' + tot + '  (' + (d > 0 ? '+' : '') + d + ')', 160, 103, { a: 'c', s: 1.5, c: '#c8501a' }); PP.text('BEST ' + S.best, 160, 122, { a: 'c', c: '#2f5ad0' });
  if (PP.button('PLAY AGAIN', 80, 140, 76, 20, { fill: '#8ae06a' })) startCourse(); if (PP.button('MENU', 164, 140, 76, 20)) state = 'menu';
}
function menu() {
  const t = clock, m = { x: 64, y: 136, r: 34, c: 2 }; planetDraw(m); planetDraw({ x: 264, y: 92, r: 22, c: 0 }); planetDraw({ x: 264 + Math.cos(t) * 36, y: 92 + Math.sin(t) * 36, r: 6, c: 5 }); planetDraw({ x: 286, y: 178, r: 14, c: 3 });
  g.save(); g.translate(64 + Math.cos(-.9) * 34, 136 + Math.sin(-.9) * 34); g.rotate(-.9 + 1.571); g.imageSmoothingEnabled = false; g.drawImage(flagS, -7, -30, 22, 32); g.restore(); const a = t * 1.3; for (let k = 6; k > 0; k--) { g.fillStyle = `rgba(200,224,255,${.5 - k * .07})`; g.beginPath(); g.arc(64 + Math.cos(a - k * .09) * 50, 136 + Math.sin(a - k * .09) * 50, 3 - k * .3, 0, 7); g.fill(); } golf(64 + Math.cos(a) * 50, 136 + Math.sin(a) * 50, 1.3);
  ART.title(['PLANET PUTT'], 14, ['#ffd23f'], t, 4);
  PP.text('SPACE MINI GOLF - 9 HOLES', W / 2, 54, { a: 'c', c: '#fff', sh: K });
  if (PP.button('TEE OFF', 120, 130, 80, 24, { fill: '#8ae06a', s: 1.5 }) || PP.hit('Enter', 'Space')) startCourse();
  PP.text(S.best != null ? 'BEST ROUND ' + S.best + ' (PAR ' + HOLES.reduce((a, h) => a + h.par, 0) + ')' : 'GRAVITY BENDS EVERY SHOT', W / 2, 166, { a: 'c', c: '#8af0b0', sh: K });
}
PP.loop(update, render);
