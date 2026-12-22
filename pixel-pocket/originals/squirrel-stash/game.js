/* Squirrel Stash - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#5a8a3a');
const g = PP.x, K = '#000';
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
function big(x, y, fn) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2); fn(); g.restore(); }
function ground() {
  // sky and far trees
  const wint = snowK;
  const sky = g.createLinearGradient(0, 12, 0, 40); sky.addColorStop(0, wint > .5 ? '#a8b8d0' : '#f0c88a'); sky.addColorStop(1, wint > .5 ? '#d8e0ec' : '#f8e0b0'); g.fillStyle = sky; g.fillRect(0, 12, W, 28);
  for (let i = 0; i < 18; i++) { const x = i * 19 - 6, h = 12 + (i * 7) % 9; const c = wint > .5 ? '#7a8a9a' : ['#c86a2a', '#d8a03a', '#a84a2a', '#8a6a3a'][i % 4]; PP.rect(x + 7, 38 - 4, 3, 6, wint > .5 ? '#5a5a6a' : '#5a3a2a'); g.fillStyle = c; g.fillRect(x, 36 - h, 17, h - 2); g.fillRect(x + 2, 34 - h, 13, 3); if (wint > .5) { PP.rect(x + 2, 34 - h, 13, 2, '#fff'); PP.rect(x, 36 - h, 4, 1, '#fff'); } }
  // meadow
  PP.rect(0, 38, W, H - 38, '#6a9a3a');
  for (let y = 40; y < H; y += 6) for (let x = (y * 7) % 11; x < W; x += 11) PP.rect(x, y, 1, 2, '#5a8a32');
  for (const t of tufts) { const c = t.k === 0 ? '#4a7a2a' : t.k === 1 ? '#7aaa4a' : '#5a8a32'; PP.rect(t.x, t.y, 1, 2, c); PP.rect(t.x + 2, t.y - 1, 1, 3, c); PP.rect(t.x + 4, t.y, 1, 2, c); }
  for (const l of leaves) { PP.rect(Math.round(l.x), Math.round(l.y), 2, 2, l.c); PP.rect(Math.round(l.x) + 2, Math.round(l.y) + 1, 1, 1, l.c); }
  if (snowK > 0) { g.globalAlpha = snowK; PP.rect(0, 38, W, H - 38, '#eef4fc'); for (let y = 42; y < H; y += 9) for (let x = (y * 5) % 17; x < W; x += 17) PP.rect(x, y, 6, 1, '#d8e4f4'); g.globalAlpha = 1; }
}
function lmDraw(m) {
  const x = m.x, y = m.y, sn = snowK > .5;
  PP.rect(x - 6, y + 5, 13, 2, 'rgba(0,0,0,.18)');
  if (m.t === 'rock') { PP.rect(x - 6, y - 2, 12, 7, '#7a7a82'); PP.rect(x - 4, y - 4, 8, 3, '#8a8a92'); PP.rect(x - 3, y - 3, 3, 2, '#a8a8b0'); if (sn) PP.rect(x - 4, y - 5, 8, 2, '#fff'); }
  else if (m.t === 'bush') { PP.rect(x - 7, y - 4, 14, 9, sn ? '#4a6a4a' : '#3a7a2a'); PP.rect(x - 5, y - 7, 10, 4, sn ? '#5a7a5a' : '#4a8a32'); PP.rect(x - 3, y - 3, 2, 2, '#c82a3a'); PP.rect(x + 2, y, 2, 2, '#c82a3a'); if (sn) { PP.rect(x - 5, y - 8, 10, 2, '#fff'); PP.rect(x - 7, y - 5, 4, 1, '#fff'); } }
  else if (m.t === 'stump') { PP.rect(x - 5, y - 4, 10, 9, '#7a5030'); PP.rect(x - 5, y - 5, 10, 2, sn ? '#fff' : '#c8a070'); PP.rect(x - 2, y - 5, 4, 1, sn ? '#fff' : '#a87a4a'); PP.rect(x - 7, y + 3, 3, 2, '#6a4020'); }
  else if (m.t === 'mush') { PP.rect(x - 1, y - 1, 3, 6, '#f0e8d8'); PP.rect(x - 5, y - 5, 11, 4, '#d83a2a'); PP.rect(x - 3, y - 6, 7, 1, '#d83a2a'); PP.rect(x - 3, y - 4, 2, 1, '#fff'); PP.rect(x + 2, y - 3, 1, 1, '#fff'); if (sn) PP.rect(x - 3, y - 7, 7, 2, '#fff'); }
  else if (m.t === 'log') { PP.rect(x - 9, y, 18, 5, '#8a5a32'); PP.rect(x - 9, y, 18, 1, '#a87a4a'); PP.rect(x + 7, y, 3, 5, '#c8a070'); PP.rect(x + 8, y + 2, 1, 1, '#8a5a32'); if (sn) PP.rect(x - 8, y - 1, 15, 2, '#fff'); }
  else if (m.t === 'flower') { for (const [ox, oy, c] of [[-4, 0, '#ffd23f'], [0, -3, '#ff8ac8'], [4, 1, '#b88aff']]) { PP.rect(x + ox, y + oy + 2, 1, 4, '#3a7a2a'); PP.rect(x + ox - 1, y + oy, 3, 3, sn ? '#e8eef8' : c); } }
}
function spotDraw(s) {
  const x = s.x, y = s.y;
  if (snowK < 1) { g.globalAlpha = 1 - snowK;
    if (s.mound) { PP.rect(x - 5, y - 1, 10, 4, '#7a4a2a'); PP.rect(x - 3, y - 3, 6, 2, '#8a5a32'); PP.rect(x - 2, y - 3, 2, 1, '#a87a4a'); }
    else if (s.dug) { PP.rect(x - 5, y, 10, 3, '#8a5a32'); PP.rect(x - 2, y + 1, 4, 1, '#5a3a1a'); }
    else { PP.rect(x - 4, y, 8, 3, '#5a8a32'); PP.rect(x - 2, y + 1, 4, 1, '#4a7a2a'); }
    g.globalAlpha = 1; }
  if (snowK > 0 && !s.res) { g.globalAlpha = snowK; PP.rect(x - 6, y - 1, 12, 5, '#dde8f6'); PP.rect(x - 4, y - 3, 8, 2, '#f4f8ff'); PP.rect(x - 6, y + 3, 12, 1, '#b8c8e0'); g.globalAlpha = 1; }
  if (s.res) { PP.rect(x - 6, y - 1, 12, 5, '#7a5a3a'); PP.rect(x - 4, y, 8, 3, '#4a2a1a'); PP.rect(x - 6, y - 2, 12, 1, '#fff'); }
  const showAcorn = (s.res === 1 || s.res === 3) || (s.pop > 0 && phase !== 'dig');
  if (showAcorn) { const bob = s.pop > 0 ? Math.round(Math.sin(s.pop * 8) * 1.5) - 2 : 0; acorn(x, y - 3 + bob, s.res === 3 ? .55 : 1); if (L.ord && s.ord >= 0 && (s.res === 1 || phase === 'bury' || phase === 'jay')) PP.text(String(s.ord + 1), x, y - 16 + bob, { a: 'c', c: '#fff', sh: K }); }
  if (s.res === 2) { PP.rect(x - 3, y - 1, 1, 1, '#c84a3a'); PP.rect(x - 2, y, 1, 1, '#c84a3a'); PP.rect(x + 2, y - 1, 1, 1, '#c84a3a'); PP.rect(x + 1, y, 1, 1, '#c84a3a'); PP.rect(x, y + 1, 1, 1, '#c84a3a'); }
}
function acorn(x, y, a) { g.globalAlpha = a; PP.rect(x - 3, y - 1, 6, 5, '#c8882a'); PP.rect(x - 2, y + 4, 4, 1, '#a86a1a'); PP.rect(x - 4, y - 3, 8, 3, '#7a4a1a'); PP.rect(x - 3, y - 4, 6, 1, '#8a5a2a'); PP.rect(x, y - 6, 1, 2, '#5a3a1a'); PP.rect(x - 2, y, 1, 2, '#e8b05a'); g.globalAlpha = 1; }
function squirrel(o) {
  const x = Math.round(o.x), y = Math.round(o.y), f = o.face, leg = o.run ? Math.round(Math.sin(clock * 30)) : 0, dg = o.dig > 0 ? Math.round(Math.sin(clock * 40)) : 0;
  const R = (dx, dy, w, h, c) => PP.rect(f > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  PP.rect(x - 6, y + 6, 12, 2, 'rgba(0,0,0,.2)');
  // tail
  R(-10, -10, 5, 12, '#a8582a'); R(-12, -12, 5, 6, '#b8683a'); R(-11, -13, 3, 2, '#c8784a'); R(-8, -2, 4, 4, '#a8582a');
  // body
  R(-5, -3 + dg, 9, 7, '#b8683a'); R(-3, 0 + dg, 5, 4, '#e8c8a0');
  // head
  R(2, -7 + dg * 2, 6, 6, '#b8683a'); R(3, -9 + dg * 2, 2, 2, '#a8582a'); R(6, -4 + dg * 2, 3, 2, '#c8784a'); R(5, -6 + dg * 2, 1, 1, K); R(8, -4 + dg * 2, 1, 1, '#3a2a1a');
  // legs
  R(-4 + leg, 4, 2, 2, '#8a482a'); R(2 - leg, 4, 2, 2, '#8a482a');
  if (o.carry && phase === 'bury' && o.dig <= 0 && queue.length) { R(7, -2, 3, 3, '#c8882a'); R(7, -3, 3, 1, '#7a4a1a'); }
}
function jayDraw(o, f) {
  const x = Math.round(o.x), y = Math.round(o.y), fl = Math.sin(clock * 30) > 0;
  const R = (dx, dy, w, h, c) => PP.rect(f > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  R(-6, -2, 10, 5, '#3a6ad8'); R(-9, -1, 4, 2, '#2a4a9a'); R(3, -5, 5, 5, '#3a6ad8'); R(4, -7, 2, 2, '#2a4a9a'); R(5, -2, 3, 2, '#e8eef8'); R(8, -3, 3, 1, '#2a2a2a'); R(6, -4, 1, 1, K);
  if (fl) R(-4, -7, 6, 4, '#5a8ae8'); else R(-4, 2, 6, 3, '#5a8ae8');
  if (o.st === 'carry' || o.st === 'drop') R(9, -1, 3, 3, '#c8882a');
}
function render() {
  if (state === 'menu') return menu();
  ground();
  const items = [...lms.map(m => ({ y: m.y + 6, d: () => big(m.x, m.y, () => lmDraw({ x: 0, y: 0, t: m.t })) })), ...spots.map(s => ({ y: s.y, d: () => big(s.x, s.y, () => spotDraw({ ...s, x: 0, y: 0 })) }))];
  if (phase === 'bury' || phase === 'dig') items.push({ y: sq.y + 2, d: () => big(sq.x, sq.y, () => squirrel({ ...sq, x: 0, y: 0 })) });
  items.sort((a, b) => a.y - b.y).forEach(o => o.d());
  if (jay) { const f = (jay.st === 'out' ? (jay.x < 160 ? -1 : 1) : jay.st === 'in' ? Math.sign(jay.from.x - jay.x) || 1 : Math.sign(jay.to.x - jay.x) || 1); big(jay.x, jay.y, () => jayDraw({ ...jay, x: 0, y: 0 }, f)); }
  if (phase === 'snow' || phase === 'dig' || snowK > 0) { g.fillStyle = '#fff'; for (const f of flakes) { const fx = (f.x + Math.sin(clock + f.w) * 6) % W, fy = (f.y + clock * f.s) % H; if (phase === 'dig' && f.s > 18) continue; g.fillRect(Math.round(fx), Math.round(fy), 1, 1); } }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 12, 'rgba(40,24,10,.85)');
  PP.text((Lv + 1) + '. ' + L.n, 3, 3, { c: '#ffe066' });
  acorn(170, 6, 1); PP.text(found + '/' + L.a, 178, 3, { c: '#fff' });
  for (let i = 0; i < 3; i++) { const c = i < 3 - misses ? '#ff5a6a' : '#4a3a3a', x = 232 + i * 11; PP.rect(x, 3, 3, 2, c); PP.rect(x + 4, 3, 3, 2, c); PP.rect(x, 5, 7, 2, c); PP.rect(x + 1, 7, 5, 1, c); PP.rect(x + 2, 8, 3, 1, c); PP.rect(x + 3, 9, 1, 1, c); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#5a3a2a' })) { state = 'menu'; return; }
  let cap = '';
  if (phase === 'bury') cap = msgT > 1.5 ? 'GET READY...' : 'WATCH CLOSELY!'; else if (phase === 'jay') cap = 'UH OH - A JAY!'; else if (phase === 'look') cap = 'REMEMBER THEM...'; else if (phase === 'snow') cap = 'SNOW IS FALLING!';
  else if (!ended) cap = L.ord ? 'DIG ACORN #' + (nextOrd + 1) : 'TAP TO DIG!';
  if (cap) PP.text(cap, 160, 16, { a: 'c', c: phase === 'dig' ? '#2a3a5a' : '#fff', sh: phase === 'dig' ? null : '#3a2a1a' });
  if (msgT > 0 && L.tip && phase === 'bury') { PP.box(30, 80, 260, 20, 'rgba(40,24,10,.92)', '#ffe066'); PP.text(L.tip, 160, 87, { a: 'c', c: '#fff' }); }
  if (ended && endT > .6) {
    PP.box(60, 44, 200, 92, 'rgba(40,24,10,.94)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'STASH FOUND!' : 'TOO COLD TO DIG...', 160, 52, { a: 'c', s: ended === 'win' ? 2 : 1, c: '#fff', sh: K });
    if (ended === 'win') { const st = misses === 0 ? 3 : misses === 1 ? 2 : 1; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 70, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#4a3a3a', sh: K }); PP.text(misses ? misses + ' WRONG DIG' + (misses > 1 ? 'S' : '') : 'PERFECT MEMORY!', 160, 92, { a: 'c', c: '#f0d8b0' }); }
    else PP.text('FOUND ' + found + ' OF ' + L.a + ' ACORNS', 160, 74, { a: 'c', c: '#f0d8b0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#4a6a8a' })) start(Lv);
    if (PP.button('MAP', 132, 108, 56, 20, { fill: '#6a4a3a' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < LVS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#3a9a4a' })) start(Lv + 1);
  }
}
function menu() {
  clock += 1 / 60; snowK = 0; ground();
  PP.text('SQUIRREL STASH', 160, 16, { a: 'c', s: 3, c: '#ffe066', sh: '#5a2a0a' });
  for (let i = 0; i < LVS.length; i++) { const c = i % 6, r = Math.floor(i / 6), x = 14 + c * 50, y = 50 + r * 44, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 46, 38, { fill: op ? (LVS[i].ord ? '#8a5a2a' : '#6a4a2a') : '#4a4a42', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 23, y + 4, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) PP.text('★', x + 13 + j * 10, y + 26, { a: 'c', c: j < st ? '#ffd23f' : '#3a2a1a' }); }
    else PP.text('LOCKED', x + 23, y + 16, { a: 'c', c: '#8a8a7a' }); }
  const t = clock % 6, mx = 20 + ((t / 6) * 360) % 360 - 20;
  big(mx, 150, () => squirrel({ x: 0, y: 0, face: 1, run: 1, dig: 0 }));
  big(296, 156, () => { acorn(0, 0, 1); acorn(-8, 2, 1); });
}
PP.loop(update, render);
