/* Spades - an original Pixel Pocket version of the classic partnership card game */
const W = 320, H = 200;
PP.screen(W, H, '#1f3a5a');
const g = PP.x, C = CARDS;
const NAMES = ['YOU', 'OTTO', 'JUNE', 'FINN'], GOAL = 300;
let hands, score, bags, bids, tricks, trick, turn, state, all, broken, dealer = 3, wait, msg = '', msgT = 0, last, myBid = 3, bidTurn, trickNo;
let stats = PP.load('spades', { games: 0, wins: 0, nils: 0 });
const rk = c => c.r === 1 ? 14 : c.r;
const ORDER = [2, 1, 0, 3]; // clubs, diamonds, hearts, spades
const team = p => p % 2;
function newGame() { score = [0, 0]; bags = [0, 0]; dealer = Math.floor(Math.random() * 4); deal(); }
function deal() {
  dealer = (dealer + 1) % 4; const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 146, 80, true); });
  hands = [[], [], [], []]; for (let i = 0; i < 52; i++) hands[i % 4].push(d[i]);
  hands[0].forEach(c => c.up = true); sortHand(); tricks = [0, 0, 0, 0]; trick = []; broken = false; trickNo = 0; bids = [null, null, null, null];
  bidTurn = (dealer + 1) % 4; state = 'bid'; wait = .6; myBid = Math.max(1, Math.round(estimate(0) * 1.25 + .1)); layout(); PP.sfx('click');
}
function sortHand() { hands[0].sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s) || rk(a) - rk(b)); }
function handPos(p, i, n) {
  if (p === 0) { const sp = Math.min(22, (300 - C.CW) / Math.max(1, n - 1)), w = sp * (n - 1) + C.CW; return [W / 2 - w / 2 + i * sp, 158]; }
  const sp = Math.min(6, 60 / Math.max(1, n - 1));
  if (p === 2) return [W / 2 - (sp * (n - 1) + C.CW) / 2 + i * sp, 6];
  return [p === 1 ? 6 : W - 6 - C.CW, 44 + i * sp * .9];
}
const TP = [[146, 104], [108, 78], [146, 52], [184, 78]];
function layout() { hands.forEach((h, p) => h.forEach((c, i) => { const [x, y] = handPos(p, i, h.length); C.place(c, x, y); })); trick.forEach(t => C.place(t.c, TP[t.p][0], TP[t.p][1])); }
// how many tricks a hand should take
function estimate(p) { const h = hands[p], by = [0, 1, 2, 3].map(s => h.filter(c => c.s === s)); let e = 0;
  for (let s = 0; s < 3; s++) { const L = by[s].length, has = r => by[s].some(c => rk(c) === r); if (has(14)) e += L <= 6 ? 1 : .6; if (has(13) && L >= 2 && L <= 5) e += has(14) ? .9 : .6; if (has(12) && L >= 3 && L <= 4 && (has(14) || has(13))) e += .3; }
  const sp = by[3], sl = sp.length; sp.forEach(c => { const r = rk(c); if (r === 14) e += 1; else if (r === 13) e += sl >= 2 ? 1 : .5; else if (r === 12) e += sl >= 3 ? .8 : .2; else if (r === 11) e += sl >= 4 ? .5 : 0; });
  if (sl > 3) e += (sl - 3) * .8; for (let s = 0; s < 3; s++) { if (by[s].length === 0 && sl >= 2) e += .8; else if (by[s].length === 1 && sl >= 3) e += .4; }
  return e; }
function cpuBid(p) { const e = estimate(p), hiSp = hands[p].some(c => c.s === 3 && rk(c) >= 11), hasAce = hands[p].some(c => rk(c) === 14);
  if (e < 1.1 && !hiSp && !hasAce && hands[p].filter(c => c.s === 3).length <= 3) return 0; let b = Math.max(1, Math.round(e * 1.2 + .1));
  const pb = bids[(p + 2) % 4]; if (pb != null && pb + b > 10) b = Math.max(1, 10 - pb); return Math.min(9, b); }
function legal(p, c) { const h = hands[p];
  if (!trick.length) { if (c.s === 3 && !broken) return h.every(x => x.s === 3); return true; }
  const ls = trick[0].c.s; if (h.some(x => x.s === ls)) return c.s === ls; return true; }
