/* Sheep Herder - an original Pixel Pocket game */
const W = 320, H = 200, NL = 24, TOP = 16;
PP.screen(W, H, '#4a8a3a'); PP.wide = 'free';
const g = PP.x, K = '#1a2a12';
let S = PP.load('sheep-herder', { open: 1, stars: {} });
const save = () => PP.save('sheep-herder', S);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
let state = 'menu', L = 1, F = null, sheep = [], dog = null, foxes = [], T = 0, ended = null, barkCd = 0, barkFx = 0, tufts = [];
{ const r = rng(99); for (let i = 0; i < 160; i++) tufts.push({ x: r() * W, y: TOP + r() * (H - TOP), k: Math.floor(r() * 5) }); }
const PENS = [{ x: 250, y: 70, ox: 0, oy: 1, side: 'L' }, { x: 250, y: 24, ox: 0, oy: 0, side: 'L' }, { x: 250, y: 140, ox: 0, oy: 0, side: 'L' }, { x: 132, y: 22, side: 'B' }, { x: 132, y: 146, side: 'T' }, { x: 14, y: 76, side: 'R' }];
function makeField(n) { const r = rng(n * 9173 + 11), pw = 58, ph = 42;
  const pi = n <= 3 ? 0 : [0, 1, 2, 3, 4, 5, 0, 3, 2, 4, 1, 5][n % 12], P = PENS[pi], gate = Math.max(16, 26 - Math.floor(n / 3));
  const pen = { x: P.x, y: P.y, w: pw, h: ph, side: P.side, gate };
  const walls = [], t = 3; const { x, y, w, h } = pen, gm = (P.side === 'L' || P.side === 'R') ? y + h / 2 : x + w / 2;
  const side = (s, x1, y1, x2, y2) => { if (s === P.side) { if (s === 'L' || s === 'R') { walls.push({ x: x1, y: y1, w: t, h: gm - gate / 2 - y1 }); walls.push({ x: x1, y: gm + gate / 2, w: t, h: y2 - gm - gate / 2 }); } else { walls.push({ x: x1, y: y1, w: gm - gate / 2 - x1, h: t }); walls.push({ x: gm + gate / 2, y: y1, w: x2 - gm - gate / 2, h: t }); } } else walls.push({ x: x1, y: y1, w: x2 - x1 || t, h: y2 - y1 || t }); };
  side('T', x, y, x + w, y); side('B', x, y + h - t, x + w, y + h - t); side('L', x, y, x, y + h); side('R', x + w - t, y, x + w - t, y + h);
  // start zone: far side from pen
  const cx = x + w / 2, cy = y + h / 2, sx = cx > 160 ? 70 : cx < 100 ? 240 : 160, sy = cy > 120 ? 60 : cy < 70 ? 150 : (cx > 100 && cx < 220 ? 100 : 110);
  const nS = Math.min(14, 4 + Math.floor(n / 2)), nB = n >= 5 ? Math.min(3, Math.floor((n - 3) / 5)) : 0, obs = [];
  const nObs = Math.min(9, 1 + Math.floor(n / 2)); let tries = 0;
  while (obs.length < nObs && tries++ < 400) { const kind = n >= 4 && r() < .3 ? 'pond' : n >= 7 && r() < .3 ? 'fence' : 'tree'; let o;
    if (kind === 'fence') { const hz = r() < .5, len = 30 + r() * 30; o = { kind, x: 30 + r() * 240, y: TOP + 20 + r() * 150, w: hz ? len : 4, h: hz ? 4 : len }; }
    else { const rr = kind === 'pond' ? 12 + r() * 9 : 7; o = { kind, x: 20 + r() * 280, y: TOP + 16 + r() * 160, r: rr }; }
    const ox = o.r ? o.x : o.x + o.w / 2, oy = o.r ? o.y : o.y + o.h / 2, ext = o.r || Math.max(o.w, o.h) / 2;
    if (ox > x - 26 - ext && ox < x + w + 26 + ext && oy > y - 26 - ext && oy < y + h + 26 + ext) continue;
    if (Math.hypot(ox - sx, oy - sy) < 34 + ext) continue;
    if (o.r && (o.y - o.r < TOP + 4 || o.y + o.r > H - 4)) continue;
    if (obs.some(q => Math.hypot((q.r ? q.x : q.x + q.w / 2) - ox, (q.r ? q.y : q.y + q.h / 2) - oy) < (q.r || Math.max(q.w, q.h) / 2) + ext + 18)) continue;
    obs.push(o); }
  return { pen, walls, obs, sx, sy, nS, nB, foxes: n >= 9 ? Math.min(2, 1 + Math.floor((n - 9) / 8)) : 0, par: Math.round(20 + nS * 3.6 + nB * 8 + nObs * 2 + (n >= 9 ? 15 : 0)), r }; }
