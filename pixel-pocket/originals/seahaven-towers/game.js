/* Seahaven Towers - Pixel Pocket solitaire card game */
const W = 320, H = 200, TOPY = 4, TY = 48, CX = i => 6 + i * 31, NC = 10, FC = i => CX(i + 6);
PP.screen(W, H, '#1f4a6a');
const g = PP.x, C = CARDS;
let cols, cells, found, sel = null, state = 'play', undo = [], moves, t, msg = '', msgT = 0, hint = null, hintT = 0, all = [], dealNo = 1, lastTap = { k: null, t: 0 }, clock = 0;
let stats = PP.load('seahaven-towers', { won: 0, played: 0, best: null, streak: 0 });
const save = () => PP.save('seahaven-towers', stats);
function seeded(n) { let s = n * 7919 + 13; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; const d = []; for (let s2 = 0; s2 < 4; s2++) for (let r2 = 1; r2 <= 13; r2++) d.push({ s: s2, r: r2, up: true, x: W / 2, y: -50, tx: 0, ty: 0, id: s2 * 13 + r2 }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
function deal(n) {
  dealNo = n || 1 + Math.floor(Math.random() * 32000); const d = seeded(dealNo); all = d.slice();
  cols = []; for (let i = 0; i < NC; i++) cols.push([]); cells = [null, null, null, null]; found = [[], [], [], []];
  d.forEach((c, i) => { c.x = W / 2; c.y = -50; if (i < 50) cols[i % NC].push(c); else cells[i - 49] = c; });
  sel = null; undo = []; moves = 0; t = 0; state = 'play'; hint = null; stats.played++; save(); layout(); PP.sfx('click');
}
const red = c => c.s < 2;
const fits = (a, b) => b.r === a.r + 1 && a.s === b.s; // a goes on b, same suit
function off(n) { return n > 1 ? Math.min(11, (H - 16 - TY - C.CH) / (n - 1)) : 0; }
function layout() {
  cols.forEach((col, i) => { const o = off(col.length); col.forEach((c, k) => C.place(c, CX(i), TY + k * o)); });
  cells.forEach((c, i) => c && C.place(c, CX(i), TOPY)); found.forEach((f, i) => f.forEach(c => C.place(c, FC(i), TOPY)));
}
const freeCells = () => cells.filter(c => !c).length, emptyCols = (except) => cols.filter((c, i) => !c.length && i !== except).length;
const maxMove = toEmpty => freeCells() + 1;
function runStart(i) { const col = cols[i]; let k = col.length - 1; while (k > 0 && fits(col[k], col[k - 1])) k--; return k; }
const canFound = c => found[c.s].length === c.r - 1;
function snap() { undo.push(JSON.stringify({ cols: cols.map(r => r.map(c => c.id)), cells: cells.map(c => c ? c.id : 0), found: found.map(f => f.map(c => c.id)), moves })); if (undo.length > 400) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); cols = u.cols.map(r => r.map(byId)); cells = u.cells.map(i => i ? byId(i) : null); found = u.found.map(f => f.map(byId)); moves = u.moves; sel = null; layout(); PP.sfx('tick'); }
// src: {k:'col',i,n} | {k:'cell',i}
function srcCards(s) { return s.k === 'cell' ? [cells[s.i]] : cols[s.i].slice(cols[s.i].length - s.n); }
function take(s) { if (s.k === 'cell') { const c = cells[s.i]; cells[s.i] = null; return [c]; } return cols[s.i].splice(cols[s.i].length - s.n, s.n); }
function canTo(s, d) { const cs = srcCards(s), c = cs[0];
  if (d.k === 'found') return cs.length === 1 && canFound(c);
  if (d.k === 'cell') return cs.length === 1 && !cells[d.i];
  if (d.k === 'col') { if (s.k === 'col' && s.i === d.i) return false; const col = cols[d.i]; if (!col.length) return c.r === 13 && cs.length <= maxMove(true); return fits(c, col[col.length - 1]) && cs.length <= maxMove(false); } return false; }
function doMove(s, d) { snap(); const cs = take(s); if (d.k === 'found') found[cs[0].s].push(cs[0]); else if (d.k === 'cell') cells[d.i] = cs[0]; else cols[d.i].push(...cs); moves++; sel = null; layout(); PP.sfx(d.k === 'found' ? 'coin' : 'click'); check(); }
// for a column click: the biggest legal run to any destination
function bestFor(s) {
  const cs = srcCards(s); if (cs.length === 1 && canFound(cs[0])) return { k: 'found' };
  for (let j = 0; j < NC; j++) if (cols[j].length && canTo(s, { k: 'col', i: j })) return { k: 'col', i: j };
  if (s.k === 'col') { for (let j = 0; j < NC; j++) if (!cols[j].length && canTo(s, { k: 'col', i: j })) { if (s.n === cols[s.i].length) break; return { k: 'col', i: j }; } if (cs.length === 1) { const f = cells.findIndex(c => !c); if (f >= 0) return { k: 'cell', i: f }; } }
  return null;
}
function allMoves() { const out = [];
  const srcs = []; cells.forEach((c, i) => c && srcs.push({ k: 'cell', i })); cols.forEach((col, i) => { if (!col.length) return; const rs = runStart(i); for (let k = rs; k < col.length; k++) srcs.push({ k: 'col', i, n: col.length - k }); });
  for (const s of srcs) { const cs = srcCards(s); if (cs.length === 1 && canFound(cs[0])) out.push({ s, d: { k: 'found' }, sc: 10 });
    for (let j = 0; j < NC; j++) if (cols[j].length && canTo(s, { k: 'col', i: j })) { const below = s.k === 'col' ? cols[s.i][cols[s.i].length - s.n - 1] : null; out.push({ s, d: { k: 'col', i: j }, sc: s.k === 'cell' ? 6 : below && fits(cs[0], below) ? 0 : 4 + s.n * .1 }); } }
  return out.filter(m => m.sc > 0).sort((a, b) => b.sc - a.sc); }
function giveHint() { const m = allMoves()[0]; if (m) { hint = srcCards(m.s)[0]; hintT = 2; } else { msg = freeCells() ? 'TRY PARKING A CARD IN A FREE CELL' : 'NO MOVES - TRY UNDO'; msgT = 2; } PP.sfx('tick'); }
function check() { if (found.every(f => f.length === 13)) { state = 'won'; stats.won++; stats.streak++; if (stats.best == null || t < stats.best) stats.best = Math.round(t); save(); PP.sfx('win'); C.celebrate(); } }
function safeAuto(c) { return canFound(c); }
function autoPlay() { for (let i = 0; i < 4; i++) { const c = cells[i]; if (c && safeAuto(c)) { doMove({ k: 'cell', i }, { k: 'found' }); return true; } } for (let i = 0; i < NC; i++) { const col = cols[i], c = col[col.length - 1]; if (c && safeAuto(c)) { doMove({ k: 'col', i, n: 1 }, { k: 'found' }); return true; } } return false; }
let autoT = 0;
function hitTarget(p) { // what is under the pointer
  if (p.y >= TOPY && p.y < TOPY + C.CH) for (let i = 0; i < NC; i++) if (p.x >= CX(i) && p.x < CX(i) + C.CW) return i < 4 ? { k: 'cell', i } : i >= 6 ? { k: 'found', i: i - 6 } : null;
  for (let i = 0; i < NC; i++) if (p.x >= CX(i) && p.x < CX(i) + C.CW && p.y >= TY - 2) { const col = cols[i]; let k = -1; for (let j = col.length - 1; j >= 0; j--) if (C.hit(col[j], p)) { k = j; break; } return { k: 'col', i, at: k }; }
  return null; }
const MUS_G = PP.genSong('seahaven-towers', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit && PP.ptr.y < H - 16) deal(); return; }
  t += dt; autoT -= dt; if (autoT <= 0) { autoT = .14; autoPlay(); }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint();
  if (!PP.ptr.hit) return; const p = PP.ptr; if (p.y > H - 16) return;
  const h = hitTarget(p); if (!h) { sel = null; return; }
  const dbl = lastTap.k === JSON.stringify(h) && clock - lastTap.t < .35; lastTap = { k: JSON.stringify(h), t: clock };
  if (sel) { // try to drop
    const d = h.k === 'col' ? { k: 'col', i: h.i } : h.k === 'cell' ? { k: 'cell', i: h.i } : { k: 'found' };
    let s = sel; if (d.k === 'col' && s.k === 'col' && !cols[d.i].length) { // to an empty column move as much as fits
      while (s.n > 1 && !canTo(s, d)) s = { k: 'col', i: s.i, n: s.n - 1 }; }
    if (d.k === 'col' && s.k === 'col' && cols[d.i].length) { // pick the run size that fits the target
      const tgt = cols[d.i][cols[d.i].length - 1], col = cols[s.i]; for (let n = 1; n <= s.n; n++) if (fits(col[col.length - n], tgt)) { s = { k: 'col', i: s.i, n }; break; } }
    if (canTo(s, d)) return doMove(s, d);
    const same = (h.k === sel.k && h.i === sel.i); sel = null; if (same) { PP.sfx('tick'); return; }
  }
  if (h.k === 'cell' && cells[h.i]) { const s = { k: 'cell', i: h.i }; if (dbl || canFound(cells[h.i])) { const b = bestFor(s); if (b) return doMove(s, b); } sel = s; PP.sfx('click'); return; }
  if (h.k === 'col' && h.at >= 0) { const col = cols[h.i], rs = runStart(h.i); if (h.at < rs) { sel = null; msg = 'ONLY SAME-SUIT RUNS MOVE TOGETHER'; msgT = 1.5; PP.sfx('tick'); return; }
    const s = { k: 'col', i: h.i, n: col.length - h.at }; if (s.n > maxMove(false)) { msg = 'NOT ENOUGH SPACE - ' + maxMove(false) + ' CARDS CAN MOVE'; msgT = 1.8; PP.sfx('tick'); return; }
    if (dbl) { const b = bestFor(s); if (b) return doMove(s, b); }
    sel = s; PP.sfx('click'); return; }
  sel = null;
}
function render() {
  C.table('#1f4a6a', '#1b4260');
  for (let i = 0; i < 4; i++) C.slot(CX(i), TOPY, ''); for (let i = 0; i < 4; i++) { C.slot(FC(i), TOPY, ''); if (!found[i].length) g.drawImage(C.suitBig[i], FC(i) + 7, TOPY + 12); }
  PP.text('SEAHAVEN', (CX(4) + CX(6)) / 2 + 2, TOPY + 12, { a: 'c', c: '#9ac8e8' }); PP.text('TOWERS', (CX(4) + CX(6)) / 2 + 2, TOPY + 22, { a: 'c', c: '#9ac8e8' });
  for (let i = 0; i < NC; i++) if (!cols[i].length) C.slot(CX(i), TY, 'K');
  const selCards = sel ? srcCards(sel) : [];
  if (sel) for (let j = 0; j < NC; j++) if (canTo(sel.k === 'col' ? { k: 'col', i: sel.i, n: 1 } : sel, { k: 'col', i: j }) || canTo(sel, { k: 'col', i: j })) { const col = cols[j]; const y = col.length ? col[col.length - 1].ty : TY; g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(CX(j) - 3, y - 3, C.CW + 6, C.CH + 6); }
  cells.forEach(c => c && C.draw(c, c.x, c.y, { sel: selCards.includes(c), hi: hintT > 0 && hint === c }));
  found.forEach(f => { if (f.length > 1) C.draw(f[f.length - 2], f[f.length - 2].tx, TOPY); const c = f[f.length - 1]; if (c) C.draw(c, c.x, c.y); });
  cols.forEach(col => col.forEach(c => C.draw(c, c.x, c.y, { sel: selCards.includes(c), hi: hintT > 0 && hint === c })));
  PP.rect(0, H - 14, W, 14, 'rgba(0,0,0,.4)');
  PP.text('#' + dealNo + '  ' + Math.floor(t) + 'S  ' + moves + ' MOVES', 4, H - 10, { c: '#d8f0e0' });
  if (PP.button('HINT', 158, H - 13, 38, 12)) giveHint();
  if (PP.button('UNDO', 200, H - 13, 38, 12, { disabled: !undo.length })) doUndo();
  if (PP.button('RESTART', 242, H - 13, 44, 12)) { if (state === 'play' && undo.length) { stats.streak = 0; deal(dealNo); } }
  if (PP.button('NEW', 290, H - 13, 26, 12)) { if (state === 'play') { if (undo.length) stats.streak = 0; deal(); } }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 92, W, 14); PP.text(msg, W / 2, 96, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('DEAL #' + dealNo + ' SOLVED!', W / 2, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 'S   MOVES ' + moves, W / 2, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + stats.won + '   STREAK ' + stats.streak, W / 2, 96, { a: 'c', c: '#fff', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', W / 2, 112, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, render);
