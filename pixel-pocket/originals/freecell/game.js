/* FreeCell - a Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#1d5a6b');
const g = PP.x, C = CARDS;
let cells, found, tab, sel, undo, state, moves, all, t0;
let stats = PP.load('freecell', { won: 0, played: 0, best: 0 });
const TOPY = 4, TABY = 48, COLX = i => 10 + i * 38;
const cellX = i => 6 + i * 33, foundX = i => 186 + i * 33;
function deal() {
  const d = C.deck(); all = d.slice(); cells = [null, null, null, null]; found = [[], [], [], []]; tab = [[], [], [], [], [], [], [], []];
  d.forEach((c, i) => { c.up = true; c.x = W / 2 - 14; c.y = 220; tab[i % 8].push(c); });
  layout(); sel = null; undo = []; moves = 0; state = 'play'; t0 = PP.time; stats.played++; PP.save('freecell', stats); PP.sfx('click');
}
const off = col => Math.min(12, (H - TABY - C.CH - 4) / Math.max(1, col.length - 1));
function layout() { tab.forEach((col, i) => col.forEach((c, k) => C.place(c, COLX(i), TABY + k * off(col)))); cells.forEach((c, i) => c && C.place(c, cellX(i), TOPY)); found.forEach((f, i) => f.forEach(c => C.place(c, foundX(i), TOPY))); }
const alt = (a, b) => C.red(a) !== C.red(b) && a.r === b.r + 1;
function runFrom(col, k) { for (let i = k; i < col.length - 1; i++) if (!alt(col[i], col[i + 1])) return false; return true; }
const maxMove = toEmpty => (cells.filter(c => !c).length + 1) * Math.pow(2, tab.filter(c => !c.length).length - (toEmpty ? 1 : 0));
function snap() { undo.push({ cells: cells.slice(), found: found.map(f => f.slice()), tab: tab.map(c => c.slice()) }); if (undo.length > 200) undo.shift(); }
function doUndo() { const u = undo.pop(); if (!u) return; cells = u.cells; found = u.found; tab = u.tab; sel = null; moves++; layout(); PP.sfx('tick'); }
const canFound = c => { const f = found[c.s]; return f.length ? f[f.length - 1].r === c.r - 1 : c.r === 1; };
function takeSel() { if (sel.cell !== undefined) { const c = cells[sel.cell]; cells[sel.cell] = null; return [c]; } const col = tab[sel.col]; return col.splice(sel.k); }
function selCards() { if (sel.cell !== undefined) return [cells[sel.cell]]; return tab[sel.col].slice(sel.k); }
function tryTo(dest) {
  const cs = selCards(), first = cs[0];
  if (dest.found !== undefined || dest.f) { if (cs.length !== 1 || !canFound(first)) return false; snap(); takeSel(); found[first.s].push(first); return done(); }
  if (dest.cell !== undefined) { if (cs.length !== 1 || cells[dest.cell]) return false; snap(); takeSel(); cells[dest.cell] = first; return done(); }
  if (dest.col !== undefined) { const col = tab[dest.col]; if (sel.col === dest.col) return false; const last = col[col.length - 1];
    if (last && !alt(last, first)) return false; if (cs.length > maxMove(!last)) { PP.floatText('NOT ENOUGH FREE CELLS', W / 2, 120, '#ff9eb5'); return false; }
    snap(); const moved = takeSel(); col.push(...moved); return done(); }
  return false;
}
function done() { sel = null; moves++; PP.sfx('click'); autoFound(); layout(); if (found.every(f => f.length === 13)) { state = 'won'; stats.won++; const t = Math.round(PP.time - t0); if (!stats.best || t < stats.best) stats.best = t; PP.save('freecell', stats); PP.sfx('win'); C.celebrate(); } return true; }
function safe(c) { if (!canFound(c)) return false; if (c.r <= 2) return true; const opp = C.red(c) ? [2, 3] : [0, 1]; return opp.every(s => found[s].length >= c.r - 1); }
function autoFound() { let moved = true; while (moved) { moved = false; for (let i = 0; i < 4; i++) { const c = cells[i]; if (c && safe(c)) { cells[i] = null; found[c.s].push(c); moved = true; } } for (const col of tab) { const c = col[col.length - 1]; if (c && safe(c)) { col.pop(); found[c.s].push(c); moved = true; } } } }
function smartMove(src) { /* tap with nothing selected: try foundation, then a column, then a free cell */
  sel = src; const cs = selCards(); if (cs.length === 1 && tryTo({ f: 1 })) return; sel = src;
  for (let i = 0; i < 8; i++) { if (tab[i].length && i !== src.col && tryTo({ col: i })) return; sel = src; }
  for (let i = 0; i < 8; i++) { if (!tab[i].length && i !== src.col && tryTo({ col: i })) return; sel = src; }
  if (cs.length === 1 && src.cell === undefined) { const e = cells.indexOf(null); if (e >= 0 && tryTo({ cell: e })) return; }
  sel = null; PP.sfx('tick');
}
let lastTap = { t: 0, key: '' };
function update(dt) {
  C.step(all, dt);
  if (state === 'won') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) deal(); return; }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyN')) deal();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (PP.inRect(p, 120, 186, 40, 12)) return doUndo(); if (PP.inRect(p, 164, 186, 40, 12)) return deal();
  /* top row */
  for (let i = 0; i < 4; i++) { if (PP.inRect(p, cellX(i), TOPY, C.CW, C.CH)) { if (sel) { if (!tryTo({ cell: i })) { sel = cells[i] ? { cell: i } : null; } } else if (cells[i]) { const key = 'c' + i; if (PP.time - lastTap.t < .35 && lastTap.key === key) smartMove({ cell: i }); else sel = { cell: i }; lastTap = { t: PP.time, key }; PP.sfx('click'); } return; }
    if (PP.inRect(p, foundX(i), TOPY, C.CW, C.CH)) { if (sel) { if (!tryTo({ f: 1 })) { sel = null; PP.sfx('tick'); } } return; } }
  for (let i = 0; i < 8; i++) { const col = tab[i]; if (p.x < COLX(i) || p.x >= COLX(i) + C.CW) continue;
    let k = -1; for (let j = col.length - 1; j >= 0; j--) if (C.hit(col[j], p)) { k = j; break; }
    if (sel) { if (sel.col === i) { sel = null; return; } if (!tryTo({ col: i })) { if (k >= 0 && runFrom(col, k)) sel = { col: i, k }; else { sel = null; PP.sfx('tick'); } } return; }
    if (k < 0) return; if (!runFrom(col, k)) { PP.sfx('tick'); return; }
    const key = i + ':' + k; if (PP.time - lastTap.t < .35 && lastTap.key === key) { smartMove({ col: i, k }); lastTap.t = 0; return; }
    lastTap = { t: PP.time, key }; sel = { col: i, k }; PP.sfx('click'); return; }
  sel = null;
}
function draw() {
  C.table('#1d5a6b', '#1a5160');
  for (let i = 0; i < 4; i++) { C.slot(cellX(i), TOPY, 'FREE'); C.slot(foundX(i), TOPY); g.globalAlpha = .35; g.drawImage(C.suitBig[i], foundX(i) + 7, TOPY + 12); g.globalAlpha = 1; }
  PP.text('♥', 160, 18, { a: 'c', c: '#ffd23f' });
  for (let i = 0; i < 8; i++) if (!tab[i].length) C.slot(COLX(i), TABY);
  const isSel = c => sel && selCards().includes(c);
  found.forEach(f => f.slice(-2).forEach(c => C.draw(c, c.x, c.y)));
  cells.forEach(c => c && C.draw(c, c.x, c.y, { sel: isSel(c) }));
  tab.forEach(col => col.forEach(c => C.draw(c, c.x, c.y, { sel: isSel(c), shadow: false })));
  PP.text('MOVES ' + moves, 6, 190, { c: '#fff' }); PP.text('TIME ' + PP.fmtTime(Math.max(0, (state === 'won' ? stats.best : PP.time - t0))), 60, 190, { c: '#fff' });
  if (PP.button('UNDO', 120, 186, 40, 12, { disabled: !undo.length })) {} if (PP.button('NEW', 164, 186, 40, 12)) {}
  PP.text('WON ' + stats.won + '/' + stats.played, W - 6, 190, { a: 'r', c: '#9fe0f0' });
  PP.drawParts();
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', W / 2, 70, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' }); PP.text(moves + ' MOVES', W / 2, 100, { a: 'c', c: '#fff', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', W / 2, 116, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, draw);
