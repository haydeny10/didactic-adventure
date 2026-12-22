/* Beleaguered Castle - an original Pixel Pocket card game */
const W = 320, H = 200, FX = 146, RY = i => 8 + i * 46;
PP.screen(W, H, '#3a2a5a');
const g = PP.x, C = CARDS;
let rows, found, sel, state = 'play', undo = [], moves, t, msg = '', msgT = 0, hint = null, hintT = 0, all = [];
let stats = PP.load('beleaguered-castle', { won: 0, played: 0, best: null, easy: true });
const save = () => PP.save('beleaguered-castle', stats);
function deal() {
  const d = C.deck(); all = d.slice(); found = [[], [], [], []];
  for (let s = 0; s < 4; s++) { const i = d.findIndex(c => c.r === 1 && c.s === s); const a = d.splice(i, 1)[0]; a.up = true; a.x = W / 2; a.y = -50; found[s].push(a); }
  rows = []; for (let i = 0; i < 8; i++) rows.push([]);
  for (let k = 0; k < 6; k++) for (let i = 0; i < 8; i++) { const c = d.pop(); c.up = true; c.x = W / 2; c.y = -50; rows[i].push(c); }
  if (stats.easy !== false) rows.forEach(r => { r.forEach(c => c.k = -c.r + Math.random() * 7); r.sort((a, b) => a.k - b.k); });
  sel = null; undo = []; moves = 0; t = 0; state = 'play'; hint = null; stats.played++; save(); layout(); PP.sfx('click');
}
// rows 0-3 on the left (fan to the left), 4-7 on the right (fan to the right); the last card is the free one
function layout() {
  rows.forEach((row, i) => row.forEach((c, k) => { let x, y = RY(i % 4); const n = row.length, off = n > 1 ? Math.min(13, (136 - C.CW) / (n - 1)) : 0;
    if (i < 4) x = FX - 8 - C.CW - (n - 1 - k) * off; else x = FX + C.CW + 8 + k * off; C.place(c, x, y); }));
  found.forEach((f, s) => f.forEach(c => C.place(c, FX, RY(s))));
}
const topC = i => rows[i][rows[i].length - 1];
const canRow = (c, i) => { const tp = topC(i); return !tp || tp.r === c.r + 1; };
const canFound = c => found[c.s].length === c.r - 1;
function snap() { undo.push(JSON.stringify({ rows: rows.map(r => r.map(c => c.id)), found: found.map(f => f.map(c => c.id)), moves })); if (undo.length > 300) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); rows = u.rows.map(r => r.map(byId)); found = u.found.map(f => f.map(byId)); moves = u.moves; sel = null; layout(); PP.sfx('tick'); }
function move(from, dest) { snap(); const c = rows[from].pop(); if (dest === 'f') found[c.s].push(c); else rows[dest].push(c); moves++; sel = null; layout(); PP.sfx(dest === 'f' ? 'coin' : 'click'); check(); }
function bestDest(i) {
  const c = topC(i); if (!c) return null; if (canFound(c)) return 'f';
  const non = [], emp = []; for (let j = 0; j < 8; j++) if (j !== i && canRow(c, j)) (rows[j].length ? non : emp).push(j);
  if (non.length) return non[0]; if (emp.length && rows[i].length > 1) return emp[0]; return null;
}
function allMoves() { const out = []; for (let i = 0; i < 8; i++) { const c = topC(i); if (!c) continue; if (canFound(c)) out.push({ i, d: 'f', sc: 10 }); for (let j = 0; j < 8; j++) if (j !== i && canRow(c, j)) { if (!rows[j].length && rows[i].length === 1) continue; out.push({ i, d: j, sc: rows[j].length ? 2 : 1 }); } } return out.sort((a, b) => b.sc - a.sc); }
function giveHint() { const m = allMoves()[0]; if (m) { hint = topC(m.i); hintT = 2; } else { msg = 'NO MOVES - TRY UNDO OR A NEW DEAL'; msgT = 2; } PP.sfx('tick'); }
function check() {
  if (found.every(f => f.length === 13)) { state = 'won'; stats.won++; if (stats.best == null || t < stats.best) stats.best = Math.round(t); save(); PP.sfx('win'); C.celebrate(); return; }
  if (!allMoves().length) { msg = 'NO MOVES LEFT - TRY UNDO'; msgT = 3; }
}
function autoPlay() { for (let i = 0; i < 8; i++) { const c = topC(i); if (c && canFound(c) && found.every(f => f.length >= c.r - 2)) { move(i, 'f'); return true; } } return false; }
let autoT = 0;
const MUS_G = PP.genSong('beleaguered-castle', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter', 'KeyN')) deal(); return; }
  t += dt; autoT -= dt; if (autoT <= 0) { autoT = .15; autoPlay(); }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (p.y > 186) return;
  for (let i = 0; i < 8; i++) {
    const c = topC(i), y = RY(i % 4); const inRow = p.y >= y && p.y < y + C.CH && (i < 4 ? p.x < FX - 4 : p.x > FX + C.CW + 4);
    if (!inRow) continue;
    if (c && C.hit(c, p)) { if (sel === i) { const d = bestDest(i); if (d != null) move(i, d); else { sel = null; PP.sfx('tick'); } return; }
      if (sel != null && canRow(topC(sel), i)) return move(sel, i);
      if (canFound(c)) return move(i, 'f'); sel = i; PP.sfx('click'); return; }
    if (sel != null && sel !== i && canRow(topC(sel), i)) return move(sel, i);
    sel = null; return;
  }
  for (let s = 0; s < 4; s++) if (PP.inRect(p, FX, RY(s), C.CW, C.CH) && sel != null && canFound(topC(sel))) return move(sel, 'f');
  sel = null;
}
function render() {
  C.table('#3a2a5a', '#34264f');
  // castle wall behind the foundations
  PP.rect(FX - 6, 0, C.CW + 12, H - 14, '#6a5a7a'); for (let y = 0; y < H - 14; y += 8) for (let x = FX - 6 + ((y / 8) % 2) * 5; x < FX + C.CW + 6; x += 10) PP.rect(x, y, 9, 7, '#7a6a8a');
  for (let x = FX - 6; x < FX + C.CW + 6; x += 8) PP.rect(x, 0, 5, 3, '#3a2a5a');
  for (let s = 0; s < 4; s++) C.slot(FX, RY(s));
  for (let i = 0; i < 8; i++) { const y = RY(i % 4); if (!rows[i].length) C.slot(i < 4 ? FX - 8 - C.CW : FX + C.CW + 8, y); }
  const targets = sel != null ? new Set([...Array(8).keys()].filter(j => j !== sel && canRow(topC(sel), j))) : new Set();
  rows.forEach((row, i) => { if (targets.has(i)) { const y = RY(i % 4); g.fillStyle = 'rgba(255,210,63,.22)'; g.fillRect(i < 4 ? 2 : FX + C.CW + 6, y - 2, FX - 8, C.CH + 4); }
    const order = i < 4 ? row.slice() : row.slice(); order.forEach((c, k) => C.draw(c, c.x, c.y, { sel: sel === i && k === row.length - 1, hi: hintT > 0 && hint === c, dim: k !== row.length - 1 && false })); });
  found.forEach(f => { if (f.length > 1) { const c = f[f.length - 2]; C.draw(c, FX, c.ty); } const c = f[f.length - 1]; C.draw(c, c.x, c.y); });
  // bottom bar
  PP.rect(0, H - 14, W, 14, 'rgba(0,0,0,.4)');
  PP.text('TIME ' + Math.floor(t) + 'S  MOVES ' + moves, 4, H - 10, { c: '#e8d8ff' });
  if (PP.button(stats.easy !== false ? 'EASY' : 'CLASSIC', 124, H - 13, 62, 12)) { stats.easy = stats.easy === false; save(); deal(); msg = stats.easy ? 'EASY DEALS: HIGH CARDS SIT DEEPER' : 'CLASSIC DEALS: FULLY SHUFFLED'; msgT = 2; }
  if (PP.button('HINT', 196, H - 13, 38, 12)) giveHint();
  if (PP.button('UNDO', 238, H - 13, 38, 12, { disabled: !undo.length })) doUndo();
  if (PP.button('NEW', 280, H - 13, 36, 12)) { if (state === 'play') deal(); }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, 90, W, 14); PP.text(msg, W / 2, 94, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('CASTLE CLEARED!', W / 2, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 's   MOVES ' + moves, W / 2, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', W / 2, 100, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, render);