function start(n) { PP.parts.length = 0; L = n; F = makeField(n); sheep = []; const r = F.r;
  for (let i = 0; i < F.nS + F.nB; i++) { let px, py, k = 0; do { const a = r() * 6.28, d = r() * (14 + F.nS); px = F.sx + Math.cos(a) * d; py = F.sy + Math.sin(a) * d; } while (k++ < 50 && hitAny(px, py, 5)); sheep.push({ x: px, y: py, vx: 0, vy: 0, black: i >= F.nS, pen: 0, ph: r() * 6, wa: r() * 6.28, face: 1, bleat: 0 }); }
  const pc = penCentre(); dog = { x: pc.x + (F.sx - pc.x) * .3, y: pc.y + (F.sy - pc.y) * .3, vx: 0, vy: 0, face: 1, ph: 0 };
  if (hitAny(dog.x, dog.y, 5)) { dog.x = F.sx + (F.sx > 160 ? 40 : -40); dog.y = F.sy; }
  foxes = []; for (let i = 0; i < F.foxes; i++) foxes.push({ x: -20, y: 0, st: 'wait', t: 6 + i * 9, tgt: null, vx: 0, vy: 0, face: 1, ph: 0 });
  T = 0; ended = null; barkCd = 0; barkFx = 0; state = 'play'; }
function gateMouth() { const p = F.pen; return p.side === 'L' ? { x: p.x - 4, y: p.y + p.h / 2 } : p.side === 'R' ? { x: p.x + p.w + 4, y: p.y + p.h / 2 } : p.side === 'T' ? { x: p.x + p.w / 2, y: p.y - 4 } : { x: p.x + p.w / 2, y: p.y + p.h + 4 }; }
function penCentre() { const p = F.pen; return { x: p.x + p.w / 2, y: p.y + p.h / 2 }; }
function inPen(s) { const p = F.pen; return s.x > p.x + 5 && s.x < p.x + p.w - 5 && s.y > p.y + 5 && s.y < p.y + p.h - 5; }
function rectsAll() { return F.walls.concat(F.obs.filter(o => o.kind === 'fence')); }
function hitAny(x, y, rad) { for (const o of F.obs) if (o.r && Math.hypot(o.x - x, o.y - y) < o.r + rad) return true; for (const q of rectsAll()) if (x > q.x - rad && x < q.x + q.w + rad && y > q.y - rad && y < q.y + q.h + rad) return true; return false; }
function collide(e, rad) { for (const o of F.obs) if (o.r) { const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1, m = o.r + rad - (o.kind === 'pond' ? 2 : 0); if (d < m) { e.x = o.x + dx / d * m; e.y = o.y + dy / d * m; const vn = (e.vx * dx + e.vy * dy) / d; if (vn < 0) { e.vx -= vn * dx / d; e.vy -= vn * dy / d; } } }
  for (const q of rectsAll()) { const nx = Math.max(q.x, Math.min(e.x, q.x + q.w)), ny = Math.max(q.y, Math.min(e.y, q.y + q.h)), dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy); if (d < rad) { if (d > 0.001) { e.x = nx + dx / d * rad; e.y = ny + dy / d * rad; if (Math.abs(dx) > Math.abs(dy)) e.vx = 0; else e.vy = 0; } else { const cx = q.x + q.w / 2, cy = q.y + q.h / 2; if (q.w > q.h) e.y = e.y < cy ? q.y - rad : q.y + q.h + rad; else e.x = e.x < cx ? q.x - rad : q.x + q.w + rad; } } }
  e.x = Math.max(rad, Math.min(W - rad, e.x)); e.y = Math.max(TOP + rad, Math.min(H - rad, e.y)); }
