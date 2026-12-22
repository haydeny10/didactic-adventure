/* Canfield - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#5a2a3a');
const g = PP.x, C = CARDS, K = '#1a1018';
const SX = 6, SY = 6, WX = 40, FX = i => 128 + i * 34, FY = 6, RX = 6, RY = 68, TX = i => 62 + i * 46, TY = 58;
let stock, waste, reserve, tab, found, base, all = [], sel = null, undo = [], moves, t, state = 'play', msg = '', msgT = 0, hint = null, hintT = 0, autoT = 0, passMoves = 0, stalled = false;
let S = PP.load('canfield', { won: 0, played: 0, best: null, draw: 1, most: 0 });
const save = () => PP.save('canfield', S);
const red = c => C.red(c), nxt = r => r % 13 + 1;
function deal() {
  const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; c.x = SX; c.y = SY; });
  reserve = []; for (let i = 0; i < 13; i++) reserve.push(d.pop()); reserve[12].up = true;
  found = [[], [], [], []]; const b = d.pop(); b.up = true; base = b.r; found[0].push(b);
  tab = [[], [], [], []]; for (let i = 0; i < 4; i++) { const c = d.pop(); c.up = true; tab[i].push(c); }
  stock = d; waste = []; sel = null; undo = []; moves = 0; t = 0; state = 'play'; hint = null; passMoves = 0; stalled = false; S.played++; save(); layout(); PP.sfx('click');
}
function tabOff(col) { if (col.length < 2) return 11; return Math.min(11, (H - TY - C.CH - 4) / (col.length - 1)); }
function layout() {
  stock.forEach((c, i) => C.place(c, SX - Math.min(i, 6) * 0, SY));
  const n = S.draw === 3 ? Math.min(3, waste.length) : Math.min(1, waste.length);
  waste.forEach((c, i) => { const k = i - (waste.length - n); C.place(c, WX + Math.max(0, k) * 10, SY); });
  reserve.forEach((c, i) => C.place(c, RX, RY + Math.min(i, 12) * 2));
  found.forEach((f, i) => f.forEach(c => C.place(c, FX(i), FY)));
  tab.forEach((col, i) => { const o = tabOff(col); col.forEach((c, k) => C.place(c, TX(i), TY + k * o)); });
}
const canTab = (c, i) => { const col = tab[i], top = col[col.length - 1]; return top ? top.r === nxt(c.r) && red(top) !== red(c) : !reserve.length; };
const canFound = (c, i) => { const f = found[i], top = f[f.length - 1]; return top ? c.s === top.s && c.r === nxt(top.r) : c.r === base; };
const foundFor = c => { for (let i = 0; i < 4; i++) if (found[i].length && canFound(c, i)) return i; for (let i = 0; i < 4; i++) if (!found[i].length && canFound(c, i)) return i; return -1; };
const seqOK = (col, k) => { for (let j = k; j < col.length - 1; j++) if (col[j].r !== nxt(col[j + 1].r) || red(col[j]) === red(col[j + 1])) return false; return true; };
function snap() { undo.push(JSON.stringify({ st: stock.map(c => c.id), w: waste.map(c => c.id), r: reserve.map(c => [c.id, c.up]), t: tab.map(col => col.map(c => c.id)), f: found.map(f => f.map(c => c.id)), moves, passMoves })); if (undo.length > 300) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop());
  stock = u.st.map(id => { const c = byId(id); c.up = false; return c; }); waste = u.w.map(id => { const c = byId(id); c.up = true; return c; });
  reserve = u.r.map(([id, up]) => { const c = byId(id); c.up = up; return c; }); tab = u.t.map(col => col.map(byId)); found = u.f.map(f => f.map(byId)); moves = u.moves; passMoves = u.passMoves; stalled = false; sel = null; layout(); PP.sfx('tick'); }
// a source: {src:'w'} {src:'r'} {src:'t', col, idx}
function cardsOf(s) { if (s.src === 'w') return waste.length ? [waste[waste.length - 1]] : []; if (s.src === 'r') return reserve.length ? [reserve[reserve.length - 1]] : []; return tab[s.col].slice(s.idx); }
function removeFrom(s) { if (s.src === 'w') return [waste.pop()]; if (s.src === 'r') { const c = reserve.pop(); if (reserve.length) reserve[reserve.length - 1].up = true; return [c]; } return tab[s.col].splice(s.idx); }
function fillEmpty() { for (let i = 0; i < 4; i++) if (!tab[i].length && reserve.length) { const c = reserve.pop(); c.up = true; tab[i].push(c); if (reserve.length) reserve[reserve.length - 1].up = true; PP.sfx('pop'); } }
function move(s, dest) { snap(); const run = removeFrom(s);
  if (dest.f != null) found[dest.f].push(run[0]); else tab[dest.col].push(...run);
  moves++; passMoves++; stalled = false; fillEmpty(); sel = null; layout(); PP.sfx(dest.f != null ? 'coin' : 'click'); check(); }
function drawStock() { snap();
  if (!stock.length) { if (!waste.length) { undo.pop(); return; } if (!passMoves) { stalled = true; msg = 'NO NEW MOVES - TRY UNDO OR A NEW DEAL'; msgT = 3; }
    stock = waste.reverse(); waste = []; stock.forEach(c => c.up = false); passMoves = 0; PP.sfx('tick'); }
  else { for (let i = 0; i < S.draw && stock.length; i++) { const c = stock.pop(); c.up = true; waste.push(c); } PP.sfx('click'); }
  moves++; sel = null; layout(); }
function bestDest(s) { const cs = cardsOf(s); if (!cs.length) return null; const c = cs[0];
  if (cs.length === 1) { const f = foundFor(c); if (f >= 0) return { f }; }
  if (s.src === 't' && !seqOK(tab[s.col], s.idx)) return null;
  const opts = []; for (let i = 0; i < 4; i++) if (!(s.src === 't' && s.col === i) && canTab(c, i)) opts.push(i);
  opts.sort((a, b) => (tab[a].length ? 0 : 1) - (tab[b].length ? 0 : 1));
  if (opts.length && !(s.src === 't' && s.idx === 0 && !tab[opts[0]].length)) return { col: opts[0] };
  return null; }
function allMoves() { const out = [], srcs = [{ src: 'r' }, { src: 'w' }]; tab.forEach((col, i) => col.forEach((c, k) => { if (seqOK(col, k)) srcs.push({ src: 't', col: i, idx: k }); }));
  srcs.forEach(s => { const cs = cardsOf(s); if (!cs.length) return; const c = cs[0];
    if (cs.length === 1) { const f = foundFor(c); if (f >= 0) out.push({ s, dest: { f }, score: s.src === 'r' ? 12 : 10 }); }
    for (let i = 0; i < 4; i++) { if (s.src === 't' && (s.col === i || s.idx === 0 && !tab[i].length)) continue; if (canTab(c, i)) out.push({ s, dest: { col: i }, score: s.src === 'r' ? 8 : s.src === 't' && s.idx === 0 ? 6 : s.src === 'w' ? 4 : 1 }); } });
  return out.sort((a, b) => b.score - a.score); }
function giveHint() { const m = allMoves().filter(m => !(m.s.src === 't' && m.dest.col != null && m.s.idx > 0))[0]; if (m) { hint = cardsOf(m.s)[0]; hintT = 2; } else { hint = 'stock'; hintT = 2; } PP.sfx('tick'); }
const fcount = () => found.reduce((a, f) => a + f.length, 0);
function check() { if (fcount() === 52) { state = 'won'; S.won++; if (S.best == null || t < S.best) S.best = Math.round(t); S.most = 52; save(); PP.sfx('win'); C.celebrate(); } else if (fcount() > S.most) { S.most = fcount(); save(); } }
const canAuto = () => !stock.length && !waste.length && !reserve.length;
function autoStep() { for (let i = 0; i < 4; i++) { const col = tab[i]; if (!col.length) continue; const c = col[col.length - 1], f = foundFor(c); if (f >= 0) { move({ src: 't', col: i, idx: col.length - 1 }, { f }); return true; } } return false; }
function tapSrc(s) { const c = cardsOf(s)[0]; if (!c) return;
  if (sel && sel.src === s.src && sel.col === s.col && sel.idx === s.idx) { const d = bestDest(s); if (d) move(s, d); else { sel = null; PP.sfx('tick'); } return; }
  if (sel && s.src === 't' && sel.src !== 't' || sel && s.src === 't' && sel.col !== s.col) { const sc = cardsOf(sel)[0]; if (s.idx === tab[s.col].length - 1 && canTab(sc, s.col) && (sel.src !== 't' || seqOK(tab[sel.col], sel.idx))) return move(sel, { col: s.col }); }
  const d = bestDest(s); if (d && d.f != null) return move(s, d);
  if (s.src === 't' && !seqOK(tab[s.col], s.idx)) { sel = null; PP.sfx('tick'); return; }
  sel = s; PP.sfx('click'); }
let botPlay = null;
const MUS_G = PP.genSong('canfield', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt; C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter', 'KeyN')) deal(); return; }
  t += dt;
  if (autoT > 0) { autoT -= dt; if (autoT <= 0 && autoStep()) autoT = .08; return; }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint(); if (PP.hit('Space', 'KeyD')) drawStock();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (p.x > 288) return;
  if (PP.inRect(p, SX, SY, C.CW, C.CH)) return drawStock();
  if (waste.length && C.hit(waste[waste.length - 1], p)) return tapSrc({ src: 'w' });
  if (reserve.length && C.hit(reserve[reserve.length - 1], p)) return tapSrc({ src: 'r' });
  for (let i = 0; i < 4; i++) if (PP.inRect(p, FX(i), FY, C.CW, C.CH)) { if (sel) { const cs = cardsOf(sel); if (cs.length === 1 && canFound(cs[0], i)) return move(sel, { f: i }); } sel = null; return; }
  for (let i = 0; i < 4; i++) { const col = tab[i];
    for (let k = col.length - 1; k >= 0; k--) if (C.hit(col[k], p)) return tapSrc({ src: 't', col: i, idx: k });
    if (PP.inRect(p, TX(i), TY, C.CW, H - TY) && sel) { const cs = cardsOf(sel); if (cs.length && canTab(cs[0], i) && (sel.src !== 't' || sel.col !== i && seqOK(tab[sel.col], sel.idx))) return move(sel, { col: i }); } }
  sel = null;
}
const RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function render() {
  C.table('#5a2a3a', '#4e2432');
  // stock and waste
  C.slot(SX, SY); if (stock.length) { C.draw(stock[stock.length - 1], SX, SY, { hi: hintT > 0 && hint === 'stock' }); PP.text(String(stock.length), SX + 14, SY + 41, { a: 'c', c: '#ffffffaa' }); } else { if (waste.length) { g.strokeStyle = '#ffffff77'; g.lineWidth = 2; g.beginPath(); g.arc(SX + 14, SY + 19, 7, -.6, 4.4); g.stroke(); g.fillStyle = '#ffffff77'; g.beginPath(); g.moveTo(SX + 21, SY + 12); g.lineTo(SX + 23, SY + 18); g.lineTo(SX + 17, SY + 17); g.fill(); } }
  const wn = S.draw === 3 ? 3 : 1; waste.slice(-wn - 1).forEach(c => C.draw(c, c.x, c.y, { sel: sel && sel.src === 'w' && c === waste[waste.length - 1], hi: hintT > 0 && hint === c }));
  // foundations
  for (let i = 0; i < 4; i++) { C.slot(FX(i), FY); const f = found[i]; if (f.length > 1) C.draw(f[f.length - 2], FX(i), FY); if (f.length) { const c = f[f.length - 1]; C.draw(c, c.x, c.y); } else PP.text(RN[base], FX(i) + 14, FY + 15, { a: 'c', c: '#ffffff55', s: 1 }); }
  PP.text('START ' + RN[base], 196, 47, { a: 'c', c: '#ffd23f' });
  // reserve
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(RX - 2, RY - 11, C.CW + 4, 86); PP.text('RESERVE', RX + 15, RY - 9, { a: 'c', c: '#ffffffaa' });
  if (!reserve.length) C.slot(RX, RY); reserve.forEach((c, i) => C.draw(c, c.x, c.y, { sel: sel && sel.src === 'r' && i === reserve.length - 1, hi: hintT > 0 && hint === c }));
  PP.text(String(reserve.length), RX + 14, RY + 64, { a: 'c', c: reserve.length ? '#fff' : '#9fe0b0' });
  // tableau
  const targets = sel ? new Set([0, 1, 2, 3].filter(i => { const cs = cardsOf(sel); return cs.length && !(sel.src === 't' && sel.col === i) && canTab(cs[0], i); })) : new Set();
  for (let i = 0; i < 4; i++) { C.slot(TX(i), TY); if (targets.has(i)) { g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(TX(i) - 2, TY - 2, C.CW + 4, H - TY); }
    tab[i].forEach((c, k) => C.draw(c, c.x, c.y, { sel: sel && sel.src === 't' && sel.col === i && k >= sel.idx, hi: hintT > 0 && hint === c })); }
  // panel
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(290, 0, 30, H);
  if (PP.button('?', 293, 4, 24, 14)) giveHint();
  if (PP.button('←', 293, 22, 24, 14, { disabled: !undo.length })) doUndo();
  if (PP.button('+', 293, 40, 24, 14)) deal();
  if (PP.button('D' + S.draw, 293, 58, 24, 14, { fill: '#c8a0ff' })) { S.draw = S.draw === 3 ? 1 : 3; save(); deal(); msg = 'NEW DEAL - DRAW ' + (S.draw === 3 ? 'THREE' : 'ONE'); msgT = 2; }
  PP.text(Math.floor(t) + 'S', 305, 120, { a: 'c', c: '#fff' }); PP.text('MV', 305, 134, { a: 'c', c: '#ffffff88' }); PP.text(String(moves), 305, 144, { a: 'c', c: '#ffd23f' });
  PP.text('OUT', 305, 160, { a: 'c', c: '#ffffff88' }); PP.text(String(fcount()), 305, 170, { a: 'c', c: '#9fe0b0' });
  if (canAuto() && state === 'play' && autoT <= 0) { if (PP.button('AUTO', 200, 182, 40, 14, { fill: '#3a9a4a' })) autoT = .05; }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 92, 290, 14); PP.text(msg, 145, 96, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', 145, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 'S   MOVES ' + moves, 145, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + S.won + '   BEST ' + S.best + 'S', 145, 96, { a: 'c', c: '#9fe0b0', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', 145, 112, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, render);