function beats(a, b, ls) { if (a.s === b.s) return rk(a) > rk(b); if (a.s === 3) return true; if (b.s === 3) return false; return a.s === ls && b.s !== ls; }
function winnerOf() { const ls = trick[0].c.s; let w = trick[0]; for (const t of trick) if (beats(t.c, w.c, ls)) w = t; return w; }
function play(p, c) {
  const h = hands[p]; h.splice(h.indexOf(c), 1); c.up = true; trick.push({ p, c }); if (c.s === 3 && !broken) { broken = true; msg = 'SPADES ARE BROKEN!'; msgT = 1.3; }
  PP.sfx(c.s === 3 && trick.length > 1 && trick[0].c.s !== 3 ? 'power' : 'tick'); layout();
  if (trick.length === 4) { state = 'collect'; wait = 1.1; return; }
  turn = (turn + 1) % 4; wait = turn ? .55 : 0; }
function collect() { const w = winnerOf().p; tricks[w]++; trick.forEach(t => { C.place(t.c, [146, 6, 146, 286][w], [170, 78, -30, 78][w]); t.c.up = false; });
  PP.sfx(team(w) === 0 ? 'coin' : 'click'); trick = []; trickNo++; turn = w; state = 'play'; wait = turn ? .7 : 0; if (!hands[0].length) endHand(); }
function endHand() {
  last = { pts: [0, 0], bags: [0, 0], notes: [] };
  for (let tm = 0; tm < 2; tm++) { const a = tm, b = tm + 2; let need = 0, got = 0;
    for (const p of [a, b]) { if (bids[p] === 0) { if (tricks[p] === 0) { last.pts[tm] += 100; last.notes.push(NAMES[p] + ' MADE NIL +100'); if (p === 0) stats.nils++; } else { last.pts[tm] -= 100; last.notes.push(NAMES[p] + ' BROKE NIL -100'); last.bags[tm] += tricks[p]; } } else { need += bids[p]; got += tricks[p]; } }
    if (need) { if (got >= need) { last.pts[tm] += need * 10 + (got - need); last.bags[tm] += got - need; } else last.pts[tm] -= need * 10; }
    bags[tm] += last.bags[tm]; if (bags[tm] >= 10) { bags[tm] -= 10; last.pts[tm] -= 100; last.notes.push((tm ? 'THEM' : 'US') + ': 10 BAGS -100'); }
    score[tm] += last.pts[tm]; }
  const done = score.some(s => s >= GOAL) && score[0] !== score[1];
  state = done ? 'over' : 'hand';
  if (done) { stats.games++; if (score[0] > score[1]) { stats.wins++; C.celebrate(); PP.sfx('win'); } else PP.sfx('lose'); } else PP.sfx(last.pts[0] >= last.pts[1] ? 'win' : 'click');
  PP.save('spades', stats); }
