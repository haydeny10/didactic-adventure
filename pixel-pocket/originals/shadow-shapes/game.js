/* Shadow Shapes - an original Pixel Pocket game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a1a4a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);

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
const PAL = ['#ff9a3a', '#4ab8ff', '#ff5a6a', '#7ae05a', '#c07aff', '#ffd83a', '#3ae0b8', '#ff8ac8', '#7a90ff', '#ffc898'];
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
  sil = document.createElement('canvas'); sil.width = GW * CS; sil.height = GH * CS; const c = sil.getContext('2d'); c.fillStyle = '#3a1c48';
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
  
  // theatre backdrop
  ART.pace(); const fl = Math.sin(flick * 9) * 1.5 + Math.sin(flick * 23) * .8; still('shst', c => { Q(c, 0, 0, 960, 600, '#3a1a4a'); Q(c, 3, 45, 570, 555, K); ART.sky(c, 18, 60, 540, 522, '#ffe8a8', '#ffc878', 6); el(c, 288, 310, 250, 240, '#fff0c0'); el(c, 288, 310, 180, 172, '#fff8dc');
    Q(c, 570, 45, 390, 555, K); ART.sky(c, 576, 48, 384, 552, '#d8844a', '#a8562e', 5); for (let y = 48, r = 0; y < 600; y += 62, r++) { Q(c, 576, y, 384, 3, '#8a4228'); Q(c, 576, y + 3, 384, 3, '#f0a870'); Q(c, 700 + (r % 2) * 120, y, 3, 62, '#8a4228'); } });
  const gr = g.createRadialGradient(96, 100, 10, 96, 100, 130 + fl * 3); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(.6, 'rgba(255,220,140,.05)'); gr.addColorStop(1, 'rgba(180,70,40,.35)'); g.fillStyle = gr; g.fillRect(6, 20, 180, 174);
  // curtains
  g.drawImage(art('cur', 570, 555, c => { for (const s of [0, 1]) for (let k = 0; k < 4; k++) { const x = s ? 566 - (k + 1) * 7 : 4 + k * 7; Q(c, x, 0, 7, 555, ['#e8405a', '#c02a48', '#ff6a7a', '#a82040'][k]); } Q(c, 32, 0, 3, 555, K); Q(c, 535, 0, 3, 555, K); for (let x = 3; x < 566; x += 47) { el(c, x + 23, 6, 25, 26, K); el(c, x + 23, 4, 22, 23, '#e8405a'); el(c, x + 14, 0, 7, 19, '#ff7a88'); el(c, x + 34, 0, 5, 17, '#b82848'); } for (let x = 3; x < 566; x += 47) { el(c, x, 14, 6, 6, K); el(c, x, 14, 4, 4, '#ffd23f'); } Q(c, 0, 0, 570, 6, '#ffd23f'); Q(c, 0, 6, 570, 3, K); }), 1, 15, 190, 185);
  // target shadow
  const showSeams = state === 'win' ? Math.max(0, 1 - wt * 1.5) : 1;
  if (!(state === 'win' && wt > .6)) {
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (inShape[y][x] && !occ[y][x]) {
      PP.rect(BX + x * CS, BY + y * CS, CS, CS, 'rgba(120,60,90,.34)');
      PP.rect(BX + x * CS, BY + y * CS, CS, .7, 'rgba(255,255,255,.35)'); PP.rect(BX + x * CS, BY + y * CS, .7, CS, 'rgba(255,255,255,.35)');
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
  const cx = 96, cy = 198; ART.glow(cx, cy - 12, 26 + fl * 2, '#ffd86a', .8); PP.rect(cx - 7, cy - 3, 14, 4, K); PP.rect(cx - 6, cy - 2, 12, 2.4, '#ffd23f'); PP.rect(cx - 3.6, cy - 10, 7.2, 8, K); PP.rect(cx - 2.6, cy - 9, 5.2, 7, '#fff4dc'); PP.rect(cx - 2.6, cy - 9, 1.6, 7, '#ffffff'); ART.flame(cx, cy - 9, .55, flick * .7);
  // table + tray
  for (const p of pieces) if (p.st === 'tray') cardPiece(p, p.px, p.py, TS);
  // HUD
  PP.rect(0, 0, W, 16, K); PP.rect(0, 0, W, 15, '#24285c'); PP.rect(0, 0, W, 1.4, '#7a8ad8');
  PP.text('SHADOW ' + (L + 1), 6, 5, { c: '#ffe95a' });
  PP.text(PP.fmtTime(tm), 96, 5, { c: '#ffffff', a: 'c' });
  const left = pieces.filter(p => p.st !== 'board').length;
  PP.text(left + ' LEFT', 150, 5, { c: '#ffffff', a: 'c' });
  if (state === 'play' && !tut) {
    if (PP.button('HINT', 196, 2, 36, 12, { fill: '#c8a4ff' })) hint();
    if (PP.button('RESET', 236, 2, 40, 12, { fill: '#ffc27a' })) { for (const p of pieces) p.st = 'tray'; rebuildOcc(); layoutTray(); PP.sfx('pop'); }
    if (PP.button('MENU', 280, 2, 36, 12, { fill: '#ff9a7a' })) { state = 'menu'; drag = null; }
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
  for (const [x, y] of p.cells) PP.rect(x0 + x * sc, y0 + y * sc, sc, sc, '#3a1c48');
  if (seam > 0) { PP.x.globalAlpha = seam; edges(p, x0, y0, sc, '#a868b0'); PP.x.globalAlpha = 1; }
}
function cardPiece(p, x0, y0, sc, lifted) {
  if (lifted) for (const [x, y] of p.cells) PP.rect(x0 + x * sc + 3, y0 + y * sc + 4, sc, sc, 'rgba(0,0,0,.3)');
  for (const [x, y] of p.cells) PP.rect(x0 + x * sc, y0 + y * sc, sc, sc, p.col); const S9 = new Set(p.cells.map(c => c.join(','))), hi = ART.mix(p.col, '#ffffff', .55), lo = ART.mix(p.col, '#401050', .32), w9 = Math.max(.8, sc * .14); for (const [x, y] of p.cells) { const X = x0 + x * sc, Y = y0 + y * sc; if (!S9.has(x + ',' + (y + 1))) PP.rect(X, Y + sc - 1 - w9, sc, w9, lo); if (!S9.has((x + 1) + ',' + y)) PP.rect(X + sc - 1 - w9, Y, w9, sc, lo); if (!S9.has(x + ',' + (y - 1))) PP.rect(X, Y + 1, sc, w9, hi); if (!S9.has((x - 1) + ',' + y)) PP.rect(X + 1, Y, w9, sc, hi); if (sc >= 7 && (x + y) % 2) PP.rect(X + sc * .4, Y + sc * .4, sc * .2, sc * .2, hi); }
  edges(p, x0, y0, sc, K);
}
function tutorial() {
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.5)'); ART.panel(40, 40, 240, 120, '#24285c', '#ffd23f');
  PP.text('SHADOW THEATRE', 160, 50, { a: 'c', c: '#ffe95a', s: 2 });
  const L1 = ['DRAG THE CUT-OUT PIECES FROM', 'THE TABLE ONTO THE SHADOW.', '', 'TAP A PIECE TO TURN IT.', '(OR PRESS R WHILE DRAGGING)', '', 'FILL THE WHOLE SHADOW TO', 'BRING THE PUPPET TO LIFE!'];
  L1.forEach((s, i) => PP.text(s, 160, 72 + i * 9, { a: 'c', c: '#ffffff' }));
  PP.text('TAP TO START', 160, 148, { a: 'c', c: '#ffd23f' });
}
function winPanel() {
  const [name, verb] = LV[L];
  if (wt > .8) { const m9 = 'THE ' + name + ' ' + verb.toUpperCase() + '!', w9 = PP.tw(m9) + 12; ART.panel(96 - w9 / 2, 27, w9, 15, '#24285c', '#ffd23f'); PP.text(m9, 96, 31, { a: 'c', c: '#ffffff' }); }
  if (wt < 2.6) return;
  PP.rect(192, 16, 128, 184, 'rgba(22,24,72,.45)'); ART.panel(198, 44, 114, 120, '#24285c'); PP.rect(199, 45, 112, 21, '#8ae06a'); PP.text(name, 255, 49, { a: 'c', c: K, s: 2 });
  const st = hints === 0 ? 3 : hints === 1 ? 2 : 1;
  for (let i = 0; i < 3; i++) star(231 + i * 24, 80, i < st);
  PP.text('TIME ' + PP.fmtTime(tm), 255, 98, { a: 'c', c: '#ffffff' });
  PP.text(hints ? hints + ' HINT' + (hints > 1 ? 'S' : '') : 'NO HINTS', 255, 108, { a: 'c', c: '#c8d0ff' });
  if (L < LV.length - 1) { if (PP.button('NEXT', 210, 120, 90, 16, { fill: '#8ae06a' }) || PP.hit('Enter')) start(L + 1); }
  else PP.text('ALL SHADOWS DONE!', 255, 126, { a: 'c', c: '#ffd23f' });
  if (PP.button('REPLAY', 210, 140, 42, 14, { fill: '#ffc27a' })) start(L);
  if (PP.button('MENU', 258, 140, 42, 14, { fill: '#ff9a7a' })) state = 'menu';
}
const STAR = ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.##...##.'];
const SON = PP.sprite(STAR, { '#': '#ffd23f' }, 2), SOFF = PP.sprite(STAR, { '#': '#4a3a2a' }, 2);
const SONs = PP.sprite(STAR, { '#': '#ffd23f' }, 1), SOFFs = PP.sprite(STAR, { '#': '#4a3a2a' }, 1);
function star(x, y, on) { ART.star(x, y, on, 1); }
const minis = LV.map(([, , , , rows]) => { const w = Math.max(...rows.map(r => r.length)), c = document.createElement('canvas'); c.width = w * 3; c.height = rows.length * 3; const x = c.getContext('2d'); x.fillStyle = '#3a1c48'; rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch === '#') x.fillRect(xx * 3, yy * 3, 3, 3); })); return c; });
function renderMenu() {
  const g = PP.x;
  ART.pace(); still('shmn', c => { ART.sky(c, 0, 0, 960, 600, '#5a2a78', '#8a3a7a', 8); for (const s of [0, 1]) for (let k = 0; k < 9; k++) Q(c, s ? 960 - (k + 1) * 11 : k * 11, 0, 11, 600, ['#e8405a', '#c02a48', '#ff6a7a', '#a82040'][k % 4]); Q(c, 99, 0, 4, 600, K); Q(c, 857, 0, 4, 600, K); for (let x = 0; x < 960; x += 64) { el(c, x + 32, 0, 35, 26, K); el(c, x + 32, 0, 31, 22, '#e8405a'); el(c, x + 18, 0, 9, 17, '#ff7a88'); } for (let x = 0; x <= 960; x += 64) { el(c, x, 9, 8, 8, K); el(c, x, 9, 5, 5, '#ffd23f'); } });
  PP.text('SHADOW SHAPES', 160, 12, { a: 'c', s: 2, c: '#ffe95a', sh: K });
  const tot = Object.values(S.stars).reduce((a, b) => a + b, 0);
  PP.text(tot + ' / ' + LV.length * 3, 164, 30, { a: 'c', c: '#ffffff', sh: K }); ART.star(160 - (String(tot).length * 3) - 20, 34, 1, .5);
  for (let i = 0; i < LV.length; i++) {
    const cx = 40 + (i % 4) * 62, cy = 42 + Math.floor(i / 4) * 52, open = i < S.open;
    const hov = open && PP.inRect(PP.ptr, cx, cy, 58, 48);
    if (open) {
      const gr = g.createRadialGradient(cx + 29, cy + 22, 4, cx + 29, cy + 22, 40); gr.addColorStop(0, hov ? '#fff7dc' : '#fff1c8'); gr.addColorStop(1, '#ffb868');
      PP.rect(cx - .6, cy - .6, 59.2, 50.4, K); PP.rect(cx, cy, 58, 48, '#ffd23f'); g.fillStyle = gr; g.fillRect(cx + 1.4, cy + 1.4, 55.2, 45.2);
      const m = minis[i], sc = Math.min(1, 36 / m.height, 50 / m.width);
      const done = S.stars['l' + i];
      g.globalAlpha = done ? 1 : .3; g.drawImage(m, Math.round(cx + 29 - m.width * sc / 2), Math.round(cy + 20 - m.height * sc / 2), Math.round(m.width * sc), Math.round(m.height * sc)); g.globalAlpha = 1;
      for (let k = 0; k < 3; k++) ART.star(cx + 19 + k * 10, cy + 42, k < (done || 0), .42);
      PP.text(String(i + 1), cx + 4, cy + 3, { c: '#7a3a6a' });
      if (PP.tapped(cx, cy, 58, 48)) { PP.sfx('click'); start(i); }
    } else {
      PP.button('LOCKED', cx, cy, 58, 48, { disabled: true });
    }
  }
}
