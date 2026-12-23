/* Squirrel Stash - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#5a8a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('squirrel-stash', { open: 1, stars: {} });
const save = () => PP.save('squirrel-stash', S);
const LVS = [
  { n: 'OAK GLADE', c: 4, r: 3, a: 3, lm: 5, jay: 0, ord: 0, tip: 'WATCH WHERE THE ACORNS GO!' },
  { n: 'MAPLE HILL', c: 5, r: 3, a: 4, lm: 5, jay: 0, ord: 0 },
  { n: 'BRAMBLE PATCH', c: 5, r: 4, a: 5, lm: 5, jay: 0, ord: 0, tip: 'USE THE ROCKS AND BUSHES AS LANDMARKS' },
  { n: 'MOSSY STONES', c: 5, r: 4, a: 6, lm: 3, jay: 0, ord: 0 },
  { n: 'BIRCH WOOD', c: 6, r: 4, a: 6, lm: 4, jay: 1, ord: 0, tip: 'A JAY IS MOVING AN ACORN - TRACK IT!' },
  { n: 'FERN HOLLOW', c: 6, r: 4, a: 7, lm: 4, jay: 1, ord: 0 },
  { n: 'WINDY RIDGE', c: 6, r: 5, a: 7, lm: 4, jay: 2, ord: 0 },
  { n: 'PINE CORNER', c: 7, r: 5, a: 8, lm: 3, jay: 1, ord: 0 },
  { n: 'COUNTING TREE', c: 5, r: 4, a: 5, lm: 4, jay: 0, ord: 1, tip: 'DIG THEM UP IN THE ORDER THEY WERE BURIED!' },
  { n: 'ACORN ROW', c: 6, r: 4, a: 6, lm: 4, jay: 0, ord: 1 },
  { n: 'FROSTY FIELD', c: 7, r: 5, a: 9, lm: 3, jay: 2, ord: 0 },
  { n: 'GRAND STASH', c: 7, r: 5, a: 7, lm: 3, jay: 1, ord: 1 },
];
const LMT = ['rock', 'bush', 'stump', 'mush', 'log', 'flower'];
let state = 'menu', Lv, L, spots, lms, sq, jay, phase, pt, queue, misses, found, nextOrd, ended, endT, msgT, flakes = [], leaves = [], BOT = null, clock = 0, snowK = 0;
for (let i = 0; i < 60; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: 10 + Math.random() * 20, w: Math.random() * 6 });
for (let i = 0; i < 70; i++) leaves.push({ x: Math.random() * W, y: 34 + Math.random() * 146, c: ['#d86a2a', '#e8a83a', '#b84a2a', '#c8882a'][i % 4] });
function start(i) {
  Lv = i; L = LVS[i]; spots = []; lms = []; misses = 0; found = 0; nextOrd = 0; ended = 0; endT = 0; snowK = 0; msgT = L.tip ? 3.5 : 0;
  const x0 = 18, x1 = 302, y0 = 50, y1 = 172, dx = (x1 - x0) / L.c, dy = (y1 - y0) / L.r;
  for (let r = 0; r < L.r; r++) for (let c = 0; c < L.c; c++) spots.push({ x: Math.round(x0 + dx * (c + .5) + (Math.random() - .5) * dx * .3), y: Math.round(y0 + dy * (r + .5) + (Math.random() - .5) * dy * .25), has: 0, ord: -1, mound: 0, dug: 0, res: 0, pop: 0 });
  // landmarks sit between spots
  const cand = []; for (let r = 0; r <= L.r; r++) for (let c = 0; c <= L.c; c++) cand.push({ x: Math.round(x0 + dx * c), y: Math.round(y0 + dy * r - 4) });
  PP.shuffle(cand); for (let k = 0; k < L.lm && k < cand.length; k++) lms.push({ ...cand[k], t: LMT[(k + i) % LMT.length] });
  const ids = PP.shuffle(spots.map((s, j) => j)).slice(0, L.a);
  queue = ids.slice(); ids.forEach((j, k) => { spots[j].ord = k; });
  sq = { x: -10, y: 120, tx: 0, ty: 0, face: 1, dig: 0, run: 0, carry: 1 };
  jay = null; phase = 'bury'; pt = 0;
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
const sqSpeed = () => 95 + Lv * 9;
function moveTo(o, x, y, sp, dt) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < sp * dt) { o.x = x; o.y = y; return true; } o.x += dx / d * sp * dt; o.y += dy / d * sp * dt; if (Math.abs(dx) > 1) o.face = dx > 0 ? 1 : -1; return false; }
function dirt(x, y, n) { PP.burst(x, y, n, ['#7a4a2a', '#9a6a3a', '#5a3a1a'], 40, .45, 150); }
function snowPuff(x, y) { PP.burst(x, y, 10, ['#ffffff', '#d8e8f8', '#b8c8e8'], 45, .5, 140); }
const MUS_G = PP.genSong('squirrel-stash', true);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') return;
  clock += dt; if (msgT > 0) msgT -= dt; pt += dt;
  for (const s of spots) if (s.pop > 0) s.pop -= dt;
  if (ended) { endT += dt; return; }
  if (phase === 'bury') {
    if (msgT > 1.5) return;
    if (sq.dig > 0) { sq.dig -= dt; if (sq.dig <= 0) { const s = spots[queue[0]]; s.has = 1; s.mound = 1; s.pop = .7; queue.shift(); PP.sfx('pop'); } return; }
    if (!queue.length) { sq.run = 1; if (moveTo(sq, 340, 120, sqSpeed(), dt)) { phase = L.jay ? 'jay' : 'look'; pt = 0; jayN = 0; } return; }
    const s = spots[queue[0]]; sq.run = 1; if (s.ox === undefined) s.ox = sq.x < s.x ? -14 : 14;
    if (moveTo(sq, s.x + s.ox, s.y - 2, sqSpeed(), dt)) { sq.run = 0; sq.face = s.ox < 0 ? 1 : -1; sq.dig = Math.max(.22, .45 - Lv * .02); dirt(s.x, s.y, 6); PP.sfx('tick'); }
  } else if (phase === 'jay') {
    if (!jay) {
      if (jayN >= L.jay) { phase = 'look'; pt = 0; return; }
      const from = PP.pick(spots.filter(s => s.has)), to = PP.pick(spots.filter(s => !s.has && !s.mound));
      jay = { x: from.x < 160 ? -12 : 332, y: 30, from, to, st: 'in', t: 0 }; PP.sfx('shoot');
    } else {
      const sp = 190;
      if (jay.st === 'in' && moveTo(jay, jay.from.x, jay.from.y - 10, sp, dt)) { jay.st = 'peck'; jay.t = .5; dirt(jay.from.x, jay.from.y, 6); }
      else if (jay.st === 'peck') { jay.t -= dt; if (jay.t <= 0) { jay.from.has = 0; jay.from.mound = 0; jay.from.dug = 1; jay.st = 'carry'; PP.sfx('jump'); } }
      else if (jay.st === 'carry' && moveTo(jay, jay.to.x, jay.to.y - 10, sp * .8, dt)) { jay.st = 'drop'; jay.t = .4; dirt(jay.to.x, jay.to.y, 6); }
      else if (jay.st === 'drop') { jay.t -= dt; if (jay.t <= 0) { jay.to.has = 1; jay.to.mound = 1; jay.to.ord = jay.from.ord; jay.from.ord = -1; jay.to.pop = .5; jay.st = 'out'; PP.sfx('pop'); } }
      else if (jay.st === 'out' && moveTo(jay, jay.x < 160 ? -20 : 340, -10, sp, dt)) { jay = null; jayN++; }
    }
  } else if (phase === 'look') {
    if (pt > 1.3) { phase = 'snow'; pt = 0; PP.sfx('power'); }
  } else if (phase === 'snow') {
    snowK = Math.min(1, pt / 1.4);
    if (pt > 1.6) { phase = 'dig'; pt = 0; sq.x = -10; sq.y = 120; sq.tgt = null; }
  } else if (phase === 'dig') {
    if (sq.tgt) {
      const s = sq.tgt;
      if (sq.dig > 0) { sq.dig -= dt; if (sq.dig <= 0) reveal(s); }
      else { sq.run = 1; if (moveTo(sq, s.x + sq.ox, s.y - 2, 190, dt)) { sq.run = 0; sq.face = sq.ox < 0 ? 1 : -1; sq.dig = .25; snowPuff(s.x, s.y); PP.sfx('tick'); } }
      return;
    }
    if (BOT) { BOT(); return; }
    if (PP.ptr.hit && !(PP.ptr.y < 13 && PP.ptr.x > W - 22)) { const s = spots.filter(s => !s.res).sort((a, b) => Math.hypot(a.x - PP.ptr.x, a.y - PP.ptr.y) - Math.hypot(b.x - PP.ptr.x, b.y - PP.ptr.y))[0]; if (s && Math.hypot(s.x - PP.ptr.x, s.y - PP.ptr.y) < 14) dig(s); }
  }
}
let jayN = 0;
function dig(s) { if (s.res || sq.tgt || phase !== 'dig') return; sq.tgt = s; sq.ox = sq.x < s.x ? -14 : 14; }
function reveal(s) {
  sq.tgt = null;
  if (s.has && (!L.ord || s.ord === nextOrd)) { s.res = 1; found++; nextOrd++; s.pop = .6; PP.sfx('coin'); PP.floatText(L.ord ? '#' + (s.ord + 1) : 'ACORN!', s.x, s.y - 14, '#ffe066'); PP.burst(s.x, s.y - 4, 8, ['#ffe066', '#c8882a'], 40, .5, 120);
    if (found >= L.a) win(); }
  else if (s.has) { misses++; PP.sfx('hit'); PP.floatText('NOT YET!', s.x, s.y - 14, '#ffb08a'); PP.shake(2); if (misses >= 3) lose(); }
  else { s.res = 2; misses++; PP.sfx('hit'); PP.floatText('EMPTY', s.x, s.y - 14, '#c8d8f0'); PP.shake(2); if (misses >= 3) lose(); }
}
function win() { ended = 'win'; endT = 0; PP.sfx('win'); const st = misses === 0 ? 3 : misses === 1 ? 2 : 1; S.stars[Lv] = Math.max(S.stars[Lv] || 0, st); S.open = Math.max(S.open, Math.min(LVS.length, Lv + 2)); save(); }
function lose() { ended = 'lose'; endT = 0; PP.sfx('lose'); for (const s of spots) if (s.has && !s.res) s.res = 3; }
/* ---------- drawing ---------- */
const tufts = []; for (let i = 0; i < 140; i++) tufts.push({ x: Math.random() * W, y: 42 + Math.random() * 136, k: i % 3 });
function big(x, y, fn) { g.save(); g.translate(x, y); fn(); g.restore(); }
const grA = w => art('sqg' + w, 960, 540, c => { const r = ART.rnd(w + 7); if (w) { ART.sky(c, 0, 30, 960, 90, '#8ab4e8', '#e8f4ff', 6); } else ART.sky(c, 0, 30, 960, 90, '#f0a060', '#ffe8b0', 6); Q(c, 0, 0, 960, 32, w ? '#8ab4e8' : '#f0a060'); Q(c, 0, 118, 960, 430, w ? '#eef6ff' : '#86b848'); for (let k = 0; k < 900; k++) { const x = r() * 960, y = 124 + r() * 412; if (w) Q(c, x, y, 5 + r() * 16, 2, k % 2 ? '#ffffff' : '#ccdff4'); else { Q(c, x, y, 2, 6, k % 2 ? '#669a34' : '#a8d868'); Q(c, x + 3, y + 2, 2, 4, k % 2 ? '#669a34' : '#a8d868'); } } if (!w) for (let k = 0; k < 170; k++) { const x = r() * 950, y = 126 + r() * 400, f = ['#f07a2a', '#ffb83a', '#d8482a', '#e8982a'][k % 4]; tri(c, [[x, y + 3], [x + 5, y - 2], [x + 10, y + 3], [x + 5, y + 7]], K); tri(c, [[x + 2, y + 3], [x + 5, y], [x + 8, y + 3], [x + 5, y + 5]], f); } });
const trA = (i, w) => art('sqt' + i + w, 102, 132, c => { const [f, l] = w ? [['#ffffff', '#ffffff'], ['#eaf3ff', '#ffffff']][i % 2] : [['#e8782a', '#ffb060'], ['#f0b02a', '#ffe07a'], ['#d04a2a', '#ff8a5a'], ['#c88a2a', '#f0c060']][i]; Q(c, 43, 84, 16, 48, K); Q(c, 46, 84, 10, 46, '#7a4a34'); Q(c, 46, 84, 4, 46, '#a86a48'); const o = w ? '#8aa4cc' : '#5a2418'; [[28, 66, 22], [74, 66, 22], [51, 40, 32], [51, 72, 24]].forEach(([x, y, q]) => oe(c, x, y, q, q * .9, f, o)); [[40, 24, 13], [22, 56, 8], [66, 56, 9]].forEach(([x, y, q]) => el(c, x, y, q, q * .6, l)); if (!w) for (let k = 0; k < 9; k++) Q(c, 20 + (k * 29) % 62, 30 + (k * 17) % 52, 4, 3, o); });
function ground() { ART.pace(); const w = snowK; g.drawImage(grA(0), 0, 0, W, H); if (w > 0) { g.globalAlpha = w; g.drawImage(grA(1), 0, 0, W, H); g.globalAlpha = 1; } for (let i = 0; i < 13; i++) { const x = i * 26 + 4, z = .34 + (i * 7 % 5) * .03; ART.base(trA(i % 4, 0), x, 45, z); if (w > 0) ART.base(trA(i % 4, 1), x, 45, z, { a: w }); } PP.rect(0, 42, W, 2, w > .5 ? 'rgba(120,160,210,.4)' : 'rgba(60,80,20,.35)'); }
const LM = { rock: c => { tri(c, [[4, 62], [8, 34], [26, 14], [54, 12], [74, 32], [80, 62]], K); tri(c, [[8, 59], [12, 36], [28, 18], [52, 16], [70, 34], [76, 59]], '#9aa0b8'); tri(c, [[12, 36], [28, 18], [52, 16], [44, 34], [22, 42]], '#d0d6e8'); tri(c, [[44, 34], [52, 16], [70, 34], [76, 59], [50, 59]], '#727a98'); }, bush: c => { [[20, 46, 17], [64, 46, 17], [42, 36, 24], [42, 52, 18]].forEach(([x, y, r]) => oe(c, x, y, r, r * .8, '#4aa84a', '#1e4a28')); el(c, 34, 26, 11, 5, '#8ae06a'); [[24, 44], [42, 34], [58, 46], [36, 54], [66, 38]].forEach(([x, y]) => { el(c, x, y, 5, 5, K); el(c, x, y, 3, 3, '#f0384a'); Q(c, x - 2, y - 2, 2, 2, '#fff'); }); }, stump: c => { tri(c, [[14, 30], [70, 30], [82, 64], [2, 64]], K); tri(c, [[18, 32], [66, 32], [74, 61], [10, 61]], '#a86a3c'); for (const x of [26, 40, 54]) line(c, x, 38, x - 4 + (x - 40) * .2, 60, '#74442a', 2); el(c, 42, 28, 29, 13, K); el(c, 42, 28, 26, 10, '#ffd8a0'); el(c, 42, 28, 17, 6, '#d8985a'); el(c, 42, 28, 12, 4, '#ffd8a0'); el(c, 42, 28, 5, 2, '#d8985a'); }, mush: c => { Q(c, 32, 36, 21, 29, K); Q(c, 35, 38, 15, 24, '#fff4e0'); Q(c, 45, 38, 5, 24, '#dcc8b0'); el(c, 42, 28, 36, 22, K); el(c, 42, 27, 33, 18, '#f0483e'); c.clearRect(0, 42, 32, 12); c.clearRect(53, 42, 32, 12); Q(c, 8, 38, 68, 5, K); el(c, 28, 20, 8, 5, '#ffffff'); el(c, 52, 16, 6, 4, '#ffffff'); el(c, 60, 30, 6, 4, '#ffffff'); el(c, 40, 32, 4, 3, '#ffffff'); }, log: c => { Q(c, 4, 26, 72, 36, K); Q(c, 7, 29, 66, 30, '#a86a3c'); Q(c, 7, 29, 66, 8, '#d8985a'); Q(c, 7, 50, 66, 9, '#74442a'); [[18, 40], [36, 46], [50, 40]].forEach(([x, y]) => Q(c, x, y, 12, 2, '#74442a')); el(c, 72, 44, 11, 18, K); el(c, 72, 44, 8, 15, '#ffd8a0'); el(c, 72, 44, 5, 9, '#d8985a'); el(c, 72, 44, 3, 5, '#ffd8a0'); oe(c, 26, 27, 9, 4, '#6ac84a', '#1e4a28'); }, flower: c => { [[18, 26, '#ffd23f'], [42, 14, '#ff7ab8'], [66, 28, '#b07aff']].forEach(([x, y, f]) => { line(c, x, y + 6, 42 + (x - 42) * .6, 62, '#1e6a34', 5); line(c, x, y + 6, 42 + (x - 42) * .6, 61, '#5ac04a', 2); for (let a = 0; a < 5; a++) el(c, x + Math.cos(a * 1.257) * 8, y + Math.sin(a * 1.257) * 8, 7, 7, K); for (let a = 0; a < 5; a++) el(c, x + Math.cos(a * 1.257) * 8, y + Math.sin(a * 1.257) * 8, 5, 5, f); el(c, x, y, 5, 5, '#fff4b0'); }); } };
const lmA = (t, sn) => art('sql' + t + sn, 84, 66, c => { LM[t](c); if (sn) { c.globalCompositeOperation = 'source-atop'; for (let x = 0; x < 84; x++) { const d = c.getImageData(x, 0, 1, 66).data; for (let y = 0; y < 66; y++) if (d[y * 4 + 3]) { Q(c, x, y + 2, 1, 7 + Math.sin(x * .5) * 3, '#ffffff'); break; } } } });
function lmDraw(m) { ART.shade(m.x, m.y + 12, 14, 3, .2); ART.base(lmA(m.t, 0), m.x, m.y + 13, .36); if (snowK > .5) ART.base(lmA(m.t, 1), m.x, m.y + 13, .36, { a: (snowK - .5) * 2 }); }
const spA = { mound: c => { el(c, 36, 32, 34, 15, K); el(c, 36, 31, 31, 12, '#8a5434'); el(c, 34, 24, 20, 9, '#b0784c'); el(c, 28, 20, 8, 3, '#dca878'); [[14, 34], [54, 34], [44, 26]].forEach(q => el(c, q[0], q[1], 3, 2, '#5a3220')); }, dug: c => { el(c, 36, 30, 32, 13, '#8a5434'); el(c, 36, 30, 22, 8, '#5a3220'); }, spot: c => { el(c, 36, 30, 27, 10, 'rgba(60,96,30,.55)'); el(c, 36, 29, 21, 7, 'rgba(150,206,90,.55)'); }, snow: c => { el(c, 36, 34, 34, 13, '#a8c4e8'); el(c, 36, 30, 32, 13, '#ffffff'); el(c, 28, 24, 13, 5, '#ffffff'); el(c, 44, 36, 18, 5, '#d8e8fa'); }, hole: c => { el(c, 36, 30, 35, 15, '#ffffff'); el(c, 36, 30, 30, 12, K); el(c, 36, 31, 27, 10, '#8a5434'); el(c, 36, 32, 20, 7, '#4a2818'); } };
const spI = k => art('sqs' + k, 72, 48, spA[k]);
function spotDraw(s) { const x = s.x, y = s.y; if (snowK < 1) ART.put(spI(s.mound ? 'mound' : s.dug ? 'dug' : 'spot'), x, y + 1, .33, { a: 1 - snowK }); if (snowK > 0 && !s.res) ART.put(spI('snow'), x, y + 1, .33, { a: snowK }); if (s.res) ART.put(spI('hole'), x, y + 1, .36);
  const show = (s.res === 1 || s.res === 3) || (s.pop > 0 && phase !== 'dig'); if (show) { const bob = s.pop > 0 ? Math.sin(s.pop * 8) * 3 - 5 : 0; if (s.res !== 3) ART.glow(x, y - 7 + bob, 16, '#ffe27a', .5); acorn(x, y - 7 + bob, s.res === 3 ? .55 : 1, 1.5); if (L.ord && s.ord >= 0 && (s.res === 1 || phase === 'bury' || phase === 'jay')) { PP.box(x - 7, y - 29 + bob, 14, 12, '#24285c', K, '#7a8ad8'); PP.text(String(s.ord + 1), x + .5, y - 26 + bob, { a: 'c', c: '#fff' }); } } if (s.res === 2) { line(g, x - 4, y - 2, x + 4, y + 4, '#ff6a5a', 2); line(g, x + 4, y - 2, x - 4, y + 4, '#ff6a5a', 2); } }
