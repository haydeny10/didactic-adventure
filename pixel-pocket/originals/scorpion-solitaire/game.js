/* Scorpion Solitaire - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2a5a');
const g = PP.x, C = CARDS;
const SX = 6, SY = 4, FX = i => 196 + i * 30, FY = 4, TX = i => 6 + i * 44.5, TY = 46;
let stock, tab, done, all = [], undo = [], moves, t, state = 'play', msg = '', msgT = 0, hint = null, hintT = 0, sel = null;
let S = PP.load('scorpion-solitaire', { won: 0, played: 0, best: null, easy: 1 });
const save = () => PP.save('scorpion-solitaire', S);
function deal() {
  const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; c.x = SX; c.y = SY; });
  tab = []; for (let i = 0; i < 7; i++) { tab.push([]); for (let k = 0; k < 7; k++) { const c = d.pop(); c.up = S.easy || i > 3 || k > 2; tab[i].push(c); } }
  stock = d; done = []; undo = []; moves = 0; t = 0; state = 'play'; hint = null; sel = null; S.played++; save(); layout(); PP.sfx('click'); }
function off(col) { if (col.length < 2) return 11; return Math.min(11, (176 - TY - C.CH) / (col.length - 1)); }
function layout() { stock.forEach(c => C.place(c, SX, SY)); done.forEach((run, i) => run.forEach(c => C.place(c, FX(i), FY)));
  tab.forEach((col, i) => { const wt = col.map((c, k) => { const n = col[k + 1]; if (!n) return 0; if (!c.up) return .5; return n.s === c.s && n.r === c.r - 1 ? .75 : 1; });
    const sum = wt.reduce((a, b) => a + b, 0), o = sum ? Math.min(11, (176 - TY - C.CH) / sum) : 11; let y = TY; col.forEach((c, k) => { C.place(c, TX(i), y); y += Math.min(c.up ? 11 : 5, wt[k] * o); }); }); }
function snap() { undo.push(JSON.stringify({ st: stock.map(c => c.id), t: tab.map(col => col.map(c => [c.id, c.up])), d: done.map(r => r.map(c => c.id)), moves })); if (undo.length > 400) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); stock = u.st.map(id => { const c = byId(id); c.up = false; return c; });
  tab = u.t.map(col => col.map(([id, up]) => { const c = byId(id); c.up = up; return c; })); done = u.d.map(r => r.map(byId)); moves = u.moves; sel = null; layout(); PP.sfx('tick'); }
// where can the run starting at tab[i][k] go?
function destFor(i, k) { const c = tab[i][k]; if (!c || !c.up) return -1;
  if (c.r === 13) { if (k === 0) return -1; for (let j = 0; j < 7; j++) if (!tab[j].length) return j; return -1; }
  for (let j = 0; j < 7; j++) { if (j === i) continue; const top = tab[j][tab[j].length - 1]; if (top && top.up && top.s === c.s && top.r === c.r + 1) return j; } return -1; }
function move(i, k, j) { snap(); const run = tab[i].splice(k); tab[j].push(...run); const nt = tab[i][tab[i].length - 1]; if (nt && !nt.up) { nt.up = true; PP.sfx('pop'); }
  moves++; sel = null; PP.sfx('click'); collect(); layout(); check(); }
function collect() { for (const col of tab) { const n = col.length; if (n < 13) continue; const run = col.slice(n - 13); if (run[0].r === 13 && run.every((c, q) => c.up && c.s === run[0].s && c.r === 13 - q)) { col.splice(n - 13); done.push(run); PP.sfx('coin'); PP.burst(FX(done.length - 1) + 14, FY + 19, 20, ['#ffd23f', '#fff'], 60, .7, 20); msg = 'SUIT COMPLETE'; msgT = 1.2; const nt = col[col.length - 1]; if (nt && !nt.up) nt.up = true; } } }
function dealStock() { if (!stock.length) return; snap(); for (let i = 0; i < 3 && stock.length; i++) { const c = stock.pop(); c.up = true; tab[i].push(c); } moves++; PP.sfx('click'); collect(); layout(); check(); }
function allMoves() { const out = []; for (let i = 0; i < 7; i++) for (let k = 0; k < tab[i].length; k++) { const j = destFor(i, k); if (j < 0) continue;
    const c = tab[i][k], under = tab[i][k - 1]; let sc = 1; if (under && !under.up) sc += 6; if (k === 0) sc += 2; if (under && under.up && under.s === c.s && under.r === c.r + 1) sc = -5; if (c.r === 13 && k > 0) sc += under && !under.up ? 2 : 0;
    out.push({ i, k, j, sc }); } return out.filter(m => m.sc > -5).sort((a, b) => b.sc - a.sc); }
function check() { if (done.length === 4) { state = 'won'; S.won++; if (S.best == null || t < S.best) S.best = Math.round(t); save(); PP.sfx('win'); C.celebrate(); return; }
  if (!stock.length && !allMoves().length) { msg = 'NO MOVES LEFT - TRY UNDO OR A NEW DEAL'; msgT = 3; } }
function giveHint() { const m = allMoves()[0]; if (m) { hint = tab[m.i][m.k]; hintT = 2; } else if (stock.length) { hint = 'stock'; hintT = 2; } else { msg = 'NO MOVES LEFT - TRY UNDO'; msgT = 2; } PP.sfx('tick'); }
const MUS_G = PP.genSong('scorpion-solitaire', true);
function update(dt) { PP.playSong(MUS_G); if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt; C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) deal(); return; }
  t += dt; if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint(); if (PP.hit('Space', 'KeyD')) dealStock();
  if (!PP.ptr.hit) return; const p = PP.ptr; if (p.y > 180) return;
  if (PP.inRect(p, SX, SY, C.CW, C.CH)) return dealStock();
  for (let i = 0; i < 7; i++) { const col = tab[i];
    for (let k = col.length - 1; k >= 0; k--) if (C.hit(col[k], p)) { const c = col[k]; if (!c.up) { PP.sfx('tick'); return; }
      if (sel && tab[sel.i][sel.k] && sel.i !== i && k === col.length - 1) { const sc = tab[sel.i][sel.k]; if (c.s === sc.s && c.r === sc.r + 1) return move(sel.i, sel.k, i); }
      const j = destFor(i, k); if (j >= 0) return move(i, k, j); sel = { i, k }; PP.sfx('tick'); msg = c.r === 13 ? 'KINGS GO TO EMPTY COLUMNS' : 'NO SPOT FOR THIS CARD YET'; msgT = 1; return; }
    if (!col.length && PP.inRect(p, TX(i), TY, C.CW, C.CH) && sel) { const sc = tab[sel.i][sel.k]; if (sc && sc.r === 13 && sel.k > 0) return move(sel.i, sel.k, i); } }
  sel = null; }
function render() { C.table('#3a2a5a', '#34264f');
  C.slot(SX, SY); if (stock.length) { C.draw(stock[stock.length - 1], SX, SY, { hi: hintT > 0 && hint === 'stock' }); PP.text('DEAL ' + stock.length, SX + 34, SY + 10, { c: '#ffffffaa' }); PP.text('ONTO 1 2 3', SX + 34, SY + 22, { c: '#ffffff66' }); }
  for (let i = 0; i < 4; i++) { C.slot(FX(i), FY, 'K'); const r = done[i]; if (r) { const c = r[r.length - 1]; C.draw(c, c.x, c.y); } }
  for (let i = 0; i < 7; i++) { C.slot(TX(i), TY, i < 3 && stock.length ? String(i + 1) : ''); tab[i].forEach((c, k) => C.draw(c, c.x, c.y, { hi: hintT > 0 && hint === c, sel: sel && sel.i === i && k >= sel.k })); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 180, W, 20); PP.text(Math.floor(t) + 'S', 6, 186, { c: '#fff' }); PP.text('MOVES ' + moves, 44, 186, { c: '#ffd23f' }); PP.text('SUITS ' + done.length + '/4', 112, 186, { c: '#c8a0ff' });
  if (PP.button('?', 228, 183, 20, 15)) giveHint(); if (PP.button('←', 251, 183, 20, 15, { disabled: !undo.length })) doUndo(); if (PP.button('+', 274, 183, 20, 15)) deal();
  if (PP.button(S.easy ? 'E' : 'C', 297, 183, 20, 15, { fill: '#c8a0ff' })) { S.easy = S.easy ? 0 : 1; save(); deal(); msg = S.easy ? 'EASY - EVERY CARD FACE UP' : 'CLASSIC - SOME CARDS FACE DOWN'; msgT = 2.5; }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 100, W, 14); PP.text(msg, W / 2, 104, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', 160, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 'S   MOVES ' + moves, 160, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + S.won + '   BEST ' + S.best + 'S', 160, 96, { a: 'c', c: '#c8a0ff', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', 160, 112, { a: 'c', c: '#fff', sh: '#000' }); } }
deal();
PP.loop(update, render);
