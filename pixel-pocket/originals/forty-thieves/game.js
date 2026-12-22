/* Forty Thieves - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a4a3a');
const g = PP.x, C = CARDS;
const SX = 4, SY = 4, WX = 36, FX = i => 76 + i * 30, FY = 4, TX = i => 4 + i * 31.4, TY = 52;
let stock, waste, tab, found, all = [], sel = null, undo = [], moves, t, state = 'play', msg = '', msgT = 0, hint = null, hintT = 0, autoT = 0, pass = 1;
let S = PP.load('forty-thieves', { won: 0, played: 0, best: null, easy: 1, most: 0 });
const save = () => PP.save('forty-thieves', S);
function deal() {
  const d = C.deck(2); all = d.slice(); d.forEach(c => { c.up = false; c.x = SX; c.y = SY; });
  tab = []; for (let i = 0; i < 10; i++) { tab.push([]); for (let k = 0; k < 4; k++) { const c = d.pop(); c.up = true; tab[i].push(c); } }
  found = [[], [], [], [], [], [], [], []]; stock = d; waste = []; pass = 1; sel = null; undo = []; moves = 0; t = 0; state = 'play'; hint = null; S.played++; save(); layout(); PP.sfx('click'); }
const maxPass = () => S.easy ? 2 : 1;
function tabOff(col) { if (col.length < 2) return 10; return Math.min(10, (176 - TY - C.CH) / (col.length - 1)); }
function layout() {
  stock.forEach(c => C.place(c, SX, SY));
  waste.forEach((c, i) => C.place(c, WX + (i === waste.length - 1 && waste.length > 1 ? 4 : 0), SY));
  found.forEach((f, i) => f.forEach(c => C.place(c, FX(i), FY)));
  tab.forEach((col, i) => { const o = tabOff(col); col.forEach((c, k) => C.place(c, TX(i), TY + k * o)); }); }
const canTab = (c, i) => { const top = tab[i][tab[i].length - 1]; return top ? top.s === c.s && top.r === c.r + 1 : true; };
const canFound = (c, i) => { const f = found[i], top = f[f.length - 1]; return top ? top.s === c.s && c.r === top.r + 1 : c.r === 1; };
const foundFor = c => { for (let i = 0; i < 8; i++) if (found[i].length && canFound(c, i)) return i; for (let i = 0; i < 8; i++) if (!found[i].length && canFound(c, i)) return i; return -1; };
function snap() { undo.push(JSON.stringify({ st: stock.map(c => c.id), w: waste.map(c => c.id), t: tab.map(col => col.map(c => c.id)), f: found.map(f => f.map(c => c.id)), moves, pass })); if (undo.length > 400) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop());
  stock = u.st.map(id => { const c = byId(id); c.up = false; return c; }); waste = u.w.map(id => { const c = byId(id); c.up = true; return c; });
  tab = u.t.map(col => col.map(byId)); found = u.f.map(f => f.map(byId)); moves = u.moves; pass = u.pass; sel = null; layout(); PP.sfx('tick'); }
const idxOf = s => s.idx != null ? s.idx : tab[s.col].length - 1;
const cardOf = s => s.src === 'w' ? waste[waste.length - 1] : tab[s.col][idxOf(s)];
const runOK = (col, k) => { for (let j = k; j < col.length - 1; j++) if (col[j].s !== col[j + 1].s || col[j].r !== col[j + 1].r + 1) return false; return true; };
const isTop = s => s.src === 'w' || idxOf(s) === tab[s.col].length - 1;
function move(s, dest) { snap(); const run = s.src === 'w' ? [waste.pop()] : tab[s.col].splice(idxOf(s));
  if (dest.f != null) found[dest.f].push(run[0]); else tab[dest.col].push(...run);
  moves++; sel = null; layout(); PP.sfx(dest.f != null ? 'coin' : 'click'); check(); }
function drawStock() {
  if (!stock.length) { if (pass < maxPass() && waste.length) { snap(); stock = waste.reverse(); waste = []; stock.forEach(c => c.up = false); pass++; moves++; layout(); PP.sfx('tick'); msg = 'LAST TIME THROUGH THE STOCK'; msgT = 1.5; } else { msg = 'THE STOCK IS EMPTY'; msgT = 1.2; PP.sfx('tick'); } return; }
  snap(); const c = stock.pop(); c.up = true; waste.push(c); moves++; sel = null; layout(); PP.sfx('click'); check(); }
function bestDest(s) { const c = cardOf(s); if (!c) return null; if (isTop(s)) { const f = foundFor(c); if (f >= 0) return { f }; }
  const opts = []; for (let i = 0; i < 10; i++) if (!(s.src === 't' && s.col === i) && canTab(c, i)) opts.push(i);
  opts.sort((a, b) => (tab[a].length ? 0 : 1) - (tab[b].length ? 0 : 1));
  if (opts.length && !(s.src === 't' && idxOf(s) === 0 && !tab[opts[0]].length)) return { col: opts[0] }; return null; }
function allMoves() { const out = [], srcs = [{ src: 'w' }]; for (let i = 0; i < 10; i++) { const col = tab[i]; if (!col.length) continue; srcs.push({ src: 't', col: i, idx: col.length - 1 }); if (S.easy) for (let k = col.length - 2; k >= 0 && runOK(col, k); k--) srcs.push({ src: 't', col: i, idx: k }); }
  srcs.forEach(s => { const c = cardOf(s); if (!c) return; if (isTop(s)) { const f = foundFor(c); if (f >= 0) out.push({ s, dest: { f }, score: 10 }); }
    for (let i = 0; i < 10; i++) { if (s.src === 't' && s.col === i) continue; if (!canTab(c, i)) continue; const empty = !tab[i].length, k = s.src === 't' ? idxOf(s) : 0;
      if (empty && s.src === 't' && k === 0) continue;
      let sc = empty ? 2 : 5; if (s.src === 't') { const under = tab[s.col][k - 1]; if (under && under.s === c.s && under.r === c.r + 1) continue; if (k === 0) sc += 3; } else sc += 1;
      out.push({ s, dest: { col: i }, score: sc }); } });
  return out.sort((a, b) => b.score - a.score); }
function giveHint() { const m = allMoves()[0]; if (m) { hint = cardOf(m.s); hintT = 2; } else if (stock.length || pass < maxPass()) { hint = 'stock'; hintT = 2; } else { msg = 'NO MOVES LEFT - TRY UNDO'; msgT = 2; } PP.sfx('tick'); }
const fcount = () => found.reduce((a, f) => a + f.length, 0);
function check() { if (fcount() === 104) { state = 'won'; S.won++; if (S.best == null || t < S.best) S.best = Math.round(t); S.most = 104; save(); PP.sfx('win'); C.celebrate(); } else if (fcount() > S.most) { S.most = fcount(); save(); }
  if (state === 'play' && !stock.length && pass >= maxPass() && !allMoves().length) { msg = 'NO MOVES LEFT - TRY UNDO OR A NEW DEAL'; msgT = 3; } }
const canAuto = () => !stock.length && !waste.length && tab.every(col => col.every((c, k) => k === 0 || (col[k - 1].s === c.s && col[k - 1].r === c.r + 1)));
function autoStep() { for (let i = 0; i < 10; i++) { const col = tab[i]; if (!col.length) continue; const f = foundFor(col[col.length - 1]); if (f >= 0) { move({ src: 't', col: i }, { f }); return true; } } return false; }
function tapSrc(s) { const c = cardOf(s); if (!c) return;
  if (sel && sel.src === s.src && sel.col === s.col && sel.idx === s.idx) { const d = bestDest(s); if (d) move(s, d); else { sel = null; PP.sfx('tick'); } return; }
  if (sel && s.src === 't' && sel.col !== s.col && isTop(s) && canTab(cardOf(sel), s.col)) return move(sel, { col: s.col });
  const d = bestDest(s); if (d && d.f != null) return move(s, d);
  sel = s; PP.sfx('click'); }
let botPlay = null;
const MUS_G = PP.genSong('forty-thieves', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt; C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter', 'KeyN')) deal(); return; }
  t += dt;
  if (autoT > 0) { autoT -= dt; if (autoT <= 0 && autoStep()) autoT = .06; return; }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint(); if (PP.hit('Space', 'KeyD')) drawStock();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (p.y > 180 && p.x > 226) return;
  if (PP.inRect(p, SX, SY, C.CW, C.CH)) return drawStock();
  if (waste.length && C.hit(waste[waste.length - 1], p)) return tapSrc({ src: 'w' });
  for (let i = 0; i < 8; i++) if (PP.inRect(p, FX(i), FY, C.CW, C.CH)) { if (sel) { const c = cardOf(sel); if (canFound(c, i)) return move(sel, { f: i }); } sel = null; return; }
  for (let i = 0; i < 10; i++) { const col = tab[i];
    if (col.length) { const top = col[col.length - 1]; if (C.hit(top, p)) return tapSrc({ src: 't', col: i, idx: col.length - 1 }); for (let k = col.length - 2; k >= 0; k--) if (C.hit(col[k], p)) { if (S.easy && runOK(col, k)) return tapSrc({ src: 't', col: i, idx: k }); PP.sfx('tick'); msg = S.easy ? 'ONLY RUNS OF ONE SUIT CAN MOVE' : 'ONLY THE TOP CARD CAN MOVE'; msgT = 1; return; } }
    if (PP.inRect(p, TX(i), TY, C.CW, 176 - TY) && sel && canTab(cardOf(sel), i)) return move(sel, { col: i }); }
  sel = null; }
function render() {
  C.table('#2a4a3a', '#264434');
  C.slot(SX, SY); if (stock.length) { C.draw(stock[stock.length - 1], SX, SY, { hi: hintT > 0 && hint === 'stock' }); } else if (pass < maxPass() && waste.length) { g.strokeStyle = '#ffffff77'; g.lineWidth = 2; g.beginPath(); g.arc(SX + 14, SY + 19, 7, -.6, 4.4); g.stroke(); }
  PP.text(String(stock.length), SX + 14, SY + 41, { a: 'c', c: '#ffffffaa' });
  waste.slice(-2).forEach(c => C.draw(c, c.x, c.y, { sel: sel && sel.src === 'w' && c === waste[waste.length - 1], hi: hintT > 0 && hint === c }));
  for (let i = 0; i < 8; i++) { C.slot(FX(i), FY, 'A'); const f = found[i]; if (f.length > 1) C.draw(f[f.length - 2], FX(i), FY); if (f.length) { const c = f[f.length - 1]; C.draw(c, c.x, c.y); } }
  const targets = sel ? new Set([...Array(10).keys()].filter(i => !(sel.src === 't' && sel.col === i) && canTab(cardOf(sel), i))) : new Set();
  for (let i = 0; i < 10; i++) { C.slot(TX(i), TY); if (targets.has(i)) { g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(TX(i) - 1, TY - 2, C.CW + 2, 130); }
    tab[i].forEach((c, k) => C.draw(c, c.x, c.y, { sel: sel && sel.src === 't' && sel.col === i && k >= idxOf(sel), hi: hintT > 0 && hint === c })); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 180, W, 20);
  PP.text(Math.floor(t) + 'S', 6, 186, { c: '#fff' }); PP.text('MOVES ' + moves, 44, 186, { c: '#ffd23f' }); PP.text('HOME ' + fcount() + '/104', 112, 186, { c: '#9fe0b0' });
  if (PP.button('?', 228, 183, 20, 15)) giveHint(); if (PP.button('←', 251, 183, 20, 15, { disabled: !undo.length })) doUndo(); if (PP.button('+', 274, 183, 20, 15)) deal();
  if (PP.button(S.easy ? 'E' : 'C', 297, 183, 20, 15, { fill: '#c8a0ff' })) { S.easy = S.easy ? 0 : 1; save(); deal(); msg = S.easy ? 'EASY - MOVE SUIT RUNS AND TWO PASSES' : 'CLASSIC - ONE CARD AT A TIME AND ONE PASS'; msgT = 2.5; }
  if (canAuto() && state === 'play' && autoT <= 0 && fcount() < 104) { if (PP.button('AUTO', 186, 183, 38, 15, { fill: '#3a9a4a' })) autoT = .05; }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 100, W, 14); PP.text(msg, W / 2, 104, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', 160, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 'S   MOVES ' + moves, 160, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + S.won + '   BEST ' + S.best + 'S', 160, 96, { a: 'c', c: '#9fe0b0', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', 160, 112, { a: 'c', c: '#fff', sh: '#000' }); }
}
deal();
PP.loop(update, render);
