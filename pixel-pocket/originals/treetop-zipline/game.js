/* Treetop Zipline - an original Pixel Pocket game */
const W = 320, H = 180, GR = 430, JV = 185;
PP.screen(W, H, '#7ac8e8'); PP.wide = 'in';
const g = PP.x, K = '#000';
let S = PP.load('treetop-zipline', { open: 1, stars: {}, best: {} });
const save = () => PP.save('treetop-zipline', S);
const CRS = [
  { n: 'MORNING MIST', lines: 8, nests: 0, birds: 0, sky: ['#9ad8f0', '#e8f4f0'], seed: 11 },
  { n: 'MAPLE RUN', lines: 9, nests: 2, birds: 0, sky: ['#7ac8e8', '#d8f0f8'], seed: 22 },
  { n: 'BIRCH HIGHWAY', lines: 10, nests: 3, birds: 0, sky: ['#6ab8e8', '#d0ecf8'], seed: 33 },
  { n: 'OWL HOLLOW', lines: 10, nests: 3, birds: 1, sky: ['#7ab0e0', '#e0f0f0'], seed: 44 },
  { n: 'RAINBOW FALLS', lines: 11, nests: 4, birds: 2, sky: ['#6ac0f0', '#f0f8e0'], seed: 55 },
  { n: 'GIANT REDWOODS', lines: 12, nests: 4, birds: 2, sky: ['#5aa8e0', '#c8e8f8'], seed: 66 },
  { n: 'HORNET ALLEY', lines: 12, nests: 7, birds: 1, sky: ['#8ac0e0', '#f8f0d0'], seed: 77 },
  { n: 'GOLDEN HOUR', lines: 13, nests: 5, birds: 3, sky: ['#f0a06a', '#f8e0a0'], seed: 88 },
  { n: 'STORM CANOPY', lines: 14, nests: 6, birds: 4, sky: ['#6a7a9a', '#a8b8c8'], seed: 99 },
  { n: 'MOONLIT RIDE', lines: 15, nests: 6, birds: 4, sky: ['#1a2a5a', '#3a4a7a'], seed: 111 },
];
let state = 'menu', Lv, C, lines, nests, birds, berries, P, cam, lives, got, ended, endT, msgT, BOT = null, clock = 0, trees = [], hold = 0;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lineY = (l, x) => l.ya + (x - l.a) * (l.yb - l.ya) / (l.b - l.a);
const ang = l => Math.atan2(l.yb - l.ya, l.b - l.a);
function build(i, seed) {
  const c = CRS[i], R = rng(seed);
  const L = []; let x = 30, y = 46;
  for (let k = 0; k < c.lines; k++) {
    const len = 150 + R() * 90 + i * 4, sl = .12 + R() * .14;
    let yb = Math.min(150, y + len * sl);
    L.push({ a: x, ya: y, b: x + len, yb });
    // next line: starts a little before/after the end, usually higher (jump up) or sometimes lower
    const nx = x + len - 26 + R() * 50;
    let ny = yb - 8 - R() * (14 + i);
    if (ny < 34 || R() < .25) ny = Math.min(146, yb + 14 + R() * 10);
    if (nx < x + len && Math.abs(lineY(L[k], nx) - ny) < 16) ny = lineY(L[k], nx) - 18;
    x = nx; y = Math.max(30, ny);
  }
  const N = [], B = [], BR = [];
  // nests on lines, away from the ends
  const cand = []; for (let k = 1; k < L.length; k++) cand.push(k);
  for (let k = 0; k < c.nests && cand.length; k++) { const j = cand.splice(Math.floor(R() * cand.length), 1)[0], l = L[j]; const nx = l.a + 50 + R() * Math.max(10, l.b - l.a - 100); N.push({ x: nx, y: lineY(l, nx) + 9, l: j }); }
  // birds sweep across at fixed times along the course
  for (let k = 0; k < c.birds; k++) { const j = 2 + Math.floor(R() * (L.length - 3)), l = L[j], bx = (l.a + l.b) / 2; B.push({ x0: bx + 260, y: lineY(l, bx) + 10 + (R() < .5 ? -24 : 0), sp: 55 + R() * 20, j }); }
  // berries: riding height and jump arcs
  L.forEach((l, j) => { const n = 3; for (let q = 0; q < n; q++) { const bx = l.a + 30 + (l.b - l.a - 60) * q / (n - 1); if (N.some(o => Math.abs(o.x - bx) < 20)) BR.push({ x: bx, y: lineY(l, bx) - 16, got: 0 }); else BR.push({ x: bx, y: lineY(l, bx) + 12, got: 0 }); }
    if (j < L.length - 1) BR.push({ x: l.b + 6, y: Math.min(lineY(l, l.b), L[j + 1].ya) - 6, got: 0 }); });
  return { L, N, B, BR };
}
/* --- physics (pure on a state object so the test bot can look ahead) --- */
function newP(j, x) { const l = lines[j]; return { x, y: lineY(l, x), vx: 0, vy: 0, v: 90, ln: j, air: 0, t: 0, hit: 0, fall: 0, win: 0, last: j }; }
function birdPos(b, t) { return { x: b.x0 - b.sp * t, y: b.y + Math.sin(t * 3 + b.j) * 4 }; }
function step(p, dt, jump, real) {
  p.t += dt;
  if (!p.air) {
    const l = lines[p.ln], a = ang(l);
    p.v = Math.max(80, Math.min(235, p.v + (300 * Math.sin(a) - 14) * dt));
    p.x += p.v * Math.cos(a) * dt; p.y = lineY(l, p.x);
    if (jump) { p.air = 1; p.vx = p.v * Math.cos(a); p.vy = p.v * Math.sin(a) - JV; if (real) { PP.sfx('jump'); } }
    else if (p.x >= l.b) { if (p.ln === lines.length - 1) { p.win = 1; return; } p.air = 1; p.vx = p.v * Math.cos(a); p.vy = p.v * Math.sin(a); }
  } else {
    const py = p.y; p.vy += GR * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.vy > 0) for (let j = 0; j < lines.length; j++) { const l = lines[j]; if (p.x < l.a + 2 || p.x > l.b - 4) continue; const ly = lineY(l, p.x); if (py <= ly + 1 && p.y >= ly - 1) { p.air = 0; p.ln = j; p.y = ly; p.last = Math.max(p.last, j); p.v = Math.max(80, p.vx / Math.cos(ang(l))); if (real) { PP.sfx('tick'); PP.burst(p.x, ly, 4, ['#fff', '#c8c8c8'], 30, .25, 0); } break; } }
    if (p.y > H + 20) { p.fall = 1; return; }
  }
  const bx = p.x, by = p.y + 12;
  for (const n of nests) if (Math.abs(n.x - bx) < 8 && Math.abs(n.y - by) < 10) { p.hit = 1; return; }
  for (const b of birds) { const q = birdPos(b, p.t); if (Math.abs(q.x - bx) < 9 && Math.abs(q.y - by) < 9) { p.hit = 1; return; } }
}
function start(i) {
  Lv = i; C = CRS[i];
  let lv = null; for (let s = C.seed; ; s += 1000) { lv = build(i, s); lines = lv.L; nests = lv.N; birds = lv.B; if (solvable() || s > C.seed + 40000) break; }
  berries = lv.BR; P = newP(0, lines[0].a + 4); cam = 0; lives = 3; got = 0; ended = 0; endT = 0; msgT = i === 0 ? 4 : i === 1 ? 3.5 : i === 3 ? 3.5 : 0; hold = 0;
  trees = []; const R = rng(C.seed + 7); for (let x = -40; x < lines[lines.length - 1].b + 400; x += 26 + R() * 30) trees.push({ x, h: 40 + R() * 50, s: R(), c: R() });
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function clone(p) { return { ...p }; }
function outcome(p0, jumpNow) {
  const p = clone(p0); step(p, 1 / 60, jumpNow, 0); let air = p.air, land = -1;
  for (let n = 0; n < 60 * 4; n++) { if (p.fall || p.hit) return -1; if (p.win) return 2; if (p.air) air = 1; else if (air) { if (p.ln > p0.ln) return 1; if (land < 0) land = n; } if (land >= 0 && n - land > 24) return 0; step(p, 1 / 60, 0, 0); }
  return 0;
}
function botDecide(p) {
  if (p.air) return 0;
  if (outcome(p, 0) >= 0) return 0; // riding on is safe for now
  return outcome(p, 1) >= 0 ? 1 : 0; // jump at the first good moment
}
function solvable() {
  let p = newP(0, lines[0].a + 4);
  for (let n = 0; n < 60 * 120; n++) { const j = botDecide(p); step(p, 1 / 60, j, 0); if (p.win) return true; if (p.fall || p.hit) return false; }
  return false;
}
const MUS_G = PP.genSong('treetop-zipline', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') return;
  clock += dt; if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  let jump = 0;
  if (BOT) jump = BOT(); else jump = PP.ptr.hit && !(PP.ptr.y < 13 && PP.ptr.x > W - 22) || PP.hit('Space', 'ArrowUp', 'KeyW');
  if (P.air) jump = 0;
  step(P, dt, jump, 1);
  for (const b of berries) if (!b.got && Math.abs(b.x - P.x) < 9 && Math.abs(b.y - (P.y + 10)) < 13) { b.got = 1; got++; PP.sfx('coin'); PP.burst(b.x, b.y, 6, ['#ff4a6a', '#ff9ab0'], 30, .4, 60); }
  if (P.win) { ended = 'win'; endT = 0; PP.sfx('win'); const f = got / berries.length, st = f >= .8 ? 3 : f >= .5 ? 2 : 1; S.stars[Lv] = Math.max(S.stars[Lv] || 0, st); S.best[Lv] = Math.max(S.best[Lv] || 0, got); S.open = Math.max(S.open, Math.min(CRS.length, Lv + 2)); save(); }
  else if (P.fall || P.hit) {
    lives--; PP.sfx('hit'); PP.shake(4);
    PP.burst(P.x, Math.min(P.y + 10, H - 10), 12, P.hit ? ['#ffd23f', '#3a2a1a'] : ['#8ad05a', '#fff'], 60, .6, 140);
    PP.floatText(P.hit ? 'OUCH!' : 'WHOOPS!', P.x, Math.min(P.y, H - 30), '#fff');
    if (lives <= 0) { ended = 'lose'; endT = 0; PP.sfx('lose'); }
    else { const j = P.last; P = newP(j, lines[j].a + 4); P.t = 0; }
  }
  cam += (P.x - 100 - cam) * Math.min(1, dt * 6);
}
/* ---------- drawing ---------- */
function disc(x, y, r, c) { g.fillStyle = c; for (let dy = -Math.floor(r); dy <= r; dy++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); g.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); } }
function canopy(x, y, r, c1, c2, c3) { disc(x - r * .55, y + r * .15, r * .7, c1); disc(x + r * .55, y + r * .15, r * .7, c1); disc(x, y - r * .3, r * .75, c1); if (c2 !== c1) { disc(x - r * .25, y - r * .45, r * .35, c2); disc(x + r * .5, y - r * .05, r * .25, c2); } if (c3) g.fillStyle = c3, g.fillRect(Math.round(x - r * .9), Math.round(y + r * .55), Math.round(r * 1.8), 2); }
function render() {
  if (state === 'menu') return menu();
  const night = Lv === 9, dusk = Lv === 7;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, C.sky[0]); sky.addColorStop(1, C.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (night) { for (let i = 0; i < 40; i++) PP.rect((i * 97 - cam * .05) % W + (i * 97 - cam * .05 < 0 ? W : 0), (i * 41) % 90 + 14, 1, 1, '#fff'); PP.rect(260, 24, 12, 12, '#f8f0c8'); PP.rect(258, 26, 16, 8, '#f8f0c8'); }
  else if (Lv !== 8) PP.rect(250, 22, 14, 14, dusk ? '#ffd08a' : '#fff8c8');
  if (Lv === 4) { const cs = ['#ff5a5a', '#ffa03a', '#ffe03a', '#5ad05a', '#4aa0ff', '#8a6aff']; g.globalAlpha = .35; cs.forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(200 - cam * .03, 150, 110 - k * 3, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; }
  // far hills + trees
  g.fillStyle = night ? '#24345a' : dusk ? '#c88a5a' : '#8ab8a8';
  for (let x = -((cam * .15) % 40) - 40; x < W + 40; x += 40) { g.fillRect(x, 100, 42, 80); g.fillRect(x + 8, 92, 26, 10); }
  const far = night ? '#1a2a4a' : dusk ? '#8a5a3a' : '#4a8a5a';
  for (const t of trees) { const x = Math.round(t.x - cam * .45); if (x < -30 || x > W + 30) continue; g.fillStyle = far; g.fillRect(x - 2, 180 - t.h * .9, 4, t.h); canopy(x, 180 - t.h * .9 - 6, 10 + t.s * 6, far, far); }
  g.save(); g.translate(-Math.round(cam), 0);
  // anchor trees
  const tc = night ? ['#2a4a3a', '#3a5a4a', '#3a2a1a'] : dusk ? ['#4a7a2a', '#7aa03a', '#6a3a1a'] : ['#2a7a2a', '#4aa83a', '#6a4020'];
  for (let j = 0; j < lines.length; j++) { const l = lines[j]; for (const [x, y, end] of [[l.a, l.ya, 0], [l.b, l.yb, 1]]) { if (x < cam - 40 || x > cam + W + 40) continue; const xx = Math.round(x + (end ? 4 : -4));
    PP.rect(xx - 5, y - 4, 10, H - y + 4, tc[2]); PP.rect(xx - 5, y - 4, 2, H - y + 4, 'rgba(255,255,255,.12)'); PP.rect(xx + 2, y + 20, 3, 2, 'rgba(0,0,0,.25)');
    canopy(xx, y - 18, 16, tc[0], tc[1], 'rgba(0,0,0,.18)'); PP.rect(xx - 8, y + 2, 16, 3, '#8a6a4a'); PP.rect(xx - 8, y + 5, 16, 1, '#5a3a20'); } }
  // treehouse at finish
  const fl = lines[lines.length - 1]; { const x = Math.round(fl.b + 4), y = Math.round(fl.yb); PP.rect(x - 14, y - 22, 28, 18, '#b07a44'); PP.rect(x - 16, y - 26, 32, 5, '#c84a3a'); PP.rect(x - 12, y - 30, 24, 5, '#c84a3a'); PP.rect(x - 4, y - 16, 8, 12, '#5a3a20'); PP.rect(x + 6, y - 18, 5, 5, '#ffe8a0'); PP.rect(x - 1, y - 44, 1, 16, '#5a3a20'); PP.rect(x, y - 44, 9, 6, '#ffd23f'); }
  // cables
  for (const l of lines) { if (l.b < cam - 10 || l.a > cam + W + 10) continue; g.strokeStyle = night ? '#9aa8c8' : '#3a3a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(l.a, l.ya + .5); g.lineTo(l.b, l.yb + .5); g.stroke(); }
  // berries
  for (const b of berries) if (!b.got) { const y = Math.round(b.y + Math.sin(clock * 3 + b.x) * 1.5); PP.rect(b.x - 2, y - 1, 5, 4, '#e83a5a'); PP.rect(b.x - 1, y - 2, 3, 6, '#e83a5a'); PP.rect(b.x - 1, y - 1, 1, 1, '#ffb0c0'); PP.rect(b.x, y - 4, 1, 2, '#3a8a2a'); PP.rect(b.x + 1, y - 4, 2, 1, '#5ab048'); }
  // nests
  for (const n of nests) { const x = Math.round(n.x), y = Math.round(n.y); PP.rect(x, y - 9, 1, 3, '#3a2a1a'); PP.rect(x - 5, y - 6, 11, 12, '#c8a060'); PP.rect(x - 4, y - 7, 9, 14, '#c8a060'); for (let k = 0; k < 4; k++) PP.rect(x - 5, y - 4 + k * 3, 11, 1, '#9a7040'); PP.rect(x - 1, y + 3, 3, 2, '#3a2a1a');
    for (let k = 0; k < 3; k++) { const a = clock * 5 + k * 2.1; PP.rect(Math.round(x + Math.cos(a) * 9), Math.round(y + Math.sin(a * 1.3) * 7), 2, 2, k % 2 ? '#ffd23f' : '#1a1a1a'); } }
  // birds
  for (const b of birds) { const q = birdPos(b, P.t), x = Math.round(q.x), y = Math.round(q.y), fl2 = Math.sin(clock * 18) > 0; if (x < cam - 20 || x > cam + W + 20) continue;
    PP.rect(x - 5, y - 2, 10, 5, '#5a4a6a'); PP.rect(x - 8, y - 1, 4, 3, '#5a4a6a'); PP.rect(x - 10, y, 3, 1, '#ffb03a'); PP.rect(x - 7, y - 1, 1, 1, '#fff'); PP.rect(x + 5, y - 1, 4, 2, '#3a2a4a');
    if (fl2) PP.rect(x - 2, y - 7, 6, 5, '#7a6a8a'); else PP.rect(x - 2, y + 3, 6, 4, '#7a6a8a'); }
  // rider
  rider(P);
  PP.drawParts();
  g.restore();
  if (Lv === 0) for (let k = 0; k < 4; k++) { const fx = ((clock * (5 + k * 3) - cam * .3 + k * 120) % 460 + 460) % 460 - 120; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(Math.round(fx), 110 + k * 16, 150, 10); g.fillRect(Math.round(fx) + 20, 106 + k * 16, 100, 18); }
  if (Lv === 8) { g.fillStyle = 'rgba(200,220,255,.5)'; for (let k = 0; k < 60; k++) { const rx = ((k * 53 - clock * 80) % W + W) % W, ry = (k * 37 + clock * 260) % H; g.fillRect(Math.round(rx), Math.round(ry), 1, 5); } if (Math.sin(clock * .7) > .985) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); } }
  // ferns foreground
  g.fillStyle = night ? '#0e1e2a' : '#1e4a1e';
  for (let x = -((cam * 1.2) % 24) - 24; x < W + 24; x += 24) { g.fillRect(x, 170, 18, 10); g.fillRect(x + 4, 164, 3, 8); g.fillRect(x + 10, 166, 3, 6); g.fillRect(x + 15, 167, 3, 5); }
  // HUD
  PP.rect(0, 0, W, 12, 'rgba(10,30,20,.8)');
  PP.text((Lv + 1) + '. ' + C.n, 3, 3, { c: '#ffe066' });
  PP.rect(176, 4, 5, 4, '#e83a5a'); PP.rect(177, 3, 3, 6, '#e83a5a'); PP.text(got + '/' + berries.length, 184, 3, { c: '#fff' });
  const prog = Math.max(0, Math.min(1, (P.x - lines[0].a) / (fl.b - lines[0].a)));
  PP.rect(222, 5, 44, 3, '#2a4a3a'); PP.rect(222, 5, Math.round(44 * prog), 3, '#7ad05a');
  for (let i = 0; i < 3; i++) { const c = i < lives ? '#ff5a6a' : '#3a4a4a', x = 270 + i * 9; PP.rect(x, 3, 3, 2, c); PP.rect(x + 3, 3, 3, 2, c); PP.rect(x, 5, 6, 2, c); PP.rect(x + 1, 7, 4, 1, c); PP.rect(x + 2, 8, 2, 1, c); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a3a' })) { state = 'menu'; return; }
  const tip = Lv === 0 ? 'TAP TO JUMP TO THE NEXT LINE!' : Lv === 1 ? 'JUMP OVER THE HORNET NESTS!' : Lv === 3 ? 'WATCH OUT FOR BIRDS!' : '';
  if (msgT > 0 && tip && !ended) { PP.box(50, 150, 220, 18, 'rgba(10,30,20,.9)', '#ffe066'); PP.text(tip, 160, 156, { a: 'c', c: '#fff' }); }
  if (ended && endT > .5) {
    PP.box(60, 40, 200, 96, 'rgba(10,30,20,.94)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'COURSE COMPLETE!' : 'OUT OF LIVES', 160, 48, { a: 'c', s: ended === 'win' ? 2 : 1, c: '#fff', sh: K });
    if (ended === 'win') { const f = got / berries.length, st = f >= .8 ? 3 : f >= .5 ? 2 : 1; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a4a', sh: K }); PP.text('BERRIES ' + got + ' / ' + berries.length, 160, 90, { a: 'c', c: '#c8e8d0' }); }
    else PP.text('BERRIES ' + got + ' / ' + berries.length, 160, 74, { a: 'c', c: '#c8e8d0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#4a6a8a' })) start(Lv);
    if (PP.button('MAP', 132, 108, 56, 20, { fill: '#4a5a4a' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < CRS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#3a9a4a' })) start(Lv + 1);
  }
}
function rider(p) {
  const x = Math.round(p.x), y = Math.round(p.y), sw = p.air ? Math.round(Math.sin(clock * 12) * 1) : 0;
  // pulley + bar
  PP.rect(x - 2, y - 2, 5, 4, '#8a8a92'); PP.rect(x - 1, y - 1, 3, 2, '#c8c8d0'); PP.rect(x, y + 2, 1, 3, '#5a5a62'); PP.rect(x - 4, y + 4, 9, 1, '#ffb03a');
  // arms
  PP.rect(x - 4, y + 5, 2, 5, '#f0c090'); PP.rect(x + 3, y + 5, 2, 5, '#f0c090');
  // head + helmet
  PP.rect(x - 3, y + 7, 7, 6, '#f0c090'); PP.rect(x - 4, y + 5, 9, 4, '#ff7a2a'); PP.rect(x - 3, y + 4, 7, 1, '#ff9a4a'); PP.rect(x + 2, y + 9, 1, 1, K); PP.rect(x - 1, y + 9, 1, 1, K);
  // body
  PP.rect(x - 3, y + 13, 7, 7, '#3a8ad8'); PP.rect(x - 3, y + 15, 7, 2, '#ffd23f');
  // legs
  PP.rect(x - 3 + sw, y + 20, 3, 5, '#3a4a6a'); PP.rect(x + 1 - sw, y + 20, 3, 5, '#3a4a6a'); PP.rect(x - 4 + sw, y + 25, 4, 2, '#5a3a20'); PP.rect(x + 1 - sw, y + 25, 4, 2, '#5a3a20');
  if (!p.air && p.v > 180) for (let k = 0; k < 3; k++) PP.rect(x - 10 - k * 6, y + 8 + k * 4, 4, 1, 'rgba(255,255,255,.6)');
}
function menu() {
  clock += 1 / 60;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7ac8e8'); sky.addColorStop(1, '#d8f0f8'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = i * 30 + 5; PP.rect(x - 2, 120, 5, 60, '#5a3a20'); canopy(x, 118, 14 + (i % 3) * 3, '#2a7a2a', '#4aa83a', 'rgba(0,0,0,.18)'); }
  g.strokeStyle = '#3a3a3a'; g.beginPath(); g.moveTo(0, 30); g.lineTo(W, 80); g.stroke();
  const mx = (clock * 70) % (W + 60) - 30; rider({ x: mx, y: 30 + mx * 50 / W, air: 0, v: 200 });
  PP.text('TREETOP ZIPLINE', 160, 8, { a: 'c', s: 2, c: '#fff', sh: '#1a4a2a' });
  for (let i = 0; i < CRS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 24 + c * 56, y = 92 + r * 40, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 36, { fill: op ? '#3a7a3a' : '#3a4a4a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 4, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) PP.text('★', x + 16 + j * 10, y + 24, { a: 'c', c: j < st ? '#ffd23f' : '#1e3a1e' }); }
    else PP.text('LOCKED', x + 26, y + 15, { a: 'c', c: '#6a7a7a' }); }
}
PP.loop(update, render);
