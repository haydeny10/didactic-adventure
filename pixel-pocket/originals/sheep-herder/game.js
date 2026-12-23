/* Sheep Herder - an original Pixel Pocket game */
const W = 320, H = 200, NL = 24, TOP = 16;
const g = ART.start(W, H, '#4a8a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'free';
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
const shpA = [0, 1].map(b => [0, 1].map(k => art('shp' + b + k, 54, 48, c => { const w = b ? '#5a5a78' : '#ffffff', d = b ? '#3a3a58' : '#c8d0ec', f = b ? '#2a2a40' : '#4a4a68', B = [[14, 18, 9], [26, 13, 10], [37, 18, 9], [15, 28, 9], [36, 28, 9], [26, 28, 12]]; for (const [x, o] of [[15, k ? 0 : 4], [22, k ? 4 : 0], [31, k ? 0 : 4], [37, k ? 4 : 0]]) { Q(c, x - 3, 32, 7, 15 - o, K); Q(c, x - 1, 34, 3, 11 - o, f); } B.forEach(([x, y, r]) => el(c, x, y, r + 2, r + 2, K)); B.forEach(([x, y, r]) => el(c, x, y + 1, r, r, d)); B.forEach(([x, y, r]) => el(c, x, y - 1, r, r - 2, w)); el(c, 46, 21, 8, 10, K); el(c, 46, 21, 6, 8, f); el(c, 38, 17, 5, 3, K); Q(c, 46, 17, 3, 5, '#ffffff'); Q(c, 47, 18, 2, 3, K); el(c, 43, 12, 6, 5, w); })));
const DOGL = { c: '#3a3e60', c2: '#ffffff', ear: 'up', tail: 'bushy', col: '#f0483e' }, FOXL = { c: '#f0802a', c2: '#fff0dc', ear: 'up', tail: 'bushy' };
function sheepS(s) { const mv = Math.hypot(s.vx, s.vy) > 8, h = mv ? Math.abs(Math.sin(s.ph * 14)) * 1.6 : 0; ART.shade(s.x, s.y + 4.4, 7, 2, .28); ART.put(shpA[s.black ? 1 : 0][mv ? Math.floor(s.ph * 9) % 2 : 0], s.x, s.y - 2.4 - h, .3, { flip: s.face < 0 }); if (s.bleat > 0 && !s.pen) PP.text('!', s.x, s.y - 17, { a: 'c', c: '#ffd23f', sh: K }); }
function dogS(d) { const run = Math.hypot(d.vx, d.vy) > 10; ART.shade(d.x, d.y + 4.4, 8, 2, .28); ART.beast(DOGL, run ? Math.floor(T * 14) % 4 : 5, d.x, d.y + 5, .78, { flip: d.face < 0 }); }
function foxS(f) { ART.shade(f.x, f.y + 4.4, 8, 2, .28); ART.beast(FOXL, Math.floor(f.ph) % 4, f.x, f.y + 5, .74, { flip: (f.face || 1) < 0 }); }
function tree(x, y, r) { ART.shade(x + 2, y + 7, r + 5, 3, .25); ART.stand('tree', x, y + 8, .82); }
function pond(o) { const e = (r, h, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(o.x, o.y, r, h, 0, 0, 7); g.fill(); }, r = o.r, h = o.r * .8; e(r + 3, h + 3, '#3a7a34'); e(r + 2, h + 2, '#f0dca8'); e(r, h, '#2f7ad8'); g.save(); g.beginPath(); g.ellipse(o.x, o.y, r - 1, h - 1, 0, 0, 7); g.clip(); PP.rect(o.x - r, o.y - h, r * 2, h, '#3f98f0'); for (let k = 0; k < 4; k++) PP.rect(o.x - r * .7 + (k * 13) % r + Math.sin(T * 2 + k) * 2, o.y - h * .6 + k * h * .36, r * .5, 1, '#a8e4ff'); g.restore(); const lx = o.x + r * .4, ly = o.y + r * .25; ART.puff(lx, ly, 3.4, '#1e6a3a'); ART.puff(lx, ly, 2.7, '#6ad85a'); ART.puff(lx + 1, ly - 1, 1.3, '#ff9ac8'); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const X = o.x + s * (r - 1) - k * s * 1.6; line(g, X, o.y + h * .4, X + s, o.y + h * .4 - 7 - k * 2, '#1e6a3a', 1); PP.rect(X + s - .6, o.y + h * .4 - 9 - k * 2, 1.6, 3, '#8a5434'); } }
function fenceR(q, wood) { const c = wood ? '#e8b070' : '#d09a60', l = '#ffe0b0', d = '#8a5434', P = (x, y) => { PP.rect(x - 1.7, y - 8, 4, 10, K); PP.rect(x - .8, y - 7.2, 2.2, 8.6, c); PP.rect(x - .8, y - 7.2, 2.2, 1.4, l); }; if (q.w >= q.h) { for (const o of [-6, -2.4]) { PP.rect(q.x, q.y + o, q.w, 3, K); PP.rect(q.x, q.y + o + .7, q.w, 1.6, c); } const n = Math.max(1, Math.round(q.w / 10)); for (let k = 0; k <= n; k++) P(q.x + 1 + (q.w - 2) * k / n, q.y + 2); } else { PP.rect(q.x, q.y - 5, 3.4, q.h + 4, K); PP.rect(q.x + .8, q.y - 5, 1.6, q.h + 4, c); const n = Math.max(1, Math.round(q.h / 10)); for (let k = 0; k <= n; k++) P(q.x + 1.4, q.y + 2 + (q.h - 2) * k / n); } }
function field() { ART.pace(); still('shf', c => { Q(c, 0, 0, 960, 600, '#6ac850'); const r = ART.rnd(5); for (let k = 0; k < 26; k++) el(c, r() * 960, r() * 600, 50 + r() * 90, 24 + r() * 40, k % 2 ? 'rgba(170,240,120,.28)' : 'rgba(40,130,70,.16)'); for (let k = 0; k < 900; k++) { const x = r() * 955, y = r() * 590; Q(c, x, y, 2, 6, k % 3 ? '#48a83e' : '#a4ee7a'); if (k % 4 === 0) { Q(c, x + 4, y + 2, 2, 4, '#48a83e'); } } for (let k = 0; k < 90; k++) { const x = r() * 945 + 6, y = r() * 585 + 6, f = ['#ffffff', '#ffe05a', '#ff9ac8', '#c8a4ff'][k % 4]; for (let a = 0; a < 4; a++) el(c, x + [4, -4, 0, 0][a], y + [0, 0, 4, -4][a], 3, 3, f); el(c, x, y, 2, 2, '#ff9a2a'); } }); }
function render() { PP.pad(state === 'play' && !ended && { b: [['BARK', 'Space']] });
  field();
  if (state === 'menu') { ART.title(['SHEEP HERDER'], 34, ['#ffffff'], T, 3.6); const fake = [[110, 130], [122, 126], [118, 140], [132, 136], [104, 142], [128, 148]]; fake.forEach((p, i) => sheepS({ x: p[0] + Math.sin(T + i) * 2, y: p[1], vx: 10, vy: 0, ph: T + i, face: -1, black: i === 5 })); dogS({ x: 180 + Math.sin(T * 2) * 4, y: 138, vx: 20, vy: 0, face: -1, ph: T * 10 }); tree(60, 160, 7); tree(250, 150, 7); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 92, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); ART.star(134, 110, 1, .5); PP.text(tot + ' / ' + NL * 3, 144, 107, { c: '#ffd23f', sh: K }); return; }
  if (state === 'levels') { PP.text('FIELDS', W / 2, 12, { a: 'c', s: 1.5, c: '#ffd23f', sh: K }); for (let i = 0; i < NL; i++) { const x = 22 + (i % 6) * 47, y = 34 + Math.floor(i / 6) * 36, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.button(op ? '' : 'LOCKED', x, y, 40, 30, { fill: op ? '#fff4d0' : '#8ad4ff', disabled: !op }); if (!op) continue; PP.text(String(n), x + 20, y + 4, { a: 'c', s: 1.5, c: K }); for (let k = 0; k < 3; k++) ART.star(x + 9 + k * 11, y + 22, k < st, .4); } PP.button('BACK', 130, 180, 60, 16); return; }
  const p = F.pen; PP.rect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, '#e8cc7a'); for (let i = 0; i < 46; i++) { const X = p.x + 4 + (i * 17) % (p.w - 10), Y = p.y + 4 + (i * 11) % (p.h - 7); line(g, X, Y, X + 3, Y + (i % 3 - 1), i % 2 ? '#fff0b0' : '#c09a4a', 1); }
  const gc = (p.side === 'L' || p.side === 'R') ? { x: p.side === 'L' ? p.x - 10 : p.x + p.w + 4, y: p.y + p.h / 2 } : { x: p.x + p.w / 2, y: p.side === 'T' ? p.y - 8 : p.y + p.h + 4 };
  const ar = Math.sin(T * 5) * 2; { const a9 = { L: 0, R: Math.PI, T: Math.PI / 2, B: -Math.PI / 2 }[p.side]; g.save(); g.translate(gc.x + 2 + Math.cos(a9) * ar, gc.y + Math.sin(a9) * ar); g.rotate(a9); tri(g, [[-7, -6], [6, 0], [-7, 6]], K); tri(g, [[-5.4, -3.6], [3.4, 0], [-5.4, 3.6]], '#ffd23f'); g.restore(); }
  for (const o of F.obs) if (o.kind === 'pond') pond(o);
  
  const ents = sheep.map(s => ({ y: s.y, f: () => sheepS(s) })).concat([{ y: dog.y, f: () => dogS(dog) }], foxes.filter(f => f.st === 'hunt' || f.st === 'flee').map(f => ({ y: f.y, f: () => foxS(f) })), F.obs.filter(o => o.kind === 'tree').map(o => ({ y: o.y + 4, f: () => tree(o.x, o.y, o.r) })), F.walls.map(q => ({ y: q.w >= q.h ? q.y : q.y + q.h, f: () => fenceR(q, 1) })), F.obs.filter(o => o.kind === 'fence').map(q => ({ y: q.w >= q.h ? q.y : q.y + q.h, f: () => fenceR(q) })));
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  if (barkFx > 0) { g.strokeStyle = `rgba(255,255,255,${barkFx * 2})`; g.lineWidth = 2; g.beginPath(); g.arc(dog.x, dog.y, 60 * (1 - barkFx / .4) + 6, 0, 7); g.stroke(); }
  PP.drawParts();
  const pn = sheep.filter(s => s.pen).length; ART.hud(TOP); PP.text('FIELD ' + L, 5, 4, { c: '#fff' }); PP.text('PENNED ' + pn + '/' + sheep.length, 60, 4, { c: '#8ae07a' }); PP.text('TIME ' + Math.floor(T) + '/' + F.par, 150, 4, { c: T <= F.par ? '#fff' : '#ff9a9a' }); PP.button('FIELDS', 272, 1, 44, 14, { fill: '#c8a4ff' });
  ART.panel(274, 176, 42, 20, barkCd > 0 ? '#8a90b0' : '#ffb84a'); PP.text('BARK', 295, 183, { a: 'c', c: K }); if (barkCd > 0) PP.rect(276, 193, 38 * (1 - barkCd / 1.6), 2, '#ffd23f');
  if (T < 7 && L <= 2) PP.text(PP.isTouch ? 'HOLD TO RUN YOUR DOG. SHEEP MOVE AWAY FROM IT' : 'HOLD THE MOUSE OR USE ARROWS. SPACE TO BARK', 136, 188, { a: 'c', c: '#fff', sh: K });
  if (ended && ended.t > .4) { PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(50, 32, 220, 146, '#24285c'); PP.rect(51, 33, 218, 24, '#8ae06a'); PP.text('ALL PENNED!', W / 2, 38, { a: 'c', s: 2, c: K }); for (let k = 0; k < 3; k++) ART.star(W / 2 - 32 + k * 32, 82, k < ended.st && ended.t > .6 + k * .15, 1.1); PP.text('TIME ' + Math.floor(T) + '   3 STARS UNDER ' + F.par, W / 2, 112, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 150, 80, 20); PP.button('REPLAY', 170, 150, 80, 20, { fill: '#8ac8ff' }); }
}
PP.loop(update, render);
