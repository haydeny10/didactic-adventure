/* Pyramid Solitaire - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#1f6b3a');
const g = PP.x, C = CARDS;
let pyr, stock, waste, sel, passes, score, state, msgT = 0, msg = '', hintT = 0, hintCards = [], undo = [];
let stats = PP.load('pyramid-solitaire', { won: 0, played: 0, best: 0 });
const val = c => c.r;
const pos = (i, j) => [W / 2 - (i + 1) * 31 / 2 + j * 31, 6 + i * 17];
function deal() {
  const d = C.deck(); pyr = []; for (let i = 0; i < 7; i++) { pyr.push([]); for (let j = 0; j <= i; j++) { const c = d.pop(); c.up = true; const [x, y] = pos(i, j); c.x = W / 2 - 14; c.y = -50; c.tx = x; c.ty = y; pyr[i].push(c); } }
  stock = d; stock.forEach(c => { c.up = false; C.place(c, 14, 156, true); }); waste = []; sel = null; passes = 1; score = 0; state = 'play'; undo = []; stats.played++; PP.save('pyramid-solitaire', stats); PP.sfx('click');
}
const free = (i, j) => pyr[i][j] && (i === 6 || (!pyr[i + 1][j] && !pyr[i + 1][j + 1]));
function freeCards() { const out = []; for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) if (free(i, j)) out.push({ c: pyr[i][j], i, j }); if (waste.length) out.push({ c: waste[waste.length - 1], w: true }); if (stock.length) out.push({ c: stock[stock.length - 1], st: true }); return out; }
function remove(e) { if (e.w) waste.pop(); else if (e.st) stock.pop(); else pyr[e.i][e.j] = null; }
function snapshot() { undo.push(JSON.stringify({ p: pyr.map(r => r.map(c => c && c.id)), s: stock.map(c => c.id), w: waste.map(c => c.id), passes, score })); if (undo.length > 60) undo.shift(); }
let all = []; function byId(id) { return all.find(c => c.id === id); }
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); pyr = u.p.map((r, i) => r.map((id, j) => { if (id == null) return null; const c = byId(id); c.up = true; const [x, y] = pos(i, j); C.place(c, x, y); return c; })); stock = u.s.map(id => { const c = byId(id); c.up = false; C.place(c, 14, 156); return c; }); waste = u.w.map(id => { const c = byId(id); c.up = true; C.place(c, 50, 156); return c; }); passes = u.passes; score = u.score; sel = null; PP.sfx('tick'); }
function anyMove() { const f = freeCards().filter(e => !e.st); if (f.some(e => e.c.r === 13)) return true; for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (f[a].c.r + f[b].c.r === 13) return true; return false; }
function hint() { const f = freeCards().filter(e => !e.st); hintCards = []; const k = f.find(e => e.c.r === 13); if (k) hintCards = [k.c]; else { outer: for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (f[a].c.r + f[b].c.r === 13) { hintCards = [f[a].c, f[b].c]; break outer; } }
  if (!hintCards.length) { if (stock.length || passes < 3) { msg = 'NO PAIRS - DRAW A CARD'; msgT = 1.5; hintCards = stock.length ? [stock[stock.length - 1]] : []; } else { msg = 'NO MOVES LEFT'; msgT = 1.5; } } hintT = 2; PP.sfx('tick'); }
function clickEntry(e) {
  if (e.c.r === 13) { snapshot(); remove(e); e.c.gone = 1; score += 5; sel = null; PP.sfx('coin'); fly(e.c); return check(); }
  if (!sel) { sel = e; PP.sfx('click'); return; }
  if (sel.c === e.c) { sel = null; return; }
  if (sel.c.r + e.c.r === 13) { snapshot(); remove(sel); remove(e); score += 10; fly(sel.c); fly(e.c); sel = null; PP.sfx('coin'); return check(); }
  sel = e; PP.sfx('click');
}
const gone = []; function fly(c) { c.tx = W + 40; c.ty = -40; gone.push(c); }
function drawStock() {
  snapshot();
  if (stock.length) { const c = stock.pop(); c.up = true; C.place(c, 50, 156); waste.push(c); PP.sfx('click'); }
  else if (passes < 3) { passes++; stock = waste.reverse(); waste = []; stock.forEach(c => { c.up = false; C.place(c, 14, 156); }); PP.sfx('tick'); }
  sel = null; check();
}
function check() {
  if (pyr.every(r => r.every(c => !c))) { state = 'won'; score += 100 + (3 - passes) * 50; stats.won++; if (score > stats.best) stats.best = score; PP.save('pyramid-solitaire', stats); PP.sfx('win'); C.celebrate(); return; }
  if (!anyMove() && !stock.length && passes >= 3) { state = 'lost'; if (score > stats.best) stats.best = score; PP.save('pyramid-solitaire', stats); PP.sfx('lose'); }
}
const MUS_G = PP.genSong('pyramid-solitaire', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  const live = pyr.flat().filter(Boolean).concat(stock, waste, gone); C.step(live, dt);
  if (state !== 'play') { if (PP.ptr.hit && PP.ptr.y > 120 || PP.hit('Space', 'Enter', 'KeyN')) deal(); return; }
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) hint(); if (PP.hit('Space', 'KeyD')) drawStock();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (PP.inRect(p, 14, 156, C.CW, C.CH)) return drawStock();
  if (PP.inRect(p, 250, 150, 64, 14)) return hint(); if (PP.inRect(p, 250, 166, 64, 14)) return doUndo(); if (PP.inRect(p, 250, 182, 64, 14)) return deal();
  for (let i = 6; i >= 0; i--) for (let j = 0; j <= i; j++) { const c = pyr[i][j]; if (c && C.hit(c, p)) { if (free(i, j)) return clickEntry({ c, i, j }); PP.sfx('tick'); return; } }
  if (waste.length && C.hit(waste[waste.length - 1], p)) return clickEntry({ c: waste[waste.length - 1], w: true });
  sel = null;
}
function draw() {
  C.table('#1f6b3a', '#1a5c32');
  for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) { const c = pyr[i][j]; if (!c) continue; C.draw(c, c.x, c.y, { sel: sel && sel.c === c, hi: hintT > 0 && hintCards.includes(c), dim: !free(i, j) }); }
  if (stock.length) C.draw(stock[stock.length - 1], 14, 156, { hi: hintT > 0 && hintCards.includes(stock[stock.length - 1]) }); else C.slot(14, 156, passes < 3 ? '↺' : '×');
  if (stock.length > 1) PP.text('' + stock.length, 28, 146, { a: 'c', c: '#fff' });
  if (waste.length) { const w = waste[waste.length - 1]; C.draw(w, w.x, w.y, { sel: sel && sel.c === w, hi: hintT > 0 && hintCards.includes(w) }); } else C.slot(50, 156);
  for (const c of gone) if (Math.abs(c.x - c.tx) > 2) C.draw(c, c.x, c.y);
  PP.text('PASS ' + passes + '/3', 84, 160, { c: '#fff' }); PP.text('SCORE ' + score, 84, 172, { c: '#ffd23f' }); PP.text('WON ' + stats.won, 84, 184, { c: '#9fe0b0' });
  PP.text('PAIRS OF 13', 194, 160, { a: 'c', c: '#ffffffaa' }); PP.text('K=13 Q=12', 194, 170, { a: 'c', c: '#ffffff77' }); PP.text('J=11 A=1', 194, 180, { a: 'c', c: '#ffffff77' });
  if (PP.button('HINT', 250, 150, 64, 14)) {} if (PP.button('UNDO', 250, 166, 64, 14, { disabled: !undo.length })) {} if (PP.button('NEW DEAL', 250, 182, 64, 14)) {}
  if (msgT > 0) PP.text(msg, W / 2, 132, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'won') { C.drawParty(1 / 60); PP.text('PYRAMID CLEARED!', W / 2, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('SCORE ' + score, W / 2, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('TAP BELOW FOR A NEW DEAL', W / 2, 100, { a: 'c', c: '#fff', sh: '#000' }); }
  if (state === 'lost') { g.fillStyle = '#00000088'; g.fillRect(0, 40, W, 70); PP.text('NO MORE MOVES', W / 2, 56, { a: 'c', c: '#ff9eb5', s: 2, sh: '#000' }); PP.text('SCORE ' + score + '   BEST ' + stats.best, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('TAP BELOW FOR A NEW DEAL', W / 2, 94, { a: 'c', c: '#fff' }); }
}
deal(); all = pyr.flat().concat(stock);
PP.loop(update, draw);
