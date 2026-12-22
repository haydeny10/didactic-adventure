/* Accordion Solitaire - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#4a2a5a');
const g = PP.x, C = CARDS, COLS = 11, PX = i => 6 + (i % COLS) * 28.4, PY = i => 50 + Math.floor(i / COLS) * RS(), SX = 6, SY = 6;
const RS = () => piles && piles.length > 33 ? 25 : 42;
let stock, piles, all, undo, sel, state, t, msg = '', msgT = 0, hint = null, hintT = 0;
let S = PP.load('accordion-solitaire', { played: 0, best: null, stars: 0, wins: 0 });
const save = () => PP.save('accordion-solitaire', S);
function deal() { const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; c.x = SX; c.y = SY; }); stock = d; piles = []; undo = []; sel = -1; state = 'play'; t = 0; S.played++; save(); for (let k = 0; k < 4; k++) dealOne(true); PP.sfx('click'); }
function layout() { stock.forEach(c => C.place(c, SX, SY)); piles.forEach((p, i) => p.forEach(c => C.place(c, PX(i), PY(i)))); }
const tp = i => piles[i][piles[i].length - 1];
const match = (a, b) => a.r === b.r || a.s === b.s;
function legal(i) { const r = []; if (i >= 1 && match(tp(i), tp(i - 1))) r.push(i - 1); if (i >= 3 && match(tp(i), tp(i - 3))) r.push(i - 3); return r; }
function snap() { undo.push(JSON.stringify({ s: stock.map(c => c.id), p: piles.map(p => p.map(c => c.id)) })); if (undo.length > 400) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); stock = u.s.map(id => { const c = byId(id); c.up = false; return c; }); piles = u.p.map(p => p.map(id => { const c = byId(id); c.up = true; return c; })); sel = -1; state = 'play'; layout(); PP.sfx('tick'); }
function dealOne(quiet) { if (!stock.length) return; if (!quiet) snap(); const c = stock.pop(); c.up = true; piles.push([c]); layout(); if (!quiet) PP.sfx('click'); check(); }
function move(i, j) { snap(); piles[j].push(...piles[i]); piles.splice(i, 1); sel = -1; layout(); PP.burst(PX(j) + 14, PY(j) + 18, 8, ['#ffd23f', '#fff'], 40, .4, 10); PP.sfx('coin'); check(); }
function anyMove() { for (let i = 1; i < piles.length; i++) if (legal(i).length) return true; return false; }
const starsFor = n => n <= 2 ? 3 : n <= 6 ? 2 : n <= 12 ? 1 : 0;
function check() { if (!stock.length && !anyMove() && state === 'play') { state = 'done'; const n = piles.length, st = starsFor(n); if (S.best == null || n < S.best) S.best = n; S.stars = Math.max(S.stars, st); if (n === 1) S.wins++; save(); PP.sfx(st ? 'win' : 'lose'); if (st >= 2) C.celebrate(); } }
function giveHint() { // prefer moves onto the pile 3 back, then the rightmost move
  let best = null; for (let i = piles.length - 1; i >= 1; i--) { const l = legal(i); if (l.length) { const j = l.includes(i - 3) ? i - 3 : l[0]; if (!best || j === i - 3 && best[1] !== best[0] - 3) best = [i, j]; } }
  if (best) { hint = best; hintT = 2; } else { hint = 'stock'; hintT = 2; } PP.sfx('tick'); }
const MUS_G = PP.genSong('accordion-solitaire', true);
function update(dt) { PP.playSong(MUS_G); if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt; C.step(all, dt);
  if (state === 'done') { if (PP.ptr.hit && PP.ptr.y < 180 || PP.hit('Enter')) deal(); }
  if (state === 'play') t += dt;
  if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (state !== 'play') return; if (PP.hit('KeyH')) giveHint(); if (PP.hit('Space', 'KeyD')) dealOne();
  if (!PP.ptr.hit) return; const p = PP.ptr; if (p.y > 180) return;
  if (PP.inRect(p, SX, SY, C.CW, C.CH)) return dealOne();
  for (let i = piles.length - 1; i >= 0; i--) { const c = tp(i); if (PP.inRect(p, PX(i), PY(i), 28, i + COLS < piles.length ? RS() : C.CH)) {
      if (sel >= 0 && sel !== i) { if (legal(sel).includes(i)) return move(sel, i); }
      const l = legal(i); if (!l.length) { sel = -1; msg = 'MATCH A SUIT OR RANK ONE OR THREE PILES TO THE LEFT'; msgT = 1.6; PP.sfx('tick'); return; }
      if (l.length === 1) return move(i, l[0]); sel = sel === i ? -1 : i; msg = 'TWO CHOICES - TAP WHERE IT GOES'; msgT = 1.4; PP.sfx('tick'); return; } }
  sel = -1; }
function render() { C.table('#4a2a5a', '#442652');
  C.slot(SX, SY); if (stock.length) C.draw(stock[stock.length - 1], SX, SY, { hi: hintT > 0 && hint === 'stock' }); PP.text(stock.length + ' LEFT', SX + 34, SY + 4, { c: '#ffffffaa' });
  PP.text('ACCORDION', 316, 8, { a: 'r', c: '#ffd23f', s: 2 }); PP.text('PILES ' + piles.length, 316, 26, { a: 'r', c: '#fff' }); PP.text('BEST ' + (S.best == null ? '-' : S.best), 316, 36, { a: 'r', c: '#e0c0ff' });
  const tg = [l => l <= 12, l => l <= 6, l => l <= 2]; PP.text('STARS AT 12 6 2', SX + 34, SY + 16, { c: '#e0c0ff' });
  const tgt = sel >= 0 ? legal(sel) : [];
  piles.forEach((pl, i) => { const c = tp(i); if (pl.length > 1) { const u = pl[pl.length - 2]; } C.draw(c, c.x, c.y, { sel: sel === i, hi: tgt.includes(i) || (hintT > 0 && Array.isArray(hint) && (hint[0] === i || hint[1] === i)) });
    if (pl.length > 1) { PP.rect(c.x + 18, c.y + 28, 10, 9, '#2a1a3a'); PP.text(String(pl.length), c.x + 23, c.y + 29, { a: 'c', c: '#ffd23f' }); } });
  if (piles.length <= 22 && state === 'play') { PP.text('MOVE A PILE ONTO THE ONE BESIDE IT OR THREE BACK', 160, 158, { a: 'c', c: '#ffffff55' }); PP.text('IF THE SUIT OR RANK MATCHES', 160, 168, { a: 'c', c: '#ffffff55' }); }
  PP.drawParts(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 180, W, 20); PP.text(Math.floor(t) + 'S', 6, 186, { c: '#fff' }); PP.text('MOVES ' + undo.length, 44, 186, { c: '#ffd23f' });
  if (PP.button('?', 228, 183, 20, 15)) giveHint(); if (PP.button('←', 251, 183, 20, 15, { disabled: !undo.length })) doUndo(); if (PP.button('+', 274, 183, 43, 15)) deal();
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, 34, W, 14); PP.text(msg, W / 2, 38, { a: 'c', c: '#fff' }); }
  if (state === 'done') { C.drawParty(1 / 60); const n = piles.length, st = starsFor(n); g.fillStyle = 'rgba(30,10,40,.75)'; g.fillRect(40, 56, 240, 84);
    PP.text(n === 1 ? 'ONE PILE - PERFECT!' : 'NO MORE MOVES', 160, 64, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text(n + ' PILES LEFT', 160, 86, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < st ? '#ffd23f' : '#5a3a6a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 110 + Math.sin(an) * rr); } g.fill(); }
    PP.text('TAP FOR A NEW DEAL - OR UNDO', 160, 126, { a: 'c', c: '#e0c0ff' }); } }
deal();
PP.loop(update, render);