function bark() { if (barkCd > 0) return; barkCd = 1.6; barkFx = .4; PP.tone({ f: 260, d: .08, w: 'square', v: .12, e: 180 }); setTimeout(() => PP.tone({ f: 300, d: .08, w: 'square', v: .12, e: 200 }), 110); PP.floatText('WOOF!', dog.x, dog.y - 12, '#fff');
  for (const s of sheep) { if (s.pen) continue; const dx = s.x - dog.x, dy = s.y - dog.y, d = Math.hypot(dx, dy) || 1; if (d < 60) { const k = (1 - d / 60) * 120 + 30; s.vx += dx / d * k; s.vy += dy / d * k; s.bleat = .6; } }
  for (const f of foxes) if (f.st !== 'wait' && f.st !== 'gone' && Math.hypot(f.x - dog.x, f.y - dog.y) < 70) runOff(f); }
function runOff(f) { if (f.st === 'flee') return; f.st = 'flee'; PP.floatText('SHOO!', f.x, f.y - 10, '#ffd23f'); }
const MUS_G = PP.genSong('sheep-herder', true);
function update(dt) { PP.playSong(MUS_G);
  T += dt;
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; } return; }
  if (state === 'levels') { for (let i = 0; i < NL; i++) { const x = 22 + (i % 6) * 47, y = 34 + Math.floor(i / 6) * 36, n = i + 1; if (PP.tapped(x, y, 40, 30) && n <= S.open) { PP.sfx('click'); start(n); } } if (PP.tapped(130, 180, 60, 16) || PP.hit('Escape')) state = 'menu'; return; }
  if (ended) { ended.t += dt; if (ended.t > .8) { if (PP.tapped(70, 150, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (ended.st > 0 && L < NL) start(L + 1); else start(L); } else if (PP.tapped(170, 150, 80, 20)) { PP.sfx('click'); if (ended.st > 0) start(L); else state = 'levels'; } } return; }
  if (PP.tapped(272, 1, 44, 14) || PP.hit('Escape')) { state = 'levels'; return; }
  barkCd = Math.max(0, barkCd - dt); barkFx = Math.max(0, barkFx - dt);
  // dog control
  let ax = 0, ay = 0; const bb = { x: 274, y: 176, w: 42, h: 20 };
  if (PP.hit(' ', 'b')) bark();
  let barked = false; for (const tp of PP.taps) if (tp.x >= bb.x && tp.x < bb.x + bb.w && tp.y >= bb.y && tp.y < bb.y + bb.h) { bark(); barked = true; }
  const ps = !PP.ptr.down ? [] : PP.pointers().filter(p => !(p.x >= bb.x && p.x < bb.x + bb.w && p.y >= bb.y && p.y < bb.y + bb.h) && (p.y > TOP || p.out));
  if (PP.left()) ax -= 1; if (PP.right()) ax += 1; if (PP.up()) ay -= 1; if (PP.dn()) ay += 1;
  let sp = 0; if (ax || ay) { const m = Math.hypot(ax, ay); ax /= m; ay /= m; sp = 92; } else if (ps.length) { const p = ps[ps.length - 1], dx = p.x - dog.x, dy = p.y - dog.y, d = Math.hypot(dx, dy); if (d > 2) { ax = dx / d; ay = dy / d; sp = Math.min(92, d * 6); } }
  dog.vx += (ax * sp - dog.vx) * Math.min(1, dt * 12); dog.vy += (ay * sp - dog.vy) * Math.min(1, dt * 12); dog.x += dog.vx * dt; dog.y += dog.vy * dt; collide(dog, 4); { const p = F.pen; if (dog.x > p.x - 4 && dog.x < p.x + p.w + 4 && dog.y > p.y - 4 && dog.y < p.y + p.h + 4) { const l = dog.x - (p.x - 4), r = p.x + p.w + 4 - dog.x, t = dog.y - (p.y - 4), b = p.y + p.h + 4 - dog.y, m = Math.min(l, r, t, b); if (m === l) dog.x = p.x - 4; else if (m === r) dog.x = p.x + p.w + 4; else if (m === t) dog.y = p.y - 4; else dog.y = p.y + p.h + 4; } } if (Math.abs(dog.vx) > 4) dog.face = Math.sign(dog.vx); dog.ph += Math.hypot(dog.vx, dog.vy) * dt * .25;
  // foxes
  for (const f of foxes) { f.ph += dt * 8;
    if (f.st === 'wait') { f.t -= dt; if (f.t <= 0) { const free = sheep.filter(s => !s.pen); if (!free.length) continue; f.st = 'hunt'; const fromL = F.r() < .5; f.x = fromL ? -10 : W + 10; f.y = TOP + 20 + F.r() * 150; } continue; }
    if (f.st === 'gone') continue;
    if (f.st === 'flee') { const ex = f.x < W / 2 ? -30 : W + 30; f.vx = Math.sign(ex - f.x) * 110; f.vy *= .9; f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < -20 || f.x > W + 20) { f.st = 'wait'; f.t = 15 + F.r() * 8; } f.face = Math.sign(f.vx); continue; }
    let best = null, bd = 1e9; for (const s of sheep) if (!s.pen) { const d = Math.hypot(s.x - f.x, s.y - f.y); if (d < bd) { bd = d; best = s; } } if (!best) { runOff(f); continue; }
    const dx = best.x - f.x, dy = best.y - f.y, d = Math.hypot(dx, dy) || 1; f.vx += (dx / d * 46 - f.vx) * dt * 3; f.vy += (dy / d * 46 - f.vy) * dt * 3; f.x += f.vx * dt; f.y += f.vy * dt; if (f.x > 2 && f.x < W - 2) collide(f, 4); f.face = Math.sign(f.vx) || 1;
    if (d < 9) { for (const s of sheep) if (!s.pen) { const ex = s.x - f.x, ey = s.y - f.y, ed = Math.hypot(ex, ey) || 1; if (ed < 40) { s.vx += ex / ed * 90; s.vy += ey / ed * 90; s.bleat = .8; } } PP.tone({ f: 600, d: .15, w: 'sawtooth', v: .06, e: 900 }); runOff(f); }
    if (Math.hypot(dog.x - f.x, dog.y - f.y) < 26) runOff(f); }
  // sheep
  for (const s of sheep) { s.ph += dt; s.bleat = Math.max(0, s.bleat - dt);
    if (s.pen) { s.wa += (Math.random() - .5) * dt * 2; s.vx += Math.cos(s.wa) * 8 * dt; s.vy += Math.sin(s.wa) * 8 * dt; s.vx *= Math.pow(.2, dt); s.vy *= Math.pow(.2, dt); s.x += s.vx * dt; s.y += s.vy * dt; const p = F.pen; s.x = Math.max(p.x + 7, Math.min(p.x + p.w - 7, s.x)); s.y = Math.max(p.y + 7, Math.min(p.y + p.h - 7, s.y)); continue; }
    let fx = 0, fy = 0; const ddx = s.x - dog.x, ddy = s.y - dog.y, dd = Math.hypot(ddx, ddy) || 1, R = s.black ? 22 : 44;
    const scared = dd < R; if (scared) { const k = (1 - dd / R) * (s.black ? 120 : 150); fx += ddx / dd * k; fy += ddy / dd * k; }
    let cx = 0, cy = 0, cn = 0, avx = 0, avy = 0, an = 0; for (const o of sheep) { if (o === s || o.pen) continue; const ox = s.x - o.x, oy = s.y - o.y, od = Math.hypot(ox, oy) || 1; if (od < 26 && Math.hypot(o.vx, o.vy) > 8) { avx += o.vx; avy += o.vy; an++; } if (od < 9) { fx += ox / od * (9 - od) * 9; fy += oy / od * (9 - od) * 9; } if (od < 50) { cx += o.x; cy += o.y; cn++; } }
    if (cn && (scared || dd < 70)) { fx += (cx / cn - s.x) * (s.black ? .2 : 1.1); fy += (cy / cn - s.y) * (s.black ? .2 : 1.1); }
    if (an && !s.black) { const k = scared ? 1 : 2.2; fx += (avx / an - s.vx) * k; fy += (avy / an - s.vy) * k; }
    s.wa += (Math.random() - .5) * dt * 3; if (!scared) { fx += Math.cos(s.wa) * 6; fy += Math.sin(s.wa) * 6; }
    for (const f of foxes) if (f.st === 'hunt') { const ox = s.x - f.x, oy = s.y - f.y, od = Math.hypot(ox, oy) || 1; if (od < 36) { fx += ox / od * 60; fy += oy / od * 60; } }
    { const p = F.pen, gm = gateMouth(), gd = Math.hypot(s.x - gm.x, s.y - gm.y); if (gd < 30) { const pc = penCentre(), px = pc.x - s.x, py = pc.y - s.y, pd = Math.hypot(px, py) || 1; fx += px / pd * 55 * (1 - gd / 40); fy += py / pd * 55 * (1 - gd / 40); } }
    { const m = 18; if (s.x < m) fx += (m - s.x) * 5; if (s.x > W - m) fx -= (s.x - W + m) * 5; if (s.y < TOP + m) fy += (TOP + m - s.y) * 5; if (s.y > H - m) fy -= (s.y - H + m) * 5; }
    s.vx += fx * dt; s.vy += fy * dt; const damp = scared ? .25 : an ? .2 : .06; s.vx *= Math.pow(damp, dt); s.vy *= Math.pow(damp, dt);
    const mv = Math.hypot(s.vx, s.vy), mx = s.black ? 34 : 52; if (mv > mx) { s.vx *= mx / mv; s.vy *= mx / mv; }
    s.x += s.vx * dt; s.y += s.vy * dt; collide(s, 4); if (Math.abs(s.vx) > 3) s.face = Math.sign(s.vx);
    if (inPen(s)) { s.pen = 1; s.vx *= .3; s.vy *= .3; PP.tone({ f: 520 + sheep.filter(q => q.pen).length * 40, d: .12, w: 'triangle', v: .1 }); PP.floatText('BAA!', s.x, s.y - 8, '#fff'); } }
  if (sheep.every(s => s.pen)) { const st = T <= F.par ? 3 : T <= F.par * 1.6 ? 2 : 1; ended = { st, t: 0 }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); PP.burst(penCentre().x, penCentre().y, 30, ['#fff', '#ffd23f', '#8ae07a'], 60, .8, 40); }
}
function tree(x, y, r) { PP.rect(x - 2, y, 4, 7, '#6a4a2a'); g.fillStyle = '#1a2a12'; g.globalAlpha = .25; g.beginPath(); g.ellipse(x + 2, y + 7, r + 2, 3, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#2a6a2a'; g.beginPath(); g.arc(x, y - 2, r + 1, 0, 7); g.fill(); g.fillStyle = '#3a8a3a'; g.beginPath(); g.arc(x - 2, y - 4, r - 2, 0, 7); g.fill(); g.fillStyle = '#5aa84a'; g.beginPath(); g.arc(x - 3, y - 6, r - 5, 0, 7); g.fill(); }
function pond(o) { g.fillStyle = '#6a5a3a'; g.beginPath(); g.ellipse(o.x, o.y, o.r + 2, o.r * .8 + 2, 0, 0, 7); g.fill(); g.fillStyle = '#3a7ac8'; g.beginPath(); g.ellipse(o.x, o.y, o.r, o.r * .8, 0, 0, 7); g.fill(); g.fillStyle = '#6aa8e8'; g.beginPath(); g.ellipse(o.x - o.r * .3, o.y - o.r * .25, o.r * .45, o.r * .2, 0, 0, 7); g.fill(); const lx = o.x + o.r * .4, ly = o.y + o.r * .2; PP.rect(lx - 2, ly - 1, 5, 3, '#3a9a3a'); }
function fenceR(q, wood) { const c = wood || '#a87a4a', d = '#6a4a2a'; if (q.w >= q.h) { PP.rect(q.x, q.y, q.w, 2, c); PP.rect(q.x, q.y + 3, q.w, 1, d); for (let x = q.x; x <= q.x + q.w - 2; x += 8) PP.rect(x, q.y - 3, 2, 7, d); PP.rect(q.x + q.w - 2, q.y - 3, 2, 7, d); } else { PP.rect(q.x, q.y, 2, q.h, c); PP.rect(q.x + 2, q.y, 1, q.h, d); for (let y = q.y; y <= q.y + q.h - 2; y += 8) PP.rect(q.x - 1, y, 4, 3, d); } }
function sheepS(s) { const x = Math.round(s.x), y = Math.round(s.y), hop = (Math.hypot(s.vx, s.vy) > 8 && Math.sin(s.ph * 18) > 0) ? 1 : 0, body = s.black ? '#3a3a44' : '#f4f4ee', sh = s.black ? '#2a2a30' : '#d0d0c8';
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + 4, 6, 2, 0, 0, 7); g.fill();
  PP.rect(x - 4, y + 1 - hop, 1, 3, '#2a2a2a'); PP.rect(x + 3, y + 1 + hop - 1, 1, 3, '#2a2a2a');
  PP.rect(x - 5, y - 4 - hop, 10, 6, body); PP.rect(x - 4, y - 5 - hop, 8, 1, body); PP.rect(x - 5, y + 1 - hop, 10, 1, sh); PP.rect(x - 3, y - 3 - hop, 2, 2, s.black ? '#4a4a54' : '#fff');
  const hx = x + s.face * 5; PP.rect(hx - 2, y - 4 - hop, 4, 4, '#2a2a2a'); PP.rect(hx + (s.face > 0 ? 0 : -1), y - 3 - hop, 1, 1, '#fff');
  if (s.bleat > 0 && !s.pen) PP.text('!', x, y - 13, { a: 'c', c: '#fff', sh: K }); }
function dogS(d) { const x = Math.round(d.x), y = Math.round(d.y), f = d.face, run = Math.hypot(d.vx, d.vy) > 10, l = run ? Math.round(Math.sin(d.ph) * 2) : 0;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + 4, 6, 2, 0, 0, 7); g.fill();
  PP.rect(x - 4 + l, y + 1, 1, 3, '#1a1a1a'); PP.rect(x + 3 - l, y + 1, 1, 3, '#1a1a1a');
  PP.rect(x - 5, y - 3, 10, 4, '#1a1a1a'); PP.rect(x - 2, y - 1, 5, 2, '#fff'); const tw = Math.sin(T * 20) > 0 ? -1 : 0; PP.rect(x - f * 6 - (f > 0 ? 0 : 1), y - 5 + tw, 2, 3, '#1a1a1a'); PP.rect(x - f * 7 - (f > 0 ? 0 : 1), y - 6 + tw, 1, 1, '#fff');
  const hx = x + f * 5; PP.rect(hx - 2, y - 7, 5, 5, '#1a1a1a'); PP.rect(hx - 1 + (f > 0 ? 1 : 0), y - 5, 2, 3, '#fff'); PP.rect(hx + (f > 0 ? 3 : -2), y - 4, 1, 1, '#1a1a1a'); PP.rect(hx + (f > 0 ? -2 : 2), y - 8, 1, 2, '#1a1a1a'); }
