/* Whist - an original Pixel Pocket version of the classic partnership card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a3a5a');
const g = PP.x, C = CARDS;
const NAMES = ['YOU', 'ROSA', 'MILO', 'BEA'], SN = ['HEARTS', 'DIAMONDS', 'CLUBS', 'SPADES'];
let GOAL = 5, hands, score, tricks, trick, turn, state, all, dealer = 0, wait, msg = '', msgT = 0, last, trump, turned, played, lastTrick = null;
let stats = PP.load('whist', { games: 0, wins: 0, best: 0 });
const rk = c => c.r === 1 ? 14 : c.r, team = p => p % 2;
const power = (c, ls) => c.s === trump ? 100 + rk(c) : c.s === ls ? rk(c) : 0;
function newGame() { score = [0, 0]; dealer = Math.floor(Math.random() * 4); deal(); }
function deal() {
  dealer = (dealer + 1) % 4; const d = C.deck(); PP.shuffle(d); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 146, 80, true); });
  hands = [[], [], [], []]; for (let i = 0; i < 52; i++) hands[(dealer + 1 + i) % 4].push(d[i]);
  turned = d[51]; trump = turned.s; turned.up = true; played = [];
  hands[0].forEach(c => c.up = true); sortHand(); tricks = [0, 0, 0, 0]; trick = []; lastTrick = null;
  state = 'show'; wait = 2.2; msg = (dealer ? NAMES[dealer] + ' TURNS UP ' : 'YOU TURN UP ') + SN[trump]; msgT = 2.2; layout(); PP.sfx('click');
}
function sortHand() { const order = [[1, 3, 0, 2], [0, 2, 1, 3], [1, 3, 0, 2], [0, 2, 1, 3]][trump]; const key = c => (c.s === trump ? 10 : order[c.s]) * 100 + rk(c); hands[0].sort((a, b) => key(a) - key(b)); }
function handPos(p, i, n) {
  if (p === 0) { const sp = Math.min(24, (296 - C.CW) / Math.max(1, n - 1)), w = sp * (n - 1) + C.CW; return [W / 2 - w / 2 + i * sp, 156]; }
  const sp = p === 2 ? 5 : 4;
  if (p === 2) return [W / 2 - (sp * (n - 1) + C.CW) / 2 + i * sp, 6];
  return [p === 1 ? 8 : W - 8 - C.CW, 60 + i * sp];
}
const TP = [[146, 104], [108, 78], [146, 52], [184, 78]];
function layout() { hands.forEach((h, p) => h.forEach((c, i) => { const [x, y] = handPos(p, i, h.length); C.place(c, x, y); })); trick.forEach(t => C.place(t.c, TP[t.p][0], TP[t.p][1])); }
function legal(p, c) { if (!trick.length) return true; const ls = trick[0].c.s; return hands[p].some(x => x.s === ls) ? c.s === ls : true; }
function winnerOf() { const ls = trick[0].c.s; let w = trick[0]; for (const t of trick) if (power(t.c, ls) > power(w.c, ls)) w = t; return w; }
function play(p, c) { const h = hands[p]; h.splice(h.indexOf(c), 1); c.up = true; trick.push({ p, c }); played.push(c);
  PP.sfx(c.s === trump && trick.length > 1 && trick[0].c.s !== trump ? 'power' : 'tick'); layout();
  if (trick.length === 4) { state = 'collect'; wait = 1.1; return; } turn = (turn + 1) % 4; wait = turn ? .55 : 0; }
function collect() { const w = winnerOf().p; tricks[w]++; lastTrick = trick.map(t => t.c);
  trick.forEach(t => { C.place(t.c, [146, -40, 146, 330][w], [240, 78, -50, 78][w]); t.c.up = false; });
  PP.sfx(team(w) === 0 ? 'coin' : 'click'); trick = []; turn = w; state = 'play'; wait = turn ? .7 : 0; if (!hands[0].length) endHand(); }
function endHand() {
  const us = tricks[0] + tricks[2], them = 13 - us; last = { pts: [Math.max(0, us - 6), Math.max(0, them - 6)], us, them };
  score[0] += last.pts[0]; score[1] += last.pts[1]; if (us > stats.best) stats.best = us;
  const done = score.some(s => s >= GOAL); state = done ? 'over' : 'hand';
  if (done) { stats.games++; if (score[0] > score[1]) { stats.wins++; C.celebrate(); PP.sfx('win'); } else PP.sfx('lose'); } else PP.sfx(last.pts[0] ? 'win' : 'click');
  PP.save('whist', stats); }
// computer play: count what has gone, lead strong suits, help the partner
const outOf = s => played.filter(c => c.s === s).length;
function highestLeft(c) { for (let r = rk(c) + 1; r <= 14; r++) if (!played.some(x => x.s === c.s && rk(x) === r)) return false; return true; }
function cpuPick(p) {
  const h = hands[p], ok = h.filter(c => legal(p, c)), asc = ls => ok.slice().sort((a, b) => power(a, ls) - power(b, ls) || rk(a) - rk(b));
  if (!trick.length) {
    const sure = ok.filter(c => c.s !== trump && highestLeft(c) && outOf(c.s) < 8); if (sure.length) return sure[0];
    const tr = ok.filter(c => c.s === trump); if (tr.length >= 5 && highestLeft(tr.sort((a, b) => rk(b) - rk(a))[0])) return tr[0];
    const bySuit = [0, 1, 2, 3].filter(s => s !== trump).map(s => ok.filter(c => c.s === s)).filter(a => a.length).sort((a, b) => b.length - a.length);
    if (bySuit.length) { const s = bySuit[0].sort((a, b) => rk(a) - rk(b)); return s[0]; }
    return ok.sort((a, b) => rk(a) - rk(b))[0]; }
  const ls = trick[0].c.s, win = winnerOf(), partner = win.p === (p + 2) % 4, lastP = trick.length === 3, a = asc(ls);
  const winners = a.filter(c => power(c, ls) > power(win.c, ls)), losers = a.filter(c => power(c, ls) <= power(win.c, ls));
  const lowLoser = () => losers.slice().sort((x, y) => (x.s === trump) - (y.s === trump) || rk(x) - rk(y))[0] || a[0];
  if (partner && (lastP || (win.c.s !== trump || ls === trump) && highestLeft(win.c) || power(win.c, ls) >= 113)) return lowLoser();
  if (winners.length) { if (lastP || trick.length === 2) return winners[0]; const top = winners[winners.length - 1]; return highestLeft(top) || top.s === trump ? winners[0].s === trump ? winners[0] : top : winners[0]; }
  return lowLoser(); }
let botPlay = null;
const MUS_G = PP.genSong('whist', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt;
  if (state === 'hand' || state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter') || botPlay) { if (state === 'over') newGame(); else deal(); } return; }
  if (state === 'show') { wait -= dt; if (wait <= 0 || botPlay) { if (dealer !== 0) turned.up = false; state = 'play'; turn = (dealer + 1) % 4; wait = turn ? .8 : 0; } return; }
  if (state === 'collect') { wait -= dt; if (wait <= 0) collect(); return; }
  if (turn || botPlay) { wait -= dt; if (wait <= 0) play(turn, turn ? cpuPick(turn) : botPlay.play()); return; }
  if (!PP.ptr.hit) return; const h = hands[0];
  for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, { x: PP.ptr.x, y: PP.ptr.y + (legal(0, c) ? 4 : 0) })) { if (legal(0, c)) play(0, c); else { PP.sfx('tick'); msg = 'YOU MUST FOLLOW SUIT'; msgT = 1.2; } return; } }
}
function render() {
  C.table('#2a3a5a', '#263452');
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(160, 94, 76, 44, 0, 0, 7); g.fill();
  all.forEach(c => { if (!hands.some(h => h.includes(c)) && !trick.some(t => t.c === c)) C.draw(c, c.x, c.y, { shadow: false }); });
  for (let p = 1; p < 4; p++) { hands[p].forEach(c => C.draw(c, c.x, c.y, { shadow: false, hi: state === 'show' && c === turned }));
    const [x, y, al] = p === 2 ? [W / 2 - 50, 14, 'r'] : p === 1 ? [6, 50, 'l'] : [W - 6, 50, 'r'];
    const act = state === 'play' && turn === p;
    PP.text(NAMES[p] + ' ' + tricks[p], x, y, { a: al, c: act ? '#ffd23f' : p === 2 ? '#9fe0ff' : '#fff', sh: '#000' });
    if (dealer === p) { const dx = al === 'l' ? x + (NAMES[p].length + 3) * 6 : x - (NAMES[p].length + 3) * 6 - 6; PP.rect(dx, y - 1, 9, 9, '#ffd23f'); PP.text('D', dx + 2, y, { c: '#2a3a5a' }); } }
  trick.forEach(t => C.draw(t.c, t.c.x, t.c.y));
  const myTurn = state === 'play' && !turn;
  hands[0].forEach(c => { const ok = myTurn && legal(0, c); C.draw(c, c.x, c.y - (ok ? 4 : 0), { dim: myTurn && !ok, hi: state === 'show' && c === turned }); });
  PP.box(232, 4, 84, 40, '#00000055', '#00000088');
  PP.text('US', 236, 8, { c: '#9fe0ff' }); PP.text(score[0] + '/' + GOAL, 312, 8, { a: 'r', c: '#9fe0ff' });
  PP.text('THEM', 236, 20, { c: '#fff' }); PP.text(score[1] + '/' + GOAL, 312, 20, { a: 'r', c: '#fff' });
  PP.box(4, 4, 64, 30, '#f4ecd8', '#0a1424'); PP.text('TRUMPS', 36, 8, { a: 'c', c: '#2a3a5a' }); g.drawImage(C.suitBig[trump], 29, 18);
  PP.text('TRICKS', 236, 32, { c: '#ffd23f' }); PP.text((tricks[0] + tricks[2]) + '-' + (tricks[1] + tricks[3]), 312, 32, { a: 'r', c: '#ffd23f' });
  const need = 7 - (tricks[0] + tricks[2]); PP.text(need > 0 ? 'NEED ' + need + ' MORE' : 'SCORING', 70, 26, { c: need > 0 ? '#c8c8c8' : '#5ad87a', sh: '#000' });
  if (dealer === 0) { PP.text('YOU ARE THE DEALER', W / 2, 192, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  if (myTurn) PP.text(trick.length ? 'YOUR TURN' : 'YOUR LEAD', W / 2, 140, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (msgT > 0) PP.text(msg, W / 2, state === 'show' ? 92 : 40, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'hand' || state === 'over') {
    const won = score[0] > score[1]; if (state === 'over' && won) C.drawParty(1 / 60);
    PP.box(40, 40, 240, 110, '#141e34', '#0a1424');
    PP.text(state === 'over' ? (won ? 'YOU WIN THE GAME!' : 'ROSA AND BEA WIN') : 'HAND OVER', W / 2, 48, { a: 'c', c: '#ffd23f', s: 2 });
    PP.text('TRICKS  US ' + last.us + '   THEM ' + last.them, W / 2, 72, { a: 'c', c: '#fff' });
    PP.text('EVERY TRICK OVER SIX SCORES A POINT', W / 2, 84, { a: 'c', c: '#c8c8c8' });
    PP.text('US ' + score[0] + (last.pts[0] ? ' (+' + last.pts[0] + ')' : ''), 110, 102, { a: 'c', c: '#9fe0ff' }); PP.text('THEM ' + score[1] + (last.pts[1] ? ' (+' + last.pts[1] + ')' : ''), 210, 102, { a: 'c', c: '#fff' });
    PP.text(state === 'over' ? 'GAMES WON ' + stats.wins + ' OF ' + stats.games + ' - TAP FOR A NEW GAME' : 'FIRST TO ' + GOAL + ' WINS - TAP TO DEAL', W / 2, 132, { a: 'c', c: '#9fe0b0' }); }
}
newGame();
PP.loop(update, render);
