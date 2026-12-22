/* Euchre - an original Pixel Pocket version of the classic partnership card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a4a2a');
const g = PP.x, C = CARDS;
const NAMES = ['YOU', 'ROSA', 'MILO', 'BEA'], GOAL = 10, SN = ['HEARTS', 'DIAMONDS', 'CLUBS', 'SPADES'];
let hands, score, tricks, trick, turn, state, all, dealer = 0, wait, msg = '', msgT = 0, last, up, kitty, trump, maker, bidTurn, round, passes, alone;
let stats = PP.load('euchre', { games: 0, wins: 0, euchres: 0 });
const rk = c => c.r === 1 ? 14 : c.r;
const team = p => p % 2;
const left = t => t ^ 1;                                   // same-colour suit
const es = c => (trump != null && c.r === 11 && c.s === left(trump)) ? trump : c.s;   // effective suit
function power(c, ls) { if (es(c) === trump) return c.r === 11 ? (c.s === trump ? 200 : 190) : 100 + rk(c); return c.s === ls ? rk(c) : 0; }
function newGame() { score = [0, 0]; dealer = Math.floor(Math.random() * 4); deal(); }
function deal() {
  dealer = (dealer + 1) % 4; trump = null; maker = null; alone = false;
  const d = C.deck().filter(c => c.r === 1 || c.r >= 9); PP.shuffle(d); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 146, 80, true); });
  hands = [[], [], [], []]; for (let i = 0; i < 20; i++) hands[(dealer + 1 + i) % 4].push(d[i]);
  kitty = d.slice(20); up = kitty[0]; up.up = true; C.place(up, 146, 56);
  kitty.slice(1).forEach((c, i) => C.place(c, 152 + i, 58 - i));
  hands[0].forEach(c => c.up = true); sortHand(); tricks = [0, 0, 0, 0]; trick = [];
  bidTurn = (dealer + 1) % 4; round = 1; passes = 0; state = 'bid'; wait = .8; layout(); PP.sfx('click');
}
function sortHand() { const key = c => { const s = es(c); return (trump != null && s === trump ? 10 : [1, 3, 0, 2][s]) * 100 + power(c, s); }; hands[0].sort((a, b) => key(a) - key(b)); }
function handPos(p, i, n) {
  if (p === 0) { const sp = 34, w = sp * (n - 1) + C.CW; return [W / 2 - w / 2 + i * sp, 156]; }
  const sp = 7;
  if (p === 2) return [W / 2 - (sp * (n - 1) + C.CW) / 2 + i * sp, 6];
  return [p === 1 ? 8 : W - 8 - C.CW, 62 + i * sp];
}
const TP = [[146, 106], [106, 78], [146, 50], [186, 78]];
function layout() { hands.forEach((h, p) => h.forEach((c, i) => { const [x, y] = handPos(p, i, h.length); C.place(c, x, y); })); trick.forEach(t => C.place(t.c, TP[t.p][0], TP[t.p][1])); }
// how strong a hand is with suit t as trumps
function strength(h, t) { const old = trump; trump = t; let e = 0, tc = 0;
  h.forEach(c => { if (es(c) === t) { tc++; e += c.r === 11 ? (c.s === t ? 3.2 : 2.6) : rk(c) === 14 ? 2 : rk(c) === 13 ? 1.6 : rk(c) === 12 ? 1.3 : 1; } else if (rk(c) === 14) e += 1; });
  for (let s = 0; s < 4; s++) if (s !== t && tc >= 2 && !h.some(c => es(c) === s)) e += .5;
  trump = old; return e; }
function cpuBid(p) {
  if (round === 1) { let h = hands[p], e;
    if (p === dealer) { h = h.concat([up]); const old = trump; trump = up.s; const worst = h.slice().sort((a, b) => power(a, -1) - power(b, -1) || rk(a) - rk(b))[0]; trump = old; h = h.filter(c => c !== worst); e = strength(h, up.s); }
    else e = strength(h, up.s) + (team(p) === team(dealer) ? .9 : -.8);
    return e >= 6.2 ? up.s : null; }
  let best = null, be = 0; for (let s = 0; s < 4; s++) if (s !== up.s) { const e = strength(hands[p], s); if (e > be) { be = e; best = s; } }
  return (be >= 5.8 || p === dealer) ? best : null; }
function choose(p, s) {   // p names suit s as trumps (or passes with null)
  if (s == null) { passes++; msg = NAMES[p] + (p ? ' PASSES' : ' PASS'); msgT = .8; PP.sfx('tick');
    if (passes === 4) { round = 2; passes = 0; up.up = false; C.place(up, 152, 58); msg = 'NOBODY TOOK IT'; msgT = 1.2; }
    bidTurn = (bidTurn + 1) % 4; wait = .7; return; }
  trump = s; maker = p; msg = NAMES[p] + ' ' + (round === 1 ? (p === dealer ? (p ? 'PICKS' : 'PICK') + ' IT UP' : (p ? 'ORDERS' : 'ORDER') + ' IT UP') : (p ? 'CALLS ' : 'CALL ') + SN[s]); msgT = 1.6; PP.sfx('power');
  if (round === 1) { hands[dealer].push(up); up.up = dealer === 0; if (dealer === 0) { sortHand(); layout(); state = 'discard'; return; }
    const h = hands[dealer], worst = h.slice().sort((a, b) => power(a, -1) - power(b, -1) || rk(a) - rk(b))[0]; h.splice(h.indexOf(worst), 1); worst.up = false; C.place(worst, 152, 58); }
  startPlay(); }
function startPlay() { all.forEach(c => { if (!hands.some(h => h.includes(c))) { c.up = false; C.place(c, 240 + (kitty.indexOf(c) & 3), 108 - (kitty.indexOf(c) & 3)); } }); sortHand(); layout(); state = 'play'; turn = (dealer + 1) % 4; wait = turn ? 1 : 0; }
function legal(p, c) { if (!trick.length) return true; const ls = es(trick[0].c), h = hands[p]; if (h.some(x => es(x) === ls)) return es(c) === ls; return true; }
function winnerOf() { const ls = es(trick[0].c); let w = trick[0]; for (const t of trick) if (power(t.c, ls) > power(w.c, ls)) w = t; return w; }
function play(p, c) { const h = hands[p]; h.splice(h.indexOf(c), 1); c.up = true; trick.push({ p, c });
  PP.sfx(es(c) === trump && trick.length > 1 && es(trick[0].c) !== trump ? 'power' : 'tick'); layout();
  if (trick.length === 4) { state = 'collect'; wait = 1.1; return; } turn = (turn + 1) % 4; wait = turn ? .6 : 0; }
function collect() { const w = winnerOf().p; tricks[w]++; trick.forEach(t => { C.place(t.c, [146, -40, 146, 330][w], [240, 78, -50, 78][w]); t.c.up = false; });
  PP.sfx(team(w) === 0 ? 'coin' : 'click'); trick = []; turn = w; state = 'play'; wait = turn ? .7 : 0; if (!hands[0].length) endHand(); }
function endHand() {
  const mt = team(maker), got = tricks[mt] + tricks[mt + 2]; last = { pts: [0, 0], note: '' };
  if (got === 5) { last.pts[mt] = 2; last.note = (mt ? 'THEY' : 'YOU') + ' TOOK ALL FIVE - MARCH!'; }
  else if (got >= 3) { last.pts[mt] = 1; last.note = (mt ? 'THEY' : 'YOU') + ' MADE IT'; }
  else { last.pts[1 - mt] = 2; last.note = (mt ? 'THEY WERE' : 'YOU WERE') + ' EUCHRED!'; if (mt) stats.euchres++; }
  score[0] += last.pts[0]; score[1] += last.pts[1];
  const done = score.some(s => s >= GOAL); state = done ? 'over' : 'hand';
  if (done) { stats.games++; if (score[0] > score[1]) { stats.wins++; C.celebrate(); PP.sfx('win'); } else PP.sfx('lose'); } else PP.sfx(last.pts[0] ? 'win' : 'click');
  PP.save('euchre', stats); }
// computer play
function cpuPick(p) {
  const h = hands[p], ok = h.filter(c => legal(p, c)), byPow = (ls) => ok.slice().sort((a, b) => power(a, ls) - power(b, ls) || rk(a) - rk(b));
  const makers = team(p) === team(maker);
  if (!trick.length) { const tr = ok.filter(c => es(c) === trump).sort((a, b) => power(b, -1) - power(a, -1));
    if (makers && tr.length && tr[0].r === 11 && tr[0].s === trump) return tr[0];
    if (makers && tr.length >= 3) return tr[0];
    const aces = ok.filter(c => es(c) !== trump && rk(c) === 14); if (aces.length) return aces[0];
    const off = ok.filter(c => es(c) !== trump).sort((a, b) => rk(a) - rk(b)); if (off.length) return off[0]; return tr[tr.length - 1]; }
  const ls = es(trick[0].c), win = winnerOf(), partnerWins = win.p === (p + 2) % 4, lastToPlay = trick.length === 3, asc = byPow(ls);
  const winners = asc.filter(c => power(c, ls) > power(win.c, ls)), losers = asc.filter(c => power(c, ls) <= power(win.c, ls));
  if (partnerWins && (lastToPlay || power(win.c, ls) >= 114)) return losers.length ? losers[0] : asc[0];
  if (winners.length) return lastToPlay || trick.length === 2 ? winners[0] : winners[winners.length - 1];
  return losers.length ? losers[0] : asc[0]; }
let botPlay = null;
const MUS_G = PP.genSong('euchre', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt;
  if (state === 'hand' || state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { if (state === 'over') newGame(); else deal(); } return; }
  if (state === 'collect') { wait -= dt; if (wait <= 0) collect(); return; }
  if (state === 'bid') { if (bidTurn !== 0 || botPlay) { wait -= dt; if (wait > 0) return; choose(bidTurn, bidTurn ? cpuBid(bidTurn) : botPlay.bid()); } return; }
  if (state === 'discard') { if (botPlay) { const h = hands[0], w = h.slice().sort((a, b) => power(a, -1) - power(b, -1) || rk(a) - rk(b))[0]; discard(w); return; }
    if (!PP.ptr.hit) return; const h = hands[0]; for (let i = h.length - 1; i >= 0; i--) if (C.hit(h[i], PP.ptr)) { discard(h[i]); return; } return; }
  if (turn || botPlay) { wait -= dt; if (wait <= 0) play(turn, turn ? cpuPick(turn) : botPlay.play()); return; }
  if (!PP.ptr.hit) return; const h = hands[0];
  for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, { x: PP.ptr.x, y: PP.ptr.y + (legal(0, c) ? 4 : 0) })) { if (legal(0, c)) play(0, c); else { PP.sfx('tick'); msg = 'YOU MUST FOLLOW SUIT'; msgT = 1.2; } return; } }
}
function discard(c) { const h = hands[0]; h.splice(h.indexOf(c), 1); c.up = false; C.place(c, 152, 58); PP.sfx('click'); startPlay(); }
function render() {
  C.table('#2a4a2a', '#24422a');
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(160, 96, 74, 44, 0, 0, 7); g.fill();
  all.forEach(c => { if (!hands.some(h => h.includes(c)) && !trick.some(t => t.c === c) && (c !== up || state !== 'bid' || round === 2)) C.draw(c, c.x, c.y, { shadow: false }); });
  if (state === 'bid' && round === 1) C.draw(up, up.x, up.y, { hi: true });
  for (let p = 1; p < 4; p++) { hands[p].forEach(c => C.draw(c, c.x, c.y, { shadow: false }));
    const [x, y, al] = p === 2 ? [W / 2 - 40, 14, 'r'] : p === 1 ? [6, 52, 'l'] : [W - 6, 52, 'r'];
    const act = (state === 'play' && turn === p) || (state === 'bid' && bidTurn === p);
    PP.text(NAMES[p] + (trump != null ? ' ' + tricks[p] : ''), x, y, { a: al, c: act ? '#ffd23f' : p === 2 ? '#9fe0ff' : '#fff', sh: '#000' });
    const tags = [maker === p ? 'MAKER' : '', dealer === p ? 'DEALER' : ''].filter(Boolean).join(' ');
    if (tags) PP.text(tags, x, p === 2 ? y + 10 : y - 10, { a: al, c: maker === p ? '#ffb86a' : '#c8c8c8', sh: '#000' }); }
  trick.forEach(t => C.draw(t.c, t.c.x, t.c.y));
  const myTurn = state === 'play' && !turn;
  hands[0].forEach(c => { const ok = myTurn && legal(0, c); C.draw(c, c.x, c.y - (ok ? 4 : 0), { dim: myTurn && !ok }); });
  // score box and trumps
  PP.box(232, 4, 84, 30, '#00000055', '#00000088');
  PP.text('US', 236, 8, { c: '#9fe0ff' }); PP.text(score[0] + '/' + GOAL, 312, 8, { a: 'r', c: '#9fe0ff' });
  PP.text('THEM', 236, 20, { c: '#fff' }); PP.text(score[1] + '/' + GOAL, 312, 20, { a: 'r', c: '#fff' });
  if (trump != null) { PP.box(4, 4, 64, 30, '#f4ecd8', '#08160e'); PP.text('TRUMPS', 36, 8, { a: 'c', c: '#2a4a2a' }); g.drawImage(C.suitBig[trump], 29, 18); }
  if (trump != null) { PP.text('TRICKS', 4, 148, { c: '#ffd23f', sh: '#000' }); PP.text('US ' + (tricks[0] + tricks[2]), 4, 158, { c: '#9fe0ff', sh: '#000' }); PP.text('THEM ' + (tricks[1] + tricks[3]), 4, 168, { c: '#fff', sh: '#000' }); }
  if (maker === 0) PP.text('MAKER', 4, 180, { c: '#ffb86a', sh: '#000' }); if (dealer === 0) PP.text('DEALER', 4, 190, { c: '#c8c8c8', sh: '#000' });
  if (state === 'bid' && bidTurn === 0 && !botPlay) {
    PP.box(70, 98, 180, 54, '#10281a', '#08160e');
    if (round === 1) { PP.text(dealer === 0 ? 'PICK UP THE CARD?' : 'ORDER UP ' + SN[up.s] + '?', W / 2, 103, { a: 'c', c: '#ffd23f' }); PP.text('THE CARD GOES TO ' + (dealer === 0 ? 'YOU' : NAMES[dealer]), W / 2, 113, { a: 'c', c: '#9fe0b0' });
      if (PP.button(dealer === 0 ? 'PICK UP' : 'ORDER UP', 90, 126, 76, 18, { fill: '#5ad87a' })) choose(0, up.s); if (PP.button('PASS', 172, 126, 58, 18)) choose(0, null); }
    else { PP.text(dealer === 0 ? 'YOU MUST CALL TRUMPS' : 'CALL TRUMPS OR PASS', W / 2, 103, { a: 'c', c: '#ffd23f' });
      let k = 0; for (let s = 0; s < 4; s++) if (s !== up.s) { const bx = 90 + k * 34; if (PP.button('', bx, 118, 28, 24)) choose(0, s); g.drawImage(C.suitBig[s], bx + 7, 123); k++; }
      if (dealer !== 0 && PP.button('PASS', 194, 118, 36, 24)) choose(0, null);
    } }
  else if (state === 'bid') PP.text(round === 1 ? 'TURNED UP ' + SN[up.s] : 'CALLING TRUMPS', W / 2, 124, { a: 'c', c: '#fff', sh: '#000' });
  else if (state === 'discard') PP.text('TAP A CARD TO DISCARD', W / 2, 140, { a: 'c', c: '#ffd23f', sh: '#000' });
  else if (myTurn) PP.text('YOUR TURN', W / 2, 140, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'hand' || state === 'over') {
    const won = score[0] > score[1]; if (state === 'over' && won) C.drawParty(1 / 60);
    PP.box(40, 40, 240, 110, '#10281a', '#08160e');
    PP.text(state === 'over' ? (won ? 'YOU WIN THE GAME!' : 'ROSA AND BEA WIN') : 'HAND OVER', W / 2, 48, { a: 'c', c: '#ffd23f', s: 2 });
    PP.text(last.note, W / 2, 70, { a: 'c', c: last.note.includes('EUCHRED') ? '#ffb86a' : '#fff' });
    PP.text('TRICKS  US ' + (tricks[0] + tricks[2]) + '   THEM ' + (tricks[1] + tricks[3]), W / 2, 84, { a: 'c', c: '#c8c8c8' });
    PP.text('US ' + score[0] + (last.pts[0] ? ' (+' + last.pts[0] + ')' : ''), 110, 102, { a: 'c', c: '#9fe0ff' }); PP.text('THEM ' + score[1] + (last.pts[1] ? ' (+' + last.pts[1] + ')' : ''), 210, 102, { a: 'c', c: '#fff' });
    PP.text(state === 'over' ? 'GAMES WON ' + stats.wins + ' OF ' + stats.games + ' - TAP FOR A NEW GAME' : 'FIRST TO ' + GOAL + ' WINS - TAP TO DEAL', W / 2, 132, { a: 'c', c: '#9fe0b0' }); }
}
newGame();
PP.loop(update, render);
