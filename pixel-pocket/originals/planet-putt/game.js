/* Planet Putt - an original Pixel Pocket space golf game */
const W = 320, H = 200, G = 150, BR = 2.5, MAXP = 230;
PP.screen(W, H, '#0a0a24');
const g = PP.x, K = '#0a0a1a';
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
function planetDraw(p, i) {
  const c = PCOL[p.c]; g.fillStyle = K; g.beginPath(); g.arc(p.x, p.y, p.r + 1, 0, 7); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  g.fillStyle = c[0]; g.beginPath(); g.arc(p.x - p.r * .18, p.y - p.r * .18, p.r * .8, 0, 7); g.fill();
  g.fillStyle = c[2]; g.beginPath(); g.arc(p.x - p.r * .4, p.y - p.r * .4, p.r * .22, 0, 7); g.fill();
  g.fillStyle = c[1]; for (let k = 0; k < Math.floor(p.r / 6); k++) { const a = i * 2.1 + k * 2.4, d = p.r * (.3 + (k % 3) * .2); g.beginPath(); g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, Math.max(1.5, p.r * .12), 0, 7); g.fill(); }
}
function render() {
  g.fillStyle = '#0a0a24'; g.fillRect(0, 0, W, H); stars.forEach(s => PP.rect(s.x, s.y, 1, 1, s.b > .7 && Math.sin(clock * 3 + s.x) > .5 ? '#ffffff' : s.b > .4 ? '#8a8ab8' : '#4a4a78'));
  if (state === 'menu') return menu();
  if (state === 'card') return scorecard();
  const pl = planets(T);
  (hole.bh || []).forEach(h => { for (let k = 3; k > 0; k--) { g.strokeStyle = ['', '#ff9a3a', '#c85ad8', '#5a3aa8'][k]; g.lineWidth = 1; g.beginPath(); g.ellipse(h.x, h.y, h.r + k * 3 + Math.sin(clock * 4 + k) , (h.r + k * 3) * .55, clock * (k % 2 ? 1 : -1) * .6, 0, 7); g.stroke(); } g.fillStyle = '#000'; g.beginPath(); g.arc(h.x, h.y, h.r, 0, 7); g.fill(); });
  hole.pl.forEach((p0, i) => { if (p0.orbit) { const c = hole.pl[p0.orbit.i]; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(c.x, c.y, p0.orbit.d, 0, 7); g.stroke(); } });
  pl.forEach(planetDraw);
  // tee and cup
  const tp = surf(pl, hole.tee, 0); PP.rect(tp.x - 2, tp.y - 1, 4, 2, '#e8e8e8');
  const cp = cupPos(pl), cp2 = surf(pl, hole.cup, 16), ca = hole.cup.a; g.fillStyle = K; g.beginPath(); g.arc(cp.x, cp.y, 4, 0, 7); g.fill();
  g.strokeStyle = '#e8e8e8'; g.lineWidth = 1; g.beginPath(); g.moveTo(cp.x, cp.y); g.lineTo(cp2.x, cp2.y); g.stroke();
  g.fillStyle = '#ff4a5a'; g.beginPath(); g.moveTo(cp2.x, cp2.y); g.lineTo(cp2.x + Math.cos(ca + 1.57) * 7 - Math.cos(ca) * 2, cp2.y + Math.sin(ca + 1.57) * 7 - Math.sin(ca) * 2 + Math.sin(clock * 5)); g.lineTo(cp2.x - Math.cos(ca) * 5, cp2.y - Math.sin(ca) * 5); g.fill();
  trail.forEach((p, i) => PP.rect(p.x, p.y, 1, 1, 'rgba(255,255,255,' + (i / trail.length * .6) + ')'));
  if (sunk <= 0) { g.fillStyle = K; g.beginPath(); g.arc(ball.x, ball.y, BR + 1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, BR, 0, 7); g.fill(); }
  // aim preview: the first stretch of the path
  if (aiming) { const p = PP.ptr, dx = aiming.x - p.x, dy = aiming.y - p.y, pw = Math.min(MAXP, Math.hypot(dx, dy) * 3.2), a = Math.atan2(dy, dx);
    const b = { x: ball.x, y: ball.y, vx: Math.cos(a) * pw, vy: Math.sin(a) * pw }; for (let k = 0; k < 40; k++) { for (let j = 0; j < 3; j++) stepBall(b, 1 / 120, T + (k * 3 + j) / 120); if (k % 3 === 0) PP.rect(b.x, b.y, 1, 1, 'rgba(255,230,120,' + (1 - k / 40) + ')'); }
    PP.rect(8, H - 14, 60, 6, '#2a2a4a'); PP.rect(8, H - 14, 60 * pw / MAXP, 6, pw / MAXP > .8 ? '#ff6a4a' : '#ffd23f'); PP.text('POWER', 72, H - 14, { c: '#c8c8e8' }); }
  PP.drawParts();
  PP.text('HOLE ' + (hi + 1) + '/9', 4, 4, { c: '#ffd23f' }); PP.text('PAR ' + hole.par, 70, 4, { c: '#c8c8e8' }); PP.text('STROKES ' + strokes, 120, 4, { c: '#fff' });
  const tot = card.reduce((a, b) => a + b, 0) - card.reduce((a, b, i) => a + HOLES[i].par, 0); PP.text('TOTAL ' + (tot > 0 ? '+' : '') + tot, 230, 4, { c: '#8af0b0' });
  if (!ball.moving && !aiming && sunk <= 0 && strokes === 0 && hi === 0) PP.text('DRAG BACK FROM THE BALL, LET GO TO PUTT', W / 2, H - 12, { a: 'c', c: '#c8c8e8' });
  if (PP.button('R', W - 18, 2, 16, 12, { fill: '#3a3a6a' })) { if (!ball.moving && sunk <= 0) { strokes++; ball.x = last.x; ball.y = last.y; ball.on = last.on; msg = 'RESET +1'; msgT = 1; } }
  if (msgT > 0) PP.text(msg, W / 2, 24, { a: 'c', s: msg.length < 12 ? 2 : 1, c: '#ffd23f', sh: K });
}
function scorecard() {
  PP.box(30, 20, 260, 160, 'rgba(20,20,50,.95)', '#ffd23f'); PP.text('SCORECARD', 160, 28, { a: 'c', s: 2, c: '#ffd23f' });
  HOLES.forEach((h, i) => { const x = 46 + i * 26; PP.text(String(i + 1), x + 6, 56, { a: 'c', c: '#c8c8e8' }); PP.text(String(h.par), x + 6, 70, { a: 'c', c: '#8a8ab8' }); const s = card[i]; PP.text(String(s), x + 6, 84, { a: 'c', c: s < h.par ? '#8af0b0' : s === h.par ? '#fff' : '#ff9a7a' }); });
  PP.text('HOLE', 40, 56, { a: 'r', c: '#c8c8e8' }); PP.text('PAR', 40, 70, { a: 'r', c: '#8a8ab8' }); PP.text('YOU', 40, 84, { a: 'r', c: '#fff' });
  const tot = card.reduce((a, b) => a + b, 0), par = HOLES.reduce((a, h) => a + h.par, 0), d = tot - par;
  PP.text('TOTAL ' + tot + '  (' + (d > 0 ? '+' : '') + d + ')', 160, 104, { a: 'c', s: 1, c: '#ffd23f' }); PP.text('BEST ' + S.best, 160, 116, { a: 'c', c: '#c8c8e8' });
  if (PP.button('PLAY AGAIN', 80, 140, 76, 20, { fill: '#5ad87a' })) startCourse(); if (PP.button('MENU', 164, 140, 76, 20)) state = 'menu';
}
function menu() {
  const t = clock; planetDraw({ x: 80, y: 120, r: 30, c: 2 }, 0); planetDraw({ x: 250, y: 70, r: 18, c: 3 }, 1); planetDraw({ x: 250 + Math.cos(t) * 32, y: 70 + Math.sin(t) * 32, r: 5, c: 5 }, 2);
  const a = t * 1.3, bx = 80 + Math.cos(a) * 44, by = 120 + Math.sin(a) * 44; g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 2.5, 0, 7); g.fill();
  PP.text('PLANET PUTT', W / 2, 20, { a: 'c', s: 3, c: '#ffd23f', sh: '#5a3aa8' });
  PP.text('SPACE MINI GOLF - 9 HOLES', W / 2, 48, { a: 'c', c: '#c8c8e8' });
  if (PP.button('TEE OFF', 120, 130, 80, 24, { fill: '#5ad87a' }) || PP.hit('Enter', 'Space')) startCourse();
  PP.text(S.best != null ? 'BEST ROUND ' + S.best + ' (PAR ' + HOLES.reduce((a, h) => a + h.par, 0) + ')' : 'GRAVITY BENDS EVERY SHOT', W / 2, 166, { a: 'c', c: '#8af0b0' });
}
PP.loop(update, render);
