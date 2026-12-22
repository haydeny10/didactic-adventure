/* Shadow Shapes - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1a0f0c');
let S = PP.load('shadow-shapes', { open: 1, stars: {}, best: {}, tut: 0 });
const save = () => PP.save('shadow-shapes', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const LV = [
  ['FISH', 'swims away', 3, 4, [
    '....###.....',
    '..######...#',
    '.########.##',
    '##.#########',
    '.##########.',
    '..#######.##',
    '....###....#']],
  ['BIRD', 'sings a song', 3, 4, [
    '....###.....',
    '...#####....',
    '..##.####...',
    '######.###..',
    '...#######..',
    '...########.',
    '...#########',
    '....########',
    '.....######.',
    '......#.#...',
    '.....##.##..']],
  ['SNAIL', 'slides along', 4, 5, [
    '..#######....',
    '.#########...',
    '##.......##..',
    '##.#####.##..',
    '##.#...#.##..',
    '##.#.#.#.##.#',
    '##.#.###.##.#',
    '.#.#.....#..#',
    '..###########',
    '#############']],
  ['CAT', 'licks a paw', 4, 5, [
    '.#...#......',
    '.##.##......',
    '.#####......',
    '##.#.##.....',
    '.#####......',
    '..###.......',
    '.#####...##.',
    '#######...#.',
    '#######...#.',
    '###########.',
    '.#######....',
    '.##..###....']],
  ['TURTLE', 'plods on', 4, 5, [
    '....######......',
    '..##########....',
    '.############.##',
    '.##############.',
    '##############..',
    '.##.......##....',
    '.##.......##....']],
  ['DUCK', 'paddles by', 4, 5, [
    '..###.......',
    '.#####......',
    '##.###......',
    '.####.......',
    '..###.......',
    '..####...##.',
    '.##########.',
    '############',
    '############',
    '.##########.',
    '..########..']],
  ['DEER', 'leaps away', 4, 5, [
    '#...#.........',
    '##.##.........',
    '.###..........',
    '..###.........',
    '.####.........',
    '..###.........',
    '..###.........',
    '..###########.',
    '..############',
    '...##########.',
    '...##.....##..',
    '...##.....##..',
    '...#......#...']],
  ['RABBIT', 'hops off', 4, 5, [
    '..#.#.......',
    '..#.#.......',
    '..#.#.......',
    '..###.......',
    '.#####......',
    '.#.###......',
    '#######.....',
    '..######....',
    '..#######...',
    '.#########..',
    '.##########.',
    '.##########.',
    '..#######...',
    '.###..###...']],
  ['DINO', 'stomps off', 5, 6, [
    '.........###.',
    '........##.##',
    '........####.',
    '........##...',
    '........##...',
    '...######....',
    '.#########...',
    '##########...',
    '#.#########..',
    '..##..##.....',
    '..##..##.....']],
  ['WHALE', 'spouts', 5, 6, [
    '....#.#.......',
    '....###.......',
    '.....#...##.##',
    '...#####..###.',
    '.############.',
    '##.########...',
    '#############.',
    '.############.',
    '..##########..',
    '....######....']],
  ['OWL', 'hoots', 5, 6, [
    '.#.......#..',
    '.##.....##..',
    '.#########..',
    '##.#####.##.',
    '##.#####.##.',
    '.####.####..',
    '.#########..',
    '##########..',
    '##########..',
    '.########...',
    '..#.##.#....',
    '############']],
  ['ELEPHANT', 'trumpets', 4, 6, [
    '....#####.....',
    '..#########...',
    '.###########..',
    '##.##########.',
    '##############',
    '###.##########',
    '##..##########',
    '##..##########',
    '#...###..##..#',
    '##..###..###..',
    '.#..###..###..']]];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const PAL = ['#e8a04a', '#6fb7d9', '#e86a6a', '#8fd16a', '#c58ae0', '#f2d45c', '#5ad1b0', '#f29ac0', '#9aa8f0', '#e0b890'];
function partition(rows, lo, hi, seed) {
  const r = rng(seed), all = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') all.push(x + ',' + y); }));
  const key = (x, y) => x + ',' + y, xy = k => k.split(',').map(Number);
  for (let at = 0; at < 4000; at++) {
    const free = new Set(all), pieces = []; let ok = true;
    const deg = k => { const [x, y] = xy(k); return N4.filter(([dx, dy]) => free.has(key(x + dx, y + dy))).length; };
    while (free.size && ok) {
      let best = 9, cand = [];
      for (const k of free) { const d = deg(k); if (d < best) { best = d; cand = [k]; } else if (d === best) cand.push(k); }
      const st = cand[Math.floor(r() * cand.length)], reg = [st]; free.delete(st);
      const tgt = lo + Math.floor(r() * (hi - lo + 1));
      while (reg.length < tgt) {
        const fr = new Set(); for (const k of reg) { const [x, y] = xy(k); for (const [dx, dy] of N4) { const n = key(x + dx, y + dy); if (free.has(n)) fr.add(n); } }
        if (!fr.size) break; const fa = [...fr]; fa.sort((a, b) => deg(a) - deg(b) + (r() - .5) * 1.5);
        reg.push(fa[0]); free.delete(fa[0]);
      }
      if (reg.length < lo) { ok = false; break; }
      const seen = new Set();
      for (const k of free) { if (seen.has(k)) continue; let c = 0; const q = [k]; seen.add(k); while (q.length) { const [x, y] = xy(q.pop()); c++; for (const [dx, dy] of N4) { const n = key(x + dx, y + dy); if (free.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } } if (c < lo) { ok = false; break; } }
      pieces.push(reg.map(xy));
    }
    if (ok) return pieces;
  }
  return null;
}
const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]); };
const rotCW = cs => { const h = Math.max(...cs.map(c => c[1])); return norm(cs.map(([x, y]) => [h - y, x])); };
const dims = cs => [Math.max(...cs.map(c => c[0])) + 1, Math.max(...cs.map(c => c[1])) + 1];

let state = 'menu', L = 0, lv, pieces, CS, BX, BY, GW, GH, inShape, occ, drag = null, hints = 0, tm = 0, wt = 0, sil = null, TS = 6, tut = false, flick = 0, done = false, menuPage = 0;
const TX = 194, TY = 22, TW = 120, TH = 172;

function start(i) {
  L = i; const [name, verb, lo, hi, rows] = LV[i];
  const sol = partition(rows, lo, hi, i * 977 + 5);
  GH = rows.length; GW = Math.max(...rows.map(r => r.length));
  CS = Math.min(14, Math.floor(168 / GW), Math.floor(170 / GH));
  BX = 12 + Math.floor((168 - GW * CS) / 2); BY = 22 + Math.floor((170 - GH * CS) / 2);
  inShape = rows.map(r => [...r.padEnd(GW, '.')].map(c => c === '#'));
  const r = rng(i * 31 + 7);
  pieces = sol.map((cs, id) => {
    const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1]));
    let c = norm(cs); const solC = c; const turns = 1 + Math.floor(r() * 3);
    for (let k = 0; k < turns; k++) c = rotCW(c);
    return { id, cells: c, solC, sx: mx, sy: my, st: 'tray', gx: 0, gy: 0, px: TX + 40, py: H + 20, tx: 0, ty: 0, col: PAL[id % PAL.length] };
  });
  // shuffle tray order
  const ord = pieces.map((p, k) => k); for (let k = ord.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [ord[k], ord[j]] = [ord[j], ord[k]]; }
  ord.forEach((k, n) => pieces[k].ord = n);
  hints = 0; tm = 0; wt = 0; done = false; drag = null; sil = null; PP.parts.length = 0;
  rebuildOcc(); layoutTray(true); state = 'play'; tut = i === 0 && !S.tut;
}
function rebuildOcc() { occ = inShape.map(r => r.map(() => null)); for (const p of pieces) if (p.st === 'board') for (const [x, y] of p.cells) occ[p.gy + y][p.gx + x] = p; }
function fits(p, gx, gy, cells) { cells = cells || p.cells; for (const [x, y] of cells) { const X = gx + x, Y = gy + y; if (Y < 0 || Y >= GH || X < 0 || X >= GW || !inShape[Y][X]) return false; const o = occ[Y][X]; if (o && o !== p) return false; } return true; }
function layoutTray(snap) {
  const tr = pieces.filter(p => p.st === 'tray').sort((a, b) => a.ord - b.ord);
  for (TS = 9; TS >= 3; TS--) {
    let x = 0, y = 0, rh = 0, ok = true;
    for (const p of tr) { const [w, h] = dims(p.cells), pw = w * TS + 5, ph = h * TS + 5; if (x + pw > TW && x > 0) { x = 0; y += rh; rh = 0; } p.tx = TX + x + 3; p.ty = TY + y + 3; x += pw; rh = Math.max(rh, ph); }
    if (y + rh <= TH) break;
  }
  if (snap) for (const p of tr) { p.px = p.tx; p.py = p.ty; }
}
function scaleOf(p) { return p.st === 'tray' ? TS : CS; }
function pieceAt(x, y) {
  const gx = Math.floor((x - BX) / CS), gy = Math.floor((y - BY) / CS);
  if (gy >= 0 && gy < GH && gx >= 0 && gx < GW && occ[gy][gx]) return occ[gy][gx];
  const tr = pieces.filter(p => p.st === 'tray');
  for (let k = tr.length - 1; k >= 0; k--) { const p = tr[k]; for (const [cx, cy] of p.cells) if (x >= p.px + cx * TS - 1 && x < p.px + (cx + 1) * TS + 1 && y >= p.py + cy * TS - 1 && y < p.py + (cy + 1) * TS + 1) return p; }
  return null;
}
function toTray(p) { p.st = 'tray'; rebuildOcc(); layoutTray(); }
function place(p, gx, gy) { p.st = 'board'; p.gx = gx; p.gy = gy; rebuildOcc(); layoutTray(); PP.sfx('click'); for (const [x, y] of p.cells) PP.burst(BX + (gx + x + .5) * CS, BY + (gy + y + .5) * CS, 2, ['#ffe9b8', '#d9a861'], 30, .4, 0); checkWin(); }
function rotatePiece(p, ax, ay) {
  const old = p.cells, nc = rotCW(old); PP.sfx('tick');
  if (p.st !== 'board') { p.cells = nc; if (p.st === 'tray') layoutTray(); return; }
  // keep the tapped cell roughly in place
  const lx = Math.floor((ax - BX) / CS) - p.gx, ly = Math.floor((ay - BY) / CS) - p.gy;
  const h = Math.max(...old.map(c => c[1])), rx = h - ly, ry = lx;
  const tries = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  const ox = Math.min(...old.map(([x, y]) => h - y)), oy = Math.min(...old.map(([x]) => x));
  const bx = p.gx + lx - (rx - ox), by = p.gy + ly - (ry - oy);
  for (const [dx, dy] of tries) if (fits(p, bx + dx, by + dy, nc)) { p.cells = nc; p.gx = bx + dx; p.gy = by + dy; rebuildOcc(); return; }
  p.cells = nc; toTray(p);
}
function hint() {
  const wrong = pieces.filter(p => !(p.st === 'board' && p.gx === p.sx && p.gy === p.sy && same(p.cells, p.solC)));
  if (!wrong.length) return; const p = wrong.sort((a, b) => a.id - b.id)[0];
  for (const [x, y] of p.solC) { const o = occ[p.sy + y][p.sx + x]; if (o && o !== p) o.st = 'tray'; }
  p.cells = p.solC.map(c => c.slice()); hints++; PP.sfx('power');
  if (p.st === 'tray') { p.px = p.px; }
  place(p, p.sx, p.sy);
}
function same(a, b) { if (a.length !== b.length) return false; const k = c => c.map(q => q.join(',')).sort().join(';'); return k(a) === k(b); }
function checkWin() {
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (inShape[y][x] && !occ[y][x]) return;
  done = true; state = 'win'; wt = 0; PP.sfx('win');
  const st = hints === 0 ? 3 : hints === 1 ? 2 : 1, k = 'l' + L;
  S.stars[k] = Math.max(S.stars[k] || 0, st); if (!S.best[k] || tm < S.best[k]) S.best[k] = Math.floor(tm);
  S.open = Math.max(S.open, Math.min(LV.length, L + 2)); save();
  sil = document.createElement('canvas'); sil.width = GW * CS; sil.height = GH * CS; const c = sil.getContext('2d'); c.fillStyle = '#20140e';
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (inShape[y][x]) c.fillRect(x * CS, y * CS, CS, CS);
}

PP.loop(update, render);
const MUS_G = PP.genSong('shadow-shapes', true);
function update(dt) { PP.playSong(MUS_G);
  flick += dt;
  if (state === 'menu') return menuUpd();
  if (state === 'play' || state === 'win') for (const p of pieces) if (p.st === 'tray' && p !== (drag && drag.p)) { p.px += (p.tx - p.px) * Math.min(1, dt * 12); p.py += (p.ty - p.py) * Math.min(1, dt * 12); }
  if (state === 'win') { wt += dt; return; }
  if (tut) { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { tut = false; S.tut = 1; save(); } return; }
  tm += dt;
  const P = PP.ptr;
  if (P.hit && !drag) {
    const p = pieceAt(P.x, P.y);
    if (p) { const sc = scaleOf(p), ox = p.st === 'board' ? BX + p.gx * CS : p.px, oy = p.st === 'board' ? BY + p.gy * CS : p.py; drag = { p, sx: P.x, sy: P.y, gx: (P.x - ox) / sc, gy: (P.y - oy) / sc, moved: false, from: p.st }; }
  }
  if (drag) {
    const p = drag.p;
    if (!drag.moved && Math.hypot(P.x - drag.sx, P.y - drag.sy) > 3) { drag.moved = true; if (p.st === 'board') { p.st = 'drag'; rebuildOcc(); } p.st = 'drag'; layoutTray(); PP.sfx('pop'); }
    if (drag.moved) {
      if (PP.hit('KeyR', 'Space')) { const [w] = dims(p.cells); const h = Math.max(...p.cells.map(c => c[1])); const ngx = h + 1 - drag.gy, ngy = drag.gx; p.cells = rotCW(p.cells); drag.gx = ngx; drag.gy = ngy; PP.sfx('tick'); }
      p.px = P.x - drag.gx * CS; p.py = P.y - drag.gy * CS;
    }
    if (P.up || !P.down) {
      if (!drag.moved) rotatePiece(p, P.x, P.y);
      else {
        const gx = Math.round((p.px - BX) / CS), gy = Math.round((p.py - BY) / CS);
        if (fits(p, gx, gy)) place(p, gx, gy); else { toTray(p); PP.sfx('hit'); }
      }
      drag = null;
    }
  }
  if (PP.hit('KeyH')) hint();
}
function menuUpd() {}

function render() {
  if (state === 'menu') return renderMenu();
  const g = PP.x;
  // theatre backdrop
  PP.rect(0, 0, W, H, '#1a0f0c');
  // stage frame
  PP.rect(2, 16, 188, 182, '#3a1010');
  const fl = Math.sin(flick * 9) * 1.5 + Math.sin(flick * 23) * .8;
  const gr = g.createRadialGradient(96, 100, 10, 96, 100, 130 + fl * 3);
  gr.addColorStop(0, '#fff1c8'); gr.addColorStop(.6, '#f0cf8e'); gr.addColorStop(1, '#b8844a');
  g.fillStyle = gr; g.fillRect(6, 20, 180, 174);
  // curtains
  for (let i = 0; i < 4; i++) { PP.rect(2 + i * 2, 16, 2, 182, i % 2 ? '#7a1a1a' : '#a62a2a'); PP.rect(184 + i * 2 - 2, 16, 2, 182, i % 2 ? '#a62a2a' : '#7a1a1a'); }
  for (let x = 2; x < 190; x += 6) { PP.rect(x, 16, 6, 4, '#a62a2a'); PP.rect(x + 1, 20, 4, 2, '#7a1a1a'); }
  // target shadow
  const showSeams = state === 'win' ? Math.max(0, 1 - wt * 1.5) : 1;
  if (!(state === 'win' && wt > .6)) {
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (inShape[y][x] && !occ[y][x]) {
      PP.rect(BX + x * CS, BY + y * CS, CS, CS, 'rgba(90,56,30,.28)');
      PP.rect(BX + x * CS + (CS >> 1), BY + y * CS + (CS >> 1), 1, 1, 'rgba(90,56,30,.5)');
    }
    for (const p of pieces) if (p.st === 'board') shadowPiece(p, BX + p.gx * CS, BY + p.gy * CS, CS, showSeams);
  }
  if (state === 'win' && wt > .6) {
    const t = wt - .6, bob = Math.abs(Math.sin(t * 5)) * -6 * Math.min(1, t), slide = t > 2.2 ? (t - 2.2) * 60 : 0;
    g.save(); g.beginPath(); g.rect(6, 20, 180, 174); g.clip(); g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 3) * 1.2);
    const sq = 1 + Math.sin(t * 10) * .03;
    g.drawImage(sil, BX + slide, BY + bob + GH * CS * (1 - sq), GW * CS, GH * CS * sq); g.restore();
  }
  // candle
  const cx = 96, cy = 196; PP.rect(cx - 3, cy - 8, 6, 8, '#f2e6c8'); PP.rect(cx - 1, cy - 12 - (fl > 0 ? 1 : 0), 2, 4, '#ffd23f'); PP.rect(cx, cy - 13, 1, 2, '#fff7d0');
  // table + tray
  PP.rect(190, 16, 130, 184, '#5a3a24');
  for (let y = 26; y < H; y += 22) PP.rect(190, y, 130, 1, '#4a2e1c');
  for (let y = 16; y < H; y += 22) PP.rect(240 + (y % 44 ? 30 : 0), y, 1, 22, '#4a2e1c');
  PP.rect(190, 16, 2, 184, '#2a1810');
  for (const p of pieces) if (p.st === 'tray') cardPiece(p, p.px, p.py, TS);
  // HUD
  PP.rect(0, 0, W, 16, '#120a08'); PP.rect(0, 15, W, 1, '#3a2418');
  PP.text('SHADOW ' + (L + 1), 6, 5, { c: '#ffd9a0' });
  PP.text(PP.fmtTime(tm), 96, 5, { c: '#c9a070', a: 'c' });
  const left = pieces.filter(p => p.st !== 'board').length;
  PP.text(left + ' LEFT', 150, 5, { c: '#c9a070', a: 'c' });
  if (state === 'play' && !tut) {
    if (PP.button('HINT', 196, 2, 36, 12, { fill: '#6a4a8a' })) hint();
    if (PP.button('RESET', 236, 2, 40, 12, { fill: '#8a6a3a' })) { for (const p of pieces) p.st = 'tray'; rebuildOcc(); layoutTray(); PP.sfx('pop'); }
    if (PP.button('MENU', 280, 2, 36, 12, { fill: '#5a3a3a' })) { state = 'menu'; drag = null; }
  }
  // drag ghost + piece
  if (drag && drag.moved) {
    const p = drag.p, gx = Math.round((p.px - BX) / CS), gy = Math.round((p.py - BY) / CS);
    if (fits(p, gx, gy)) for (const [x, y] of p.cells) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(BX + (gx + x) * CS, BY + (gy + y) * CS, CS, CS); }
    cardPiece(p, p.px, p.py - 2, CS, true);
  }
  PP.drawParts();
  if (tut) tutorial();
  if (state === 'win') winPanel();
}
function edges(p, x0, y0, sc, col) {
  const set = new Set(p.cells.map(c => c.join(',')));
  for (const [x, y] of p.cells) {
    const X = x0 + x * sc, Y = y0 + y * sc;
    if (!set.has(x + ',' + (y - 1))) PP.rect(X, Y, sc, 1, col);
    if (!set.has(x + ',' + (y + 1))) PP.rect(X, Y + sc - 1, sc, 1, col);
    if (!set.has((x - 1) + ',' + y)) PP.rect(X, Y, 1, sc, col);
    if (!set.has((x + 1) + ',' + y)) PP.rect(X + sc - 1, Y, 1, sc, col);
  }
}
function shadowPiece(p, x0, y0, sc, seam) {
  for (const [x, y] of p.cells) PP.rect(x0 + x * sc, y0 + y * sc, sc, sc, '#2a1a12');
  if (seam > 0) { PP.x.globalAlpha = seam; edges(p, x0, y0, sc, '#6a4830'); PP.x.globalAlpha = 1; }
}
function cardPiece(p, x0, y0, sc, lifted) {
  if (lifted) for (const [x, y] of p.cells) PP.rect(x0 + x * sc + 3, y0 + y * sc + 4, sc, sc, 'rgba(0,0,0,.3)');
  for (const [x, y] of p.cells) { PP.rect(x0 + x * sc, y0 + y * sc, sc, sc, p.col); if (sc >= 5) PP.rect(x0 + x * sc + 1, y0 + y * sc + 1, sc - 2, 1, 'rgba(255,255,255,.35)'); }
  edges(p, x0, y0, sc, '#2a1810');
}
function tutorial() {
  PP.x.fillStyle = 'rgba(0,0,0,.6)'; PP.x.fillRect(0, 0, W, H);
  PP.box(40, 40, 240, 120, '#3a2418', '#000', '#5a3a24');
  PP.text('SHADOW THEATRE', 160, 50, { a: 'c', c: '#ffd9a0', s: 2 });
  const L1 = ['DRAG THE CUT-OUT PIECES FROM', 'THE TABLE ONTO THE SHADOW.', '', 'TAP A PIECE TO TURN IT.', '(OR PRESS R WHILE DRAGGING)', '', 'FILL THE WHOLE SHADOW TO', 'BRING THE PUPPET TO LIFE!'];
  L1.forEach((s, i) => PP.text(s, 160, 72 + i * 9, { a: 'c', c: '#f2e6c8' }));
  PP.text('TAP TO START', 160, 148, { a: 'c', c: Math.sin(flick * 5) > 0 ? '#ffd23f' : '#c9a070' });
}
function winPanel() {
  const [name, verb] = LV[L];
  if (wt > .8) PP.text('THE ' + name + ' ' + verb.toUpperCase() + '!', 96, 30, { a: 'c', c: '#3a2418' });
  if (wt < 2.6) return;
  PP.x.fillStyle = 'rgba(0,0,0,.45)'; PP.x.fillRect(190, 16, 130, 184);
  PP.box(198, 44, 114, 120, '#3a2418', '#000', '#5a3a24');
  PP.text(name, 255, 52, { a: 'c', c: '#ffd9a0', s: 2 });
  const st = hints === 0 ? 3 : hints === 1 ? 2 : 1;
  for (let i = 0; i < 3; i++) star(231 + i * 24, 80, i < st);
  PP.text('TIME ' + PP.fmtTime(tm), 255, 98, { a: 'c', c: '#f2e6c8' });
  PP.text(hints ? hints + ' HINT' + (hints > 1 ? 'S' : '') : 'NO HINTS', 255, 108, { a: 'c', c: '#c9a070' });
  if (L < LV.length - 1) { if (PP.button('NEXT', 210, 120, 90, 16, { fill: '#4a8a4a' }) || PP.hit('Enter')) start(L + 1); }
  else PP.text('ALL SHADOWS DONE!', 255, 126, { a: 'c', c: '#ffd23f' });
  if (PP.button('REPLAY', 210, 140, 42, 14, { fill: '#8a6a3a' })) start(L);
  if (PP.button('MENU', 258, 140, 42, 14, { fill: '#5a3a3a' })) state = 'menu';
}
const STAR = ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.##...##.'];
const SON = PP.sprite(STAR, { '#': '#ffd23f' }, 2), SOFF = PP.sprite(STAR, { '#': '#4a3a2a' }, 2);
const SONs = PP.sprite(STAR, { '#': '#ffd23f' }, 1), SOFFs = PP.sprite(STAR, { '#': '#4a3a2a' }, 1);
function star(x, y, on) { PP.x.drawImage(on ? SON : SOFF, x - 9, y - 7); }
const minis = LV.map(([, , , , rows]) => { const w = Math.max(...rows.map(r => r.length)), c = document.createElement('canvas'); c.width = w * 3; c.height = rows.length * 3; const x = c.getContext('2d'); x.fillStyle = '#2a1a12'; rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch === '#') x.fillRect(xx * 3, yy * 3, 3, 3); })); return c; });
function renderMenu() {
  const g = PP.x;
  PP.rect(0, 0, W, H, '#1a0f0c');
  for (let i = 0; i < 10; i++) { PP.rect(i * 3, 0, 3, H, i % 2 ? '#7a1a1a' : '#a62a2a'); PP.rect(W - 30 + i * 3, 0, 3, H, i % 2 ? '#a62a2a' : '#7a1a1a'); }
  for (let x = 0; x < W; x += 8) { PP.rect(x, 0, 8, 6, '#a62a2a'); PP.rect(x + 1, 6, 6, 3, '#7a1a1a'); }
  PP.text('SHADOW SHAPES', 160, 14, { a: 'c', s: 2, c: '#ffd9a0', sh: '#000' });
  const tot = Object.values(S.stars).reduce((a, b) => a + b, 0);
  PP.text(tot + ' / ' + LV.length * 3, 160, 30, { a: 'c', c: '#c9a070' });
  PP.x.drawImage(SONs, 136 - (String(tot).length * 3), 29);
  for (let i = 0; i < LV.length; i++) {
    const cx = 40 + (i % 4) * 62, cy = 42 + Math.floor(i / 4) * 52, open = i < S.open;
    const hov = open && PP.inRect(PP.ptr, cx, cy, 58, 48);
    if (open) {
      const gr = g.createRadialGradient(cx + 29, cy + 22, 4, cx + 29, cy + 22, 40); gr.addColorStop(0, hov ? '#fff7dc' : '#fff1c8'); gr.addColorStop(1, '#c8944e');
      PP.box(cx, cy, 58, 48, '#000', '#000'); g.fillStyle = gr; g.fillRect(cx + 1, cy + 1, 56, 46);
      const m = minis[i], sc = Math.min(1, 36 / m.height, 50 / m.width);
      const done = S.stars['l' + i];
      g.globalAlpha = done ? 1 : .3; g.drawImage(m, Math.round(cx + 29 - m.width * sc / 2), Math.round(cy + 20 - m.height * sc / 2), Math.round(m.width * sc), Math.round(m.height * sc)); g.globalAlpha = 1;
      for (let k = 0; k < 3; k++) PP.x.drawImage(k < (done || 0) ? SONs : SOFFs, cx + 15 + k * 10, cy + 39);
      PP.text(String(i + 1), cx + 4, cy + 3, { c: '#6a4830' });
      if (PP.tapped(cx, cy, 58, 48)) { PP.sfx('click'); start(i); }
    } else {
      PP.box(cx, cy, 58, 48, '#2a1810', '#000'); PP.text('?', cx + 29, cy + 16, { a: 'c', s: 2, c: '#5a3a24' });
    }
  }
}