// computer play
function cpuPick(p) {
  const h = hands[p], ok = h.filter(c => legal(p, c)), asc = ok.slice().sort((a, b) => (a.s === 3) - (b.s === 3) || rk(a) - rk(b));
  const nil = bids[p] === 0, partnerNil = bids[(p + 2) % 4] === 0, tm = team(p), need = (bids[tm] || 0) + (bids[tm + 2] || 0), have = tricks[tm] + tricks[tm + 2], satisfied = have >= need;
  if (!trick.length) {
    if (nil) return asc[0];
    const aces = ok.filter(c => c.s !== 3 && rk(c) === 14); if (aces.length && !satisfied) return aces[0];
    const spHi = ok.filter(c => c.s === 3).sort((a, b) => rk(b) - rk(a)); if (broken && spHi.length && rk(spHi[0]) >= 13 && !satisfied) return spHi[0];
    const by = [0, 1, 2].map(s => ok.filter(c => c.s === s)).filter(x => x.length).sort((a, b) => a.length - b.length);
    if (by.length) { const s = by[0]; return s.sort((a, b) => rk(a) - rk(b))[0]; } return asc[0]; }
  const ls = trick[0].c.s, win = winnerOf(), partnerWins = win.p === (p + 2) % 4, lastToPlay = trick.length === 3;
  const winners = ok.filter(c => beats(c, win.c, ls)).sort((a, b) => (a.s === 3) - (b.s === 3) || rk(a) - rk(b));
  const losers = ok.filter(c => !beats(c, win.c, ls)).sort((a, b) => (a.s === 3) - (b.s === 3) || rk(a) - rk(b));
  if (nil) { if (losers.length) return losers[losers.length - 1]; return asc[0]; }
  if (partnerNil && win.p === (p + 2) % 4 && winners.length) return winners[0]; // cover the nil partner
  if (partnerWins && (lastToPlay || rk(win.c) >= 13 || win.c.s === 3)) return losers.length ? losers[0] : asc[0];
  if (satisfied && losers.length && Math.random() < .6) return losers[losers.length - 1];
  if (winners.length) { const w = lastToPlay ? winners[0] : (winners.filter(c => c.s === ls).pop() && rk(winners.filter(c => c.s === ls).pop()) >= 13 ? winners.filter(c => c.s === ls).pop() : winners[0]); return w; }
  return losers.length ? losers[0] : asc[0];
}
let botPlay = null;
const MUS_G = PP.genSong('spades', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt;
  if (state === 'hand' || state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { if (state === 'over') newGame(); else deal(); } return; }
  if (state === 'collect') { wait -= dt; if (wait <= 0) collect(); return; }
  if (state === 'bid') {
    if (bidTurn !== 0 || botPlay) { wait -= dt; if (wait > 0) return; bids[bidTurn] = bidTurn === 0 ? botPlay.bid() : cpuBid(bidTurn); PP.sfx('tick'); nextBid(); return; }
    if (PP.hit('ArrowUp', 'ArrowRight')) myBid = Math.min(13, myBid + 1); if (PP.hit('ArrowDown', 'ArrowLeft')) myBid = Math.max(0, myBid - 1);
    if (PP.hit('Enter', 'Space')) { bids[0] = myBid; PP.sfx('click'); nextBid(); }
    return; }
  if (turn || botPlay) { wait -= dt; if (wait <= 0) play(turn, turn ? cpuPick(turn) : botPlay.play()); return; }
  if (!PP.ptr.hit) return; const h = hands[0];
  for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, { x: PP.ptr.x, y: PP.ptr.y + (legal(0, c) ? 4 : 0) })) { if (legal(0, c)) play(0, c); else { PP.sfx('tick'); msg = trick.length ? 'YOU MUST FOLLOW SUIT' : 'SPADES ARE NOT BROKEN YET'; msgT = 1.2; } return; } }
}
function nextBid() { bidTurn = (bidTurn + 1) % 4; wait = .5; if (bids.every(b => b != null)) { state = 'play'; turn = (dealer + 1) % 4; wait = turn ? .8 : 0; msg = NAMES[turn] + (turn ? ' LEADS' : ' LEAD') + ' FIRST'; msgT = 1.5; } }
function bidTxt(p) { return bids[p] == null ? '' : bids[p] === 0 ? 'NIL' : String(bids[p]); }
function render() {
  C.table('#1f3a5a', '#1b3450');
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(160, 96, 74, 44, 0, 0, 7); g.fill();
  all.forEach(c => { if (!hands.some(h => h.includes(c)) && !trick.some(t => t.c === c) && Math.abs(c.x - c.tx) + Math.abs(c.y - c.ty) > 3) C.draw(c, c.x, c.y, { shadow: false }); });
  for (let p = 1; p < 4; p++) { hands[p].forEach(c => C.draw(c, c.x, c.y, { shadow: false }));
    const [x, y, al] = p === 2 ? [W / 2 - 50, 14, 'c'] : p === 1 ? [4, 34, 'l'] : [W - 4, 34, 'r'];
    const act = (state === 'play' && turn === p) || (state === 'bid' && bidTurn === p);
    PP.text(NAMES[p] + (bids[p] != null ? ' ' + tricks[p] + '/' + bidTxt(p) : ''), x, y, { a: al, c: act ? '#ffd23f' : p === 2 ? '#9fe0ff' : '#fff', sh: '#000' }); }
  trick.forEach(t => C.draw(t.c, t.c.x, t.c.y));
  const myTurn = state === 'play' && !turn;
  hands[0].forEach(c => { const ok = myTurn && legal(0, c); C.draw(c, c.x, c.y - (ok ? 4 : 0), { dim: myTurn && !ok }); });
  // score box
  PP.box(212, 4, 104, 30, '#00000055', '#00000088');
  PP.text('US ' + score[0], 216, 8, { c: '#9fe0ff' }); PP.text('BAGS ' + bags[0], 312, 8, { a: 'r', c: '#9fe0ff' });
  PP.text('THEM ' + score[1], 216, 20, { c: '#fff' }); PP.text('BAGS ' + bags[1], 312, 20, { a: 'r', c: '#fff' });
  g.drawImage(C.suit[3], 4, 4); PP.text(broken ? 'BROKEN' : 'SAFE', 14, 5, { c: broken ? '#ff8f8f' : '#9fe0b0' });
  if (bids[0] != null) PP.text('YOU ' + tricks[0] + '/' + bidTxt(0), W / 2, 146, { a: 'c', c: myTurn ? '#ffd23f' : '#fff', sh: '#000' });
  if (state === 'bid') {
    PP.box(92, 56, 136, 84, '#0e2238', '#081422');
    if (bidTurn === 0 && !botPlay) { PP.text('YOUR BID', W / 2, 62, { a: 'c', c: '#ffd23f' }); PP.text(myBid === 0 ? 'NIL' : String(myBid), W / 2, 76, { a: 'c', s: 3, c: '#fff' });
      if (PP.button('-', 100, 78, 22, 18, { disabled: myBid <= 0 })) myBid = Math.max(0, myBid - 1); if (PP.button('+', 198, 78, 22, 18, { disabled: myBid >= 13 })) myBid = Math.min(13, myBid + 1);
      PP.text(bids[2] != null ? 'JUNE BID ' + bidTxt(2) : 'TRICKS YOU WILL TAKE', W / 2, 104, { a: 'c', c: '#9fe0ff' });
      if (PP.button('BID ' + (myBid === 0 ? 'NIL' : myBid), 120, 116, 80, 18, { fill: '#5ad87a' })) { bids[0] = myBid; PP.sfx('click'); nextBid(); } }
    else { PP.text('BIDDING', W / 2, 64, { a: 'c', c: '#ffd23f' }); for (let p = 0; p < 4; p++) PP.text(NAMES[p] + '  ' + (bids[p] == null ? (bidTurn === p ? '...' : '-') : bidTxt(p)), W / 2, 80 + p * 12, { a: 'c', c: p % 2 ? '#fff' : '#9fe0ff' }); } }
  else if (myTurn) PP.text('YOUR TURN', W / 2, 134, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'hand' || state === 'over') {
    const won = score[0] > score[1]; if (state === 'over' && won) C.drawParty(1 / 60);
    PP.box(30, 36, 260, 118, '#0e2238', '#081422');
    PP.text(state === 'over' ? (won ? 'YOU WIN THE GAME!' : 'OTTO AND FINN WIN') : 'HAND OVER', W / 2, 44, { a: 'c', c: '#ffd23f', s: 2 });
    PP.text('BID  TOOK  POINTS  TOTAL', 186, 64, { a: 'c', c: '#8aa8c8' });
    [['US', 0, 2], ['THEM', 1, 3]].forEach(([n, a, b], k) => { const y = 78 + k * 14, bd = [a, b].map(bidTxt).join('+'); PP.text(n, 42, y, { c: k ? '#fff' : '#9fe0ff' }); PP.text(bd, 122, y, { a: 'c', c: '#fff' }); PP.text(String(tricks[a] + tricks[b]), 158, y, { a: 'c', c: '#fff' }); PP.text((last.pts[k] >= 0 ? '+' : '') + last.pts[k], 202, y, { a: 'c', c: last.pts[k] >= 0 ? '#9fe0b0' : '#ff8f8f' }); PP.text(String(score[k]), 252, y, { a: 'c', c: '#ffd23f' }); });
    last.notes.slice(0, 2).forEach((n, i) => PP.text(n, W / 2, 110 + i * 10, { a: 'c', c: '#ffb86a' }));
    PP.text(state === 'over' ? 'GAMES WON ' + stats.wins + ' OF ' + stats.games + ' - TAP FOR A NEW GAME' : 'FIRST TO ' + GOAL + ' WINS - TAP TO DEAL', W / 2, 138, { a: 'c', c: '#9fe0b0' }); }
}
newGame();
PP.loop(update, render);
