/* Treetop Zipline - an original Pixel Pocket game */
const W = 320, H = 180, GR = 430, JV = 185;
const g = ART.start(W, H, '#7ac8e8'), K = '#1a1a2a'; PP.wide = 'in';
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
const { R: Q, el, oe, tri, line, art } = EDU;
/* leafy crowns, trunks and platforms at double size; k 0 day, 1 dusk, 2 night, 3 storm */
const LF = [['#3f9c48', '#80d868', '#1e4a28', '#9a6440', '#c88c5c'], ['#8a9a38', '#e8c84a', '#4a4a20', '#8a5034', '#d08854'], ['#28586a', '#4a8a90', '#122a44', '#4a3a5a', '#6e5a84'], ['#3a7860', '#6aa884', '#1a3c3a', '#6a5a5c', '#948088']];
const crown = (k, v) => art('tzcr' + k + v, 92, 74, c => { const [f, l, d] = LF[k], P = [[20, 46, 17], [72, 46, 17], [34, 28, 18], [58, 28, 18], [46, 46, 22], [46, 20, 15]]; P.forEach(p => el(c, p[0], p[1], p[2] + 2, p[2] + 1, K)); P.forEach((p, i) => { el(c, p[0], p[1], p[2], p[2] - 1, ART.mix(f, d, i === 4 ? .28 : .1)); el(c, p[0] - 1, p[1] - 3, p[2] - 3, p[2] - 4, f); }); const r = ART.rnd(5 + v * 9); P.forEach(p => { el(c, p[0] - p[2] * .3, p[1] - p[2] * .45, p[2] * .42, p[2] * .28, l); for (let i = 0; i < 9; i++) { const a = r() * 6.3, q = r() * p[2] * .8; Q(c, p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, 3, 1, i % 2 ? l : d); } }); });
const trunk = k => art('tztr' + k, 30, 320, c => { const [, , d, f, l] = LF[k]; Q(c, 2, 0, 26, 320, K); Q(c, 4, 0, 22, 320, f); Q(c, 4, 0, 5, 320, l); Q(c, 20, 0, 6, 320, ART.mix(f, '#1a1030', .3)); for (let y = 8; y < 320; y += 13) { Q(c, 8 + (y * 7) % 9, y, 2, 8, ART.mix(f, '#1a1030', .35)); } for (let y = 60; y < 320; y += 90) { oe(c, 14, y, 4, 5, '#3a2430', ART.mix(f, '#1a1030', .4)); } });
const deck = art('tzdeck', 48, 20, c => { Q(c, 0, 0, 48, 9, K); Q(c, 1, 1, 46, 6, '#c89058'); Q(c, 1, 1, 46, 2, '#f4c890'); for (let x = 9; x < 46; x += 10) Q(c, x, 1, 1, 6, '#7a4a2a'); [6, 40].forEach((x, i) => { line(c, x, 9, i ? 32 : 14, 19, K, 4); line(c, x, 9, i ? 32 : 14, 18, '#a8703a', 2); }); });
const SKY = [['#6ac4e8', '#f0fcf0'], ['#48b0e8', '#d8f4f8'], ['#3aa0ec', '#d0f0ff'], ['#4a94d8', '#e0f4f0'], ['#3ab0f0', '#fcfce0'], ['#3a94e0', '#c8ecff'], ['#6ab0e0', '#fff4cc'], ['#e8705a', '#ffe49a'], ['#3e4c6e', '#93a4ba'], ['#101a48', '#4a5a9c']], FA = i => i === 9 ? ['#2e3f7c', '#1e2c5c', 2, '#14204c'] : i === 7 ? ['#d88a68', '#a85c4c', 1, '#b86a48'] : i === 8 ? ['#6a7e96', '#4a6074', 3, '#38505e'] : ['#94d0c4', '#62ae94', 0, '#4a9c84'];
function zsky(i, cx) { const Z = SKY[i], A = FA(i); ART.bg('tzs' + i, c => { ART.sky(c, 0, 0, W, H, Z[0], Z[1], 14); if (i === 8) return; const a = i === 9 ? '#f0ecd8' : i === 7 ? '#ffe89a' : '#fff4b8', y = i === 7 ? 74 : 40; el(c, 262, y, 20, 20, ART.mix(Z[0], a, .35)); el(c, 262, y, 14, 14, a); el(c, 260, y - 2, 10, 10, i === 9 ? '#fffbe8' : '#ffffff'); });
  if (i === 9) for (let k = 0; k < 50; k++) { const x = ((k * 97 - cx * .05) % W + W) % W, z = k % 6 ? .8 : 1.5; g.globalAlpha = .5 + .5 * Math.sin(clock * 2 + k); PP.rect(x, (k * 41) % 90 + 14, z, z, '#fff'); g.globalAlpha = 1; }
  if (i === 4) { g.globalAlpha = .55; ['#ff6a6a', '#ffb04a', '#ffe85a', '#6ae07a', '#5ab4ff', '#a08aff'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 4.2; g.beginPath(); g.arc(200 - cx * .03, 160, 124 - k * 4, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; }
  for (let k = 0; k < 6; k++) { const x = ((k * 83 - cx * (.06 + k % 3 * .04)) % 440 + 440) % 440 - 60; ART.put(i === 9 ? ART.tinted('cloud', '#2a3878', .72) : i === 8 ? ART.tinted('cloud', '#4a586e', .55) : i === 7 ? ART.tinted('cloud', '#ff9a78', .4) : ART.deco('cloud'), x, 30 + (k * 23) % 50, .55 + k % 3 * .22, { a: .9, flip: k % 2 }); }
  ART.roll(ART.hills('tza' + i, A[0], { y: 90, amp: 16, trees: 'round', size: 6 }), cx * .15, 80); ART.roll(ART.hills('tzb' + i, A[1], { y: 124, trees: 'round', size: 12, n: 18 }), cx * .28, 80); return A; }
function treeAt(xx, y, k, v) { PP.rect(xx - 6.5, y - 4, 13, H, LF[k][3]); g.drawImage(trunk(k), xx - 6.5, y - 8, 13, 138.7); ART.put(crown(k, v), xx, y - 21 + 0, .52, { rot: Math.sin(clock * 1.3 + xx) * .015 }); ART.put(deck, xx, y + 6.5, .5); }
function render() { ART.pace();
  if (state === 'menu') return menu();
  const night = Lv === 9, A = zsky(Lv, cam), LK = A[2];
  for (const t of trees) { const x = t.x - cam * .45; if (x < -40 || x > W + 40) continue; ART.base(ART.tinted(t.s > .5 ? 'tree' : 'fir', A[3], .6), x, 184, t.h / 40 + .35, { a: 1 }); }
  g.save(); g.translate(-Math.round(cam * 3) / 3, 0); g.lineCap = 'round';
  for (let j = 0; j < lines.length; j++) { const l = lines[j]; for (const [x, y, end] of [[l.a, l.ya, 0], [l.b, l.yb, 1]]) { if (x < cam - 50 || x > cam + W + 50) continue; treeAt(x + (end ? 5 : -5), y, LK, j % 3); } }
  /* the treehouse at the end */ const fl = lines[lines.length - 1]; if (fl.b < cam + W + 80) { ART.put(art('tzhouse', 88, 112, c => { Q(c, 42, 0, 4, 40, K); tri(c, [[46, 2], [66, 10], [46, 18]], K); tri(c, [[47, 5], [61, 10], [47, 15]], '#ffc22b'); Q(c, 14, 54, 60, 44, K); Q(c, 16, 56, 56, 40, '#d89a5c'); for (let y = 62; y < 96; y += 7) Q(c, 16, y, 56, 1, '#a86c3a'); Q(c, 16, 56, 5, 40, '#f4c08a'); tri(c, [[44, 24], [84, 60], [4, 60]], K); tri(c, [[44, 29], [77, 57], [11, 57]], '#e8503a'); tri(c, [[44, 29], [22, 57], [11, 57]], '#ff9a80'); for (let y = 38; y < 57; y += 7) Q(c, 44 - (y - 29) * 1.15, y, (y - 29) * 2.3, 1, '#a82f34'); Q(c, 36, 70, 18, 28, K); Q(c, 38, 72, 14, 25, '#7a4428'); el(c, 49, 85, 1, 1, '#ffd23f'); [22, 58].forEach(x => { Q(c, x, 68, 11, 12, K); Q(c, x + 1, 69, 9, 10, '#ffe89a'); Q(c, x + 5, 69, 1, 10, K); }); Q(c, 0, 97, 88, 9, K); Q(c, 1, 98, 86, 6, '#c89058'); Q(c, 1, 98, 86, 2, '#f4c890'); }), fl.b + 6, fl.yb - 21, .62); ART.glow(fl.b + 6, fl.yb - 14, 30, '#ffe08a', .3); }
  for (const l of lines) { if (l.b < cam - 10 || l.a > cam + W + 10) continue; [[2.4, K], [1, night ? '#c8d4ff' : '#e8e0d0']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(l.a, l.ya + .5); g.lineTo(l.b, l.yb + .5); g.stroke(); }); [[l.a, l.ya], [l.b, l.yb]].forEach(p => { el(g, p[0], p[1] + .5, 2.6, 2.6, K); el(g, p[0], p[1] + .5, 1.7, 1.7, '#ffc22b'); }); }
  // berries
  for (const b of berries) if (!b.got && b.x > cam - 10 && b.x < cam + W + 10) { const y = b.y + Math.sin(clock * 3 + b.x) * 1.5; ART.glow(b.x, y, 9, '#ff8aa0', .3); ART.put(berryA, b.x + .5, y, .45, { rot: Math.sin(clock * 2 + b.x) * .15 }); }
  for (const n of nests) { const x = n.x, y = n.y; if (x < cam - 20 || x > cam + W + 20) continue; ART.put(art('tznest', 36, 42, c => { Q(c, 16, 0, 4, 9, K); [[18, 10, 8], [18, 17, 13], [18, 25, 15], [18, 33, 11]].forEach(p => { el(c, p[0], p[1], p[2] + 2, 6, K); }); [[18, 10, 8, '#ffd880'], [18, 17, 13, '#f0b848'], [18, 25, 15, '#ffd880'], [18, 33, 11, '#e0a038']].forEach(p => { el(c, p[0], p[1], p[2], 4, p[3]); Q(c, p[0] - p[2] * .6, p[1] - 3, p[2] * .7, 1, '#fff4c8'); }); oe(c, 18, 26, 4, 4, '#3a2430'); }), x, y - .5, .5, { rot: Math.sin(clock * 2 + x) * .05 });
    for (let k = 0; k < 3; k++) { const a = clock * 5 + k * 2.1, X = x + Math.cos(a) * 11, Y = y + Math.sin(a * 1.3) * 8; ART.put(art('tzbee' + Math.floor(clock * 20) % 2, 20, 16, c => { el(c, 8, Math.floor(clock * 20) % 2 ? 4 : 6, 4, 3, '#e4f6ff'); oe(c, 11, 10, 6, 4, '#ffd23f'); Q(c, 9, 7, 2, 7, K); Q(c, 13, 7, 2, 7, K); Q(c, 6, 9, 1, 2, K); Q(c, 17, 10, 3, 1, K); }), X, Y, .42, { flip: Math.sin(a) < 0 }); } }
  for (const b of birds) { const q = birdPos(b, P.t); if (q.x < cam - 20 || q.x > cam + W + 20) continue; ART.put(ART.fowl(Lv === 3 || night ? 0 : 3, ART.flap(clock * 9 + b.j)), q.x, q.y, .52); }
  rider(P);
  PP.drawParts();
  g.restore();
  if (Lv === 0) for (let k = 0; k < 4; k++) { const fx = ((clock * (5 + k * 3) - cam * .3 + k * 120) % 460 + 460) % 460 - 120; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(Math.round(fx), 110 + k * 16, 150, 10); g.fillRect(Math.round(fx) + 20, 106 + k * 16, 100, 18); }
  if (Lv === 8) { g.fillStyle = 'rgba(200,220,255,.5)'; for (let k = 0; k < 60; k++) { const rx = ((k * 53 - clock * 80) % W + W) % W, ry = (k * 37 + clock * 260) % H; g.fillRect(Math.round(rx), Math.round(ry), 1, 5); } if (Math.sin(clock * .7) > .985) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); } }
  // ferns foreground
  const fk = night ? ['#0e1a3a', '#1c2e5c'] : Lv === 7 ? ['#5a3a34', '#8a5a40'] : Lv === 8 ? ['#22363e', '#3a545a'] : ['#1e5a38', '#3a8a48']; const fern = art('tzfern' + Lv, 640, 44, c => { const r = ART.rnd(31); for (let x = 0; x < 640; x += 16) { const h = 12 + r() * 16; for (let k = -3; k <= 3; k++) { const X = x + 8 + k * 6; line(c, x + 8, 44, X, 44 - h + Math.abs(k) * 3, fk[0], 4); line(c, x + 8, 43, X, 44 - h + Math.abs(k) * 3, k < 0 ? fk[1] : fk[0], 2); } } Q(c, 0, 36, 640, 10, fk[0]); }); ART.roll(fern, cam * 1.2, 159);
  // HUD
  ART.hud(12);
  PP.text((Lv + 1) + '. ' + C.n, 3, 3, { c: '#ffe066' });
  ART.put(berryA, 178, 6, .36); PP.text(got + '/' + berries.length, 184, 3, { c: '#fff' });
  const prog = Math.max(0, Math.min(1, (P.x - lines[0].a) / (fl.b - lines[0].a)));
  ART.bar(218, 3, 46, 6, prog, '#6ad05a');
  for (let i = 0; i < 3; i++) { ART.heart(272 + i * 9.4, 6.2, i < lives, .42); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a3a' })) { state = 'menu'; return; }
  const tip = Lv === 0 ? 'TAP TO JUMP TO THE NEXT LINE!' : Lv === 1 ? 'JUMP OVER THE HORNET NESTS!' : Lv === 3 ? 'WATCH OUT FOR BIRDS!' : '';
  if (msgT > 0 && tip && !ended) { ART.panel(50, 150, 220, 18); PP.text(tip, 160, 156, { a: 'c', c: K }); }
  if (ended && endT > .5) {
    PP.rect(0, 0, W, H, 'rgba(16,30,60,.45)'); ART.panel(56, 32, 208, 106); PP.rect(58, 34, 204, 22, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'COURSE COMPLETE!' : 'OUT OF LIVES', 160, 38, { a: 'c', s: 2, c: K });
    if (ended === 'win') { const f = got / berries.length, st = f >= .8 ? 3 : f >= .5 ? 2 : 1; for (let i = 0; i < 3; i++) ART.star(134 + i * 26, 72, i < st, .95); PP.text('BERRIES ' + got + ' / ' + berries.length, 160, 92, { a: 'c', c: K }); }
    else PP.text('BERRIES ' + got + ' / ' + berries.length, 160, 78, { a: 'c', c: K });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#8ad4ff' })) start(Lv);
    if (PP.button('MAP', 132, 108, 56, 20, { fill: '#ffc86a' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < CRS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#8ae06a' })) start(Lv + 1);
  }
}
const berryA = art('tzber', 26, 28, c => { oe(c, 8, 18, 6, 6, '#f03a60'); oe(c, 18, 18, 6, 6, '#e02a54'); oe(c, 13, 20, 6, 6, '#ff5a7a'); el(c, 11, 18, 2, 1, '#ffd0dc'); el(c, 6, 16, 1, 1, '#ffd0dc'); line(c, 13, 13, 13, 4, '#2f7a38', 2); tri(c, [[13, 8], [22, 2], [24, 8], [17, 11]], K); tri(c, [[15, 8], [21, 4], [22, 8], [17, 9]], '#6ad05a'); });
const zipA = q => art('tzr' + q, 56, 76, c => { const s = q === 1 ? 4 : q === 2 ? -3 : 0; /* pulley */ line(c, 28, 10, 28, 17, K, 4); Q(c, 14, 16, 29, 5, K); Q(c, 15, 17, 27, 3, '#ffc22b'); oe(c, 28, 6, 7, 6, '#8a96c4'); el(c, 28, 6, 3, 3, '#e4ecff');
  /* legs trail behind */ [[24, 47, 18 - s, 60], [31, 47, 27 - s, 62]].forEach((l, i) => { line(c, ...l, K, 9); line(c, ...l, i ? '#4a62b8' : '#3a4a8a', 6); oe(c, l[2] + 2, l[3] + 3, 5, 3, '#a8683a'); }); /* arms */ line(c, 20, 36, 18, 20, K, 7); line(c, 20, 36, 18, 20, '#f8d0a8', 4); line(c, 36, 36, 38, 20, K, 7); line(c, 36, 36, 38, 20, '#f8d0a8', 4); [18, 38].forEach(x => oe(c, x, 18, 3, 3, '#6a4a9a')); oe(c, 28, 42, 9, 10, '#3a8af0'); el(c, 25, 38, 4, 5, '#8ac0ff'); Q(c, 20, 41, 17, 4, '#ffd23f'); line(c, 22, 34, 34, 50, '#5a3a5a', 2); line(c, 34, 34, 22, 50, '#5a3a5a', 2);
  oe(c, 29, 28, 9, 8, '#f8d0a8'); Q(c, 31, 28, 2, 4, K); Q(c, 36, 28, 1, 4, K); el(c, 33, 33, 2, 1, q === 1 ? '#a02a34' : '#c8483a'); el(c, 28, 32, 2, 1, '#ff9a8a'); el(c, 28, 24, 11, 7, K); el(c, 28, 23, 10, 5, '#ff7a2a'); el(c, 25, 20, 5, 2, '#ffc08a'); Q(c, 18, 25, 22, 3, K); Q(c, 26, 18, 4, 7, '#ffffff'); });
function rider(p) { const x = p.x + .5, y = p.y, fast = !p.air && p.v > 180, sw = p.air ? Math.sin(clock * 12) * .12 : fast ? .28 : .12 + Math.sin(clock * 4) * .05; g.save(); g.translate(x, y); g.rotate(sw); ART.put(zipA(p.air ? 1 : fast ? 2 : 0), 0, 15.5, .5); g.restore(); if (!p.air) { if (Math.random() < .5) PP.parts.push({ x: x - 3, y, vx: -40, vy: PP.rnd(-20, 10), t: .25, c: '#ffe08a', g: 80, sz: 1 }); } if (fast) for (let k = 0; k < 4; k++) PP.rect(x - 16 - ((clock * 90 + k * 9) % 22), y + 5 + k * 6, 9, .9, 'rgba(255,255,255,.75)'); }
function menu() {
  clock += 1 / 60;
  zsky(1, clock * 10); for (let i = 0; i < 7; i++) treeAt(i * 54 - 2, 118 + (i % 2) * 8, 0, i % 3);
  [[2.4, K], [1, '#e8e0d0']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 30); g.lineTo(W, 80); g.stroke(); });
  const mx = (clock * 70) % (W + 60) - 30; rider({ x: mx, y: 30 + mx * 50 / W, air: 0, v: 200 }); PP.drawParts();
  ART.title(['TREETOP ZIPLINE'], 6, ['#a4f070'], clock, 3);
  for (let i = 0; i < CRS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 24 + c * 56, y = 92 + r * 40, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 36, { fill: i === 9 ? '#a8b0f0' : i === 7 ? '#ffb88a' : i === 8 ? '#b8c4d8' : '#a4ec8a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 4, { a: 'c', s: 2, c: K }); for (let j = 0; j < 3; j++) ART.star(x + 14 + j * 12, y + 27, j < st, .42); }
    else PP.text('LOCKED', x + 26, y + 15, { a: 'c', c: '#6a7a7a' }); }
}
PP.loop(update, render);
