/* Wild Eights - an original Pixel Pocket card game (match suit or rank, eights are wild) */
const W = 320, H = 200;
PP.screen(W, H, '#7a2a4a');
const g = PP.x, C = CARDS;
const NAMES = ['YOU', 'PIP', 'MOSS', 'RUBY'];
let hands, stock, pile, turn, suit, state, all, scores, wait, msg = '', msgT = 0, drawn, pickSuit, roundPts, dealer = 0;
let stats = PP.load('wild-eights', { matches: 0, wins: 0, rounds: 0 });
const SUITN = ['HEARTS', 'DIAMONDS', 'CLUBS', 'SPADES'];
const SEATS = [[W / 2, 196], [14, 80], [W / 2, 6], [W - 14, 80]];
function newMatch() { scores = [0, 0, 0, 0]; newRound(); }
function newRound() {
  const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 150, 76, true); });
  hands = [[], [], [], []];
  for (let k = 0; k < 7; k++) for (let p = 0; p < 4; p++) hands[p].push(d.pop());
  hands[0].forEach(c => c.up = true);
  stock = d; let f = stock.pop(); while (f.r === 8) { stock.unshift(f); f = stock.pop(); }
  f.up = true; pile = [f]; suit = f.s; turn = (dealer + 1) % 4; dealer = (dealer + 1) % 4;
  state = 'play'; wait = .6; drawn = 0; pickSuit = false; layout(); PP.sfx('click');
}
function handPos(p, i, n) {
  if (p === 0) { const sp = Math.min(30, (290 - C.CW) / Math.max(1, n - 1)); const w = sp * (n - 1) + C.CW; return [W / 2 - w / 2 + i * sp, 156]; }
  const sp = Math.min(8, 60 / Math.max(1, n - 1));
  if (p === 2) return [W / 2 - (sp * (n - 1) + C.CW) / 2 + i * sp, 8];
  return [p === 1 ? 8 : W - 8 - C.CW, 46 + i * sp * .8];
}
function layout() {
  hands.forEach((h, p) => h.forEach((c, i) => { const [x, y] = handPos(p, i, h.length); C.place(c, x, y); }));
  stock.forEach(c => C.place(c, 128, 76)); pile.forEach(c => C.place(c, 164, 76));
}
const topC = () => pile[pile.length - 1];
const legal = c => c.r === 8 || c.s === suit || c.r === topC().r;
const val = c => c.r === 8 ? 50 : c.r > 10 ? 10 : c.r;
function refill() { if (stock.length) return true; if (pile.length < 2) return false; const t = pile.pop(); stock = PP.shuffle(pile); stock.forEach(c => c.up = false); pile = [t]; msg = 'RESHUFFLE'; msgT = 1; return true; }
function drawCard(p) { if (!refill()) return null; const c = stock.pop(); c.up = p === 0; hands[p].push(c); if (p === 0) hands[0].sort((a, b) => a.s - b.s || a.r - b.r); layout(); PP.sfx('tick'); return c; }
function playCard(p, c, s) {
  const h = hands[p]; h.splice(h.indexOf(c), 1); c.up = true; pile.push(c); suit = c.r === 8 ? s : c.s;
  if (c.r === 8) { msg = NAMES[p] + ' CHOSE ' + SUITN[suit]; msgT = 1.6; PP.sfx('power'); } else PP.sfx('coin');
  layout(); drawn = 0;
  if (!h.length) return endRound(p);
  next();
}
function next() { turn = (turn + 1) % 4; wait = turn ? .7 : 0; drawn = 0; }
function endRound(p) {
  roundPts = 0; hands.forEach((h, q) => { if (q !== p) { h.forEach(c => { roundPts += val(c); c.up = true; }); } });
  scores[p] += roundPts; state = 'round'; stats.rounds++;
  if (p === 0) { PP.sfx('win'); C.celebrate(); } else PP.sfx('lose');
  if (scores.some(s => s >= 100)) { state = 'match'; stats.matches++; if (scores[0] === Math.max(...scores)) stats.wins++; }
  PP.save('wild-eights', stats); winner = p;
}
let winner = 0;
function bestSuit(h) { const n = [0, 0, 0, 0]; h.forEach(c => { if (c.r !== 8) n[c.s]++; }); return n.indexOf(Math.max(...n)); }
function cpu(p) {
  const h = hands[p]; const ok = h.filter(legal);
  if (ok.length) {
    const non8 = ok.filter(c => c.r !== 8);
    // prefer shedding high cards, keep eights unless someone is about to win
    const danger = hands.some((o, q) => q !== p && o.length <= 2);
    let c = non8.length && !(danger && ok.some(c => c.r === 8) && non8.length === 0) ? non8.sort((a, b) => val(b) - val(a))[0] : ok[0];
    playCard(p, c, bestSuit(h.filter(x => x !== c)));
    return;
  }
  if (drawn < 3 && drawCard(p)) { drawn++; wait = .35; return; }
  msg = NAMES[p] + ' PASSES'; msgT = 1; next();
}
function youDraw() {
  if (hands[0].some(legal)) { msg = 'YOU HAVE A CARD TO PLAY'; msgT = 1; PP.sfx('tick'); return; }
  if (drawn >= 3 || !drawCard(0)) { msg = 'YOU PASS'; msgT = 1; next(); return; }
  drawn++; if (!hands[0].some(legal) && drawn >= 3) { msg = 'NO LUCK - YOU PASS'; msgT = 1.2; next(); }
}
let pending = null;
const MUS_G = PP.genSong('wild-eights', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt;
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { if (state === 'match') newMatch(); else newRound(); } return; }
  if (pickSuit) {
    for (let s = 0; s < 4; s++) if (PP.tapped(88 + s * 38, 120, 32, 26) || PP.hit('Digit' + (s + 1))) { pickSuit = false; playCard(0, pending, s); }
    return;
  }
  if (turn) { wait -= dt; if (wait <= 0) cpu(turn); return; }
  if (PP.hit('Space', 'KeyD')) youDraw();
  if (!PP.ptr.hit) return; const p = PP.ptr;
  if (PP.inRect(p, 124, 72, C.CW + 6, C.CH + 6)) return youDraw();
  const h = hands[0];
  for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, p)) { if (!legal(c)) { PP.sfx('tick'); msg = 'MATCH ' + SUITN[suit] + ' OR ' + C.RN[topC().r]; msgT = 1; return; } if (c.r === 8 && h.length > 1) { pending = c; pickSuit = true; PP.sfx('click'); return; } return playCard(0, c, c.s); } }
}
function draw() {
  C.table('#7a2a4a', '#6c2441');
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(160, 95, 120, 52, 0, 0, 7); g.fill();
  /* stock */
  if (stock.length) { for (let i = Math.min(3, stock.length - 1); i >= 0; i--) C.draw({ up: false }, 128 - i, 76 - i, { shadow: i === 0 }); }
  else C.slot(128, 76);
  if (!turn && state === 'play' && !hands[0].some(legal) && !pickSuit && Math.sin(PP.time * 6) > 0) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(124.5, 71.5, C.CW + 4, C.CH + 4); PP.text('DRAW', 142, 118, { a: 'c', c: '#ffd23f' }); }
  pile.slice(-3).forEach(c => C.draw(c, c.x, c.y));
  /* suit marker */
  PP.box(198, 80, 30, 30, '#fffdf6', '#1e1e2e'); g.drawImage(C.suitBig[suit], 206, 88);
  PP.text('SUIT', 213, 113, { a: 'c', c: '#ffffffaa' });
  /* opponents */
  for (let p = 1; p < 4; p++) {
    hands[p].forEach(c => C.draw(c, c.x, c.y));
    const [sx, sy] = p === 2 ? [W / 2, 50] : p === 1 ? [22, 38] : [W - 22, 38];
    PP.text(NAMES[p] + ' ' + hands[p].length, sx, sy, { a: 'c', c: turn === p ? '#ffd23f' : '#fff', sh: '#000' });
  }
  const t = hands[0].length;
  hands[0].forEach(c => C.draw(c, c.x, c.y - (!turn && state === 'play' && legal(c) ? 4 : 0), { dim: !turn && state === 'play' && !legal(c), sel: pending === c && pickSuit }));
  /* scores */
  PP.box(4, 4, 96, 30, '#00000055', '#00000088');
  for (let p = 0; p < 4; p++) PP.text(NAMES[p] + ' ' + scores[p], 8 + (p % 2) * 48, 8 + Math.floor(p / 2) * 12, { c: p ? '#fff' : '#ffd23f' });
  PP.text('TO 100', W - 6, 190, { a: 'r', c: '#ffffff55' });
  if (!turn && state === 'play' && !pickSuit) PP.text('YOUR TURN', W / 2, 144, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (msgT > 0) PP.text(msg, W / 2, 62, { a: 'c', c: '#fff', sh: '#000' });
  if (pickSuit) {
    g.fillStyle = '#000000aa'; g.fillRect(78, 100, 164, 52); PP.text('PICK A NEW SUIT', W / 2, 106, { a: 'c', c: '#ffd23f' });
    for (let s = 0; s < 4; s++) { PP.box(88 + s * 38, 120, 32, 26, '#fffdf6', '#1e1e2e'); g.drawImage(C.suitBig[s], 97 + s * 38, 126); }
  }
  if (state !== 'play') {
    if (winner === 0) C.drawParty(1 / 60);
    g.fillStyle = '#000000bb'; g.fillRect(50, 56, 220, 84);
    if (state === 'match') { const best = Math.max(...scores), w = scores.indexOf(best); PP.text(w === 0 ? 'YOU WIN THE MATCH!' : NAMES[w] + ' WINS THE MATCH', W / 2, 64, { a: 'c', c: '#ffd23f', s: 2 }); PP.text('MATCHES WON ' + stats.wins + ' OF ' + stats.matches, W / 2, 96, { a: 'c', c: '#fff' }); }
    else { PP.text(winner === 0 ? 'YOU WIN THE ROUND!' : NAMES[winner] + ' WINS THE ROUND', W / 2, 64, { a: 'c', c: winner === 0 ? '#ffd23f' : '#fff', s: 2 }); PP.text('+' + roundPts + ' POINTS FROM CARDS LEFT', W / 2, 92, { a: 'c', c: '#fff' }); PP.text('FIRST TO 100 WINS', W / 2, 104, { a: 'c', c: '#ffffffaa' }); }
    PP.text('TAP TO CONTINUE', W / 2, 124, { a: 'c', c: '#9fe0b0' });
  }
}
newMatch();
PP.loop(update, draw);
