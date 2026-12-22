/* Yukon Solitaire - an original Pixel Pocket card game */
const W = 320, H = 200, CX = i => 4 + i * 37, FX = 286, FY = i => 4 + i * 44, TOPY = 6;
PP.screen(W, H, '#1f5a6b');
const g = PP.x, C = CARDS;
let cols, found, sel, state = 'play', undo = [], moves, t, msg = '', msgT = 0, hint = null, hintT = 0, all = [], autoT = 0;
let stats = PP.load('yukon-solitaire', { won: 0, played: 0, best: null });
const save = () => PP.save('yukon-solitaire', stats);
function deal() {
  const d = C.deck(); all = d.slice(); cols = []; found = [[], [], [], []];
  for (let i = 0; i < 7; i++) { cols.push([]); const down = i, up = i === 0 ? 1 : 5; for (let k = 0; k < down + up; k++) { const c = d.pop(); c.up = k >= down; c.x = W / 2; c.y = -50; cols[i].push(c); } }
  sel = null; undo = []; moves = 0; t = 0; state = 'play'; hint = null; stats.played++; save(); layout(); PP.sfx('click');
}
function offs(col) { const downs = col.filter(c => !c.up).length, ups = col.length - downs; let du = 11; const room = H - TOPY - C.CH - 4 - downs * 4; if (ups > 1) du = Math.min(11, room / (ups - 1)); return { dd: 4, du }; }
function layout() {
  cols.forEach((col, i) => { const o = offs(col); let y = TOPY; col.forEach(c => { C.place(c, CX(i), y); y += c.up ? o.du : o.dd; }); });
  found.forEach((f, i) => f.forEach(c => C.place(c, FX, FY(i))));
}
const red = c => C.red(c);
const canOnCol = (c, i) => { const col = cols[i], top = col[col.length - 1]; return top ? top.up && top.r === c.r + 1 && red(top) !== red(c) : c.r === 13; };
const canFound = (c, s) => { const f = found[s]; return c.s === s && c.r === f.length + 1; };
function snap() { undo.push(JSON.stringify({ cols: cols.map(col => col.map(c => [c.id, c.up])), found: found.map(f => f.map(c => c.id)), moves })); if (undo.length > 200) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); cols = u.cols.map(col => col.map(([id, up]) => { const c = byId(id); c.up = up; return c; })); found = u.found.map(f => f.map(id => byId(id))); moves = u.moves; sel = null; layout(); PP.sfx('tick'); }
function flipTops() { for (const col of cols) { const top = col[col.length - 1]; if (top && !top.up) { top.up = true; PP.sfx('pop'); } } }
function moveTo(from, idx, dest) { // dest: {col:i} or {f:s}
  snap(); const run = cols[from].splice(idx);
  if (dest.f != null) found[dest.f].push(run[0]); else cols[dest.col].push(...run);
  moves++; flipTops(); sel = null; layout(); PP.sfx(dest.f != null ? 'coin' : 'click'); check();
}
function bestDest(from, idx) {
  const c = cols[from][idx], isTop = idx === cols[from].length - 1;
  if (isTop) for (let s = 0; s < 4; s++) if (canFound(c, s)) return { f: s };
  const order = []; for (let i = 0; i < 7; i++) if (i !== from && canOnCol(c, i)) order.push(i);
  order.sort((a, b) => (cols[a].length ? 0 : 1) - (cols[b].length ? 0 : 1)); // prefer non-empty columns
  if (order.length && !(c.r === 13 && idx === 0)) return { col: order[0] };
  return null;
}
function allMoves() {
  const out = [];
  cols.forEach((col, i) => col.forEach((c, k) => { if (!c.up) return; const isTop = k === col.length - 1;
    if (isTop) for (let s = 0; s < 4; s++) if (canFound(c, s)) out.push({ from: i, idx: k, dest: { f: s }, score: 10 });
    for (let j = 0; j < 7; j++) if (j !== i && canOnCol(c, j)) { if (c.r === 13 && k === 0) continue; const reveals = k > 0 && !col[k - 1].up; out.push({ from: i, idx: k, dest: { col: j }, score: reveals ? 6 : 1 }); } }));
  return out.sort((a, b) => b.score - a.score);
}
function giveHint() { const m = allMoves()[0]; if (m) { hint = cols[m.from][m.idx]; hintT = 2; } else { msg = 'NO MOVES - TRY UNDO OR A NEW DEAL'; msgT = 2; } PP.sfx('tick'); }
const allUp = () => cols.every(col => col.every(c => c.up));
function check() {
  if (found.every(f => f.length === 13)) { state = 'won'; stats.won++; if (stats.best == null || t < stats.best) stats.best = Math.round(t); save(); PP.sfx('win'); C.celebrate(); return; }
  if (!allMoves().length) { msg = 'NO MOVES LEFT - TRY UNDO'; msgT = 3; }
}
function autoStep() { for (let i = 0; i < 7; i++) { const col = cols[i], c = col[col.length - 1]; if (!c) continue; for (let s = 0; s < 4; s++) if (canFound(c, s)) { moveTo(i, col.length - 1, { f: s }); return true; } } return false; }
function tapCard(i, k) {
  const c = cols[i][k]; if (!c.up) { PP.sfx('tick'); return; }
  if (sel && sel.col === i && sel.idx === k) { const d = bestDest(i, k); if (d) moveTo(i, k, d); else { sel = null; PP.sfx('tick'); } return; }
  if (sel && sel.col !== i) { if (canOnCol(cols[sel.col][sel.idx], i)) return moveTo(sel.col, sel.idx, { col: i }); }
  const d = bestDest(i, k);
  if (d && d.f != null) return moveTo(i, k, d);
  sel = { col: i, idx: k }; PP.sfx('click');
}
const MUS_G = PP.genSong('yukon-solitaire', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter', 'KeyN')) deal(); return; }
  t += dt;
  if (autoT > 0) { autoT -= dt; if (autoT <= 0) { if (autoStep()) autoT = .08; } return; }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (PP.inRect(p, 262, 182, 56, 16)) return; // buttons handled in render
  // foundations as a target
  for (let s = 0; s < 4; s++) if (PP.inRect(p, FX, FY(s), C.CW, C.CH)) { if (sel) { const c = cols[sel.col][sel.idx]; if (sel.idx === cols[sel.col].length - 1 && canFound(c, s)) return moveTo(sel.col, sel.idx, { f: s }); } sel = null; return; }
  for (let i = 0; i < 7; i++) { const col = cols[i];
    for (let k = col.length - 1; k >= 0; k--) if (C.hit(col[k], p)) return tapCard(i, k);
    if (PP.inRect(p, CX(i), TOPY, C.CW, H - TOPY) && sel && sel.col !== i && canOnCol(cols[sel.col][sel.idx], i)) return moveTo(sel.col, sel.idx, { col: i }); }
  sel = null;
}
function render() {
  C.table('#1f5a6b', '#1a4f5e');
  for (let i = 0; i < 7; i++) C.slot(CX(i), TOPY, i === 0 ? '' : '');
  for (let s = 0; s < 4; s++) { C.slot(FX, FY(s)); g.globalAlpha = .35; g.drawImage(C.suitBig[s], FX + 7, FY(s) + 12); g.globalAlpha = 1; }
  const targets = sel ? new Set([...Array(7).keys()].filter(i => i !== sel.col && canOnCol(cols[sel.col][sel.idx], i))) : new Set();
  cols.forEach((col, i) => { if (targets.has(i)) { g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(CX(i) - 2, TOPY - 2, C.CW + 4, H - TOPY); }
    col.forEach((c, k) => C.draw(c, c.x, c.y, { sel: sel && sel.col === i && k >= sel.idx, hi: hintT > 0 && hint === c })); });
  found.forEach(f => { if (f.length > 1) C.draw(f[f.length - 2], FX, f[f.length - 2].ty); if (f.length) { const c = f[f.length - 1]; C.draw(c, c.x, c.y); } });
  // side panel
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(262, 152, 22, 46);
  PP.text(Math.floor(t) + 'S', 273, 156, { a: 'c', c: '#fff' }); PP.text('MV', 273, 168, { a: 'c', c: '#ffffff88' }); PP.text(String(moves), 273, 178, { a: 'c', c: '#ffd23f' });
  if (PP.button('?', 262, 4, 22, 14)) giveHint();
  if (PP.button('←', 262, 22, 22, 14, { disabled: !undo.length })) doUndo();
  if (PP.button('+', 262, 40, 22, 14)) { if (state === 'play') deal(); }
  if (allUp() && state === 'play' && autoT <= 0) { if (PP.button('AUTO', 258, 130, 28, 14, { fill: '#3a9a4a' })) autoT = .05; }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 92, 258, 14); PP.text(msg, 129, 96, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', 130, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 's   MOVES ' + moves, 130, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + stats.won + '   BEST ' + stats.best + 's', 130, 96, { a: 'c', c: '#9fe0b0', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', 130, 112, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, render);
