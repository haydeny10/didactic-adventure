/* Golf Solitaire - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a7a3a');
const g = PP.x, C = CARDS;
let cols, stock, waste, hole, scores, state, chain, undo, all, msg = '', msgT = 0, hintT = 0, hintC = null;
let stats = PP.load('golf-solitaire', { best: null, rounds: 0 });
const colPos = (i, k) => [17 + i * 42, 8 + k * 12];
function newRound() { hole = 0; scores = []; dealHole(); }
function dealHole() {
  const d = C.deck(); all = d.slice(); cols = [];
  for (let i = 0; i < 7; i++) { cols.push([]); for (let k = 0; k < 5; k++) { const c = d.pop(); c.up = true; c.x = 30; c.y = 150; const [x, y] = colPos(i, k); c.tx = x; c.ty = y; cols[i].push(c); } }
  stock = d; stock.forEach(c => { c.up = false; C.place(c, 20, 152, true); });
  waste = []; const f = stock.pop(); f.up = true; C.place(f, 58, 152); waste.push(f); chain = 0; undo = []; state = 'play'; PP.sfx('click');
}
const wtop = () => waste[waste.length - 1];
const fits = c => Math.abs(c.r - wtop().r) === 1;
function snap() { undo.push({ cols: cols.map(c => c.slice()), stock: stock.slice(), waste: waste.slice(), chain }); }
function doUndo() { const u = undo.pop(); if (!u) return; cols = u.cols; stock = u.stock; waste = u.waste; chain = u.chain; cols.forEach((col, i) => col.forEach((c, k) => { const [x, y] = colPos(i, k); C.place(c, x, y); })); stock.forEach(c => { c.up = false; C.place(c, 20, 152); }); waste.forEach(c => { c.up = true; C.place(c, 58, 152); }); PP.sfx('tick'); }
function play(i) { const col = cols[i], c = col[col.length - 1]; if (!c) return; if (!fits(c)) { PP.sfx('tick'); return; } snap(); col.pop(); C.place(c, 58, 152); waste.push(c); chain++; PP.sfx(chain > 4 ? 'power' : 'coin'); if (chain >= 5) { msg = chain + ' IN A ROW!'; msgT = 1; } check(); }
function draw1() { if (!stock.length) return; snap(); const c = stock.pop(); c.up = true; C.place(c, 58, 152); waste.push(c); chain = 0; PP.sfx('click'); check(); }
const left = () => cols.reduce((a, c) => a + c.length, 0);
function canPlay() { return cols.some(c => c.length && fits(c[c.length - 1])); }
function check() {
  if (!left()) { endHole(-stock.length); return; }
  if (!stock.length && !canPlay()) endHole(left());
}
function endHole(sc) { scores.push(sc); state = 'hole'; PP.sfx(sc <= 0 ? 'win' : sc < 6 ? 'coin' : 'lose'); if (sc <= 0) C.celebrate(); if (scores.length >= 9) { const tot = scores.reduce((a, b) => a + b, 0); stats.rounds++; if (stats.best === null || tot < stats.best) stats.best = tot; PP.save('golf-solitaire', stats); } }
function hint() { hintC = null; for (const c of cols) { const t = c[c.length - 1]; if (t && fits(t)) { hintC = t; break; } } if (!hintC) { msg = stock.length ? 'NO PLAY - DRAW A CARD' : 'NO PLAYS LEFT'; msgT = 1.2; } hintT = 1.5; }
const MUS_G = PP.genSong('golf-solitaire', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  if (state === 'hole') { if (PP.hit('Space', 'Enter') || PP.ptr.hit) { if (scores.length >= 9) newRound(); else { hole++; dealHole(); } } return; }
  if (PP.hit('Space', 'KeyD')) draw1(); if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) hint();
  for (let i = 0; i < 7; i++) if (PP.hit('Digit' + (i + 1))) play(i);
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (PP.inRect(p, 20, 152, C.CW, C.CH)) return draw1();
  for (let i = 0; i < 7; i++) { const col = cols[i], c = col[col.length - 1]; if (c && C.hit(c, p)) return play(i); }
}
function draw() {
  C.table('#2a7a3a', '#246c33');
  /* golf flag decoration */
  PP.rect(300, 110, 1, 26, '#fff'); PP.rect(301, 110, 10, 6, '#e0503a'); g.fillStyle = '#1a4a24'; g.beginPath(); g.ellipse(301, 137, 8, 2, 0, 0, 7); g.fill();
  cols.forEach((col, i) => { if (!col.length) C.slot(colPos(i, 0)[0], colPos(i, 0)[1]); col.forEach((c, k) => C.draw(c, c.x, c.y, { hi: k === col.length - 1 && (hintT > 0 && hintC === c), dim: k < col.length - 1 ? false : false })); const t = col[col.length - 1]; if (t && fits(t) && state === 'play' && PP.isTouch) {} });
  if (stock.length) { for (let i = Math.min(3, stock.length - 1); i >= 0; i--) C.draw({ up: false }, 20 - i, 152 - i, { shadow: i === 0 }); PP.text('' + stock.length, 34, 142, { a: 'c', c: '#fff' }); } else C.slot(20, 152, '×');
  waste.slice(-2).forEach(c => C.draw(c, c.x, c.y));
  for (const c of all) if (!waste.includes(c) && !stock.includes(c) && !cols.some(col => col.includes(c))) {}
  PP.box(100, 146, 132, 48, '#00000055', '#00000088');
  PP.text('HOLE ' + (hole + 1) + ' OF 9', 106, 150, { c: '#ffd23f' }); PP.text('CARDS LEFT ' + left(), 106, 160, { c: '#fff' }); PP.text('TOTAL ' + scores.reduce((a, b) => a + b, 0), 106, 170, { c: '#fff' }); PP.text('RUN ' + chain, 106, 180, { c: chain >= 5 ? '#ffd23f' : '#9fe0b0' });
  for (let i = 0; i < 9; i++) PP.rect(196 + (i % 3) * 10, 152 + Math.floor(i / 3) * 10, 8, 8, i < scores.length ? (scores[i] <= 0 ? '#ffd23f' : '#fff') : i === hole ? '#9fe0b0' : '#00000055');
  if (PP.button('UNDO', 240, 150, 52, 14, { disabled: !undo.length })) doUndo(); if (PP.button('HINT', 240, 168, 52, 14)) hint();
  PP.text('PLAY ONE HIGHER OR LOWER', 160, 112, { a: 'c', c: '#ffffff88' });
  if (msgT > 0) PP.text(msg, 160, 124, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (state === 'hole') { if (scores[scores.length - 1] <= 0) C.drawParty(1 / 60); g.fillStyle = '#000000aa'; g.fillRect(40, 30, 240, 90); const sc = scores[scores.length - 1];
    if (scores.length >= 9) { const tot = scores.reduce((a, b) => a + b, 0); PP.text('ROUND OVER!', W / 2, 40, { a: 'c', c: '#ffd23f', s: 2 }); PP.text('TOTAL SCORE ' + tot, W / 2, 66, { a: 'c', c: '#fff' }); PP.text('BEST ROUND ' + stats.best + '  (LOWER IS BETTER)', W / 2, 80, { a: 'c', c: '#9fe0b0' }); PP.text('TAP FOR A NEW ROUND', W / 2, 104, { a: 'c', c: '#fff' }); }
    else { PP.text(sc <= 0 ? 'CLEARED!' : 'HOLE ' + (hole + 1) + ' DONE', W / 2, 40, { a: 'c', c: sc <= 0 ? '#ffd23f' : '#fff', s: 2 }); PP.text('SCORE ' + sc + (sc < 0 ? '  (SPARE CARDS COUNT AS BONUS)' : '  (CARDS LEFT)'), W / 2, 66, { a: 'c', c: '#fff' }); PP.text('LOWEST SCORE WINS', W / 2, 80, { a: 'c', c: '#9fe0b0' }); PP.text('TAP FOR THE NEXT HOLE', W / 2, 104, { a: 'c', c: '#fff' }); } }
}
newRound();
PP.loop(update, draw);