function foxS(f) { const x = Math.round(f.x), y = Math.round(f.y), d = f.face || 1, l = Math.round(Math.sin(f.ph) * 2); PP.rect(x - 4 + l, y + 1, 1, 3, '#3a2010'); PP.rect(x + 3 - l, y + 1, 1, 3, '#3a2010'); PP.rect(x - 5, y - 3, 10, 4, '#e07a2a'); PP.rect(x - 3, y, 6, 1, '#f8e8d0'); PP.rect(x - d * 8 - (d > 0 ? 0 : 3), y - 3, 4, 3, '#e07a2a'); PP.rect(x - d * 9 - (d > 0 ? 0 : 1), y - 3, 2, 2, '#fff'); const hx = x + d * 5; PP.rect(hx - 2, y - 6, 5, 4, '#e07a2a'); PP.rect(hx + (d > 0 ? 2 : -2), y - 4, 2, 2, '#f8e8d0'); PP.rect(hx - 1, y - 8, 1, 2, '#3a2010'); PP.rect(hx + 2, y - 8, 1, 2, '#3a2010'); }
function field() { g.fillStyle = '#5a9a3a'; g.fillRect(0, 0, W, H); for (const t of tufts) { if (t.k < 3) { PP.rect(t.x, t.y, 1, 2, '#4a8a30'); PP.rect(t.x + 2, t.y - 1, 1, 3, '#4a8a30'); } else if (t.k === 3) PP.rect(t.x, t.y, 2, 2, '#f8f0a0'); else PP.rect(t.x, t.y, 2, 2, '#f8b0c8'); } }
function render() { PP.pad(state === 'play' && !ended && { b: [['BARK', 'Space']] });
  field();
  if (state === 'menu') { g.fillStyle = '#0003'; g.fillRect(0, 0, W, H); PP.text('SHEEP', W / 2, 26, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text('HERDER', W / 2, 52, { a: 'c', s: 3, c: '#ffd23f', sh: K }); const fake = [[110, 130], [122, 126], [118, 140], [132, 136], [104, 142], [128, 148]]; fake.forEach((p, i) => sheepS({ x: p[0] + Math.sin(T + i) * 2, y: p[1], vx: 10, vy: 0, ph: T + i, face: -1, black: i === 5 })); dogS({ x: 180 + Math.sin(T * 2) * 4, y: 138, vx: 20, vy: 0, face: -1, ph: T * 10 }); tree(60, 160, 7); tree(250, 150, 7); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 92, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 106, { a: 'c', c: '#ffd23f', sh: K }); return; }
  if (state === 'levels') { g.fillStyle = '#0006'; g.fillRect(0, 0, W, H); PP.text('FIELDS', W / 2, 12, { a: 'c', s: 1.5, c: '#ffd23f', sh: K }); for (let i = 0; i < NL; i++) { const x = 22 + (i % 6) * 47, y = 34 + Math.floor(i / 6) * 36, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 40, 30, op ? '#3a6a2a' : '#1a2a1a', op ? '#8ae07a' : '#2a4a2a'); PP.text(op ? String(n) : '-', x + 20, y + 5, { a: 'c', c: op ? '#fff' : '#4a6a4a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 8 + k * 10, y + 17, { c: k < st ? '#ffd23f' : '#1a3a1a' }); } PP.button('BACK', 130, 180, 60, 16); return; }
  const p = F.pen; PP.rect(p.x + 2, p.y + 2, p.w - 4, p.h - 4, '#8aa84a'); for (let i = 0; i < 12; i++) PP.rect(p.x + 6 + (i * 17) % (p.w - 10), p.y + 6 + (i * 11) % (p.h - 10), 2, 1, '#a8c86a');
  const gc = (p.side === 'L' || p.side === 'R') ? { x: p.side === 'L' ? p.x - 10 : p.x + p.w + 4, y: p.y + p.h / 2 } : { x: p.x + p.w / 2, y: p.side === 'T' ? p.y - 8 : p.y + p.h + 4 };
  const ar = Math.sin(T * 5) * 2; if (p.side === 'L') PP.text('→', gc.x - 6 + ar, gc.y - 3, { c: '#fff8' }); else if (p.side === 'R') PP.text('←', gc.x + 4 - ar, gc.y - 3, { c: '#fff8' }); else if (p.side === 'T') PP.text('↓', gc.x - 3, gc.y - 6 + ar, { c: '#fff8' }); else PP.text('↑', gc.x - 3, gc.y + 2 - ar, { c: '#fff8' });
  for (const o of F.obs) if (o.kind === 'pond') pond(o);
  for (const q of F.walls) fenceR(q, '#c89a5a'); for (const o of F.obs) if (o.kind === 'fence') fenceR(o);
  const ents = sheep.map(s => ({ y: s.y, f: () => sheepS(s) })).concat([{ y: dog.y, f: () => dogS(dog) }], foxes.filter(f => f.st === 'hunt' || f.st === 'flee').map(f => ({ y: f.y, f: () => foxS(f) })), F.obs.filter(o => o.kind === 'tree').map(o => ({ y: o.y + 4, f: () => tree(o.x, o.y, o.r) })));
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  if (barkFx > 0) { g.strokeStyle = `rgba(255,255,255,${barkFx * 2})`; g.lineWidth = 1; g.beginPath(); g.arc(dog.x, dog.y, 60 * (1 - barkFx / .4) + 6, 0, 7); g.stroke(); }
  PP.drawParts();
  const pn = sheep.filter(s => s.pen).length; PP.rect(0, 0, W, TOP, '#0007'); PP.text('FIELD ' + L, 5, 4, { c: '#fff' }); PP.text('PENNED ' + pn + '/' + sheep.length, 60, 4, { c: '#8ae07a' }); PP.text(Math.floor(T) + 'S / ' + F.par + 'S', 150, 4, { c: T <= F.par ? '#fff' : '#ff9a9a' }); PP.button('FIELDS', 272, 1, 44, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  PP.box(274, 176, 42, 20, barkCd > 0 ? '#3a3a3a' : '#c8762a', barkCd > 0 ? '#5a5a5a' : '#ffd23f'); PP.text('BARK', 295, 183, { a: 'c', c: barkCd > 0 ? '#8a8a8a' : '#fff' }); if (barkCd > 0) PP.rect(276, 193, 38 * (1 - barkCd / 1.6), 2, '#ffd23f');
  if (T < 7 && L <= 2) PP.text(PP.isTouch ? 'HOLD TO RUN YOUR DOG. SHEEP MOVE AWAY FROM IT' : 'HOLD THE MOUSE OR USE ARROWS. SPACE TO BARK', 136, 188, { a: 'c', c: '#fff', sh: K });
  if (ended && ended.t > .4) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('ALL PENNED!', W / 2, 40, { a: 'c', s: 2, c: '#8ae07a', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 72, { a: 'c', s: 3, c: k < ended.st && ended.t > .6 + k * .15 ? '#ffd23f' : '#3a3a3a' }); PP.text('TIME ' + Math.floor(T) + 'S   (3★ UNDER ' + F.par + 'S)', W / 2, 112, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 150, 80, 20); PP.button('REPLAY', 170, 150, 80, 20, { fill: '#8ac8ff', hover: '#aad8ff' }); }
}
PP.loop(update, render);
