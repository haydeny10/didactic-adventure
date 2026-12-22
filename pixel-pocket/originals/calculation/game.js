/* Calculation - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#1a4a5a');
const g = PP.x, C = CARDS;
const SX = 12, SY = 8, HX = 12, HY = 62, FX = i => 84 + i * 58, FY = 8, WX = i => 84 + i * 58, WY = 62;
let stock, hand, found, waste, all = [], undo = [], moves, t, state = 'play', msg = '', msgT = 0, hint = null, hintT = 0, pass = 1, sel = null;
let S = PP.load('calculation', { won: 0, played: 0, best: null, easy: 1 });
const save = () => PP.save('calculation', S);
const need = i => { const f = found[i], top = f[f.length - 1]; return top.r === 13 ? 0 : (top.r + i) % 13 + 1; };
function deal() { const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; c.x = SX; c.y = SY; }); found = [];
  for (let i = 0; i < 4; i++) { const k = d.findIndex(c => c.r === i + 1); const c = d.splice(k, 1)[0]; c.up = true; found.push([c]); }
  stock = d; hand = null; waste = [[], [], [], []]; undo = []; moves = 0; t = 0; state = 'play'; pass = 1; sel = null; S.played++; save(); layout(); PP.sfx('click'); }
function off(p) { return p.length < 2 ? 11 : Math.min(11, (176 - WY - C.CH) / (p.length - 1)); }
function layout() { stock.forEach(c => C.place(c, SX, SY)); if (hand) C.place(hand, HX, HY); found.forEach((f, i) => f.forEach(c => C.place(c, FX(i), FY))); waste.forEach((p, i) => { const o = off(p); p.forEach((c, k) => C.place(c, WX(i), WY + k * o)); }); }
function snap() { undo.push(JSON.stringify({ st: stock.map(c => c.id), h: hand ? hand.id : null, f: found.map(f => f.map(c => c.id)), w: waste.map(p => p.map(c => c.id)), moves, pass })); if (undo.length > 300) undo.shift(); }
const byId = id => all.find(c => c.id === id);
function doUndo() { if (!undo.length) return; const u = JSON.parse(undo.pop()); stock = u.st.map(id => { const c = byId(id); c.up = false; return c; }); hand = u.h != null ? byId(u.h) : null; if (hand) hand.up = true; found = u.f.map(f => f.map(byId)); waste = u.w.map(p => p.map(id => { const c = byId(id); c.up = true; return c; })); moves = u.moves; pass = u.pass; sel = null; layout(); PP.sfx('tick'); }
const fFor = c => { for (let i = 0; i < 4; i++) if (need(i) === c.r) return i; return -1; };
function draw() { if (hand) { msg = 'PLACE THE CARD IN YOUR HAND FIRST'; msgT = 1.3; PP.sfx('tick'); return; }
  if (!stock.length) { if (S.easy && pass < 2 && waste.some(p => p.length)) { snap(); for (let i = 3; i >= 0; i--) { stock.push(...waste[i].reverse()); waste[i] = []; } stock.forEach(c => c.up = false); pass++; layout(); msg = 'SECOND PASS THROUGH THE STOCK'; msgT = 1.6; PP.sfx('tick'); } else { msg = 'THE STOCK IS EMPTY'; msgT = 1.2; } return; }
  snap(); hand = stock.pop(); hand.up = true; moves++; layout(); PP.sfx('click'); }
function toFound(src, i) { snap(); const c = src === 'h' ? hand : waste[src].pop(); if (src === 'h') hand = null; found[i].push(c); moves++; sel = null; layout(); PP.sfx('coin'); check(); }
function toWaste(i) { if (!hand) return; snap(); waste[i].push(hand); hand = null; moves++; sel = null; layout(); PP.sfx('click'); check(); }
function check() { if (found.every(f => f[f.length - 1].r === 13)) { state = 'won'; S.won++; if (S.best == null || t < S.best) S.best = Math.round(t); save(); PP.sfx('win'); C.celebrate(); return; }
  if (!stock.length && !hand && !(S.easy && pass < 2) && !waste.some(p => p.length && fFor(p[p.length - 1]) >= 0)) { msg = 'NO MOVES LEFT - TRY UNDO OR A NEW DEAL'; msgT = 3; } }
function giveHint() { let h = null; if (hand && fFor(hand) >= 0) h = hand; else for (const p of waste) if (p.length && fFor(p[p.length - 1]) >= 0) { h = p[p.length - 1]; break; }
  if (h) { hint = h; hintT = 2; } else if (hand) { msg = 'PARK IT ON A WASTE PILE'; msgT = 1.6; } else { hint = 'stock'; hintT = 2; } PP.sfx('tick'); }
const MUS_G = PP.genSong('calculation', true);
function update(dt) { PP.playSong(MUS_G); if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt; C.step(all, dt);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) deal(); return; }
  t += dt; if (PP.hit('KeyZ', 'Backspace')) doUndo(); if (PP.hit('KeyH')) giveHint(); if (PP.hit('Space', 'KeyD')) draw();
  for (let i = 0; i < 4; i++) if (PP.hit('Digit' + (i + 1))) { if (hand) toWaste(i); }
  if (!PP.ptr.hit) return; const p = PP.ptr; if (p.y > 180) return;
  if (PP.inRect(p, SX, SY, C.CW, C.CH)) return draw();
  if (hand && C.hit(hand, p)) { const f = fFor(hand); if (f >= 0) return toFound('h', f); sel = 'h'; msg = 'TAP A WASTE PILE TO PARK IT'; msgT = 1.2; PP.sfx('tick'); return; }
  for (let i = 0; i < 4; i++) if (PP.inRect(p, FX(i), FY, C.CW, C.CH)) { if (hand && need(i) === hand.r) return toFound('h', i); if (typeof sel === 'number' && waste[sel].length && need(i) === waste[sel][waste[sel].length - 1].r) return toFound(sel, i); return; }
  for (let i = 0; i < 4; i++) { if (PP.inRect(p, WX(i) - 6, WY, C.CW + 12, 176 - WY)) { if (hand) return toWaste(i); const pl = waste[i]; if (pl.length) { const f = fFor(pl[pl.length - 1]); if (f >= 0) return toFound(i, f); sel = i; msg = 'THAT CARD IS NOT NEEDED YET'; msgT = 1; PP.sfx('tick'); } return; } }
  sel = null; }
const RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function render() { C.table('#1a4a5a', '#174452');
  C.slot(SX, SY); if (stock.length) { C.draw(stock[stock.length - 1], SX, SY, { hi: hintT > 0 && hint === 'stock' }); } PP.text(String(stock.length), SX + 14, SY + 41, { a: 'c', c: '#ffffffaa' }); if (S.easy) PP.text('PASS ' + pass + '/2', SX + 14, SY + 50, { a: 'c', c: '#ffffff66' });
  C.slot(HX, HY, 'HAND'); if (hand) C.draw(hand, hand.x, hand.y, { hi: hintT > 0 && hint === hand, sel: sel === 'h' });
  for (let i = 0; i < 4; i++) { const f = found[i]; if (f.length > 1) C.draw(f[f.length - 2], FX(i), FY); const c = f[f.length - 1]; C.draw(c, c.x, c.y);
    const n = need(i); PP.text('+' + (i + 1), FX(i) + C.CW + 4, FY + 6, { c: '#9fe0f0' }); PP.text(n ? 'NEXT' : 'DONE', FX(i) + C.CW + 4, FY + 18, { c: '#ffffff88' }); if (n) PP.text(RN[n], FX(i) + C.CW + 4, FY + 28, { c: S.easy ? '#ffd23f' : '#ffffffaa' }); }
  for (let i = 0; i < 4; i++) { C.slot(WX(i), WY, String(i + 1)); const pl = waste[i]; pl.forEach((c, k) => { const top = k === pl.length - 1; C.draw(c, c.x, c.y, { hi: (hintT > 0 && hint === c) || (S.easy && top && fFor(c) >= 0), sel: sel === i && top }); }); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 180, W, 20); PP.text(Math.floor(t) + 'S', 6, 186, { c: '#fff' }); PP.text('MOVES ' + moves, 44, 186, { c: '#ffd23f' }); PP.text('HOME ' + found.reduce((a, f) => a + f.length, 0) + '/52', 112, 186, { c: '#9fe0f0' });
  if (PP.button('?', 228, 183, 20, 15)) giveHint(); if (PP.button('←', 251, 183, 20, 15, { disabled: !undo.length })) doUndo(); if (PP.button('+', 274, 183, 20, 15)) deal();
  if (PP.button(S.easy ? 'E' : 'C', 297, 183, 20, 15, { fill: '#c8a0ff' })) { S.easy = S.easy ? 0 : 1; save(); deal(); msg = S.easy ? 'EASY - TWO PASSES AND HELPFUL HIGHLIGHTS' : 'CLASSIC - ONE PASS THROUGH THE STOCK'; msgT = 2.5; }
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 100, W, 14); PP.text(msg, W / 2, 104, { a: 'c', c: '#fff' }); }
  if (state === 'won') { C.drawParty(1 / 60); PP.text('YOU WIN!', 160, 60, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('TIME ' + Math.floor(t) + 'S   MOVES ' + moves, 160, 84, { a: 'c', c: '#fff', sh: '#000' }); PP.text('WINS ' + S.won + '   BEST ' + S.best + 'S', 160, 96, { a: 'c', c: '#9fe0f0', sh: '#000' }); PP.text('TAP FOR A NEW DEAL', 160, 112, { a: 'c', c: '#fff', sh: '#000' }); } }
deal();
PP.loop(update, render);
