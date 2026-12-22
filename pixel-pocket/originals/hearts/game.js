/* Hearts - an original Pixel Pocket version of the classic trick-taking card game */
const W = 320, H = 200;
PP.screen(W, H, '#1f5a4a');
const g = PP.x, C = CARDS;
const NAMES = ['YOU', 'OTTO', 'JUNE', 'FINN'], GOAL = 50;
const PASSN = ['PASS 3 CARDS LEFT', 'PASS 3 CARDS RIGHT', 'PASS 3 CARDS ACROSS', 'NO PASSING THIS HAND'];
let hands, scores, taken, trick, lead, turn, state, all, broken, handNo = 0, passSel, wait, msg = '', msgT = 0, lastHand, trickNo;
let stats = PP.load('hearts', { games: 0, wins: 0, moons: 0 });
const pts = c => c.s === 0 ? 1 : (c.s === 3 && c.r === 12) ? 13 : 0;
const rk = c => c.r === 1 ? 14 : c.r; // aces high
const ORDER = [2, 1, 3, 0]; // sort suits: clubs, diamonds, spades, hearts
function newGame() { scores = [0, 0, 0, 0]; handNo = 0; deal(); }
function deal() {
  const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 146, 80, true); });
  hands = [[], [], [], []]; for (let i = 0; i < 52; i++) hands[i % 4].push(d[i]);
  hands[0].forEach(c => c.up = true); sortHand(); taken = [[], [], [], []]; trick = []; broken = false; trickNo = 0;
  passSel = []; state = handNo % 4 === 3 ? 'play' : 'pass'; layout(); PP.sfx('click');
  if (state === 'play') startPlay();
}
function sortHand() { hands[0].sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s) || rk(a) - rk(b)); }
function handPos(p, i, n) {
  if (p === 0) { const sp = Math.min(22, (300 - C.CW) / Math.max(1, n - 1)), w = sp * (n - 1) + C.CW; return [W / 2 - w / 2 + i * sp, 158]; }
  const sp = Math.min(6, 60 / Math.max(1, n - 1));
  if (p === 2) return [W / 2 - (sp * (n - 1) + C.CW) / 2 + i * sp, 6];
  return [p === 1 ? 6 : W - 6 - C.CW, 44 + i * sp * .9];
}
const TP = [[146, 104], [108, 78], [146, 52], [184, 78]];
function layout() {
  hands.forEach((h, p) => h.forEach((c, i) => { const [x, y] = handPos(p, i, h.length); C.place(c, x, y - (p === 0 && passSel.includes(c) ? 8 : 0)); }));
  trick.forEach(t => C.place(t.c, TP[t.p][0], TP[t.p][1]));
}
function cpuPass(h) {
  const sc = c => (c.s === 3 && c.r >= 12 ? 40 : 0) + (c.s === 0 ? 10 : 0) + rk(c) * 2;
  return h.slice().sort((a, b) => sc(b) - sc(a)).slice(0, 3);
}
function doPass() {
  const off = [1, 3, 2][handNo % 4], give = [passSel.slice(), cpuPass(hands[1]), cpuPass(hands[2]), cpuPass(hands[3])];
  give.forEach((set, p) => set.forEach(c => { hands[p].splice(hands[p].indexOf(c), 1); }));
  give.forEach((set, p) => { const q = (p + off) % 4; set.forEach(c => { c.up = q === 0; hands[q].push(c); }); });
  passSel = []; sortHand(); layout(); PP.sfx('coin'); startPlay();
}
function startPlay() { state = 'play'; for (let p = 0; p < 4; p++) if (hands[p].some(c => c.s === 2 && c.r === 2)) { lead = turn = p; } wait = turn ? .8 : 0; msg = NAMES[turn] + (turn ? ' LEADS' : ' LEAD') + ' THE 2 OF CLUBS'; msgT = 1.5; }
function legal(p, c) {
  const h = hands[p];
  if (!trick.length) {
    if (trickNo === 0) return c.s === 2 && c.r === 2;
    if (c.s === 0 && !broken) return h.every(x => x.s === 0);
    return true;
  }
  const ls = trick[0].c.s; if (h.some(x => x.s === ls)) return c.s === ls;
  return true;
}
function winnerOf() { const ls = trick[0].c.s; let w = trick[0]; for (const t of trick) if (t.c.s === ls && rk(t.c) > rk(w.c)) w = t; return w; }
function play(p, c) {
  const h = hands[p]; h.splice(h.indexOf(c), 1); c.up = true; trick.push({ p, c }); if (c.s === 0 && !broken) { broken = true; msg = 'HEARTS ARE BROKEN!'; msgT = 1.3; }
  PP.sfx(c.s === 3 && c.r === 12 ? 'power' : 'tick'); layout();
  if (trick.length === 4) { state = 'collect'; wait = 1.1; return; }
  turn = (turn + 1) % 4; wait = turn ? .55 : 0;
}
function collect() {
  const w = winnerOf().p; const pz = trick.reduce((a, t) => a + pts(t.c), 0);
  trick.forEach(t => { taken[w].push(t.c); C.place(t.c, [146, 6, 146, 286][w], [170, 78, -30, 78][w]); t.c.up = false; });
  if (pz) { msg = NAMES[w] + (w ? ' TAKES ' : ' TAKE ') + pz + (pz === 1 ? ' POINT' : ' POINTS'); msgT = 1.2; PP.sfx(w === 0 ? 'hit' : 'coin'); }
  trick = []; trickNo++; lead = turn = w; state = 'play'; wait = turn ? .7 : 0;
  if (!hands[0].length) endHand();
}
function endHand() {
  const got = taken.map(t => t.reduce((a, c) => a + pts(c), 0)); const moon = got.indexOf(26);
  lastHand = got.slice(); if (moon >= 0) { for (let p = 0; p < 4; p++) lastHand[p] = p === moon ? 0 : 26; if (moon === 0) stats.moons++; }
  for (let p = 0; p < 4; p++) scores[p] += lastHand[p];
  state = scores.some(s => s >= GOAL) ? 'over' : 'hand'; handNo++; lastMoon = moon;
  if (state === 'over') { stats.games++; const lo = Math.min(...scores); if (scores[0] === lo) { stats.wins++; C.celebrate(); PP.sfx('win'); } else PP.sfx('lose'); }
  else PP.sfx(lastHand[0] === 0 ? 'win' : 'click');
  PP.save('hearts', stats);
}
let lastMoon = -1;
function cpuPick(p) {
  const h = hands[p], ok = h.filter(c => legal(p, c)), asc = ok.slice().sort((a, b) => rk(a) - rk(b));
  if (!trick.length) { const safe = asc.filter(c => c.s !== 0 && !(c.s === 3 && c.r >= 12)); return (safe[0] || asc[0]); }
  const ls = trick[0].c.s, follow = ok[0].s === ls && h.some(x => x.s === ls);
  if (follow) {
    const win = winnerOf().c, pz = trick.some(t => pts(t.c)), last = trick.length === 3;
    const under = asc.filter(c => rk(c) < rk(win)); if (under.length && (pz || !last)) return under[under.length - 1];
    if (last && !pz) { const top = asc.filter(c => !(c.s === 3 && c.r === 12)); return top[top.length - 1] || asc[asc.length - 1]; }
    const nq = asc.filter(c => !(c.s === 3 && c.r === 12)); return nq[0] || asc[0];
  }
  const q = ok.find(c => c.s === 3 && c.r === 12); if (q) return q;
  const hs = asc.filter(c => c.s === 0); if (hs.length) return hs[hs.length - 1];
  return asc[asc.length - 1];
}
const MUS_G = PP.genSong('hearts', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (msgT > 0) msgT -= dt;
  if (state === 'hand' || state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { if (state === 'over') newGame(); else deal(); } return; }
  if (state === 'collect') { wait -= dt; if (wait <= 0) collect(); return; }
  if (state === 'pass') {
    if (passSel.length === 3 && (PP.tapped(120, 128, 80, 16) || PP.hit('Enter', 'Space'))) return doPass();
    if (!PP.ptr.hit) return; const h = hands[0];
    for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (PP.inRect(PP.ptr, c.x, c.y, i === h.length - 1 ? C.CW : 22, C.CH + 8)) { const k = passSel.indexOf(c); if (k >= 0) passSel.splice(k, 1); else if (passSel.length < 3) passSel.push(c); PP.sfx('click'); layout(); return; } }
    return;
  }
  if (turn) { wait -= dt; if (wait <= 0) play(turn, cpuPick(turn)); return; }
  if (!PP.ptr.hit) return; const h = hands[0];
  for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, { x: PP.ptr.x, y: PP.ptr.y + (legal(0, c) ? 4 : 0) })) { if (legal(0, c)) play(0, c); else { PP.sfx('tick'); msg = !trick.length && trickNo === 0 ? 'START WITH THE 2 OF CLUBS' : trick.length ? 'YOU MUST FOLLOW SUIT' : 'HEARTS ARE NOT BROKEN YET'; msgT = 1.2; } return; } }
}
function draw() {
  C.table('#1f5a4a', '#1b5042');
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(160, 96, 74, 44, 0, 0, 7); g.fill();
  for (let p = 0; p < 4; p++) taken[p].slice(-4).forEach(c => { if (Math.abs(c.x - c.tx) + Math.abs(c.y - c.ty) > 3) C.draw(c, c.x, c.y, { shadow: false }); });
  const tk = p => taken[p].reduce((a, c) => a + pts(c), 0);
  for (let p = 1; p < 4; p++) {
    hands[p].forEach(c => C.draw(c, c.x, c.y, { shadow: false }));
    const [x, y, al] = p === 2 ? [W / 2 - 50, 14, 'c'] : p === 1 ? [4, 34, 'l'] : [W - 4, 34, 'r'];
    PP.text(NAMES[p] + (tk(p) ? ' +' + tk(p) : ''), x, y, { a: al, c: turn === p && state === 'play' ? '#ffd23f' : '#fff', sh: '#000' });
  }
  trick.forEach(t => C.draw(t.c, t.c.x, t.c.y));
  const myTurn = state === 'play' && !turn;
  hands[0].forEach(c => { const ok = myTurn && legal(0, c); C.draw(c, c.x, c.y - (ok ? 4 : 0), { dim: myTurn && !ok, sel: passSel.includes(c) }); });
  /* score box */
  PP.box(214, 4, 102, 30, '#00000055', '#00000088');
  for (let p = 0; p < 4; p++) PP.text(NAMES[p] + ' ' + scores[p], 218 + (p % 2) * 50, 8 + Math.floor(p / 2) * 12, { c: p ? '#fff' : '#ffd23f' });
  g.drawImage(C.suit[0], 4, 4); PP.text(broken ? 'BROKEN' : 'SAFE', 14, 5, { c: broken ? '#ff8f8f' : '#9fe0b0' });
  if (state === 'pass') { PP.text(PASSN[handNo % 4] + ' - TAP TO PICK', W / 2, 112, { a: 'c', c: '#ffd23f', sh: '#000' }); PP.button('PASS ' + passSel.length + '/3', 120, 128, 80, 16, { disabled: passSel.length < 3 }); }
  else if (myTurn) PP.text('YOUR TURN' + (tk(0) ? '  - YOU HAVE ' + tk(0) + ' POINTS' : ''), W / 2, 146, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'hand' || state === 'over') {
    if (state === 'over' && scores[0] === Math.min(...scores)) C.drawParty(1 / 60);
    PP.box(40, 40, 240, 104, '#123a30', '#0a1f19');
    const title = state === 'over' ? (scores[0] === Math.min(...scores) ? 'YOU WIN THE GAME!' : NAMES[scores.indexOf(Math.min(...scores))] + ' WINS THE GAME') : lastMoon >= 0 ? NAMES[lastMoon] + (lastMoon ? ' SHOT' : ' SHOT') + ' THE MOON!' : 'HAND ' + handNo + ' DONE';
    PP.text(title, W / 2, 48, { a: 'c', c: '#ffd23f', s: 2 });
    for (let p = 0; p < 4; p++) { PP.text(NAMES[p], 90, 74 + p * 11, { c: p ? '#fff' : '#ffd23f' }); PP.text('+' + lastHand[p], 170, 74 + p * 11, { a: 'r', c: lastHand[p] ? '#ff8f8f' : '#9fe0b0' }); PP.text('' + scores[p], 230, 74 + p * 11, { a: 'r', c: '#fff' }); }
    PP.text(state === 'over' ? 'GAMES WON ' + stats.wins + ' OF ' + stats.games + ' - TAP FOR A NEW GAME' : 'LOWEST SCORE WINS AT ' + GOAL + ' - TAP TO DEAL', W / 2, 124, { a: 'c', c: '#9fe0b0' });
  }
}
newGame();
PP.loop(update, draw);