const acA = art('sqac', 36, 42, c => { Q(c, 16, 0, 5, 9, K); el(c, 18, 26, 14, 15, K); el(c, 18, 26, 11, 12, '#e09a3a'); el(c, 14, 24, 4, 7, '#ffd08a'); tri(c, [[14, 36], [22, 36], [18, 42]], K); el(c, 18, 14, 17, 8, K); el(c, 18, 13, 14, 5, '#8a5434'); el(c, 14, 11, 7, 2, '#c8906a'); for (let k = 0; k < 4; k++) Q(c, 7 + k * 7, 14, 3, 2, '#5a3220'); });
function acorn(x, y, a, k = 1) { ART.put(acA, x, y, .27 * k, { a }); }
const sqrA = [0, 1, 2].map(k => art('sqr' + k, 102, 90, c => { const f = '#d8743a', l = '#ffb07a', d = '#a04a24'; [[18, 46, 13], [12, 30, 13], [18, 16, 13], [30, 12, 9]].forEach(([x, y, r]) => el(c, x, y, r + 3, r + 3, K)); [[18, 46, 13], [12, 30, 13], [18, 16, 13], [30, 12, 9]].forEach(([x, y, r]) => el(c, x, y, r, r, f)); [[14, 42, 6], [9, 28, 6], [15, 14, 7]].forEach(([x, y, r]) => el(c, x, y, r, r + 2, l)); const g9 = [[0, 6], [6, 0], [2, 2]][k]; [[36, g9[0]], [58, -g9[1]]].forEach(([x, o]) => { el(c, x + o, 80, 10, 6, K); el(c, x + o, 80, 7, 3, d); }); el(c, 46, 60, 23, 20, K); el(c, 46, 60, 20, 17, f); el(c, 54, 64, 11, 12, '#fff0d8'); el(c, 38, 50, 9, 4, l); tri(c, [[54, 28], [56, 8], [68, 22]], K); tri(c, [[58, 24], [59, 14], [65, 22]], l); el(c, 70, 36, 19, 17, K); el(c, 70, 36, 16, 14, f); el(c, 78, 42, 10, 7, '#fff0d8'); el(c, 64, 28, 7, 3, l); el(c, 74, 34, 3, 5, K); Q(c, 73, 30, 2, 2, '#fff'); el(c, 88, 38, 3, 3, K); el(c, 72, 44, 3, 2, '#ff9a8a'); const h = k === 2 ? 8 : 0; line(c, 58, 56, 72, 62 + h, K, 9); line(c, 58, 56, 71, 62 + h, d, 5); }));
function squirrel(o) { const f = o.face, dg = o.dig > 0; ART.shade(o.x, o.y + 13, 14, 3, .22); const fr = dg ? (Math.sin(clock * 30) > 0 ? 2 : 0) : o.run ? Math.floor(clock * 12) % 2 : 2; ART.put(sqrA[fr], o.x, o.y - 1 - (o.run && fr ? 1.5 : 0), .335, { flip: f < 0, rot: dg ? f * .15 : 0 }); if (o.carry && phase === 'bury' && o.dig <= 0 && queue.length) acorn(o.x + f * 13, o.y + 7, 1, 1); }
const jyA = [0, 1].map(k => art('sqj' + k, 84, 66, c => { tri(c, [[2, 30], [24, 28], [22, 40], [4, 40]], K); tri(c, [[6, 32], [24, 31], [22, 37], [7, 37]], '#2a4ab8'); el(c, 38, 36, 20, 13, K); el(c, 38, 36, 17, 10, '#4a8af8'); el(c, 42, 41, 12, 5, '#ffffff'); tri(c, [[54, 14], [50, 4], [64, 10]], K); el(c, 58, 24, 14, 13, K); el(c, 58, 24, 11, 10, '#4a8af8'); el(c, 61, 29, 7, 5, '#ffffff'); tri(c, [[68, 20], [83, 26], [68, 31]], K); tri(c, [[69, 23], [79, 26], [69, 28]], '#ffb02a'); el(c, 62, 21, 2, 3, K); tri(c, k ? [[24, 32], [48, 32], [22, 60]] : [[24, 36], [48, 36], [20, 4]], K); tri(c, k ? [[28, 34], [44, 34], [25, 54]] : [[28, 34], [44, 34], [24, 11]], '#8ab8ff'); }));
function jayDraw(o, f) { ART.put(jyA[Math.sin(clock * 24) > 0 ? 0 : 1], o.x, o.y, .4, { flip: f < 0 }); if (o.st === 'carry' || o.st === 'drop') acorn(o.x + f * 18, o.y, 1, 1.1); }
function render() {
  if (state === 'menu') return menu();
  ground();
  const items = [...lms.map(m => ({ y: m.y + 6, d: () => big(m.x, m.y, () => lmDraw({ x: 0, y: 0, t: m.t })) })), ...spots.map(s => ({ y: s.y, d: () => big(s.x, s.y, () => spotDraw({ ...s, x: 0, y: 0 })) }))];
  if (phase === 'bury' || phase === 'dig') items.push({ y: sq.y + 2, d: () => big(sq.x, sq.y, () => squirrel({ ...sq, x: 0, y: 0 })) });
  items.sort((a, b) => a.y - b.y).forEach(o => o.d());
  if (jay) { const f = (jay.st === 'out' ? (jay.x < 160 ? -1 : 1) : jay.st === 'in' ? Math.sign(jay.from.x - jay.x) || 1 : Math.sign(jay.to.x - jay.x) || 1); big(jay.x, jay.y, () => jayDraw({ ...jay, x: 0, y: 0 }, f)); }
  if (phase === 'snow' || phase === 'dig' || snowK > 0) { for (const f of flakes) { const fx = (f.x + Math.sin(clock + f.w) * 6) % W, fy = (f.y + clock * f.s) % H; if (phase === 'dig' && f.s > 18) continue; ART.puff(fx, fy, .6 + f.w * .12, '#ffffff'); } }
  PP.drawParts();
  // HUD
  ART.hud(12);
  PP.text((Lv + 1) + '. ' + L.n, 3, 3, { c: '#ffe066' });
  acorn(170, 6, 1); PP.text(found + '/' + L.a, 178, 3, { c: '#fff' });
  for (let i = 0; i < 3; i++) ART.heart(236 + i * 11, 6, i < 3 - misses, .45);
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#ffc27a' })) { state = 'menu'; return; }
  let cap = '';
  if (phase === 'bury') cap = msgT > 1.5 ? 'GET READY...' : 'WATCH CLOSELY!'; else if (phase === 'jay') cap = 'UH OH - A JAY!'; else if (phase === 'look') cap = 'REMEMBER THEM...'; else if (phase === 'snow') cap = 'SNOW IS FALLING!';
  else if (!ended) cap = L.ord ? 'DIG ACORN #' + (nextOrd + 1) : 'TAP TO DIG!';
  if (cap) PP.text(cap, 160, 16, { a: 'c', c: '#ffffff', sh: K });
  if (msgT > 0 && L.tip && phase === 'bury') { ART.panel(22, 78, 276, 24, '#24285c', '#ffd23f'); PP.text(L.tip, 160, 87, { a: 'c', c: '#fff' }); }
  if (ended && endT > .6) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(60, 42, 200, 94, '#24285c'); PP.rect(61, 43, 198, 22, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'STASH FOUND!' : 'TOO COLD TO DIG...', 160, ended === 'win' ? 47 : 50, { a: 'c', s: ended === 'win' ? 2 : 1, c: K });
    if (ended === 'win') { const st = misses === 0 ? 3 : misses === 1 ? 2 : 1; for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 70 + 6.8, i < st, 0.88); PP.text(misses ? misses + ' WRONG DIG' + (misses > 1 ? 'S' : '') : 'PERFECT MEMORY!', 160, 92, { a: 'c', c: '#f0d8b0' }); }
    else PP.text('FOUND ' + found + ' OF ' + L.a + ' ACORNS', 160, 74, { a: 'c', c: '#f0d8b0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#8ad4ff' })) start(Lv);
    if (PP.button('MAP', 132, 108, 56, 20, { fill: '#ffc27a' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < LVS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#8ae06a' })) start(Lv + 1);
  }
}
function menu() {
  clock += 1 / 60; snowK = 0; ground();
  ART.title(['SQUIRREL STASH'], 14, ['#ffd23f'], clock, 2.5);
  for (let i = 0; i < LVS.length; i++) { const c = i % 6, r = Math.floor(i / 6), x = 14 + c * 50, y = 50 + r * 44, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 46, 38, { fill: op ? (LVS[i].ord ? '#ffc27a' : '#ffc27a') : '#4a4a42', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 23, y + 4, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) ART.star(x + 13 + j * 10, y + 26 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 23, y + 16, { a: 'c', c: '#8a8a7a' }); }
  const t = clock % 6, mx = 20 + ((t / 6) * 360) % 360 - 20;
  big(mx, 150, () => squirrel({ x: 0, y: 0, face: 1, run: 1, dig: 0 }));
  acorn(296, 158, 1, 1.8); acorn(282, 162, 1, 1.5);
}
PP.loop(update, render);
