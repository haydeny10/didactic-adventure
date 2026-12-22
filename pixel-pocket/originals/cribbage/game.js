/* Cribbage - an original Pixel Pocket version of the classic card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a4a2a');
const g = PP.x, C = CARDS, NAMES = ['YOU', 'CPU'], GOAL = 121;
let S = PP.load('cribbage', { games: 0, wins: 0, best: 0 });
let score, back, dealer, hands, crib, starter, all, deck, state, sel, peg, show, msg = '', msgT = 0, wait = 0, bot = null, clock = 0, winner = null, pops = [];
const val = c => Math.min(10, c.r);
const ORD = c => c.r;
function newGame() { score = [0, 0]; back = [0, 0]; dealer = Math.random() < .5 ? 0 : 1; winner = null; deal(); }
function add(p, n, why) { if (!n || winner != null) return; back[p] = score[p]; score[p] = Math.min(GOAL, score[p] + n); pops.push({ p, txt: '+' + n + ' ' + why, t: 1.6 }); PP.sfx(p ? 'click' : 'coin'); if (score[p] >= GOAL) { winner = p; state = 'over'; S.games++; if (p === 0) S.wins++; PP.save('cribbage', S); PP.sfx(p ? 'lose' : 'win'); if (!p) C.celebrate(); } }
function deal() {
  dealer = 1 - dealer; const d = C.deck(); all = d.slice(); deck = d; d.forEach(c => { c.up = false; C.place(c, 14, 76, true); });
  hands = [deck.splice(0, 6), deck.splice(0, 6)]; hands[0].forEach(c => c.up = true); sortH(0); crib = []; starter = null; sel = []; state = 'discard'; layout(); PP.sfx('click');
  msg = dealer ? 'PICK 2 CARDS FOR THE CPU CRIB' : 'PICK 2 CARDS FOR YOUR CRIB'; msgT = 99; }
function sortH(p) { hands[p].sort((a, b) => a.r - b.r || a.s - b.s); }
function layout() {
  const h0 = state === 'peg' ? peg.hand[0] : hands[0], n = h0.length; h0.forEach((c, i) => C.place(c, W / 2 - (n * 30 - 2) / 2 + i * 30, 156 - (sel.includes(c) ? 6 : 0)));
  const h1 = state === 'peg' ? peg.hand[1] : hands[1]; h1.forEach((c, i) => C.place(c, W / 2 - (h1.length * 12 + 16) / 2 + i * 12, -24));
  crib.forEach((c, i) => C.place(c, 276 + i * 2, 76 + i));
  if (state === 'peg') peg.pile.forEach((c, i) => C.place(c, 56 + i * 18, 72));
}
// ---- scoring a hand ----
function scoreHand(h4, st, isCrib) { const cs = st ? h4.concat([st]) : h4.slice(), items = []; let tot = 0;
  let f = 0; for (let m = 1; m < 1 << cs.length; m++) { let s = 0; for (let i = 0; i < cs.length; i++) if (m >> i & 1) s += val(cs[i]); if (s === 15) f++; } if (f) { tot += f * 2; items.push(['FIFTEENS', f * 2]); }
  let pr = 0; for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (cs[i].r === cs[j].r) pr++; if (pr) { tot += pr * 2; items.push([pr === 1 ? 'PAIR' : pr === 3 ? 'THREE OF A KIND' : pr === 6 ? 'FOUR OF A KIND' : pr + ' PAIRS', pr * 2]); }
  const cnt = Array(15).fill(0); cs.forEach(c => cnt[c.r]++); let r = 1; while (r <= 13) { if (!cnt[r]) { r++; continue; } let e = r, mult = 1; while (e <= 13 && cnt[e]) { mult *= cnt[e]; e++; } const L = e - r; if (L >= 3) { tot += L * mult; items.push([(mult > 1 ? mult + ' RUNS OF ' : 'RUN OF ') + L, L * mult]); } r = e; }
  if (h4.length === 4 && h4.every(c => c.s === h4[0].s)) { if (st && st.s === h4[0].s) { tot += 5; items.push(['FLUSH', 5]); } else if (!isCrib) { tot += 4; items.push(['FLUSH', 4]); } }
  if (st && h4.some(c => c.r === 11 && c.s === st.s)) { tot += 1; items.push(['NOBS', 1]); }
  return { tot, items }; }
// ---- computer discard ----
function bestDiscard(h, mine) { let best = null, bv = -1e9; const rest = all.filter(c => !h.includes(c));
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const keep = h.filter((_, k) => k !== i && k !== j); let sum = 0; for (let k = 0; k < rest.length; k += 2) sum += scoreHand(keep, rest[k]).tot; let v = sum / Math.ceil(rest.length / 2); const two = [h[i], h[j]]; let cv = (val(two[0]) + val(two[1]) === 15 ? 2 : 0) + (two[0].r === two[1].r ? 2 : 0) + (Math.abs(two[0].r - two[1].r) === 1 ? 1 : 0) + (two.some(c => c.r === 5) ? 1.5 : 0); v += mine ? cv : -cv; if (v > bv) { bv = v; best = [h[i], h[j]]; } }
  return best; }
function toCrib(p, two) { two.forEach(c => { hands[p].splice(hands[p].indexOf(c), 1); c.up = false; crib.push(c); }); }
function afterDiscard() { starter = deck.pop(); starter.up = true; C.place(starter, 14, 76); PP.sfx('power'); msgT = 0;
  if (starter.r === 11) { add(dealer, 2, 'HIS HEELS'); if (winner != null) return; }
  peg = { hand: [hands[0].slice(), hands[1].slice()], pile: [], count: 0, turn: 1 - dealer, last: null, go: [false, false], played: [] }; state = 'peg'; wait = .8; layout(); }
// ---- pegging ----
function pegPoints(pile, count) { let pts = 0, why = []; if (count === 15) { pts += 2; why.push('FIFTEEN'); } if (count === 31) { pts += 2; why.push('THIRTY-ONE'); }
  let n = 1; for (let i = pile.length - 2; i >= 0 && pile[i].r === pile[pile.length - 1].r; i--) n++; if (n >= 2) { pts += [0, 0, 2, 6, 12][n]; why.push(['', '', 'PAIR', 'THREE', 'FOUR'][n]); }
  for (let L = pile.length; L >= 3; L--) { const rs = pile.slice(-L).map(c => c.r), set = new Set(rs); if (set.size === L && Math.max(...rs) - Math.min(...rs) === L - 1) { pts += L; why.push('RUN ' + L); break; } }
  return [pts, why.join(' ')]; }
const canPlay = p => peg.hand[p].some(c => peg.count + val(c) <= 31);
function pegPlay(p, c) { peg.hand[p].splice(peg.hand[p].indexOf(c), 1); c.up = true; peg.pile.push(c); peg.played.push(c); peg.count += val(c); peg.last = p; PP.sfx('tick');
  const [pts, why] = pegPoints(peg.pile, peg.count); if (pts) add(p, pts, why); layout();
  if (peg.count === 31) return resetCount(1 - p);
  peg.turn = 1 - p; wait = .7; checkEnd(); }
function resetCount(next) { peg.toClear = peg.pile.slice(); peg.pile = []; peg.count = 0; peg.go = [false, false]; peg.turn = next; wait = .9; peg.clearT = .8; checkEnd(); }
function pegGo(p) { peg.go[p] = true; const o = 1 - p;
  if (!canPlay(o) || peg.go[o]) { if (peg.last != null && peg.count !== 31) add(peg.last, 1, peg.hand[0].length + peg.hand[1].length ? 'GO' : 'LAST CARD'); return resetCount(1 - peg.last); }
  pops.push({ p, txt: 'GO', t: 1.2 }); peg.turn = o; wait = .6; }
function checkEnd() { if (winner != null) return; if (!peg.hand[0].length && !peg.hand[1].length) { if (peg.count && peg.count !== 31 && peg.last != null) add(peg.last, 1, 'LAST CARD'); startShow(); } }
function cpuPeg(who = 1) { const opts = peg.hand[who].filter(c => peg.count + val(c) <= 31); let best = opts[0], bv = -1e9;
  for (const c of opts) { const pile = peg.pile.concat([c]), cnt = peg.count + val(c); let v = pegPoints(pile, cnt)[0] * 10; if (cnt === 5 || cnt === 21) v -= 4; if (cnt < 15 && cnt + 10 >= 15 && cnt !== 5) v -= 1; if (peg.pile.length && Math.abs(c.r - peg.pile[peg.pile.length - 1].r) <= 2 && c.r !== peg.pile[peg.pile.length - 1].r) v -= 2; v += val(c) * .1; if (v > bv) { bv = v; best = c; } } return best; }
// ---- show ----
function startShow() { hands.forEach(h => h.forEach(c => c.up = true)); crib.forEach(c => c.up = true); const nd = 1 - dealer;
  show = { steps: [{ p: nd, cards: hands[nd], crib: false }, { p: dealer, cards: hands[dealer], crib: false }, { p: dealer, cards: crib, crib: true }], i: 0, done: false };
  state = 'show'; scoreStep(); }
function scoreStep() { const st = show.steps[show.i]; st.res = scoreHand(st.cards, starter, st.crib); add(st.p, st.res.tot, st.crib ? 'CRIB' : 'HAND'); }
function nextShow() { if (state !== 'show') return; show.i++; if (show.i >= 3) { deal(); return; } scoreStep(); }
const MUS_G = PP.genSong('cribbage', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; pops.forEach(p => p.t -= dt); pops = pops.filter(p => p.t > 0);
  C.step(all, dt);
  if (state === 'over') { if (PP.ptr.hit && PP.ptr.y < 190 && !bot) newGame(); return; }
  if (state === 'discard') { if (bot) { toCrib(0, bot.discard()); toCrib(1, bestDiscard(hands[1], dealer === 1)); afterDiscard(); } return; }
  if (state === 'show') { if (bot || PP.hit('Space', 'Enter') || (PP.ptr.hit && PP.ptr.y < 190)) nextShow(); return; }
  if (state === 'peg') { if (peg.clearT > 0) { peg.clearT -= dt; if (peg.clearT <= 0) { peg.toClear.forEach(c => { c.up = false; C.place(c, 56, 72); }); } }
    wait -= dt; if (wait > 0 && !bot) return; const p = peg.turn;
    if (p === 1 || bot) { if (canPlay(p)) pegPlay(p, p === 1 ? cpuPeg() : bot.peg()); else pegGo(p); return; }
    if (!canPlay(0)) { if (wait <= -.4) pegGo(0); return; }
    if (PP.ptr.hit) { for (let i = peg.hand[0].length - 1; i >= 0; i--) { const c = peg.hand[0][i]; if (C.hit(c, PP.ptr)) { if (peg.count + val(c) <= 31) pegPlay(0, c); else { msg = 'THAT WOULD GO OVER 31'; msgT = 1.2; PP.sfx('tick'); } return; } } } }
}
function discardTap() { if (state !== 'discard' || !PP.ptr.hit) return; for (let i = hands[0].length - 1; i >= 0; i--) { const c = hands[0][i]; if (C.hit(c, PP.ptr)) { const k = sel.indexOf(c); if (k >= 0) sel.splice(k, 1); else if (sel.length < 2) sel.push(c); PP.sfx('click'); layout(); return; } } }
// ---------- drawing ----------
function board() { const x0 = 10, x1 = 310, y0 = 18; PP.box(x0 - 4, y0 - 4, x1 - x0 + 8, 30, '#a8783a', '#5a3a1a'); for (let i = 0; i < 40; i++) PP.rect(x0 + (i * 37) % (x1 - x0), y0 - 2 + (i * 11) % 26, 6, 1, '#b8884a');
  const px = n => x0 + 4 + (x1 - x0 - 8) * n / GOAL;
  for (let p = 0; p < 2; p++) { const y = y0 + 6 + p * 12; for (let n = 0; n <= GOAL; n++) PP.rect(px(n), y, 1, 1, n % 5 === 0 ? '#3a2410' : '#7a5228'); for (let n = 30; n < GOAL; n += 30) PP.rect(px(n), y - 3, 1, 7, '#3a2410');
    const col = p ? '#3a6ad8' : '#e83a3a'; PP.rect(px(back[p]) - 1, y - 3, 3, 5, '#ffd8c8'); PP.rect(px(back[p]) - 1, y - 3, 3, 5, col); PP.rect(px(back[p]), y - 2, 1, 1, '#fff'); PP.rect(px(score[p]) - 1, y - 4, 3, 6, K2(col)); PP.rect(px(score[p]) - 1, y - 4, 3, 5, col); PP.rect(px(score[p]) - 1, y - 4, 1, 1, '#fff'); }
  PP.text('121', x1 - 2, y0 + 11, { a: 'r', c: '#3a2410' }); }
const K2 = c => '#1a1008';
function render() {
  C.table('#2a4a2a', '#264426');
  board();
  PP.text('YOU ' + score[0], 10, 48, { c: '#ff8a7a' }); PP.text('CPU ' + score[1], 310, 48, { a: 'r', c: '#8ab0ff' });
  // pile area
  g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(50, 66, 220, 50);
  hands[1].forEach(c => { if (state !== 'peg' && state !== 'show') C.draw(c, c.x, c.y, { shadow: false }); }); if (state === 'peg') peg.hand[1].forEach(c => C.draw(c, c.x, c.y, { shadow: false }));
  C.draw({ up: false }, 14, 74, {}); if (starter) C.draw(starter, starter.x, starter.y); PP.text('STARTER', 28, 118, { a: 'c', c: '#a8d8a8' });
  crib.forEach(c => C.draw(c, c.x, c.y)); PP.text(dealer ? 'CPU CRIB' : 'YOUR CRIB', 292, 118, { a: 'c', c: '#a8d8a8' });
  if (state === 'peg') { peg.played.forEach(c => { if (!peg.pile.includes(c) && (peg.toClear || []).includes(c) && peg.clearT > 0) C.draw(c, c.x, c.y); }); peg.pile.forEach(c => C.draw(c, c.x, c.y));
    PP.text('COUNT ' + peg.count, W / 2, 122, { a: 'c', c: '#fff', sh: '#000' });
    const myTurn = peg.turn === 0 && !bot; peg.hand[0].forEach(c => { const ok = myTurn && peg.count + val(c) <= 31; C.draw(c, c.x, c.y - (ok ? 3 : 0), { dim: myTurn && !ok }); });
    if (myTurn && !canPlay(0)) PP.text('NO CARD FITS - GO!', W / 2, 140, { a: 'c', c: '#ffd23f', sh: '#000' }); else if (myTurn) PP.text('YOUR TURN', W / 2, 140, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  if (state === 'discard') { hands[0].forEach(c => C.draw(c, c.x, c.y, { sel: sel.includes(c) })); discardTap(); PP.text(msg, W / 2, 124, { a: 'c', c: '#ffd23f', sh: '#000' });
    if (PP.button('TO CRIB', 128, 134, 64, 14, { disabled: sel.length < 2, fill: '#ffd23f' }) && sel.length === 2) { toCrib(0, sel); sel = []; toCrib(1, bestDiscard(hands[1], dealer === 1)); layout(); afterDiscard(); } }
  pops.forEach(p => PP.text(p.txt, p.p ? W - 10 : 10, 58 + (1.6 - p.t) * 3, { a: p.p ? 'r' : 'l', c: p.p ? '#bcd0ff' : '#ffd0c8', sh: '#000' }));
  if (state === 'show') drawShow();
  if (state === 'over') { if (winner === 0) C.drawParty(1 / 60); PP.box(60, 60, 200, 80, '#1e3a1e', '#0e1e0e'); PP.text(winner === 0 ? 'YOU WIN!' : 'CPU WINS', W / 2, 70, { a: 'c', s: 2, c: winner === 0 ? '#ffd23f' : '#8ab0ff' }); PP.text(score[0] + ' - ' + score[1], W / 2, 94, { a: 'c', c: '#fff' }); PP.text('GAMES WON ' + S.wins + ' OF ' + S.games, W / 2, 108, { a: 'c', c: '#a8d8a8' }); PP.text('TAP FOR A NEW GAME', W / 2, 124, { a: 'c', c: '#a8d8a8' }); }
}
function drawShow() { const st = show.steps[show.i]; PP.box(20, 56, 280, 108, '#1e3a1e', '#0e1e0e');
  PP.text((st.p ? 'CPU ' : 'YOUR ') + (st.crib ? 'CRIB' : 'HAND'), 30, 62, { c: st.p ? '#8ab0ff' : '#ff8a7a' }); PP.text('= ' + st.res.tot, 290, 62, { a: 'r', s: 1, c: '#ffd23f' });
  st.cards.forEach((c, i) => C.draw(c, 30 + i * 30, 74)); C.draw(starter, 160, 74, { hi: true });
  st.res.items.slice(0, 6).forEach(([t, n], i) => { PP.text(t, 196, 74 + i * 9, { c: '#e8f0e8' }); PP.text(String(n), 290, 74 + i * 9, { a: 'r', c: '#ffd23f' }); }); if (!st.res.items.length) PP.text('NINETEEN - NO POINTS!', 196, 74, { c: '#a8a8a8' });
  PP.text('TAP TO ' + (show.i < 2 ? 'CONTINUE' : 'DEAL THE NEXT HAND'), W / 2, 150, { a: 'c', c: '#a8d8a8' }); }
newGame();
PP.loop(update, render);
